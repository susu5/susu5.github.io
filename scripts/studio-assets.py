"""Assemble the website's public downloads using the pinned, verified release."""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.request
import zipfile

ROOT = Path(sys.argv[1]).resolve()
DL = ROOT / 'downloads'
CHANNEL = ROOT / 'channel/v1'
INDEX = json.loads((CHANNEL / 'index.json').read_bytes())
RELEASE = json.loads(INDEX['release'])
VERSION = RELEASE['version']
assert re.fullmatch(r'\d+\.\d+\.\d+', VERSION) and RELEASE['channel'] == 'stable'
BASE = 'https://github.com/susu5/susu5-ai-prompt-generator/releases/download/v' + VERSION + '/'
ARCHIVE = 'SUSU5-v' + VERSION + '.zip'
INSTALLER = 'SUSU5-Connect.cjs'
RUNTIME = 'runtime-%d.gz' % RELEASE['build']
LIBRARY = 'community-%d.json' % RELEASE['revision']
EXPECTED = {name + '.zip' for name in ['codex', 'workbuddy', 'antigravity', 'dsh', 'doubao', 'qianwen', 'generic']}
EXPECTED.update([ARCHIVE, RUNTIME, INSTALLER])


def parse(sums):
    return {name: value for value, name in (line.split('  ', 1) for line in sums.splitlines())}


def digest(data):
    return hashlib.sha256(data).hexdigest()


checks = parse((DL / 'SHA256SUMS.txt').read_text('utf-8'))
manifest = parse(INDEX['manifest'])
if set(checks) != EXPECTED or any(manifest[x] != checks[x] for x in [RUNTIME, 'codex.zip']):
    raise ValueError('Release inventory mismatch')
if manifest[LIBRARY] != digest((CHANNEL / LIBRARY).read_bytes()) or manifest['release.json'] != digest(INDEX['release'].encode()):
    raise ValueError('Invalid catalogue or channel version')
for item in (DL / '连接指令.txt', ROOT / 'prompt/workbench.js'):
    if checks[INSTALLER] not in item.read_text('utf-8'):
        raise ValueError('The connection instructions must refer to the current installer')


def retrieve(name):
    local = os.getenv('STUDIO_RELEASE_FILES')
    if local:
        data = (Path(local) / name).read_bytes()
    else:
        for attempt in range(4):
            try:
                with urllib.request.urlopen(BASE + name, timeout=75) as stream:
                    data = stream.read(32 * 1024 * 1024)
                if digest(data) == checks[name]:
                    break
            except OSError:
                if attempt == 3:
                    raise
            time.sleep(2 ** attempt)
    if digest(data) != checks[name]:
        raise ValueError('Invalid release asset ' + name)
    ((CHANNEL if name == RUNTIME else DL) / name).write_bytes(data)


with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(retrieve, sorted(EXPECTED - {INSTALLER})))
with zipfile.ZipFile(DL / ARCHIVE) as bundle:
    data = bundle.read('SUSU5_一键安装.cjs')
if digest(data) != checks[INSTALLER]:
    raise ValueError('Unexpected installer')
(DL / INSTALLER).write_bytes(data)
print('Verified SUSU5', VERSION, 'downloads and channel')

