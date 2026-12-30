import {execFileSync} from 'node:child_process';
import {cp,mkdir,readdir,lstat} from 'node:fs/promises';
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
const roots=['prompt','assets','admin','index.html','CNAME','.nojekyll','content.json','content-loader.js','content-rules.js','content-covers.js','content-covers.css','markdown-content.js','markdown-content.css','site-paths.js','site.js','style.css','jade.css','theme.css','theme.js','marked.umd.js','marked-LICENSE.md'];
roots.push('baidu_verify_codeva-e8GoP3Dh5s.html','google1c40076dd1d940ed.html','sogousiteverification.txt');
async function rejectLinks(path){
 const stat=await lstat(path);if(stat.isSymbolicLink())throw new Error('Deployment cannot contain symbolic links');
 if(stat.isDirectory())for(const name of await readdir(path))await rejectLinks(resolve(path,name));
}
for(const name of roots){const path=resolve(root,name);await rejectLinks(path);await cp(path,resolve(output,name),{recursive:true});}
const distribution = ['downloads/index.html','downloads/连接指令.txt','downloads/SHA256SUMS.txt','channel/v1/index.json','channel/v1/community-5.json'];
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
