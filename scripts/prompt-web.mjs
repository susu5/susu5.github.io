import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';

const digest=data=>createHash('sha256').update(data).digest('hex').slice(0,12);

// Only transform the staged website. The signed offline app must stay self-contained.
export async function preparePromptWeb(output){
 const dir=resolve(output,'prompt');
 const read=async name=>(await readFile(resolve(dir,name),'utf8')).replaceAll('\r\n','\n');
 let html=await read('index.html');
 let app=await read('workbench.js');
 const files=new Map();
 function asset(name,ext,bytes){
   const path=`${name}-${digest(bytes)}.${ext}`;
   files.set(path,bytes);
   return './'+path;
 }
 // CSS variables don't fetch a URL until the associated skin or card is displayed.
 html=html.replace(/url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)/g,(_,data)=>{
   const bytes=Buffer.from(data,'base64');
   if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid prompt artwork');
   return 'url("'+asset('art','webp',bytes)+'")';
 });
 const hero=await readFile(resolve(output,'assets/prompt-studio-006.webp'));
 if(hero.toString('ascii',8,12)!=='WEBP')throw Error('Missing prompt hero');
 const fonts=[];
 html=html.replace(/@font-face\{font-family:(?:TitleSong|SusuCode);[^{}]+\}/g,css=>{fonts.push(css);return ''});
 if(fonts.length!==2)throw Error('Review the workbench fonts');
 // Do not compete for bandwidth with the first usable controls. Keep the position
 // of the background rule in the cascade so other skin overrides still win.
 html=html.replace('url("/assets/prompt-studio-006.png")','var(--studio-landscape,none)');
 html=html.replace('</head>',`<style id="studio-decoration" media="not all">
${fonts.join('\n')}
:root{--studio-landscape:url("/assets/prompt-studio-006.webp")}
</style>
</head>`);

 // Keep the identical PDF.js sources and licenses. One dynamic import on first PDF,
 // with the worker still loaded as a blob under the existing content security policy.
 const pdf={};
 html=html.replace(/<script id="(pdf|worker)" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/g,(_,key,data)=>{
   const bytes=Buffer.from(data,'base64');
   pdf[key]=bytes.toString('utf8');
   if(!Buffer.from(pdf[key]).equals(bytes))throw Error('Invalid PDF component');
   return '';
 });
 if(!pdf.pdf||!pdf.worker)throw Error('Missing embedded PDF components');
 const bundle=asset('pdf','js',pdf.pdf+'\nexport const studioWorkerSource='+JSON.stringify(pdf.worker)+';\n');
 const start=app.indexOf('let pdfReady;\nfunction pdfURL(id){');
 const end=app.indexOf('async function pdfText(file){',start);
 const oldInit='pdfReady??=openPDF();';
 if(start<0||end<start||!app.includes(oldInit))throw Error('Review the web PDF loader before publishing');
 app=app.slice(0,start)+`let pdfReady, pdfRetries=0;
async function openPDF(){
  const url='${bundle}';
  const pdf=await import(pdfRetries?url+'?retry='+pdfRetries:url);
  pdf.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([pdf.studioWorkerSource],{type:'text/javascript'}));
  return pdf;
}
`+app.slice(end).replace(oldInit,`pdfReady??=openPDF().catch(()=>{
    pdfReady=undefined;
    pdfRetries++;
    throw new Error('PDF 解析组件未能加载，请检查网络后重新添加文件。');
  });`);

 app+="\nif(!document.documentElement.dataset.susu5Link)document.getElementById('studio-decoration')?.removeAttribute('media');\n";

 // Start the downloads together while preserving script order and the portal guard.
 const oldRef=/\.\/workbench\.js\?v=[a-f0-9]+/;
 if(!oldRef.test(html))throw Error('Missing workbench script reference');
 html=html.replace(oldRef,'./workbench.js?v='+digest(app));
 const scripts=[...html.matchAll(/<script src="(\.\/(?:appearance|archive|workbench|interface)\.js\?v=[0-9a-f]+)">/g)];
 if(scripts.length!==4)throw Error('Review the workbench script order');
 const hints=scripts.map(([,url])=>'  <link rel="preload" as="script" fetchpriority="high" href="'+url+'">').join('\n');
 html=html.replace('  <script src="./portal.js',hints+'\n  <script src="./portal.js');
 const firstLoad=gzipSync(html).length+gzipSync(app).length;
 if(!html.includes(hints)||!html.includes('id="studio-decoration"')||!html.includes('var(--studio-landscape,none)')||
    firstLoad>400000||Buffer.byteLength(html)>550000||html.includes('data:image/webp;base64,')||html.includes('url("/assets/prompt-studio-006.png")')){
   throw Error('The workbench entry page exceeded its first-load budget');
 }
 files.set('index.html',html);
 files.set('workbench.js',app);
 for(const [name,data] of files)await writeFile(resolve(dir,name),data);
 console.log('Workbench entry '+Buffer.byteLength(html)+' bytes, '+(files.size-2)+' optional resources.');
}
