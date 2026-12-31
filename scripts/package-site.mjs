import {execFileSync} from 'node:child_process';
import {createHash,verify} from 'node:crypto';
import {cp,mkdir,readdir,lstat,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {writePublicPages} from './public-pages.mjs';
import {project006} from './project-006.mjs';
import {preparePromptWeb} from './prompt-web.mjs';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const output=resolve(root,process.argv[2]||'_site');
await mkdir(output,{recursive:false});
// Publish the browser UI and verified distribution files only.
const allowed = ['appearance.js','archive.js','headings.woff','index.html','interface.js','mono.ttf','portal.js','workbench.js'];
const files = (await readdir(resolve(root,'prompt'))).sort();
if(files.join('/')!==allowed.join('/'))throw new Error('Unexpected file in the web workbench.');
const roots=['prompt','assets','admin','index.html','CNAME','.nojekyll','content.json','content-loader.js','content-rules.js','content-covers.js','content-covers.css','markdown-content.js','markdown-content.css','site-paths.js','site.js','style.css','jade.css','desktop-entry.css','theme.css','theme.js','marked.umd.js','marked-LICENSE.md'];
roots.push('baidu_verify_codeva-e8GoP3Dh5s.html','google1c40076dd1d940ed.html','sogousiteverification.txt');
async function rejectLinks(path){
 const stat=await lstat(path);if(stat.isSymbolicLink())throw new Error('Deployment cannot contain symbolic links');
 if(stat.isDirectory())for(const name of await readdir(path))await rejectLinks(resolve(path,name));
}
for(const name of roots){const path=resolve(root,name);await rejectLinks(path);await cp(path,resolve(output,name),{recursive:true});}
const distribution = ['downloads/index.html','downloads/连接指令.txt','downloads/SHA256SUMS.txt','channel/v1/index.json','channel/v1/community-5.json'];
// Only these reviewed desktop screenshots and icon belong in the public download page.
for (const name of ["roam-day.png","roam-night.png","deck-day.png","deck-night.png","focus-day.png","focus-night.png","susu5.ico"]) {
 distribution.push('downloads/assets/'+name);
}
// Authenticate the Windows stable release and the exact MSI it names.
const feed = 'desktop/v1/stable.json';
await rejectLinks(resolve(root,feed));
const {payload,signature} = JSON.parse(await readFile(resolve(root,feed),'utf8'));
const bytes = Buffer.from(payload,'base64');
const key = Buffer.from('MCowBQYDK2VwAyEAxDgfi95Mi3ebv7Pl21KBg0IwJWL5MjglUIOJfOVmkPs=','base64');
if (!verify(null,bytes,{key,type:'spki',format:'der'},Buffer.from(signature,'base64'))) throw new Error('Invalid desktop signature');
const release = JSON.parse(bytes);
if (release.product !== 'cn.susu5.prompt.desktop' || release.channel !== 'stable' || release.platform !== 'windows-x86_64'
 || !/^\d+\.\d+\.\d+$/.test(release.version) || release.file !== 'SUSU5-Tauri-'+release.version+'-x64.msi') throw new Error('Invalid desktop release');
const installer = 'desktop/v1/'+release.file;
await rejectLinks(resolve(root,installer));
const msi = await readFile(resolve(root,installer));
if (msi.length !== release.bytes || createHash('sha256').update(msi).digest('hex') !== release.sha256) throw new Error('Desktop MSI mismatch');
distribution.push(installer,feed);
// Keep prior download links usable for clients with a cached manifest.
for (const [name, digest] of [
 ['desktop/v1/SUSU5-Tauri-2.0.10-x64.msi','72dce6ae042bf5398e696ebaf3cff1bc76229f47fd2140d2679cd01d06477f3d'],
 ['desktop/v1/SUSU5-Tauri-2.0.9-x64.msi','d14ae3ae2d64c7eb93fee5c7d6343bad9fb7c3a943e3bae33dc6685dd5909c9e'],
 ['desktop/v1/SUSU5-Tauri-2.0.8-x64.msi','23cd44b8bf08af935f728156898de6b47928ec8a09ec0ae845b40d9762d90381'],
 ['desktop/v1/SUSU5-Tauri-2.0.7-x64.msi','c04db39292b10dc4c5f8628da203063d96140fa47440590cda3ed9565aeddf45'],
 ['downloads/SUSU5-Setup-2.0.7-x64.msi','f9651f630924936b619267a97582d0303ac63cbee558ba697fb980820609c685']
]) {
 await rejectLinks(resolve(root,name));
 const file = await readFile(resolve(root,name));
 if (createHash('sha256').update(file).digest('hex') !== digest) throw new Error('Previous desktop installer mismatch');
 distribution.push(name);
}
const page = await readFile(resolve(root,'downloads/index.html'),'utf8');
if (!page.includes('href="/'+installer+'"') || !page.includes(release.sha256) ||
    !page.includes(release.bytes.toLocaleString('en-US')+' 字节')) throw new Error('Stale desktop download link, size or checksum');
for (const name of distribution) {
 const file = resolve(root, name);
 await rejectLinks(file);
 await cp(file, resolve(output, name));
}
execFileSync(process.platform === 'win32' ? 'python' : 'python3',
 ['-I', '-B', '-X', 'utf8', resolve(root,'scripts/studio-assets.py'), output], {stdio:'inherit'});
await preparePromptWeb(output);
await project006(output);
const pages=await writePublicPages({root,output,withPrompt:true});
console.log('Prepared '+pages+' public pages, sitemap.xml and robots.txt.');
