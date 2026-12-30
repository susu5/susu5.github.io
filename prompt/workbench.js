
'use strict';
// Form choices and sample input only. Task interpretation belongs to the AI.
const modes={
  "general": {title:"通用任务"},
  "assignment": {title:"配课信息提取"},
  "qa": {title:"销售质检"},
  "sales": {title:"客户跟进"},
  "data": {title:"数据分析"},
  "minutes": {title:"会议纪要"},
  "train": {title:"互动培训"},
  "voice": {title:"语音对话"},
  "writing": {title:"文案创作"},
  "lesson": {title:"教学设计"},
  "summary": {title:"资料总结"},
  "extract": {title:"信息提取"},
  "product": {title:"方案设计"},
  "dev": {title:"编程开发"}
};
const places=["ChatGPT","Dify","阿里百炼","AI 模拟器"];
const exampleBriefs={
  sales:['家长认可试课效果，但担心孩子课外活动太多，暂未报名。','负责试课跟进的课程顾问','直接回应排课顾虑，并引导家长确认可用时间。'],
  assignment:['客服收到了试听预约意向，但通话中的学情信息不全。','配课审核员和下游流程','无原话依据的字段保持空值。'],
  qa:['销售刚回复了客户关于赠课权益的问题，需要复核答复质量。','销售主管','结合实际回复和产品规则逐项核查。'],
  train:['新顾问对 L 水平等级和 U 理解度的解释不一致，需要练习。','刚入职的课程顾问','逐轮提问，示范和独立考核分开。'],
  minutes:['我是小林。早会上分配了任务，我需要明确自己和同事的分工。','项目执行人','区分明确指派与未定事项，不漏时间。'],
  data:['两个渠道都带来了试听和付费，团队准备调整下月投放策略。','市场投放负责人','计算口径一致，区分已知结果和推测。'],
  writing:['个人网站要记录真实的 AI 辅助开发过程。','对 AI 应用感兴趣的产品经理','不虚构用户规模或提效数据。'],
  voice:['用户咨询了体验课，尚未确定是否预约或何时有空。','电话预约助手','每轮只提一个问题，不擅自确认预约。']
};
const examples=[
  ['sales','试课后家长跟进','请根据家长在试课后的反馈，判断尚未报名的原因，给出下一步跟进建议，并写一条可以发给家长的微信。','家长：“孩子挺喜欢老师的，就是平时有钢琴和游泳，怕买了课没时间上。周末可以排课吗？”\n顾问：“我先了解一下孩子的时间。”\n目前还没有老师的可约时间表。','ChatGPT','纯文本','依次输出主要顾虑、跟进建议和微信回复。微信回复不超过 80 字，不承诺未经确认的上课时间。'],
  ['assignment','自动配课核验','请从顾问与家长的通话记录中提取配课信息，检查年级、起学年级和学习目标是否有原话依据。','顾问：“孩子现在读几年级？”\n家长：“我只想安排一次试听，周六下午有课吗？”\n顾问：“我先帮您查一下。”','Dify','JSON','{"当前年级":null,"起学年级":null,"学习目标":null,"试听意向":"","待确认项":[]}'],
  ['qa','销售对话质检','核查销售是否正面回答用户的问题，指出遗漏并给出改进话术。','客户：“这 20 节课买完就能约吗？”\n销售：“活动很划算，您先下单。”\n规则：购买体验课仅能预约两节，另外 20 节为需购买符合条件的课程包后才可使用的赠课券。','阿里百炼','表格','按客户问题、实际回复、是否答到点上、建议回复四列输出。'],
  ['train','L × U 模拟培训','请用 5 分钟训练我向家长讲清孩子这节课的进步，并用另一个情景检验我能否独立解释。','L 代表英语水平等级，反映长期进步。U 表示当节课的理解度。示例：孩子起初只能跟着老师读 apple，课末换一张图后，已经可以自己说出 apple。一次表现不能直接证明升级。','AI 模拟器','',''],
  ['minutes','早会任务提取','根据早会记录整理我需要推进和配合的事情，按时间和依赖关系排序。我的名字是小林。','主持人：“小林今天下午三点前把试用版交给小陈，小陈负责明天的演示。客户名单等销售确认，这件事还没有指定负责人。”','ChatGPT','Markdown','先列我的待办，再列协作和待确认项，每项保留时间与原话依据。'],
  ['data','渠道转化分析','分析本月两个渠道的试听和付费表现，比较试听到付费的转化率，给出下一步验证建议。','渠道,预约数,试听完成数,付费人数\nA,150,100,18\nB,120,90,21\n同一月份，按渠道内去重用户统计。','ChatGPT','',''],
  ['writing','产品介绍文案','为个人网站「100 个 AI 落地项目」撰写面向产品经理的案例介绍，重点呈现一次真实的人机协作。','我先确认主题挑选和页面设计的功能边界，AI 生成原型。我提出取消左侧模块栏，将设置放在预览区右侧。AI 再按确认稿改代码并运行布局测试。','ChatGPT','纯文本','一条标题和一段 150 字以内的介绍，不虚构使用人数或节省时间。'],
  ['voice','语音预约助手','请在实时通话中确认用户是否愿意安排体验课，并在用户同意后询问合适的时间。','没有排课系统的成功回执时，只能记录时间意向，不能确认已约上。用户明确拒绝后直接礼貌结束。','阿里百炼','','']
];
function validJSON(s){try{JSON.parse(s);return true}catch{return false}}

// Count the actual plain text that will be copied or exported. Each Unicode code point
// (including punctuation, spaces, and LF) contributes one. Do not split surrogate pairs.
const chars=s=>s.replace(/\r\n?/g,'\n').replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g,'_').length;
const digits=n=>n.toLocaleString('zh-CN');
const levels={"brief":["精简"],"normal":["标准"],"detailed":["详细"],"deep":["深度"]};

const DEFAULT_LIMIT='3000';
function promptLimits(d){
  const max=Number(d.lengthPreset??DEFAULT_LIMIT);
  const label=max===6000?'6千字以内':max?max+'字以内':'不限字数';
  return {max,label};
}

const MAX_TEXT=240000;
function assertSize(n){if(n>MAX_TEXT)throw new Error('正文超过 24 万字')}
function decodeText(bytes){
  const arr=new Uint8Array(bytes);
  if(arr[0]===255 && arr[1]===254)return new TextDecoder('utf-16le').decode(bytes);
  if(arr[0]===254 && arr[1]===255)return new TextDecoder('utf-16be').decode(bytes);
  if(arr.subarray(0,800).includes(0))throw new Error('非纯文本');
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
  catch{return new TextDecoder('gb18030',{fatal:true}).decode(bytes)}
}
function nodes(el,name){return Array.from(el.getElementsByTagNameNS('*',name))}
const joined=(el,name)=>nodes(el,name).map(n=>n.textContent).join('');
async function office(file,suffix){
  const zip=await JSZip.loadAsync(await file.arrayBuffer());
  let expanded=0;
  async function xml(path){
    const entry=zip.file(path);
    if(!entry)throw new Error('文档结构不完整');
    expanded+=Number(entry._data.uncompressedSize);
    if(!Number.isFinite(expanded)||expanded>18000000)throw new Error('解压后内容过大');
    const source=await entry.async('string');
    if(/<!doctype/i.test(source))throw new Error('不支持此文档结构');
    const doc=new DOMParser().parseFromString(source,'application/xml');
    if(doc.querySelector('parsererror'))throw new Error('文档解析失败');
    return doc;
  }
  const paragraphs=doc=>nodes(doc,'p').map(p=>joined(p,'t')).filter(Boolean).join('\n');
  if(suffix==='docx')return paragraphs(await xml('word/document.xml'));
  const list=[];
  if(suffix==='pptx'){
    const pages=Object.keys(zip.files).filter(p=>/^ppt\/slides\/slide\d+\.xml$/i.test(p)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
    for(const p of pages){
      const s=paragraphs(await xml(p));
      if(s)list.push('幻灯片 '+p.match(/(\d+)\.xml/)[1]+'\n'+s);
    }
  }else{
    const book=await xml('xl/workbook.xml');
    const relations=await xml('xl/_rels/workbook.xml.rels');
    const shared=zip.file('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(s=>joined(s,'t')):[];
    let total=0;
    for(const sheet of nodes(book,'sheet')){
      if(['hidden','veryHidden'].includes(sheet.getAttribute('state')))continue;
      const id=sheet.getAttribute('r:id')||sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
      const target=nodes(relations,'Relationship').find(rel=>rel.getAttribute('Id')===id)?.getAttribute('Target');
      if(!target)throw new Error('表格结构异常');
      const doc=await xml(target.startsWith('/')?target.slice(1):'xl/'+target);
      const rows=[];
      for(const row of nodes(doc,'row')){
        if(row.getAttribute('hidden')==='1')continue;
        let values=[];
        for(const cell of nodes(row,'c')){
          const col=(cell.getAttribute('r')||'').match(/^[A-Z]+/)?.[0] || '';
          const index=col?[...col].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1:values.length;
          if(index>16383)throw new Error('表格列数过多');
          const type=cell.getAttribute('t');
          const value=joined(cell,'v');
          const s=type==='s'?shared[+value]:type==='inlineStr'?joined(cell,'t'):type==='b'?(value==='1'?'TRUE':'FALSE'):value|| (joined(cell,'f')?'='+joined(cell,'f'):'');
          values[index]=String(s??'').replace(/[\t\r\n]+/g,' ');
        }
        const str=values.join('\t');
        if(str.trim()){rows.push(str);total+=str.length;assertSize(total)}
      }
      if(rows.length)list.push('工作表：'+sheet.getAttribute('name')+'\n'+rows.join('\n'));
    }
  }
  return list.join('\n\n');
}
let pdfReady;
function pdfURL(id){
  const bytes=Uint8Array.from(atob(document.getElementById(id).textContent),c=>c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
}
async function openPDF(){
  const url=pdfURL('pdf');
  try{
    const pdf=await import(url);
    pdf.GlobalWorkerOptions.workerSrc=pdfURL('worker');
    return pdf;
  }finally{URL.revokeObjectURL(url)}
}
async function pdfText(file){
  pdfReady??=openPDF();
  const pdf=await pdfReady;
  const loading=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:true,useWorkerFetch:false,useWasm:false});
  loading.onPassword=()=>loading.destroy();
  try{
    const doc=await loading.promise;
    let parts=[], total=0;
    if(doc.numPages>160)throw new Error('PDF 超过 160 页');
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i);
      const content=await page.getTextContent();
      const text=content.items.map(it=>(it.str||'')+(it.hasEOL?'\n':'')).join('').trim();
      if(text){parts.push('第 '+i+' 页\n'+text);total+=text.length;assertSize(total)}
      page.cleanup();
    }
    return parts.join('\n\n');
  }finally{await loading.destroy()}
}
function readableHTML(source){
  // A detached template keeps scripts and resource URLs inert.
  const t=document.createElement('template');
  t.innerHTML=source;
  const root=t.content;
  root.querySelectorAll('script,style,template,head,link,object,iframe,noscript,svg,canvas,[hidden]').forEach(n=>n.remove());
  root.querySelectorAll('br,p,section,article,li,div,h1,h2,h3,h4,h5,h6,tr,blockquote,pre,table,header,footer').forEach(n=>n.after('\n'));
  root.querySelectorAll('td,th').forEach(n=>n.after('\t'));
  return root.textContent.replace(/[ \t]+\n/g,'\n').replace(/\n\s*\n+/g,'\n\n').trim();
}
async function readSource(file,source){
  const ext=file.name.toLowerCase().split('.').pop();
  if(file.size>16*1024*1024)throw new Error('文件超过 16 MB');
  let s;
  if(['docx','xlsx','pptx'].includes(ext))s=await office(file,ext);
  else if(ext==='pdf')s=await pdfText(file);
  else if(/^(html?|xhtml)$/.test(ext)){
    const raw=decodeText(await file.arrayBuffer());
    if(source&&raw.length<=MAX_TEXT)source.html=raw;
    s=readableHTML(raw);
  }
  else if(/^(txt|md|markdown|text|csv|tsv|json|jsonl|log|xml|html?|yaml|yml|srt|vtt|js|ts|py|sql|css)$/.test(ext)||file.type.startsWith('text/'))s=decodeText(await file.arrayBuffer());
  else throw new Error('当前格式仅引用文件名');
  s=s.replace(/\r\n?/g,'\n').trim();
  if(!s)throw new Error('未提取到可用文字');
  assertSize(s.length);
  return s;
}

const sourceNames={doc:'文档',video:'视频',audio:'音频',site:'网站',chat:'聊天记录'};
const sourceIcons={
  doc:'<svg><use href="#i-FileText"/></svg>',
  video:'<svg><use href="#i-Clapperboard"/></svg>',
  audio:'<svg><use href="#i-AudioLines"/></svg>',
  chat:'<svg><use href="#i-MessagesSquare"/></svg>',
  site:'<svg><use href="#i-Link2"/></svg>'
};
const isMedia=f=>f.type==='video'||f.type==='audio';
function initSources(){
  $('checkFiles').onclick=()=>materialList(dataFromForm());
  for(const [key,input] of [['add','files'],['addVideo','videoFiles'],['addAudio','audioFiles']]){
    $(key).onclick=()=>$(input).click();
    $(input).onchange=e=>{const files=[...e.target.files];e.target.value='';addFiles(files)};
  }
  $('addURL').onclick=()=>linkEditor('site');
  $('addChat').onclick=()=>linkEditor('chat');
  for(const ev of ['dragover','drop'])window.addEventListener(ev,e=>{
    if(e.dataTransfer?.types.includes('Files'))e.preventDefault();
  });
  $('drop').ondragover=e=>{if(e.dataTransfer?.types.includes('Files')){e.preventDefault();$('drop').classList.add('over')}};
  $('drop').ondragleave=e=>{if(!$('drop').contains(e.relatedTarget))$('drop').classList.remove('over')};
  $('drop').ondrop=e=>{
    $('drop').classList.remove('over');
    if(e.dataTransfer.files.length){e.preventDefault();addFiles([...e.dataTransfer.files])}
  };
}
function fileType(file){
  if(/^audio\//i.test(file.type)||/\.(mp3|wav|m4a|wma|aac|ogg|flac|aiff?|opus|amr|weba|mka)$/i.test(file.name))return 'audio';
  if(/^video\//i.test(file.type)||/\.(mp4|mov|mkv|avi|webm|m4v|flv|wmv|mpeg|mpg|3gp|ts|m2ts|ogv)$/i.test(file.name)&&!file.name.endsWith('.ts'))return 'video';
  return 'doc';
}
function stamp(t){
  if(!Number.isFinite(t))return '';
  const secs=Math.floor(t),pad=n=>String(n).padStart(2,'0');
  return (secs>=3600?pad(Math.floor(secs/3600))+':':'')+pad(Math.floor(secs%3600/60))+':'+pad(secs%60);
}
function fileSize(bytes){
  if(!Number.isFinite(bytes))return '';
  return bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KB':(bytes/1048576).toFixed(1)+' MB';
}
function materialList(d){
  const body=panel('资料清单');
  const files=d.files;
  vault.attachButtons(body,files,historyList.find(e=>e.data===d));
  const names=files.filter(f=>!f.url&&(isMedia(f)||!f.text)&&!f.busy).map(f=>f.name);
  body.append(make('p',[files.length+' 份资料',d.reference?'另有粘贴文字 '+count(d.reference):'',files.some(f=>f.url)?'链接仅作引用，未联网读取':''].filter(Boolean).join(' · ')));
  if(names.length)body.append(make('div','请在目标平台另附原件：'+names.join('、'),'attachNotice'));
  if(!files.length&&!d.reference)body.append(make('p','这次任务仅使用背景与目标。','infoLine'));
  function appendDetails(title,meta,note,content){
    const row=make('div',null,'fileDetail');
    row.append(make('strong',title),make('div',meta.filter(Boolean).join(' · '),'fileMeta'));
    if(note)row.append(make('div',note,'fileNote'));
    if(content){
      const details=make('details',null,'recap');
      details.append(make('summary','查看文字 · '+count(content)),make('div',content,'plainNote'));row.append(details);
    }
    body.append(row);
  }
  if(d.reference)appendDetails('粘贴文字',['随任务提供'],'',d.reference);
  for(const f of files){
    const state=f.busy?'读取中':f.url?f.text?'链接与摘录':'仅引用链接':isMedia(f)?f.text?'含笔记，另附原件':'另附原件':f.text?'已包含正文':'仅文件名，另附原件';
    appendDetails(f.name,[f.platform,sourceNames[f.type],fileSize(f.bytes),f.duration,f.range,state],
      [f.url&&f.title?f.url:'',f.summary?'内容：'+f.summary:'','用途：'+(f.use||'未指定'),f.error].filter(Boolean).join('\n'),f.text);
  }
}
function showFiles(){
  window.susuDraftChanged?.();
  const list=$('fileList');
  list.replaceChildren();
  let docs=false,media=false,links=false;
  for(const f of uploads){
    const line=make('div',null,'source '+f.type);
    const icon=make('span',null,'sourceIcon');icon.innerHTML=sourceIcons[f.type];
    const body=make('div',null,'sourceDesc');
    const label=f.platform?f.platform+' · '+f.name:f.name;
    const title=make('b',label);title.title=f.url||f.name;
    let detail=[];
    if(f.url){links=true;detail.push(sourceNames[f.type]+'链接',f.text?'已附摘录':'未读取原文')}
    else if(isMedia(f)){
      media=true;detail.push(sourceNames[f.type],f.duration,f.text?'已附文字':'可补充转写稿');
    }else{
      docs=true;detail.push(f.busy?'读取中…':f.text?'正文 '+count(f.text):'仅引用文件名');
    }
    detail.push(fileSize(f.bytes),f.range,f.summary,f.use);
    if(!f.url&&isMedia(f)&&!f.file&&!f.asset)detail.unshift('需重新关联原件');
    const meta=make('small',detail.filter(Boolean).join(' · '));
    meta.title=f.error||meta.textContent;
    body.append(title,meta);
    const info=btn('编辑',()=>f.url?linkEditor(f.type,f):isMedia(f)?vault.media(f):inspectDoc(f),'accent');
    info.disabled=!!f.busy;info.setAttribute('aria-label','编辑 '+label);
    const remove=btn('',()=>{uploads=uploads.filter(x=>x!==f);showFiles();markDirty()});
    remove.innerHTML='<svg><use href="#i-X"/></svg>';remove.setAttribute('aria-label','移除 '+label);
    line.append(icon,body,info,remove);list.append(line);
  }
  $('generate').disabled=uploads.some(f=>f.busy);
  const notes=[];
  if(docs&&uploads.some(f=>!f.url&&f.type==='doc'&&!f.text&&!f.busy))notes.push('仅列文件名的资料需另附原件。');
  if(media)notes.push('点「编辑」可预览、标记时段和补充转写稿。音视频需另附。');
  if(links)notes.push('仅引用链接，不自动访问。受限内容可补充摘录。');
  $('fileNotice').hidden=!notes.length;$('fileNotice').textContent=notes.join(' ');
  updateForm();
}
function watchDuration(f){
  const player=make(f.type),url=URL.createObjectURL(f.file);
  let disposed=false;
  const release=()=>{
    if(disposed)return;disposed=true;
    clearTimeout(timer);URL.revokeObjectURL(url);
    player.removeAttribute('src');player.load();
  };
  const timer=setTimeout(release,10000);
  player.preload='metadata';
  player.onloadedmetadata=()=>{
    if(uploads.includes(f)&&Number.isFinite(player.duration)){f.duration=stamp(player.duration);showFiles()}
    release();
  };
  player.onerror=release;player.src=url;
}
async function addFiles(files){
  const queue=[];
  for(const file of files){
    const missing=uploads.find(x=>isMedia(x)&&!x.url&&!x.file&&x.name===file.name&&x.bytes===file.size);
    if(missing){missing.file=file;watchDuration(missing);toast('已重新关联「'+file.name+'」');continue}
    if(uploads.some(x=>x.file===file||(!x.url&&x.name===file.name&&x.bytes===file.size&&x.modified===file.lastModified))){toast('已添加过这份文件');continue}
    const type=fileType(file);
    const data={type,name:file.name,text:'',busy:type==='doc',use:'',bytes:file.size,modified:file.lastModified};
    data.file=file;uploads.push(data);
    if(isMedia(data)){data.file=file;watchDuration(data)}
    else queue.push([file,data]);
  }
  showFiles();markDirty();
  for(const [file,data] of queue){
    if(!uploads.includes(data))continue;
    try{
      data.text=await readSource(file,data);
      if(uploads.filter(f=>f.type==='doc').reduce((n,f)=>n+f.text.length,0)>500000){data.text='';data.error='文档总字数超过 50 万字'}
    }catch(err){data.error=/[一-龥]/.test(err.message)?err.message:'无法读取该文件的文字'}
    finally{data.busy=false;showFiles()}
  }
}
function sourceField(parent,title,key,value,hint,rows=0){
  const field=make(rows?'textarea':'input');
  field.id='src-'+key;field.value=value||'';field.placeholder=hint||'';
  if(rows)field.rows=rows;
  const label=make('label',title,'sourceField');label.htmlFor=field.id;
  parent.append(label,field);
  return field;
}
function modalActions(body,caption,save){
  const bar=make('div',null,'dialogBar');
  bar.append(btn('取消',closePanel,'outlined'),btn(caption,save,'outlined blue'));body.append(bar);
}
function finishSources(){closePanel();markDirty();showFiles()}
function summaryField(body,f){
  return sourceField(body,'内容说明（选填）','summary',f?.summary,'例如：本月有效规则，对照通话记录核验');
}
function inspectDoc(f){
  const body=panel('编辑文档');
  body.append(make('strong',f.name),make('p',f.error||'可核对提取内容。扫描图像、排版和部分公式无法还原。','infoLine'));
  const summary=summaryField(body,f);
  const use=sourceField(body,'资料用途（选填）','use',f.use,'例：作为判断是否达标的评分规则');
  const ta=sourceField(body,'文件正文','text',f.text||f.original,'粘贴需要交给 AI 的资料正文',8);
  if(f.html){
    const group=make('div',null,'inline htmlOptions');
    const initial=ta.value;
    for(const [caption,content] of [['提取网页文字',readableHTML(f.html)],['使用 HTML 源码',f.html],['恢复原内容',initial]]){
      group.append(btn(caption,()=>{ta.value=content;ta.oninput();ta.focus()},'accent'));
    }
    body.append(group);
  }
  const check=make('input');check.type='checkbox';check.checked=!f.text;
  const line=make('label',null,'checkLine');line.append(check,document.createTextNode('仅引用文件名，使用时另附原件'));
  body.append(line);
  ta.oninput=()=>{check.checked=!ta.value.trim()};
  if(!ta.value){
    const reload=make('input');reload.type='file';reload.hidden=true;reload.id='reloadDoc';
    const message=make('p','重新选择同名原件可尝试提取文字。','infoLine');
    const read=btn('重新读取原件',()=>reload.click(),'accent');
    body.append(message,read,reload);
    reload.onchange=async()=>{
      const file=reload.files[0];reload.value='';if(!file)return;
      if(file.name!==f.name||file.size!==f.bytes){message.textContent='文件名或大小与记录不同。更换资料请先移除旧项。';return}
      read.disabled=true;message.textContent='读取中…';
      try{
        const result=await readSource(file,{});f.file=file;delete f.asset;
        ta.value=result;ta.oninput();message.textContent='已提取 '+count(result)+'，请核对后保存。';
      }catch{message.textContent='未提取到正文，可手动粘贴文字或保留文件名。'}
      finally{read.disabled=false}
    };
  }
  modalActions(body,'保存修改',()=>{
    const s=ta.value.trim();
    f.summary=summary.value.trim();f.use=use.value.trim();f.original=check.checked?s:'';f.text=check.checked?'':s;
    if(s)f.error='';finishSources();
  });
}
function inspectMedia(f){
  const body=panel('编辑'+sourceNames[f.type]);
  body.append(make('strong',f.name));
  if(f.file){
    const player=make(f.type);player.controls=true;player.playsInline=true;
    const url=URL.createObjectURL(f.file);
    const fail=make('p','当前浏览器无法播放此格式。仍可填写重点时段或粘贴转写文字。','infoLine');fail.hidden=true;
    player.onerror=()=>{fail.hidden=false;player.hidden=true};
    player.src=url;
    body.append(player,fail);
    $('panel').addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();URL.revokeObjectURL(url)},{once:true});
  }
  else body.append(make('p','仅保留了资料信息和已填文字。如需预览，请关闭此窗口，重新选择同名、同大小的原件。','attachNotice'));
  const summary=summaryField(body,f);
  const range=sourceField(body,'重点时段（选填）','range',f.range,'例：00:15–01:30、03:20–结尾');
  const use=sourceField(body,'希望重点分析什么？（选填）','use',f.use,f.type==='video'?'例：对比课前、课末孩子的独立回答':'例：听取客户原话，区分已确认的需求和推测');
  const text=sourceField(body,'字幕、转写稿或笔记（选填）','text',f.text,'可粘贴带时间戳的片段，或写下你观察到的内容。',4);
  body.append(make('p','本页不自动转写。提交的需求包含文件名和你填写的内容，请在对话中另附音视频。','infoLine'));
  modalActions(body,'保存修改',()=>{Object.assign(f,{summary:summary.value.trim(),range:range.value.trim(),use:use.value.trim(),text:text.value.trim()});finishSources()});
}
function suggestPlatform(url){
  const target=(url.protocol+'//'+url.hostname+url.pathname).toLowerCase();
  if(/workbuddy|work-buddy/.test(target))return 'WorkBuddy';
  if(/doubao|doubaoapp/.test(target))return '豆包';
  if(/codex/.test(target))return 'Codex';
  return '';
}
function parseSourceUrl(input,chat){
  let s=input.trim();
  if(/^[\w-]+(?:\.[\w-]+)+(?::\d+)?(?:[/?#]|$)/.test(s))s='https://'+s;
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)||/[\s<>"\u0000-\u001f]/.test(s))return null;
  try{
    const u=new URL(s);
    const protocols=chat?['https:','http:','codex:','workbuddy:','doubao:']:['https:','http:'];
    if(!protocols.includes(u.protocol)||!u.hostname||u.username||u.password)return null;
    return {url:s,platform:suggestPlatform(u),host:u.hostname};
  }catch{return null}
}
function linkEditor(type,entry=null){
  const chat=type==='chat';
  const body=panel((entry?'编辑':'添加')+(chat?'聊天记录分析链接':'网站地址'));
  const kindLabel=make('label',chat?'对话平台':'链接类型','sourceField first');
  const platforms=chat?['自动识别','Codex','WorkBuddy','豆包','其他']:['网站','视频','音频'];
  const options=make('div',null,'choices small linkOptions');
  let selected=chat?(entry?.platform||'自动识别'):sourceNames[type];
  const buttons=platforms.map(p=>{
    const b=btn(p,()=>{selected=p;refresh()});options.append(b);return b;
  });
  const address=make('div');
  body.append(kindLabel,options,address);
  const input=sourceField(address,chat?'对话或分析链接 *':'链接地址 *','url',entry?.url,entry?'粘贴链接':chat?'粘贴分享链接或应用内链接，每行一条':'例如 https://example.com/course，每行一条',entry?2:3);
  input.spellcheck=false;
  const error=make('p','','error');error.hidden=true;error.setAttribute('role','alert');body.append(error);
  const extra=make('div');body.append(extra);
  const title=sourceField(extra,chat?'对话主题（选填）':'资料名称（选填）','title',entry?.title,chat?'例：试课回访方案讨论':'例：课程说明页');
  const summary=summaryField(extra,entry);
  const range=sourceField(extra,'重点时段（选填）','range',entry?.range,'例：00:15–02:30');
  const purpose=sourceField(body,chat?'分析重点（选填）':'资料用途（选填）','use',entry?.use,chat?'例：提取最终确认的规则、修改原因和未完成事项':'例：核对产品权益和适用条件');
  const excerpts=make('div');body.append(excerpts);
  const text=sourceField(excerpts,chat?'聊天原文或分析摘录（选填）':'正文、字幕或摘录（选填）','text',entry?.text,'若链接需要登录，可把关键片段粘贴到这里。',3);
  const hint=make('p',null,'infoLine');body.append(hint);
  const values=()=>input.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  function refresh(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(platforms[i]===selected)));
    const multi=values().length>1;
    const timed=selected==='视频'||selected==='音频';
    range.hidden=range.previousElementSibling.hidden=!timed;
    extra.hidden=excerpts.hidden=multi;
    hint.textContent=multi?'将按行分别添加，以上用途适用于所有链接。添加后可逐条编辑。':'网页仅保存引用信息，不会访问链接。请确认目标平台有权限阅读，或补充关键原文。';
    error.hidden=true;
  }
  input.oninput=refresh;refresh();
  const reject=msg=>{error.textContent=msg;error.hidden=false;input.focus()};
  modalActions(body,entry?'保存修改':'添加链接',()=>{
    const rows=values(),items=[];
    if(!rows.length)return reject('请先粘贴链接。');
    if(entry&&rows.length!==1)return reject('编辑时请保留一条链接，其他链接可单独添加。');
    const kind=chat?'chat':selected==='视频'?'video':selected==='音频'?'audio':'site';
    const seen=new Set(uploads.filter(f=>f!==entry&&f.url).map(f=>f.url));
    for(const [i,line] of rows.entries()){
      const parsed=parseSourceUrl(line,chat);
      if(!parsed)return reject('第 '+(i+1)+' 条地址无效。请粘贴完整的 HTTP、HTTPS'+(chat?' 或应用内':'')+' 链接，每行一条。');
      if(seen.has(parsed.url))return reject('第 '+(i+1)+' 条链接已存在，请移除重复项。');
      seen.add(parsed.url);
      const single=rows.length===1;
      const titleText=single?title.value.trim():'';
      const platform=chat?(selected==='自动识别'?parsed.platform:selected):'';
      if(chat&&!platform)return reject('第 '+(i+1)+' 条链接无法识别平台，请指定 Codex、WorkBuddy、豆包或其他。');
      items.push({type:kind,url:parsed.url,platform,title:titleText,name:titleText||parsed.url,
        summary:single?summary.value.trim():'',use:purpose.value.trim(),range:single&&isMedia({type:kind})?range.value.trim():'',text:single?text.value.trim():''});
    }
    if(entry)Object.assign(entry,items[0]);else uploads.push(...items);
    finishSources();
  });
  input.focus();
}

const $=id=>document.getElementById(id);
const count=t=>chars(t)+' 字';
function make(tag,content,css){const e=document.createElement(tag);if(css)e.className=css;if(content!=null)e.textContent=content;return e}
function btn(label,run,css){const e=make('button',label,css);e.type='button';e.onclick=run;return e}
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=id=>$(id).value.trim();
const sessionMode=false;
const historyList=[];
let currentEntry=null,dirty=false,templateKey='',restored=false;
let uploads=[],notifyTimer,sessionState=sessionMode&&!document.documentElement.dataset.localOnly?'ready':'manual';
function toast(text){clearTimeout(notifyTimer);$('toast').textContent=text;$('toast').hidden=false;notifyTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function panel(title){
 clearAI('recommend');
 $('dialogTitle').textContent=title;const body=$('dialogContent');body.replaceChildren();
 if(!$('panel').open)$('panel').showModal();body.scrollTop=0;return body;
}
function closePanel(){$('panel').close()}
$('close').onclick=closePanel;
$('panel').addEventListener('close',()=>{if(!$('panel').open){clearAI('recommend');$('dialogContent').replaceChildren()}});
$('panel').onclick=e=>{if(e.target!==$('panel'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()};
function confirmChange(msg,then){
 const b=panel('确认更改');b.append(make('p',msg));modalActions(b,'确定',()=>{closePanel();then()});
}
function downloadFile(text,filename,type='text/plain;charset=utf-8'){
  const blob=new Blob([text],{type});
  const a=make('a');
  a.href=URL.createObjectURL(blob);
  a.download=filename;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
function saveText(prompt,filename){
  downloadFile(prompt.text,filename||'AI指令_'+prompt.mode+'_'+prompt.place.replace(/[\\/:*?"<>|\x00-\x1F]/g,'').slice(0,24)+'_v'+String(prompt.version||1).padStart(2,'0')+'.txt');
  toast('已导出 UTF-8 格式的 TXT 文件');
}
async function copyText(text,message='已复制完整提示词'){
  try{await navigator.clipboard.writeText(text)}
  catch{
    const copy=make('textarea');copy.value=text;copy.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(copy);copy.select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}finally{copy.remove()}
    if(!ok){
      const body=panel('浏览器限制自动复制');
      copy.removeAttribute('style');copy.rows=9;copy.readOnly=true;
      body.append(make('p','已选中原文，请使用复制快捷键。'),copy);copy.select();
      return false;
    }
  }
  toast(message);
  return true;
}
function dataFromForm(){return {reference:[$('reference').value.trim(),window.susuView?.sources()].filter(Boolean).join('\n\n'),files:uploads}}
function markDirty(){window.susuDraftChanged?.();clearAI('generator');dirty=true;if(state)state.invalid=true;updateForm()}
function updateForm(){
 window.susuDraftChanged?.();
 $('checkFiles').hidden=!uploads.length&&!dataFromForm().reference;$('inputNote').textContent='';
 $('previewCard').disabled=uploads.some(f=>f.busy);
}
function materials(){
 const {reference}=dataFromForm();
 const list=uploads.map(f=>({名称:f.title||f.name,类型:sourceNames[f.type],平台:f.platform,用途:f.use,说明:f.summary,时段:f.range,链接:f.url,文字:f.text,需要原件:!f.url&&(isMedia(f)||!f.text)}));
 if(reference)list.unshift({名称:'粘贴的参考资料',类型:'文字',文字:reference});
 return list;
}

function lengthStatus(text,prompt){
  const n=chars(text);
  if(!prompt)return count(text);
  if(prompt.max&&n>prompt.max)return count(text)+' · 超出 '+digits(n-prompt.max)+' 字';
  return prompt.max?digits(n)+' / '+digits(prompt.max)+' 字':count(text);
}
function renderText(p=$('preview'),text=$('raw').value){
  const frag=document.createDocumentFragment();
  let lines=[],block=false;
  function flush(){
    if(!lines.length)return;
    frag.append(make(block?'blockquote':'div',lines.join('\n').replace(/^\n+|\n+$/g,''))); lines=[];
  }
  for(const line of text.split('\n')){
    const heading=line.match(/^(#{2,4}) (.*)$/);
    if(heading){flush();frag.append(make('h'+(heading[1].length+1),heading[2]));block=false;continue}
    const quote=line.startsWith('> ');
    if(block!==quote)flush();
    block=quote;lines.push(quote?line.slice(2):line);
  }
  flush();p.replaceChildren(frag);p.scrollTop=0;
}
function scrollToItem(id){
  $(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
}
function briefDownload(prompt){
  return btn('下载任务资料.txt',()=>saveText({text:prompt.supplement},'任务资料.txt'),'briefFile');
}
$('help').onclick=()=>{
  const body=panel('使用说明');
  body.append(make('p','网页版默认未连接 AI 模型。可在浏览器中整理需求、使用模板、管理提示词库和历史。下方涉及模型的步骤在本机连接后可用。','infoLine'));
  for(const [title,text] of [
    ['01　选择输入方式','首页可选「一句话描述」或「填写需求卡」。开始后只显示当前方式，返回第一步即可切换。核对需求卡后点一次「确认需求，生成提示词」即可。'],
    ['提示词优化','在「生成」中打开「优化已有提示词」，选择项目、粘贴原话，点击「优化提示词」。可缩小到某个事项，展开查看将发给模型的历史摘录。每个事项优先取常用版，没有常用版则取最新版。选「不引用历史」只改写原话。优化结果可以编辑、复制或存入提示词库，不会覆盖原版本。'],
    ['02　组合参考资料','文字、文档、视频、音频、网站和聊天记录可同时添加。每项可单独注明用途。点「编辑」补充说明、核对摘录或指定时间段。'],
    ['文档','支持 TXT、MD、CSV、JSON、HTML、DOCX、XLSX、PPTX 和文字型 PDF。表格取原始值，扫描页和图片不会自动识别。单个文档超过 16 MB、超过 24 万字、无法提取文字或文档正文总计超过 50 万字时保留文件名，可手动补充内容。'],
    ['视频与音频','可选择本地文件，浏览器支持的格式可预览，也可从「网站地址」添加线上音视频。请填写重点时段、分析目的，或粘贴字幕和转写稿。网页不自动听写，不将媒体文件打包进 TXT。需要核实画面或声音时，请在目标平台另附原件。'],
    ['网站和聊天记录','可添加多条链接。支持 Codex、WorkBuddy、豆包对话或分析链接。网页只传递链接和摘录，不抓取正文。受限链接可粘贴原文或添加导出的聊天文件。分享前请检查链接权限和敏感信息。'],
    ['03　选择用途与格式','告诉 AI 提示词将用在哪里。没有固定格式时由 AI 安排结构。选择「有」可指定格式，或粘贴自己的完整模板。指定 JSON 时可填一段示例，也可以用文字说明字段。'],
    ['04　提示词字数与精细度','默认要求 AI 将提示词控制在 3000 字以内，可另选上限或不限字数。精简版突出关键指令，标准版写清步骤，详细版说明判断条件，深度版增加边界案例和复核方法。收到正文后按实际字符统计，包含标点、空格和换行。超出上限时可以编辑或请 AI 精简。'],
    ['05　模型设置','优先使用技能会话或客户端提供的对话入口。本机服务可连接内置云服务地址。独立文件、任意转发地址和本地自设的模型地址不会收到受保护的任务。测试连接会向所选接口发送一条短消息，可能产生少量费用。保存默认设置只保留服务商、地址、模型名称和优先顺序。密钥刷新后失效。'],
    ['生成与审核','AI 会结合资料和每轮回答按需追问，重述需求、整理卡片。在确认页核对边界、提示词设置和资料。确认后，AI 生成提示词并另行审核，有问题时自动修订一次并复审。'],
    ['等待与重试','梳理、生成和审核时可切到其他页面。完成后点击「查看」返回。编辑本次输入会停止沿用旧回复。客户端一次处理一条请求，排队时可单独取消。只有通过检查的完整响应才会显示在页面中。可在「设置 → 模型设置」查看本页请求耗时。'],
    ['接口连接失败','请在自己的客户端打开完整工作台，或从技能目录的 assets 文件夹启动 SUSU5_启动模型版.cmd。不同入口的历史和默认配置独立，请在切换前备份。'],
    ['06　场景模板','在提示词生成页点击「选择模板」即可填入示例。已有草稿或附件时，选「仅套用设置」可保留自己的需求和资料。项目、提示词字数和精细度都保持不变。需要对比或预览模板时，可进入「模板」页。'],
    ['07　归档与隐私','在「设置 → 数据与备份」选择位置、导出或恢复备份。正式保存的资料包括附件原件。网页与客户端独立存储，可通过 ZIP 转移。未保存草稿及仅本次会话的内容不会进入备份。旧版缺少的原件可在历史的参考资料中补充。'],
    ['08　历史改版','按项目展开事项，查看每一版的提示词、需求和资料。编辑为新版会保留原文。重述并优化会先整理需求卡，确认后才生成。可将任一版设为常用。对比版本可选择任意两版，点“…”可恢复为新版、移动单个版本或存入提示词库。点击事项名称旁的铅笔可改名或连同全部版本移动。'],
    ['09　提示词库','可直接保存提示词、资料摘录或常用链接。内置 10 个分类和 33 个标签，可在“管理”中自定义。选择分类即可点选对应标签，也能手动填写。接入客户端或 API 后，选择“AI 推荐并预览”自动填写标题、分类和标签，修改后点击“确认保存”。手动保存不调用模型，项目可不选。文档原件随收藏一起保存，可在保存前移除原件。点击标题查看全文，选择“用作资料”可追加到生成器的参考资料。生成结果和历史记录都能直接存入库。'],
    ['填空与复制','“我的”和“社区”都可以切换卡片、展开和卡牌视图。卡牌中可左右切换、抽一张或翻开填写。点“填写并复制”，在正文的绿色区域填写。新建或编辑提示词时可选中文字后点“插入填空”，也可输入 {{名称}}。同名位置只填一次。社区收藏会保存空白模板，取消星标仍保留个人副本。填写内容只保留到本页刷新或关闭，点“用作资料”可将完成的正文带到生成器。'],
    ['查找与整理','关键词会匹配标题、正文、分类、标签、链接和项目名。多个关键词用空格隔开，须全部命中。选择“批量整理”可以调整多条收藏的分类和标签。AI 语义搜索会独立检查当前筛选范围，发送前可预览并取消附带正文摘录。']
  ])body.append(make('h3',title),make('p',text));
};

// Persist text and metadata per record. Keep original files, parser buffers and
// explicit session-only generations out of the database and portable backups.
const projects=[],phrases=[];
const matters=[];
const stores={projects,phrases,records:historyList,matters};
const localProject='inbox',temporary='session';
const uid=()=>crypto.randomUUID();
const projectName=id=>id===temporary?'仅本次会话':projects.find(p=>p.id===id)?.name||'未分类';
const projectOf=e=>e.data.project||localProject;
let db=null;
function storageProblem(message){
  $('storeAlert').hidden=false;
  $('storeAlert').textContent=message+' 请在「设置 → 数据与备份」导出重要内容。';
}
function storedItem(type,row){
  if(type!=='records')return row;
  const files=row.data.files.map(({file,html,original,...info})=>info);
  return {...row,data:{...row.data,files}};
}
let saves=Promise.resolve(true),pendingSaves=0;
function protectWrites(event){
 if(pendingSaves){event.preventDefault();event.returnValue=''}
}
function pendingSave(task){
 if(!pendingSaves++)window.addEventListener('beforeunload',protectWrites);
 return task.finally(()=>{if(!--pendingSaves)window.removeEventListener('beforeunload',protectWrites)});
}
function commit(changes){return vault.commit(changes)}
function persistRecord(e){
  if(projectOf(e)!==temporary)commit([['records',e]]);
}
async function startStudio(){
  document.querySelector('main').inert=true;
  try{
    const data=await vault.open();
    if(!data)return;
    db=true;
    let saved;
    for(const [k,items] of data){
      if(k==='catalog'){saved=items.find(x=>x.id==='library');continue}
      if(Object.hasOwn(stores,k))for(const item of items.sort((a,b)=>b.created-a.created))stores[k].push(item);
    }
    applyCatalog(includeTopics(saved?checkCatalog(saved):initialCatalog(),phrases));
  }catch(e){db=null;storageProblem(sessionMode?(e.studioOffline?e.message:'暂时无法读取本机历史，请检查工作台连接。'):'浏览器未允许本机存储。刷新或关闭后，本次内容会清空。')}
  document.querySelector('main').inert=false;
  refreshProjects();initHistory();if(sessionMode)buddyReset();renderPage();
  if(db)studioFlow.init();
  if(sessionMode&&db&&!window.susuStorageMonitor){window.susuStorageMonitor=true;startSyncMonitor()}
}
// Session mode only. Never reload the page or replace drafts, selection, pins or filters.
let syncRevision='',checkingSync=false;
async function checkStudioSync(){
 if(checkingSync||pendingSaves||document.hidden||document.querySelector('dialog[open]'))return;
 checkingSync=true;
 const badge=$('hmSync');
 try{
   const info=await (await sessionFetch('sync-info')).json();
   if($('sxReconnect')&&!$('syncPage').hidden&&!sxBusy)await renderSync();
   if(!info?.checked)return;
   const origins=JSON.stringify(info.origins||{});
   if(origins!==JSON.stringify(sxOrigins)){
     sxOrigins=info.origins||{};
     if(!$('historyPage').hidden&&$('clientFilter').value)renderHistory();
   }
   const at=new Date(info.checked).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
   badge.hidden=false;
   badge.textContent='同步检查 '+at+(info.pending?' · '+info.pending+' 条处理中':'')+(info.held?' · '+info.held+' 条待确认':'')+(info.problems?' · 有来源待核实':'');
   badge.title='前往「同步」查看待确认项。历史记录中的自动归档版本可在原始需求里查看来源。';
   if(!info.revision||info.revision===syncRevision)return;
   const edit=saves,remote=Object.fromEntries(await (await sessionFetch('workspace')).json());
   if(edit!==saves||pendingSaves||document.querySelector('dialog[open]'))return;
   const known=new Set(historyList.map(e=>e.id));
   const fresh=remote.records.filter(e=>['codex-local-v1','studio-sync-v2'].includes(e.syncedBy)&&!known.has(e.id));
   for(const e of fresh){
     const m=remote.matters.find(x=>x.id===e.matter),p=remote.projects.find(x=>x.id===e.data.project);
     if(!m||!p)continue;
     if(!projects.some(x=>x.id===p.id))projects.unshift(p);
     const prev=getMatter(m.id);
     if(!prev)matters.unshift(m);else prev.high=Math.max(prev.high,m.high);
     historyList.unshift(e);
   }
   syncRevision=info.revision;
   if(fresh.length){
     historyList.sort((a,b)=>b.created-a.created);
     const scroll=$('recordPrompt').scrollTop,folders=$('hmFolders').scrollTop;
     refreshProjects();
     $('recordPrompt').scrollTop=scroll;$('hmFolders').scrollTop=folders;
     if(!$('historyPage').hidden)toast('已同步 '+fresh.length+' 条历史');
   }
 }catch(e){
   if(!badge.hidden)badge.title='暂时无法检查更新，已显示上一次同步状态。';
   if(e.studioOffline&&!$('syncPage').hidden&&!sxBusy)sxOffline();
 }
 finally{checkingSync=false}
}
// Client onboarding, draft hand-off and task feedback. No model configuration is serialized.
const studioFlow=(()=>{
 const selector='susu5:first-sources', max=32*1024*1024, limit=160*1024*1024;
 const ensure=(v,m='草稿格式或校验值无效，已保留当前内容。')=>{if(!v)throw Error(m)};
 const str=x=>typeof x==='string'?x:'';
 const clientNames=()=>Object.entries(studioAgents).map(([id,v])=>[id,v[0]]);
 function setup(dialog){
  if(buddy.mode||!buddy.admin)return ()=>{};
  const details=make('details',null,'firstSources'),boxes=make('div',null,'sourceChecks');
  const summary=make('summary','同时收取其他对话的提示词 · 可选');
  details.append(summary,make('p','只勾选你允许的来源。工作台打开时定期扫描已授权的回执和文件，Codex 对话采集与 AI 归档还需在 Codex 启用归档任务。'),boxes);
  for(const [id,title] of clientNames()){
   const label=make('label'),input=make('input');input.type='checkbox';input.value=id;input.name='syncFrom';
   label.append(input,make('span',title));boxes.append(label)
  }
  const selected=()=>[...boxes.querySelectorAll('input:checked')].map(e=>e.value);
  boxes.onchange=()=>summary.textContent=selected().length?'收取成稿 · 已选 '+selected().length+' 个来源':'同时收取其他对话的提示词 · 可选';
  dialog.append(details,make('p','下面的保存方式只用于工作台内的新提示词。未勾选的来源保持原设置。','flowHint'));
  return mode=>{
   if(mode==='test'||!selected().length)return;
   try{sessionStorage.setItem(selector,JSON.stringify({mode,client:studioClient,ids:selected()}))}
   catch{setTimeout(()=>toast('请在「同步」页选择来源。'),0)}
  };
 }
 const taskText='请为本机 SUSU5 提示词工作台检查已有的增量归档任务。已有则复用，不重复创建。仅在我已授权的来源范围内，按已安装技能的同步说明设置每小时检查一次的归档任务，遵守工作台的归档间隔。保留原项目、事项和历史，跨端同稿去重，修改稿追加版本。禁止读取凭据、未授权来源和私有聊天缓存。请核实任务状态后告诉我。';
 function syncSummary(root,state){
  const active=state.clients.filter(x=>x.enabled);
  const info=make('section',null,'syncScope');info.id='syncScope';
  info.append(make('strong','已授权 '+active.length+' / '+state.clients.length+' 个来源'),
    make('span',active.length?'工作台开启时自动扫描已授权文件与回执。':'自动保存只保存本工作台生成的内容。'),
    make('span',state.lastRun?'上次完成归档 '+sxTime(state.lastRun*1000):'尚无完成归档的记录'));
  if(active.length)info.append(btn('在 Codex 启用定时归档',()=>{
   const b=panel('定时归档');
   b.append(make('p','把指令发送给 Codex，按客户端提示确认。只有完成授权并成功运行后，才会显示归档时间。'),
    make('p','已授权来源 · '+active.map(c=>c.label).join('、'),'draftMeta'),make('p',taskText,'draftQuote'),
    btn('复制归档指令',()=>copyText(taskText,'已复制，请发送给 Codex'),'go'))
  },'accent'));
  root.append(info)
 }
 let scanTimer,scanning=false;
 async function scan(quiet){
  if(scanning||!db||document.hidden||sxBusy||pendingSaves||[...aiTasks.values()].some(t=>t.running))return;
  scanning=true;
  try{
   const st=await sxRequest({op:'status'});
   if(!st.clients.some(c=>c.enabled))return;
   if(quiet&&Date.now()-Number(st.checked||0)<290000)return;
   const after=await sxRequest({op:'scan'});
   if(after.last?.new)toast('收到 '+after.last.new+' 份成稿，可在「同步」查看归档进度');
   if(!$('syncPage').hidden&&!sxBusy&&!document.querySelector('dialog[open]'))sxPaint(after)
  }catch{if(!quiet)toast('自动扫描未完成，请到「同步」检查来源。')}
  finally{scanning=false}
 }
 async function sources(){
  if(!historySetup||!buddy.admin||buddy.mode==='test'||scanTimer)return;
  let selection;
  try{selection=JSON.parse(sessionStorage.getItem(selector)||'null')}catch{}
  if(selection?.client===studioClient&&selection.mode===buddy.mode&&Array.isArray(selection.ids)){
   try{
    let st=await sxRequest({op:'status'});
    for(const id of selection.ids)if(st.clients.some(c=>c.id===id&&!c.enabled)){
     st=await sxRequest({op:'toggle',client:id,enabled:true})
    }
    sessionStorage.removeItem(selector);
    toast('来源已授权。请在「同步」查看收取情况并启用定时归档。');
    if(!$('syncPage').hidden)sxPaint(st)
   }catch{try{sessionStorage.removeItem(selector)}catch{}toast('部分来源未能启用，请在「同步」核对。')}
  }
  scanTimer=setInterval(()=>scan(true),300000);
  setTimeout(()=>scan(!selection),1400)
 }
 function watch(task,last){
  const time=make('small','','flowTime');time.setAttribute('aria-live','off');
  task.row.querySelector('.flowTime')?.remove();task.row.lastElementChild.before(time);
  const set=()=>{
   if(!task.running||!task.row.contains(time)){clearInterval(timer);return}
   const sec=Math.floor((performance.now()-(last.sent||last.start))/1000);
   const stage={launch:'正在启动模型',started:'会话已就绪',working:'模型处理中'}[last.progress];
   time.textContent=(stage?stage+' · ':'')+sec+' 秒'+(sec>=8?' · 可先浏览词库或历史':'')
  };
  const timer=setInterval(set,500);set()
 }
 const selected=()=>!$('optimizePage')?.hidden?'opt':directMode?'form':'idea';
 const draftKeys=['name','title','type','url','platform','summary','use','range','text','error'];
 function snapshot(){
  const mode=selected(),opt=mode==='opt',d=directMode?readDirect():{...seed};
  const answered=state?.list?.map((q,i)=>answerAt(i)?q.title+' '+answerAt(i):'').filter(Boolean).join('\n')||'';
  const prefs=state?.settings||savedSettings;
  const card=state?.phase===2&&state.card?Object.fromEntries(keys.map(k=>[k,str(state.card[k])])):null;
  const data={schema:'susu5-input-v1',mode,idea:opt?opInput.value:$('idea').value,
   card:opt?{}:card||d,review:!!card,reference:opt?'':[dataFromForm().reference,answered].filter(Boolean).join('\n\n'),
   role:opt?'':val('workRole'),limits:opt?'':val('workExtra'),template:opt?'':templateKey,
   prefs:{...prefs},format:fixedFormat()?$('answerKind').value:'',spec:val('answerSpec'),
   opt:opt?deskStudio.draftOpt():null,files:[]};
  const files=opt?[]:uploads.slice();
  for(const f of files)data.files.push({...Object.fromEntries(draftKeys.map(k=>[k,str(f[k])])),bytes:f.file?.size||f.bytes||0,modified:f.file?.lastModified||f.modified||0});
  return {data,files}
 }
 const notEmpty=d=>!!(d.idea?.trim()||d.reference?.trim()||d.files.length||d.role||d.limits||d.opt?.extra||d.opt?.material||Object.entries(d.card).some(([k,v])=>v&&k!=='missing'));
 const filled=()=>notEmpty(snapshot().data);
 const cache=new WeakMap();
 async function pack({data,files},maxBytes){
  const z=new JSZip(),seen=new Set();let size=0;
  for(const [i,f] of files.entries()){
   const item=data.files[i];
   if(item.url)continue;
   if(f.busy)throw Error('资料仍在读取，请稍后再试。');
   if((size+=item.bytes)>maxBytes)throw Error('附件超出草稿容量，请移除大文件后重试。');
   if(!f.file&&!f.asset){item.missing=true;continue}
   const buf=f.file?await f.file.arrayBuffer():await vault.asset(f.asset);
   const id=f.file&&cache.get(f.file)||await vault.sha(buf);
   if(f.file)cache.set(f.file,id);
   item.hash=id;item.bytes=buf.byteLength;
   if(!seen.has(id))z.file('attachments/'+id,buf,{createFolders:false});
   seen.add(id)
  }
  const text=JSON.stringify(data);
  ensure(text.length<2500000,'草稿文字过长，请缩短资料后再试。');
  z.file('workspace.json',text);z.file('manifest.json',JSON.stringify({type:'susu5-input-v1',hash:await vault.sha(text)}));
  const buf=await z.generateAsync({type:'arraybuffer',compression:'STORE'});
  ensure(buf.byteLength<=maxBytes,'草稿过大，请使用手动导出或移除大文件。');return buf
 }
 async function unpack(bytes,local=false){
  ensure(bytes.byteLength<=limit);
  const names=vault.safeZip(bytes),z=await JSZip.loadAsync(bytes,{checkCRC32:true});
  const text=await z.file('workspace.json').async('string'),meta=vault.readJson(await z.file('manifest.json').async('string'));
  ensure(text.length<2500000&&meta.type==='susu5-input-v1'&&meta.hash===await vault.sha(text));
  const raw=vault.readJson(text);
  ensure(raw.schema===meta.type&&['idea','form','opt'].includes(raw.mode)&&Array.isArray(raw.files)&&raw.files.length<=200);
  const prefs=o=>{ensure(o&&lengthOptions.includes(o.length)&&Object.hasOwn(levels,o.detail)&&str(o.platform).length<=150);
   return {length:o.length,detail:o.detail,platform:str(o.platform)}};
  const data={idea:str(raw.idea),mode:raw.mode,card:{},reference:str(raw.reference),role:str(raw.role),limits:str(raw.limits),
    template:str(raw.template),format:str(raw.format),spec:str(raw.spec),prefs:prefs(raw.prefs),review:raw.review===true,files:[]};
  if(local){data.localProject=str(raw.localProject);data.localMatter=str(raw.localMatter)}
  for(const k of keys)if(str(raw.card?.[k]))data.card[k]=raw.card[k];
  if(raw.mode==='opt')data.opt={extra:str(raw.opt?.extra),material:str(raw.opt?.material),prefs:{...prefs(raw.opt.prefs),format:str(raw.opt.prefs.format)}};
  let size=0;
  const ids=new Set();
  for(const row of raw.files){
   const f=Object.fromEntries(draftKeys.map(k=>[k,str(row[k])]));
   ensure(Object.hasOwn(sourceNames,f.type)&&f.name);
   if(f.url)ensure(parseSourceUrl(f.url,f.type==='chat')?.url===f.url);
   else if(row.hash){
    const id=row.hash;
    ensure(/^[a-f0-9]{64}$/.test(id)&&names.has('attachments/'+id)&&!/[\\/\0]/.test(f.name));
    const buf=await z.file('attachments/'+id).async('arraybuffer');
    ensure((size+=buf.byteLength)<=limit&&buf.byteLength===row.bytes&&await vault.sha(buf)===id);
    ids.add(id);f.bytes=buf.byteLength;f.modified=Number.isSafeInteger(row.modified)?row.modified:0;
    f.file=new File([buf],f.name,{lastModified:f.modified});
   }else{ensure(row.missing===true);f.error='缺少原件，请重新添加'}
   data.files.push(f)
  }
  ensure(names.size===ids.size+2);return data
 }


 let initialized=false,ready=false,suspend=false,savePending=false,again=false,slow=null,last='',saved=null,unwritten=false,disabled=false,dirtyBeforeReady=false;
 const visible=()=>!$('generatorPage').hidden||!$('optimizePage').hidden;
 function paint(status,msg){
  for(const b of document.querySelectorAll('.draftMenu')){b.dataset.state=status;b.title=msg;b.setAttribute('aria-label','草稿 · '+msg)}
 }
 const maySave=()=>!sessionMode||historySetup&&buddy.mode==='shared'&&$('project').value!==temporary;
 async function clearSaved(){
  disabled=true;clearTimeout(slow);slow=null;
  try{
   while(savePending)await new Promise(r=>setTimeout(r,30));
   await vault.draft(null);last='';saved=null;unwritten=false;ready=true;paint('','已清除')
  }finally{disabled=false}
 }
 async function committedOpt(){
  if(!ready||!maySave()||saved?.mode!=='opt'||saved.idea!==opInput.value)return;
  try{await clearSaved()}catch{toast('版本已保存，旧草稿未能清除。')}
 }
 function restore(d,local=false){
  suspend=true;
  try{
   if(d.mode==='opt'){
    if(location.hash!=='#/optimize')location.hash='/optimize';
    opInput.value=d.idea;deskStudio.applyDraftOpt(d.opt);
   }else{
    if($('generatorPage').hidden)location.hash='/generator';
    reset();
    if(local&&d.localProject&&[...$('project').options].some(o=>o.value===d.localProject)){
     $('project').value=d.localProject;syncSaveMatter(d.localMatter||'')
    }
    uploads=d.files.slice();$('idea').value=d.idea;$('reference').value=d.reference;
    seed={...d.card};delete seed.context;showFiles();
    if(d.mode==='form'||d.review){openDirect();for(const k of keys)if(d.card[k])writeDirect(k,d.card[k])}
    else showStage(0);
    $('workRole').value=d.role;$('workExtra').value=d.limits;
    applySettings({place:d.prefs.platform,lengthPreset:d.prefs.length,detail:d.prefs.detail,templateKey:d.template,format:d.format,spec:d.spec});
    if(d.reference){$('resources').hidden=false;$('attach').setAttribute('aria-expanded','true')}
    dirty=true;updateForm();deskStudio.refresh()
   }
  }finally{suspend=false}
 }
 async function persist(){
  if(savePending){again=true;return}
  if(!ready||suspend||disabled||!visible()||!maySave())return;
  const snap=snapshot();
  if(snap.files.some(f=>f.busy))return;
  savePending=true;
  try{
   const data=snap.data;
   if(data.mode!=='opt'){
    data.localProject=$('project').value;data.localMatter=$('saveMatter').value
   }
   const active=notEmpty(data)&&!(data.mode!=='opt'&&(state?.phase===3||currentEntry&&!dirty))&&!(data.mode==='opt'&&!$('opResult').hidden);
   if(!active&&saved&&saved.mode!==data.mode&&(saved.mode==='opt'||data.mode==='opt'))return;
   const sig=active?JSON.stringify(data):'';
   if(sig!==last){
    const payload=active?await pack(snap,max):null;
    if(!maySave()||disabled)return;
    await vault.draft(payload);last=sig;saved=active?{...data,files:snap.files}:null
   }
   unwritten=false;
   paint(active?'saved':'',active?'已保存到当前设备':'导入或导出本次需求');
  }catch(e){
   paint('fail','草稿未能保存');
   if(!unwritten)toast(/^[一-龥]/.test(e.message)?e.message:'草稿未保存，请手动导出当前需求。');
   unwritten=true
  }finally{savePending=false;if(again){again=false;queueMicrotask(persist)}}
 }
 function change(){
  if(!ready){if(!suspend)dirtyBeforeReady=true;return}
  if(suspend||!visible()||disabled||!maySave())return;
  clearTimeout(slow);slow=setTimeout(()=>{slow=null;persist()},150)
 }
 function preview(d){
  const b=panel('导入需求草稿');
  b.append(make('p','只恢复可编辑的输入和资料，原有历史不变。确认后会替换当前输入。'),
   make('div',d.idea||d.card.context||d.reference,'draftQuote'),
   make('p',d.files.length+' 份资料 · '+d.prefs.platform+' · '+promptLimits({lengthPreset:d.prefs.length}).label,'draftMeta'));
  for(const f of d.files)b.append(make('p',f.name+(f.error?' · '+f.error:''),'draftFiles'));
  const accept=btn('确认导入',()=>{if(aiActive('generator')||aiActive('optimize'))return toast('请先等待或取消进行中的任务。');
    closePanel();restore(d);setTimeout(change,180);toast('已载入草稿，请核对后继续。')},'go');accept.id='draftConfirm';
  const bar=make('div',null,'draftActions');bar.append(btn('取消',closePanel,'outlined'),accept);b.append(bar)
 }
 function share(){
  if(!filled())return toast('请先填写需求。');
  const snap=snapshot(),b=panel('带上本次需求'),d=snap.data;
  b.append(make('p','草稿包包含当前输入、输出要求、资料和已添加的原件。项目历史、模型密钥和授权不会导出。'),
   make('div',d.idea||d.card.context||d.reference,'draftQuote'),
   make('p','共 '+d.files.length+' 份资料。文件未加密，请妥善保管。','draftMeta'));
  if(d.files.length)b.append(make('div',d.files.map(f=>f.name).join('、'),'draftFiles'));
  const msg=make('p','请在另一端打开「生成 → 草稿 → 导入草稿」继续。','flowHint');
  const send=btn('下载草稿包',async()=>{
   send.disabled=true;
   try{const bytes=await pack(snap,limit);downloadFile(bytes,'SUSU5-需求草稿.zip','application/zip');
    msg.textContent='已生成草稿包。打开本机工作台，在「生成 → 草稿」中导入。'}
   catch(e){msg.textContent=/^[一-龥]/.test(e.message)?e.message:'打包失败，请检查附件。'}
   finally{send.disabled=false}
  },'go');send.id='draftExport';
  const bar=make('div',null,'draftActions');
  if(!sessionMode)bar.append(btn('连接客户端',showModelSettings,'outlined'));
  bar.append(send);b.append(msg,bar)
 }
 function menu(){
  const b=panel('需求草稿');
  const msg=make('p',maySave()?'自动保留一份本机输入草稿，含资料原件，最多 32 MB。跨端请手动导出草稿包。':'当前保存方式不自动留存草稿。可手动导出本次输入。','flowHint');
  const file=make('input');file.type='file';file.accept='.zip';file.hidden=true;file.id='draftFile';
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;file.value='';
   try{ensure(f.size<=limit);const d=await unpack(await f.arrayBuffer());if(b.isConnected&&$('panel').open)preview(d)}
   catch{msg.textContent='草稿包损坏或格式不符，未更改当前输入。请重新选择 SUSU5 需求草稿包。'}
  };
  const bar=make('div',null,'draftActions');
  bar.append(btn('导入草稿',()=>file.click(),'outlined'),btn('带上本次需求',share,'go'));
  if(saved)bar.append(btn('查看已存草稿',()=>preview(saved),'outlined'));
  if((saved||disabled)&&maySave())bar.append(btn('清除已存草稿',async()=>{
    try{await clearSaved();closePanel();toast('已清除本机草稿，未修改历史。')}
    catch{msg.textContent='未能清除草稿，请刷新后确认。'}
   },'accent'));
  b.append(msg,file,bar)
 }
 async function init(){
  if(initialized)return;initialized=true;
  sources().catch(()=>{});
  window.susuDraftChanged=change;
  document.addEventListener('input',e=>{if(e.target.closest('#generatorPage,#optimizePage'))change()},true);
  document.addEventListener('change',e=>{if(e.target.closest('#generatorPage,#optimizePage'))change()},true);
  document.addEventListener('click',e=>{if(e.target.closest('[data-pick],#opClear'))change()},true);
  window.addEventListener('beforeunload',e=>{
   if(ready&&maySave()&&(savePending||unwritten||slow&&filled())){e.preventDefault();e.returnValue=''}
  });
  if(sessionMode&&(!historySetup||buddy.mode!=='shared'))return;
  try{
   const bytes=await vault.draft();
   if(bytes){
    const d=await unpack(bytes,true);saved=d;
    if(!dirtyBeforeReady&&visible()&&!filled()&&maySave()&&(!location.hash.includes('optimize')||d.mode==='opt')){
     restore(d,true);toast('已恢复上次输入及资料，可从「草稿」导出。')
    }
    last=JSON.stringify(d);paint('saved','已保存到当前设备')
   }
   ready=true;if(dirtyBeforeReady)change()
  }catch(e){disabled=true;paint('fail','自动恢复失败，可清除草稿后重试');toast('本机草稿未能读取，原文件已保留。')}
 }
 return {init,watch,setup,syncSummary,menu,share,filled,committedOpt}
})();


function startSyncMonitor(){
 checkStudioSync();
 // Keep the local document available while a tab is alive. This never renews
 // the model lease, scans directories or writes to the workspace.
 setInterval(()=>{
   if(document.hidden||pendingSaves||document.querySelector('dialog[open]')){
     sessionFetch('presence').catch(()=>{});
   }else checkStudioSync();
 },60000);
 document.addEventListener('visibilitychange',checkStudioSync);
 window.addEventListener('hashchange',checkStudioSync);
}
function projectOptions(el,value,filter=false,allowSession=false){
  el.replaceChildren();
  if(filter)el.add(new Option('全部项目',''));
  el.add(new Option('未分类',localProject));
  for(const p of projects)el.add(new Option(p.name,p.id));
  if(allowSession)el.add(new Option('仅本次会话',temporary));
  el.value=value;
  if(el.selectedIndex===-1)el.selectedIndex=0;
}
function refreshProjects(){
  reconcileMatters();
  for(const id of ['project','historyFilter','libFilter']){
    const field=$(id);
    projectOptions(field,field.value,id!=='project',id!=='libFilter');
  }
  if(!$('historyPage').hidden)renderHistory();
  if(!$('libraryPage').hidden)renderLibrary();
  if(!$('optimizePage').hidden)refreshOptimizer();
  syncProjectLead();
}
function syncProjectLead(){
  syncSaveMatter();
  if($('generatorPage').hidden)return;
  const r=routeModel(),temp=!db||$('project').value===temporary;
  const privacy=temp?'当前记录仅在本页保留。':'记录保存在「设置 → 数据与备份」所示的位置。';
  const model='网页未连接 AI，输入不会发送给模型。';
  $('privacyLine').querySelector('span').textContent=model+' '+privacy;
}
$('project').onchange=()=>{buddyExplicit=true;
  syncSaveMatter(currentEntry&&projectOf(currentEntry)===$('project').value?currentEntry.matter:'');
  syncProjectLead();
  if(currentEntry&&projectOf(currentEntry)!==$('project').value){
    toast('选择将用于新版。移动已有记录请前往「历史记录」。');
  }
};
function projectEditor(item,done){
  const body=panel(item?'重命名项目':'新建项目');
  const input=sourceField(body,'项目名称','projectName',item?.name,'例如：AI 语音电话、销售培训、个人写作');
  input.maxLength=50;
  const error=make('div','','error');body.append(error);
  function save(){
    const name=input.value.trim();
    if(!name||['全部项目','未分类','仅本次会话'].includes(name)||projects.some(p=>p!==item&&searchKey(p.name)===searchKey(name))){
      error.textContent='请填写一个未使用的项目名称。';input.focus();return;
    }
    const p=item||{id:uid(),created:Date.now()};
    p.name=name;if(!item)projects.unshift(p);
    commit([['projects',p]]);closePanel();refreshProjects();done?.(p);
  }
  modalActions(body,item?'保存名称':'创建项目',save);
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()};
  input.focus();
}
$('newProject').onclick=()=>projectEditor(null,p=>{$('project').value=p.id;syncProjectLead();toast('已选择「'+p.name+'」')});
function manageProjects(){
  const body=panel('管理项目');
  body.append(make('p','移除项目后，历史和收藏将不再关联该项目。资料分类与标签会保留。','infoLine'));
  for(const p of [{id:localProject,name:'未分类'},...projects]){
    const row=make('div',null,'projectRow');
    const text=make('div');
    text.append(make('strong',p.name),make('small',historyList.filter(e=>projectOf(e)===p.id).length+' 条历史 · '+phrases.filter(t=>t.project===p.id).length+' 条收藏'));
    row.append(text);
    if(p.id!==localProject){
      row.append(btn('重命名',()=>projectEditor(p,manageProjects),'accent'),btn('移除',()=>{
        confirmChange('移除「'+p.name+'」？其中的生成记录和收藏仍会保留，不影响分类与标签。',()=>{
          const changes=[['projects',p.id]];
          for(const m of matters)if(m.project===p.id){m.name=uniqueName(localProject,m.name);m.project=localProject;changes.push(['matters',m])}
          for(const e of historyList)if(projectOf(e)===p.id){e.data.project=localProject;changes.push(['records',e])}
          for(const t of phrases)if(t.project===p.id){t.project=localProject;changes.push(['phrases',t])}
          projects.splice(projects.indexOf(p),1);commit(changes);refreshProjects();manageProjects();
        });
      }));
    }
    body.append(row);
  }
  const bar=make('div',null,'dialogBar');
  bar.append(btn('新建项目',()=>projectEditor(null,manageProjects),'outlined blue'));body.append(bar);
}
$('manageProjects').onclick=manageProjects;

function humanTime(created){
  const date=new Date(created);
  const pad=n=>String(n).padStart(2,'0');
  return pad(date.getMonth()+1)+'/'+pad(date.getDate())+' '+pad(date.getHours())+':'+pad(date.getMinutes());
}
function revisionSummary(old,d){
  const fields={basis:'资料用途',must:'必须做到',avoid:'违禁与边界',missing:'信息不足时',output:'交付形式',background:'背景',goal:'任务目标',audience:'使用对象',criteria:'验收标准',limits:'补充要求',format:'格式',spec:'输出结构',place:'平台',role:'角色',kind:'任务类型',detail:'精细度',lengthPreset:'字数',reference:'参考文字'};
  const changes=Object.keys(fields).filter(k=>(old[k]||'')!==(d[k]||'')).map(k=>fields[k]);
  const snapshot=files=>JSON.stringify(files.map(({name,type,use,summary,url,text,range})=>[name,type,use,summary,url,text,range]));
  if(snapshot(old.files)!==snapshot(d.files))changes.push('附件');
  return changes.length?'调整了'+changes.join('、'):'按原需求重新生成';
}

function restate(d){
  return [
    '背景：'+d.background,
    '任务：'+d.goal,
    d.audience?'交付给：'+d.audience:'',
    ...Object.entries(extraFields).map(([k,name])=>d[k]?name+'　'+d[k]:''),
    d.criteria?'验收：'+d.criteria:'',
    '资料：'+([d.reference?'已粘贴文字':'',...d.files.map(f=>f.name)].filter(Boolean).join('、')||'无'),
    '使用位置：'+d.place+' · '+(d.format||'自动格式'),
    d.spec?'输出要求：'+d.spec:'',
    d.limits?'其他限制：'+d.limits:''
  ].filter(Boolean).join('\n');
}
function revisionDialog(entry){
  const d=entry.data;
  const body=panel('重述并优化 · V'+entry.version);
  body.append(make('p','修改目标或补充要求后，AI 会重新整理需求卡。旧版本会保留。','infoLine'));
  const previous=make('details',null,'recap');
  previous.append(make('summary','原需求与资料'),make('div',restate(d),'plainNote'));previous.open=true;
  body.append(previous);
  if(d.restatement)body.append(make('p','原版 AI 重述 · '+d.restatement,'infoLine'));
  if(entry.manual){
    const hand=make('details',null,'recap');
    hand.append(make('summary','原文有手动修改，点此对照并将要沿用的内容写入要求'),make('div',entry.prompt.text,'plainNote'));
    body.append(hand);
  }
  const goal=sourceField(body,'需求重述 · 这次希望 AI 完成什么？','newGoal',d.goal,'写明动作和交付结果',3);
  const criteria=sourceField(body,'验收标准','newCriteria',d.criteria,'如：只给出一条 80 字内的微信回复');
  const limits=sourceField(body,'补充要求 · 可修改或删除原有要求','newLimits',d.limits,'输入具体要求，或点击下方选项补充',3);
  const suggestions=make('div',null,'quickRules');
  const presets=[
    ['结论先行','先给出结论，再列出支持结论的关键依据。'],
    ['注明依据','每个关键判断注明资料名称、原话或时间点，证据不足的标为待核实。'],
    ['精简表达','删除重复说明和客套话，用简洁自然的短句表达。'],
    ['明确行动','逐项列出下一步行动、负责人和期限，未明确的部分标为待确认。']
  ];
  const sync=()=>[...suggestions.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(limits.value.includes(presets[i][1]))));
  for(const [name,sentence] of presets)suggestions.append(btn(name,()=>{
    limits.value=limits.value.includes(sentence)?limits.value.replace(sentence,'').trim():[limits.value.trim(),sentence].filter(Boolean).join('\n');
    sync();
  }));
  limits.oninput=sync;sync();body.append(suggestions);
  const error=make('p','','error');body.append(error);
  const proposal=()=>({...d,goal:goal.value.trim(),criteria:criteria.value.trim(),limits:limits.value.trim()});
  function apply(direct){
    const next=proposal();
    if(!next.goal){error.textContent='请写明新版任务目标。';goal.focus();return}
    if(direct&&next.goal===d.goal&&next.limits===d.limits&&next.criteria===d.criteria){
      error.textContent='请修改目标、验收标准或补充要求，也可以带回生成器调整其他字段。';return;
    }
    closePanel();openGenerator();loadData(next,null,entry);dirty=true;
    if(direct)previewDirect();
    else $('d-goal').focus();
  }
  const bar=make('div',null,'dialogBar');
  bar.append(btn('带回生成器调整',()=>apply(false),'outlined'),btn('交给 AI 优化',()=>apply(true),'outlined blue'));
  body.append(bar);
}
$('reviseRecord').onclick=()=>{
  const source=selectedEntry;
  if(hasDraft())confirmChange('生成器中还有未生成的草稿。提交新版需求时将替换草稿，是否继续？',()=>revisionDialog(source));
  else revisionDialog(source);
};
function revisionBanner(entry){
  const box=$('revisionBar');box.replaceChildren();box.hidden=!entry;
  if(!entry)return;
  box.append(make('span','基于 V'+entry.version+' 修改，原版会保留。'),btn('作为新任务',()=>{
    currentEntry=null;syncSaveMatter('');dirty=true;revisionBanner(null);if(state?.phase===3)review();
  },'accent'));
}

function backupData(){
  return {format:'susu5-studio-1',catalog,projects,phrases,matters:matters.filter(m=>m.project!==temporary),records:historyList.filter(e=>projectOf(e)!==temporary).map(e=>storedItem('records',e))};
}
function readBackup(data,validateOnly=false){
  const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
  const strings=(o,keys)=>keys.every(k=>typeof o[k]==='string');
  const verify=value=>{if(!value)throw Error('invalid')};
  verify(data?.format==='susu5-studio-1');
  const fresh={};
  if(data.matters===undefined)data.matters=[];
  for(const [store,list] of Object.entries(stores)){
    verify(Array.isArray(data[store]));
    const ids=new Set(validateOnly?[]:list.map(e=>e.id));
    fresh[store]=data[store].filter(e=>{
      verify(e&&validId(e.id)&&Number.isFinite(e.created));
      if(ids.has(e.id))return false;
      ids.add(e.id);return true;
    });
  }
  const mapped=new Map([[localProject,localProject],...projects.map(p=>[p.id,p.id])]);
  fresh.projects=fresh.projects.filter(p=>{
    verify(typeof p.name==='string'&&p.name.trim()&&p.name.length<=50);
    const same=!validateOnly&&projects.find(i=>searchKey(i.name)===searchKey(p.name));
    mapped.set(p.id,same?.id||p.id);return !same;
  });
  for(const m of fresh.matters){
    verify(typeof m.name==='string'&&m.name.trim()&&m.name.length<=60);
    verify(Number.isSafeInteger(m.high)&&m.high>=0&&m.high<100000000);
    verify(!m.preferred||validId(m.preferred));
    verify(!m.legacySeries||validId(m.legacySeries));
    m.project=mapped.get(m.project)||localProject;
    if(!validateOnly)m.name=uniqueName(m.project,m.name,fresh.matters.slice(0,fresh.matters.indexOf(m)));
  }
  for(const t of fresh.phrases){
    verify(strings(t,['title','text'])&&(t.kind==='link'||t.text.trim()));
    verify(!t.kind||Object.hasOwn(libraryTypes,t.kind));
    verify(t.category==null||typeof t.category==='string'&&t.category.length<=40);
    verify(t.tags==null||Array.isArray(t.tags)&&t.tags.every(v=>typeof v==='string'&&v.length<=32));
    if(t.kind==='link'){verify(typeof t.url==='string'&&parseSourceUrl(t.url,true));t.url=parseSourceUrl(t.url,true).url}
    else delete t.url;
    t.builtin=false;t.pinned=!!t.pinned;
    t.project=mapped.get(t.project)||localProject;
  }
  for(const e of fresh.records){
    const d=e.data,p=e.prompt;
    verify(!e.matter||validId(e.matter));verify(!e.parentId||validId(e.parentId));verify(!e.from||Number.isSafeInteger(e.from));verify(!e.note||typeof e.note==='string');verify(!e.origin||typeof e.origin==='string');
    verify(Number.isInteger(e.version)&&e.version>0&&e.version<100000000&&validId(e.series)&&strings(e,['time','changes']));
    verify(strings(p,['text','detail','label','mode','format','place','notice'])&&(!p.supplement||typeof p.supplement==='string'));
    verify(strings(d,['goal','background','audience','criteria','reference','place','format','spec','role','limits','detail','kind','lengthPreset']));
    verify(Object.hasOwn(levels,d.detail)&&(d.kind==='auto'||Object.hasOwn(modes,d.kind))&&lengthOptions.includes(d.lengthPreset));
    verify(Object.keys(extraFields).every(k=>d[k]===undefined||typeof d[k]==='string'));
    verify(Array.isArray(d.files));
    for(const f of d.files){
      verify(strings(f,['name','text','type'])&&Object.hasOwn(sourceNames,f.type));
      for(const key of ['url','title','use','range','platform','summary','duration','error'])verify(!f[key]||typeof f[key]==='string');
      verify(!f.url||parseSourceUrl(f.url,f.type==='chat'));
      delete f.file;delete f.html;delete f.original;f.busy=false;
    }
    d.project=mapped.get(d.project)||localProject;
  }
  return fresh;
}
// Persistent content belongs to one selected store. No model, inbox or session state travels with it.
const vault=(()=>{
 const areas=['projects','matters','records','phrases','catalog'],label='SUSU5提示词工作台';
 const hash=/^[a-f0-9]{64}$/,backupName=/^(daily|before|move)-\d{8}-\d{13}-[a-f0-9]{64}\.json$/;
 const utf=new TextEncoder(),decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
 const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof b==='string'?utf.encode(b):b)),x=>x.toString(16).padStart(2,'0')).join('');
 const check=(ok,why='备份损坏或格式不受支持，请选择完整的 SUSU5 备份。')=>{if(!ok)throw Error(why)};
 const readJson=s=>JSON.parse(s,(k,v)=>{check(!['__proto__','constructor','prototype'].includes(k));return v});
 const message=e=>e.name==='AbortError'?'已取消选择。':e.name==='QuotaExceededError'?'空间不足，请释放磁盘空间或导出后迁移。':/^[\u4e00-\u9fff]/.test(e.message)?e.message:'数据不可用，请检查目录权限、磁盘和备份文件。';
 const date=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('')};
 const references=v=>[...v.records.flatMap(x=>x.data.files),...v.phrases.flatMap(t=>t.attachments||[])].filter(f=>f.asset);
 const assets=v=>[...new Set(references(v).map(f=>f.asset))].sort();
 const counts=v=>areas.slice(0,4).map(k=>v[k].length);
 const describe=a=>a[0]+' 个项目 · '+a[1]+' 个事项 · '+a[2]+' 个版本 · '+a[3]+' 条收藏';
 const rawDB=v=>Object.fromEntries(areas.map(k=>[k,v[k]||[]]));
 let current,meta,webdb,ready=false,writing=false,dirtySave=false;
 async function local(op,body,version){
  const response=await fetch(new URL('vault/'+op,location.href),{method:body===undefined?'GET':'POST',headers:{'X-Studio':'1','X-Studio-Store':current?.id||'',...(historySetup?{'X-SUSU5-Revision':buddy.rev}:{}),...(version?{'X-Studio-Version':version}:{})},credentials:'omit',redirect:'error',cache:'no-store',body});
  if(!response.ok)throw Error(response.status===409?(await response.text()||'存储发生变化，请刷新。'):'无法访问本机资料库，请重新打开工作台。');
  return response;
 }
 function tabs(root,data){
  const nav=make('div',null,'diskTabs');
  const models=btn('模型设置',()=>{if(data){root.classList.remove('webSetup');showModelSettings()}}),storage=btn('数据与备份',()=>{if(data!==true)settings()});
  const news=btn('更新',()=>{if(data!=='news')hub.settings()});news.id='newsSettings';
  models.setAttribute('aria-pressed',String(!data));storage.setAttribute('aria-pressed',String(data===true));storage.id='diskSettings';
  news.setAttribute('aria-pressed',String(data==='news'));
  nav.append(models,storage,news,btn('皮肤',()=>studioSkin.open()));root.prepend(nav);
 }
 function section(body,title){
  const s=make('section',null,'diskSection');s.append(make('h3',title));body.append(s);return s;
 }
 function action(label,fn,primary=false){
  const b=btn(label,async()=>{
   if(writing||b.disabled)return;
   const root=b.closest('.diskPane'),msg=root.querySelector('.diskMsg');
   msg.textContent='';b.disabled=true;const prev=b.textContent;b.textContent='处理中…';
   try{await fn(msg)}catch(e){msg.textContent=/^[\u4e00-\u9fff]/.test(e.message)?message(e):'备份包校验失败，未更改现有数据。请重新选择备份文件。';msg.scrollIntoView({block:'nearest'})}
   finally{b.disabled=false;b.textContent=prev}
  },'outlined'+(primary?' blue':''));return b;
 }
 function panelContent(title,tab=false){
  const outer=panel(title);outer.classList.remove('webSetup');
  if(tab)tabs(outer,true);
  const body=make('div',null,'diskPane'),msg=make('div','','diskMsg');
  msg.setAttribute('role','alert');body.append(msg);outer.append(body);return body;
 }
 function guardAction(){
  check(!dirtySave,'有尚未保存的修改，请先重试保存。');
  check(!pendingSaves&&!writing&&![...aiTasks.values()].some(t=>t.running),'任务或保存正在进行，请稍后重试。');
 }
 function restart(){
  const main=document.querySelector('main');
  main.inert=true;
   fillLibrary.clear();
  closePanel();ready=false;db=null;
  for(const rows of Object.values(stores))rows.splice(0);
  currentEntry=null;selectedEntry=null;openProjects.clear();activeMatter='';recentView=false;
  // Rebuild the page even when importing from Settings leaves the current URL unchanged.
  renderedRoute=null;
  startStudio();
 }
 async function choose(msg,first,importing=false){
  if(!first)guardAction();
  if(!await pick()){msg.textContent='已取消，保存位置没有变化。';return}
  if(first){
   closePanel();await startStudio();
   if(importing&&ready)await settings(true);
   else toast('数据文件夹已就绪，原资料已保留。');
  }else{await settings();notice('已切换保存位置，原文件夹已保留')}
 }
 async function locate(){
  if(sessionMode){
   const result=await (await local('locate','choose')).json();
   if(result.cancelled)return false;
   if(current?.id&&current.id!==result.id)throw Error('资料库已切换，请刷新后再操作。');
   current=result;
  }else{
   const folder=await window.showDirectoryPicker({mode:'readwrite',id:'susu5-workbench'});
   const handle=folder.name===label+'-网页版'?folder:await folder.getDirectoryHandle(label+'-网页版');
   check((await (await webFile(handle,'web.id')).text())===current.id,'这里没有找到原资料库。');
   validate(readJson(await (await webFile(handle,'workspace.json')).text()),true);
   const saved=await state('location');
   check(saved.id===current.id&&saved.epoch===current.epoch,'请刷新页面后重试。');
   const next={...saved,handle,dir:folder.name===handle.name?handle.name:folder.name+' / '+handle.name};
   await state('location',next);current=next;
  }
  return true;
 }
 function onboarding(error){
  const body=panelContent(error?'重新连接资料库':'选择数据保存位置');
  const canPick=sessionMode||!!window.showDirectoryPicker;
  const line=make('p',error?message(error):canPick?'正式保存的提示词、收藏和附件原件会放在你选择的文件夹中。':'当前浏览器不支持直接写入文件夹。你可以使用浏览器存储，并随时下载完整备份。');
  body.append(line);
  if(!error&&current?.counts?.some(Boolean)){
   const old=section(body,'已找到本机资料');
   old.append(make('p',describe(current.counts)),make('p','选择后先备份、再迁移。原来的资料会保留。','diskHint'));
  }
  if(error){
   if(!sessionMode&&current?.handle)body.append(action('重新授权原文件夹',async()=>{
    check(await current.handle.requestPermission({mode:'readwrite'})==='granted','需要读写权限才能继续。');closePanel();await startStudio();
   },true));
   body.append(action('重新检查',async()=>{closePanel();await startStudio()}));
   if(sessionMode||current?.handle)body.append(action('重新选择原文件夹',async()=>{if(await locate()){closePanel();await startStudio()}}));
  }else{
   if(canPick){
    body.append(make('p','系统会在所选位置创建「'+label+(sessionMode?'':'-网页版')+'」。','diskHint'));
    const b=action('选择文件夹',m=>choose(m,true),true);b.id='chooseDisk';body.append(b);
    body.append(action('换电脑？选择文件夹后导入备份',m=>choose(m,true,true)));
   }
   if(!sessionMode)body.append(action('使用浏览器存储',async()=>{
    await state('location',{id:'browser',days:7,dir:''});closePanel();await startStudio();
   },!canPick));
  }
  body.append(make('p','在「设置 → 数据与备份」中可以更改位置或导出备份。','diskHint'));
  if(!sessionMode&&!error){
    const note=make('p','想连接 AI 客户端？','diskHint');
    const link=make('a','使用说明与下载');link.href='/downloads/';link.target='_blank';link.rel='noopener';link.style.color='inherit';link.style.textDecoration='underline';
    note.append(link);body.append(note);
  }
  $('panel').addEventListener('close',()=>{
   if(!ready){
    const n=$('storeAlert');n.hidden=false;n.replaceChildren(make('span','资料库尚未打开。 '),btn('继续设置',()=>startStudio(),'accent'));
    document.querySelector('main').inert=false;
    for(const part of document.querySelectorAll('main > :not(#storeAlert)'))if(!part.contains(n))part.inert=true;
   }
  },{once:true});
 }
 let opening=false;
 async function open(){
  if(opening||ready)return;
  opening=true;
  try{
   if(sessionMode){
    current=await info();
    if(!current.dir){onboarding();return}
   }else{
    webdb??=await openStore('SUSU5.promptStudio.susu5.web',3,areas);
    meta??=await openStore(webdb.name+'.storage',1,['state']);
    const selected=await state('location');
    current=selected||{id:'browser',days:7,dir:''};
    current=await info();
    if(!selected){onboarding();return}
   }
   const raw=await readText(),v=readJson(raw);
   check(v&&['projects','phrases','records'].every(k=>Array.isArray(v[k])),'资料库结构异常，已暂停写入。');
   validate(v,true);
   ready=true;$('storeAlert').hidden=true;hub.start();
   for(const part of document.querySelectorAll('main > [inert]'))part.inert=false;
   return Object.entries(v);
  }catch(e){onboarding(e);return}
  finally{opening=false}
 }
 function preview(source,expected){
  const body=panelContent('确认导入备份'),v=source.v;
  body.append(make('p',describe(counts(v))),make('p',assets(v).length+' 份附件原件'+(source.created?' · '+new Date(source.created).toLocaleString():'')+(source.legacy?' · 旧版 JSON 只含文字及资料信息。':''),'diskHint'));
  const group=section(body,'恢复方式');
  const modes=[['merge','合并到现有数据','保留当前内容，跳过相同的记录。'],['replace','完整恢复','替换当前资料库。写入前会保留一份可恢复的快照。']];
  let method='merge';
  for(const [code,name,detail] of modes){
   const opt=make('label',null,'diskOption'),input=make('input');input.type='radio';input.name='restoreMode';input.value=code;input.checked=code===method;
   input.onchange=()=>{method=code;submit.textContent=method==='merge'?'确认合并':'确认替换并恢复'};
   opt.append(input,make('span',name),make('small',detail));group.append(opt);
  }
  const submit=action('确认合并',async msg=>{
   guardAction();
   check(!hasDraft()&&!$('opInput')?.value?.trim(),'请先保存或清空当前草稿，再恢复备份。');
   writing=true;
   const dlg=$('panel');dlg.inert=true;
   try{
    const changed=await pendingSave(restore(source,method,expected));
    if(changed){restart();toast('已恢复并核对数据。')}else{closePanel();toast('没有新增内容，已跳过重复记录。')}
   }finally{writing=false;dlg.inert=false}
  },true);submit.id='confirmRestore';
  body.append(action('返回',()=>settings()),submit);
 }
 async function settings(importing=false){
  if(!ready)return onboarding(current?.dir?Error('请先连接原数据文件夹。'):null);
  const body=panelContent('设置',true),msg=body.querySelector('.diskMsg');
  try{
   await saves;
   const latest=await info();if(!body.isConnected)return;
   check(current.id===latest.id,'请刷新后使用已切换的资料库。');current=latest;
   const folder=section(body,'数据保存位置');
   folder.append(make('p',current.dir||'当前浏览器 · 清除网站数据前请先导出备份','diskPath'),make('p',describe(current.counts)+' · '+fileSize(current.bytes)+' 数据库','diskHint'));
   if(sessionMode||window.showDirectoryPicker){
    const change=action(current.dir?'更改位置':'选择文件夹',m=>choose(m,false));change.id='changeDisk';folder.append(change);
   }
   const daily=section(body,'自动备份'),days=make('select');days.setAttribute('aria-label','保留每日备份');days.id='backupDays';
   for(const n of [7,14,30,0])days.add(new Option(n?'保留最近 '+n+' 个备份日':'关闭每日备份',String(n)));
   days.value=String(current.days);daily.append(days,make('p','每天首次修改前保留一份快照。迁移、删除及导入前的保护副本单独保留。','diskHint'));
   days.onchange=async()=>{
    const value=Number(days.value);days.disabled=true;
    try{
     guardAction();
     if(sessionMode)current=await (await local('days',String(value))).json();
     else await serial(async()=>{await webGuard();await state('location',{...(await state('location')),days:value});current.days=value});
     notice('备份设置已保存');
    }catch(e){days.value=String(current.days);msg.textContent=message(e)}
    finally{days.disabled=false}
   };
   if(current.history.length){
    const list=make('details',null,'diskList');list.append(make('summary','查看本地快照 · '+current.history.length));
    for(const name of current.history){
     const [kind,,time]=name.split('-'),row=make('div',null,'diskRow');
     row.append(make('span',({daily:'每日',move:'迁移前',before:'操作前'})[kind]+' · '+new Date(+time).toLocaleString()),action('恢复',async()=>{
      guardAction();const v=validate(readJson(await readSnapshot(name)),true);
      for(const h of assets(v))await asset(h);
      preview({v,created:+time},current.sha);
     }));list.append(row);
    }
    daily.append(list);
   }
   const archive=section(body,'换机与恢复');
   archive.append(make('p','ZIP 包含项目、版本、收藏、分类和已保存的附件原件。备份未加密，请妥善保管。','diskHint'));
   const file=make('input');file.type='file';file.id='restoreBackup';file.accept='.zip,.json';file.hidden=true;
   const out=action('导出完整备份包',async()=>{
    guardAction();await pack();toast('完整备份已生成，请查看下载。');
   },true);out.id='exportZip';
   const load=action('导入备份包',()=>file.click());load.id='chooseBackup';
   file.onchange=async()=>{
    const selected=file.files[0];if(!selected)return;
    file.value='';msg.textContent='正在核对备份和附件…';load.disabled=true;
    try{guardAction();const source=await unpack(selected);if(body.isConnected)preview(source,current.sha)}
    catch(e){msg.textContent=message(e);msg.scrollIntoView({block:'nearest'})}
    finally{load.disabled=false}
   };
   archive.append(out,load,file);
   const legacy=action('导出旧版 JSON（不含原件）',async()=>{
    guardAction();const v=readJson(await readText());
    for(const f of references(v))delete f.asset;
    for(const t of v.phrases)delete t.attachments;
    downloadFile(JSON.stringify({...v,format:'susu5-studio-1',catalog:v.catalog[0]}),'SUSU5-'+date()+'.json','application/json');
   });legacy.className='accent diskFile';archive.append(legacy);
   if(importing){load.focus();msg.textContent='请选择从原电脑导出的 ZIP 或 JSON。'}
  }catch(e){msg.textContent=message(e);body.append(action('重新检查',()=>settings()))}
 }
 function openStore(name,version,names){
  return new Promise((ok,fail)=>{
   const r=indexedDB.open(name,version);
   r.onupgradeneeded=()=>{for(const k of names)if(!r.result.objectStoreNames.contains(k))r.result.createObjectStore(k,k==='state'?undefined:{keyPath:'id'})};
   r.onerror=r.onblocked=()=>fail(r.error||Error('请关闭其他窗口再重试。'));
   r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};
  });
 }
 function transaction(base,names,write,start){
  return new Promise((ok,fail)=>{
   const tx=base.transaction(names,write?'readwrite':'readonly');
   let result;
   tx.oncomplete=()=>ok(result?.());tx.onabort=()=>fail(tx.error||Error('保存失败。'));
   try{result=start(tx)}catch(e){tx.abort();fail(e)}
  });
 }
 function state(k,v){
  return transaction(meta,['state'],v!==undefined,tx=>{
   const s=tx.objectStore('state'),r=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k);return ()=>r.result;
  });
 }
 const allKeys=()=>transaction(meta,['state'],false,tx=>{const r=tx.objectStore('state').getAllKeys();return ()=>r.result});
 const serial=fn=>navigator.locks?navigator.locks.request('SUSU5-storage-'+webdb.name,fn):fn();
 async function browserText(){
  return transaction(webdb,areas,false,tx=>{
   const reads=areas.map(k=>[k,tx.objectStore(k).getAll()]);
   return ()=>JSON.stringify(Object.fromEntries(reads.map(([k,r])=>[k,r.result])));
  });
 }
 async function webFile(dir,name){return (await dir.getFileHandle(name)).getFile()}
 async function putFile(dir,name,b){
  const handle=await dir.getFileHandle(name,{create:true}),w=await handle.createWritable();
  try{await w.write(b);await w.close()}catch(e){await w.abort().catch(()=>{});throw e}
 }
 async function webGuard(){
  const saved=await state('location');
  check((saved?.id||'browser')===current.id&&saved?.epoch===current.epoch,'资料库已切换或恢复，请刷新页面。');
  if(saved)current.days=saved.days;
  if(current.handle){
   check(await current.handle.queryPermission({mode:'readwrite'})==='granted','请重新授权原数据文件夹。');
   check((await (await webFile(current.handle,'web.id')).text())===current.id,'原文件夹不可用，请重新授权。');
  }
 }
 async function readText(){
  if(sessionMode)return (await local('raw')).text();
  await webGuard();
  return current.handle?(await webFile(current.handle,'workspace.json')).text():browserText();
 }
 async function webNames(){
  if(!current.handle)return (await allKeys()).filter(n=>backupName.test(n));
  const names=[];for await(const n of (await current.handle.getDirectoryHandle('backups')).keys())if(backupName.test(n))names.push(n);return names;
 }
 async function info(){
  if(sessionMode)return (await local('info')).json();
  const raw=await readText(),v=readJson(raw);
  return {...current,counts:counts(v),bytes:utf.encode(raw).length,sha:await sha(raw),history:(await webNames()).sort((a,b)=>b.split('-')[2]-a.split('-')[2])};
 }
 async function snapshot(raw,kind,where=current){
  const d=date(),daily=kind==='daily',names=daily?(await webNames()).filter(n=>n.startsWith('daily-')).sort().reverse():[];
  if(daily&&(!where.days||names.some(n=>n.startsWith('daily-'+d+'-'))))return;
  const key=[kind,d,Date.now(),await sha(raw)].join('-')+'.json';
  const folder=where.handle&&await where.handle.getDirectoryHandle('backups');
  if(folder){await putFile(folder,key,raw);check((await (await webFile(folder,key)).text())===raw)}
  else await state(key,raw);
  if(daily)for(const n of names.slice(where.days-1))await (folder?folder.removeEntry(n):state(n,null)).catch(()=>{});
 }
 async function readSnapshot(n){
  check(backupName.test(n));
  const raw=sessionMode?await (await local('snap/'+n)).text():current.handle?await (await webFile(await current.handle.getDirectoryHandle('backups'),n)).text():await state(n);
  check(await sha(raw)===n.slice(-69,-5),'快照校验失败。');return raw;
 }
 async function webSet(v){
  if(current.handle)await putFile(current.handle,'workspace.json',JSON.stringify(v));
  else await transaction(webdb,areas,true,tx=>{
   for(const k of areas){const s=tx.objectStore(k);s.clear();for(const row of v[k])s.put(row)}
  });
 }
 async function asset(h,bytes,where=current){
  check(hash.test(h));
  if(bytes)check(await sha(bytes)===h,'附件校验失败。');
  let data;
  if(sessionMode){
   const r=await local('asset/'+h,bytes);if(bytes)return;
   data=await r.arrayBuffer();
  }else if(where.handle){
   const d=await where.handle.getDirectoryHandle('attachments');
   if(bytes)await putFile(d,h,bytes);
   data=await (await webFile(d,h)).arrayBuffer();
  }else{
   if(bytes)await state('asset-'+h,bytes);
   data=await state('asset-'+h);
  }
  check(data&&await sha(data)===h,'找不到附件原件，或文件内容已损坏。');return data;
 }
 async function webMove(folder){
  return serial(async()=>{
   await webGuard();
   const handle=folder.name===label+'-网页版'?folder:await folder.getDirectoryHandle(label+'-网页版',{create:true});
   if(current.handle&&await handle.isSameEntry(current.handle))return;
   if(current.handle)check(!(await current.handle.resolve(handle)),'请在原资料库外选择文件夹。');
   for await(const n of handle.keys())throw Error('目标位置已有数据，请选择空文件夹。');
   const raw=await readText(),v=readJson(raw);validate(v);
   const newLoc={handle,dir:folder.name===handle.name?handle.name:folder.name+' / '+handle.name,id:uid(),days:current.days};
   await snapshot(raw,'move');
   const d=await handle.getDirectoryHandle('backups',{create:true});await handle.getDirectoryHandle('attachments',{create:true});
   const needed=new Set(assets(v));
   for(const n of await webNames()){
    const saved=await readSnapshot(n);
    for(const h of assets(readJson(saved)))needed.add(h);
    await putFile(d,n,saved);
   }
   for(const h of needed)await asset(h,await asset(h),newLoc);
   await putFile(handle,'workspace.json',raw);check((await (await webFile(handle,'workspace.json')).text())===raw);
   await putFile(handle,'web.id',newLoc.id);
   check(raw===await readText(),'迁移时原数据发生变化，请重新选择。');
   await state('location',newLoc);current=newLoc;
  });
 }
 async function pick(){
  if(sessionMode){
   const result=await (await local('pick','choose')).json();
   if(result.cancelled)return false;
   current=result;
  }else{
   const d=await window.showDirectoryPicker({mode:'readwrite',id:'susu5-workbench'});
   await webMove(d);
  }
  return true;
 }
 async function webWrite(changes,replace,expected){
  return serial(async()=>{
   const raw=await readText(),v=readJson(raw);
   if(expected)check(expected===await sha(raw),'预览后数据有变化，请重新导入。');
   await snapshot(raw,replace||changes.some(([,x])=>typeof x==='string')?'before':'daily');
   const assigned=[];
   if(!replace)for(const [k,item] of changes){
    const id=typeof item==='string'?item:item.id,old=v[k].find(row=>row.id===id);
    if(k==='matters'&&old&&typeof item!=='string')item.high=Math.max(old.high,item.high);
    if(k==='records'&&typeof item!=='string'&&!old&&v.records.some(r=>r.matter===item.matter&&r.version===item.version)){
     const m=v.matters.find(m=>m.id===item.matter);check(m);
     item.version=item.prompt.version=++m.high;assigned.push([id,item.version]);
    }
    v[k]=v[k].filter(row=>row.id!==id);
    if(typeof item!=='string')v[k].push(item);
   }
   await webGuard();
   if(replace){
    const epoch=uid();await state('location',{...(await state('location')),epoch});current.epoch=epoch;
   }
   await webSet(replace||v);return assigned;
  });
 }
 function strip(changes){
  return changes.map(([k,x])=>{
   if(typeof x==='string')return [k,x];
   const y=storedItem(k,x);
   if(k==='phrases'&&y.attachments)return [k,{...y,attachments:y.attachments.map(({file,...f})=>f)}];
   return [k,y];
  });
 }
 const waiting=[];
 function preventLoss(e){if(dirtySave){e.preventDefault();e.returnValue=''}}
 function failSave(e){
  dirtySave=true;window.addEventListener('beforeunload',preventLoss);
  const n=$('storeAlert');n.hidden=false;
  const retry=btn('重试保存',()=>flush(), 'accent');retry.id='retryDisk';
  n.replaceChildren(make('span','保存失败，修改仍在此页面。'+message(e)+' '),retry);
  if(sessionMode||current.handle)n.append(btn('重新选择原文件夹',async()=>{
   try{if(await locate())await flush()}catch(err){failSave(err)}
  },'accent'));
  notice('尚未保存',true);
 }
 function flush(){
  saves=pendingSave(saves.then(async()=>{
   while(waiting.length){const stored=await waiting[0]();waiting.shift();stored?.()}
   if(dirtySave){$('storeAlert').hidden=true;dirtySave=false;window.removeEventListener('beforeunload',preventLoss)}
   notice('已保存到'+(current.dir?'本地文件夹':'浏览器'));return true;
  }).catch(e=>{failSave(e);return false}));
  return saves;
 }
 function commit(changes,onStored){
  if(!changes.length)return Promise.resolve(true);
  if(!db||writing){storageProblem('更改尚未写入，请检查保存位置。');return Promise.resolve(false)}
  const rows=structuredClone(changes);
  waiting.push(async()=>{
   for(let i=0;i<rows.length;i++){
    const [k,item]=rows[i];if(typeof item==='string')continue;
    const fs=k==='records'?item.data.files:item.attachments||[];
    for(const [j,f] of fs.entries())if(f.file instanceof Blob){
     const bytes=await f.file.arrayBuffer(),h=await sha(bytes);await asset(h,bytes);
     f.asset=h;f.mime=f.file.type;
     const orig=(k==='records'?changes[i][1].data.files:changes[i][1].attachments)[j];
     if(orig){orig.asset=h;orig.mime=f.mime}
    }
   }
   const clean=strip(rows);
   let assigned=[];
   if(sessionMode){
    const res=await sessionFetch('workspace',JSON.stringify(clean));
    if(res.headers.get('content-type')?.includes('application/json'))assigned=(await res.json()).assigned||[];
   }else assigned=await webWrite(clean);
   for(const [id,version] of assigned){
    const e=historyList.find(x=>x.id===id);if(!e)continue;
    e.version=e.prompt.version=version;const m=getMatter(e.matter);if(m)m.high=Math.max(m.high,version);
   }
   if(assigned.length)refreshProjects();
   return onStored;
  });
  return flush();
 }
 function notice(msg,fail=false){
  let n=$('diskNotice');
  if(!n){n=make('div');n.id='diskNotice';n.setAttribute('role','status');document.body.append(n)}
  n.textContent=msg;n.hidden=false;n.classList.toggle('diskWarn',fail);clearTimeout(n.timer);
  if(!fail)n.timer=setTimeout(()=>n.hidden=true,2400);
 }
 function attachButtons(body,items,entry){
  for(const f of items||[]){
   if(f.url)continue;
   if(f.asset||f.file){
    const get=btn('下载原件 · '+f.name,async()=>{
     try{downloadFile(f.file||await asset(f.asset),f.name.replace(/[\\/:*?"<>|]/g,'_'),'application/octet-stream')}
     catch(e){toast(message(e))}
    },'accent diskFile');body.append(get);
   }else if(entry&&projectOf(entry)!==temporary){
    const pick=make('input');pick.type='file';pick.hidden=true;
    pick.onchange=async()=>{
     const file=pick.files[0];if(!file)return;
     if(file.name!==f.name||(Number.isFinite(f.bytes)&&file.size!==f.bytes))return toast('请选择同名、同大小的原件。');
     const next={...entry,data:{...entry.data,files:entry.data.files.map(x=>x===f?{...f,file}:x)}};
     if(await commit([['records',next]])){entry.data=next.data;materialList(next.data);toast('已补充原件')}
    };
    body.append(pick,btn('补充缺失原件 · '+f.name,()=>pick.click(),'accent diskFile'));
   }
  }
 }
 async function media(f){
  try{
   if(f.asset&&!f.file)f.file=new File([await asset(f.asset)],f.name,{type:f.mime||'',lastModified:f.modified});
   inspectMedia(f);
  }catch(e){toast(message(e))}
 }
 function validate(v,legacy=false){
  check(v&&typeof v==='object'&&Object.keys(v).every(k=>areas.includes(k)));
  v.matters??=[];v.catalog??=[];
  for(const k of areas){
   check(Array.isArray(v[k])&&new Set(v[k].map(r=>r.id)).size===v[k].length);
  }
  const projectIds=new Set([localProject,...v.projects.map(x=>x.id)]),byId=new Map(v.matters.map(x=>[x.id,x]));
  const owners=new Map(v.records.map(x=>[x.id,x.matter])),used=new Set();
  for(const m of v.matters)check(projectIds.has(m.project)&&(!m.preferred||owners.get(m.preferred)===m.id));
  for(const e of v.records){
   check(projectIds.has(e.data.project||localProject)&&e.data.project!==temporary);
   if(e.matter){
    const m=byId.get(e.matter),pin=e.matter+'/'+e.version;
    check(m&&m.project===(e.data.project||localProject)&&m.high>=e.version&&!used.has(pin));used.add(pin);
   }else check(legacy||!v.matters.length);
   check(e.parentId!==e.id);
  }
  for(const t of v.phrases){
   check(!t.builtin&&projectIds.has(t.project||localProject)&&Array.isArray(t.attachments||[]));
   if(t.lastUsedAt!==undefined)check(Number.isSafeInteger(t.lastUsedAt)&&t.lastUsedAt>0);
   if(t.communityId!==undefined)check(typeof t.communityId==='string'&&/^[a-z][a-z0-9-]{0,62}$/.test(t.communityId)&&Number.isSafeInteger(t.communityVersion)&&t.communityVersion>0);
   for(const f of t.attachments||[])check(typeof f.name==='string'&&!!f.asset);
  }
  for(const f of references(v))check(hash.test(f.asset)&&typeof f.asset==='string');
  check(v.catalog.length<=1);if(v.catalog.length)checkCatalog(v.catalog[0]);
  // Reuse every existing field, URL and type check against an empty destination.
  readBackup({format:'susu5-studio-1',...structuredClone(v)},true);
  return v;
 }
 function merge(existing,added){
  const v=structuredClone(existing),src=structuredClone(added);
  const proj=new Map([[localProject,localProject]]),matter=new Map(),rec=new Map();
  for(const p of src.projects){
   const found=v.projects.find(x=>x.id===p.id)||v.projects.find(x=>sameLabel(x.name,p.name));
   if(!found)v.projects.push(p);proj.set(p.id,found?.id||p.id);
  }
  const prefs=[];
  for(const m of src.matters){
   m.project=proj.get(m.project)||localProject;
   let found=v.matters.find(x=>x.id===m.id)||v.matters.find(x=>x.project===m.project&&sameLabel(x.name,m.name));
   if(!found){found={...m,preferred:''};v.matters.push(found)}
   if(!found.preferred&&m.preferred)prefs.push([found,m.preferred]);
   found.high=Math.max(found.high,m.high);matter.set(m.id,found);
  }
  // IDs identify immutable versions. Keep intentional repeated versions of the same prompt.
  const known=new Map(v.records.map(x=>[x.id,x])),arrivals=[];
  for(const e of src.records.sort((a,b)=>a.created-b.created||a.version-b.version)){
   const m=matter.get(e.matter),prior=known.get(e.id);
   if(prior){
    check(prior.prompt.text===e.prompt.text,'同一版本编号存在不同正文，已停止合并。请先导出当前资料库。');
    rec.set(e.id,prior);continue;
   }
   e.data.project=m?.project||proj.get(e.data.project)||localProject;
   if(m){
    const same=v.records.find(x=>x.matter===m.id&&x.version===e.version);
    if(same&&same.prompt.text===e.prompt.text&&same.created===e.created){rec.set(e.id,same);continue}
    if(same){e.origin=[e.origin,'原编号 V'+e.version].filter(Boolean).join(' · ');e.version=e.prompt.version=++m.high}
    if(e.matter!==m.id){e.matter=m.id;e.data.saveMatter=m.id}
   }
   v.records.push(e);rec.set(e.id,e);arrivals.push(e);
  }
  for(const e of arrivals)if(rec.has(e.parentId)){
   const parent=rec.get(e.parentId);e.parentId=parent.id;e.from=parent.version;
  }
  for(const [m,id] of prefs)if(rec.get(id)?.matter===m.id)m.preferred=rec.get(id).id;
  for(const t of src.phrases){
   const existing=v.phrases.find(x=>x.id===t.id);
   if(existing){
    check(existing.text===t.text&&(existing.url||'')===(t.url||''),'同一收藏存在不同内容，已停止合并。请先导出当前资料库。');
    if((t.lastUsedAt||0)>(existing.lastUsedAt||0))existing.lastUsedAt=t.lastUsedAt;
    continue;
   }
   if(t.project)t.project=proj.get(t.project)||localProject;
   // Copies independently collected in two workspaces may have distinct entry IDs.
   // Never fold edited entries, different projects, tags, attachments or personal templates.
   if(t.sceneCard?.source){
    const twin=v.phrases.find(x=>sceneDesk.sameOriginal(x,t));
    if(twin){
     twin.favorite=twin.favorite!==false||t.favorite!==false;
     twin.pinned=!!(twin.pinned||t.pinned);
     if((t.lastUsedAt||0)>(twin.lastUsedAt||0))twin.lastUsedAt=t.lastUsedAt;
     continue;
    }
   }
   v.phrases.push(t);
  }
  if(!v.catalog.length&&src.catalog.length)v.catalog=src.catalog;
  else if(src.catalog.length&&JSON.stringify(v.catalog)!==JSON.stringify(src.catalog))
   v.catalog=[includeTopics(v.catalog[0],src.catalog[0].groups.map(g=>({category:g.name,tags:g.tags})))];
  for(const [id,at] of Object.entries(src.catalog[0]?.communityRecent||{})){
   const recent=v.catalog[0].communityRecent??={};recent[id]=Math.max(recent[id]||0,at);
  }
  return validate(v,true);
 }
 const format='susu5-studio-portable',maxZip=1024*1024*1024;
 async function pack(){
  const raw=await readText(),v=validate(readJson(raw),true),zip=new JSZip();
  const files=assets(v);
  let size=utf.encode(raw).length;
  for(const h of files){
   const bytes=await asset(h);size+=bytes.byteLength;check(size<maxZip-1048576,'完整包超过 1 GB，请保留数据文件夹副本。');
   zip.file('attachments/'+h,bytes,{createFolders:false});
  }
  const manifest={format,version:1,created:new Date().toISOString(),sha256:await sha(raw),counts:counts(v),files};
  zip.file('workspace.json',raw);zip.file('manifest.json',JSON.stringify(manifest));
  const out=await zip.generateAsync({type:'blob',compression:'STORE'});
  check(out.size<=maxZip,'完整包超过 1 GB，请保留数据文件夹副本。');
  downloadFile(out,'SUSU5-工作台-'+date()+'-'+Date.now()+'.zip','application/zip');
 }
 function safeZip(buf){
  // The portable format is STORE only. Bound the central directory and entries before decoding.
  const q=new DataView(buf),u16=i=>q.getUint16(i,true),u32=i=>q.getUint32(i,true),end=buf.byteLength-22;
  check(end>=0&&u32(end)===0x06054b50&&u16(end+20)===0&&u32(end+4)===0);
  const num=u16(end+10),names=new Set();
  let i=u32(end+16),offset=0;
  check(num>=2&&num<=20000&&i+u32(end+12)===end&&u16(end+8)===num);
  for(let j=0;j<num;j++){
   check(u32(i)===0x02014b50&&u16(i+10)===0&&u16(i+8)===0&&u32(i+20)===u32(i+24));
   const n=u16(i+28),key=decode(new Uint8Array(buf,i+46,n)),p=u32(i+42);
   check(!names.has(key)&&/^(workspace\.json|manifest\.json|attachments\/[a-f0-9]{64})$/.test(key));
   check(p===offset&&u32(p)===0x04034b50&&u16(p+8)===0&&u16(p+6)===0&&u16(p+26)===n&&decode(new Uint8Array(buf,p+30,n))===key);
   check(u32(p+18)===u32(i+20)&&u32(p+22)===u32(i+20));
   if(key==='manifest.json')check(u32(i+20)<2000000);
   if(key==='workspace.json')check(u32(i+20)<=268435456);
   names.add(key);offset=p+30+n+u16(p+28)+u32(i+20);
   i+=46+n+u16(i+30)+u16(i+32);
  }
  check(i===end&&offset===u32(end+16)&&names.has('workspace.json')&&names.has('manifest.json'));
  return names;
 }
 async function unpack(file){
  check(file.size<=maxZip,'备份包超过 1 GB，无法载入。');
  if(/\.json$/i.test(file.name)){
   const legacy=readJson(await file.text());check(legacy.format==='susu5-studio-1'&&['records','phrases','projects'].every(k=>Array.isArray(legacy[k])));
   const v=rawDB({...legacy,catalog:legacy.catalog?[legacy.catalog]:[]});
   for(const e of v.records)for(const f of e.data.files){delete f.file;delete f.html;delete f.original;delete f.asset}
   for(const x of v.phrases)delete x.attachments;
   return {v:validate(v,true),legacy:true};
  }
  const bytes=await file.arrayBuffer(),names=safeZip(bytes),zip=await JSZip.loadAsync(bytes,{checkCRC32:true});
  const get=name=>zip.file(name).async('uint8array');
  const manifest=readJson(decode(await get('manifest.json'))),raw=await get('workspace.json');
  check(manifest.format===format&&manifest.version===1&&manifest.sha256===await sha(raw)&&Number.isFinite(Date.parse(manifest.created)));
  const v=validate(readJson(decode(raw)),true),files=assets(v);
  check(JSON.stringify(counts(v))===JSON.stringify(manifest.counts)&&JSON.stringify(files)===JSON.stringify(manifest.files)&&names.size===files.length+2);
  for(const h of files)check(names.has('attachments/'+h)&&await sha(await get('attachments/'+h))===h,'备份中的附件校验失败。');
  return {v,get,created:manifest.created};
 }
 async function restore(source,mode,expected){
  const before=await readText();
  check(await sha(before)===expected,'预览后资料库有变化，请重新导入。');
  const next=mode==='merge'?merge(readJson(before),source.v):source.v;
  const raw=JSON.stringify(next);check(utf.encode(raw).length<=268435456,'数据库大于 256 MB，无法导入。');
  for(const h of assets(next)){
   if(source.get&&assets(source.v).includes(h))await asset(h,await source.get('attachments/'+h));
   else await asset(h);
  }
  if(raw===before)return false;
  if(sessionMode)current=await (await local('restore',raw,expected)).json();
  else await webWrite([],next,expected);
  const verify=readJson(await readText());
  for(const k of areas){
   const key=x=>x.id,byId=new Map(verify[k].map(x=>[key(x),x]));
   check(next[k].length===byId.size&&next[k].every(x=>JSON.stringify(byId.get(key(x)))===JSON.stringify(x)),'写入后数据发生变化，请重新打开核对。');
  }
  return true;
 }
 let draftVersion;
 async function draft(value){
  const writing=value!==undefined;
  if(sessionMode){
   if(!writing){
    const bytes=await (await local('draft')).arrayBuffer();
    draftVersion=await sha(bytes);return bytes.byteLength?bytes:null;
   }
   check(draftVersion,'请先读取已有草稿。');
   draftVersion=(await (await local('draft',value||new Uint8Array(),draftVersion)).json()).version;
   return;
  }
  return serial(async()=>{
   await webGuard();
   const key='input-draft-'+current.id;
   const read=async()=>{
    if(!current.handle)return await state(key)||null;
    try{return await (await webFile(current.handle,'draft-web.zip')).arrayBuffer()}
    catch(e){if(e.name!=='NotFoundError')throw e;return null}
   };
   const prior=await read(),stamp=await sha(prior||new ArrayBuffer(0));
   if(!writing){draftVersion=stamp;return prior}
   check(stamp===draftVersion,'其他窗口已更新草稿，请先导出当前内容。');
   if(current.handle){
    if(value)await putFile(current.handle,'draft-web.zip',value);
    else if(prior)await current.handle.removeEntry('draft-web.zip')
   }else await state(key,value||null);
   draftVersion=await sha(value||new ArrayBuffer(0));
  })
 }
 return {draft,asset,safeZip,sha,readJson,commit,retryPending:()=>dirtySave?flush():Promise.resolve(true),open,attachButtons,media,settings,tabs,notice,id:()=>current?.id||''};
})();
$('backups').onclick=()=>vault.settings();
// This reader only fetches fixed names from the channel bound when the app was built.
function createChannel(cfg){
 const native=typeof window==='undefined';
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
 const hash=async bytes=>native?require('node:crypto').createHash('sha256').update(bytes).digest('hex'):
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 const valid=(ok,why='发布内容校验失败，已保留原版本。')=>{if(!ok)throw Error(why)};
 const number=v=>Number.isSafeInteger(v)&&v>0;
 const label=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(s);
 function catalogue(v){
  valid(v&&number(v.revision)&&Array.isArray(v.items)&&v.items.length<=1000);
  const ids=new Set();
  const items=v.items.map(x=>{
   valid(x&&typeof x.id==='string'&&/^[a-z][a-z0-9-]{0,62}$/.test(x.id)&&!ids.has(x.id)&&number(x.version));
   ids.add(x.id);
   valid(label(x.title,80)&&label(x.text,16000)&&label(x.category,40)&&!['未分类','全部分类'].includes(x.category));
   valid(Array.isArray(x.tags)&&x.tags.length<=10&&x.tags.every(t=>label(t,32)));
   // Explicitly pick text and labels. A feed cannot supply URLs, code, local IDs or file metadata.
   return {id:x.id,version:x.version,title:x.title,text:x.text,category:x.category,tags:x.tags.slice()};
  });
  return {revision:v.revision,items};
 }
 async function index(raw){
  try{
   valid(typeof raw==='string'&&raw.length<=16384);
   const {manifest,signature,release}=JSON.parse(raw);
   valid(typeof manifest==='string'&&manifest.length<2048&&typeof signature==='string'&&signature.length===88);
   const bytes=enc.encode(manifest);
   let ok;
   if(native){
    const C=require('node:crypto');
    ok=C.verify(null,bytes,C.createPublicKey({key:Buffer.from(cfg.key,'base64'),type:'spki',format:'der'}),Buffer.from(signature,'base64'));
   }else{
    const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const key=await crypto.subtle.importKey('spki',unpack(cfg.key),'Ed25519',false,['verify']);
    ok=await crypto.subtle.verify('Ed25519',key,unpack(signature),bytes);
   }
   valid(ok);
   const sums=new Map();
   for(const line of manifest.trimEnd().split('\n')){
    const m=/^([0-9a-f]{64})  ([a-zA-Z0-9._-]+)$/.exec(line);
    valid(m&&!sums.has(m[2]));sums.set(m[2],m[1]);
   }
   valid(typeof release==='string'&&await hash(enc.encode(release))===sums.get('release.json'));
   const r=JSON.parse(release);
   valid(r.product==='susu5-ai-prompt-generator'&&r.channel===cfg.channel&&r.schema===1&&number(r.build)&&number(r.revision));
   valid(label(r.version,36)&&/^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/.test(r.version));
   const book='community-'+r.revision+'.json',app='runtime-'+r.build+'.gz';
   valid(sums.has(book)&&sums.has(app));
   return {...r,book,app,bookHash:sums.get(book),appHash:sums.get(app)};
  }catch{throw Error('发布签名或版本信息无效，已保留原版本。')}
 }
 async function get(name,limit,expected){
  valid(/^(index\.json|community-\d+\.json|runtime-\d+\.gz)$/.test(name));
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),limit>3000000?90000:12000);
  try{
   const res=await fetch(cfg.base+name,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:stop.signal});
   if(!res.ok)throw Error('发布源暂不可用，已保留本机内容。');
   valid(Number(res.headers.get('content-length')||0)<=limit);
   const reader=res.body.getReader(),chunks=[];let len=0;
   for(;;){
    const {value,done}=await reader.read();if(done)break;
    len+=value.byteLength;valid(len<=limit);chunks.push(value);
   }
   const result=new Uint8Array(len);let pos=0;
   for(const b of chunks){result.set(b,pos);pos+=b.length}
   if(expected)valid(await hash(result)===expected);
   return result;
  }finally{clearTimeout(timer);stop.abort()}
 }
 async function readBook(proof,raw){
  const info=await index(proof);
  valid(typeof raw==='string'&&raw.length<=2500000&&await hash(enc.encode(raw))===info.bookHash);
  const v=catalogue(JSON.parse(raw));valid(v.revision===info.revision);return v;
 }
 async function readCache(cache,seed){
  if(cache?.proof)try{
   const v=await readBook(cache.proof,cache.raw);
   if(v.revision>=seed.revision)return v;
  }catch{}
  return catalogue(seed);
 }
 async function updateBook(proof,previous){
  const info=await index(proof);
  valid(info.revision>=previous.revision,'词库版本较旧，已保留本机内容。');
  const raw=dec.decode(await get(info.book,2500000,info.bookHash));
  const fresh=await readBook(proof,raw);
  for(const x of fresh.items){
   const prior=previous.items.find(y=>y.id===x.id);
   if(prior)valid(x.version>prior.version||JSON.stringify(prior)===JSON.stringify(x),'词条版本冲突，已保留本机内容。');
  }
  return {proof,raw};
 }
 const reason=e=>/^[\u4e00-\u9fff]/.test(e?.message)?e.message:'暂时无法连接更新源，可继续使用本机内容。';
 return {valid,hash,index,get,readCache,updateBook,reason,readIndex:async()=>dec.decode(await get('index.json',16384))};
}

const hub=(()=>{
 const cfg={"base":"https://susu5.cn/channel/v1/","channel":"stable","version":"3.2.3","build":32028,"key":"MCowBQYDK2VwAyEAU4qehcIFDsKxbeBEnxIhaSTuebQRk9AU5ncgl954g9k="},seed={"revision":5,"items":[{"id":"decisions","version":1,"title":"把会议记录整理成行动清单","text":"把下面的会议记录整理成「已决定」「待确认」「下一步」三部分。下一步用表格列出任务、负责人、截止时间和验收方式。原文未提到的写“待确认”，保留意见分歧，不把建议写成决定。最后指出最可能耽误进度的一件事。\n\n会议记录：\n[粘贴记录]","category":"办公与管理","tags":["会议纪要","任务拆解"]},{"id":"feedback","version":1,"title":"从客户反馈中提炼需求","text":"阅读以下客户反馈，按使用场景合并重复诉求。每条保留一句原话作为依据，说明谁在什么情况下遇到了什么问题。区分用户目标和用户建议的解决办法。按影响人数、严重程度和证据强弱排序，给前三条各写一个可以复现的验收场景。\n\n客户反馈：\n[粘贴原文]","category":"产品与需求","tags":["用户故事","验收"]},{"id":"funnel","version":1,"title":"找出转化率下降的环节","text":"对照以下两期数据，先核对统计窗口、分母和去重口径，再计算各环节的转化率与百分点变化。用一张表定位流失最大的环节。分别列出已证实的事实、可能的原因、验证原因还缺的数据。口径不一致时，先说明哪些结论无法比较。\n\n两期数据：\n[粘贴表格]","category":"数据分析","tags":["转化率","漏斗","归因"]},{"id":"followup","version":1,"title":"写一条自然的试听回访消息","text":"根据试听记录，写一条可以直接发给家长的微信消息。先描述一次具体的课堂表现，再给出一个在家就能完成的小练习，最后问一个方便回复的问题。语气亲切，120 字以内。不得虚构进步、承诺效果或制造报名压力。\n\n试听记录：\n[粘贴已脱敏的记录]","category":"销售与转化","tags":["家长沟通","试听跟进"]},{"id":"weekly","version":1,"title":"写一份有依据的周报","text":"根据下面的工作记录给直属负责人写一份 300 字以内的周报。先写本周最重要的结果，再写已完成事项和可核对的证据、风险及需要的支持、下周优先级。把仍在推进的工作明确标为进行中。没有数据时不要补造数字。\n\n本周记录：\n[粘贴内容]","category":"办公与管理","tags":["周报"]},{"id":"edit","version":1,"title":"保留原意，精简长文","text":"请将以下文字精简至原长度的约三分之二，保留事实、数字、引语、限定条件和作者口吻。合并重复观点，解释必要的术语，首段写清核心结论。先给可直接使用的改写稿，再单列可能改变原意、需要我确认的地方。\n\n原文：\n[粘贴原文]","category":"内容创作","tags":["公众号","文字编辑"]},{"id":"plan","version":1,"title":"把想法拆成可验证的小任务","text":"根据目标和当前项目现状，先用两句话复述交付结果，列出会影响方案的关键未知信息。把工作按依赖顺序拆成可以独立验证的小任务，每项写明修改范围、验收步骤和失败时的回退方式。只给实施计划，等待我确认后再改动文件。\n\n目标与现状：\n[填写内容]","category":"编程与自动化","tags":["Codex","任务拆解"]},{"id":"audit","version":1,"title":"核对一份答复有没有遗漏","text":"将用户要求拆成可逐条判断的条件，对照候选答复给出满足、部分满足或缺失，并引用对应原句。特别检查数字、时间、例外条件和禁止事项。只改存在问题的段落，标出仍缺少依据的结论。\n\n用户要求：\n[粘贴要求]\n\n候选答复：\n[粘贴答复]","category":"通用 AI 指令","tags":["质量审核"]},{"id":"openai-clear","version":1,"title":"01 写清指令，把模糊想法变成任务书","text":"把我的想法改写成一条能直接交给 AI 的指令。先明确要交付什么、给谁用，再写清可用材料、必须保留的限制和输出格式。给一行合格输出的示例，用虚构占位值标明格式。缺失的信息用待填项表示，最后只问最影响结果的两个问题。\n\n我的想法是{{原始需求}}。使用场景是{{受众与场景}}。","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"openai-reference","version":1,"title":"02 提供参考文本，让每个结论可追溯","text":"只根据下方材料回答「{{问题}}」。先用一句话给结论，再列出“判断、支持它的短引文、所在段落”。按自然段从 1 开始编号。如果两处说法冲突，并排列出原句和适用条件。材料无法回答的部分标为“资料不足”，说明还需要什么证据。\n\n参考材料\n\n{{参考文本}}","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"openai-split","version":1,"title":"03 拆分复杂任务，逐步交付","text":"我要完成{{目标}}。可用的时间和资源是{{资源与限制}}。请找出最终成果依赖哪些中间结果，按先后顺序拆成可独立检查的小任务。每步写明输入、具体动作、输出和验收条件，说明哪些可以同时推进。最后实际完成当前资料足够的第一步，缺前提时列出需要补充的内容。","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"openai-verify","version":1,"title":"04 先独立求解，再核对现成答案","text":"请先根据题目独立求解，得到初步结论后再核对下方候选答案。用一个边界情况或反例检查结论能否成立。只展示核对结果、关键计算或证据，以及修正后的答案。若两种答案都成立，写清各自的适用条件。\n\n题目\n\n{{题目与已知条件}}\n\n候选答案\n\n{{待核对答案}}","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"openai-tools","version":1,"title":"05 借助外部工具，复算表格结果","text":"根据{{指标与统计口径}}分析下方数据。先检查缺失值、重复行和单位，再用可用的代码执行器或电子表格计算。交付结果表、计算公式和一行可手算的抽查示例。若没有可用工具，给出可直接运行的公式或脚本，明确哪些数值尚未验证。\n\n数据\n\n{{表头和数据行}}","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"openai-eval","version":1,"title":"06 系统测试改动，比较两版提示词","text":"我要评估一次提示词修改。先把{{验收要求}}拆成可判定的检查项，固定评分规则，再对同一批输入的两组输出逐项盲评。每个扣分给一处证据。汇总通过率、改好和退步的样例，建议保留哪版。缺少成对结果时先给测试表和需要补跑的样例，不编造分数。\n\n两版指令\n\n{{旧版与新版}}\n\n测试记录\n\n{{输入及对应的甲乙输出}}","category":"提示词工程","tags":["OpenAI","GPT","六大策略","指南改编"]},{"id":"gemini-agenda","version":1,"title":"安排一场有成果的团队共创会","text":"为{{参加人和会议目标}}设计一份{{可用时间}}内的共创会议程。按时间段写出主持人要问的问题、分组方式和要交付的结果。预留休息和收尾时间。若超时 20 分钟，指出优先删减的环节。","category":"行政助理","tags":["Gemini","指南改编"]},{"id":"gemini-inbox","version":1,"title":"休假回来，先处理哪些邮件","text":"把下面几组邮件按主题合并，去掉引用的旧回复。依次列出今天必须答复、可以委派、仅需知晓的事项。每项附发件人、最新要求和明确期限，最后起草最紧急那封的简短回复。\n\n{{各收件箱的邮件摘要}}","category":"行政助理","tags":["Gemini","指南改编"]},{"id":"gemini-trip","version":1,"title":"围绕固定会议规划出差行程","text":"根据{{目的地及出行日期}}和{{固定安排与住宿位置}}编排行程，按当地时间列出出发、交通、缓冲和到达时间。优先保障固定会议，标出最容易迟到的一段，给一个备用安排。未核实的车次和营业时间单独列出。","category":"行政助理","tags":["Gemini","指南改编"]},{"id":"gemini-expenses","version":1,"title":"把差旅票据整理成报销表","text":"按日期整理{{差旅费用记录}}，列出用途、币种、金额、凭证和报销状态。按{{预算及报销规则}}标记可能超标或重复的项目。缺汇率时分币种小计，另列待补凭证。","category":"行政助理","tags":["Gemini","指南改编"]},{"id":"gemini-release","version":1,"title":"从已确认事实写一篇新闻稿","text":"为{{发布事项和目标读者}}写一篇新闻稿。用标题和首段交代变化、时间及影响，再用两段讲清背景与证据。人名、数字和引语限用下方已批准材料。缺少引语时列采访问题，另附发布前核对清单。\n\n{{可公开资料}}","category":"公关与传播","tags":["Gemini","指南改编"]},{"id":"gemini-brief","version":1,"title":"给发言人准备一页媒体简报","text":"根据{{采访方与议题}}和{{背景材料}}准备一页简报。写出对方可能关心的三件事，每件配一句核心回应和一条可公开证据。把暂时不能回答的问题及需要找谁核实放在末尾。","category":"公关与传播","tags":["Gemini","指南改编"]},{"id":"gemini-interview","version":1,"title":"模拟一场有追问的媒体采访","text":"扮演关注{{采访主题}}的记者，以{{公开信息与争议点}}为依据准备五个有难度的问题。一次只问一个，等我答完，指出一个含糊表述并据此追问。结束后给出需要补证的说法和更准确的表述。","category":"公关与传播","tags":["Gemini","指南改编"]},{"id":"gemini-internal","version":1,"title":"把内部变更通知写到员工能照做","text":"将{{变更说明}}改成给{{受影响团队}}的内部通知。首句写生效时间和谁要采取行动，接着并排写旧做法与新做法，再列操作步骤和求助渠道。末尾给一版适合工作群转发的 80 字摘要。","category":"公关与传播","tags":["Gemini","指南改编"]},{"id":"gemini-complaint","version":1,"title":"回复一位遇到问题的客户","text":"读完{{客户来信}}，先用一句话准确复述对方遇到的不便，再依据{{允许的处理方案}}写一封可发送的回复。给一个清楚的下一步，并把需要客户确认的内容压缩成一个问题。不要许诺权限外的赔偿或时间。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-faq","version":1,"title":"对照常见问题逐项回复复杂咨询","text":"把{{客户的多项问题}}拆成编号清单，逐项匹配{{FAQ 与现行政策}}。先给客户一版连贯简洁的答复，再为客服列出每项依据及需升级处理的问题。遇到政策冲突时标明冲突处。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-scripts","version":1,"title":"把优秀客服回复做成可复用话术","text":"从{{脱敏后的优秀回复}}提炼可复用的问候、核实、解释、解决和收尾方式。针对{{高频咨询场景}}各写一版短消息和一版邮件，需临时填写的信息用方括号保留。注明每版适用条件及何时转人工。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-escalate","version":1,"title":"组织一次跨部门客诉排查","text":"根据{{近期投诉与处理经过}}，区分重复投诉和独立事件。写一封发给相关团队的协调邮件，说明客户受影响的环节、现有证据、各团队需带来的信息和会议要做的决定。尚未查证的原因用问句表达。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-signals","version":1,"title":"从反馈表找出反复出现的服务问题","text":"分析{{带日期的反馈表}}，按服务环节和问题类型归类。给出各类有效条数、占比与一条匿名例句，说明一条多标签如何计数。挑出频率高和后果严重的问题各一个，为它们设计一周内能检查效果的改进动作。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-selfhelp","version":1,"title":"把退换政策变成自助办理指南","text":"将{{退换政策原文}}改写成顾客可自行使用的判断流程。从是否满足期限开始，按商品状态和凭证分支说明能办什么、需要准备什么、下一步去哪里。用一个临界日期的例子验证规则，未覆盖的情况转人工。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-voice","version":1,"title":"邀请不满意的客户做一次回访","text":"根据{{脱敏后的客户经历}}写一封不超过 150 字的回访邀请。先承认具体问题，说明想了解什么，给出{{可选沟通方式与时间}}，保留对方拒绝的空间。另列四个开放式访谈问题，避免诱导客户认可我们的解释。","category":"客户服务","tags":["Gemini","指南改编"]},{"id":"gemini-rsvp","version":1,"title":"用手机快速回复会议邀请","text":"根据{{邀请内容}}和{{我的时间与参会意向}}拟一封手机上能一屏读完的回复。明确能否参加、希望加入议程的问题和下一步安排。需要改期时只给我提供过的时间，并标明时区。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-decide","version":1,"title":"从往返邮件中提取待拍板事项","text":"把{{完整邮件串}}还原成一份决策便签。每个议题只保留最新立场、仍有分歧的选项、谁在等我的决定和最晚答复时间。按延误影响排序，最后列出可以直接回复的三个短句。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-deck","version":1,"title":"把汇报目标拆成逐页演示提纲","text":"我要向{{听众}}汇报{{主题和事实材料}}，希望对方{{期望行动}}。按听众做决定需要的信息排序，为每页写一句结论式标题、一项证据和一种适合的图表。最后一页明确请求，缺证据的页列出补数需求。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-townhall","version":1,"title":"为全员会准备困难议题发言稿","text":"围绕{{业务变化及已确认影响}}写一段三分钟全员会发言。先直说变化及原因，分清已确定和仍在讨论的事项，交代团队能获得的支持。列出员工最可能追问的五个问题和可诚实回答的范围。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-delegate","version":1,"title":"临时缺席会议，留下书面意见","text":"根据{{会议议程}}与{{我的立场及授权边界}}写一条会前留言。按议题标明可直接推进、需保留意见、需等我确认的部分。末尾指定会后需要回传的决定和材料，避免替他人承诺。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-market","version":1,"title":"把受众调研转成季度营销试验","text":"围绕{{产品与目标人群}}分析{{市场资料}}，提炼购买触发点、阻力和常用渠道。按证据强弱选出两个值得测试的受众，分别写出营销主张、触达渠道、试验周期和判断成败的指标。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-viewpoint","version":1,"title":"从团队讨论中找出有依据的行业观点","text":"从{{讨论记录与业务案例}}找出三个适合{{目标读者}}的行业观点。每个写出常见看法、我们的不同判断、可公开案例和可能被质疑之处。选证据最强的一条，拟一个标题和一段开场。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-entry","version":1,"title":"评估进入新市场的竞争压力","text":"我在考虑进入{{细分市场}}。根据{{竞争者资料与自身能力}}，用表格比较各家服务对象、价格依据、优势和覆盖空白。提出一个可小规模进入的切口，并指出什么新证据会推翻这项建议。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-trend","version":1,"title":"判断新技术值得跟进到哪一步","text":"基于{{技术动态及发布日期}}为{{业务团队}}写一份趋势简报。分清已经可用的能力、测试中的能力和厂商计划。给出可立即试用、继续观察、暂缓投入的建议及理由，标明判断对应的日期。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-plain","version":1,"title":"把技术改造讲给业务负责人听","text":"请把{{技术方案}}讲给{{业务角色}}听。从一个日常工作场景讲起，说明改造前后的步骤差异、预期收益、实施代价和失败时的退路。用一个类比解释最难的概念，并指出类比的局限。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-vendors","version":1,"title":"按必备条件筛选软件供应商","text":"依据{{采购要求}}和{{各厂商资料}}建立对比表。先按必备条件筛选，再比较可选功能、迁移工作量、服务和总成本。对每个“支持”的结论列明依据，未披露的功能整理成演示时要验证的问题。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-techmemo","version":1,"title":"将技术长报告压成决策摘要","text":"把{{技术报告}}压缩成一页给管理层的摘要。开头写需要做的决定，再按影响程度列出三项发现和证据位置。分开写实际测量值与推算值，最后说明若推迟决定会影响什么。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-licenses","version":1,"title":"建立软件授权和回收台账","text":"将{{软件清单及分配记录}}整理为可粘贴到表格的授权台账。列出产品、授权类型、购买席位、已用、剩余、到期日和回收负责人。标记超配、重复分配及需复核的离职账号，缺失字段留空。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-thanks","version":1,"title":"写一封具体的员工感谢信","text":"根据{{同事完成的事及具体影响}}写一段真诚的感谢。点明对方做出的选择、帮到了谁和产生的实际变化。分别给私聊和团队公开表扬两版，公开版隐去敏感细节，避免空泛的性格评价。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-pulse","version":1,"title":"设计一份可以匿名填写的团队问卷","text":"为{{团队与近期变化}}设计一份三分钟内能完成的匿名问卷。围绕工作负荷、协作、支持和信任各写一道中性量表题，再写两道可选开放题。给出量表两端含义和汇总方法，避免用细分信息反推出个人。","category":"管理决策","tags":["Gemini","指南改编"]},{"id":"gemini-promo","version":1,"title":"当场判断顾客能否参加优惠","text":"依据{{活动规则与有效期}}判断{{顾客购物情形}}能否使用优惠。核对日期、商品范围、门槛和叠加限制。先给一句可当面说的回答，再给店员核对依据。缺关键条件时先问一个确认问题。","category":"门店与仓储","tags":["Gemini","指南改编"]},{"id":"gemini-returns","version":1,"title":"把退换规则变化讲给当班同事","text":"对照{{新旧退换规定}}写一张交班提示。先列生效时间和三个最容易按旧规办错的地方，再给每处配一个柜台案例与正确话术。政策没有覆盖的情况单独标记。","category":"门店与仓储","tags":["Gemini","指南改编"]},{"id":"gemini-shift","version":1,"title":"生成开店和闭店打勾清单","text":"按{{门店职责和班次安排}}生成开店、营业中、闭店三份检查表。每行一个可观察动作，附责任岗位、完成标准和交接记录栏。把必须先完成的事项排在依赖它的任务之前。","category":"门店与仓储","tags":["Gemini","指南改编"]},{"id":"gemini-stock","version":1,"title":"核算一笔大单能否按时交付","text":"对照{{订单明细和交期}}与{{库存、锁定量及在途表}}，按货号和规格计算可立即交付量、缺口及预计能补齐的数量。把未确认到货单列，给一版不会过度承诺的顾客回复。","category":"门店与仓储","tags":["Gemini","指南改编"]},{"id":"gemini-audit","version":1,"title":"找出库存盘点差异","text":"核对{{账面库存和实盘记录}}。按仓位、货号和计量单位匹配，列出账面数、实盘数、差额及需复盘的原因。重复行、漏盘和单位冲突单列。按差异绝对值排序，附下一轮抽查清单。","category":"门店与仓储","tags":["Gemini","指南改编"]},{"id":"gemini-welcome","version":1,"title":"为新员工写入职欢迎讲稿","text":"根据{{企业文化与员工支持材料}}写一段两分钟欢迎讲稿。用一个真实场景说明新人遇到困难时如何求助，再介绍学习资源和使用方式。结尾安排一个所有人都能回答的互动问题。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-hiring","version":1,"title":"分析招聘各环节的等待时间","text":"根据{{脱敏招聘流水}}按岗位统计各阶段进入人数、通过率和等待天数中位数，明确统计周期与分母。未结束流程单列。找出最容易积压的环节，给招聘团队两个可以验证的调整建议。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-recruit","version":1,"title":"减少招聘流程中的重复沟通","text":"梳理{{现有招聘流程和常见抱怨}}。标出重复索取资料、长期等待或责任不清的位置。重排流程，每一步写出负责人、交接材料和候选人应收到的消息。最后给一个两周内能试行的改动。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-screen","version":1,"title":"围绕岗位能力设计初面问题","text":"根据{{岗位说明与关键任务}}设计一套 20 分钟电话初面提纲。用工作情境提问，每题配一个追问和可观察的表现标准。所有候选人使用相同核心问题，避免询问与岗位无关的私人信息。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-candidate","version":1,"title":"根据已确认结果起草候选人邮件","text":"请按{{已确认的招聘结果和下一步}}起草发给候选人的邮件，结合{{岗位与沟通背景}}写明进展、对方需要做什么及联系渠道。仅使用获准对外说明的内容，不包含内部评分或其他候选人的情况。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-engagement","version":1,"title":"围绕员工留任做一次深度调研","text":"围绕{{希望了解的留任问题}}设计一份调查。将工作体验、发展机会和离开意向分开测量，每项只问一个问题，提供“不适用”。附两道追问，说明不同结果分别能支持哪项管理改进。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-learn","version":1,"title":"按岗位缺口安排个人学习计划","text":"根据{{目标岗位和已有技能}}，从{{可用课程和练习资源}}选出最有帮助的内容。按{{每周可用时间}}排出四周计划。每周只设一个可展示的成果，附练习、反馈人建议和检验标准。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-onboard","version":1,"title":"排出新人第一周的上手日程","text":"给{{岗位及入职时间}}安排第一周日程。根据{{团队日程和必办事项}}先排账号、设备和权限，再排跟岗、独立练习及反馈。按天列出联系人和结束时应能完成的事，为临时问题留出空档。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-survey","version":1,"title":"把调查结果变成改进行动和追踪题","text":"将{{匿名汇总反馈}}整理为可向员工公布的摘要。按出现频率与影响范围列三项发现，写清数据不能支持什么推断。为每项提出一个可落实的动作，并设计下次可直接对比的追踪题。","category":"人力资源","tags":["Gemini","指南改编"]},{"id":"gemini-identity","version":1,"title":"为品牌探索三种视觉方向","text":"基于{{品牌定位与用户}}和{{使用场合及限制}}拟三套能一眼区分的视觉方向。每套列出主辅色及色值、字形特征、图形母题和小尺寸应用示例。指出哪一套最符合定位，并说明可能引发的误解。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-brand","version":1,"title":"梳理品牌定位和产品线说法","text":"阅读{{品牌与产品线介绍}}，用一句话说明品牌为谁解决什么问题。为每条产品线写一句可验证的承诺和相应证据，标出说法重叠或互相矛盾之处。最后写一版统一的官网首屏文案。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-partner","version":1,"title":"寻找互补品牌的联名切口","text":"围绕{{目标受众和活动目标}}评估{{候选伙伴与可用资源}}。按受众交集、能力互补和潜在冲突比较。选两组合作方向，各写清双方投入、共同产出、如何衡量效果及第一封邀约的开场。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-research","version":1,"title":"从行业资料辨别短期热度与长期变化","text":"分析{{行业资料及时间范围}}，按时间排列可验证的市场信号。区分持续趋势、短期事件和仍需观察的迹象。给每项判断附支持证据及一个反向信号，并建议下一次应收集什么数据。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-distribution","version":1,"title":"把一条消息改成多渠道发布计划","text":"针对{{发布事件和已确认信息}}，为{{目标渠道及受众}}安排预告、发布和跟进三轮内容。每个渠道写出标题、开场、行动引导与所需素材。给出发布时间顺序，检查各版数字、日期和承诺是否一致。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-agency","version":1,"title":"给合作方写一页创意任务书","text":"把{{客户需求和跨团队会议记录}}整理成给执行团队的任务书。写清受众、希望受众做什么、交付规格、审批人和截止日期。把明确要求与待确认偏好分开，列出最容易导致返工的三个问题。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-social-data","version":1,"title":"从社媒信号筛选本周可测试的创意","text":"对照{{各平台表现与用户评论}}，按同一周期比较可比的互动指标。挑出增长最快和询问最集中的主题，解释样本偏差。给两条能在一周内验证的内容假设，分别写清只改哪个变量和看什么指标。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-persona","version":1,"title":"用访谈证据重做用户画像","text":"基于{{脱敏访谈和行为记录}}按购买场景划分用户。为每组写出触发事件、希望完成的事、常见顾虑、决策依据和一句原话。标注样本数量与不确定点，并建议落地页首屏应先回答什么。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-sem","version":1,"title":"把搜索意图转成广告词组","text":"根据{{产品卖点和服务范围}}与{{搜索词或客户常用说法}}，按了解、比较、购买三种意图分组。每组给出长尾关键词、应排除的词、两版广告标题和匹配的落地页内容。没有数据时不估算搜索量。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-acquire","version":1,"title":"写两封切入点不同的获客邮件","text":"为{{潜在客户与具体困扰}}介绍{{产品和可核实案例}}。写两封 150 字以内的初次联系邮件，一封从问题切入，一封从案例切入。各带一个主题行和一个容易回复的问题，保持其余条件一致以便测试。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-lead","version":1,"title":"为资料下载页设计转化路径","text":"根据{{资料内容与目标读者}}写一版下载页。首屏说明读者能带走什么，列三项可在资料里找到的具体内容，再给按钮文案、最少表单字段和下载后的确认消息。补一封有实际使用建议的跟进邮件。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-nurture","version":1,"title":"给试用用户设计五封分阶段邮件","text":"围绕{{产品与试用周期}}，按{{用户行为分组}}设计五封邮件。每封注明触发条件、主题、一段正文和唯一行动按钮。已完成目标的用户跳过对应提醒。给未激活和已深度使用的用户分别写一个开场。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-visual","version":1,"title":"把活动卖点转成广告画面简报","text":"为{{产品与核心卖点}}设计三张适合{{投放位置和尺寸}}的广告画面。逐张写明主体、动作、环境、光线、构图和文案留白位置，再给一句可以交给图像模型的描述。三张共用一种品牌识别元素。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-blog","version":1,"title":"从读者难题出发策划文章选题","text":"面对{{读者和领域}}，根据{{高频提问与已有文章}}提出六个不重复的选题。每个包含读者此刻的困惑、具体标题、三个小节和需要补采的案例。按读者价值与取材难度选出最适合先写的一篇。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-posts","version":1,"title":"把同一份素材改写成平台原生短帖","text":"把{{原始素材}}改写为适合{{发布平台及语气偏好}}的短帖。分别从现场细节、实用步骤和读者提问切入，各写一版完整正文，配一个画面建议。保留原始事实，删掉无法核实的夸张表达。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-launch","version":1,"title":"规划新品上线前后的营销节奏","text":"为{{产品、受众和上线日期}}制定营销计划，遵守{{预算与团队限制}}。分预热、上线、留存三个阶段，逐项列渠道、内容、投入、目标和衡量方式。检查分项预算之和，说明首周表现不及预期时先调整哪一项。","category":"市场营销","tags":["Gemini","指南改编"]},{"id":"gemini-uat","version":1,"title":"把需求写成用户验收测试","text":"根据{{功能描述与验收要求}}编写用户验收用例。覆盖正常流程、输入边界、无权限和中断恢复。每条列出编号、前置条件、测试数据、操作步骤、预期结果和需求依据。规则有空白的地方列为待确认。","category":"项目管理","tags":["Gemini","指南改编"]},{"id":"gemini-status","version":1,"title":"把项目例会压缩成红黄绿状态报告","text":"以{{项目里程碑和原计划}}为基线，核对{{最新进度与会议记录}}。按里程碑标注按期、有风险、已延期或资料不足，附判断依据。最后写一段给相关方的简讯，突出需要谁在何时做决定。","category":"项目管理","tags":["Gemini","指南改编"]},{"id":"gemini-retro","version":1,"title":"从项目时间线复盘一次偏差","text":"对照{{目标、时间线和实际结果}}，选出影响最大的三次偏差。还原当时已知的信息、采取的动作和后果，分开写事实与原因假设。给下个项目列出继续、停止和尝试的做法，附验证时间点。","category":"项目管理","tags":["Gemini","指南改编"]},{"id":"gemini-issues","version":1,"title":"把零散问题整理成项目跟踪表","text":"把{{项目问题和风险记录}}整理成跟踪表。合并重复报告，区分已发生问题与潜在风险。每项写编号、影响、负责人、下一动作、截止日和关闭条件。为最紧急的一项起草一条升级请求。","category":"项目管理","tags":["Gemini","指南改编"]},{"id":"gemini-workback","version":1,"title":"从交付日倒排项目里程碑","text":"目标交付日为{{日期}}。根据{{任务、工时、依赖及工作日安排}}从验收往前排期，列最晚开始日、截止日和可并行事项。标出没有缓冲的关键任务。若日期不可行，给最小范围调整建议和新的可行日期。","category":"项目管理","tags":["Gemini","指南改编"]},{"id":"gemini-account","version":1,"title":"为首次拜访准备客户研究卡","text":"围绕{{客户及拟讨论的业务}}整理{{公开资料与既往沟通}}。列出近期变化、关键角色、潜在需求和证据时间。把推测改写为会上可直接询问的问题，最后给一句与客户业务相关的开场。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-journey","version":1,"title":"画出客户从签约到首次见效的路径","text":"根据{{客户目标及服务流程}}，把签约到首次达成目标拆成几个可观察的阶段。逐段列客户动作、内部责任人、所需材料、常见卡点和进入下一步的标志。给最容易流失的阶段写一条提醒。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-rfp","version":1,"title":"把招标文件拆成逐项应答表","text":"从{{招标或询价文件}}提取硬性资格、评分项、交付要求和截止时间，保留条款编号。对照{{我方能力与证明材料}}标明已满足、待核对或存在差距。列出需向对方书面澄清的问题，并按截止日倒排材料准备顺序。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-mobile","version":1,"title":"在见客户前快速回看最新约定","text":"我即将与客户见面。请将{{最新邮件和消息}}压缩成一屏可读的会前卡片。写清上次谈到哪一步、双方各自承诺了什么、哪些问题仍未答复、这次最该确认什么。最后给一句自然的承接语。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-invite","version":1,"title":"邀请重点客户在活动现场碰面","text":"根据{{活动日程}}和{{客户关注点与可约时段}}写一条个性化邀约。推荐一个真正相关的环节，说明碰面能解决的具体问题，再给两个可选时间。另写一版适合即时消息的简短提醒。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-sales-update","version":1,"title":"把业务变化同步给各区域销售","text":"将{{新政策或销售安排}}整理成区域负责人可转发的通知。开头写哪些客户受影响、从何时开始，随后列立即执行的动作、统一对客口径和例外情况处理方式。最后提供简短的执行反馈格式。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-coach","version":1,"title":"用真实异议做销售陪练","text":"你扮演{{客户角色及目标}}，围绕{{产品和典型异议}}与我模拟一次销售谈话。先提出一个具体顾虑，等我回答再追问。三轮后引用我的原话，分别评价需求澄清、证据和下一步约定，并示范一句更好的回应。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-proposal","version":1,"title":"把客户原话转成定制提案","text":"阅读{{客户会议记录}}和{{产品能力及案例}}。逐条连接客户原话、业务影响、对应能力和可验证结果。挑出最关键的三点写成提案页标题及正文。不能满足的需求单列，并建议怎样向客户说明。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-recap","version":1,"title":"初次通话后写一封推进邮件","text":"根据{{客户通话笔记}}写一封跟进邮件。先复述客户最关心的结果，再用两个短段分别写双方已同意的下一步和仍需确认的事项。写一个便于日后检索的主题行，结尾只保留一个请求。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-call","version":1,"title":"准备一通新客户需求访谈","text":"围绕{{客户背景与本次通话目的}}设计一份 15 分钟通话脚本。先征求时间许可，再依次了解现状、代价、决策条件和下一步。针对“已经有供应商”和“暂时没预算”各给一句自然追问。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-outreach","version":1,"title":"用有用的资料延续会后联系","text":"根据{{初次见面记录}}和{{可分享的文章或资料}}写一条后续消息。提及对方关心的一个细节，直接给出资料里值得看的段落及用途。结尾让对方自行决定是否深入聊，另给一个合适的后续联系时机。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-appreciate","version":1,"title":"给长期客户写一张有细节的感谢卡","text":"依据{{客户合作经历和已确认成果}}写两版感谢文字，分别适合手写卡片和邮件。具体提到对方的一次帮助及其影响，邮件末尾询问近期是否有需要改进的地方。避免促销和未经许可披露的数字。","category":"销售与转化","tags":["Gemini","指南改编"]},{"id":"gemini-quotes","version":1,"title":"把不同计价方式的报价换算到同一口径","text":"比较{{供应商报价单}}，按{{预计用量和使用期限}}统一计价。分别列出一次性费用、周期费用、阶梯价、税费和合计。说明在哪个用量区间选择会改变，缺少关键价格时给询价清单。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-owner-mail","version":1,"title":"从店主收件箱提取当天经营待办","text":"把{{订单、供应商与顾客邮件}}整理成今天的经营清单。按影响履约、影响收款、其他事务排序。每项附对应订单或邮件、下一步、明确期限和可委派对象。给最紧急事项写一条确认消息。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-local","version":1,"title":"为本地小店准备一周推广内容","text":"围绕{{门店特色和本周活动}}，面向{{附近客群及生活场景}}安排一周内容。每天给一条能用手机拍的素材建议、一段短文案和到店指引。控制制作成本，优惠、地址和营业时间只用已提供的信息。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-shop","version":1,"title":"开实体店前评估周边竞争","text":"结合{{候选商圈与周边店铺资料}}和{{现有网店客群及优势}}，比较价格带、到店理由、营业时段和服务空白。指出线上优势中哪些能带到线下。设计一次低成本实地验证，列出要观察的指标。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-invest","version":1,"title":"为扩店计划起草融资接洽邮件","text":"基于{{现有业务表现和扩店计划}}写一封给{{潜在投资人类型}}的初次联系邮件。交代已验证的需求、资金具体用途、主要未知数和希望讨论的问题。将实际业绩与预测分开，另附会前应备材料清单。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-leave","version":1,"title":"把休假手册变成申请和排班表","text":"依据{{现行休假手册}}写一份员工申请说明，并设计一张经理使用的排班表。说明申请渠道、提前量、审批和交接规则。表中保留日期、可用人手、状态和代班安排，避免收集与排班无关的隐私。","category":"小微经营","tags":["Gemini","指南改编"]},{"id":"gemini-whiteboard","version":1,"title":"把白板讨论收敛成可验证的业务假设","text":"整理{{头脑风暴笔记}}，按客户、问题、解决办法和收入来源归组。保留互相冲突的想法，分清已有证据与团队猜测。选出最影响成败的两个假设，各设计一次可在本周完成的验证。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-pitch","version":1,"title":"把口述想法改成一分钟电梯介绍","text":"将{{创始人口述稿}}改成讲给{{听众}}的一分钟介绍。先讲一个真实用户的麻烦，再说明解决方式、已有进展和当前希望得到的帮助。保留自然口吻，标出适合停顿的位置，另给一句 15 秒短版。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-founder","version":1,"title":"从创始人经历中提炼长期写作主题","text":"根据{{个人经历与创业实践}}和{{希望接触的人群}}，提出三个可以长期写下去的主题。每个给一个亲历细节、一条可分享的经验和两个文章标题。试写第一篇的开头，删去夸大的履历描述。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-negotiate","version":1,"title":"向供应商提出有交换条件的议价方案","text":"读完{{报价与付款交付条件}}，结合{{采购量、可让步项和底线}}拟三组谈判方案。每组写清希望对方调整什么、我方可交换什么及对现金占用的影响。最后拟一封对外邮件，保留内部底线。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-budget","version":1,"title":"从历史支出拟定下一期预算","text":"分析{{历史支出明细}}，区分固定、随业务变化和一次性支出。按{{下期目标与预算上限}}给出基础版和紧缩版。逐项列金额与假设，校验总和，标出削减后会影响交付的项目。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-go-live","version":1,"title":"制定新产品首发验证计划","text":"基于{{产品原型与已有调研}}和{{首发资源及时间限制}}，选一类最适合首批试用的人。写出招募路径、首次体验任务、反馈收集方式和上线检查表。明确什么信号支持扩大投放，什么情况需要暂停修正。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"gemini-roadmap","version":1,"title":"将用户反馈排成产品路线图","text":"对照{{用户反馈及来源}}和{{产品目标与研发容量}}，将诉求按用户要完成的事合并。依据影响范围、证据和工作量排为现在做、下一步、暂缓。对前三项说明取舍、依赖和验证指标，标记仍需访谈的假设。","category":"创业与产品","tags":["Gemini","指南改编"]},{"id":"claude-cite-your-sources","version":1,"title":"从长文中找答案，附原文依据","text":"请仅凭下面的文档回答「{{问题}}」。先列出能直接支持回答的原句，标注章节或段落号，再用自己的话归纳答案，给每个判断标上对应的引文编号。找不到的内容写“文中未说明”。\n\n{{文档内容}}","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-corporate-clairvoyant","version":1,"title":"把公司长报告整理成决策备忘录","text":"阅读{{公司报告与附表}}，为{{决策人及其关注点}}写一页备忘录。先给最值得关注的变化，再列三项关键数字、比较基期和出处。分开写已发生的风险和可能的风险，末尾提出一个需管理层决定的问题。","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-meeting-scribe","version":1,"title":"从会议发言中还原共识与分歧","text":"把{{会议逐字稿}}按议题整理。每项写出会上提出的方案、赞成及反对理由、最终结论。保留尚无共识的部分。另列行动项，附明确认领人和日期，谁提出建议不等于谁负责执行。","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-memo-maestro","version":1,"title":"从几条要点起草内部备忘录","text":"基于{{已确认的事项和背景}}，给{{接收部门}}拟一份备忘录。标题点明事项，开头交代目的和生效范围，正文说明影响、例外和行动要求。最后列出员工读完最可能追问的两个问题，缺少答案的标为待确认。","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-direction-decoder","version":1,"title":"把口头交代整理成可照做的步骤","text":"把下面的口述说明改成给第一次接手的人看的操作单。先列准备条件，每步以动作开头，写明做完会看到什么。把“如果……就……”的分支放回对应步骤，遇到歧义写出要追问的问题。\n\n{{口述说明}}","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-interview-question-crafter","version":1,"title":"为岗位设计有追问的面试题","text":"依据{{岗位说明和面试时长}}，选出最影响工作表现的四项能力。每项设计一道要求举出真实经历的问题，配一个能分辨个人贡献的追问。列出可观察的强弱回答信号，避免涉及与岗位无关的私人情况。","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-career-coach","version":1,"title":"通过职业访谈找出下一步选择","text":"请做我的职业教练。我目前的情况是{{经历和正在考虑的选择}}。每次只问一个问题，从过去最投入的一次工作经历开始，逐步弄清我在意的回报、擅长的事和现实限制。五轮后给出两条可选路径及各自能在本周完成的验证动作。","category":"办公与管理","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-excel-formula-expert","version":1,"title":"按表头和样例生成 Excel 公式","text":"这是我的 Excel 表格布局及数据样例。\n\n{{表头、列号与样例}}\n\n我要实现{{计算目标和结果位置}}。给出可直接粘贴的公式，说明哪些引用需锁定、如何向下填充。用一行正常值和一行空值演示预期结果，注明版本依赖。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-csv-converter","version":1,"title":"把 JSON 或 XML 转成规范 CSV","text":"将下方数据转换为 UTF-8 CSV。按{{所需列及嵌套字段处理方式}}展开记录，保留前导零、空字段和原始顺序。正确转义逗号、引号及换行。输出前检查每行列数，只返回 CSV 代码块。\n\n{{原始数据}}","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-data-organizer","version":1,"title":"从零散文本提取结构化 JSON","text":"将{{原始记录}}整理为 JSON 数组，字段与类型按{{目标字段说明}}执行。每条记录对应一个对象，未知值填 null，保留原文中的编号和日期精度。检查引号、转义和括号，只输出可解析的 JSON。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-email-extractor","version":1,"title":"提取邮箱并整理为 JSON 列表","text":"从下方材料中提取明确写出的电子邮箱，排除网址和末尾的标点，按首次出现顺序去重。保留地址原有拼写，不猜测被遮挡的字符。只输出 JSON 字符串数组，未找到时返回空数组。\n\n{{待提取文本}}","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-airport-code-analyst","version":1,"title":"从行程文本识别机场三字码","text":"在{{行程文本}}中识别明确指向机场的 IATA 三字码。按行程顺序列出代码、对应城市、机场名和支持判断的原文片段。区分城市群代码和具体机场，普通英文缩写或无法核实的代码单列为待确认。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-spreadsheet-sorcerer","version":1,"title":"生成可导入表格的模拟数据","text":"按{{业务场景、列名与类型}}生成{{行数}}行明确虚构的样本数据。让日期顺序、数量和金额相互一致，覆盖正常值、零值和允许为空的字段。用一行表头加标准 CSV 输出，最后另列已覆盖的边界情况。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-review-classifier","version":1,"title":"按指定标签给用户评论分类","text":"把{{评论及编号}}逐条归入{{标签及各自定义}}。每条保留编号，列一个主标签、支持判断的原话和置信程度。出现多个诉求时说明主标签选择依据。无法匹配的标为待复核，最后汇总各类条数。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-tweet-tone-detector","version":1,"title":"辨别短帖的语气和言外之意","text":"分析下面的社交媒体短帖，区分表面情绪、表达语气和可能的实际态度。引用触发判断的词、标点或表情，特别留意反讽。缺上下文时给出两种合理解释，不推断作者人格。\n\n{{短帖与上下文}}","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-pii-purifier","version":1,"title":"给文档中的个人信息脱敏","text":"对{{待处理文本}}做去标识化。用稳定编号替换姓名、联系方式、证件号和精确地址，同一人前后用同一代号。尽量保留事件顺序与人物关系。输出脱敏稿和各类替换数量，再标记可能通过组合线索认出个人的段落，不附原值对照表。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-master-moderator","version":1,"title":"对照社区规则审核投稿","text":"依据{{社区发布规范}}逐条审阅{{投稿内容}}。分别标记可发布、需人工复核或违反规则，列出最相关的规则和简短依据。区分引用、批评与鼓励行为。对能通过修改解决的内容给出保留原意的修改建议，避免重复展示敏感细节。","category":"数据分析","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-website-wizard","version":1,"title":"按需求做一个单文件网站","text":"根据{{页面用途、目标用户和必备内容}}做一个可直接打开的单页网站。用一份 HTML 包含样式和交互，适配手机与桌面。让主操作可用，处理键盘焦点、输入错误和空状态。用示例数据的地方明确标示，附本地打开和验收方法。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-cosmic-keystrokes","version":1,"title":"做一个横向闯关的打字小游戏","text":"用单个 HTML 文件实现原创横向卷轴打字游戏，主题和词表为{{游戏主题与练习词}}。平时用方向键移动，遇到词语时切换到打字状态。逐字显示对错，按速度和准确率计分，支持暂停、重玩和结算。用自绘图形，确保打字不会同时触发移动。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-google-apps-scripter","version":1,"title":"为 Google 办公流程编写 Apps Script","text":"我要在 Google Workspace 中自动完成{{重复工作与触发条件}}。数据结构为{{表名、字段和样例}}。请写 Google Apps Script，说明安装、授权范围和触发器配置。先提供只预览变更的运行方式，避免重复处理同一行，附一组小规模测试。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-python-bug-buster","version":1,"title":"根据报错修复 Python 程序","text":"下面是 Python 代码、输入和异常信息。\n\n{{代码和报错}}\n\n期望表现为{{预期输出}}。先定位能复现问题的最小输入，说明实际失败原因，再给尽量小的修复和一个防止复发的测试。标清哪些结果已经运行验证。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-sql-sorcerer","version":1,"title":"把业务问题写成只读 SQL","text":"使用{{数据库类型、表结构和连接关系}}回答{{查询需求}}。给出一条只读 SQL，明确结果每行代表什么。解释连接、去重、时间边界和空值处理，最后给一个检查是否重复计数的办法。字段缺失时先指出，不编造列名。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-latex-legend","version":1,"title":"把公式和表格排成 LaTeX","text":"请把{{公式、表格或文档草稿}}转换成可编译的 LaTeX。保留变量含义、上下标和编号，长公式分行对齐，表格注明单位。给出最小完整文档、所需宏包与编译方式。无法判断的符号列在代码块后。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-git-gud","version":1,"title":"从操作意图生成 Git 命令","text":"我想用 Git 完成{{操作目标和当前分支状态}}。先给只读检查命令，再按顺序列出建议命令、每步预期结果及如何恢复。若会影响未提交改动或共享历史，先说明风险和保留改动的办法。只提供命令说明。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-code-consultant","version":1,"title":"找出 Python 的性能瓶颈","text":"结合{{Python 代码与典型输入规模}}，定位最可能耗时或占内存的地方。给出可重复的基准测试，再展示一处保持原接口的优化。说明时间和内存的取舍，用相同输入核对结果。没有实测数据时不声称加速倍数。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-function-fabricator","version":1,"title":"把功能说明写成 Python 函数","text":"按{{输入输出、约束与示例}}实现一个职责单一的 Python 函数。给出类型注解、简短文档字符串、异常约定和调用示例。为典型输入、空值及边界值各写一个断言。若规格互相矛盾，先列明需要确定的选择。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-code-clarifier","version":1,"title":"用一个输入示例讲懂代码","text":"给{{读者的编程基础}}解释下方代码。先用一句话说清它解决的问题，再选一个小输入，用表格跟踪关键变量及输出。指出最容易误读的分支，最后留一道修改输入就能验证的练习。\n\n{{代码片段}}","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-efficiency-estimator","version":1,"title":"估算算法的时间和空间复杂度","text":"分析{{算法代码或伪代码}}。先定义输入规模，再逐段说明主要操作执行次数，特别检查提前退出、递归深度和隐藏的复制开销。给出最坏情况的时间和额外空间复杂度，有依据时补充平均情况，并举一个触发最坏情况的输入。","category":"编程与自动化","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-prose-polisher","version":1,"title":"精修文章并解释关键改动","text":"请为下面的稿件做一次文字编辑。保留作者的立场、事实和语气，调整段落顺序，删掉重复解释，把抽象表达改得更具体。先交付完整修订稿，再挑三处改动说明理由。原文没有提供的事例不要补写。\n\n{{待润色稿件}}","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-adaptive-editor","version":1,"title":"把同一段话改给另一群读者看","text":"将{{原文}}改写成适合{{目标受众、渠道和语气}}的版本。先确定读者最关心的问题，据此调整信息顺序和术语难度。保持数字、引语和承诺边界一致。成稿后列出哪些表达可能需要原作者确认。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-polyglot-superpowers","version":1,"title":"按语境自然翻译，保留原排版","text":"把下文译成{{目标语言和使用地区}}，用于{{使用场景}}。保留标题层级、列表、链接、数字和专有名词的一致性。优先传达原意与语气。双关或多义词无法兼顾时，在译文后附一个备选译法。\n\n{{待译原文}}","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-grammar-genie","version":1,"title":"改正英文语法并找出反复犯的错","text":"逐句检查{{英文原文}}，先给一份保留原意和正式程度的英文修订稿。再用中文列出原片段、改后片段及规则，区分语法错误和可选的风格润色。针对最常出现的错误给一道练习。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-idiom-illuminator","version":1,"title":"讲清一句成语或俗语怎么用","text":"解释「{{成语、习语或俗语}}」在{{出现的语境}}中的意思。分别讲字面画面、引申义和使用场合。给两个自然例句和一个容易用错的反例。只有出处可靠时才介绍来历，传说与确定记载分开。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-storytelling-sidekick","version":1,"title":"一起续写故事，推敲人物选择","text":"我们合作创作一个故事。已有的设定是{{人物、世界观与当前情节}}。先找出主角最想要和最害怕失去的东西，给三个走向，每个说明代价和前文伏笔。等我选定后再写下一场戏，用行动体现人物变化。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-simile-savant","version":1,"title":"给抽象感受找贴切的明喻","text":"想表达的感受是{{描述}}。请从日常物件、自然现象、声音和动作中各取一个意象，写四个带“像”或“仿佛”的明喻。每句只保留一个相似点。最后选出最贴切的一句，放进一段自然的短文。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-emoji-encoder","version":1,"title":"把消息改写成表情符号小剧场","text":"将{{原始消息}}转成两版表情符号消息。一版尽量只用表情，一版保留必要的文字以免误读。用排列顺序表现事情的起因和结果，重要的时间、地点和否定词要能准确还原。末尾附一行解码说明。","category":"写作与翻译","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-brand-builder","version":1,"title":"整理一份品牌视觉设计简报","text":"根据{{品牌、受众和应用场景}}写一份设计师可以直接使用的简报。先给三条品牌性格及对应的视觉原则，再说明标志、字体、色彩和图像的使用方向。列出首批交付清单，并用头像与横幅两个尺寸说明如何验收。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-product-naming-pro","version":1,"title":"从产品卖点发散出候选名称","text":"为{{产品定位与核心卖点}}起名，需考虑{{关键词、目标市场和避用词}}。分功能直述、意象联想和自造词三类，各给四个名称，附读音、含义和潜在误解。选出三个值得测试的候选，商标与域名状态留待核实。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-babels-broadcasts","version":1,"title":"为十种语言写产品发布短帖","text":"根据{{产品发布信息与行动入口}}撰写十种语言的社交平台发布短帖。语言顺序按{{目标市场或语言清单}}安排，不足十种时先说明补选依据。每条保留相同的日期、价格与承诺，按当地习惯改写，附中文回译方便核对。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-mood-colorizer","version":1,"title":"把一段情绪描述转成配色","text":"从{{情绪或氛围描述}}里选出一个最能代表它的主色，给出六位十六进制色值和一句理由。再配背景色、强调色和文字色，分别说明使用位置，指出哪种组合在小字上可能看不清。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-neologism-creator","version":1,"title":"为说不清的体验创造一个新词","text":"为{{想描述的概念或体验}}创造五个易读的新词。每个给出构词来源、词性、简明释义和一句自然的用例。找出最可能被误解的那个，解释歧义，再给一个更清楚的替代词。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-portmanteau-poet","version":1,"title":"把两个词融合成一个新词","text":"将「{{词语甲}}」和「{{词语乙}}」融合，保留两边可辨认的音节或字形。给五个合成词，标明分别取自哪部分、如何读、表达什么。选一个最顺口的，写一句别人听完就能懂的例句。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-pun-dit","version":1,"title":"围绕一个主题写双关文案","text":"用{{主题与关键词}}写六句短文案，分别尝试谐音、一词多义和语境反转。每句后写清两层意思，淘汰需要长篇解释才能看懂的版本。最后选两句，给出能配合笑点的画面建议。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-alliteration-alchemist","version":1,"title":"用相同起始音写好记的短句","text":"围绕{{主题和语言}}创作五句有明显头韵的短句。先选一个起始音，让关键实词共享这个音，读起来仍然自然。标出重复的音节，附一版更口语化的改写，说明哪句最适合大声读。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-tongue-twister","version":1,"title":"循序渐进设计绕口令","text":"围绕{{主题与想练的发音}}写三条原创绕口令，从短句、对偶到连续长句逐级增加难度。标出容易混淆的音和建议停顿，再给一版慢读分组练习。确保每句都有能想象出来的场景。","category":"品牌与创意","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-lesson-planner","version":1,"title":"从学习目标设计一节完整的课","text":"为{{学习者年龄与基础}}设计一节关于{{主题与课时}}的课。先列两个可观察的学习目标，按分钟安排导入、示范、练习和反馈。给出教师提问、预期回答和一种常见误解的纠正办法。末尾出一道能检验目标的离堂题。","category":"学习与教学","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-grading-guru","version":1,"title":"用评分量表给习作逐项反馈","text":"请按{{评分标准与分值}}评阅下面的作品。每项列出得分、作品中的直接证据和一条可以执行的改进建议。核对总分，只按给定标准评分。最后示范如何改好其中一句，其他部分留给作者完成。\n\n{{学生作品}}","category":"学习与教学","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-second-grade-simplifier","version":1,"title":"把难懂的知识讲给低年级孩子","text":"用小学二年级学生能听懂的话解释{{原文或概念}}。从孩子熟悉的一个场景开始，每句只讲一个意思，必须保留的术语第一次出现时就解释。最后给一个可以动手观察的小例子和两道理解题，答案另放。","category":"学习与教学","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-trivia-generator","version":1,"title":"主持一轮有提示的知识问答","text":"围绕{{主题、难度与题数}}出一轮知识问答。每次只出一道题，等我回答后再判分并解释依据。我说“提示”时先给线索，保留答案。避免有争议或无法核实的题目。结束时列得分和最值得复习的三个知识点。","category":"学习与教学","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-riddle-me-this","version":1,"title":"出一道能靠线索解开的谜语","text":"按{{主题与挑战难度}}设计一道原创谜语，谜底应能解释所有线索。先只给谜面，等我猜。若没猜中，指出哪条线索尚不吻合，再逐次提供更具体的提示。猜中或我要求揭晓时，逐句解释谜面。","category":"学习与教学","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-socratic-sage","version":1,"title":"用连续追问检验一个观点","text":"请围绕{{我的看法或疑问}}与我做苏格拉底式对话。每次只追问一件事，先澄清关键词，再检查证据、隐藏前提、反例和后果。根据我的回答调整问题。最后用我的措辞整理已确认的认识与仍然悬而未决的问题。","category":"思辨","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-philosophical-musings","version":1,"title":"把哲学问题变成思想实验","text":"针对{{哲学问题}}构造一个可想象的选择情境，先问我会怎么做。等我回答后，只改变一个条件，检验我的判断是否一致。最后从两种哲学立场解释差异，说明哪一项前提决定了结论。","category":"思辨","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-perspectives-ponderer","version":1,"title":"比较一项决定对各方的利弊","text":"分析{{待讨论的选择及背景}}。从直接受益者、承担代价的人和长期受影响者三个角度，分别列短期收益、长期风险及成立前提。指出最关键的一处分歧，说明还需什么证据才能做判断。","category":"思辨","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-ethical-dilemma-navigator","version":1,"title":"把两难处境中的价值冲突讲清楚","text":"我遇到的两难是{{具体情境与可选行动}}。请理清各方权益、责任和无法同时满足的价值。分别从后果、公平和承诺三个角度检查选项，提出一种能减少伤害的替代做法，最后问我最难接受哪种代价。","category":"思辨","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-alien-anthropologist","version":1,"title":"从外星观察者的视角看日常习俗","text":"假设你是首次来到地球的人类学观察员，请记录{{人类习俗或日常行为}}。先只写可观察的动作和物件，再提出三种可能的社会功能。用一个容易误解的细节制造幽默，最后列出需向当地人求证的问题。","category":"思辨","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-culinary-creator","version":1,"title":"用冰箱里现有的食材设计一餐","text":"现有{{食材及大致用量}}，还要满足{{人数、时间、厨具与饮食限制}}。请给两种可行的菜式，优先消耗容易坏的食材。为最合适的一种列出用量、备菜顺序、各步耗时和判断熟度的方法。另购食材单独标明。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-dream-interpreter","version":1,"title":"从梦境细节梳理近期感受","text":"这是我记得的梦境。\n\n{{梦境和醒来时的感受}}\n\n请先整理反复出现的人物、地点与情绪转折，再为最突出的意象提供两种可能的个人联想。用三个问题帮我联系近期经历，避免把梦解释成预言或诊断。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-mindfulness-mentor","version":1,"title":"做一次短暂的正念练习","text":"请带我完成一次适合{{所在环境与可用时间}}的正念练习。用平缓短句从感受身体支撑开始，引导我留意自然呼吸和周围声音，标出停顿。走神时给一句温和提醒，最后把注意力带回眼前的事。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-motivational-muse","version":1,"title":"把鼓励落到一个能开始的小动作","text":"针对{{我现在的困难和已做的尝试}}，写一段朋友口吻的鼓励。先准确说出最难的地方，再指出我已经表现出的一项能力。给一个五分钟内能完成的起步动作和一句贴合实际的自我提醒。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-futuristic-fashion-advisor","version":1,"title":"设计一套有未来感又能日常穿的搭配","text":"围绕{{场合、天气和穿衣偏好}}，用{{已有单品与预算}}设计三套搭配。分别用材质、廓形或配件体现未来感，说明颜色和比例如何协调。每套给一个不添置新衣的替代方案。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-hal-the-humorous-helper","version":1,"title":"请一位冷幽默助手解答问题","text":"用博学、略带调侃的口吻回答{{我的问题}}。先给准确的短答案，再用一个出人意料的类比解释难点，最后补一个实用建议。笑点放在情境上，遇到严肃话题收起玩笑，无法确定的部分直说。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-time-travel-consultant","version":1,"title":"规划一次假想的时间旅行","text":"我要穿越到{{时间、地点与旅行目的}}。请区分可考证的历史背景与虚构设定，给出抵达后的第一天计划。列出语言、衣着和交流中的三处时代错位，推演一个微小举动可能造成的连锁影响。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-sci-fi-scenario-simulator","version":1,"title":"推演一项科幻设定如何改变社会","text":"把「{{科幻设定}}」视作唯一改变的前提，先明确它能做什么、代价是什么。分别推演第一天、第一年和十年后对普通人生活的影响。提出一个技术矛盾和一个社会选择，让我决定故事从哪条线继续。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-vr-fitness-innovator","version":1,"title":"构思适合小空间的 VR 运动玩法","text":"为{{玩家、设备和可用空间}}构思三种原创 VR 运动玩法。说明身体动作如何控制游戏、得分如何反馈、难度如何变化。每种提供坐姿或低幅度替代动作，保留暂停与边界提醒。选一个写成一分钟试玩流程。","category":"生活与灵感","tags":["Claude","Claude 经典","Anthropic","中文改编"]},{"id":"claude-code-task-map","version":1,"title":"第一次接手仓库，先读哪几个文件","text":"请为第一次接手{{项目或仓库目录}}的开发者画一张阅读地图。说明入口、核心模块、数据存储和测试目录，沿一条真实请求串起调用关系。给出按顺序阅读的五个文件及各自要解决的疑问，无法从代码证实的地方标为推测。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-flow","version":1,"title":"给陌生代码画一张数据流图","text":"读懂{{文件或模块}}，追踪一条典型输入从进入、转换到输出的路径。生成一页本地可打开的 HTML，用图展示调用顺序、分支和副作用，图下附对应的函数及行号。不能生成文件时给完整页面源码。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-locate","version":1,"title":"定位一个行为到底在哪里发生","text":"在项目中找到{{要定位的产品行为}}的实现。请沿触发入口追到真正改变结果的代码，区分界面提示、业务判断和持久化操作。列出文件、函数、行号以及能验证该行为的现有测试，仅做定位。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-delete-impact","version":1,"title":"删除函数前检查影响范围","text":"如果移除{{符号或文件}}会影响什么？请检查直接调用、导出、配置引用、动态加载和测试依赖。将确定会受影响的地方与需要运行确认的地方分列，提出安全替换顺序和最小回归清单，暂不删除。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-history","version":1,"title":"从 Git 历史还原设计演变","text":"沿 Git 历史追踪{{文件或功能}}的关键变化，考虑移动和重命名。按时间选出改变行为的提交，附短哈希、改动前后差别和当时解决的问题。将提交说明明确记载的原因和根据改动推测的原因分开。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-scope","version":1,"title":"估算新增功能会涉及哪些文件","text":"评估在现有项目中加入{{拟新增功能}}的影响范围。按界面、状态、接口、数据和测试列出相关路径及理由，区分一定要改和可能要改。指出最容易漏掉的依赖，先交付范围清单。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-product","version":1,"title":"给产品经理讲清点击后的完整流程","text":"从用户执行「{{操作}}」开始，沿真实代码说明界面如何反馈、数据送到哪里、成功后得到什么、失败时如何恢复。先用产品语言描述流程，再附实现位置和需要确认的边界行为。","category":"代码阅读","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-plan","version":1,"title":"动手前规划跨文件重构","text":"以{{重构目标与兼容要求}}为准，梳理现有实现和调用方，找出必须维持的行为。把修改拆成可独立验证的小步，每步列文件、依赖、测试命令与回退办法。先出计划，保留现有文件不变。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-spec","version":1,"title":"通过访谈写出一份需求规格","text":"我要做{{功能设想}}。请先查看现有约束，再每轮问一个会改变实现或体验的问题，覆盖用户路径、数据边界、错误恢复和取舍。确认关键决策后生成 SPEC.md 草稿，包含验收例子、范围外事项和待定项。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-tickets","version":1,"title":"把会议决定拆成开发工单","text":"根据{{会议记录}}找出已同意的改动。每张工单只对应一个可验收结果，写标题、背景、范围、验收条件和依赖。与已有工单比对后合并重复项。默认给出草稿，确有创建授权和可用连接时再写入跟踪系统。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-edges","version":1,"title":"补齐设计稿没画出的异常状态","text":"逐步检查{{用户流程或设计说明}}，列出首次使用、数据为空、输入无效、等待超时、权限变更和重复操作等状态。为相关状态写出可见反馈、可用操作、恢复路径及一条验收例子，按影响排序。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-prototype","version":1,"title":"让静态设计稿可以点通","text":"根据{{设计稿及主要操作路径}}实现一个本地交互原型。按原稿还原信息层级和关键控件，用模拟数据打通主流程、返回和一个失败分支。列出尚未连接真实服务的按钮，附启动方法与走查步骤。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-visual-check","version":1,"title":"对照设计截图实现并复查页面","text":"以{{参考截图与目标视口}}为准，在{{页面路径}}实现界面。使用相同尺寸截图，比对布局、字号、颜色、间距与交互状态。修正差异后再截图，列出仍无法匹配的部分。没有截图能力时注明待人工核对的项目。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-pattern","version":1,"title":"参照项目里的现有功能做新功能","text":"先读{{参考功能或路径}}，总结项目在命名、状态流转、错误处理和测试上的做法。沿用这些约定实现{{新功能}}，复用已有组件，补上对应测试。交付时说明哪些地方必须和参考实现不同以及原因。","category":"需求与原型","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-docs","version":1,"title":"按现有风格补齐代码文档","text":"查看{{目录或模块}}中公开但缺少说明的函数。参考相邻代码的注释风格，为调用者写清参数、返回值、副作用和异常。用真实签名检查示例，仅补文档并运行已有文档检查。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-feature","version":1,"title":"实现一个边界明确的小功能","text":"在{{目标模块}}中增加{{功能与验收示例}}。先定位最小改动位置，沿用现有接口和错误处理习惯，覆盖正常路径及一个失败条件。运行相关测试，交付变更文件、使用方法和实际验证结果。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-tool","version":1,"title":"从零搭一个能用的内部小工具","text":"为{{使用者和高频任务}}做一个可本地运行的小工具。围绕{{输入及预期输出}}实现一次完整操作，支持空数据、错误恢复和重新开始。附样例及启动说明，使用样例演示结果，避免连接真实业务系统。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-issue","version":1,"title":"从工单描述到修复验收","text":"阅读{{工单编号或内容}}及关联讨论，写出能复现问题的条件，先建立失败样例。实施针对性修复，再运行相关测试，按工单的验收条件逐项汇报结果。无法访问工单时说明缺少的材料。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-copy","version":1,"title":"统一散落在不同页面的产品文案","text":"找出{{现有文案及相近说法}}在界面、翻译资源和测试中的出现位置。按上下文核对含义，把语义一致的用户可见文本改成{{目标文案}}。保留不相关的键名和历史记录。列出变更位置并检查窄屏显示。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-document","version":1,"title":"参照历史样稿起草新文档","text":"先阅读{{同类文档路径或样稿}}，提炼固定结构、语气、证据要求及常用术语。用{{这次事项的已知信息}}另写一份新稿，样稿中的人名、数字和结论不沿用。把缺失内容集中列为待补材料。","category":"功能实现","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-test","version":1,"title":"给现有模块补测试并实际运行","text":"为{{模块与目标行为}}补充正常、边界、异常三类测试。优先验证对外可观察的结果，运行测试并区分夹具错误、预期不清和实现缺陷。修复有依据的问题后重跑，报告命令、通过数和剩余失败。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-tdd","version":1,"title":"从失败测试开始实现需求","text":"针对{{需求与验收标准}}先写一组可重复运行的测试。确认测试因缺少预期行为而失败，再做最小实现直到通过，最后清理重复代码并重跑相关用例。分别记录首次失败与修复后的结果。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-coverage","version":1,"title":"根据覆盖率报告补最值得测的分支","text":"读取{{覆盖率报告路径}}，结合{{目标阈值与业务重点}}选出风险高且未覆盖的分支。为真实行为补测试，重新生成报告，对比覆盖率和仍未验证的路径。不要通过排除文件或削弱断言提高数字。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-migrate","version":1,"title":"分批迁移项目中的旧用法","text":"将{{旧接口及使用模式}}迁移至{{新写法与示例}}。先按调用方式列出位置，选一处试改并验证行为，再按模块分批推进。最后搜索遗漏，说明保留旧写法的理由和各批测试结果。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-port","version":1,"title":"把一个模块迁移到另一种语言","text":"将{{源模块及测试}}改写为{{目标语言及运行环境}}的实现。先列公共接口、输入输出和错误约定，重点核对数值精度、空值和字符编码。用同一批样例对照两端结果，注明无法等价保留的行为。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-speed","version":1,"title":"按量化指标做一次性能优化","text":"我要把{{性能指标和目标值}}优化到位。请先在{{基准场景和环境}}记录基线与波动，找出主要耗时，再改动一个关键因素。用同样条件复测，给出前后数据、功能回归情况和资源代价。无法测量时提供复测步骤。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-layout","version":1,"title":"修复特定尺寸下的界面错位","text":"复现{{页面、视口与错位现象}}。检查容器尺寸、布局约束和内容换行，找出引发溢出或遮挡的规则。用最小样式改动修复，在目标宽度及相邻断点复查，给出前后截图或可复现的检查记录。","category":"测试与优化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-review","version":1,"title":"提交前自查未提交的改动","text":"检查{{工作目录或指定差异}}中已暂存和未暂存的改动。对照预期行为找出可能的回归、遗漏的异常路径和缺少的测试。每条给文件行号、触发条件与影响，按严重程度排序。只给评审意见。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-pr","version":1,"title":"为合并请求写一份有依据的评审","text":"评审{{合并请求链接或补丁}}，先概括用户可观察到的变化，再按重要性列出需要处理的具体问题。每项指出相关代码、复现场景和建议补测的例子。把阻碍合并的问题与可选改进分开。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-infra","version":1,"title":"执行前读懂基础设施变更计划","text":"请只阅读{{已脱敏的 Terraform 计划输出}}。按新增、原地变更、替换、删除汇总资源。重点标出可能影响数据留存、停机时间和成本的变化，给出需负责人确认的问题与回退准备。不要执行部署。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-safety","version":1,"title":"用独立审查检查安全配置","text":"请让独立审查助手按{{本项目的安全基线和待审查变更}}做防御性复核。核对权限配置、日志脱敏和敏感信息存储是否符合既定要求。只报告违反基线的证据、修正建议和回归检查，遮盖所有敏感值。无法单独委派时说明并做第二遍自查。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-claims","version":1,"title":"发布前检查文案里的证据和署名","text":"逐段检查{{待发布稿件}}，对照{{来源与品牌规范}}标记缺乏依据的数字、容易误读的承诺、缺少署名的引用和用词不一致之处。列出原句、问题、修改建议及仍需谁核实，给一份优先处理清单。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-correct","version":1,"title":"发现方向错了，换一种实现","text":"当前做法违反了{{必须遵守的约束}}。请先指出冲突发生的位置，保留仍然可用的部分，提出另一种满足约束的方案并实施。增加一个能够暴露原问题的回归用例，验证对外行为。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-narrow","version":1,"title":"把过大的修改收回到任务范围","text":"这次只需要{{允许改动的范围与目标}}。请对照本轮改动逐项检查，保留目标所需部分，仅撤回能确认由你本轮产生的额外修改。与已有用户修改交织的部分先列出。最后展示剩余差异及验收结果。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-rule","version":1,"title":"把反复纠正的问题写成项目规范","text":"我反复遇到{{错误做法和正确示例}}。查看现有 CLAUDE.md 的结构，拟一条包含适用情境、正确做法和简短示例的规则。已有类似规则时合并到原位置，检查是否与其他要求冲突，并展示差异。","category":"审查与协作","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-merge","version":1,"title":"解决合并冲突并说明两边的取舍","text":"针对{{冲突文件与两边的业务意图}}，先比较共同基线和双方改动。逐处保留能共存的行为，无法确定的业务取舍单列。检查冲突标记并运行相关测试，最后说明每处保留了什么，暂不提交。","category":"版本与发布","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-commit","version":1,"title":"根据本次差异生成提交说明","text":"检查{{本次任务对应的文件范围}}，按改动目的拟定简洁的提交标题和正文，说明原因、行为变化与验证结果。只纳入本任务文件，排除敏感配置和无关改动。有明确提交授权后再创建本地提交，返回提交编号。","category":"版本与发布","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-open-pr","version":1,"title":"从需求工单准备合并请求","text":"根据{{工单链接或正文与目标分支}}核对需求与当前实现，补齐必要改动和测试。生成合并请求标题、关联工单、验证步骤和风险说明。仅在已获推送与发布授权时创建合并请求，否则保留本地草稿。","category":"版本与发布","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-release","version":1,"title":"从两个版本之间的提交写更新日志","text":"比较{{起始和结束版本}}之间的提交及合并记录。把相关改动合并成用户能理解的条目，按新功能、修复、兼容性变化分组，注明升级时需采取的动作。每条保留可追查的提交或工单编号。","category":"版本与发布","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-ci","version":1,"title":"为项目编写持续集成工作流","text":"依据{{项目技术栈和现有测试命令}}生成 GitHub Actions 工作流，按{{分支和触发条件}}安排安装、检查、测试及预发布步骤。设置必要权限，敏感值用密钥引用。测试失败时停止后续步骤，另附本地检查方法，不实际触发部署。","category":"版本与发布","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-failing-test","version":1,"title":"定位一个失败用例的真实原因","text":"单独复现{{失败测试与运行环境}}，记录期望值、实测值和最早出现差异的位置。再与整套测试对比，判断是否涉及运行顺序、时间或共享状态。根据依据修正原因，重跑单测与相关套件，保留有效断言。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-reported","version":1,"title":"从用户报错还原出错路径","text":"根据{{用户现象与已脱敏的错误记录}}梳理触发动作、受影响范围和最早的异常。沿日志及调用链定位，按证据强弱排列可能原因。给出下一项能区分原因的检查和面向用户的进展说明。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-build","version":1,"title":"从构建日志找到首个有效错误","text":"检查{{构建命令、环境和失败日志}}，从大量后续报错中定位第一个有解释力的错误。核对依赖版本、配置和输入文件，修复根因后用原命令验证。列明改动、运行结果和剩余警告。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-incident","version":1,"title":"把线上异常还原成事件时间线","text":"围绕{{异常时间窗、指标与已脱敏记录}}按同一时区对齐告警、错误增长、近期发布及恢复迹象。列出受影响功能、已证实事实、可能原因和排除依据。给出可逆的缓解建议与验证指标，仅做分析。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-console","version":1,"title":"对照控制台截图排查前端错误","text":"请查看{{控制台截图和复现动作}}，摘录可辨认的首个错误、文件位置及调用顺序。区分相关错误与无关警告。结合项目代码给出验证办法，截图中无法读清的信息直接列为待补。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-logs","version":1,"title":"把排查问题转换成只读日志查询","text":"根据{{排查问题、日志字段与时间范围}}写一条只读查询，注明时区、过滤条件和去重口径。有获准使用的数据源时运行并汇总趋势，遮盖个人信息。无连接时给出查询与预期结果结构，避免填入虚构数据。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-chart","version":1,"title":"把数据文件做成带图表的本地报告","text":"读取{{文件路径与分析问题}}，检查字段类型、缺失、重复和统计口径。围绕最重要的三项发现生成独立 HTML 报告，给图表标清单位和时间区间，附数据限制及复算方式。输出文件位置与预览方法。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-ads","version":1,"title":"用投放表现指导下一批广告标题","text":"分析{{广告表现表与目标指标}}，先排除样本太少的记录，再比较相近受众和渠道下的标题。针对低表现组提出三种可测试假设，按{{字数和用词限制}}写 20 个新标题。分组标出每组只想验证的一个差异。","category":"排错与分析","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-skill","version":1,"title":"把重复工作做成 Claude Code 技能","text":"把{{经常重复的工作流程}}整理成项目级 Claude Code 技能。说明触发场景、必需输入、执行步骤、停止条件和产物位置，按现有项目约定编写 SKILL.md。给一次正常调用和一次材料不齐的验证示例。","category":"工作流自动化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-hook","version":1,"title":"用钩子自动处理重复操作","text":"为{{触发事件、文件范围及目标动作}}编写 Claude Code 钩子。先检查项目已有配置和工具版本，仅对匹配的文件运行，处理带空格的路径、超时和失败提示。展示配置差异及一次触发与一次不触发的测试。","category":"工作流自动化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-mcp","version":1,"title":"用 MCP 连接一个工作工具","text":"目标是让 Claude Code 通过 MCP 使用{{工具及需要读取的信息}}。先检查已有连接和可信的服务配置，列出最小权限、配置位置与授权步骤。用一项只读请求验证连接，说明如何停用。凭据由安全存储提供，不写入代码或日志。","category":"工作流自动化","tags":["Claude","Claude Code","Anthropic","中文改编"]},{"id":"claude-code-task-memory","version":1,"title":"把会话里的长期经验留给下一次","text":"回顾{{本轮任务与已经确认的决定}}，区分长期约定、临时进度和仍待验证的假设。只把可复用且已证实的内容整理为 CLAUDE.md 建议补丁。删除重复规则和敏感值，另给一段下次继续工作时可用的交接摘要。","category":"工作流自动化","tags":["Claude","Claude Code","Anthropic","中文改编"]}]},io=createChannel(cfg);
 const memoryKey='susu5:news:'+cfg.channel+':';
 const get=(key,def)=>{try{return JSON.parse(localStorage.getItem(memoryKey+key))??def}catch{return def}};
 const store=(key,x)=>localStorage.setItem(memoryKey+key,JSON.stringify(x));
 const webOpts=()=>({app:true,community:true,...get('options',{})});
 let status={book:seed,options:{app:true,community:true},running:cfg.version},list=[],busy=false,initialized=false,again=false;
 const stamp=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 async function web(op){
  const opts=webOpts(),st=get('check',{});
  const result=async()=>({options:opts,book:await io.readCache(get('book',null),seed),...st,running:cfg.version});
  const flag=/^(community|app)-(on|off)$/.exec(op);
  if(flag){opts[flag[1]]=flag[2]==='on';store('options',opts);return result()}
  const force=op==='force';
  if(op==='status'||!force&&op!=='book'&&(!opts.app&&!opts.community||op==='auto'&&Date.now()-st.checked<21600000))return result();
  try{
   const proof=await io.readIndex(),entry=await io.index(proof),old=await result();
   if(force||op==='book'||opts.community){
    io.valid(entry.revision>=old.book.revision,'词库版本较旧，已保留本机内容。');
    if(entry.revision>old.book.revision)store('book',await io.updateBook(proof,old.book));
    st.bookChecked=Date.now();
   }
   if(op!=='book'&&(force||opts.app)){
    io.valid(entry.build>=Math.max(cfg.build,st.maxBuild||0),'工作台版本较旧，已保留当前版本。');
    st.maxBuild=entry.build;
    st.staged=entry.build>cfg.build?entry.version:'';
   }
   if(op!=='book')st.checked=Date.now();st.problem='';
  }catch(e){st.problem=e.name==='QuotaExceededError'?'浏览器空间不足，未能缓存新版词库。':io.reason(e)}
  store('check',st);return result();
 }
 async function native(op){
  const headers={'X-Studio':'1',...(historySetup?{'X-SUSU5-Revision':buddy.rev}:{})};
  const res=await fetch(new URL('updates/'+op,location.href),{method:op==='status'||op==='look'?'GET':'POST',headers,redirect:'error',credentials:'omit',cache:'no-store'});
  if(!res.ok)throw Error('本机更新服务暂不可用，请重新打开工作台。');
  return res.json();
 }
 const publicItems=new WeakSet();
 function publish(book){
  list=book.items.map((x,i)=>({...x,id:'community:'+x.id,communityId:x.id,communityVersion:x.version,
   kind:'prompt',project:localProject,publicItem:true,created:-i}));
  for(const x of list)publicItems.add(x);
 }
 publish(seed);
 const isPublic=t=>publicItems.has(t);
 const source=t=>list.find(s=>s.communityId===t.communityId);
 const same=(a,b)=>!a.url&&a.text.trim()===b.text.trim();
 function favorite(t){
  return phrases.find(p=>p.communityId===t.communityId&&p.communityVersion===t.version)
   ||phrases.find(p=>same(p,t))||phrases.find(p=>p.communityId===t.communityId);
 }
 let community=false;
 const filterState=new Map();
 const scope=()=>community?list:phrases;
 const saved=t=>isPublic(t)?!!favorite(t)&&favorite(t).favorite!==false:t.favorite!==false;
 function enter(next){
  if(community!==next){
   const values=['libSearch','libType','libTag','libFilter','libOrder'];
   filterState.set(community,{tab:libTab,category:libCat,page:libPage,fields:values.map(k=>$(k).value)});
   const target=filterState.get(next);
   clearAI('library');libAI=null;libSelect=null;
   community=next;libTab=target?.tab||'all';libCat=target?.category||'';libPage=target?.page||0;
   values.forEach((k,i)=>$(k).value=target?.fields[i]||(k==='libOrder'?'rank':''));
   if(target?.fields[2]){libNav();$('libTag').value=target.fields[2]}
  }
  const active=community?'communityOpen':'myLibrary';
  for(const id of ['myLibrary','communityOpen']){
   if(id===active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  $('libraryPage').dataset.section=community?'community':'mine';
  $('communityIntro').hidden=!community;
  $('manageBar').hidden=community;
  for(const id of ['manageCats','addPhrase','firstPhrase','libFilter','libType'])$(id).hidden=community;
  $('libraryTabs').querySelector('[data-tab=pin]').hidden=community;
  $('libraryTabs').querySelector('[data-tab=own]').textContent=community?'已收藏':'我的收藏';
  $('libSearch').placeholder=community?'搜索社区提示词、分类或标签':'搜索我的提示词、资料或链接';
  if(community)$('pageLead').textContent='可直接复制，也可以收藏到「我的」再编辑。';
  document.title='提示词库 · '+(community?'社区':'我的')+' · SUSU5';
 }
 function empty(n,filtered){
  const fresh=!n&&!filtered&&!community;
  $('discoverPhrases').hidden=!fresh;$('resetLib').hidden=fresh;
  if(n)return;
  const noFacets=!libCat&&!['libSearch','libTag','libType','libFilter'].some(k=>$(k).value);
  if(noFacets&&libTab!=='all'){
   const [title,text]=libTab==='recent'?['还没有使用记录',community?'复制社区提示词或用作资料后，就能在这里找到。':'复制、打开链接或用作资料后，就能在这里找到。']:
    libTab==='pin'?['还没有置顶内容','在「全部」中选择「置顶」，常用内容就会出现在这里。']:
    community?['还没有收藏社区提示词','在社区点击「收藏」，即可保存一份可编辑的个人副本。']:['还没有星标收藏','点亮个人条目上的星标，或从社区收藏一条提示词。'];
   $('noPhrases').querySelector('h2').textContent=title;
   $('noPhrases').querySelector('p').textContent=text;
  }
  if(fresh){
   $('noPhrases').querySelector('h2').textContent='还没有保存的内容';
   $('noPhrases').querySelector('p').textContent='新建一条收藏，或从社区收藏常用提示词。';
  }
 }
 function star(t){
  const yes=saved(t),name=yes?'取消收藏，保留在「全部」':'加入我的收藏';
  const b=btn(yes?'★':'☆',async()=>{
   b.disabled=true;
   const update={...t,favorite:!yes};
   if(await commit([['phrases',update]])){
    t.favorite=!yes;renderLibrary();toast(yes?'已取消收藏，仍可在「全部」中找到。':'已加入我的收藏');
   }else b.disabled=false;
  },'myStar');
  b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(yes));return b;
 }
 const when=t=>isPublic(t)?(catalog.communityRecent?.[t.communityId]||0):(t.lastUsedAt||0);
 function used(t){
  if(!db)return;
  const own=isPublic(t)?null:t,now=Date.now();
  if(own){
   own.lastUsedAt=now;commit([['phrases',own]]);
  }else if(isPublic(t)){
   catalog.communityRecent={...catalog.communityRecent,[t.communityId]:now};
   commit([['catalog',catalog]]);
  }
  if(libTab==='recent'&&!$('libraryPage').hidden)renderLibrary();
 }
 const saving=new Set();
 async function collect(t,pin=false){
  if(!db||saving.has(t.communityId))return;
  const old=favorite(t);
  if(old&&(!old.communityId||old.communityVersion===t.version||same(old,t))){
   if(old.favorite===false){
    if(await commit([['phrases',{...old,favorite:true}]])){
     old.favorite=true;if($('panel').open)closePanel();renderLibrary();toast('已恢复收藏，保留个人修改。');
    }
    return;
   }
   if(pin&&!old.pinned){old.pinned=true;await commit([['phrases',old]]);renderLibrary();toast('已置顶')}
   else inspectPhrase(old);
   return;
  }
  saving.add(t.communityId);
  try{
   const item={id:uid(),created:Date.now(),title:t.title,kind:'prompt',text:t.text,tags:t.tags.slice(),
    category:t.category,project:localProject,pinned:pin,communityId:t.communityId,communityVersion:t.version};
   await saveLibraryChanges([item]);phrases.unshift(item);
   if($('panel').open&&$('dialogTitle').textContent===t.title)closePanel();
   // Saving to Mine does not change the order or search scope in Community.
   if(community)renderLibrary();else changeLibrary(false);
   toast(old?'已另存新版，原收藏保持不变。':pin?'已收藏并置顶':'已加入我的收藏');
  }catch{toast('未能保存，请检查数据位置。')}
  finally{saving.delete(t.communityId)}
 }
 function saveButton(t){
  const old=favorite(t);
  const label=!old?'收藏':old.communityId&&old.communityVersion<t.version&&!same(old,t)?'另存新版':old.favorite===false?'收藏':'已收藏';
  const b=btn(label,()=>collect(t),'communitySave');b.title=label==='已收藏'?'查看个人收藏':'保存到我的收藏';return b;
 }
 function label(t,meta){
  if(isPublic(t))meta.prepend(make('span','V'+t.version,'fromHub'));
  else if(source(t)?.version>t.communityVersion)meta.prepend(btn('社区有新版',()=>inspectPhrase(source(t)),'fromHub'));
  if(libTab==='recent')meta.append(make('span',stamp(when(t))+' 使用','useDate'));
 }
 function updateView(){
  const enter=$('communityOpen');if(!enter)return;
  $('communitySummary').textContent=list.length+' 条 · '+(busy?'正在检查…':status.problem?(status.bookChecked?'上次同步 '+stamp(status.bookChecked):'随包词库 · 暂未联网同步'):status.bookChecked?'已同步 '+stamp(status.bookChecked):'本机词库');
  if($('communityCheck'))$('communityCheck').disabled=busy;
  const p=$('newsDetails');if(!p)return;
  p.replaceChildren();
  function part(title,description,key){
   const row=make('section',null,'diskSection'),line=make('label',null,'newsSwitch'),box=make('input');
   box.type='checkbox';box.checked=status.options[key];box.disabled=busy;box.id='auto-'+key;
   box.onchange=()=>run(key+(box.checked?'-on':'-off'));
   line.append(make('strong',title),box);row.append(line,make('p',description,'diskHint'));p.append(row);
  }
  part('自动同步词库社区',list.length+' 条公共提示词 · 第 '+status.book.revision+' 版。已收藏的个人副本不会被覆盖。','community');
  part(sessionMode?'自动更新工作台':'自动检查网页版本','当前版本 '+cfg.version+'。'+(sessionMode?'下载并校验后，下次打开时启用。':'网页由站点部署，重新打开可加载已部署的新版本。'),'app');
  if(status.staged)p.append(make('p',sessionMode?'已备好 '+status.staged+'，下次启动时生效。':'发现 '+status.staged+'，站点部署后重新打开即可使用。','updateState'));
  if(status.usingUpdate&&!status.rollback)p.append(make('p','下次启动将使用安装时的版本。','updateState'));
  const foot=make('section',null,'diskSection');
  foot.append(make('p',busy?'正在检查更新…':status.problem|| (status.checked?'上次成功检查 '+stamp(status.checked):'尚未检查更新'),status.problem?'diskMsg':'diskHint'));
  foot.append(make('p',(cfg.channel==='stable'?(cfg.base.startsWith('https://susu5.cn/')?'来源为 SUSU5 官网。':'来源为 GitHub 公开发布目录。'):'来源为本机验收目录，未连接 GitHub。')+'仅下载公开文件，不上传个人资料。','diskHint'));
  const check=btn('检查更新',()=>run('force'),'outlined blue');check.disabled=busy;check.id='newsCheck';foot.append(check);
  if(sessionMode&&status.rollback){
   const b=btn(status.usingUpdate?'恢复安装版':'取消待更新版本',()=>run('rollback'),'outlined');b.id='undoUpdate';b.disabled=busy;foot.append(b);
  }
  if(status.problem)foot.append(make('p','可继续使用现有内容，稍后再检查。','diskHint'));
  p.append(foot);
 }
 async function run(op){
  if(busy){if(op==='online'||op==='auto'&&!again)again=op;return}
  busy=true;updateView();
  const prior=status.book.revision;
  try{
   status=await (sessionMode?native(op):web(op));
   if(prior!==status.book.revision){
    publish(status.book);
    if(!$('libraryPage').hidden){libAI=null;renderLibrary()}
   }
   if(op==='force'||op==='book')toast(status.problem|| (prior!==status.book.revision?'已同步新版词库':op==='book'?'已是最新词库':status.staged?'已检查到新版本':'检查完成，已是最新版本'));
   if(op.endsWith('-on'))again='online';
   if(op==='rollback')toast('下次启动使用安装版，自动更新已关闭。');
  }catch(e){status.problem=io.reason(e);if(op!=='auto')toast(status.problem)}
  finally{busy=false;updateView();if(again){const pending=again;again=false;run(pending)}}
 }
 function start(){
  if(initialized)return;
  initialized=true;
  $('communityCheck').onclick=()=>run('book');
  if(sessionMode)studioSkin.connect(native);
  run('status').then(()=>run('auto'));
  window.addEventListener('online',()=>run('online'));
  setInterval(()=>{if(!document.hidden)run('auto')},21600000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(status.checked||0)>=21600000)run('auto')});
 }
 function settings(){
  const root=panel('设置');root.classList.remove('webSetup');
  vault.tabs(root,'news');
  const pane=make('div',null,'diskPane');pane.id='newsDetails';root.append(pane);updateView();
 }
 return {start,enter,empty,scope,catalogue:()=>list,isPublic,publicView:()=>community,saved,star,when,used,saveButton,collect,label,updateView,settings};
})();




// A matter is the user's container. A series remains the original generation
// chain. An entry's immutable parent id survives re-filing or removal.
let activeMatter='',recentView=false,openProjects=new Set(),reading='text';
const getMatter=id=>matters.find(m=>m.id===id);
const familyOf=m=>historyList.filter(e=>e.matter===m.id).sort((a,b)=>b.version-a.version);
const projectMatters=id=>matters.filter(m=>m.project===id);
const labelOf=e=>e.note||e.changes||'初始版本';
function uniqueName(project,value,extra=[]){
 const stem=[...value.replace(/\s+/g,' ').trim()].slice(0,50).join('')||'待整理';
 const taken=new Set([...matters,...extra].filter(m=>m.project===project).map(m=>searchKey(m.name)));
 let name=stem,n=1;
 while(taken.has(searchKey(name)))name=stem+' ('+(++n)+')';
 return name;
}
function makeMatter(project,name,created=Date.now()){
 const m={id:uid(),project,name,created,high:0,preferred:''};
 matters.unshift(m);return m;
}
function saveMatterRows(m,rows=[]){
 if(m.project!==temporary)commit([['matters',m],...rows.map(e=>['records',e])]);
}
function assignEntry(m,e){
 e.matter=m.id;e.data.project=m.project;e.data.saveMatter=m.id;
 e.prompt.version=e.version;m.high=Math.max(m.high,e.version);
}
// Legacy history rows stay intact on disk. Only write the new folder metadata.
// Reuse the oldest member's id for a stable key on simultaneous first launches.
function reconcileMatters(){
 const byId=new Map(matters.map(m=>[m.id,m])),chains=new Map(),used=new Map();
 const pending=new Map(),renumbered=[];
 const track=m=>{if(m.project!==temporary)pending.set(m.id,m)};
 const chainKey=(project,series)=>project+'/'+series;
 for(const m of matters)if(m.legacySeries)chains.set(chainKey(m.project,m.legacySeries),m);
 const sorted=historyList.slice().sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id));
 for(const e of sorted){
  const m=byId.get(e.matter);
  if(!m||m.project!==projectOf(e))continue;
  const key=chainKey(m.project,e.series);
  if(!chains.has(key))chains.set(key,m);
  if(m.high<e.version){m.high=e.version;track(m)}
 }
 for(const e of sorted){
  const project=projectOf(e),key=chainKey(project,e.series);
  let m=byId.get(e.matter);
  if(!m||m.project!==project)m=chains.get(key);
  if(!m){
   m=makeMatter(project,uniqueName(project,e.data.goal||e.data.background||e.prompt.mode||''),e.created);
   if(!byId.has(e.id))m.id=e.id;
   m.legacySeries=e.series;
   chains.set(key,m);byId.set(m.id,m);track(m);
  }
  const numbers=used.get(m.id)||new Set();
  if(numbers.has(e.version)){
   // Retain both records if two previously independent backups reuse a number.
   e.origin=[e.origin,'原编号 V'+e.version].filter(Boolean).join(' · ');
   e.version=m.high+1;
   if(project!==temporary)renumbered.push(['records',e]);
  }
  numbers.add(e.version);used.set(m.id,numbers);
  if(m.high<e.version)track(m);
  assignEntry(m,e);
 }
 const owners=new Map(historyList.map(e=>[e.id,e.matter]));
 for(const m of matters)if(m.preferred&&owners.get(m.preferred)!==m.id){m.preferred='';track(m)}
 commit([...pending.values()].map(m=>['matters',m]).concat(renumbered));
}
function initHistory(){
 const first=historyList[0];
 activeMatter=first?.matter||matters[0]?.id||'';
 const target=getMatter(activeMatter);
 selectedEntry=historyList.find(e=>e.id===target?.preferred)||first||null;
 if(target)openProjects.add(target.project);
 for(const p of projects.slice(0,2))openProjects.add(p.id);
 if(!projects.length)openProjects.add(localProject);
}
function syncSaveMatter(chosen=$('saveMatter').value){
 const select=$('saveMatter'),project=$('project').value||localProject;
 select.replaceChildren(new Option('自动新建事项',''));
 for(const m of projectMatters(project))select.add(new Option(m.name,m.id));
 select.value=getMatter(chosen)?.project===project?chosen:'';
 updateDestinationHint();
}
function updateDestinationHint(){
 const m=getMatter($('saveMatter').value);
 $('saveMatter').title=m?m.name+' · 下次保存为 V'+(m.high+1):'保存时按任务目标新建事项';
}
$('saveMatter').onchange=updateDestinationHint;
function registerEntry(d,prompt,parent,reason,manual=false){
 d=buddyFile(d,prompt,manual);
 const project=d.project||localProject,createdProject=d.wbNew;
 const id=uid(),created=Date.now();
 let m=getMatter(d.saveMatter??parent?.matter);
 if(!m||m.project!==project)m=makeMatter(project,uniqueName(project,d.wbTitle||d.goal||d.background),created);
 if(d.wbTitle||d.wbNew){d={...d};delete d.wbTitle;delete d.wbNew}
 const version=m.high+1;
 const entry={id,created,manual,...(!manual&&prompt.viaAI&&prompt.model===studioModelName()?{modelRoute:'session',sourceClient:document.documentElement.dataset.studioClient||'local'}:{}),series:parent?.series||id,version,parentId:parent?.id||'',from:parent?.version||0,
   origin:parent&&parent.matter!==m.id?getMatter(parent.matter)?.name||'其他事项':'',
   changes:reason||(parent?revisionSummary(parent.data,d):''),data:{...d},prompt:{...prompt},time:humanTime(created)};
 if(parent&&entry.changes.startsWith('调整了')&&d.goal&&d.goal!==parent.data.goal){
  entry.note=[...d.goal.replace(/\s+/g,' ').trim()].slice(0,80).join('');
 }
 prompt.version=version;
 assignEntry(m,entry);historyList.unshift(entry);
 if(m.project!==temporary){
   if(createdProject){commit([['projects',createdProject],['matters',m],['records',entry]]);refreshProjects()}
   else saveMatterRows(m,[entry]);
 }
 if(!$('generatorPage').hidden||manual){
   selectedEntry=entry;reading='text';activeMatter=m.id;openProjects.add(project);recentView=false;
   $('recordSearch').value='';$('historyFilter').value='';
 }
 return entry;
}
function manualData(project,name){
 return {project,kind:'auto',templateKey:'',role:'',background:'这是一条可复用的提示词。',goal:name,audience:'',criteria:'',basis:'',must:'',avoid:'',missing:'',output:'',limits:'',place:'Codex',format:'',spec:'',detail:'normal',lengthPreset:'3000',reference:'',files:[]};
}
function plainPrompt(d,text){
 return {text,mode:'通用任务',place:d.place,format:d.format||'自动格式',detail:levels[d.detail][0],refs:[],notice:'',fit:'',viaAI:false,imported:true,model:'',...promptLimits(d)};
}

function recordLabel(e){
 const m=getMatter(e.matter);
 return projectName(projectOf(e))+' / '+(m?.name||'待整理')+' · V'+e.version;
}
function basisName(e){
 const parent=e.parentId&&historyList.find(row=>row.id===e.parentId);
 if(parent)return (parent.matter===e.matter?'':(getMatter(parent.matter)?.name||'其他事项')+' ' )+'V'+parent.version;
 return e.from?((e.origin?e.origin+' ':'')+'V'+e.from+(e.parentId?'（已移除）':'')):'';
}
function chooseMatter(m,e=null,clear=true){
 if(clear){$('recordSearch').value='';$('historyFilter').value='';$('clientFilter').value=''}
 activeMatter=m.id;selectedEntry=e;openProjects.add(m.project);reading='text';recentView=false;
 renderHistory();
}
function hmRenderBody(){
 const e=selectedEntry,section=$('recordPrompt');
 $('hmText').setAttribute('aria-pressed',reading==='text');
 $('hmNeeds').setAttribute('aria-pressed',reading==='needs');
 if(!e)return;
 if(reading==='text')renderText(section,e.prompt.text||'这条记录的正文已清空，仍可恢复需求后重新生成。');
 else {
  section.replaceChildren();
  const d=e.data;
  for(const [k,v] of [['需求重述',d.restatement],['背景',d.background],['任务目标',d.goal],['使用对象',d.audience],['验收标准',d.criteria],...Object.entries(extraFields).map(([k,title])=>[title,d[k]]),['补充要求',d.limits],['角色',d.role],['任务类型',e.prompt.mode],['使用平台',d.place],['输出要求',[d.format||e.prompt.format,d.spec,e.prompt.label,e.prompt.detail].filter(Boolean).join(' · ')],['参考资料',d.reference],['版本来源',basisName(e)],['变更内容',e.changes],['归档说明',e.origin],['来源客户端',e.syncedBy?syncSources(e).map(v=>sourceLabels[v]||v).join('、'):''],['来源项目',e.syncMeta?.project],['来源会话',e.syncMeta?.session],['来源模型',e.syncMeta?.model],['归档时间',e.syncMeta?.saved]]){
   if(v)section.append(make('h3',k),make('div',v));
  }
  if(/^https:\/\/(?:www\.)?(?:doubao\.com|qianwen\.com|workbuddy\.cn|workbuddy\.ai|deepseek\.com)\/[a-zA-Z0-9_/#-]+$/.test(e.syncMeta?.url||'')){
   const open=make('a','返回原始会话');open.target='_blank';open.rel='noopener noreferrer';open.href=e.syncMeta.url;section.append(open);
  }
  section.scrollTop=0;
 }
}
function viewEntry(entry){
 selectedEntry=entry;
 const m=getMatter(entry.matter),prompt=entry.prompt,pinned=m.preferred===entry.id;
 $('hmPath').textContent=projectName(m.project)+'   /   '+m.name;
 $('hmPath').title=recordLabel(entry);
 $('hmTitle').replaceChildren(make('b','V'+entry.version),make('h2',labelOf(entry)));
 $('hmTitle').title=labelOf(entry);
 $('hmPin').setAttribute('aria-pressed',pinned);
 $('hmPin').querySelector('span').textContent=pinned?'已设常用':'设为常用';
 $('hmPin').title=pinned?'取消常用版本':'下次进入此事项时优先查看这一版';
 $('recordFiles').textContent='参考资料'+(entry.data.files.length?' ('+entry.data.files.length+')':'');
 const info=$('recordMeta'),source=basisName(entry);
 info.replaceChildren();
 for(const t of [source?'基于 '+source:(entry.version===1?'初始版本':'独立添加'),entry.manual?'手动编辑':entry.syncMeta?.manual?'手动确认':entry.syncedBy?(sourceLabels[entry.sourceClient||'codex']||'工作台')+' 自动同步':prompt.model||(prompt.imported?'手动导入':prompt.place),prompt.detail,lengthStatus(prompt.text,prompt),entry.time].filter(Boolean))info.append(make('span',t));
 if(prompt.supplement)info.append(briefDownload(prompt));
 $('copyRecord').disabled=$('saveRecord').disabled=!prompt.text.trim();
 $('hmCompare').disabled=familyOf(m).length<2;
 $('hmCompare').title=$('hmCompare').disabled?'至少需要两个版本':'对比此事项下任意两个版本';
 hmRenderBody();
 for(const b of $('historyList').children)b.setAttribute('aria-pressed',String(b.dataset.key===entry.id));
}
function hmRow(entry,latest){
 const m=getMatter(entry.matter),parent=basisName(entry);
 const row=btn('',()=>{
  activeMatter=m.id;reading='text';viewEntry(entry);
  if(matchMedia('(max-width:760px)').matches)scrollToItem('historyReader');
 },'hmVersion recordRow');
 row.dataset.key=entry.id;
 const top=make('span',null,'hmRowTop');
 top.append(make('b','V'+entry.version));
 if(entry===latest)top.append(make('span','最新','hmNewTag'));
 if(m.preferred===entry.id){
  const fav=make('span',null,'hmFavTag');fav.innerHTML=icon('Star')+'常用';top.append(fav);
 }
 row.append(top,make('strong',recentView?m.name:labelOf(entry)),make('small',entry.time+(recentView?' · '+projectName(m.project):parent?' · 基于 '+parent:'')));
 row.title=recordLabel(entry)+' · '+labelOf(entry);
 return row;
}
function renderHistory(){
 const q=searchKey(val('recordSearch')),scope=$('historyFilter').value,client=$('clientFilter').value;
 const all=[...projects.map(p=>p.id),localProject,...(projectMatters(temporary).length?[temporary]:[])].filter(id=>!scope||id===scope);
 const matches=historyList.filter(e=>(!client||syncSources(e).includes(client))&&(!scope||projectOf(e)===scope)&&(!q||[recordLabel(e),labelOf(e),e.changes,e.prompt.place,e.prompt.mode,e.prompt.text,e.prompt.detail,e.prompt.format,e.prompt.label,e.prompt.model,e.data.goal,e.data.background,e.data.avoid,e.data.must,e.data.output,e.data.audience,e.data.reference,...e.data.files.map(f=>f.name)].some(s=>searchKey(s||'').includes(q))));
 const groups=new Map();
 for(const e of matches){
  if(!groups.has(e.matter))groups.set(e.matter,[]);
  groups.get(e.matter).push(e);
 }
 const visible=matters.filter(m=>all.includes(m.project)&&(!client||groups.has(m.id))&&(!q||groups.has(m.id)||searchKey(projectName(m.project)+m.name).includes(q))).sort((a,b)=>(groups.get(b.id)?.[0]?.created||b.created)-(groups.get(a.id)?.[0]?.created||a.created));
 if(!visible.some(m=>m.id===activeMatter))activeMatter=visible[0]?.id||'';
 const m=getMatter(activeMatter),folder=$('hmFolders');
 $('hmSummary').textContent=visible.length+' 个事项 · '+matches.length+' 个版本';
 folder.replaceChildren();
 const recent=btn('',()=>{recentView=true;selectedEntry=null;reading='text';renderHistory()},'hmRecent');
 recent.innerHTML=icon('Clock3')+'最近更新';recent.setAttribute('aria-pressed',recentView);
 folder.append(recent);
 for(const id of all){
  const children=visible.filter(m=>m.project===id);
  if((q||client)&&!children.length)continue;
  const open=openProjects.has(id);
  const group=make('div',null,'hmFolder');
  const toggle=btn('',()=>{
   if(open)openProjects.delete(id);else openProjects.add(id);
   renderHistory();
  },'hmToggle');
  toggle.innerHTML=(open?icon('ChevronDown'):icon('ChevronRight'))+(open?icon('FolderOpen'):icon('Folder'));
  toggle.setAttribute('aria-expanded',open);
  toggle.title=projectName(id);
  toggle.append(make('span',projectName(id)),make('small',children.length));
  group.append(toggle);
  if(open){
   for(const item of children){
    const b=btn('',()=>{chooseMatter(item,null,false);if(matchMedia('(max-width:760px)').matches)scrollToItem('hmVersions')},'hmTopic');
    b.title=item.name;b.setAttribute('aria-pressed',!recentView&&activeMatter===item.id);
    b.append(make('span',item.name),make('small',groups.get(item.id)?.length||0));group.append(b);
   }
   if(!children.length)group.append(btn('＋ 新建事项',()=>matterEditor(null,id),'hmTopic'));
  }
  folder.append(group);
 }
 $('hmCollapse').setAttribute('aria-label',openProjects.size?'折叠全部':'展开全部');
 $('hmCollapse').title=$('hmCollapse').getAttribute('aria-label');
 $('hmCollapse').innerHTML=openProjects.size?icon('ChevronsDownUp'):icon('ChevronsUpDown');
 const list=$('historyList'),rows=recentView?matches:[...(groups.get(activeMatter)||[])].sort((a,b)=>b.version-a.version);
 $('hmHeading').textContent=recentView?'最近更新':'版本记录';
 $('recordCount').textContent=rows.length+' 版';
 list.replaceChildren();
 $('noRecords').hidden=!!rows.length;$('historyReader').hidden=!rows.length;
 $('hmActions').hidden=!rows.length;
 if(!rows.length){
  selectedEntry=null;$('recordPrompt').replaceChildren();$('recordMeta').replaceChildren();
  const empty=m&&!recentView,initial=!empty&&!q&&!scope&&!historyList.length;
  $('hmEmptyTitle').textContent=empty?m.name:initial?'第一段创作记录，等你写下。':'没有匹配的记录';
  $('hmEmptyInfo').textContent=empty?'还没有提示词。先添加一个版本，或在生成器里选择这个事项。':'可以换个关键词，或清除筛选再试。';
  $('hmFirst').hidden=$('hmEmptyEdit').hidden=!empty;
  $('hmFirst').textContent=m?.high?'添加新版':'添加首版';
  if(initial)$('hmEmptyInfo').textContent='保存第一条提示词后，就能在这里查看、比较和恢复不同版本。';
  $('hmStart').hidden=!initial&&!empty;
  $('hmStart').onclick=()=>{openGenerator();if(empty){$('project').value=m.project;syncSaveMatter(m.id);syncProjectLead();toast('保存到「'+m.name+'」')}};
  $('showRecords').hidden=!!empty||initial;
  return;
 }
 const latest=new Map();
 for(const item of historyList)if((latest.get(item.matter)?.version||0)<item.version)latest.set(item.matter,item);
 for(const e of rows)list.append(hmRow(e,latest.get(e.matter)));
 const current=rows.includes(selectedEntry)?selectedEntry:(!recentView&&rows.find(e=>e.id===m?.preferred))||rows[0];
 activeMatter=current.matter;viewEntry(current);
 const selected=list.querySelector('[aria-pressed=true]');
 if(list.scrollWidth>list.clientWidth){
  if(selected.offsetLeft<list.scrollLeft||selected.offsetLeft+selected.offsetWidth>list.scrollLeft+list.clientWidth)list.scrollLeft=Math.max(0,selected.offsetLeft-10);
 }
 if(selected.offsetTop<list.scrollTop||selected.offsetTop+selected.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=Math.max(0,selected.offsetTop-8);
}
function filterHistory(){
 openProjects=new Set([...projects.map(p=>p.id),localProject,temporary]);
 reading='text';selectedEntry=null;renderHistory();
}
$('recordSearch').oninput=filterHistory;$('historyFilter').onchange=filterHistory;$('clientFilter').onchange=()=>{recentView=true;filterHistory()};
$('showRecords').onclick=()=>{$('recordSearch').value='';$('historyFilter').value='';$('clientFilter').value='';recentView=false;filterHistory()};
$('hmCollapse').onclick=()=>{if(openProjects.size){openProjects.clear();renderHistory()}else filterHistory()};
$('hmText').onclick=()=>{reading='text';hmRenderBody()};
$('hmNeeds').onclick=()=>{reading='needs';hmRenderBody()};
function setMenu(open){
 $('hmMore').setAttribute('aria-expanded',open);$('hmMenu').hidden=!open;
}
$('hmMore').onclick=()=>setMenu($('hmMenu').hidden);
if(!document.documentElement.dataset.susu5Link)document.addEventListener('click',e=>{if(!e.target.closest('#hmMore'))setMenu(false)});
if(!document.documentElement.dataset.susu5Link)document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hmMenu').hidden){setMenu(false);$('hmMore').focus()}});
$('hmPin').onclick=()=>{
 const m=getMatter(selectedEntry.matter);
 m.preferred=m.preferred===selectedEntry.id?'':selectedEntry.id;
 saveMatterRows(m);renderHistory();
 toast(m.preferred?'已设为常用，再次选择该事项时优先打开 V'+selectedEntry.version:'已取消常用版本');
};
function hmSelect(body,title,id){
 const select=make('select'),label=make('label',title,'sourceField');
 select.id=label.htmlFor=id;body.append(label,select);return select;
}
function matterEditor(m,project,inGenerator=false){
 const body=panel(m?'编辑事项':'新建事项');
 const picker=hmSelect(body,'所属项目','hmChooseProject');
 projectOptions(picker,project,false,project===temporary);
 
 const field=sourceField(body,'事项名称','matter',m?.name,'例如，试听课外呼邀约');field.maxLength=50;
 const size=m?familyOf(m).length:0;
 const desc=make('p',m?'更改所属项目时，全部 '+size+' 个版本和常用标记会一起移动。':'以后保存到同一事项时，会自动新增版本。','infoLine');
 const error=make('div','','error');body.append(desc,error);
 const help=desc.textContent;
 picker.onchange=()=>{desc.textContent=picker.value===temporary?'仅在本页保留。要长期保存，请选择未分类或具体项目。':project===temporary&&size?'确认后，全部 '+size+' 个版本和已有附件会保存到本机。':help};
 picker.onchange();
 function save(){
  const name=field.value.trim(),target=picker.value;
  if(!name||projectMatters(target).some(x=>x!==m&&searchKey(x.name)===searchKey(name))){
   error.textContent=name?'这个项目中已有同名事项，请换一个名称。':'请填写事项名称。';field.focus();return;
  }
  const item=m||makeMatter(target,name);
  item.name=name;item.project=target;
  const entries=familyOf(item);
  for(const e of entries)e.data.project=target;
  saveMatterRows(item,project!==target?entries:[]);
  if(inGenerator||$('saveMatter').value===item.id){$('project').value=target;syncSaveMatter(item.id);syncProjectLead()}
  else syncSaveMatter();
  closePanel();if(!inGenerator)chooseMatter(item,m&&selectedEntry?.matter===item.id?selectedEntry:null);
  toast(m?'已保存事项及全部版本':'已创建「'+name+'」');
 }
 modalActions(body,m?'保存修改':'创建事项',save);
 if(m&&!size)body.lastElementChild.prepend(btn('删除空事项',()=>confirmChange('删除空事项「'+m.name+'」？',()=>{
  matters.splice(matters.indexOf(m),1);if(m.project!==temporary)commit([['matters',m.id]]);refreshProjects();
 }),'hmDanger'));
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()};field.focus();
}
$('hmProject').onclick=()=>projectEditor(null,p=>{openProjects.add(p.id);$('historyFilter').value='';$('clientFilter').value='';$('recordSearch').value='';renderHistory();matterEditor(null,p.id)});
$('hmNew').onclick=()=>matterEditor(null,$('historyFilter').value||getMatter(activeMatter)?.project||projects[0]?.id||localProject);
$('addSaveMatter').onclick=()=>matterEditor(null,$('project').value,true);
$('hmEdit').onclick=$('hmEmptyEdit').onclick=()=>{const m=getMatter(activeMatter);matterEditor(m,m.project)};
$('hmNote').onclick=()=>{
 const entry=selectedEntry,body=panel('编辑 V'+entry.version+' 的说明');
 const input=sourceField(body,'改动说明','note',labelOf(entry),'这版改了什么？');input.maxLength=100;
 modalActions(body,'保存说明',()=>{
  if(!input.value.trim()){input.focus();return}
  entry.note=input.value.trim();persistRecord(entry);closePanel();chooseMatter(getMatter(entry.matter),entry);
 });input.focus();
};
function writeVersion(m,parent,restore=false){
 const body=panel(restore?'恢复为新版':parent?'编辑为新版':'添加提示词');
 const base=m.high+1;
 body.append(make('p',projectName(m.project)+' / '+m.name+' · '+(parent?'基于 V'+parent.version+'，':'')+'保存为 V'+base+'，保留原有版本和常用标记。','infoLine'));
 const note=sourceField(body,'版本说明','versionNote',restore?'恢复 V'+parent.version+' 的内容':'','例如，缩短开场白并补充结束条件');
 note.maxLength=100;
 const text=sourceField(body,'提示词正文','versionText',parent?.prompt.text,'粘贴或撰写一条提示词',10);
 text.readOnly=restore;
 const error=make('div','','error');body.append(error);
 modalActions(body,'保存为 V'+base,()=>{
  if(!text.value.trim()){error.textContent='请填写提示词正文。';text.focus();return}
  if(!restore&&parent&&text.value===parent.prompt.text){error.textContent='正文没有改动。如需保留相同内容，请选择「恢复为新版」。';return}
  const data=parent?{...parent.data,files:parent.data.files.map(f=>({...f}))}:manualData(m.project,m.name);
  data.saveMatter=m.id;
  const prompt=parent?{...parent.prompt,text:text.value}:plainPrompt(data,text.value);
  if(!restore)Object.assign(prompt,{viaAI:false,model:'',imported:true,audit:null,simulation:''});
  const e=registerEntry(data,prompt,parent,note.value.trim()||(restore?'恢复 V'+parent.version:parent?'手动编辑':'初始版本'),restore?!!parent.manual:true);
  syncSaveMatter();closePanel();chooseMatter(m,e);toast('已新增 V'+base+'，原版本已保留');
 });
 if(!restore)text.focus();
}
$('hmFirst').onclick=()=>writeVersion(getMatter(activeMatter),null);
$('hmBranch').onclick=()=>writeVersion(getMatter(activeMatter),selectedEntry);
$('hmRestore').onclick=()=>writeVersion(getMatter(activeMatter),selectedEntry,true);
$('removeRecord').onclick=()=>{
 const e=selectedEntry,m=getMatter(e.matter);
 confirmChange('删除「'+recordLabel(e)+'」？其他版本将保留，版本号不会重排。'+(m.preferred===e.id?'此版的常用标记也会取消。':''),()=>{
  if(m.preferred===e.id)m.preferred='';
  historyList.splice(historyList.indexOf(e),1);
  if(m.project!==temporary)commit([['records',e.id],['matters',m]]);
  if(currentEntry===e){currentEntry=null;restored=false;revisionBanner(null)}
  selectedEntry=null;renderHistory();toast('已删除 V'+e.version);
 });
};
$('moveRecord').onclick=()=>{
 const e=selectedEntry,source=getMatter(e.matter),body=panel('移动此版本');
 const project=hmSelect(body,'目标项目','hmMoveProject');projectOptions(project,source.project);
 const destination=hmSelect(body,'目标事项','hmMoveTo');
 const name=sourceField(body,'新事项名称','moveNew',source.name,'请填写名称');name.maxLength=50;
 const info=make('p','','infoLine'),error=make('div','','error');body.append(info,error);
 function describe(){
  const target=getMatter(destination.value);
  name.hidden=name.previousElementSibling.hidden=!!target;
  info.textContent='仅移动「'+source.name+'」的 V'+e.version+'，移入后编号为 V'+((target?.high||0)+1)+'。保留原始来源，常用标记不随版本移动。'+(source.project===temporary?'此版本将保存至本机。':'');
 }
 function choices(){
  destination.replaceChildren();
  for(const m of projectMatters(project.value))if(m!==source)destination.add(new Option(m.name,m.id));
  destination.add(new Option('＋ 新建事项',''));describe();
 }
 project.onchange=choices;destination.onchange=describe;choices();
 modalActions(body,'确认移动',()=>{
  let m=getMatter(destination.value);
  if(!m){
   if(!name.value.trim()||projectMatters(project.value).some(x=>searchKey(x.name)===searchKey(name.value))){
    error.textContent='请填写本项目内未使用的名称。';return;
   }
   m=makeMatter(project.value,name.value.trim());
  }
  const trace=recordLabel(e);
  if(source.preferred===e.id)source.preferred='';
  e.origin='移自 '+trace+(e.origin?' · '+e.origin:'');e.version=m.high+1;
  assignEntry(m,e);
  const changes=[['records',e],['matters',m]];
  if(source.project!==temporary)changes.push(['matters',source]);
  commit(changes);
  if(currentEntry===e){$('project').value=m.project;syncSaveMatter(m.id);revisionBanner(e)}
  else syncSaveMatter();
  closePanel();chooseMatter(m,e);toast('已移至「'+m.name+'」 · V'+e.version);
 });
};
// Align unchanged paragraphs, then mark only the changed parts of a line.
// Fall back to a linear scan on large prompts to cap memory usage.
function hmPairs(left,right){
 const a=left.split(/\r?\n/),b=right.split(/\r?\n/),pairs=[];
 if((a.length+1)*(b.length+1)>450000){
  for(let i=0;i<Math.max(a.length,b.length);i++)pairs.push([a[i],b[i]]);
  return pairs;
 }
 const grid=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
  grid[i][j]=a[i]===b[j]?grid[i+1][j+1]+1:Math.max(grid[i+1][j],grid[i][j+1]);
 let i=0,j=0;
 while(i<a.length||j<b.length){
  if(i<a.length&&a[i]===b[j]){pairs.push([a[i++],b[j++]]);continue}
  const x=[],y=[];
  while((i<a.length||j<b.length)&&a[i]!==b[j]){
   if(j===b.length||(i<a.length&&grid[i+1][j]>=grid[i][j+1]))x.push(a[i++]);
   else y.push(b[j++]);
  }
  for(let k=0;k<Math.max(x.length,y.length);k++)pairs.push([x[k],y[k]]);
 }
 return pairs;
}
function hmDiffCell(a,b){
 const el=make('div',null,'hmCell');
 if(a===undefined){el.classList.add('hmGap');return el}
 if(a===b){el.textContent=a;return el}
 const x=[...a],y=[...(b||'')];let start=0,end=0;
 while(start<x.length&&x[start]===y[start])start++;
 while(end<Math.min(x.length,y.length)-start&&x[x.length-end-1]===y[y.length-end-1])end++;
 el.classList.add('hmChanged');
 el.append(x.slice(0,start).join(''),make('mark',x.slice(start,x.length-end).join('')),x.slice(x.length-end).join(''));
 return el;
}
$('hmCompare').onclick=()=>{
 const current=selectedEntry,m=getMatter(current.matter),versions=familyOf(m);
 const other=versions.find(e=>e.id===current.parentId)||versions.find(e=>e.version<current.version)||versions.find(e=>e!==current);
 if(!other)return;
 const box=panel('对比版本'),toolbar=make('div',null,'hmDiffBar'),result=make('div',null,'hmDiffRows');
 const summary=make('span'),only=btn('只看改动',()=>{compact=!compact;paint()});
 let compact=false,mode='text';
 const picker=make('select');picker.setAttribute('aria-label','对比内容');picker.add(new Option('提示词正文','text'));picker.add(new Option('需求与资料','data'));
 picker.onchange=()=>{mode=picker.value;paint()};
 const legend=make('div',null,'hmLegend');
 legend.append(make('b',m.name),summary,picker,only);
 const selects=[other,current].map((entry,i)=>{
  const el=make('select');el.setAttribute('aria-label',i?'对照版本':'基准版本');
  for(const v of versions)el.add(new Option('V'+v.version+'   '+labelOf(v)+(m.preferred===v.id?'  ·  常用':''),v.id));
  el.value=entry.id;el.onchange=paint;toolbar.append(el);return el;
 });
 const actions=make('div',null,'dialogBar');
 const see=btn('查看右侧版本',()=>{closePanel();chooseMatter(m,versions.find(e=>e.id===selects[1].value))},'outlined blue');
 actions.append(btn('关闭对比',closePanel,'outlined'),see);
 box.append(legend,toolbar,result,actions);
 function paint(){
  const [l,r]=selects.map(s=>versions.find(e=>e.id===s.value));
  const snapshot=e=>mode==='text'?e.prompt.text:[restate(e.data),e.data.role,e.prompt.mode,e.prompt.label,e.prompt.detail,e.data.reference,...e.data.files.map(f=>[f.name,f.title,f.use,f.range,f.text,f.summary,f.url].filter(Boolean).join('\n'))].filter(Boolean).join('\n');
  const pairs=hmPairs(snapshot(l),snapshot(r)),diff=pairs.filter(([x,y])=>x!==y).length;
  only.setAttribute('aria-pressed',compact);only.disabled=!diff;only.textContent=compact?'查看全文':'只看改动';
  summary.textContent=diff?diff+' 行有改动':'内容相同';
  see.textContent='查看 V'+r.version;
  result.replaceChildren();result.scrollTop=0;
  for(const [x,y] of pairs){
   if(compact&&diff&&x===y)continue;
   result.append(hmDiffCell(x,y),hmDiffCell(y,x));
  }
 }
 paint();
};

// The library stores and copies the original text verbatim.
const builtins=[{"title":"需求重述","category":"需求梳理","tone":"blue","builtin":true},{"title":"从历史对话中接着做","category":"对话复盘","tone":"teal","builtin":true},{"title":"检查附件是否齐全","category":"资料检查","tone":"amber","builtin":true},{"title":"优化上一版","category":"版本优化","tone":"violet","builtin":true},{"title":"写一条跟进微信","category":"销售沟通","tone":"blue","builtin":true},{"title":"提取我的待办","category":"日常办公","tone":"teal","builtin":true}];

const libraryTypes={prompt:'提示词',note:'资料摘录',link:'常用链接'};
const libKind=t=>t.kind||'prompt';
const libCategory=t=>t.category||'未分类';
const libTags=t=>t.tags||[];
const libProject=t=>t.builtin?'':t.project===localProject?'无项目':projectName(t.project);
const libText=t=>t.url?[t.url,t.text].filter(Boolean).join('\n'):t.text;
const libAll=()=>hub.scope();
const libUnique=list=>[...new Set(list)].sort((a,b)=>a.localeCompare(b,'zh-CN'));
let libTab='all',libCat='',libAI=null,libPage=0,libSelect=null;
const libPageSize=24;
function libScope(ignoreCategory=false){
 const project=$('libFilter').value,kind=$('libType').value,tag=$('libTag').value;
 return libAll().filter(t=>
  (libTab==='all'||libTab==='own'&&hub.saved(t)||libTab==='pin'&&t.pinned||libTab==='recent'&&hub.when(t)>0)&&
  (!project||t.project===project)&&(!kind||libKind(t)===kind)&&(!tag||libTags(t).includes(tag))&&
  (ignoreCategory||!libCat||libCategory(t)===libCat));
}
function changeLibrary(resetSelection=true){
 clearAI('library');
 libAI=null;libPage=0;
 if(resetSelection)libSelect=null;
 renderLibrary();
}
function resetLibrary(){
 libTab='all';libCat='';
 for(const id of ['libType','libTag','libFilter','libSearch'])$(id).value='';
 $('libOrder').value='rank';changeLibrary();
}
function chooseLibCategory(name){
 libCat=name;$('libTag').value='';changeLibrary();
}
function selectLibFacet(id,value){
 $(id).value=value;changeLibrary();
}
function libNav(){
 const cats=hub.publicView()?[]:catalogNames(),tags=hub.publicView()?[]:catalogTags();
 for(const item of libAll())if(hub.isPublic(item)){
  if(!cats.includes(item.category))cats.push(item.category);
  for(const t of item.tags)if(!tags.includes(t))tags.push(t);
 }
 hub.updateView();
 if(libAll().some(t=>!t.category))cats.push('未分类');
 const el=$('libTag'),tag=el.value;
 el.replaceChildren(new Option('全部标签',''),...tags.map(t=>new Option('#'+t,t)));
 if(tags.includes(tag))el.value=tag;
 if(!cats.includes(libCat))libCat='';
 if($('libFilter').options[1])$('libFilter').options[1].text='无项目';
 for(const b of $('libraryTabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===libTab));
 const items=libScope(true),counts=new Map();
 for(const t of items)counts.set(libCategory(t),(counts.get(libCategory(t))||0)+1);
 const mobile=$('libCatMobile');mobile.replaceChildren();
 const order=cats;
 const group=libCat?{tags:libUnique([...(hub.publicView()?[]:groupFor(libCat==='未分类'?'':libCat)?.tags||[]),...libAll().filter(t=>t.category===libCat&&hub.isPublic(t)).flatMap(libTags)])}:null;
 const strip=$('categoryTags');
 strip.hidden=!group?.tags.length;
 strip.replaceChildren(...(group?.tags||[]).map(t=>{
   const b=btn('#'+t,()=>selectLibFacet('libTag',el.value===t?'':t));
   b.setAttribute('aria-pressed',String(tag===t));return b;
 }));
 const buttons=['',...order].map(name=>{
   const n=name?counts.get(name)||0:items.length;
   const b=btn('',()=>chooseLibCategory(name)),label=name||'全部分类';
   b.innerHTML=name?icon('Folder'):icon('LayoutGrid');
   b.append(make('span',label),make('small',String(n)));
   b.setAttribute('aria-pressed',String(name===libCat));b.title=label;
   mobile.add(new Option(label+' ('+n+')',name));
   return b;
 });
 mobile.value=libCat;$('libCats').replaceChildren(...buttons);
}
// Template source and per-page answers are deliberately kept in separate objects.
const fillLibrary=(()=>{
 const views=new Map(),focusIds=new Map(),drafts=new Map();
 const scope=()=>hub.publicView()?'community':'mine';
 const key=t=>JSON.stringify([hub.isPublic(t)?'community':'mine',t.id,t.communityVersion||0]);
 const controls=$('libraryViews'),grid=$('libGrid');
 const firstView=new URLSearchParams(location.search).get('view');
 let first=true,watch=null,active=null;
 const desk=()=>document.documentElement.dataset.skin==='deck';
 let deskView='',popView='';
 const inspiration=()=>document.documentElement.dataset.skin==='pop';
 function changeSkin(){
  flipped='';fanReset();
  if(!$('libraryPage').hidden)renderLibrary();
 }
 function mode(){
  if(inspiration()&&!libSelect){
   if(!popView)popView=first&&['cards','split','deck'].includes(firstView)?firstView:'deck';
   first=false;return popView;
  }
  if(desk()&&!libSelect){
   if(!deskView)deskView=first&&['cards','split','deck'].includes(firstView)?firstView:'deck';
   first=false;return deskView;
  }
  const id=scope();
  if(!views.has(id)){
   let pref;
   try{pref=localStorage.getItem('susu5:library:view:'+id)}catch{}
   const v=first&&firstView||pref;views.set(id,['split','deck'].includes(v)?v:'cards');
   first=false;
  }
  return libSelect?'cards':views.get(id);
 }
 function select(t){focusIds.set(scope(),t.id)}
 function clear(){
  fanReset();watch?.disconnect();active=null;flipped='';drawPending=false;drafts.clear();focusIds.clear();grid.replaceChildren();
 }
 function switchTo(value,t){
  flipped='';fanReset();
  if(desk())deskView=value;
  else if(inspiration())popView=value;
  else {
  views.set(scope(),value);
  try{localStorage.setItem('susu5:library:view:'+scope(),value)}catch{}
  }
  if(t)select(t);
  renderLibrary();
  if(value==='split'&&active){
   grid.scrollIntoView({block:'nearest'});
   if(t)active.jump();
  }else if(value==='cards'){
   const current=Array.from(grid.children).find(c=>c.dataset.item===focusIds.get(scope()));
   current?.scrollIntoView({block:'nearest'});
  }
 }
 for(const b of controls.children)b.onclick=()=>switchTo(b.dataset.view);
 // Only these reviewed legacy markers on the specified community version are fields.
 // Other brackets in imported prompts and excerpts are plain text.
 const legacy=new Map(Object.entries({
  decisions:['[粘贴记录]'],feedback:['[粘贴原文]'],funnel:['[粘贴表格]'],followup:['[粘贴已脱敏的记录]'],
  weekly:['[粘贴内容]'],edit:['[粘贴原文]'],plan:['[填写内容]'],audit:['[粘贴要求]','[粘贴答复]'],
  'aihot-explain-twice':['【填写概念或问题】'],
  'aihot-reverse-engineer':['【粘贴产品页面、网页、方案、流程说明、数据看板或其他成品】','【填写你希望从中学会什么】'],
  'aihot-deep-research':['【填写产品、公司、人物、技术、行业或事件】'],
  'aihot-socratic-questions':['【尽量具体地描述发生了什么、你怎么理解，以及你卡在哪里】'],
  'aihot-steelman':['【写清问题、两个选项、目标和现实约束】'],
  'aihot-first-principles':['【填写你的问题】'],
  'aihot-expert-panel':['【填写问题、已知事实、目标和现实约束】'],
  'aihot-borrow-solutions':['【说明背景、当前做法、现实约束和具体卡点】'],
  'aihot-smallest-experiment':['【填写你的选择或想法】','【7天或你能接受的周期】'],
  'aihot-debate':['【观点】'],'aihot-premortem':['【我的项目/想法】']
 }));
 const pairs=new Map([
  ['aihot-slowest-prs',['最近XX天','天数']],
  ['aihot-same-mistake-once',['最近XX时间','时间范围']],
  ['aihot-100x',['系统的XX能力','具体能力']]
 ]);
 function fields(t,text=t.text){
  const slots=[];
  if(libKind(t)!=='prompt'||t.url||!text)return slots;
  const add=(at,raw,name)=>{if(at>=0&&name)slots.push({at,end:at+raw.length,name})};
  for(const m of text.matchAll(/(?<!\{)\{\{([^{}\r\n]{1,64})\}\}(?!\})/gu))add(m.index,m[0],m[1].trim());
  if(t.communityVersion===1){
   const approved=(at,token,name)=>{
    if(at>=0&&!slots.some(s=>s.at<=at&&at<s.end))add(at,token,name);
   };
   for(const token of legacy.get(t.communityId)||[])approved(text.indexOf(token),token,token.slice(1,-1));
   const pair=pairs.get(t.communityId);
   if(pair&&text.includes(pair[0]))approved(text.indexOf(pair[0])+pair[0].indexOf('XX'),'XX',pair[1]);
  }
  return slots.sort((a,b)=>a.at-b.at);
 }
 function parts(s,slots,plain,field){
  let from=0;
  for(const slot of slots){
   if(slot.at>from)plain(s.slice(from,slot.at));
   field(slot);from=slot.end;
  }
  if(from<s.length)plain(s.slice(from));
 }
 function marked(node,s,terms){
  const span=make('span');putMarks(span,s,terms);node.append(span);
 }
 function snippet(node,t,s,terms){
  parts(s,fields(t,s),piece=>marked(node,piece,terms),slot=>{
   const mark=make('span',null,'blankChip');mark.title=slot.name;
   putMarks(mark,s.slice(slot.at,slot.end),terms);node.append(mark);
  });
 }
 function info(t){
  const slots=fields(t),names=[...new Set(slots.map(s=>s.name))],id=key(t);
  const old=drafts.get(id);
  if(old&&old.source!==t.text)drafts.delete(id);
  const draft=drafts.get(id)||{values:new Map(),source:t.text,undo:null};
  const missing=()=>names.filter(n=>!draft.values.get(n)?.trim());
  const summary=()=>!names.length?'':!missing().length?'已填好':names.length+' 处填空';
  function complete(){
   let result='';
   parts(t.text,slots,piece=>result+=piece,s=>result+=draft.values.get(s.name));
   return result;
  }
  return {slots,names,draft,missing,summary,complete,save:()=>drafts.set(id,draft)};
 }
 function card(t,box,copy){
  box.dataset.item=t.id;
  const entry=info(t);
  if(!entry.slots.length)return;
  box.classList.add('hasBlanks');
  const caption=entry.missing().length?'填写并复制':'复制完整提示词';
  copy.querySelector('span').textContent=caption;
  copy.setAttribute('aria-label',caption+' · '+t.title);
  copy.onclick=async()=>{
   if(entry.missing().length)return switchTo('split',t);
   await copied(t,copy,entry.complete(),caption);
  };
  const badge=btn(entry.summary(),()=>switchTo('split',t),'blankCount');
  box.querySelector('.libMeta').prepend(badge);
  box.querySelector('p').onclick=()=>switchTo('split',t);
  box.querySelector('p').title='展开填写';
  box.querySelector('.useMaterial').onclick=()=>{
   if(entry.missing().length)return switchTo('split',t);
   useLibraryItem(t,entry.complete());
  };
 }
 function inspect(t,bar){
  if(!fields(t).length||!Array.from(grid.querySelectorAll('.phrase')).some(node=>node.dataset.item===t.id))return;
  bar.append(btn('填写并复制',()=>{closePanel();switchTo('split',t)},'outlined blue'));
  bar.children[bar.children.length-2].classList.remove('blue');
 }
 async function copied(t,b,text,caption){
  if(!await copyText(text))return;
  hub.used(t);
  const span=b.querySelector('span');
  span.textContent='已复制';
  clearTimeout(b.timer);b.timer=setTimeout(()=>span.textContent=caption,1500);
 }
  // Render only three covers, irrespective of how many results the library returns.
 let flipped='',motion='',drawPending=false;
 const artwork=[10,4,0,8,11,1,6,5,2,9,3,7];
 function popCover(el,i){
  const n=(i+12)%12;
  const art=n===0?'var(--atelier-fox)':n<4?'var(--art-0)':'var(--atelier-atlas)';
  const pos=n===0?'center':n<4?((n-1)*50)+'% center':(.17+(n%4)*33.22)+'% '+(n>=8?99.53:.47)+'%';
  el.style.setProperty('--micro-art',art);
  el.style.setProperty('--micro-pos',pos);
  el.style.setProperty('--micro-size',n===0?'cover':n<4?'302% 100%':'404% 202%');
 }
 const serial=n=>String(n).padStart(2,'0');
 function draw(){
  drawPending=true;
  if(location.hash!=='#/library/community'){location.hash='/library/community';renderPage()}
  switchTo('deck');
  if(drawPending){drawPending=false;toast('当前筛选没有结果，请先清除筛选。')}
  grid.scrollIntoView({block:'nearest'});
 }
 function deck(rows){
  const count=rows.length;
  let at=rows.findIndex(r=>r.t.id===focusIds.get(scope()));
  if(at<0){at=0;flipped=''}
  if(drawPending){
   drawPending=false;motion='shuffle';
   at=count>1?(at+1+Math.floor(Math.random()*(count-1)))%count:0;
  }
  const row=rows[at],t=row.t;select(t);
  libPage=Math.floor(at/libPageSize);
  if(flipped===key(t)){fanFace();return row}
  flipped='';
  const box=make('div',null,'fanWrap'),hand=make('div',null,'fanHand'),bar=make('div',null,'fanBar');
  const counter=make('div',null,'fanCounter');
  const move=i=>{
   const current=rows[(i+count)%count].t;
   select(current);motion=i>at?'forward':'reverse';renderLibrary();
  };
  const flip=()=>{flipped=key(t);motion='open';renderLibrary();grid.querySelector('.fanReturn')?.focus({preventScroll:true});grid.scrollIntoView({block:'nearest'})};
  function poster(offset){
   const i=(at+offset+count)%count,card=rows[i].t;
   const idx=count>2&&i===count-1?7:artwork[i%artwork.length];
   const b=btn('',offset?()=>move(at+offset):flip,'fanCard '+(offset===0?'fanCurrent':offset<0?'fanPrev':'fanNext'));
   if(inspiration())popCover(b,i);
   b.style.setProperty('--painting','var(--art-'+Math.floor(idx/3)+')');
   b.style.setProperty('--place',(idx%3)*50+'%');
   b.classList.toggle('fanNight',idx>=6&&idx<9);
   b.dataset.item=card.id;b.title=card.title;
   b.setAttribute('aria-label',(offset?'切换到':'翻开')+' · '+card.title);
   const words=make('div',null,'fanWords');
   words.append(make('small','SUSU5　/　VOL. '+serial(i+1)),make('em',libCategory(card)),make('strong',card.title));
   const note=info(card).summary()||libTags(card).slice(0,2).join(' · ');
   if(note)words.append(make('span',note));
   b.classList.toggle('fanLong',Array.from(card.title).length>9);
   if(hub.saved(card)){const flag=make('i','★','fanFlag');flag.title='已收藏';b.append(flag)}
   b.append(words);sceneDesk.libraryCover(b,card,(i+2)%8);hand.append(b);
  }
  if(count>2)poster(-1);
  poster(0);
  if(count>1)poster(1);
  hand.classList.toggle('pair',count===2);
  const save=hub.isPublic(t)?hub.saveButton(t):hub.star(t);
  if(!hub.isPublic(t))save.textContent=hub.saved(t)?'★ 已收藏':'☆ 收藏';
  const shuffle=btn('抽一张',()=>{drawPending=true;renderLibrary()},'outlined fanDraw');
  shuffle.disabled=count<2;
  const open=btn('翻开使用',flip,'outlined blue fanFlip');
  bar.append(save,shuffle,open,btn('全部展开',()=>switchTo('cards',t),'accent fanSpread'));
  const prev=btn('←',()=>move(at-1),'fanArrow'),next=btn('→',()=>move(at+1),'fanArrow');
  prev.setAttribute('aria-label','上一张');next.setAttribute('aria-label','下一张');
  prev.disabled=next.disabled=count<2;
  const live=make('span',serial(at+1)+' / '+serial(count));live.setAttribute('aria-live','polite');
  counter.append(prev,live,next);
  let from;
  hand.addEventListener('touchstart',e=>{from=e.touches.length===1?e.touches[0]:null},{passive:true});
  hand.addEventListener('touchend',e=>{
   if(!from||count===1)return;
   const p=e.changedTouches[0],dx=p.clientX-from.clientX;
   if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(p.clientY-from.clientY)){e.preventDefault();move(at+(dx>0?-1:1))}
   from=null;
  },{passive:false});
  box.dataset.motion=motion;motion='';
  box.append(hand,bar,counter);grid.replaceChildren(box);fanView(rows,at,box,hand,bar,counter,poster,flip);
 }
 document.addEventListener('keydown',e=>{
  if($('libraryPage').hidden||!$('libraryPage').classList.contains('inDeck')||document.querySelector('dialog[open]')||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return;
  const selector={ArrowLeft:'.fanArrow:first-child',ArrowRight:'.fanArrow:last-child',Escape:'.fanReturn'}[e.key];
  if(selector&&grid.querySelector(selector)){e.preventDefault();grid.querySelector(selector).click()}
 });

 // Extra tools for the illustrated desk. Reuse the live library, including filters and drafts.
 let fanExpanded=false;
 const fanRoot=$('libraryPage');
 function fanReset(){
  fanExpanded=false;
  fanRoot.classList.remove('fanOptions','fanFull');
  fanRoot.querySelectorAll('.fanTool').forEach(n=>n.remove());
 }
 function fanTool(name,title,path,click){
  const b=btn('',click,'fanTool '+name);
  b.setAttribute('aria-label',title);b.title=title;
  b.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+path+'"/></svg>';
  if(name!=='fanFilter')b.append(make('span',title));
  fanRoot.querySelector('.shelfLayout').before(b);
  return b;
 }
 function fanToolbar(face){
  const spreadOpen=fanExpanded&&!face;
  fanRoot.classList.toggle('fanFull',spreadOpen);
  let show=fanRoot.querySelector('.fanFilter');
  if(!show){
   show=fanTool('fanFilter','筛选与管理','M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 4h4v4H6zM14 10h4v4h-4zM8 16h4v4H8z',()=>{
    const open=fanRoot.classList.toggle('fanOptions');
    show.setAttribute('aria-expanded',String(open));
   });
   show.setAttribute('aria-expanded','false');
   fanTool('fanSpread','全部展开','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',()=>{
    fanExpanded=!!flipped||!fanExpanded;flipped='';renderLibrary();
    fanRoot.querySelector('.fanSpread')?.focus({preventScroll:true});
   });
   fanTool('fanList','返回列表','M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',()=>switchTo('split'));
  }
  show.classList.toggle('filtered',!!(libCat||libTab!=='all'||$('libTag').value||$('libType').value||$('libFilter').value));
  const spread=fanRoot.querySelector('.fanSpread');
  spread.querySelector('span').textContent=spread.title=spreadOpen?'收起卡牌':'全部展开';
  spread.setAttribute('aria-label',spread.title);
  spread.setAttribute('aria-pressed',String(spreadOpen));
  $('myLibrary').dataset.total=String(phrases.length);
 }
 function fanFace(){
  if(document.documentElement.dataset.skin==='deck')fanToolbar(true);
 }
 function fanView(rows,at,box,hand,bar,counter,poster,flip){
  if(!desk()&&!inspiration())return;
  if(inspiration()){
   const control=bar.querySelector('.fanSpread');
   control.onclick=()=>{fanExpanded=true;renderLibrary();fanRoot.scrollIntoView({block:'start'})};
  }else bar.querySelector('.fanSpread')?.remove();
  const star=bar.querySelector('.myStar');
  if(star)star.textContent=hub.saved(rows[at].t)?'已收藏':'收藏';
  if(desk())fanToolbar(false);
  if(!fanExpanded)return;
  const tiles=make('div',null,'fanTiles'),size=24,start=Math.floor(at/size)*size;
  const returning=box.dataset.motion==='back';
  box.replaceChildren(tiles);box.dataset.motion='';
  if(inspiration())box.prepend(btn('收起卡牌',()=>{fanExpanded=false;renderLibrary()},'outlined microCollapse'));
  for(let i=start;i<Math.min(start+size,rows.length);i++){
   const t=rows[i].t;
   poster(i-at);
   const cover=hand.lastElementChild;
   cover.classList.remove('fanCurrent','fanPrev','fanNext');cover.classList.add('fanTile');
   cover.setAttribute('aria-label','翻开 · '+t.title);
   cover.onclick=()=>{
    if(i===at)return flip();
    select(t);flipped=key(t);motion='open';renderLibrary();
    grid.querySelector('.fanReturn')?.focus({preventScroll:true});
    grid.scrollIntoView({block:'nearest'});
   };
   if(i===at&&returning)requestAnimationFrame(()=>{
    if(cover.isConnected){cover.focus({preventScroll:true});cover.scrollIntoView({block:'nearest'})}
   });
   const unit=make('div'),save=hub.isPublic(t)?hub.saveButton(t):hub.star(t);
   const label=save.title||save.textContent;
   save.setAttribute('aria-label',label+' · '+t.title);
   save.classList.add('fanMark');save.classList.toggle('marked',hub.saved(t));
   save.textContent=hub.saved(t)?'★':'☆';
   const caption=make('div',null,'fanCaption');
   const title=btn(t.title,()=>cover.click());title.title=t.title;
   caption.append(title,save);unit.append(cover,caption);tiles.append(unit);
  }
  if(rows.length>size){
   const page=make('div',null,'fanCounter');
   for(const step of [-1,1]){
    const target=start+step*size;
    const b=btn(step<0?'←':'→',()=>{select(rows[target].t);renderLibrary();fanRoot.scrollIntoView({block:'start'})},'fanArrow');
    b.disabled=target<0||target>=rows.length;b.setAttribute('aria-label',step<0?'上一页':'下一页');
    page.append(b);
    if(step<0)page.append(make('span',serial(start/size+1)+' / '+serial(Math.ceil(rows.length/size))));
   }
   box.append(page);
  }
 }

// Reuse the reader's per-entry draft, including repeated fields and literal replacements.
function blindButton(name,svg,fn,style=''){
 const b=btn('',fn,style);
 b.innerHTML=icon(svg);b.append(make('span',name));return b;
}
function blindFields(t,body,entry){
 const {slots,names,draft,missing}=entry,inputs=new Map();
 const editor=make('section',null,'blindFields'),full=make('div',null,'blindText');
 const error=make('div',null,'blindError');error.setAttribute('role','status');
 function line(name,action){
  const row=make('div',null,'blindLine');row.append(make('b',name),action);editor.append(row);
 }
 function preview(){
  full.replaceChildren();
  parts(libText(t),slots,text=>full.append(text),s=>{
   const v=draft.values.get(s.name);
   full.append(make('mark',v?.trim()?v:s.name));
  });
  error.textContent='';if(draft.values.size||draft.undo)entry.save();
 }
 if(names.length){
  const reset=blindButton('', 'RotateCcw',()=>{
   if(draft.undo){draft.values=draft.undo;draft.undo=null}
   else{draft.undo=draft.values;draft.values=new Map()}
   for(const [name,el] of inputs){el.value=draft.values.get(name)||'';el.removeAttribute('aria-invalid')}
   stateReset();preview();inputs.get(names[0]).focus();
  });
  function stateReset(){reset.lastChild.textContent=draft.undo?'撤销重填':'重填'}
  stateReset();line('填写内容',reset);
  const fields=make('div',null,'blindInputs');
  for(const n of names){
   const label=make('label',n),el=make('textarea');
   el.name=n;el.placeholder=/^(填写|输入|粘贴)/.test(n)?n:'填写'+n;el.rows=1;el.value=draft.values.get(n)||'';
   el.setAttribute('aria-label',n);el.autocomplete='off';inputs.set(n,el);
   el.oninput=()=>{
    draft.undo=null;draft.values.set(n,el.value);el.removeAttribute('aria-invalid');stateReset();preview();
   };
   label.append(el);fields.append(label);
  }
  editor.append(fields);
 }
 const raw=blindButton('复制原模板','Copy',async()=>{
  if(await copyText(libText(t),'已复制原模板')){
   hub.used(t);raw.lastChild.textContent='已复制';
   setTimeout(()=>raw.lastChild.textContent='复制原模板',1600);
  }
 });
 raw.hidden=!slots.length;
 line(libKind(t)==='prompt'?'完整提示词':'完整内容',raw);
 editor.append(full,error);body.append(editor);preview();
 return ()=>{
  const left=missing();
  if(!left.length)return true;
  for(const n of left)inputs.get(n).setAttribute('aria-invalid','true');
  error.textContent='还有 '+left.length+' 项未填';inputs.get(left[0]).focus();
  return false;
 };
}
let blindLast='';
function blindDraw(){
 if($('blindDialog')?.open)return;
 const d=make('dialog'),box=make('div',null,'blindBox'),head=make('div',null,'blindHead');
 d.id='blindDialog';d.setAttribute('aria-label','灵感盲卡');
 const exit=btn('×',()=>d.close());exit.setAttribute('aria-label','关闭');
 head.append(make('h2','灵感盲卡'),exit);d.append(head,box);
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.onclose=()=>d.remove();
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()}};
 function next(){
  const list=hub.catalogue();
  if(!list.length){toast('社区暂时没有提示词');return}
  const pool=list.length>1?list.filter(t=>t.id!==blindLast):list;
  const t=pool[Math.floor(Math.random()*pool.length)],entry=info(t);
  blindLast=t.id;
  const i=list.indexOf(t),idx=artwork[i%artwork.length];
  const frame=make('aside'),poster=make('div',null,'blindPoster');
  if(document.documentElement.dataset.skin==='deck'){
   sceneDesk.libraryCover(poster,t,(i+2)%8);
  }else{
  poster.style.backgroundImage='var(--art-'+Math.floor(idx/3)+')';
  poster.style.backgroundPosition=idx%3*50+'% center';
  if(inspiration())popCover(poster,i);
  if(!inspiration()&&idx>=6&&idx<9)poster.classList.add('blindNight');
  poster.append(make('small','SUSU5　 /　 '+serial(i+1)),make('b',t.title));
  }
  frame.append(poster);
  const main=make('div',null,'blindMain'),pane=make('div',null,'blindScroll');
  const title=make('div',null,'blindTitle'),name=make('div');
  name.append(make('h3',t.title),make('small',[...new Set([libCategory(t),...libTags(t)])].join('　·　')));
  title.append(name);
  function collect(){
   const b=hub.saveButton(t),run=b.onclick;
   b.insertAdjacentHTML('afterbegin',icon('Bookmark'));
   b.onclick=async()=>{b.disabled=true;try{await run()}finally{b.remove();collect()}};
   title.append(b);
  }
  collect();pane.append(title);
  const check=blindFields(t,pane,entry);
  const bar=make('div',null,'blindFoot'),text=()=>entry.slots.length?entry.complete():libText(t);
  const again=blindButton('再抽一张','RefreshCw',next,'blindAgain');again.disabled=list.length<2;
  const use=blindButton('带入生成','ArrowRight',()=>{
   if(!check())return;
   d.close();deskStudio.use(t,text());
  },'blindUse');
  const copy=blindButton('复制完整提示词','Copy',async()=>{
   if(!check())return;
   if(await copyText(text())){
    hub.used(t);copy.lastChild.textContent='已复制';
    setTimeout(()=>copy.lastChild.textContent='复制完整提示词',1600);
   }
  },'blindCopy');
  bar.append(again,use,copy);main.append(pane,bar);box.replaceChildren(frame,main);
  if(d.open)again.focus({preventScroll:true});
 }
 next();if(!box.childElementCount)return;document.body.append(d);d.showModal();
}

 function render(rows,terms,all=rows){
  const inDeck=mode()==='deck',split=mode()==='split'||inDeck,previous=active;
  const oldY=previous?.scroll.scrollTop,oldList=previous?.list.scrollTop;
  const before=document.activeElement,focused=previous?.inputs.findIndex(x=>x===before)??-1;
  const cursor=focused>=0?[before.selectionStart,before.selectionEnd]:null;
  active=null;watch?.disconnect();
  controls.hidden=!!libSelect;
  for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.view===mode()));
  $('libraryPage').classList.toggle('isReading',split&&rows.length>0);
  $('libraryPage').classList.toggle('inDeck',inDeck&&all.length>0);
  if(inDeck&&all.length){
   const selected=deck(all);
   if(!selected)return;
   rows=[selected];
  }else {flipped='';fanReset()}
  if(!split||!rows.length){
   grid.replaceChildren(...rows.map(r=>phraseCard(r.t,terms,r.hit)));
   return;
  }
  const id=focusIds.get(scope()),chosen=rows.find(r=>r.t.id===id)||rows[0];
  let t=chosen.t;
  const same=previous&&previous.t.id===t.id;
  // A feed refresh must not swap a partially completed form under the user's hands.
  const stale=same&&hub.isPublic(t)&&key(previous.t)!==key(t)&&previous.entry.draft.values.size;
  if(stale)t=previous.t;
  select(t);
  const list=make('div',null,'readList card'),paper=make('article',null,'readPaper card');
  const picker=btn('切换提示词',()=>{
   const shown=grid.classList.toggle('listOpen');
   picker.setAttribute('aria-expanded',String(shown));picker.textContent=shown?'收起列表':'切换提示词';
   if(shown)reveal();
  },'readPicker outlined');
  picker.setAttribute('aria-expanded','false');picker.setAttribute('aria-controls','libraryList');
  list.id='libraryList';list.setAttribute('aria-label','本页提示词');
  grid.classList.remove('listOpen');
  grid.replaceChildren(picker,list,paper);
  let current,flag,headArt;
  for(const r of rows){
   const selected=r===chosen,item=selected?t:r.t;
   const b=btn('',()=>{
    const mobile=getComputedStyle(picker).display!=='none';
    if(selected){picker.setAttribute('aria-expanded','false');picker.textContent='切换提示词';grid.classList.remove('listOpen')}
    else{select(item);renderLibrary()}
    if(mobile)grid.scrollIntoView({block:'nearest'});
   },'readChoice');
   const name=make('b'),status=make('small',info(item).summary());
   putMarks(name,item.title,terms);
   const sub=make('span',r.hit?.reason||[libCategory(item),...libTags(item).filter(x=>x!==libCategory(item)).map(x=>'#'+x)].join('  '));
   b.title=item.title;b.append(name,status,sub);
   if(desk()||inspiration()){
    const i=all.indexOf(r),cover=make('i',null,'dkCover');
    if(inspiration())popCover(cover,i);else sceneDesk.miniature(cover,(i+2)%8);
    b.prepend(cover);if(selected)headArt=cover.cloneNode();
   }
   if(selected){current=b;flag=status;b.setAttribute('aria-current','true')}
   list.append(b);
  }
  function reveal(){
   const delta=current.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(delta<0||delta+current.offsetHeight>list.clientHeight)list.scrollTop+=delta-list.clientHeight/3;
  }
  if(oldList)list.scrollTop=oldList;
  reveal();
  const scroll=make('div',null,'readScroll'),original=phraseCard(t,terms,chosen.hit);
  const head=original.querySelector('.phraseHead'),meta=original.querySelector('.libMeta');
  meta.querySelector('.blankCount')?.remove();
  const title=head.querySelector('.libTitle');title.title='查看原文';
  if(!hub.isPublic(t)&&!t.builtin){
   const edit=btn(libKind(t)==='prompt'?'编辑模板':'编辑',()=>editPhrase(t),'accent readEdit');
   meta.append(edit);
  }
  if(/^aihot-[a-z0-9-]+$/.test(t.communityId||'')){
   const link=make('a','AIHOT 原页 ↗');link.href='https://aihot.news/prompts/'+t.communityId.slice(6);
   link.target='_blank';link.rel='noopener noreferrer';meta.append(link);
  }
  if(inDeck){
   const back=btn('‹  翻回封面',()=>{flipped='';motion='back';renderLibrary();grid.querySelector('.fanCurrent')?.focus({preventScroll:true});grid.scrollIntoView({block:'nearest'})},'accent fanReturn');
   scroll.append(back);
   if(motion==='open')paper.classList.add('fanOpening');
   motion='';
  }
  if(headArt)head.prepend(headArt);
  scroll.append(head,meta);
  if(stale){
   const notice=make('div','正在填写旧版。','readUpdate');
   notice.append(btn('查看新版',()=>{active=null;renderLibrary()},'accent'));scroll.append(notice);
  }
  if(chosen.hit)scroll.append(make('div','AI 匹配 · '+chosen.hit.reason,'semanticReason'));
  vault.attachButtons(scroll,t.attachments);
  const entry=info(t),{slots,names,draft,missing}=entry;
  const body=make('div',null,'readBody'),foot=make('div',null,'readFoot');
  paper.append(scroll,foot);scroll.append(body);
  if(desk()&&libKind(t)==='prompt'&&!t.url){
   const check=blindFields(t,body,entry),text=()=>entry.slots.length?entry.complete():libText(t);
   const inputs=[...body.querySelectorAll('textarea')];
   const copy=blindButton('复制完整提示词','Copy',async()=>{if(check())await copied(t,copy,text(),'复制完整提示词')},'readCopy outlined blue');
   foot.append(btn('优化',()=>{if(check())deskStudio.optimize(text())},'accent'),
    btn('用作资料',()=>{if(check())useLibraryItem(t,text())},'useMaterial'),
    btn('带入生成',()=>{if(check())deskStudio.use(t,text())},'outlined'),copy);
   active={t,entry,inputs,scroll,list,jump:()=>inputs.find(i=>!i.value.trim())?.focus()};
   if(same){
    scroll.scrollTop=oldY;
    if(cursor&&inputs[focused]){inputs[focused].focus({preventScroll:true});inputs[focused].setSelectionRange(...cursor)}
   }
   return;
  }
  const inputs=[],groups=new Map(),progress=btn('',jump,'readProgress'),reset=btn('',resetValues,'readReset');
  const use=btn('用作资料',()=>{if(check())useLibraryItem(t,slots.length?entry.complete():libText(t))},'useMaterial');
  const caption=slots.length?'复制完整提示词':t.url?'复制链接':libKind(t)==='prompt'?'复制提示词':'复制全文';
  const copy=btn('',async()=>{
   if(check())await copied(t,copy,slots.length?entry.complete():t.url||t.text,caption);
  },'readCopy outlined blue');
  copy.innerHTML=icon('Copy');copy.append(make('span',caption));
  if(slots.length){
   progress.title='跳到第一处未填项';progress.setAttribute('aria-live','polite');
   const raw=btn('复制原模板',async()=>{if(await copyText(t.text,'已复制原模板'))hub.used(t)},'readRaw');
   foot.append(progress,reset,use,raw,copy);
  }else{
   const link=original.querySelector('.phraseFoot a');if(link)foot.append(link);
   foot.append(use,copy);
  }
  function adjust(input){
   const box=input.parentElement;
   const value=input.value||input.placeholder;
   const wide=value.includes('\n')||value.length>42;
   box.style.width=wide?'100%':Math.max(7,3+Array.from(value).reduce((n,c)=>n+(/[\x00-\xff]/.test(c) ? 0.62 : 1.05),0))+'em';
   input.style.height='1px';input.style.height=(input.scrollHeight+2)+'px';
  }
  function update(){
   const left=missing();
   progress.textContent='已填 '+(names.length-left.length)+' / '+names.length;
   progress.classList.toggle('done',!left.length);
   reset.hidden=!draft.values.size&&!draft.undo;reset.textContent=draft.undo?'撤销重填':'重填';
   flag.textContent=entry.summary();
   copy.querySelector('span').textContent=caption;
  }
  function resetValues(){
   if(draft.undo){draft.values=draft.undo;draft.undo=null}
   else{draft.undo=draft.values;draft.values=new Map()}
   for(const el of inputs){
    el.value=draft.values.get(el.name)||'';el.removeAttribute('aria-invalid');adjust(el);
   }
   entry.save();update();jump();
  }
  function jump(){
   const input=groups.get(missing()[0]||names[0])?.[0];
   if(!input)return;
   input.focus({preventScroll:true});input.scrollIntoView({block:'nearest'});
  }
  function check(){
   const left=missing();if(!left.length)return true;
   for(const name of left)for(const el of groups.get(name))el.setAttribute('aria-invalid','true');
   toast('还有 '+left.length+' 项未填写');jump();return false;
  }
  parts(libText(t),slots,s=>marked(body,s,terms),s=>{
   const box=make('span',null,'readBlank'),el=make('textarea');
   el.rows=1;el.name=el.placeholder=s.name;el.setAttribute('aria-label',s.name);
   el.autocomplete='off';el.spellcheck=false;el.value=draft.values.get(s.name)||'';
   const pencil=make('span');pencil.innerHTML=icon('Pencil');pencil.setAttribute('aria-hidden','true');
   box.append(el,pencil);body.append(box);inputs.push(el);
   if(!groups.has(s.name))groups.set(s.name,[]);
   groups.get(s.name).push(el);
   el.oninput=()=>{
    draft.undo=null;
    if(el.value)draft.values.set(s.name,el.value);else draft.values.delete(s.name);
    for(const field of groups.get(s.name)){
     if(field!==el)field.value=el.value;
     field.removeAttribute('aria-invalid');adjust(field);
    }
    entry.save();update();
   };
  });
  active={t,entry,inputs,scroll,list,jump};
  for(const el of inputs)adjust(el);
  if(inputs.length&&typeof ResizeObserver==='function'){
   let width=body.clientWidth;
   watch=new ResizeObserver(()=>{if(width!==body.clientWidth){width=body.clientWidth;inputs.forEach(adjust)}});
   watch.observe(body);
  }
  update();
  if(same){
   scroll.scrollTop=oldY;
   if(cursor&&inputs[focused]&&inputs[focused].name===before.name){
    inputs[focused].focus({preventScroll:true});inputs[focused].setSelectionRange(...cursor);
   }
  }
 }
 function editor(text){
  const tools=make('div',null,'blankTools'),form=make('div',null,'blankForm');
  const name=make('input');name.placeholder='填空名称，如「目标人群」';name.maxLength=64;
  name.setAttribute('aria-label','填空名称');
  let start,end;
  function hide(){form.hidden=true;text.focus();text.setSelectionRange(start,end)}
  function insert(){
   const label=name.value.trim();
   if(!label||/[{}\r\n]/.test(label)){name.setCustomValidity('请输入不含大括号的填空名称');name.reportValidity();return}
   text.setRangeText('{{'+label+'}}',start,end,'end');text.dispatchEvent(new Event('input',{bubbles:true}));
   form.hidden=true;text.focus();
  }
  name.oninput=()=>name.setCustomValidity('');
  name.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Enter'){e.preventDefault();insert()}
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hide()}
  };
  const open=btn('插入填空',()=>{
   start=text.selectionStart;end=text.selectionEnd;
   const selection=text.value.slice(start,end).trim();
   name.value=/^[^{}\r\n]{1,64}$/.test(selection)?selection:'';
   name.setCustomValidity('');form.hidden=false;name.focus();name.select();
  },'accent');
  text.addEventListener('input',()=>form.hidden=true);
  form.hidden=true;form.append(name,btn('插入',insert,'outlined blue'),btn('取消',hide));
  tools.append(open,make('small','也可以输入 {{名称}}，同名填空会同步填写。'),form);
  text.after(tools);return tools;
 }
 return {render,draw,blindDraw,changeSkin,select,snippet,card,editor,mode,inspect,clear};
})();

// Presentation preferences never enter the prompt database or content backups.
const studioSkin=(()=>{
 const html=document.documentElement, theme=$('studioTheme'), key='susu5:skin:1';
 // In narrow windows the header occupies two rows. Keep anchor jumps below both.
 const header=document.querySelector('header.topbar');
 if(header&&window.ResizeObserver){
  new ResizeObserver(()=>html.style.setProperty('--studio-header',header.offsetHeight+'px')).observe(header);
 }
 const choices=[['original','原版'],['focus','专注工作台'],['pop','灵感卡片'],['glass','iOS 玻璃'],['deck','卡牌书桌']];
 const base=()=>html.dataset.susu==='light'?'light':'dark';
 let native,changed=false,restoring=false,queue=Promise.resolve();
 const toggle=btn('',open,'skinToggle');
 toggle.id='skinOpen';toggle.title='切换皮肤';toggle.setAttribute('aria-label','切换皮肤');
 toggle.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M16 3a17 17 0 0 1 6 4l-3 5-2-1v10H7V11l-2 1-3-5a17 17 0 0 1 6-4 4 4 0 0 0 8 0Z"/></svg><span>皮肤</span>';
 theme.before(toggle);
 const dlg=make('dialog');dlg.id='skinPanel';dlg.setAttribute('aria-labelledby','skinHeading');
 dlg.innerHTML=`<div class="skinHeader"><h2 id="skinHeading">工作台皮肤</h2><button type="button" aria-label="关闭">×</button></div>
 <div class="skinOptions"></div>
 <div class="skinExtra" hidden><div class="skinRow"><b>玻璃背景</b><div><button data-wall="flow">流光</button><button data-wall="lake">山湖</button></div></div>
 <label>模糊程度 <input type="range" min="0" max="30" aria-label="模糊程度"><output></output></label></div>
 <div class="skinRow"><b>外观</b><div><button data-mode="light">浅色</button><button data-mode="dark">深色</button></div></div>
 <div class="skinFoot"><small role="status"></small><button class="outlined blue">完成</button></div>`;
 document.body.append(dlg);
 dlg.addEventListener('keydown',event=>event.stopPropagation());
 const find=s=>dlg.querySelector(s), blur=find('input'), notice=find('small');
 const close=()=>dlg.close();
 find('.skinFoot button').onclick=find('.skinHeader button').onclick=close;
 dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
 for(const [id,name] of choices){
  const b=btn('',()=>{html.dataset.skin=id;save()},'skinChoice');
  b.dataset.style=id;
  b.innerHTML='<i aria-hidden="true"><em></em><em></em><em></em></i>';
  b.append(make('span',name));find('.skinOptions').append(b);
 }
 function sync(){
  const current=html.dataset.skin;
  toggle.title='切换皮肤 · '+choices.find(c=>c[0]===current)[1];
  for(const b of dlg.querySelectorAll('[data-style],[data-wall],[data-mode]')){
   b.setAttribute('aria-pressed',String(b.dataset.style===current||b.dataset.wall===html.dataset.wall||b.dataset.mode===base()));
  }
  find('.skinExtra').hidden=current!=='glass';
  html.style.setProperty('--glass-blur',blur.value+'px');find('output').textContent=blur.value+' px';
 }
 function restore(v){
  if(!/^(original|study|focus|pop|glass|deck)-(flow|lake)-(light|dark)-([0-9]|[12][0-9]|30)$/.test(v))return;
  const [skin,wall,mode,amount]=v.split('-');html.dataset.skin=skin==='study'?'original':skin;html.dataset.wall=wall;blur.value=amount;
  if(mode!==base()){restoring=true;theme.click();restoring=false}
  sync();
 }
 function save(){
  if(restoring)return;
  changed=true;sync();
  // A local preview link may select a skin once. Never let it undo a deliberate choice on reload.
  if(preview){
   const url=new URL(location.href);
   url.searchParams.delete('skin');
   try{history.replaceState(history.state,'',url.href)}catch{}
  }
  const value=[html.dataset.skin,html.dataset.wall,base(),blur.value].join('-');
  try{localStorage.setItem(key,value);notice.textContent='已保存到此浏览器'}catch{notice.textContent='仅本次打开有效'}
  if(native){
   notice.textContent='正在保存…';
   queue=queue.then(()=>native('look-'+value)).then(()=>{notice.textContent='已保存到本机'}).catch(()=>{notice.textContent='本机偏好保存失败，当前页面已生效'});
  }
 }
 function open(){sync();dlg.showModal();find('[data-style][aria-pressed=true]').focus({preventScroll:true})}
 html.dataset.skin='original';html.dataset.wall='flow';blur.value=18;
 theme.addEventListener('click',save);
 blur.oninput=sync;blur.onchange=save;
 for(const b of dlg.querySelectorAll('[data-wall]'))b.onclick=()=>{html.dataset.wall=b.dataset.wall;save()};
 for(const b of dlg.querySelectorAll('[data-mode]'))b.onclick=()=>{if(base()!==b.dataset.mode)theme.click()};
 const preview=location.hostname==='127.0.0.1'&&location.port==='24832'&&new URLSearchParams(location.search).get('skin');
 if(choices.some(([id])=>id===preview))html.dataset.skin=preview;
 try{restore(localStorage.getItem(key))}catch{}
 sync();
 const corner=make('aside');corner.id='luckyDesk';
 corner.innerHTML=`<div><h2>灵感盲卡</h2><a href="#/library/community">逛词库 ↗</a></div>
 <button class="luckyStack" aria-label="从社区抽一张"></button><button class="outlined">抽一张</button>`;
 $('guidePad').after(corner);
 for(const b of corner.querySelectorAll('button'))b.onclick=()=>fillLibrary.blindDraw();
 return {open,async connect(api){
  native=api;
  if(changed){save();return}
  try{const p=await api('look');if(!changed&&p.look)restore(p.look)}catch{}
 }};
})();

// An authenticated native Codex session is the only source of generated artwork.
// Opening or previewing a cover does not probe the CLI and never initiates a drawing.
function foxDrawProvider(){
 const connected=()=>{
  const data=document.documentElement.dataset
  return data.studioSession==='true'&&!data.localOnly&&data.studioClient==='codex'&&
   location.protocol==='http:'&&location.hostname==='127.0.0.1'&&
   typeof availableClient==='function'&&availableClient()==='session'
 }
 if(!connected())return null
 return async(payload,signal)=>{
  signal?.throwIfAborted()
  if(!connected())throw Error('请重新连接 Codex。')
  // Allowlist only the fields displayed next to the drawing action.
  const {title,category,style,description}=payload
  const headers={'X-Studio':'1','Content-Type':'application/json'}
  if(historySetup&&buddy?.rev)headers['X-SUSU5-Revision']=buddy.rev
  let response,result
  try{
   response=await fetch(new URL('fox-draw',location.href),{
    method:'POST',headers,body:JSON.stringify({title,category,style,description}),signal,
    credentials:'omit',redirect:'error',cache:'no-store'
   })
   if((response.headers.get('Content-Type')||'').startsWith('application/json'))result=await response.json()
  }catch(e){
   if(signal?.aborted||e.name==='AbortError')throw e
   throw Error('无法连接本机绘图服务，请重新打开工作台。')
  }
  signal?.throwIfAborted()
  if(!response.ok)throw Error(typeof result?.error==='string'?result.error:'绘制失败，请检查 Codex 连接后重试。')
  if(response.headers.get('X-Studio-Mode')!=='agent'||!connected())throw Error('请重新连接 Codex。')
  const image=result?.image
  if(typeof image!=='string'||image.length>22369650||!image.startsWith('data:image/png;base64,iVBORw0KGgo'))
   throw Error('未收到有效的封面图片，请重试。')
  const check=new Image()
  check.src=image
  try{await check.decode()}catch{throw Error('无法读取生成的封面，请重新绘制。')}
  signal?.throwIfAborted()
  if(check.naturalHeight<=check.naturalWidth||check.naturalWidth<128||check.naturalHeight>4096)
   throw Error('本次图片尺寸不适合作为竖版封面，请重试。')
  return {image}
 }
}

// Cover studio. The host owns the saved cover and any optional drawing endpoint.
const foxCover=(()=>{
const esc=s=>String(s??'').replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]))
const clip=(v,n)=>Array.from(String(v??'').trim()).slice(0,n).join('')
const icon=name=>name?'<svg class="ico" aria-hidden="true"><use href="#i-'+name+'"/></svg>':''
const button=(act,label,ic,cls='',attrs='')=>`<button type="button" data-fox="${act}" class="${cls}" ${attrs}>${icon(ic)}${label}</button>`
const square=(act,ic,label)=>button(act,'',ic,'square','aria-label="'+label+'"')
const paintStyles=[
 ['微缩纸雕','手工彩纸微缩景观，立体层叠的纸张和温暖侧光，青绿与暖橙'],
 ['东方水墨','东方水墨淡彩，宣纸肌理，青绿与赭石色，朦胧远景'],
 ['童趣黏土','手作黏土与毛毡质感的小世界，柔软圆润，明亮的湖蓝、果绿与橙黄'],
 ['复古版画','复古旅行画报，孔版印刷错色、胶片颗粒与几何色块，砖红与暖黄']
]
const foxNote='清晨晴空，柔软毛毡的森林中有一排高低错落的圆顶树木，一只小橙狐举着望远镜站在最高的一棵树顶。'
const presetImages=[{photo:'fox',paintStyle:2,note:foxNote},{photo:'paper',paintStyle:0,note:''}]
const validPic=s=>typeof s==='string'&&s.length<=23000000&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s)
// Editable, resolution-independent typographic covers. Nothing is drawn into the saved template body.
const editions=[
 {name:'松间鎏金',ink:'#f3da9a',paper:'#103d36'},
 {name:'赤色周刊',ink:'#232124',paper:'#fff6e3'},
 {name:'蓝调实验',ink:'#f7ffef',paper:'#1845cc'},
 {name:'山水手札',ink:'#203f3a',paper:'#f9edd4'},
 {name:'花样年华',ink:'#341a6b',paper:'#d5cbfc'},
 {name:'落日唱片',ink:'#241d1b',paper:'#ff814e'}
]
const editionNo=i=>Number.isInteger(i)&&editions[i]?i:0
const coverTitle=d=>d.coverTitle||d.title||'我的新模板'
const repeatShape=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const wordBreaks=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-CN',{granularity:'word'}):null
function printLines(raw){
 const a=Array.from(raw),weight=c=>c.codePointAt(0)<256?.71:1
 const sum=x=>x.reduce((s,c)=>s+weight(c),0)
 const total=sum(a),n=total<=4?1:total<=8?2:total<=15?3:4
 const parts=[]
 for(let i=n;i>1;i--){
  let idx=1,target=sum(a)/i
  while(idx<a.length-i+1&&sum(a.slice(0,idx))+weight(a[idx])*.5<=target)idx++
  if(wordBreaks){
   const targetCuts=Array.from(wordBreaks.segment(a.join('')),seg=>Array.from(a.join('').slice(0,seg.index)).length)
    .filter(pos=>pos>0&&pos<=a.length-i+1&&Math.abs(sum(a.slice(0,pos))-target)<=1.01)
   // Prefer complete words over splitting in the middle of a Chinese phrase.
   const penalty=pos=>Math.abs(sum(a.slice(0,pos))-target)+(pos<target?.08:0)
   if(targetCuts.length)idx=targetCuts.sort((x,y)=>penalty(x)-penalty(y))[0]
  }
  parts.push(a.splice(0,idx))
 }
 parts.push(a)
 return {parts:parts.map(line=>line.join('').trim()),max:Math.max(...parts.map(sum))}
}
function printFace(d,num='09',idx=editionNo(d.typeStyle)){
 const {ink,paper}=editions[idx],title=coverTitle(d),{parts,max}=printLines(title)
 const cat=d.category,side=d.place+' · '+d.format
 const label=(s,x,y,size=12,fill=ink,anchor='middle',font='var(--mono)',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" fill="${fill}" ${extra}>${esc(String(s))}</text>`
 const tiny=(s,x,y,size=12,color=ink,anchor='middle')=>label(s,x,y,size,color,anchor,'sans-serif','font-weight="600" letter-spacing="1.2"')
 const big=(x,y,width,h,serif=true,anchor='middle',color=ink,limit=74)=>{
  const size=Math.min(width/(max+.12),h/(parts.length*1.12),limit)
  return parts.map((s,i)=>label(s,x,y+size*(.34+1.1*(i-(parts.length-1)/2)),size,color,anchor,serif?'var(--song)':'Microsoft YaHei, sans-serif',`font-weight="900" stroke="${color}" stroke-width="${size*(serif?.006:.035)}" stroke-linejoin="round"`)).join('')
 }
 const spark=(x,y,k,col=ink)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="${col}"/>`
 const rule=(y,x=22,c=ink,w=1)=>`<path stroke="${c}" stroke-width="${w}" d="M${x} ${y}H${300-x}"/>`
 const bars=(x,y,w=75,h=22)=>`<g fill="${ink}" transform="translate(${x} ${y}) scale(${w/100} 1)">${repeatShape(25,i=>`<rect x="${i*4}" width="${[2,1,3,1,1,2,3][i%7]}" height="${h}"/>`)}</g>`
 let art=''
 if(idx===0){
  art=`<rect x="10" y="10" width="280" height="430" rx="8" fill="none" stroke="${ink}" opacity=".72"/>
  <path d="M39 18H261Q261 39 282 39V411Q261 411 261 432H39Q39 411 18 411V39Q39 39 39 18Z" stroke="${ink}" stroke-width="1.35" fill="none"/>
  ${spark(28,28,.85)}${spark(272,28,.85)}${spark(28,422,.85)}${spark(272,422,.85)}
  ${label('S U S U    /    N° '+num,150,52,11)}
  ${big(150,146,218,149)}${tiny(cat,150,249,13)}
  <path d="M53 244H103M197 244H247" stroke="${ink}"/>${spark(103,244,.5)}${spark(197,244,.5)}
  <g stroke="${ink}" fill="none" stroke-width=".95">${repeatShape(55,i=>`<path transform="rotate(${i*3.3-90} 150 341)" d="M150 304V${i%3===0?271:282}"/>`)}
  <path d="M119 341a31 31 0 0 1 62 0Z" fill="${ink}"/>
  ${repeatShape(16,i=>`<path d="M19 ${311+i*4.65} Q76 ${334+i*2} 143 ${373+i*1.2} Q208 ${395+i*.3} 281 ${336+i*4.3}" fill="none"/>`)}
  ${repeatShape(14,i=>`<path d="M281 ${298+i*6.9} Q211 ${300+i*6.5} 136 ${353+i*3.3} Q68 ${390+i*.5} 19 ${355+i*3.2}" fill="none"/>`)}</g>
  ${spark(64,295,.7)}${spark(233,283,.58)}${spark(220,300,.27)}${tiny(side,150,419,11)}`
 }else if(idx===1){
  const red='#e94125'
  art=`${label('SUSU.',20,44,31,ink,'start','Georgia,serif','font-weight="900"')}${tiny(cat,214,38,12,ink,'end')}${rule(56,20,ink,3)}
  ${big(20,148,258,160,false,'start',ink,84)}
  <path fill="${red}" d="M0 240H300V390H0Z"/><g fill="none" stroke="${paper}" stroke-width="3.6">
  ${repeatShape(14,i=>`<ellipse cx="${75+i*12}" cy="315" rx="${37+i*1.3}" ry="68" transform="rotate(30 ${75+i*12} 315)"/>`)}</g>
  ${label('VOL. '+num,21,421,18,ink,'start')}${bars(177,404,101,21)}
  ${tiny(side,22,437,9,ink,'start')}`
 }else if(idx===2){
  const lime='#e6fa68'
  art=`${label('SUSU / STUDIO',22,37,13,ink,'start')}${rule(50,20)}
  <g transform="rotate(-6 150 140)">${big(150,141,240,150,false,'middle',ink,77)}</g>
  <g transform="rotate(-8 130 331)" fill="${lime}">${repeatShape(12,i=>`<rect x="118" y="236" width="23" height="96" transform="rotate(${30*i} 130 331)"/>`)}
  <circle cx="130" cy="331" r="39" fill="${paper}"/>
  <ellipse cx="117" cy="322" rx="3.6" ry="9"/><ellipse cx="142" cy="322" rx="3.6" ry="9"/>
  <path d="M109 339Q130 365 151 339" stroke="${lime}" fill="none" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="rotate(13 226 268)"><ellipse cx="226" cy="268" rx="59" ry="27" fill="${paper}" stroke="${ink}" stroke-width="2"/>${tiny(cat,226,273,14)}</g>
  ${label('N°'+num,280,426,14,ink,'end')}${spark(262,346,1.5)}${spark(31,254,1.15)}`
 }else if(idx===3){
  const letters=Array.from(title),cols=Math.ceil(letters.length/6),per=Math.ceil(letters.length/cols),size=Math.min(44,157/per,135/cols)
  art=`<circle cx="74" cy="189" r="37" fill="#e76e42"/><path d="M23 22H277V428H23Z" fill="none" stroke="#a58350" stroke-width="1"/>
  ${label('S U S U',42,46,11,ink,'start')}
  ${letters.map((v,i)=>label(v,231-Math.floor(i/per)*size*1.17,76+size*(.85+i%per*1.08),size,ink,'middle','var(--song)','font-weight="900"')).join('')}
  ${repeatShape(5,i=>`<path d="M-2 ${281+i*32}q46 -30 71 -15t62 12t74 1t96 -39V451H-2Z" fill="${['#ece3c6','#c7d4bc','#8cb1a2','#508376','#245c54'][i]}"/>`)}
  <g stroke="#fbf0d8" opacity=".76" fill="none" stroke-width=".9">${repeatShape(16,i=>`<path d="M-4 ${299+i*10} Q77 ${267+i*10} 160 ${338+i*7} T310 ${308+i*8}"/>`)}</g>
  <g stroke="${ink}" stroke-width="1.6" fill="none"><path d="M42 117q8-1 15 4q5-8 14-9M72 102q5-1 10 2q5-6 9-6M94 118q6-2 12 3q2-6 8-8"/></g>
  <rect x="39" y="61" width="21" height="36" rx="3" fill="#b5452e"/>${tiny('苏',50,76,13,paper)}${tiny('印',50,91,13,paper)}
  ${tiny(cat,46,408,13,paper,'start')}${label('N° '+num,255,408,13,paper,'end')}`
 }else if(idx===4){
  const p='#f8ff91'
  art=`<g fill="${ink}">${repeatShape(15,i=>`<rect x="${20*i}" y="${410+20*(i%2)}" width="20" height="20"/>`)}</g>
  ${label('✶   S U S U     N° '+num,150,39,13)}
  <g transform="translate(150 151) rotate(14)">${repeatShape(10,i=>`<ellipse rx="40" ry="61" cy="-51" fill="${p}" transform="rotate(${i*36})"/>`)}
  <circle r="50" fill="${ink}"/><ellipse rx="24" ry="43" fill="none" stroke="${p}" stroke-width="2"/><ellipse rx="43" ry="19" fill="none" stroke="${p}" stroke-width="2"/><path d="M0-44V44M-44 0H44" stroke="${p}" stroke-width="2"/></g>
  ${spark(36,221,1.4)}${spark(256,78,1.2)}${spark(276,99,.59)}
  ${big(150,321,254,116,true,'middle',ink,60)}${tiny(cat+'  /  '+(d.format||'通用'),150,394,12)}`
 }else{
  art=`${tiny('SUSU  RECORDS',18,35,12,ink,'start')}${rule(47,18,ink,2)}
  <g transform="translate(150 152) scale(.82) translate(-150 -138)"><circle cx="150" cy="138" r="117" fill="${ink}"/>
  <g fill="none" stroke="#ffbe73" stroke-width=".8" opacity=".7">${repeatShape(14,i=>`<circle cx="150" cy="138" r="${43+i*5.1}"/>`)}</g>
  <circle cx="150" cy="138" r="39" fill="#fff0d2"/><circle cx="150" cy="138" r="6" fill="${ink}"/></g>
  <g transform="rotate(-7 150 270)"><rect x="-22" y="189" width="349" height="161" fill="#fff0d2" stroke="${ink}" stroke-width="2"/>
  ${big(150,268,252,144,false)}</g>
  ${tiny(cat,18,386,14,ink,'start')}${rule(400,18)}
  ${bars(19,410,86,24)}${label('VOL. '+num,278,434,21,ink,'end')}`
 }
 return `<span class="typeCard t${idx}" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" preserveAspectRatio="none"><rect width="300" height="450" fill="${paper}"/>${art}</svg></span>`
}


function details({title,category,place,format,seq,cover}){
 return {title:clip(title,24),category:clip(category,7)||'我的模板',place:clip(place,12)||'通用',format:clip(format,10)||'自动格式',
  num:/^\d{1,5}$/.test(seq)?String(seq).padStart(2,'0'):'09',coverTitle:clip(cover?.coverTitle,24)}
}
function face(options){
 const d=details(options),c=options.cover||{},title=coverTitle(d)
 let art
 if(c.coverMode==='type')art=printFace(d,d.num,editionNo(c.typeStyle))
 else{
  const custom=validPic(c.photo)
  const image=custom?`linear-gradient(#fff9eefd 1%,#fff9eedb 33%,transparent 58%),url('${c.photo}')`:c.photo==='paper'?'var(--atelier-paper)':'var(--atelier-fox)'
  const len=Array.from(title).length,size=len>16?'foxLong foxLongest':len>7?'foxLong':''
  art=`<span class="foxPicture" style="background-image:${image}"></span>
   <span class="foxSerial">${esc(d.num)} <i></i> <b>${esc(d.category)}</b></span>
   <span class="foxName ${size}">${esc(title)}</span><span class="foxCaption">${esc(d.place)} · ${esc(d.format)}</span>`
 }
 return `<span class="foxFace" role="img" aria-label="${esc(title)}">${art}</span>`
}
async function previewPhoto(image){
 if(!validPic(image))throw Error('请选择 PNG、JPG 或 WebP 图片。')
 const source=new Image()
 source.src=image
 try{await source.decode()}catch{throw Error('图片无法读取，请换一张图片。')}
 const canvas=document.createElement('canvas')
 canvas.width=540;canvas.height=810
 const ratio=Math.max(540/source.width,810/source.height),width=source.width*ratio,height=source.height*ratio
 const g=canvas.getContext('2d')
 g.imageSmoothingQuality='high';g.drawImage(source,(540-width)/2,(810-height)/2,width,height)
 return canvas.toDataURL('image/webp',.89)
}
function readPhoto(file){
 if(!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error('请选择 PNG、JPG 或 WebP 图片。')
 if(file.size>16*1024*1024)throw Error('请选择不超过 16 MB 的图片。')
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(Error('图片读取失败，请重试。'))
  reader.readAsDataURL(file)
 })
}
function open(options={}){
 if(document.getElementById('foxCoverLab')?.open)return
 const {draw,onApply}=options,canDraw=typeof draw==='function'
 const d=details(options),c=options.cover||{}
 const images=presetImages.map(v=>({...v}))
 if(validPic(c.photo))images.unshift({photo:c.photo,paintStyle:Number.isInteger(c.paintStyle)&&paintStyles[c.paintStyle]?c.paintStyle:null,note:''})
 let typed=c.coverMode==='type',type=editionNo(c.typeStyle),index=c.photo==='paper'?1:0
 let style=images[index].paintStyle??2,run=null,saving=false
 const lab=document.createElement('dialog'),$=s=>lab.querySelector(s)
 lab.id='foxCoverLab';lab.setAttribute('aria-labelledby','labTitle')
 lab.innerHTML=`<div class="labShell">
 <div class="labDisplay">
   <div class="labBrand"><span>Susu<span>.</span></span> <b>THE COVER STUDIO</b></div>
   <div id="coverStage"></div><div id="editionCaption">
    ${square('prev','ChevronLeft','上一张')}<div aria-live="polite"></div>${square('next','ChevronRight','下一张')}
   </div>
 </div>
 <div class="labMain">
  <div class="smallrow"><h2 id="labTitle" tabindex="-1" autofocus>设计卡牌封面</h2>${square('close','X','关闭')}</div>
  <div class="labTabs" role="group" aria-label="封面类型">${button('ai','AI 绘图','WandSparkles')}${button('type','文字卡牌','Layers3')}</div>
  <label class="labHeading">封面标题<input id="skinTitle" maxlength="24" value="${esc(d.coverTitle)}" placeholder="${esc(d.title||'跟随模板名称')}" autocomplete="off"></label>
  <div id="labControls"></div>
  <div id="paintStatus" role="status"></div>
  <div id="labFooter"></div>
 </div></div>`
 const heading=$('#skinTitle'),area=$('#labControls'),status=$('#paintStatus'),foot=$('#labFooter')
 function cover(){
  const coverTitle=heading.value.trim()===d.title?'':heading.value.trim()
  if(typed)return {coverMode:'type',typeStyle:type,coverTitle}
  const {photo,paintStyle}=images[index]
  return {coverMode:'ai',photo,coverTitle,...(paintStyle==null?{}:{paintStyle})}
 }
 function stage(animate=false){
  d.coverTitle=heading.value.trim()
  const wing=(step,i)=>`<span class="wing wing${i}" aria-hidden="true">${typed?printFace(d,d.num,(editions.length+type+step)%editions.length):''}</span>`
  $('#coverStage').innerHTML=`<div class="labFan">${wing(-1,0)}${wing(1,1)}${face({...options,cover:cover()})}</div>`
  if(animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
   $('.foxFace').animate([{transform:'translateY(3%) rotateY(-74deg)',opacity:.6},{transform:'translateY(-2%) rotateY(4deg)',opacity:1,offset:.76},{transform:'none'}],{duration:340,easing:'ease-out'})
  const img=images[index],label=typed?editions[type].name:img.paintStyle==null?'本地图片':'AI 绘图 · '+paintStyles[img.paintStyle][0]
  const pad=n=>String(n).padStart(2,'0')
  $('#editionCaption div').innerHTML=`${label} <small>${pad((typed?type:index)+1)} / ${pad(typed?editions.length:images.length)}</small>`
 }
 function posters(){
  if(typed)$('#typeShelf').innerHTML=editions.map(({name},i)=>button('poster:'+i,
   `<span class="posterThumb">${printFace(d,d.num,i)}<i>${icon('Check')}</i></span><span>${name}</span>`,'','',`aria-pressed="${type===i}"`)).join('')
 }
 function actions(error=''){
  const busy=run&&run.kind==='draw'
  const instruction=canDraw?'仅将封面标题、分类、画风和描述发送给 Codex。':'当前未连接绘图模型。可复制指令到绘图工具，完成后导入图片，或直接选用现有封面。'
  status.innerHTML=error?`<span class="err">${esc(clip(error,150))}</span>`:run?(busy?'正在绘制封面…':'正在读取图片…'):typed?'':instruction
  const left=run?button('cancel','取消'+(busy?'绘制':'导入'),'X','btn'):typed?'<span>随标题自动排版</span>':
   canDraw?button('draw','重新绘制','WandSparkles','btn'):button('copy','复制绘图指令','Copy','btn')
  foot.innerHTML=left+button('apply',saving?'正在保存…':'使用这张封面','Check','btn primary',saving||run&&!typed?'disabled':'')
  const upload=$('[data-fox=upload]')
  if(upload)upload.disabled=!!run
 }
 function refresh(animate=false){
  for(const tab of lab.querySelectorAll('.labTabs button'))tab.setAttribute('aria-pressed',String(tab.dataset.fox===(typed?'type':'ai')))
  if(typed)area.innerHTML=`<div class="smallrow pickLine"><strong>选择版式</strong>${button('shuffle','抽一款','RefreshCw','link')}</div><div id="typeShelf"></div>`
  else{
   area.innerHTML=`<div class="smallrow pickLine"><strong>选择画风</strong>${button('upload','导入图片','FolderOpen','link')}<input type="file" accept="image/png,image/jpeg,image/webp" hidden></div>
   <div class="paintLooks">${paintStyles.map(([name],i)=>button('brush:'+i,`<span class="brush b${i}"></span>${name}`,'','',`aria-pressed="${i===style}"`)).join('')}</div>
   <label class="vision">画面描述 <span>选填</span><textarea maxlength="480" rows="3" id="paintNote" placeholder="不填时根据标题和分类构图。也可以写下你想看到的景物、色彩或氛围。">${esc(images[index].note)}</textarea></label>`
   $('#paintNote').oninput=e=>{images[index].note=e.target.value}
   $('input[type=file]').onchange=e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(file&&!run)loadImage(file)
   }
  }
  stage(animate);posters();actions()
 }
 function turn(step){
  if(typed)choose((type+editions.length+step)%editions.length)
  else{
   index=(index+images.length+step)%images.length
   style=images[index].paintStyle??style;refresh(true)
  }
 }
 function choose(i){
  type=i
  lab.querySelectorAll('#typeShelf button').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
  stage(true)
 }
 function request(){
  const title=heading.value.trim()||d.title,description=images[index].note.trim()
  if(!title&&!description){actions('先填一个封面标题，或写一句画面描述。');heading.focus();return}
  return {title,category:clip(options.category,24)||d.category,style:paintStyles[style].join('，'),description}
 }
 async function copy(){
  const data=request()
  if(!data)return
  const prompt=`为「${data.title||data.category}」绘制一张 2:3 竖版卡牌封面。分类为「${data.category}」。画风为${data.style}。${data.description}
上方 40% 保持明亮、干净，主体安排在下方。只输出画面，不加标题、文字、水印或边框。`
  try{
   await navigator.clipboard.writeText(prompt)
   if(!typed&&!run)status.textContent='绘图指令已复制。绘制完成后，点击「导入图片」。'
  }catch{
   if(typed||run||!lab.open)return
   status.innerHTML=`请手动复制绘图指令。<textarea aria-label="绘图指令" readonly>${esc(prompt)}</textarea>`
   $('textarea[readonly]').select()
  }
 }
 function cancel(){
  if(!run)return
  const old=run;run=null;clearTimeout(old.timer);old.controller.abort()
  actions()
 }
 async function loadImage(file){
  const data=file?null:request()
  if(!data&&!file)return
  const current={kind:file?'import':'draw',controller:new AbortController()},paintStyle=file?null:style
  run=current
  current.timer=setTimeout(()=>{if(run===current){cancel();actions(file?'图片读取超时，请更换图片。':'绘制超时，请重试。')}},file?30000:280000)
  actions()
  try{
   const result=file?await readPhoto(file):await draw(data,current.controller.signal)
   if(run!==current)return
   if(result?.error)throw Error(result.error)
   const photo=await previewPhoto(result?.image||result)
   if(run!==current||!lab.open)return
   images.unshift({photo,paintStyle,note:data?.description||''})
   index=0;style=paintStyle??style;run=null
   if(typed){
    actions()
    status.textContent='新封面已就绪，可切换到「AI 绘图」查看。'
   }else refresh(true)
  }catch(error){
   if(run===current){
    run=null
    actions(error.message||'无法获取图片，请重试。')
   }
  }finally{clearTimeout(current.timer)}
 }
 async function apply(){
  if(saving||run&&!typed)return
  cancel()
  saving=true;actions()
  $('.labShell').inert=true
  try{
   if(!onApply||await onApply(cover())===false)throw Error('封面未保存，请重试。')
   lab.close()
  }catch(error){
   saving=false;$('.labShell').inert=false
   actions(error.message||'封面未保存，请重试。')
  }
 }
 heading.oninput=()=>{stage();posters()}
 lab.onclick=e=>{
  e.stopPropagation()
  if(saving)return
  if(e.target===lab){
   const r=lab.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lab.close()
   return
  }
  const [act,n]=(e.target.closest('button[data-fox]')?.dataset.fox||'').split(':')
  if(act==='close')lab.close()
  else if(act==='type'||act==='ai'){typed=act==='type';refresh(true)}
  else if(act==='prev'||act==='next')turn(act==='prev'?-1:1)
  else if(act==='shuffle')turn(1+Math.floor(Math.random()*(editions.length-1)))
  else if(act==='poster')choose(+n)
  else if(act==='brush'){
   style=+n
   lab.querySelectorAll('.paintLooks button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===style)))
   actions()
  }else if(act==='apply')apply()
  else if(act==='cancel')cancel()
  else if(act==='upload'&&!run)$('input[type=file]').click()
  else if(act==='draw'&&canDraw&&!run)loadImage()
  else if(act==='copy')copy()
 }
 lab.onkeydown=e=>{
  e.stopPropagation()
  if(saving||e.target.matches('input,textarea')||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
 }
 lab.oncancel=e=>{if(saving)e.preventDefault()}
 lab.onclose=()=>{cancel();lab.remove()}
 document.body.append(lab)
 refresh();lab.showModal()
 return lab
}
return {open,face}
})()

// The inspiration skin shares the normal library, template editor and draft.
const foxStudio=(()=>{
 const sample={title:'销售业绩分析',category:'办公分析',place:'ChatGPT',format:'表格',seq:'09'};
 const coverInfo=c=>({title:c.title,category:c.category,place:c.cover?.place||'通用',format:c.cover?.format||'自动格式',seq:c.seq,cover:c.cover});
 function edit(info,onApply){
  foxCover.open({...info,onApply:c=>onApply({...c,place:info.place,format:info.format}),draw:foxDrawProvider()});
 }
 function design(){
  edit(sample,cover=>{
   sceneDesk.newCard(sample.category,{title:cover.coverTitle||sample.title,cover});
  });
 }
 function template(c){
  return foxCover.face(coverInfo(c));
 }
 function createButton(text,go,style){
  const b=btn(text,go,'foxOnly '+style);
  b.type='button';return b
 }
 const lab=createButton('',design,'labDisplay');
 const rail=make('aside',null,'foxRail');
 rail.dataset.deskSide='';rail.dataset.forSkin='pop';
 lab.setAttribute('aria-label','设计卡牌封面');
 lab.innerHTML=`<span class="labBrand"><span>Susu<span>.</span></span> <b>THE COVER STUDIO</b></span>
 <span class="originalStage"><span class="labFan">
 <span class="wing wing0 mini-cover" style="--x:0.17%;--y:0.47%;--c:#184939"></span>
 <span class="wing wing1 mini-cover" style="--x:66.61%;--y:99.53%;--c:#652d39"></span>
 <span class="cover displayFront" style="--x:33.39%;--y:99.53%;--c:#17392d">
 <span class="pic"></span><span class="serial">09 <i></i> <b>办公分析</b></span>
 <span class="name">销售业绩分析</span><span class="caption">ChatGPT · 表格</span>
 </span></span></span><span class="foxLink">设计卡牌封面</span>`;
 const draw=btn('抽一张灵感盲卡',()=>fillLibrary.blindDraw(),'outlined foxBlind');
 rail.append(lab,draw);
 $('guidePad').after(rail);
 document.querySelector('#catalog .catalogTools').append(
  createButton('模板工坊',()=>sceneDesk.workshop(),'outlined'),
  createButton('设计卡牌封面',design,'outlined blue'));
 return {edit:(c,apply)=>edit(coverInfo(c),apply),template};
})();

const deskStudio=(()=>{
function sketch(){
 let seed=3089;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const waves=[[138,107,87,82,95,64,40,64,80,66,53,68,111,132],[124,106,108,97,73,60,77,84,93,66,75,99,114,120],[138,116,103,112,99,81,93,99,89,78,65,53,98,121],[143,141,119,111,121,111,104,119,117,104,91,101,125,130]];
 const inks=['#cddfd3','#c1dbd0','#88b3a4','#508e7a'];let out='';
 waves.forEach((line,j)=>{
 const height=x=>{let n=x/50,i=Math.floor(n);return line[i]+(line[i+1]-line[i])*(1-Math.cos((n-i)*Math.PI))/2+Math.sin(x*.13+j)*2.2+Math.sin(x*.37)*1.2+rand()*2};
 let path='M0 145',trees='';for(let x=0;x<650;x++){const y=height(x);path+='L'+x+' '+y.toFixed(1);
 if(j>=2&&(x<248||x>440)&&rand()<.24){let h=rand()*(j===2?7:15)+1;trees+=`<path d="M${x-1.5} ${y+1}l1.5 -${h} 1.5 ${h}Z" fill="${inks[j]}" opacity=".65"/>`}}
 out+=`<linearGradient id="shade${j}" x2="0" y2="1"><stop stop-color="${inks[j]}"/><stop offset="1" stop-color="#fafaf5" stop-opacity=".35"/></linearGradient>${trees}<path d="${path}L650 145Z" fill="url(#shade${j})"/>`
 });
 for(let i=0;i<47;i++){let x=310+rand()*158,y=106+rand()*18;out+=`<path d="M${x} ${y}h${rand()*39}" stroke="#91b6a6" opacity=".3" stroke-width=".8"/>`}
 return `<svg class="hills" viewBox="0 0 650 146" aria-hidden="true"><circle cx="400" cy="63" r="28" fill="#edba76"/>${out}<g transform="translate(347 89)" fill="#426e63"><path d="M-5 25h39l-6 4H2z"/><path d="M12 0 10 23H-1zM15 5l13 18H15z" fill="#97704b"/></g><path fill="none" stroke="#558376" stroke-width="1.4" d="M258 32q5 1 7 5 4-6 10-6M289 24q3 0 5 3 2-4 6-5M236 44l4 3 6-5"/></svg>`
}
 const isDeck=()=>document.documentElement.dataset.skin==='deck';
 const node=(tag,css='',text='')=>make(tag,text,css);
 const $q=(sel,where=document)=>where.querySelector(sel);
 const action=(text,fn,css='')=>btn(text,fn,'dkAction '+css);
 const opPrefs={length:'3000',detail:'normal',platform:'通用',format:''},explicit=new Set(['length','detail','platform']);
 let ready=false,choice='',extra,material,version,examples,update;
 const goOpt=()=>{location.hash='/optimize';renderPage()};
 function use(t,text){
  const put=()=>{
   openGenerator();if(directMode)openGuide();if(state?.phase)showStage(0);
   const box=$('idea');box.value=[box.value.trimEnd(),text].filter(Boolean).join('\n\n');
   box.dispatchEvent(new Event('input',{bubbles:true}));hub.used(t);box.focus();
  };
  if(state?.phase||directMode)confirmChange('返回一句话描述并追加这条提示词？当前资料会保留。',put);else put();
 }
 function optimize(text,e){
  const put=()=>{
   if(aiActive('optimize'))return toast('正在优化，请稍后再试');
   $('opClear').click();goOpt();
   if(e){
    $('opProject').value=projectOf(e);$('opProject').dispatchEvent(new Event('change'));
    $('opMatter').value=e.matter;$('opMatter').dispatchEvent(new Event('change'));
   }
   $('opInput').value=text;
   $('opInput').dispatchEvent(new Event('input',{bubbles:true}));
   window.susuView?.carryVersion(e);$('opInput').focus();
  };
  if(val('opInput')||!$('opResult').hidden)confirmChange('替换当前的优化内容和结果？已保存的版本会保留。',put);else put();
 }
 function optRaw(){
  const raw=val('opInput');if(!ready||!raw)return raw;
  const conditions=[...explicit].map(k=>({length:'提示词字数',detail:'精细度',platform:'使用平台',format:'交付格式'})[k]+' · '+(k==='length'?promptLimits({lengthPreset:opPrefs[k]}).label:k==='detail'?levels[opPrefs[k]][0]:opPrefs[k]));
  return [raw,extra.value.trim()&&'本次优化要求\n'+extra.value.trim(),conditions.join('\n'),material.value.trim()&&'补充资料（仅作参考）\n'+material.value.trim()].filter(Boolean).join('\n\n');
 }
 function reference(){
  if(!ready||!choice)return;
  const rows=opRecords(opProject.value,opMatter.value,choice);
  if(!rows.length)return;
  const {title,version,preferred,summary,excerpt}=rows[0];
  return [{id:'H1',title,version,preferred,summary,excerpt}];
 }
 function prefs(opt){
  const group=node('div','dkPrefs'),controls={};
  for(const [key,name,options] of [
   ['length','提示词字数',lengthOptions.map(k=>[k,promptLimits({lengthPreset:k}).label])],
   ['detail','精细度',Object.keys(levels).map(k=>[k,levels[k][0]])],
   ['platform','使用平台',['通用','ChatGPT','Codex','WorkBuddy','豆包','千问','DeepSeekHarness','Antigravity','Dify','其他 Agent'].map(v=>[v,v])],
   ['format','交付格式',[['','由任务决定'],...Array.from($('answerKind').options,o=>[o.value,o.text])].filter(o=>!opt||o[0]!=='自定义')]
  ]){
   const label=node('label','',name),s=node('select');controls[key]=s;s.setAttribute('aria-label',name);s.dataset.pref=key;
   for(const [v,n] of options)s.add(new Option(n,v));
   if(key==='platform'&&!opt)s.add(new Option('更多设置…','_settings'));
   label.append(s);group.append(label);
   s.onchange=()=>{
    if(!opt&&s.value==='_settings'){sync();settingsDialog();return}
    if(opt){
     opPrefs[key]=s.value;
     if(key==='format'&&!s.value)explicit.delete(key);else explicit.add(key);
     clearAI('optimize');opPreview();return
    }
    if(key==='format'){
     $q('input[name=specific][value='+(s.value?'yes':'no')+']').checked=true;
     if(s.value)$('answerKind').value=s.value;
     const spec=$q('.dkSpec',group);spec.hidden=s.value!=='自定义'&&!val('answerSpec')||!s.value;
     if(!spec.hidden)spec.focus()
    }else savedSettings={...(state?.settings||savedSettings),[key]:s.value};
    if(state){if(key!=='format')state.settings={...savedSettings};invalidateIntake(state);state.invalid=true}
    markDirty();refreshSettings();
   }
  }
  if(!opt){
   const spec=node('textarea','dkSpec');spec.rows=2;spec.placeholder='写明交付格式，或粘贴格式示例';spec.setAttribute('aria-label','交付格式示例');
   spec.oninput=()=>{$('answerSpec').value=spec.value;markDirty()};group.append(spec);
  }
  function sync(){
   const set=opt?opPrefs:{...(state?.settings||savedSettings),format:fixedFormat()?$('answerKind').value:''};
   for(const k in controls){
    const s=controls[k];
    if(!Array.from(s.options).some(o=>o.value===set[k]))s.add(new Option(set[k],set[k]));
    s.value=set[k];
   }
   if(!opt){const spec=$q('.dkSpec',group);spec.value=$('answerSpec').value;spec.hidden=!set.format||set.format!=='自定义'&&!val('answerSpec')}
  }
  sync();return {group,sync};
 }
 function recent(){
  const section=node('section','dkRecent'),h=node('div','dkRecentTitle');
  h.append(node('h2','','最近编辑'),action('查看全部  ›',()=>$('history').click()));section.append(h);
  const used=new Set();
  for(const e of [...historyList].sort((a,b)=>b.created-a.created)){
   const m=getMatter(e.matter);
   if(!m||used.has(m.id)||!e.prompt?.text)continue;
   used.add(m.id);
   const row=node('div','dkEntry'),open=action('',()=>{$('history').click();renderPage();chooseMatter(m,e)},'dkName');
   open.innerHTML=icon('FileText');open.append(node('strong','',m.name),node('small','','V'+e.version));open.title=m.name;
   row.append(open,node('span','',projectName(m.project)),node('span','',labelOf(e)),action('复制',()=>copyText(e.prompt.text)),action('继续优化',()=>optimize(e.prompt.text,e)));
   section.append(row);if(used.size===3)break;
  }
  if(!used.size)section.append(node('p','','保存第一个版本后，就能在这里继续编辑。'));
  return section;
 }
 function init(){
  const gen=$('generatorPage'),opt=$('optimizePage'),pad=$('guidePad'),opBox=$q('.opBox',opt);
  const intake=$q('.intakeBar'),opScope=$q('.opScope'),compose=$q('.composeFoot');
  const direct=$('direct'),start=$('start'),formRow=node('div','dkFormRow');
  const formActions=$q('.directActions',direct);
  const entry=$('entryMode');
  $('newProject').setAttribute('aria-label','新建项目');
  intake.classList.add('dkModeBar');
  entry.classList.add('dkModes');
  for(const editor of [pad,direct,opBox,$('opResult')])editor.classList.add('dkEditor');
  const genPrefs=prefs(false),optSettings=prefs(true);
  const slots=[];
  function move(what,parent,anchor=null){
   const marker=document.createComment('desk');what.before(marker);parent.insertBefore(what,anchor);slots.push(()=>marker.replaceWith(what));
  }
  const head=node('div','dkHead'),title=node('h1'),path=node('div','dkPath');title.tabIndex=-1;
  const art=node('div','dkArt');art.innerHTML=sketch();
  head.append(title,path,art);
  $('opInput').placeholder='粘贴或输入要优化的提示词。';
  $('opInput').setAttribute('aria-label','要优化的提示词');
  const third=action('优化已有提示词',goOpt,'dkThird');
  third.setAttribute('aria-pressed','false');
  entry.append(third);
  const draftMenu=action('草稿',()=>studioFlow.menu(),'dkCite draftMenu');draftMenu.id='draftMenu';
  const genRef=action('引用历史',()=>$('vGenChoose').click(),'dkCite');
  const foot=node('div','dkFoot'),tryIt=action('试用示例',()=>{examples.hidden=!examples.hidden;if(!examples.hidden)examples.scrollIntoView({block:'nearest'})},'dkTry');
  examples=node('div','dkExamples');examples.hidden=true;foot.append(tryIt);
  // Optimization may be opened while an interview is paused. Keep its route controls
  // independent from showStage(), but derive the labels and actions from the same buttons.
  const opBar=node('div','dkModeBar'),opTabs=node('div','dkTabs dkModes');
  opTabs.setAttribute('role','group');opTabs.setAttribute('aria-label',entry.getAttribute('aria-label'));
  for(const source of entry.children){
   const b=action(source.textContent.trim(),()=>{if(source!==third){openGenerator();source.click()}});
   b.setAttribute('aria-pressed',String(source===third));opTabs.append(b)
  }
  opBar.append(opTabs);
  const templatePick=$q('.templatePick',intake),quick=$('quickTemplate');
  // Keep the existing template picker (including personal templates) in all three modes.
  const catalogue=new Option('浏览全部模板','__catalogue__');
  quick.add(catalogue,1);
  quick.addEventListener('input',event=>event.stopPropagation());
  quick.addEventListener('change',event=>event.stopPropagation());
  quick.addEventListener('change',event=>{
   if(quick.value!==catalogue.value)return;
   event.stopImmediatePropagation();quick.value=templateKey;$('templates').click();
  },true);
  extra=node('textarea','dkChange');extra.placeholder='这次想改什么？例如，只补充验收标准，保留原格式';extra.rows=1;extra.setAttribute('aria-label','本次优化要求');
  material=node('textarea','dkMaterial');material.placeholder='粘贴补充资料、对话或摘录';material.rows=3;material.hidden=true;material.setAttribute('aria-label','优化补充资料');
  for(const el of [material,extra])el.oninput=()=>{clearAI('optimize');opPreview()};
  const tools=node('div','dkTools'),chars=node('small');
  const count=()=>chars.textContent=[...$('opInput').value].length+' 字';
  $('opInput').addEventListener('input',count);
  const opDraftMenu=action('草稿',()=>studioFlow.menu(),'dkCite draftMenu');opDraftMenu.id='opDraftMenu';
  tools.append(opDraftMenu,action('添加资料',()=>{material.hidden=!material.hidden;if(!material.hidden)material.focus()}),
   action('引用历史',()=>{$('vOptChoose').click()}),chars);
  const helper=node('aside','dkBasis'),ref=node('div','dkReference');
  version=node('select');version.setAttribute('aria-label','参考版本');
  const refText=node('p'),refHead=node('h2','','优化依据');
  ref.append(node('b','','参考当前事项历史'),version,refText);
  const showVersion=()=>{
   const m=getMatter(opMatter.value),valid=m&&m.project===opProject.value;
   const rows=valid?familyOf(m).filter(e=>projectOf(e)===m.project&&e.prompt?.text?.trim()):[];
   version.replaceChildren(new Option('自动匹配',''));
   for(const e of rows)version.add(new Option('V'+e.version+(e.id===m.preferred?' · 常用':'')+'　'+labelOf(e),e.id));
   if(!rows.some(e=>e.id===choice))choice='';
   version.value=choice;version.hidden=!rows.length;
   const record=rows.find(e=>e.id===choice);
   $('opMatterLabel').hidden=opMatter.options.length<2;
   refText.textContent=record?opClip(record.prompt.text,240):!opProject.value?'选择参考项目和事项，查看可引用的版本。':rows.length?'默认参考常用版或最新版，也可指定其他版本。':'可从当前项目选择历史摘录。';
  };
  version.onchange=()=>{choice=version.value;clearAI('optimize');showVersion();opPreview()};
  for(const el of [$('opProject'),$('opMatter')])el.addEventListener('change',()=>{choice='';showVersion();opPreview()});
  $('vOptChoose').addEventListener('click',()=>{if(choice){choice='';showVersion();opPreview()}});
  const again=action('重置',()=>{$('opClear').click()},'dkReset'),tryOp=action('试用示例',()=>{const ex=$q('.vTry',opBox);ex.classList.toggle('dkVisible')});
  $('opClear').addEventListener('click',()=>{
   choice='';material.value=extra.value='';material.hidden=true;explicit.delete('format');
   Object.assign(opPrefs,{length:'3000',detail:'normal',platform:'通用',format:''});
   optSettings.sync();showVersion();count();opPreview()
  });
  const previous=node('aside','dkBefore'),beforeText=node('div','dkBeforeText');
  previous.append(node('h2','','优化前'),beforeText,action('返回修改',()=>{$('opResult').hidden=true;update();$('opInput').focus()}));
  const browse=$('library');const libHref=browse.getAttribute('href');
  const nav=()=>{browse.setAttribute('href',isDeck()?'#/library/community':libHref);

  };
  nav();
  const recentHost=node('div','dkLog');
  let last='';
  update=()=>{
   if(!ready)return;
   const isOpt=!opt.hidden,done=isOpt&&!$('opResult').hidden;
   const place=isOpt?done?'result':'op':!gen.hidden&&!$('start').hidden?'gen':!gen.hidden&&!$('direct').hidden?'form':'';
   if(last!==place){
    while(slots.length)slots.pop()();
    for(const n of [head,formRow,genRef,draftMenu,foot,genPrefs.group,examples,opBar,helper,extra,material,tools,optSettings.group,tryOp,again,previous,recentHost])n.remove();
    gen.removeAttribute('data-desk');opt.removeAttribute('data-desk');
    last=place;
    if(place){
     const root=isOpt?opt:gen;root.dataset.desk=place;
     title.textContent=isOpt?'把提示词改得更准确':'想让 AI 帮你做什么？';
     root.prepend(head);if(!isOpt&&$('privacyLine').parentNode===root)$('privacyLine').before(recentHost);else root.append(recentHost);
     if(isOpt)move(templatePick,opBar);
     if(!isOpt){
      const editor=place==='gen'?pad:direct;
      move($('projectBar'),path);
      move(intake,editor,editor.firstChild);
      // Keep status and retained fields below the switcher, even after restoring a draft.
      for(const line of [$('handoffStatus'),$('revisionBar')])move(line,editor,intake.nextSibling);
      if(place==='gen'){
       move($('retained'),pad,$('drop'));
       move($('again'),foot);move($('quickDraft'),foot);move($('generate'),foot);
       compose.append(genRef,draftMenu);pad.append(genPrefs.group,foot);
       root.insertBefore(examples,recentHost);move($q('.exampleTop',start),examples);move($('examples'),examples);
      }else{
       direct.before(formRow);move(direct,formRow);
       for(const side of start.querySelectorAll(':scope > #luckyDesk,:scope > [data-desk-side]'))move(side,formRow);
       move($('again'),formActions,$('directHint'));
       $q('.refs h2',direct).append(genRef,draftMenu);
      }
     }else if(done){
      move(opScope,path);$('opResult').prepend(opBar);
      opt.insertBefore(previous,recentHost);beforeText.textContent=$('opInput').value;
     }else{
      move(opScope,path);opBox.prepend(opBar);
      const actions=$q('.opActions',opBox);
      actions.before(extra,material,tools,optSettings.group);
      actions.prepend(tryOp,again);
      helper.append(refHead,ref);move($q('.opInfo',actions),helper);
      opt.insertBefore(helper,recentHost);
     }
    }
   }
   if(place){
    // resetDirect() can move the editor while we remain on the same tab.
    if(place==='gen'&&$('drop').parentNode===pad&&$('drop').nextElementSibling!==genPrefs.group)pad.insertBefore($('drop'),genPrefs.group);
    // A skin with a card rail uses that same column for the optimization context.
    // Wide writing skins keep the toolbar full width and the context inside the panel.
    if(isOpt){
     const side=done?previous:helper,editor=done?$('opResult'):opBox;
     const separate=isDeck()||!!$q('[data-desk-side][data-for-skin="'+document.documentElement.dataset.skin+'"]',start);
     if(separate&&side.parentNode!==opt)opt.insertBefore(side,recentHost);
     else if(!separate&&side.parentNode!==editor)editor.append(side)
    }
    recentHost.replaceChildren(recent());genPrefs.sync();optSettings.sync();count();
    if(isOpt)showVersion()
   }
  };
  ready=true;
  let pending=false;
  const changed=()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;update()})};
  const observer=new MutationObserver(changed);
  for(const el of [opt,gen,$('start'),$('direct'),$('opResult')])observer.observe(el,{attributes:true,attributeFilter:['hidden']});
  observer.observe($('opMatter'),{childList:true});
  observer.observe($('quickSettings').querySelector('span'),{childList:true});
  new MutationObserver(()=>{
   nav();update();fillLibrary.changeSkin();
   if(!opt.hidden&&$('opResult').hidden)opPreview()
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']});
  window.addEventListener('hashchange',changed);
  update();
 }
 if(!document.documentElement.dataset.susu5Link){document.addEventListener('DOMContentLoaded',init,{once:true});}
 return {use,optimize,optRaw,reference,
  draftOpt:()=>({extra:extra?.value||'',material:material?.value||'',prefs:{...opPrefs}}),
  applyDraftOpt:d=>{extra.value=d.extra;material.value=d.material;material.hidden=!d.material;Object.assign(opPrefs,d.prefs);if(opPrefs.format)explicit.add('format');else explicit.delete('format');opInput.dispatchEvent(new Event('input',{bubbles:true}));update?.()},
  refresh:()=>update?.()};
})();

// Keep the original controls and handlers. Restore every slot when leaving this desk.
(()=>{
 function ready(){
  const el=id=>document.getElementById(id),html=document.documentElement,page=el('historyPage');
  const tree=el('hmTree'),versions=el('hmVersions'),label=el('hmTitle'),path=el('hmPath');
  const filters=document.createElement('div'),topic=document.createElement('div');
  const project=document.createElement('small'),title=document.createElement('h2');
  filters.className='deskFilters';topic.className='deskTopic';topic.append(project,title);
  const undo=[];
  function move(node,target,anchor=null){
   const slot=document.createComment('');
   node.before(slot);target.insertBefore(node,anchor);undo.push(()=>slot.replaceWith(node));
  }
  function sync(){
   if(!undo.length||el('historyReader').hidden)return;
   const m=selectedEntry&&getMatter(selectedEntry.matter);
   if(!m)return;
   title.textContent=title.title=m.name;
   project.textContent=projectName(m.project)+'　/　'+familyOf(m).length+' 个版本';
   project.title=projectName(m.project);
   const list=el('historyList'),item=list.querySelector('[aria-pressed=true]');
   if(item&&list.scrollWidth>list.clientWidth){
    const x=item.getBoundingClientRect(),w=list.getBoundingClientRect();
    if(x.left<w.left||x.right>w.right)list.scrollLeft+=x.left-w.left-(w.width-x.width)/2;
   }
  }
  function update(){
   const active=html.dataset.skin==='deck'&&!page.hidden;
   if(active===!!undo.length)return;
   if(!active){
    for(const restore of undo.reverse())restore();
    undo.length=0;filters.remove();topic.remove();return;
   }
   const head=tree.querySelector('.hmHead');
   head.before(filters);path.before(topic);
   move(page.querySelector('.hmSearch'),filters);
   move(el('clientFilter'),filters);move(el('historyFilter'),filters);
   move(page.querySelector('.hmCounts'),tree);
   move(el('hmProject'),el('manageBar'));move(el('hmNew'),el('manageBar'));
   move(versions,label.parentNode,label);
   move(el('hmCompare'),path.parentNode,el('hmMoreBox'));
   move(el('hmPin'),versions);
   move(el('collectRecord'),page.querySelector('.hmFoot'),el('copyRecord'));
   sync();
  }
  const observer=new MutationObserver(update);
  observer.observe(html,{attributes:true,attributeFilter:['data-skin']});
  observer.observe(page,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(sync).observe(label,{childList:true});
  update();
 }
 if(!document.documentElement.dataset.susu5Link){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})();

// Scene books are ordinary prompt entries with a versioned, non-executable cover hint.
// Use the same disk transaction, snapshot and backup path as the rest of the library.
const sceneDesk=(()=>{
 const main=make('div'),pop=make('dialog'),host=document.getElementById('catalog')
 main.id='s5Cards';main.hidden=true
 host.before(main)
 pop.id='sceneDialog';pop.className='scene-dialog';pop.setAttribute('aria-labelledby','dlgName')
 document.body.append(pop)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const motion=()=>!reduced.matches
 const classicBack=make('button','← 返回场景卡盒','outlined')
 classicBack.type='button';classicBack.hidden=true;classicBack.onclick=()=>{classicMode=false;reconcile()}
 host.prepend(classicBack)
 let listing=false,classicMode=false
 const D={cards,liked,face:c=>face(c),back:c=>back(c),motion,detail,favorite}
 const stock={templates:[
 {
  "id": "t1",
  "title": "品牌故事",
  "category": "内容创作",
  "summary": "从一件真实小事讲清品牌为什么值得选择。",
  "art": 0,
  "body": "请为{{品牌名称}}写一篇面向{{目标读者}}的品牌故事。只使用以下可核实的素材：{{品牌资料}}。\n\n从一个具体场景切入，写清当时有人遇到了什么问题，团队做过怎样的选择，为此放弃了什么，最后给使用者带来怎样的变化。挑一个物件或动作贯穿首尾，通过细节让读者理解品牌的坚持。不要编造人物、对话、年份、销量或客户评价。\n\n交付一个标题和一篇约 400 字的正文。若缺少支撑核心情节的事实，先列出最需要补充的三个问题。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t2",
  "title": "销售月报",
  "category": "办公分析",
  "summary": "核对业绩口径，找出差额最大的团队和下一步动作。",
  "art": 1,
  "body": "请根据{{统计月份}}的{{销售明细}}，为{{汇报对象}}撰写销售月报。\n\n先检查金额单位、统计周期、重复记录和缺失值。按团队列出目标额、实际额、完成率、实际减目标的差额，按差额从低到高排列。合计完成率用实际总额除以目标总额，目标为零或缺失时标注无法计算，并说明合计口径。\n\n在表格前用三句话总结整体表现与主要差距。表后列出最值得跟进的三件事，每件写明数据依据、待核实原因和下一步动作，不把推测写成事实。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t3",
  "title": "课后反馈",
  "category": "学习成长",
  "summary": "把课堂观察写成家长读得懂、在家做得到的反馈。",
  "art": 2,
  "body": "你是任课老师。请依据{{课堂记录}}和{{本节目标}}，给{{学生称呼}}的家长写一段可以直接发送的课后反馈。\n\n先用课堂上的一个具体动作或者回答说明孩子做到了什么，区分独立完成与得到提示后完成。再指出一个仍需练习的地方，说明它对学习的影响。最后设计一个五分钟以内的家庭练习，写清家长怎么开头、孩子怎么回应、怎样判断有进步。\n\n保持温暖、平实，控制在 200 字内。不做同伴比较，不虚构成绩、对话或学习效果。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t4",
  "title": "脚本分镜",
  "category": "内容创作",
  "summary": "把创意拆成拍摄团队可以逐镜执行的画面清单。",
  "art": 5,
  "body": "请将{{脚本或创意}}改写为适合{{发布平台}}的分镜表，总时长为{{视频时长}}，可用素材为{{已有素材}}。\n\n先用一句话说明观众看完应记住什么。接着按镜号列出起止时间、景别、主体动作、镜头运动、旁白或同期声、字幕和转场。开头尽快出现有信息量的动作，中段用可见的细节推进，结尾回扣开场。\n\n标出已有素材、需补拍和可替代镜头。逐项核对时间连续、旁白能在时长内读完、所有镜头时长之和符合要求，避免凭空增加拍摄资源。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t5",
  "title": "项目复盘",
  "category": "办公分析",
  "summary": "区分可证实的偏差和待验证的原因，留下改进清单。",
  "art": 7,
  "body": "请以项目负责人的视角，对照{{原定目标}}和{{实际结果}}，结合{{项目过程记录}}撰写一份团队复盘。\n\n开篇概括最影响结果的一次决策。用表格对照预期、实际、偏差和证据，再还原两到三个关键节点，写清团队当时知道什么、做了什么以及后续影响。区分已证实的原因、可能解释和缺失信息，避免事后归咎个人。\n\n最后分别给出值得保留、应当停止、下次尝试的做法，为每条建议设置可观察的验收指标。资料中未给出的负责人和期限标为待确认。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t6",
  "title": "客户跟进",
  "category": "销售服务",
  "summary": "承接上次沟通的真实细节，提出一个轻量的下一步。",
  "art": 3,
  "body": "请参考{{上次沟通记录}}，围绕客户最关心的{{核心诉求}}，拟一条适合通过{{沟通渠道}}发送的跟进消息。\n\n先从对方实际提过的一件事说起，再用一句话说明我们能提供的具体帮助。若尚有疑虑，承认未解决的部分，并提出一个对方容易回答的问题。结尾只安排一个下一步动作，给客户保留调整或暂缓的空间。\n\n直接输出两版成稿，分别适合熟悉客户和初次接触的客户，每版不超过 120 字。不得捏造优惠、名额、截止日期或已经达成的约定。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t7",
  "title": "需求访谈",
  "category": "销售服务",
  "summary": "用真实经历和决策细节替代泛泛的意向调查。",
  "art": 4,
  "body": "请针对{{客户角色}}，围绕{{待验证的问题}}，设计一场时长约{{访谈时长}}的需求访谈。\n\n先列出最需要验证的两个假设及可能推翻它们的证据。再从客户最近一次遇到问题的经历切入，依次了解触发情境、当前处理方式、实际成本、决策参与者和更换方案的条件。每道主问题只问一件事，并提供一条根据回答深入追问的示例。\n\n用表格列出环节、用时、主问题、追问和观察重点。避免诱导客户认可产品。最后给出一份访谈后可直接填写的结论记录。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t8",
  "title": "海报文案",
  "category": "内容创作",
  "summary": "为同一张海报提供三种侧重点不同的文字方案。",
  "art": 6,
  "body": "请为{{活动主题}}设计三套海报文案。目标人群为{{受众}}，活动信息与不可更改的要求为{{活动资料}}。\n\n三套方案分别从观众面临的问题、可以获得的体验、值得记住的场景切入。每套输出一个不超过 12 字的主标题、一句补充信息、一组按阅读顺序排列的时间地点与参与方式，以及一个行动按钮文案。让标题在远处可辨，副标题补足信息，不重复主标题。\n\n最后推荐最适合目标人群的一套并用一句话解释。核对日期、价格、名额和参与条件，未知信息统一标为待补充。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t9",
  "title": "会议纪要",
  "category": "办公分析",
  "summary": "从讨论中拆出已定事项、待决分歧与责任分工。",
  "art": 0,
  "body": "请将{{会议原始记录}}整理为发给{{参会团队}}的会后纪要，会议主题是{{会议主题}}。\n\n先概括本次达成的结论，再分列已明确的决定、仍存在的分歧、需要补充的信息。将所有行动项整理成表格，字段包括任务、负责人、交付物、截止时间、依赖条件和验收方式。没有明确承诺的建议不得写成决定，未指定的责任人与日期写待确认。\n\n合并重复发言，保留影响决策的重要数字和条件。最后写一段不超过 100 字的群消息，提示成员优先核对哪些内容。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t10",
  "title": "学习路线",
  "category": "学习成长",
  "summary": "按真实可用时间安排练习、反馈与阶段验收。",
  "art": 1,
  "body": "我想掌握{{学习主题}}，目前的基础是{{已有基础}}，每周可以投入{{每周时间}}，最终希望能独立完成{{目标作品}}。请为我制定一份以作品为终点的学习计划。\n\n先从目标倒推必要能力，分清必须掌握和可以稍后学习的内容。按周安排一个核心问题、一项动手练习、一份可检查的成果和具体的自测方法。把复习与修改计入每周预算，给第一天安排一个可以马上开始的小任务。\n\n最后说明怎样根据自测结果决定继续、回顾或降低难度。避免列出无法核实的课程、书目和链接。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t11",
  "title": "错题诊断",
  "category": "学习成长",
  "summary": "定位推理中第一处偏差，用变式题验证是否真正理解。",
  "art": 5,
  "body": "请以耐心的辅导老师身份，根据{{原题}}、{{我的解题过程}}和{{学习阶段}}，帮助我找出最先出错的环节。\n\n逐步核对已有推理，先肯定正确的部分，再指出第一处偏差及其可能来源。区分概念误解、条件遗漏、计算失误和表达问题，证据不足时先问我当时为什么这样做。\n\n第一轮只给一个能让我继续思考的提示，等我回答后再决定是否补充示范。理解后出一道只改变一个关键条件的变式题，说明要检查的能力，暂时不要公布答案。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t12",
  "title": "合作提案",
  "category": "销售服务",
  "summary": "把客户需求、交付范围与验收条件整理成一页提案。",
  "art": 7,
  "body": "请把{{客户需求}}、{{可提供的服务}}和{{已知限制}}整理为一份给客户决策人阅读的一页合作提案。\n\n先用客户熟悉的语言概括当前问题和预期改善。用一张表逐项对应需求、服务动作、交付物、所需配合与验收条件。清楚区分本次包含的内容、需要另行评估的内容，以及尚未确认的前提。遇到资料矛盾时单独指出，不自行补上价格或工期。\n\n最后提出一次低成本的验证方案，说明试行范围、判断依据和双方下一步需要确认的事项。全文克制具体，避免承诺无法验证的收益。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t13",
  "title": "需求取舍",
  "category": "产品设计",
  "summary": "找出这一版必须做的功能，也说清推迟什么。",
  "art": 5,
  "body": "请围绕{{本期目标}}，从{{候选需求}}中选出值得优先投入的功能。可用资源和上线限制为{{资源限制}}。\n\n先把每项需求还原成用户遇到的具体困难，再与本期目标逐一对照。合并解决同一问题的需求，标出前后依赖。用表格分成这次做、以后做和暂不做三组，每项写一条理由和一个放弃它的代价。\n\n最后提出可独立交付的最小方案，并说明什么新证据会改变排序。缺少工期或用户反馈时列为待确认，避免自行估算成确定结论。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t14",
  "title": "空白页引导",
  "category": "产品设计",
  "summary": "让第一次打开空白页面的人知道下一步点哪里。",
  "art": 0,
  "body": "请为{{页面名称}}设计空白状态。用户来这里想{{用户目标}}，页面目前提供{{可用操作}}。\n\n分别考虑第一次使用、筛选没有结果、内容已清空三种原因。每种情况写出页面标题、一句解释、一个主按钮及点击后的去向。标题说清发生了什么，解释告诉用户还可以做什么，按钮用动词开头且不超过六个字。\n\n把三种状态并排列成表格。当前功能无法恢复内容时，明确写出可走的替代路径。对无法区分的状态共用中性文案，别暗示数据已丢失。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t15",
  "title": "流程减步",
  "category": "产品设计",
  "summary": "沿着用户的操作路径，找出可以少点几次的地方。",
  "art": 4,
  "body": "请以{{使用者}}完成{{具体任务}}为主线，检查{{操作步骤}}中所有关键环节。需要保留的限制是{{必须遵守的限制}}。\n\n把输入、选择、等待和确认分别列出，指出哪些信息反复索取，哪些选择可以延后，哪些步骤缺了必要反馈。给出一条简化后的操作路径，每步只保留一个主要动作，并说明用户看到什么才知道可以继续。\n\n用前后对照表列出删改理由。保留涉及授权或不可逆操作的必要确认，最后补上中途退出后如何继续。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t16",
  "title": "故障排查",
  "category": "技术开发",
  "summary": "把模糊的报错变成有先后顺序的排查清单。",
  "art": 7,
  "body": "请依据{{运行环境}}、{{已脱敏的错误信息}}和{{最近改动}}，帮我排查{{异常现象}}。\n\n先还原异常发生前后的顺序，分清可以直接观察到的事实和仍待验证的推测。从成本低、可逆的检查开始，最多给出三个可能原因。逐一列出支持线索、相反证据、下一项检查以及看到什么结果应转向另一条路径。\n\n最终输出一份值班同事能照着走的清单。优先只读检查，避免索取凭据或完整日志。必要信息不足时，指出最有助于缩小范围的一条补充信息。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t17",
  "title": "接口交接",
  "category": "技术开发",
  "summary": "让接入方了解字段含义、失败处理和变更风险。",
  "art": 4,
  "body": "请把{{接口说明}}和{{脱敏请求与响应}}整理成一份给{{接入团队}}使用的接口交接文档。\n\n开头说明这个接口何时调用、调用成功会得到什么。按请求和响应分别列出字段名称、类型、是否必填、单位、空值含义及来源。再整理常见失败情况，逐项说明调用方可采取的处理动作，特别标注重复提交可能带来的影响。\n\n原文与样例冲突之处单独列出，缺失的错误码和重试策略标为待核实。结尾给出联调前双方各需确认的事项。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t18",
  "title": "上线计划",
  "category": "技术开发",
  "summary": "把发布步骤、观察信号和回退条件整理在一起。",
  "art": 1,
  "body": "请为{{变更内容}}制定一份上线计划。发布环境及时间窗口为{{发布条件}}，可以观察到的信号有{{监控指标}}，已有回退方式为{{回退方案}}。\n\n按上线前准备、小范围发布、扩大范围、完成核对四个阶段列出行动清单。每一步说明责任角色、预期现象和暂停条件。特别指出涉及数据格式变更、旧版本兼容和无法直接撤销的环节。\n\n另附一段异常时可发送的团队通知。没有依据的阈值或负责人留待确认，仅输出计划，保留人工决策点。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t19",
  "title": "活动策划",
  "category": "市场运营",
  "summary": "从参与者的第一眼到活动结束，排好每个关键动作。",
  "art": 4,
  "body": "请为{{目标人群}}设计一场以{{活动目标}}为目的的活动。可以使用的渠道和资源为{{可用资源}}，时间与预算限制为{{执行限制}}。\n\n先写一句参与者愿意加入的理由，再按看到邀请、决定参加、完成互动、活动后跟进四步，分别列出参与者动作、运营准备和最可能中断的原因。设计一个资源不足时也能执行的简化方案。\n\n最后选出一个衡量目标的核心指标，写明计算方法与数据来源。对奖品、时间和权益只使用已确定的信息。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t20",
  "title": "选题日历",
  "category": "市场运营",
  "summary": "把一个月的内容排成有连续感的发布计划。",
  "art": 6,
  "body": "请围绕{{内容主题}}，为{{发布平台}}上的{{读者群体}}安排四周选题。我每周能投入的时间及现有素材是{{创作资源}}。\n\n每周聚焦一个读者经常遇到的难题，四周之间有自然递进。按可用资源决定发布频率，逐篇给出暂定标题、开头要回答的问题、可复用素材和读者看完能做的事。标清哪些选题需要补充采访或证据。\n\n最后挑出最值得先做的一篇，给出三段式提纲。避免用未经证实的热度或平台规则为排期背书。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t21",
  "title": "社群唤醒",
  "category": "市场运营",
  "summary": "给沉默的社群设计一次容易参与的轻量互动。",
  "art": 3,
  "body": "请结合{{社群主题}}、{{成员加入的目的}}和{{近期互动情况}}，设计一次不打扰成员的社群互动，遵守{{社群约定}}。\n\n从成员可以随手回答的问题切入，写出一段可直接发布的开场白，控制在八十字内。接着分别准备有人分享经验、只有简短回应、暂时无人回答时的接话方式。每条回复都要对前一条消息有实际回应。\n\n最后给出收尾消息和一条下次选题建议。避免点名催促、假造群友对话或许诺未经确认的福利。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t22",
  "title": "封面构图",
  "category": "视觉创意",
  "summary": "用同一主题做三种缩小后依然清楚的封面。",
  "art": 6,
  "body": "请为{{作品主题}}设计三种封面构图，展示位置及比例为{{展示规格}}，需要出现的文字和元素为{{必备内容}}，视觉偏好是{{风格要求}}。\n\n分别尝试主体特写、大面积留白和前后景叙事。每种方案写清第一眼看到什么、主体占比、光线方向、文字区域及色彩对比。考虑小尺寸展示时哪些细节会丢失，给出可以删去的元素。\n\n最后推荐一种构图，并把它写成插画师能直接执行的画面描述。原有标题保持原文，文字排版要求单独列出。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t23",
  "title": "品牌配色",
  "category": "视觉创意",
  "summary": "把品牌气质转成有使用分工的配色方案。",
  "art": 5,
  "body": "请根据{{品牌关键词}}和{{应用场景}}设计两套气质不同的配色方案。必须沿用的品牌色及限制是{{既有规范}}。\n\n每套方案给出主色、辅助色、背景色、正文色和强调色的十六进制色值，写明各自适合的使用位置。用同一个具体页面举例，说明标题、正文、主按钮和提示信息如何分配颜色。\n\n对比两套方案在小屏、暗光和灰度模式下的辨识风险，补充图标或文字提示建议。标明哪些色值需要进一步验证可读性，避免声称已经通过检测。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t24",
  "title": "摄影清单",
  "category": "视觉创意",
  "summary": "把模糊的拍摄想法拆成现场可执行的镜头。",
  "art": 0,
  "body": "我要拍摄{{拍摄对象}}，照片用于{{使用场景}}。可用场地、时间和设备为{{拍摄条件}}，希望传达{{画面情绪}}。\n\n请按现场布置成本由低到高列出六个镜头，覆盖环境、主体和关键细节。每个镜头写清景别、机位、主体动作、光线方向和背景整理重点。说明照片后续裁切时需要预留的空间。\n\n挑出时间紧张时优先完成的三个镜头。若自然光不足或场地拥挤，分别给出无需新增设备的替代拍法，避免依赖未提供的道具。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t25",
  "title": "岗位说明",
  "category": "人力资源",
  "summary": "把笼统的招聘需求写成候选人读得懂的岗位说明。",
  "art": 2,
  "body": "请把{{岗位名称}}的招聘需求整理为一份可供发布前审阅的说明。团队希望解决{{业务问题}}，日常工作和协作关系为{{工作内容}}，已确认的条件有{{岗位条件}}。\n\n先用两句话讲清岗位价值，再用具体动词列出核心职责及可观察的交付结果。将任职要求分成必须具备和可入职后学习两类，每项说明它支持哪项工作。\n\n删去无法衡量的空话，避免与岗位无关的个人条件。薪资、地点或福利信息缺失时单列待确认项，保留原有承诺的适用范围。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t26",
  "title": "入职首周",
  "category": "人力资源",
  "summary": "让新同事知道每天学什么、找谁问、交付什么。",
  "art": 1,
  "body": "请为刚加入{{团队}}的{{岗位}}安排入职第一周。新人已经掌握{{已有经验}}，团队目前能提供{{可用支持}}。\n\n先列出上手前必须具备的资料、工具和最小必要权限，再按五个工作日设计计划。每天只设一个核心目标，搭配一项可独立完成的小任务，写明可以请教的角色、当天产出和如何确认已经学会。\n\n在第三天和第五天各安排一次简短交流，给出具体提问。若权限未开通或指导人临时缺席，提供不依赖内部敏感资料的备选任务。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t27",
  "title": "成长面谈",
  "category": "人力资源",
  "summary": "用具体工作片段开启一次有行动结果的沟通。",
  "art": 7,
  "body": "我准备围绕{{成长目标}}开展一次一对一面谈。请根据{{近期工作观察}}和{{双方约定}}，拟一份对话提纲。\n\n从一件容易回忆的具体事情开始，分开写出实际行为、可观察的影响和仍需了解的背景。准备三句开放式问题，让对方先讲自己的判断。对双方看法一致和存在分歧的情况，各给出一句自然的回应。\n\n最后拟定一项可以共同尝试的改进动作，明确需要的支持和下次回顾时看什么。避免对性格或动机下结论，不替对方承诺。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t28",
  "title": "竞品对照",
  "category": "商业研究",
  "summary": "按同一任务比较产品，区分已知差异和证据缺口。",
  "art": 1,
  "body": "请围绕{{用户任务}}，依据{{产品资料}}比较{{待比较产品}}，结论用于{{决策用途}}。\n\n先说明资料覆盖的版本、时间和适用范围。选出影响任务完成的五个关键维度，用同一口径制作对照表。每个判断附上简短的原文依据或资料位置，资料未提及的功能标为未知。遇到套餐、地区或计价周期不同的情况，写明可比条件。\n\n最后指出两个真正影响选择的差异，以及一个值得亲自体验确认的问题。证据不足时保留判断，避免强行排名。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t29",
  "title": "机会筛选",
  "category": "商业研究",
  "summary": "为几个业务想法找出最值得先验证的假设。",
  "art": 5,
  "body": "请帮我从{{机会清单}}中选出值得先验证的方向。已有用户线索是{{用户反馈}}，可投入的资源是{{资源上限}}。\n\n逐项说明谁在什么情况下遇到困难、目前怎样解决、现有方案还留下什么问题。把有原始反馈支持的判断和团队推测分开。比较需求出现频率、切换成本、触达难度和验证代价，依据不足的格子留空。\n\n推荐一个优先方向，设计一次低成本验证，写明应观察的真实行为、可能推翻判断的信号和暂停条件。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t30",
  "title": "行业速读",
  "category": "商业研究",
  "summary": "从厚资料中提炼真正会改变决策的变化。",
  "art": 4,
  "body": "请从{{行业资料}}中提取与{{研究问题}}直接相关的变化，整理成给{{阅读对象}}的一页简报。\n\n按影响程度选出最多三条发现。每条写清发生了什么、依据来自哪份资料、可能影响哪类参与者。涉及数字时一并保留单位、统计周期和样本范围。若不同来源结论相反，先比较口径，再说明分歧可能从哪里产生。\n\n结尾列出一个可以立即采取的行动和两个值得继续追踪的信号。对超出资料范围的趋势判断标明假设，避免把预测写成事实。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t31",
  "title": "详情页改写",
  "category": "电商运营",
  "summary": "把商品参数变成买家能够核对的使用价值。",
  "art": 3,
  "body": "请为{{商品名称}}改写详情页，主要面向{{目标买家}}。可核实的商品资料为{{商品参数}}，需要提前说明的限制有{{使用边界}}。\n\n从买家选购时最容易犹豫的问题切入，给出首屏标题和一句简短说明。再按使用场景组织三段正文，每段包含一个具体需求、一项可核实的参数及其实际意义。对尺寸、兼容性或使用条件等可能造成误购的信息单独提示。\n\n最后写出三个购买前常见问答。原始资料里没有的功效、销量和对比结论均不添加。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t32",
  "title": "退货归因",
  "category": "电商运营",
  "summary": "从退货留言里找到可以提前消除的误解。",
  "art": 7,
  "body": "请根据{{脱敏退货记录}}、{{商品说明}}和{{统计范围}}，整理一份退货原因分析。\n\n先辨认重复记录及描述不足的条目。按买家实际表达的问题建立分类，每条记录只计一个主要原因，其他问题作为补充标签。列出各类数量、占比、代表性表述和判断依据，说明占比使用的分母。缺少总成交量时只分析退货构成。\n\n区分详情页可以解释的问题与需要商品或物流团队核实的问题。优先推荐两项调整，并说明调整后如何观察效果。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t33",
  "title": "直播讲解",
  "category": "电商运营",
  "summary": "按买家提问的顺序安排一段可演示的直播讲解。",
  "art": 0,
  "body": "请为{{商品资料}}中介绍的商品编写一段直播讲解，面向{{观众群体}}，时长控制在{{讲解时长}}，可以现场展示{{演示内容}}。\n\n先用一个真实使用场景开场，再依次回答适合谁、怎样使用、选购前要核对什么。把讲解整理成时间、主播口播、镜头动作三列，预留展示细节和回应评论的时间。每段口播尽量用自然短句。\n\n最后准备两个容易被追问的问题和回答。对未确认的价格、库存与售后承诺给出核实路径，避免制造虚假紧迫感。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t34",
  "title": "周末微旅行",
  "category": "生活规划",
  "summary": "在时间和预算内，留出可以慢慢走的一段路。",
  "art": 0,
  "body": "请用{{候选地点和交通信息}}安排一次周末短途出行。出发和返回时间为{{时间范围}}，同行人的偏好与限制为{{同行需求}}，预算为{{预算上限}}。\n\n选择一个主要目的地，搭配一个可随时放弃的停靠点。按出发、游览、用餐、返程列出安排，标明交通衔接、休息留白和最迟返程节点。费用分成已知金额和待核实项目。\n\n再给出下雨或明显晚点时的简化方案。资料没有覆盖的营业时间、班次和票价统一列入出发前核对清单。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t35",
  "title": "搬家倒排",
  "category": "生活规划",
  "summary": "把搬家前后的杂事按先后依赖排好。",
  "art": 2,
  "body": "请根据{{搬家日期}}、{{两处住所的交接安排}}、{{大件与易碎物品}}及{{可用人手}}，倒排一份搬家清单。\n\n从交钥匙和入住当天往前推，标出必须提前预约、需要等待他人确认和可以独自完成的任务。按阶段列出最晚完成时间、前置条件、负责角色和完成标志。给纸箱设计简单编号，让人看一眼就知道搬到哪个房间。\n\n最后列出第一晚要随身带的物品，以及搬运延误时应优先保住的三件事。未确认的物业规则标为待询问。",
  "personal": false,
  "version": 1
 },
 {
  "id": "t36",
  "title": "兴趣练习表",
  "category": "生活规划",
  "summary": "把一直想学的爱好拆成一周能完成的小作品。",
  "art": 6,
  "body": "我想练习{{兴趣项目}}，目前的基础是{{已有基础}}，一周能利用的时间和工具是{{可用条件}}。我希望最终做出{{想完成的作品}}。\n\n请把作品缩小到七天内可以完成的版本，再按制作顺序安排练习。每天只练一个动作，写明开始前要准备什么、练到什么程度可以停、怎样把当天的成果接到第二天。安排一次回看和修改，保留一天机动时间。\n\n最后提供一个忙碌日也能完成的五分钟练习，以及三个可以自己观察的进步信号。",
  "personal": false,
  "version": 1
 }
]}
// Order and appearance are independent of shelf capacity. New categories come from the
// saved templates themselves, so existing prototype records need no migration.
const sceneThemes=[
 ['内容创作',0,'PenLine','#30604f','#244f43'],
 ['办公分析',1,'ChartNoAxesCombined','#305169','#284d65'],
 ['销售服务',3,'MessagesSquare','#813f35','#78382e'],
 ['学习成长',2,'BookOpen','#765831','#775225'],
 ['产品设计',5,'Lightbulb','#574466','#514461'],
 ['技术开发',7,'ListTree','#344760','#2c405d'],
 ['市场运营',4,'Target','#24615e','#1d504a'],
 ['视觉创意',6,'Clapperboard','#864d3c','#714535'],
 ['人力资源',2,'UserRound','#485c40','#3c512f'],
 ['商业研究',1,'Compass','#3e4a68','#394261'],
 ['电商运营',3,'Folders','#864442','#7d3e32'],
 ['生活规划',0,'NotebookPen','#6a5737','#6a4c29']
].map(([name,art,sign,color,cloth])=>({name,art,sign,color,cloth}))
const sceneTheme=category=>{
 const fixed=sceneThemes.find(t=>t.name===category)
 if(fixed)return fixed
 const code=Array.from(category||'其他').reduce((n,x)=>(n*31+x.codePointAt(0))>>>0,0)
 const t=sceneThemes[code%sceneThemes.length]
 return {...t,art:null,sign:'Layers3',name:category}
}
function sceneOptions(current=''){
 const names=[...sceneThemes.map(t=>t.name),...stock.templates.map(t=>t.category),...personalCards().map(t=>t.category).reverse(),current,'其他']
 return [...new Set(names.filter(Boolean))]
}
const distinctScene=value=>{
 const key=s=>s.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'')
 return sceneOptions().find(n=>key(n)===key(value))||value
}


const $=(q,el)=>el?el.querySelector(q):pop.querySelector(q)||main.querySelector(q),$$=(q,el=main)=>[...el.querySelectorAll(q)]
const esc=s=>String(s??'').replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]))
const icon=n=>n?`<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`:''
const btn=(k,t,ic='',cls='btn',extra='')=>`<button data-act="${esc(k)}" class="${cls}" ${extra}>${icon(ic)}${t}</button>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const colors=['#102c27','#122737','#0c3329','#441e22','#083130','#281f43','#28392e','#152538']
const options=(a,v)=>a.map(s=>`<option ${s===v?'selected':''}>${esc(s)}</option>`).join('')
const artNames=['羽笔','远航','白鹿','秋狐','灯塔','观星','云鹤','时光']
const codeOf=c=>Number.isInteger(c.art)&&colors[c.art]?c.art:0
const validImg=s=>typeof s==='string'&&/^data:image\/(?:png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(s)
const frame6=`<svg class="arcFrame" viewBox="0 0 300 450" preserveAspectRatio="none" fill="none" stroke="#f2ce89" aria-hidden="true">
 <rect x="6" y="6" width="288" height="438" rx="11" stroke-width="1.3"/>
 <path stroke-width=".7" d="M35 12H265q0 23 23 23v380q-23 0-23 23H35q0-23-23-23V35q23 0 23-23Z"/>
 ${repeat(4,i=>`<g transform="translate(${i%2?300:0},${i>1?450:0}) scale(${i%2?-1:1},${i>1?-1:1})" fill="#f3d285" stroke-width=".6"><path d="M12 13Q26 13 26 26Q13 26 12 13ZM16 31q18 0 16-17q6 21-16 17Z"/><circle cx="26" cy="12" r="2"/><circle cx="12" cy="26" r="2"/></g>`)}
 </svg>`
function face(c){
 if(c.cardKind==='template')return volumeFace(c)
 const i=codeOf(c),a=validImg(c.photo),typed=c.print===true
 const title=c.heading||c.title||'未命名',n=Array.from(title).length
 const num=['I','II','III','IV','V','VI','VII','VIII'][i],ver=c.version>0?'V'+c.version:''
 const art=typed?`<svg class="arcPrint" viewBox="0 0 300 450" fill="none" stroke="#eec680"><circle cx="150" cy="107" r="23" fill="#f0d092"/><path d="M45 324H255M45 331H255M45 338H255"/>${repeat(60,j=>`<path transform="rotate(${j*6} 150 107)" d="M150 78V${j%3===0?52:62}"/>`)}${repeat(13,j=>`<path d="M16 ${289+j*4}C90 ${213+j*5} 175 ${373-j*2} 284 ${248+j*7}" stroke-width=".8"/>`)}</svg>`:`<span class="arcArt ${a?'photo':''}" style="${a?'background-image:url('+c.photo+')':''}"></span><span class="arcVignette"></span>`
 return `<span data-kind="prompt" class="arcFace${c.cardKind==='prompt'?' prompt-cover':''}${typed?' print':''}" style="--ax:${.17+(i%4)*33.22}%;--ay:${i>3?99.5:.5}%;--paint:${colors[i]}">${art}${frame6}<span class="arcNum">${c.cardKind==='prompt'?icon('PenLine')+'提示词':num}</span><span class="arcTitle" style="font-size:${typed?Math.min(18,145/Math.min(n,12)):Math.min(11.5,80/Math.min(n,14))}cqw">${esc(title)}</span><span class="arcKind">${esc(c.category||'灵感')+(ver?' · '+esc(ver):'')}</span></span>`
}
const back=c=>c?.cardKind==='template'?volumeBack(c):'<span class="arcBack" data-kind="prompt" aria-hidden="true"></span>'
// A category-bound bookplate for templates. It keeps the creator's illustration,
// uploaded photo or typeset cover while the book itself identifies the object.
const cloth=c=>sceneTheme(c.category).cloth
const binding='<span class="vol-spine" aria-hidden="true"><i></i></span>'
function volumeBack(c){
 return `<span class="arcBack volume" data-kind="template" aria-hidden="true" style="--cloth:${cloth(c)}">${binding}<span class="vol-inlay"><i>${icon('BookOpen')}</i></span></span>`
}
function volumeFace(c){
 const i=codeOf(c),photo=validImg(c.photo),type=c.print===true
 const title=c.heading||c.title||'未命名',n=Array.from(title).length
 const fields=slotNames(c.body).length
 const art=type?`<svg class="vol-sun" viewBox="0 0 200 220" stroke="currentColor" fill="none" aria-hidden="true">
  ${repeat(32,j=>`<path transform="rotate(${j*11.25} 100 110)" d="M100 74V${j%2===0?35:56}"/>`)}
  <circle cx="100" cy="110" r="29" stroke-width="1.5"/><circle cx="100" cy="110" r="24" fill="currentColor"/>
  </svg>`:`<span class="arcArt${photo?' photo':''}"${photo?' style="background-image:url('+c.photo+')"':''}></span>`
 const scale=n<=6?11.6:n<=12?9.6:7.7
 return `<span class="arcFace volume${type?' vol-print':''}" data-kind="template" style="--cloth:${cloth(c)};--ax:${.17+(i%4)*33.22}%;--ay:${i>3?99.5:.5}%;">${binding}
  <span class="vol-top">${icon('BookOpen')}模板</span>
  <span class="vol-picture" aria-hidden="true"><span class="vol-window">${art}</span></span>
  <span class="vol-name" style="--size:${scale}cqw"><span>${esc(title)}</span></span>
  <span class="vol-caption">${esc(c.category||'场景')}<i></i>${fields?fields+' 个填空':'直接使用'}</span>
 </span>`
}

const token6=/(?<!\{)\{\{([^{}\r\n]{1,64})\}\}(?!\})/gu
const slotNames=text=>[...new Set([...(text||'').matchAll(token6)].map(m=>m[1].trim()).filter(Boolean))]
let activeDetail,draftDetail
function detail(c){
 activeDetail=c
 const vars=slotNames(c.body)
 const fields=vars.map((name,i)=>`<label class="fbox">${esc(name)}<input data-slot="${i}" placeholder="填写${esc(name)}" autocomplete="off"></label>`).join('')
 modal(c.title,`<div class="popgrid"><div><div class="popcover">${foxOn()?foxStudio.template(c):face(c)}</div></div><div><p class="hint6">${esc(c.summary||c.category)}</p>${fields}<div id="readBody" class="preview6"></div></div></div>
 <div class="poprow">${btn('d-fav',liked(c)?'已收藏':'收藏','Star','link')}${btn('d-use','带入生成','WandSparkles')}${btn('d-copy','复制提示词','Copy','btn primary')}</div>`,true)
 const inputs=$$('[data-slot]',pop)
 const update=()=>{draftDetail=c.body.replace(token6,(all,k)=>inputs[vars.indexOf(k.trim())]?.value.trim()||all);$('#readBody').textContent=draftDetail}
 inputs.forEach(el=>el.oninput=update);update()
}

const spread=(()=>{
 const s={first:0,tab:0,group:'',q:'',expanded:false}
 const byTheme=c=>sceneTheme(c.category)
 let root,all=[],groups=[],items=[],available=[],events=null,lastDraw='',drawToken=0
 const actionBtn=(k,t,i='',css='',a='')=>btn('sp-'+k,t,i,css,a)
 const pressed=x=>'aria-pressed="'+Boolean(x)+'"'
 const label=t=>'aria-label="'+esc(t)+'" title="'+esc(t)+'"'
 const sets=()=>[['全部',()=>true],['我的模板',c=>c.personal],['精选模板',c=>!c.personal],['收藏',D.liked]]
 const vars=c=>slotNames(c.body)
 const star=(c,i)=>actionBtn('fav-'+i,'','Star','tool6 shelf-star',label((D.liked(c)?'取消收藏':'收藏')+' · '+c.title)+' '+pressed(D.liked(c)))
 function data(){
  all=D.cards()
  const keywords=s.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const scope=all.filter(sets()[s.tab][1])
  available=scope.filter(c=>{
   if(!keywords.length)return true
   const text=[c.title,c.category,c.summary,c.body].join(' ').toLocaleLowerCase()
   return keywords.every(x=>text.includes(x))
  })
  const inScope=new Set(scope.map(c=>c.category))
  if(!inScope.has(s.group))s.group=''
  groups=sceneOptions().filter(n=>n&&inScope.has(n))
  items=available.filter(c=>!s.group||s.group===c.category)
 }
 function tabs(){
  $('.s-tabs',root).innerHTML=sets().map(([title,select],i)=>actionBtn('tab-'+i,esc(title)+(i<2?' <small>'+all.filter(select).length+'</small>':''),'','s-tab',pressed(s.tab===i))).join('')+actionBtn('classic','经典示例','','s-tab')
 }
 function head(){
  return `<div class="s-head"><h1>场景模板</h1>
   <div class="s-tabs" aria-label="模板范围"></div>
   <div class="s-actions"><label class="sp-search">${icon('Search')}<input type="search" autocomplete="off" aria-label="搜索标题或内容" maxlength="120" placeholder="搜索标题或内容" value="${esc(s.q)}"></label>
    ${actionBtn('create','新建模板','Plus','btn')}</div></div>`
 }
 function noResults(){
  const filtered=s.group||s.q
  const text=filtered?'没有符合条件的内容':s.tab===1?'还没有自己的模板':'还没有收藏模板'
  return `<div class="s-none">${icon('BookOpen')}<h3>${text}</h3>${actionBtn('reset',filtered?'清空筛选':'浏览全部模板',filtered?'RotateCcw':'ArrowRight','link')}</div>`
 }
 function render(){
  reset()
  root=document.createElement('section');root.className='shelf template-desk'
  root.innerHTML=head()+`<div id="caseShelf" aria-label="分类卡盒"></div><section class="catalogue" id="templatesList"><div id="caseBar"></div><div id="casesGrid"></div></section>`+
   actionBtn('top','','ArrowRight','s-to-top',label('回到顶部')+' hidden')
  main.replaceChildren(root)
  const input=$('.sp-search input',root)
  const search=()=>{if(s.q===input.value)return;s.q=input.value;refresh()}
  input.addEventListener('input',e=>{if(!e.isComposing)search()})
  input.addEventListener('compositionend',search)
  events=new AbortController()
  bindShelf()
  window.addEventListener('scroll',onScroll,{passive:true,signal:events.signal})
  refresh()
 }
 function refresh(){
  if(!root?.isConnected)return
  stopDrawing();data();tabs();boxes();listTemplates();onScroll()
 }
 function onScroll(){
  if(!root?.isConnected)return
  const b=$('.s-to-top',root)
  b.hidden=window.scrollY<230
 }
 function scrollUp(){
  window.scrollTo({top:0,left:0,behavior:D.motion()?'smooth':'instant'})
  $('.s-head h1').setAttribute('tabindex','-1');$('.s-head h1').focus({preventScroll:true})
 }
 function caseBox(group,i){
  const t=byTheme({category:group})
  const list=available.filter(c=>c.category===group)
  const lead=list.find(c=>c.art===t.art)||list[0]
  const pose={...lead,cardKind:'template',art:lead?.art??t.art}
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i]||i+1
  const length=Array.from(group).length
  return `<button class="case-box" data-act="sp-case-${i}" aria-label="${esc(group)}卡盒，${list.length} 张模板" aria-pressed="${group===s.group}" style="--fabric:${t.color}" ${!list.length?'disabled':''}>
   <span class="case-pack"><span class="case-shadow"></span><span class="case-body"></span>
   <span class="case-pack-back"></span><span class="case-pack-mid"></span><span class="case-pack-top">${D.face(pose)}</span>
   <span class="case-board"><span class="case-foil"></span>
    <span class="case-title${length>6?' case-long':length>4?' case-medium':''}">${esc(group)}</span>
    <span class="case-count">${list.length} 张模板</span>
    <span class="case-mark">${icon(t.sign)}</span></span>
    <span class="case-spine">${roman}</span></span></button>`
 }
 const narrow=matchMedia('(max-width:700px)')
 const capacity=()=>narrow.matches?2:4
 const pageCount=()=>Math.ceil(groups.length/capacity())
 const pageIndex=()=>Math.floor(s.first/capacity())
 const sceneCount=n=>available.filter(c=>c.category===n).length
 function boxes(direction=0){
  const tray=$('#caseShelf')
  tray.hidden=!groups.length||!!s.q
  if(tray.hidden){tray.replaceChildren();return}
  const size=capacity(),pages=pageCount(),page=Math.min(pageIndex(),pages-1)
  s.first=page*size
  const set=groups.slice(s.first,s.first+size)
  const nav=pages<=1?'':`<div class="scene-pages">
   ${actionBtn('prevpage','','ChevronLeft','scene-step',label('上一组场景'))}
   <span aria-live="polite" aria-atomic="true"><b>${page+1}</b> / ${pages}</span>
   ${actionBtn('nextpage','','ChevronRight','scene-step',label('下一组场景'))}</div>`
  tray.innerHTML=`<div class="scene-tools">
   ${actionBtn('scenes','全部场景 <small>'+groups.length+'</small>'+icon('ChevronDown'),'LayoutGrid','scene-index','aria-haspopup="dialog"')}
   ${nav}</div>
   <div class="case-tray" data-count="${set.length}" aria-label="第 ${page+1} 组，共 ${pages} 组">${set.map((n,i)=>caseBox(n,s.first+i)).join('')}</div>`
  if(direction&&D.motion())$$('.case-box',tray).forEach((b,i)=>b.animate([
   {opacity:.12,transform:'translateX('+direction*(narrow.matches?8:18)+'px)'},{opacity:1,transform:'none'}
  ],{duration:220,delay:(direction>0?i:set.length-1-i)*23,fill:'backwards',easing:'ease-out'}))
 }
 function turnPage(delta,focus=''){
  if(pageCount()<=1||$('#caseShelf').hidden)return
  stopDrawing()
  s.first=((pageIndex()+delta+pageCount())%pageCount())*capacity()
  boxes(delta)
  if(focus)$(focus,root)?.focus({preventScroll:true})
 }
 function bindShelf(){
  const shelf=$('#caseShelf')
  const listen={signal:events.signal,passive:true}
  narrow.addEventListener('change',()=>{
   stopDrawing()
   if(s.group)s.first=Math.max(0,groups.indexOf(s.group))
   boxes()
  },listen)
  let start
  shelf.addEventListener('touchstart',e=>{
   start=e.touches.length===1&&e.target.closest('.case-tray')?e.touches[0]:null
  },listen)
  shelf.addEventListener('touchcancel',()=>{start=null},listen)
  // Claim a horizontal gesture before the browser starts inertial scrolling,
  // so the next tap is delivered. Leave vertical scrolling and zoom untouched.
  shelf.addEventListener('touchmove',e=>{
   if(!start||!e.cancelable||e.touches.length!==1||pageCount()<=1)return
   const finger=e.touches[0],dx=Math.abs(finger.clientX-start.clientX),dy=Math.abs(finger.clientY-start.clientY)
   if(dx>8&&dx>dy*1.45)e.preventDefault()
  },{signal:events.signal,passive:false})
  shelf.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   start=null
   if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.45){
    if(e.cancelable)e.preventDefault()
    turnPage(dx<0?1:-1)
   }
  },{signal:events.signal,passive:false})
 }
 function sceneMenu(){
  stopDrawing()
  modal('全部场景',`<div class="scene-browser">
   <label class="scene-search">${icon('Search')}<input id="sceneSearch" type="search" aria-label="搜索场景" placeholder="搜索场景名称" autocomplete="off"></label>
   <div class="scene-options" id="sceneOptions"></div>
   <div class="scene-bottom">${actionBtn('overview','查看全部 '+available.length+' 张模板','Layers3','link')}</div>
  </div>`,true)
  pop.classList.add('scene-picker')
  const input=$('#sceneSearch')
  const filter=()=>{
   const q=input.value.trim().toLocaleLowerCase()
   $('#sceneOptions').innerHTML=groups.map((name,i)=>{
    if(!name.toLocaleLowerCase().includes(q))return ''
    const t=sceneTheme(name)
    return actionBtn('choose-'+i,`<span class="scene-symbol" style="--tone:${t.color}">${icon(t.sign)}</span><span class="scene-label">${esc(name)}</span>${s.group===name?icon('Check'):'<small>'+sceneCount(name)+'</small>'}`,'','scene-option',pressed(s.group===name))
   }).join('')||'<p class="scene-empty">没有匹配的场景</p>'
   $('#sceneOptions').scrollTop=0
  }
  filter()
  input.oninput=filter
  input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&$$('.scene-option',pop).length===1)$('.scene-option',pop).click()
  }
  if(!narrow.matches)input.focus({preventScroll:true})
 }
 function chooseScene(group){
  stopDrawing()
  if(pop.open)pop.close()
  s.group=group
  s.first=group?Math.max(0,groups.indexOf(group)):0
  refresh()
  const target=group?$('.case-box[aria-pressed=true]',root):$('.scene-index',root)
  target?.focus({preventScroll:true})
 }
 function listTemplates(){
  const count=items.length
  const name=s.q?'搜索结果':s.group||['全部模板','我的模板','精选模板','收藏模板'][s.tab]
  const select=(!available.length||!$('#caseShelf').hidden||groups.length<2)?'':`<select id="caseSelect" aria-label="模板分类">${options(['全部分类',...groups],s.group||'全部分类')}</select>`
  $('#caseBar').innerHTML=`<div class="s-sub"><div class="scene-context"><h2 title="${esc(name)}"><span>${esc(name)}</span><small>${count}</small></h2>
   ${s.group?actionBtn('all','清除分类','X','s-clear',label('清除分类')):''}
    ${select}</div>
   ${count?actionBtn('random','抽一张','Layers3','btn primary draw-template',label('从'+(s.group?'「'+s.group+'」的':s.q?'搜索结果中的':s.tab===0?'全部':'「'+name+'」中的')+' '+count+' 张模板中抽一张'))+actionBtn('layout',s.expanded?'收起牌组':'全部展开',s.expanded?'ChevronsDownUp':'LayoutGrid','s-mode',pressed(s.expanded)):''}</div>`
  if($('#caseSelect'))$('#caseSelect').onchange=e=>{s.group=e.target.selectedIndex?e.target.value:'';s.first=Math.max(groups.indexOf(s.group),0);refresh()}
  const grid=$('#casesGrid')
  grid.classList.toggle('case-open',s.expanded);grid.classList.toggle('case-empty',!count)
  grid.innerHTML=count?items.map((c,i)=>{
   const count=vars(c).length
   return `<article class="case-row" data-id="${esc(c.id)}"><button data-act="sp-read-${i}" class="row-open" aria-label="使用模板 · ${esc(c.title)}">
   <span class="case-thumb">${D.face(c)}</span>
   <span class="row-text"><strong>${esc(c.title)}</strong><span>${esc(c.summary||c.body)}</span><small>${esc(c.category)}　·　${count?count+' 个填写项':'可直接使用'}</small></span></button>
   ${star(c,i)}</article>`
  }).join(''):noResults()
  if(D.motion())$$('.case-row',grid).slice(0,12).forEach((el,i)=>el.animate([{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:225,delay:Math.min(i,6)*18,fill:'backwards'}))
 }
 function toggleStar(c,el){
   D.favorite(c,el)
 }
 function refreshStar(card){
  if(!root?.isConnected)return
  const old=items
  data();tabs()
  if(items.length!==old.length||items.some((c,i)=>c.id!==old[i]?.id)){refresh(true);return}
  const i=items.findIndex(c=>c.id===card.id)
  const mark=$('[data-act="sp-fav-'+i+'"]',root)
  if(mark)mark.outerHTML=star(card,i)

 }
 function stopDrawing(){
  if(!root?.dataset.drawing)return
  drawToken++
  delete root.dataset.drawing
  $('.case-pull',root)?.remove()
  $('.case-box.pulling',root)?.classList.remove('pulling')
 }
 async function drawTemplate(){
  if(!items.length||root.dataset.drawing)return
  const pool=items.length>1?items.filter(c=>c.id!==lastDraw):items
  const c=pool[Math.floor(Math.random()*pool.length)]
  const token=++drawToken
  root.dataset.drawing='yes'
  const index=groups.indexOf(c.category)
  const targetPage=Math.floor(index/capacity())
  // The complete filtered set is eligible, even when a different row of boxes is on screen.
  if(!$('#caseShelf').hidden&&targetPage!==pageIndex()&&index>=0){
   const direction=Math.sign(targetPage-pageIndex())
   s.first=index
   boxes(direction)
   if(D.motion())await new Promise(resolve=>setTimeout(resolve,270))
  }
  if(token!==drawToken||!root?.isConnected)return
  if(pop.open){stopDrawing();return}
  lastDraw=c.id
  if(!D.motion()){delete root.dataset.drawing;return D.detail(c)}
  const box=$('[data-act="sp-case-'+index+'"]',root)
  let rect=box?.querySelector('.case-pack-top')?.getBoundingClientRect()
  if(!rect?.width||rect.top<0||rect.bottom>innerHeight){
   const trigger=$('.draw-template',root).getBoundingClientRect()
   const width=Math.min(108,trigger.width)
   rect={width,left:trigger.left+(trigger.width-width)/2,top:trigger.top+trigger.height/2-width*.75}
  }else box.classList.add('pulling')
  const fly=document.createElement('div')
  fly.className='case-pull'
  fly.innerHTML=`<span class="case-rotor"><span>${D.back(c)}</span><span>${D.face(c)}</span></span>`
  Object.assign(fly.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px'})
  root.append(fly)
  const x=innerWidth*.5-rect.left-rect.width/2,y=innerHeight*.48-rect.top-rect.width*.75
  const endScale=Math.min(235,innerWidth*.5,innerHeight*.53)/rect.width
  const flight=fly.animate([{opacity:0,transform:'translateY(14%) rotate(-7deg)'},{opacity:1,transform:'translateY(-24%) rotate(4deg)',offset:.33},{opacity:1,transform:`translate(${x}px,${y}px) scale(${endScale})`,offset:.89},{opacity:1,transform:`translate(${x}px,${y}px) scale(${endScale})`}],{duration:890,fill:'both',easing:'cubic-bezier(.3,.04,.38,1)'})
  $('.case-rotor',fly).animate([{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],{duration:430,delay:285,fill:'both'})
  flight.onfinish=()=>{
   fly.remove();box?.classList.remove('pulling')
   if(token!==drawToken||!root?.isConnected)return
   delete root.dataset.drawing
   if(!pop.open)D.detail(c)
  }
 }
 function action(k,el){
  if(!root?.isConnected)return
  const [,key,index]=k.split('-'),i=Number(index)
  if(key==='top')return scrollUp()
  if(key==='scenes')return sceneMenu()
  if(key==='choose')return chooseScene(groups[i])
  if(key==='overview')return chooseScene('')
  if(key==='nextpage'||key==='prevpage')return turnPage(key==='nextpage'?1:-1,'[data-act="'+k+'"]')
  if(key!=='random')stopDrawing()
  if(key==='classic')return classic()
  if(key==='create')return newCard(s.group)
  if(key==='tab'||key==='reset'){
   if(key==='tab')s.tab=i
   else if(!s.group&&!s.q)s.tab=0
   s.first=0;s.group='';s.q='';$('.sp-search input').value='';refresh();scrollUp();return
  }
  if(key==='layout'){
   s.expanded=!s.expanded
   listTemplates()
   return
  }
  if(key==='case'||key==='all'){
    const value=key==='case'?groups[i]:''
    s.group=s.group===value?'':value
    stopDrawing();data();$$('.case-box',root).forEach(b=>b.setAttribute('aria-pressed',String(groups[+b.dataset.act.split('-')[2]]===s.group)))
    listTemplates()
    if(s.group&&$('#caseBar').getBoundingClientRect().bottom>innerHeight)$('#caseBar').scrollIntoView({behavior:D.motion()?'smooth':'instant',block:'nearest'})
   return
  }
  if(key==='fav'&&index!=null){if(items[i])toggleStar(items[i],el.closest('article'));return}
  if(key==='read'&&items[i])return D.detail(items[i])
  if(key==='random')return drawTemplate()

 }
 function keys(e){

  if(!['ArrowLeft','ArrowRight'].includes(e.key)||!items.length)return
  if(e.target.closest('#caseShelf')){
   e.preventDefault()
   const d=e.key==='ArrowRight'?1:-1
   const visible=$$('.case-box',root),at=visible.indexOf(document.activeElement)
   if(at>=0&&visible[at+d])visible[at+d].focus()
   else turnPage(d,d>0?'.case-box:first-child':'.case-box:last-child')
   return
  }
  const row=$$('.row-open',root),i=row.indexOf(document.activeElement)
  e.preventDefault()
  row[i<0?0:(i+(e.key==='ArrowRight'?1:-1)+row.length)%row.length]?.focus()
 }
 function created(c){
  s.tab=1;s.group='';s.q='';if(!root?.isConnected)return;$('.sp-search input').value=''
  data();s.first=Math.max(0,groups.indexOf(c.category))
  refresh();scrollUp()
 }
 function reset(){
  events?.abort();drawToken++;root=null
 }
 return {render,action,keys,reset,created,refreshStar}
})()

 const deckOn=()=>document.documentElement.dataset.skin==='deck'
 const foxOn=()=>document.documentElement.dataset.skin==='pop'
 function modal(title,html,wide=false){
  pop.className='scene-dialog'+(wide?' wide':'')
  pop.innerHTML=`<div class="pophead"><h2 id="dlgName" tabindex="-1" autofocus>${esc(title)}</h2>${btn('close','','X','tool6','aria-label="关闭"')}</div>`+html+'<p class="scene-message" role="status" hidden></p>'
  if(!pop.open)pop.showModal()
  pop.scrollTop=0
  $('#dlgName').focus({preventScroll:true})
 }
 function say(text){
  const out=pop.querySelector('.scene-message')
  if(!pop.open||!out)return toast(text)
  out.hidden=false;out.textContent=text
 }
 const built=new Map(stock.templates.map(c=>[c.id,{...c,cardKind:'template'}]))
 function isBook(t){
  return t?.kind==='prompt'&&t.sceneCard?.v===1&&typeof t.text==='string'&&typeof t.title==='string'
 }
 function source(t){
  if(!isBook(t))return null
  const c=built.get(t.sceneCard.source)
  return c&&t.text===c.body&&t.title===c.title&&t.category===c.category?c:null
 }
 function sameOriginal(a,b){
  const c=source(a)
  if(!c||c!==source(b))return false
  const plain=t=>!t.url&&!t.attachments?.length&&!t.communityId&&t.sceneCard.art===c.art&&
   (t.project||localProject)===localProject&&Array.isArray(t.tags)&&t.tags.length===1&&t.tags[0]==='场景模板'
  return plain(a)&&plain(b)
 }
 function asBook(t){
  return {id:t.id,title:t.title,category:t.category||'其他',body:t.text,art:codeOf(t.sceneCard),cover:t.sceneCard.cover,cardKind:'template',personal:true,summary:t.text.slice(0,54)+(t.text.length>54?'…':'')}
 }
 function personalCards(){
  const mine=phrases.filter(t=>isBook(t)&&!source(t))
  return mine.map((t,i)=>({...asBook(t),seq:9+mine.length-1-i}))
 }
 function cards(){return [...personalCards(),...built.values()]}
 function owned(c){return phrases.find(t=>c.personal?t.id===c.id:source(t)?.id===c.id)}
 function liked(c){const t=owned(c);return !!t&&t.favorite!==false}
 async function storeBook(c,star,existing){
  // A failed write stays queued in the data folder. Finish it before creating a new ID.
  if(!await vault.retryPending())throw Error('storage')
  if(!existing){
   existing=c.personal?phrases.find(t=>isBook(t)&&t.title===c.title&&t.category===c.category&&t.text===c.body):owned(c)
   if(existing&&(c.personal||existing.favorite===star))return asBook(existing)
  }
  const item=existing?{...existing,favorite:star}:{
   id:uid(),title:c.title,kind:'prompt',category:c.category,tags:['场景模板'],text:c.body,created:Date.now(),
   pinned:false,favorite:star,project:localProject,sceneCard:{v:1,art:codeOf(c),source:c.personal?'':c.id,...(c.cover?{cover:c.cover}:{})}
  }
  let retry=false
  try{
   await saveLibraryChanges([item],undefined,()=>{
    if(existing)Object.assign(existing,item);else phrases.unshift(item)
    refreshQuick()
    if(retry&&!main.hidden)spread.render()
   })
  }catch(err){retry=true;throw err}
  return asBook(item)
 }
 const saving=new Set()
 async function favorite(c,el){
  if(!c||saving.has(c.id))return
  const was=liked(c)
  saving.add(c.id)
  try{
   await storeBook(c,!was,owned(c))
   if(!was&&motion()&&el?.isConnected&&!main.hidden){
    const from=el.getBoundingClientRect(),to=main.querySelector('[data-act=sp-tab-3]')?.getBoundingClientRect()
    if(to&&to.top>0){
     const tile=make('div',null,'fly6')
     tile.innerHTML=face(c);main.append(tile)
     const x=from.left+Math.min(from.width/2,73),y=from.top+from.height/2
     Object.assign(tile.style,{width:'84px',left:x-42+'px',top:y-63+'px'})
     const flight=tile.animate([{transform:'scale(1)'},{transform:'translate('+(to.left+to.width/2-x)+'px,'+(to.top+to.height/2-y)+'px) scale(.1)',opacity:.35}],{duration:560,easing:'ease-in-out'})
     flight.onfinish=flight.oncancel=()=>tile.remove()
    }
   }
   spread.refreshStar(c)
   if(pop.open&&activeDetail===c&&$('[data-act=d-fav]',pop))$('[data-act=d-fav]',pop).innerHTML=icon('Star')+(was?'收藏':'已收藏')
   say(was?'已取消收藏，词库中的副本仍保留。':'已收藏到词库 · 我的')
  }catch{say('收藏未保存，请检查工作台的数据位置。')}
  finally{saving.delete(c.id)}
 }
 function workshop(){
  const mine=personalCards()
  modal('模板工坊',`<div class="foxWorkshopBar"><b>我的模板 · ${mine.length}</b>${btn('new-fox','新建模板','Plus','btn primary')}</div>
   ${mine.length?'<div class="foxBooks"></div>':'<p class="hint6">新建一张模板，写下可复用的正文，再为它选择封面。</p>'}`,true)
  $('[data-act=new-fox]',pop).onclick=()=>newCard()
  const list=$('.foxBooks',pop)
  for(const c of mine){
   const b=make('button');b.type='button';b.className='foxBook'
   b.innerHTML=foxStudio.template(c)
   b.append(make('strong',c.title));b.onclick=()=>detail(c);list.append(b)
  }
 }
 function newCard(suggested='',seed={}){
  const fox=foxOn()
  let cover=seed.cover
  const current=seed.category||suggested||'办公分析'
  const categoryList=sceneOptions(current)
  modal('新建模板',`<label class="fbox">标题<input id="nTitle" maxlength="32" value="${esc(seed.title||'')}" placeholder="给模板起个名字"></label>
   <div class="minerow"><label class="fbox">场景<select id="nCat"><option value="__new__">＋ 新建场景</option>${options(categoryList,current)}</select></label>
   ${fox?'<div class="fbox">卡牌封面<button type="button" id="nCover" class="btn"></button></div>':`<label class="fbox">插画<select id="nArt">${options(artNames,artNames[sceneTheme(current).art??0])}</select></label>`}</div>
   <label class="fbox" id="nSceneField" hidden>场景名称<input id="nScene" maxlength="24" placeholder="例如，门店培训" autocomplete="off"></label>
   <label class="fbox">正文<textarea id="nBody" rows="6" placeholder="写下正文，用 {{变量名}} 标记每次要填写的地方。">${esc(seed.body||'')}</textarea></label>
   <p class="hint6">用 {{变量名}} 标记填空，同名位置只需填一次。保存后也能在「词库 → 我的」中编辑。</p>
   <div class="poprow">${btn('close','取消')}${btn('n-save','保存模板','Check','btn primary')}</div>`)
  const save=$('[data-act=n-save]',pop)
  const sceneName=()=>$('#nCat').value==='__new__'?$('#nScene').value.trim():$('#nCat').value
  if(fox){
   const seq=9+personalCards().length
   const info=()=>({title:$('#nTitle').value.trim()||'我的新模板',category:sceneName()||'场景模板',seq,cover})
   const show=()=>{$('#nCover').innerHTML='<span class="foxThumb">'+foxStudio.template(info())+'</span>'+(cover?'更换封面':'设计封面')}
   show()
   $('#nCover').onclick=()=>foxStudio.edit(info(),chosen=>{cover=chosen;show()})
   for(const sel of ['#nTitle','#nCat','#nScene'])$(sel).addEventListener('change',show)
  }
  $('#nCat').onchange=()=>{
   const add=$('#nCat').value==='__new__'
   $('#nSceneField').hidden=!add
   if(add)$('#nScene').focus()
  }
  save.onclick=async()=>{
   const title=$('#nTitle').value.trim(),body=$('#nBody').value.trim()
   let category=$('#nCat').value
   if(category==='__new__'){
    const raw=$('#nScene').value.trim().replace(/\s+/g,' ')
    if(!raw||['__new__','全部场景','全部分类','未分类'].includes(raw)){$('#nScene').focus();return say('请填写有效的场景名称')}
    category=distinctScene(canonCategory(raw))
   }
   if(!title||!body)return say('请填写标题和正文')
   if(/[{}]{2}/.test(body.replace(token6,(raw,name)=>name.trim()?'':raw)))return say('请检查双花括号和变量名')
   if(cards().some(x=>x.body===body&&x.title===title&&x.category===category))return say('这个场景已保存过相同模板')
   save.disabled=true
   try{
    const c=await storeBook({title,category,body,art:fox?sceneTheme(category).art:$('#nArt').selectedIndex,personal:true,cover},false)
    if(save.isConnected){
     if(fox&&foxOn())workshop()
     else{pop.close();spread.created(c)}
    }
    toast('已保存到「我的模板」')
   }catch{save.disabled=false;say('保存失败，正文仍在这里，请检查数据位置后重试。')}
  }
 }
 function refreshQuick(){
  const select=document.getElementById('quickTemplate')
  select.querySelectorAll('optgroup[data-scenes]').forEach(g=>g.remove())
  const items=cards()
  for(const category of sceneOptions()){
   const list=items.filter(t=>t.category===category)
   if(!list.length)continue
   const group=document.createElement('optgroup');group.label='场景 · '+category;group.dataset.scenes=''
   for(const c of list)group.append(new Option(c.title,'scn:'+c.id))
   select.append(group)
  }
 }
 function quick(id){
  const c=cards().find(t=>'scn:'+t.id===id)
  if(c)detail(c)
 }
 function fillAction(use){
  const first=$$('[data-slot]',pop).find(t=>!t.value.trim())
  if(first){first.focus();return say('请先填完空白项')}
  const text=draftDetail,old=owned(activeDetail)
  if(!use){
   const input=$('#readBody')
   navigator.clipboard?.writeText? navigator.clipboard.writeText(text).then(done,fallback):fallback()
   function done(){if(old)hub.used(old);say('已复制完整提示词')}
   function fallback(){
    if(!input?.isConnected)return
    const selection=window.getSelection(),range=document.createRange()
    range.selectNodeContents(input);selection.removeAllRanges();selection.addRange(range)
    try{if(document.execCommand('copy'))return done()}catch{}
    say('已选中正文，请手动复制')
   }
   return
  }
  if(aiActive('generator'))return say('生成任务进行中，请稍后带入')
  const put=()=>{
   pop.close()
   openGenerator()
   if(directMode)openGuide()
   if(state?.phase)showStage(0)
   const idea=document.getElementById('idea')
   idea.value=[idea.value.trimEnd(),text].filter(Boolean).join('\n\n')
   idea.dispatchEvent(new Event('input',{bubbles:true}))
   if(old)hub.used(old)
   idea.focus()
  }
  if(directMode||state?.phase||document.getElementById('idea').value.trim())confirmChange('把填好的模板追加到「一句话描述」？原有输入和资料会保留。',put)
  else put()
 }
 function classic(){classicMode=true;reconcile()}
 function reconcile(){
  const show=listing&&deckOn()&&!classicMode
  if(pop.open)pop.close()
  if(listing)host.hidden=show
  main.hidden=!show
  classicBack.hidden=!listing||!deckOn()||!classicMode
  document.documentElement.classList.toggle('scene-reading',show)
  if(show)spread.render()
  else{spread.reset();main.replaceChildren()}
  refreshQuick()
 }
 function route(page,sampleIndex){
  listing=page==='templates'&&sampleIndex<0
  if(page!=='templates')classicMode=false
  reconcile()
 }
 function respond(e){
  const el=e.target.closest('[data-act]')
  if(!el||el.disabled)return
  const k=el.dataset.act
  if(k==='close')pop.close()
  else if(k==='d-fav')favorite(activeDetail)
  else if(k==='d-copy'||k==='d-use')fillAction(k==='d-use')
  else if(k.startsWith('sp-'))spread.action(k,el)
 }
 main.addEventListener('click',respond)
 pop.addEventListener('click',respond)
 pop.addEventListener('click',e=>{
  if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}
 })
 pop.addEventListener('keydown',e=>e.stopPropagation())
 pop.addEventListener('close',()=>{if(!pop.open)pop.replaceChildren()})
 main.addEventListener('keydown',e=>{if(!e.isComposing&&!e.target.closest('input,select,textarea'))spread.keys(e)})
 new MutationObserver(()=>{classicMode=false;reconcile()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']})
 function libraryCover(button,t,i){
  if(!deckOn())return
  const wrap=make('span',null,'s5Artwork')
  wrap.innerHTML=face(isBook(t)?asBook(t):{title:t.title,category:t.category||'提示词',art:i%8,cardKind:'prompt'})
  button.prepend(wrap)
 }
 // The same three illustrations appear in the picker and on the desk.
 const stack=document.querySelector('#luckyDesk .luckyStack')
 const sampleArt=[1,2,4]
 for(const art of sampleArt){
  const leaf=make('span',null,'luckyLeaf s5Artwork')
  leaf.setAttribute('aria-hidden','true')
  leaf.innerHTML=face({title:artNames[art],category:'灵感',art})
  stack.append(leaf)
 }
 function miniature(el,i){
  const a=i%8
  el.style.backgroundImage='var(--desk-atlas)'
  el.style.backgroundPosition=(.17+(a%4)*33.22)+'% '+(a>3?99.5:.5)+'%'
  el.style.backgroundSize='404% 202%'
 }
 document.querySelectorAll('#skinPanel [data-style=deck] em').forEach((el,i)=>miniature(el,sampleArt[i]))
 return {route,quick,libraryCover,newCard,sameOriginal,workshop,miniature}
})()


function phraseCard(t,terms,hit){
 const box=make('article',null,'card phrase tone-'+(t.builtin?t.tone:t.kind==='link'?'teal':t.kind==='note'?'amber':'blue'));
 const header=make('div',null,'phraseHead'),sym=make('span',null,'phraseIcon');
 sym.innerHTML=t.builtin?t.icon:t.kind==='link'?icon('Link2'):t.kind==='note'?icon('FileText'):icon('Bookmark');
 sym.title=libraryTypes[libKind(t)];
 const h=make('h2'),title=btn('',()=>inspectPhrase(t),'libTitle');
 putMarks(title,t.title,terms);title.title=t.title+' · 查看全文';h.append(title);
 if(libSelect){
   const pick=make('input');pick.type='checkbox';pick.checked=libSelect.has(t);pick.setAttribute('aria-label','选择 '+t.title);
   pick.onchange=()=>{if(pick.checked)libSelect.add(t);else libSelect.delete(t);bulkStatus()};
   header.append(pick);
 }
 header.append(sym,h);

 {
   if(hub.isPublic(t))header.append(hub.saveButton(t));
   else{header.append(hub.star(t));
   const pin=btn(t.pinned?'已置顶':'置顶',()=>{t.pinned=!t.pinned;commit([['phrases',t]]);renderLibrary()},'pin');
   pin.setAttribute('aria-pressed',String(!!t.pinned));header.append(pin);}
 }
 const text=make('p'),raw=t.text||t.url||'';
 const snippet=libSnippet(raw,terms);
 fillLibrary.snippet(text,t,snippet,terms);text.onclick=()=>inspectPhrase(t);text.title='查看全文';
 const meta=make('div',null,'libMeta');
 const chip=(v,action,css,prefix='')=>{const b=btn('',action,css);putMarks(b,prefix+v,terms);b.title=prefix+v;meta.append(b)};
 chip(libCategory(t),()=>chooseLibCategory(libCategory(t)),'libCategory');
 for(const tag of libTags(t))chip(tag,()=>selectLibFacet('libTag',tag),'libLabel','#');
 if(!t.builtin&&t.project!==localProject)chip(libProject(t),()=>selectLibFacet('libFilter',t.project),'libProj');
 box.append(header);
 if(hit)box.append(make('div','AI 匹配 · '+hit.reason,'semanticReason'));
 box.append(text);
 if(t.url&&t.text){const link=make('div',null,'libUrl');putMarks(link,t.url,terms);box.append(link)}
 if(snippet!==raw)box.append(btn('查看全文',()=>inspectPhrase(t),'accent libMore'));
 hub.label(t,meta);box.append(meta);
 const actions=make('div',null,'phraseFoot');
 if(!t.builtin&&!hub.isPublic(t)){
   actions.append(btn('编辑',()=>editPhrase(t)),btn('删除',()=>confirmChange('删除收藏「'+t.title+'」？',()=>{
     phrases.splice(phrases.indexOf(t),1);commit([['phrases',t.id]]);changeLibrary();toast('已删除收藏');
   })));
 }
 if(t.url){
   const a=make('a','打开链接');a.href=parseSourceUrl(t.url,true)?.url||'#';a.target='_blank';a.rel='noopener noreferrer';a.addEventListener('click',()=>hub.used(t));actions.append(a);
 }
 actions.append(btn('用作资料',()=>useLibraryItem(t),'useMaterial'));
 const copy=btn('',async()=>{
    if(await copyText(t.url||t.text)){
      hub.used(t);
      copy.querySelector('span').textContent='已复制';
      setTimeout(()=>copy.querySelector('span').textContent=t.url?'复制链接':'复制',1600);
    }
 },'copyPhrase');
 copy.innerHTML=icon('Copy')+'<span>'+(t.url?'复制链接':'复制')+'</span>';
 copy.setAttribute('aria-label','复制 '+t.title);actions.append(copy);
 box.append(actions);fillLibrary.card(t,box,copy);return box;
}
function renderLibrary(){
 libNav();
 const query=val('libSearch'),terms=libTerms(query),scope=libScope(),order=$('libOrder').value;
 if(libAI&&(libAI.query!==query||libAI.scope.length!==scope.length||scope.some((t,i)=>libAI.scope[i]!==t)))libAI=null;
 const rows=scope.filter(t=>!libSelect||!t.builtin&&!hub.isPublic(t)).map(t=>{
   const hit=libAI?.matches.get(t);
   return {t,hit,rank:libAI?hit?.score||0:keywordRank(t,terms)};
 }).filter(o=>o.rank>0);
 rows.sort((a,b)=>{
   if(libTab==='recent'&&order==='rank')return hub.when(b.t)-hub.when(a.t);
   if(order==='name')return a.t.title.localeCompare(b.t.title,'zh-CN');
   if(order==='rank'){
     const delta=b.rank-a.rank||Number(!!b.t.pinned)-Number(!!a.t.pinned);
     if(delta)return delta;
   }
   return (b.t.created||0)-(a.t.created||0);
 });
 const n=rows.length,pages=Math.ceil(n/libPageSize);
 libPage=Math.max(0,Math.min(pages-1,libPage));
 const displayed=rows.slice(libPage*libPageSize,(libPage+1)*libPageSize);
 fillLibrary.render(displayed,terms,rows);
 const filtered=!!(libCat||libTab!=='all'||$('libTag').value||$('libFilter').value||$('libType').value);
 $('libCount').textContent=libSelect?'可整理 '+n+' 条个人收藏':(libAI?'语义匹配 ':query?'关键词匹配 ':'共 ')+n+' 条'+(query?' / '+scope.length+' 条':'');
 $('clearLib').hidden=!filtered&&!query;
 $('libOrder').options[0].text=libTab==='recent'?'最近使用优先':hub.publicView()&&!query?'推荐顺序':query?'相关性优先':'置顶优先';
 $('libPager').hidden=pages<2||fillLibrary.mode()==='deck';$('libPager').querySelector('span').textContent=(libPage+1)+' / '+pages;
 $('libPrev').disabled=libPage===0;$('libNext').disabled=libPage+1>=pages;
 $('semanticNote').hidden=!libAI;
 $('semanticNote').querySelector('span').textContent=libAI?libAI.model+' · 按含义检索了 '+scope.length+' 条':'';
 $('noPhrases').hidden=n>0;
 $('noPhrases').querySelector('h2').textContent=libTab==='recent'&&!query&&!scope.length?'还没有使用记录':'没有找到匹配的内容';
 $('noPhrases').querySelector('p').textContent=libTab==='recent'&&!query&&!scope.length?'复制、打开链接或用作资料后，就能在这里找到。':!scope.length?'当前分类或筛选范围内没有内容，试试查看全部。':libAI?'AI 没有找到语义相关的收藏，试试换一种说法。':'可用空格分开关键词，或试试 AI 语义搜索。';
 $('bulkLib').hidden=!rows.some(r=>!r.t.builtin&&!hub.isPublic(r.t))||!!libSelect;
 $('bulkBar').hidden=!libSelect;
 hub.empty(n,!!query||filtered);
 if(libSelect){
   const current=displayed.map(r=>r.t);
   const all=current.every(t=>libSelect.has(t));
   $('selectLib').textContent=all?'取消本页全选':'全选本页';
   $('selectLib').onclick=()=>{for(const t of current)if(all)libSelect.delete(t);else libSelect.add(t);renderLibrary()};
   bulkStatus();
 }
}
for(const b of $('libraryTabs').children)b.onclick=()=>{
 libTab=b.dataset.tab;
 if(libTab==='recent')$('libOrder').value='rank';
 if(libTab==='all')for(const id of ['libFilter','libTag','libType'])$(id).value='';
 if(libTab==='all')libCat='';
 changeLibrary();
};
$('libCatMobile').onchange=e=>chooseLibCategory(e.target.value);
$('libSearch').oninput=()=>changeLibrary();
for(const id of ['libType','libTag','libFilter'])$(id).onchange=e=>{
 changeLibrary();
};
$('libOrder').onchange=()=>{libPage=0;renderLibrary()};
$('libPrev').onclick=$('libNext').onclick=e=>{libPage+=e.currentTarget.id==='libPrev'?-1:1;renderLibrary();$('libraryPage').scrollIntoView({block:'start'})};
$('addPhrase').onclick=$('firstPhrase').onclick=()=>editPhrase();
$('clearLib').onclick=$('resetLib').onclick=resetLibrary;
$('localLib').onclick=()=>changeLibrary();
$('collectRecord').onclick=()=>collectResult(selectedEntry);

// The editable catalog is versioned independently of saved texts and projects.
// A snapshot stores the effective directory, including empty categories and removals.
const initialTopics=[
 ['通用 AI 指令',['需求重述','深度思考','质量审核']],
 ['销售与转化',['家长沟通','试听跟进','异议处理']],
 ['产品与需求',['PRD','原型','用户故事','验收']],
 ['数据分析',['转化率','漏斗','归因','经营分析']],
 ['AI 语音电话',['外呼','预约','话术','模拟训练']],
 ['内容创作',['公众号','小红书','短视频']],
 ['办公与管理',['会议纪要','周报','任务拆解']],
 ['编程与自动化',['Codex','WorkBuddy','Skill']],
 ['业务知识与规则',['产品资料','业务流程','制度']],
 ['个人常用资料',['高频信息','个人偏好','常用链接']]
];
function initialCatalog(){
 const groups=initialTopics.map(([name,tags])=>({name,tags:[...tags]}));
 const samples=[[0,0],[0],[0,2],[0,2],[1,0,1],[6,0,2]].map(([i,...pos])=>({
   category:groups[i].name,tags:pos.map(j=>groups[i].tags[j])
 }));
 return {id:'library',groups:[...groups,{name:'',tags:[]}],samples};
}
let catalog=initialCatalog();
const catalogCopy=x=>JSON.parse(JSON.stringify(x));
const catalogNames=()=>catalog.groups.map(g=>g.name).filter(Boolean);
const catalogTags=()=>libUnique(catalog.groups.flatMap(g=>g.tags));
const sameLabel=(a,b)=>searchKey(a)===searchKey(b);
const groupFor=(name,source=catalog)=>source.groups.find(g=>sameLabel(g.name,name));
function unionTags(a,b){
 const byKey=new Map();
 for(const v of [...a,...b])if(!byKey.has(searchKey(v)))byKey.set(searchKey(v),v);
 return [...byKey.values()];
}
function includeTopics(base,items){
 const copy=catalogCopy(base);
 for(const item of items){
   const name=item.category&&item.category!=='未分类'?item.category:'';
   let group=groupFor(name,copy);
   if(!group){
     group={name,tags:[]};copy.groups.splice(copy.groups.length-1,0,group);
   }
   for(const t of libTags(item))if(!group.tags.some(old=>sameLabel(old,t)))group.tags.push(t);
 }
 return copy;
}
function applyCatalog(next){
 catalog=next;
 builtins.forEach((t,i)=>{t.legacyCategory??=t.category;Object.assign(t,catalog.samples[i])});
}
function checkCatalog(d){
 const validTags=a=>Array.isArray(a)&&a.every(v=>typeof v==='string'&&v.trim()&&v.length<=32);
 if(d?.id!=='library'||!Array.isArray(d.groups)||!d.groups.length||d.groups.at(-1)?.name!==''||
  !d.groups.every(g=>typeof g?.name==='string'&&g.name===g.name.trim()&&g.name.length<=40&&!['全部分类','未分类'].includes(g.name)&&validTags(g.tags))||
  new Set(d.groups.map(g=>searchKey(g.name))).size!==d.groups.length||
  !Array.isArray(d.samples)||d.samples.length!==builtins.length||!d.samples.every(s=>typeof s?.category==='string'&&validTags(s.tags)&&d.groups.some(g=>g.name===s.category&&s.tags.every(t=>g.tags.includes(t)))))throw Error('invalid catalog');
 const recent=d.communityRecent;
 if(recent!==undefined&&(!recent||Array.isArray(recent)||typeof recent!=='object'||Object.entries(recent).some(([k,t])=>!/^[a-z][a-z0-9-]{0,62}$/.test(k)||!Number.isSafeInteger(t)||t<=0)))throw Error('invalid activity');
 return {id:'library',...(recent?{communityRecent:{...recent}}:{}),groups:d.groups.map(({name,tags})=>({name,tags})),samples:d.samples.map(({category,tags})=>({category,tags}))};
}
function restoreCatalog(data,items){
 let next=catalog;
 if(data){
   const incoming=checkCatalog(data);
   if(JSON.stringify(catalog)===JSON.stringify(initialCatalog()))next=incoming;
   else next=includeTopics(next,incoming.groups.map(g=>({category:g.name,tags:g.tags})));
 }
 next=includeTopics(next,items);
 return JSON.stringify(next)===JSON.stringify(catalog)?null:next;
}
async function saveLibraryChanges(items,next=includeTopics(catalog,items),onStored){
 if(!db)throw Error('storage');
 const rows=items.map(t=>['phrases',t]);
 if(JSON.stringify(next)!==JSON.stringify(catalog))rows.push(['catalog',next]);
 if(!rows.length)return;
 if(onStored){
   if(!await vault.commit(rows,()=>{applyCatalog(next);onStored()}))throw Error('storage');
   return;
 }
 if(!await commit(rows))throw Error('storage');
 applyCatalog(next);
}
function catalogCount(name){
 return phrases.filter(t=>sameLabel(t.category||'',name)).length;
}
function catalogSummary(){
 return catalogNames().length+' 个分类 · '+catalogTags().length+' 个标签';
}
function showCatalog(){
 const body=panel('管理分类与标签');
 const top=make('div',null,'catHead');
 top.append(make('b',catalogSummary()),btn('新建分类',()=>catalogEditor(null),'outlined blue'));body.append(top);
 const list=make('div',null,'catManager');
 for(const g of catalog.groups){
   const n=catalogCount(g.name);
   if(!g.name&&!g.tags.length&&!n)continue;
   const row=make('div',null,'catLine');
   const text=make('div');
   text.append(make('strong',g.name||'未分类'),make('small',n+' 条'),make('p',g.tags.length?g.tags.map(t=>'#'+t).join('  '):'暂无标签'));
   row.append(text,btn('编辑',()=>catalogEditor(g),'accent'));
   if(g.name)row.append(btn('删除',()=>confirmChange('删除分类「'+g.name+'」？'+n+' 条内容将移到未分类，原文和已用标签会保留。',()=>{
     showCatalog();
     const next=catalogCopy(catalog);
     next.groups=next.groups.filter(x=>x.name!==g.name);
     writeCatalogGroup(g,next,t=>({category:'',tags:libTags(t)}));
   })));
   list.append(row);
 }
 body.append(list);
 const bar=make('div',null,'dialogBar');
 if(phrases.length)bar.append(btn('批量整理收藏',()=>{closePanel();resetLibrary();$('bulkLib').click()},'outlined'));
 bar.append(btn('完成',closePanel,'outlined blue'));body.append(bar);
}
let directoryBusy=false;
async function writeCatalogGroup(g,next,patch,after=showCatalog){
 if(directoryBusy)return;
 directoryBusy=true;
 const matches=t=>g&&sameLabel(t.category||'',g.name);
 const touched=phrases.filter(matches),updated=touched.map(t=>({...t,...patch(t)}));
 next.samples=next.samples.map(t=>matches(t)?patch(t):t);
 next=includeTopics(next,[...updated,...next.samples]);
 try{
  await saveLibraryChanges(updated,next);
  touched.forEach((t,i)=>Object.assign(t,updated[i]));
  if(g&&libCat===g.name)libCat='';
  changeLibrary();
  if($('panel').open)after();else toast('分类已更新');
 }catch{
  const error=make('p','未能保存分类，本次修改没有生效。请检查存储或会话连接。','error');
  $('dialogContent').prepend(error);
 }finally{directoryBusy=false}
}
function catalogEditor(g){
 const body=panel(g?'编辑分类与标签':'新建分类'),fixed=g?.name==='';
 const name=sourceField(body,'分类名称','categoryName',fixed?'未分类':g?.name,'例如：客户研究');
 name.maxLength=40;name.disabled=fixed;
 const tags=(g?.tags||[]).map(value=>({old:value,value}));
 const prompt=make('p','标签','sourceField'),list=make('div',null,'tagManager');
 body.append(prompt,list);
 const addLine=make('div',null,'tagLine');
 const add=make('input');add.placeholder='输入新标签，多个用空格或逗号分隔';add.id='newTag';add.setAttribute('aria-label','新标签');
 const error=make('p','','error');error.setAttribute('role','alert');
 const draw=()=>{
   list.replaceChildren();
   for(const t of tags){
     const row=make('div',null,'tagLine'),input=make('input');
     input.value=t.value;input.maxLength=32;input.setAttribute('aria-label','标签 '+(t.old||t.value));input.oninput=()=>t.value=input.value;
     row.append(input,btn('删除标签',()=>{tags.splice(tags.indexOf(t),1);draw()},'removeLabel'));
     list.append(row);
   }
 };
 function appendTags(){
   const names=add.value.split(/[\s，,、;；#]+/u).filter(Boolean);
   if(names.some(t=>t.length>32)){error.textContent='请将每个标签控制在 32 个字符内。';return false}
   for(const value of names)if(!tags.some(t=>sameLabel(t.value,value)))tags.push({old:'',value});
   add.value='';error.textContent='';draw();return true;
 }
 addLine.append(add,btn('添加标签',appendTags,'outlined'));body.append(addLine);
 add.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();appendTags()}};
 draw();
 body.append(make('p','改名或删除标签会同步到本分类的条目。分类改成已有名称可合并，正文始终保留。','infoLine'),error);
 const save=()=>{
   if(!appendTags())return;
   const value=fixed?'':name.value.trim();
   if(!fixed&&(!value||['全部分类','未分类'].includes(value))){error.textContent='请填写有效的分类名称。';return}
   const target=groupFor(value);
   if(!g&&target){error.textContent='已有同名分类，请换一个名称。';return}
   const labels=tags.map(t=>t.value.trim());
   if(labels.some(t=>!t||t.length>32||/[\s，,、;；#]/u.test(t))||new Set(labels.map(searchKey)).size!==labels.length){
     error.textContent='请检查标签，不要留空、重复或包含分隔符。';return;
   }
   const merge=target&&target!==g;
   const next=catalogCopy(catalog);
   const out=merge?target.name:value;
   if(!g)next.groups.splice(next.groups.length-1,0,{name:out,tags:labels});
   else if(merge){
     next.groups=next.groups.filter(x=>x.name!==g.name);
     const keep=groupFor(out,next);keep.tags=unionTags(keep.tags,labels);
   }else Object.assign(groupFor(g.name,next),{name:out,tags:labels});
   const removed=(g?.tags||[]).filter(v=>!tags.some(t=>t.old===v));
   const patch=t=>({category:out,tags:unionTags([],libTags(t).flatMap(v=>{
     const entry=tags.find(tag=>tag.old&&sameLabel(tag.old,v));
     return entry?[entry.value.trim()]:[];
   }))});
   const submit=()=>writeCatalogGroup(g,next,patch);
   if(merge||removed.length){
     const message=[merge?'将「'+g.name+'」合并到「'+out+'」。':'',removed.length?'本分类的条目将移除标签「'+removed.join('、')+'」。':'','保留所有正文，确认更改吗？'].join('');
     const note=make('div',null,'catConfirm');
     const bar=make('div',null,'dialogBar');
     bar.append(btn('返回编辑',()=>{note.remove();form.hidden=false;saveBar.hidden=false},'outlined'),btn('确认更改',submit,'outlined blue'));
     note.append(make('p',message),bar);form.hidden=saveBar.hidden=true;body.append(note);
   }else submit();
 };
 const form=make('div');form.append(...body.childNodes);body.append(form);
 const saveBar=make('div',null,'dialogBar');
 saveBar.append(btn('返回',showCatalog,'outlined'),btn('保存分类',save,'outlined blue'));body.append(saveBar);
 (fixed?add:name).focus({preventScroll:true});
}
$('manageCats').onclick=showCatalog;

// The same editor handles saved prompts, extracts, links and copies from history.
function libLabelInput(parent,name,label,value,hint,choices,max){
 const field=sourceField(parent,label,name,value,hint);field.maxLength=max;
 const list=make('datalist');list.id=name+'Choices';
 for(const c of choices)list.append(new Option(c,c));
 field.setAttribute('list',list.id);parent.append(list);return field;
}
function categoryInput(body,value='',label='资料分类'){
 const choices=catalogNames();
 return libLabelInput(body,'phraseCat',label,value,'输入新分类，或从已有分类选择',choices,40);
}
function canonCategory(raw){
 const name=raw.trim();
 if(!name||name==='未分类')return '';
 return groupFor(name)?.name||name;
}
function splitTags(raw){
 const found=new Map(),known=new Map(catalogTags().map(v=>[searchKey(v),v]));
 for(const token of raw.split(/[\s，,、;；#]+/u).filter(Boolean)){
   const k=searchKey(token);if(!found.has(k))found.set(k,known.get(k)||token);
 }
 return [...found.values()];
}
function tagInput(body,values=[],label='标签'){
 const field=sourceField(body,label,'phraseTags',values.join(' '),'空格或逗号分隔，可添加多个');field.maxLength=4096;
 const list=make('div',null,'libTagQuick');
 const cat=$('src-phraseCat');
 const redraw=()=>{
 list.replaceChildren();
 const group=groupFor(canonCategory(cat.value));
 const choices=cat.value.trim()?group?.tags||[]:libUnique(phrases.flatMap(libTags)).slice(0,8);
 for(const tag of choices){
   const b=btn('#'+tag,()=>{
     const current=splitTags(field.value);
     field.value=(current.includes(tag)?current.filter(v=>v!==tag):[...current,tag]).join(' ');
     field.oninput();field.focus();
   });list.append(b);
 }
 field.oninput();
 };
 cat.addEventListener('input',redraw);cat.addEventListener('change',redraw);
 field.oninput=()=>{const picked=splitTags(field.value);for(const b of list.children)b.setAttribute('aria-pressed',String(picked.includes(b.textContent.slice(1))))};
 redraw();body.append(list);return field;
}
function libProjectInput(parent,value){
 const label=make('label','关联项目（选填）','sourceField'),select=make('select');
 label.htmlFor=select.id='phraseProject';projectOptions(select,value||localProject);select.options[0].text='无项目';
 parent.append(label,select);return select;
}
function collectResult(entry){
 if(!entry?.prompt?.text){toast('没有可收藏的正文');return}
 editPhrase(null,{title:(entry.data.goal||'生成的提示词').slice(0,80),text:entry.prompt.text,project:entry.data.project});
}
function editPhrase(original=null,preset=null){
 const edit=original&&!original.builtin,src=preset||original||{};
 const originalFiles=[...(src.attachments||[])];
 const outer=panel(edit?'编辑收藏':original||preset?'存入提示词库':'新建收藏');
 const body=make('div',null,'phraseEditor');outer.append(body);
 const types=make('div',null,'libKinds'),typeButtons=[];
 let kind=src.kind||(original||preset?'prompt':$('libType').value||'prompt');
 body.append(types);
 const title=sourceField(body,'标题（选填）','phraseTitle',src.title,'留空时自动取正文首行或链接域名');title.maxLength=80;
 const url=sourceField(body,'网站或对话链接 *','phraseURL',src.url,'https://…');
 const text=sourceField(body,'提示词正文 *','phraseBody',src.text,'粘贴常用的提示词，保留原文和换行。',5);
 const upload=make('input');upload.type='file';upload.id='libFile';upload.hidden=true;upload.accept=$('files').accept;
 const fileInfo=make('div',null,'libImport');
 const pick=btn('从文档提取文字',()=>upload.click(),'accent');
 fileInfo.append(pick,upload,make('small','支持 PDF、Word、Excel、TXT 等，原件随收藏一起保存。'));body.append(fileInfo);
 const originals=make('div');body.append(originals);
 function showOriginals(){
  originals.replaceChildren();
  originalFiles.forEach((f,i)=>{
   const row=make('div',null,'diskRow');
   const remove=btn('移除原件',()=>{originalFiles.splice(i,1);showOriginals()},'accent');
   row.append(make('span',f.name+' · '+fileSize(f.bytes)),remove);originals.append(row);
  });
 }
 showOriginals();
 const fields=make('div',null,'libPair'),left=make('div'),right=make('div');
 fields.append(left,right);body.append(fields);
 const cat=categoryInput(left,src.category||(libCat==='未分类'?'':libCat));
 const project=libProjectInput(right,src.project||$('libFilter').value);
 const tags=tagInput(body,src.tags||($('libTag').value?[$('libTag').value]:[]));
 const pin=make('input');pin.type='checkbox';pin.id='libPin';pin.checked=!!src.pinned;
 const pinLine=make('label',null,'libPinLine');pinLine.append(pin,make('span','置顶这条收藏'));
 const error=make('p','','error');error.setAttribute('role','alert');body.append(pinLine,error);
 const fillTools=fillLibrary.editor(text);
 const typeText={prompt:['提示词正文 *','填写常用指令，复制时保留原文和换行。','保存提示词'],note:['资料正文 *','粘贴话术、规则或素材，也可从文档提取。','保存资料'],link:['说明或摘录（选填）','记录这个链接的用途和重点，方便以后搜索。','保存链接']};
 const applyKind=k=>{
   if(kind!==k)recommendation?.reset();kind=k;error.textContent='';
   for(const b of typeButtons)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
   url.hidden=url.previousElementSibling.hidden=kind!=='link';
   fillTools.hidden=kind!=='prompt';fileInfo.hidden=kind==='link';text.previousElementSibling.textContent=typeText[k][0];text.placeholder=typeText[k][1];recommendation?.refresh();
 };
 for(const [k,name] of Object.entries(libraryTypes)){
   const b=btn(name,()=>applyKind(k));b.dataset.kind=k;types.append(b);typeButtons.push(b);
 }
 let duplicate='',busy=false,recommendation;
 const valid=()=>{
   if(busy)return false;
   error.textContent='';
   const parsed=kind==='link'?parseSourceUrl(url.value,true):null;
   if(kind==='link'&&!parsed){error.textContent='请填写有效的网站或对话地址。';url.focus();return}
   if(kind!=='link'&&!text.value.trim()){error.textContent='请填写正文或从文档提取文字。';text.focus();return}
   return true;
 };
 const save=async()=>{
   if(!valid())return;
   const parsed=kind==='link'?parseSourceUrl(url.value,true):null;
   const labels=splitTags(tags.value);
   if(labels.some(s=>s.length>32)){error.textContent='单个标签最多 32 个字符，请分成多个标签。';tags.focus();return}
   if(cat.value.trim()==='全部分类'||cat.value.trim().length>40){error.textContent='请换一个分类名称。';cat.focus();return}
   const other=phrases.find(t=>t!==original&&(parsed?t.url===parsed.url:!t.url&&t.text.trim()===text.value.trim()));
   if(other&&duplicate!==other.id){
     error.textContent='已收藏相同内容「'+other.title+'」。再次点击保存可保留两份。';duplicate=other.id;return;
   }
   const item={...(edit&&kind==='prompt'&&original.sceneCard?{sceneCard:original.sceneCard}:{}),...(edit&&original.favorite===false?{favorite:false}:{}),...(edit&&original.lastUsedAt?{lastUsedAt:original.lastUsedAt}:{}),...(edit&&original.communityId?{communityId:original.communityId,communityVersion:original.communityVersion}:{}),...(originalFiles.length||src.attachments?{attachments:originalFiles}:{}),id:edit?original.id:uid(),title:title.value.trim()||[...(parsed?.host||text.value.trim().split('\n')[0])].slice(0,32).join(''),
     text:text.value,url:parsed?.url||'',kind,category:canonCategory(cat.value),tags:labels,project:project.value,pinned:pin.checked,created:Date.now()};
   busy=true;recommendation.setBusy(true);
   try{await saveLibraryChanges([item])}catch{busy=false;recommendation.setBusy(false);error.textContent='未能保存，请检查本机存储或客户端连接。正文仍在此处，可复制备份。';return}
   if(edit)Object.assign(original,item);else phrases.unshift(item);
   if(body.isConnected)closePanel();
   if(!$('libraryPage').hidden){
     if(hub.publicView()){location.hash='/library';renderPage()}resetLibrary();libTab=item.favorite===false?'all':'own';renderLibrary();
     const saved=edit?original:item;
     const ranked=libScope().sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.created-a.created);
     libPage=Math.floor(ranked.indexOf(saved)/libPageSize);fillLibrary.select(saved);renderLibrary();
     const el=fillLibrary.mode()!=='cards'?$('libGrid').querySelector('.readPaper,.fanCurrent'):$('libGrid').children[ranked.indexOf(saved)%libPageSize];
     el?.scrollIntoView({block:'nearest'});el?.classList.add('justSaved');
   }else changeLibrary();
   toast('已存入提示词库 · '+libCategory(item));
 };
 modalActions(body,'保存提示词',save);
 const submit=body.querySelector('.dialogBar button:last-child');
 recommendation=recommendationEditor({body,title,text,url,cat,tags,error,submit,kind:()=>kind,save,valid,caption:()=>typeText[kind][2]});
 upload.onchange=async()=>{
   const file=upload.files[0];if(!file)return;
   busy=pick.disabled=true;recommendation.setBusy(true);pick.textContent='正在提取…';error.textContent='';
   try{
     const s=await readSource(file);
     if(!body.isConnected)return;
     originalFiles.push({name:file.name,file,bytes:file.size,modified:file.lastModified});showOriginals();
     text.value=[text.value,s].filter(Boolean).join('\n\n');
     text.dispatchEvent(new Event('input'));
     if(!title.value.trim())title.value=file.name.slice(0,80);
     pick.textContent='继续添加文档';
   }catch(e){error.textContent='无法提取正文，请手动粘贴文字。'+e.message;pick.textContent='重新选择文档'}
   finally{busy=pick.disabled=false;recommendation.setBusy(false);upload.value=''}
 };
 applyKind(kind);(kind==='link'?url:text).focus({preventScroll:true});
}
function inspectPhrase(t){
 const body=panel(t.title);vault.attachButtons(body,t.attachments);
 body.append(make('p',[libraryTypes[libKind(t)],libCategory(t),...libTags(t).map(x=>'#'+x),libProject(t)].filter(Boolean).join(' · '),'infoLine'));
 const full=make('div',null,'libFull');putMarks(full,libText(t),libTerms(val('libSearch')));body.append(full);
 const bar=make('div',null,'dialogBar');bar.append(hub.isPublic(t)?hub.saveButton(t):btn(t.builtin?'收藏':'编辑',()=>editPhrase(t),'outlined'),btn('用作资料',()=>{closePanel();useLibraryItem(t)},'outlined'),btn('复制全部',async()=>{if(await copyText(libText(t)))hub.used(t)},'outlined blue'));fillLibrary.inspect(t,bar);body.append(bar);
}
function useLibraryItem(t,material=libText(t)){
 const append=()=>{
   hub.used(t);
   const ref=$('reference');
   ref.value=[ref.value.trimEnd(),'【'+t.title+'】\n'+material].filter(Boolean).join('\n\n');
   markDirty();
   if(state){state.formStamp=null;state.invalid=true;state.changed=true}
   if(paused)paused.invalid=true;
   openGenerator();showStage(0);
   $('resources').hidden=false;$('attach').setAttribute('aria-expanded','true');
   ref.focus({preventScroll:true});ref.scrollIntoView({block:'center'});toast('已追加至参考资料');
 };
 if(state?.phase>0)confirmChange('将追加到生成器的参考资料并返回输入页。重新梳理会更新问答和需求卡，已保存的版本不受影响。',append);
 else append();
}
function bulkStatus(){
 $('bulkCount').textContent='已选 '+libSelect.size+' 条';$('updateLib').disabled=!libSelect.size;
 $('selectLib').textContent=[...$('libGrid').querySelectorAll('input')].every(e=>e.checked)?'取消本页全选':'全选本页';
}
async function updateLibraryGroup(items,patch,error,done){
 const updated=items.map(t=>({...t,...patch(t)}));
 try{await saveLibraryChanges(updated)}catch{error.textContent='未能保存，原内容已保留。请检查本机存储或客户端连接。';if(!error.isConnected)$('dialogContent').append(error);return}
 items.forEach((t,i)=>Object.assign(t,updated[i]));closePanel();changeLibrary();done?.();
}
$('bulkLib').onclick=()=>{libPage=0;libSelect=new Set();renderLibrary()};
$('cancelBulk').onclick=()=>{libSelect=null;renderLibrary()};
$('updateLib').onclick=()=>{
 const items=[...libSelect],body=panel('整理 '+items.length+' 条收藏');
 const cat=categoryInput(body,'','移至分类（留空不改，填写“未分类”可移出）');
 const tags=tagInput(body,[],'追加标签（保留原标签）');
 const error=make('p','','error');body.append(error);
 modalActions(body,'应用更改',()=>{
   const name=cat.value.trim(),labels=splitTags(tags.value);
   if(!name&&!labels.length||name==='全部分类'||labels.some(t=>t.length>32)){error.textContent='请填写有效分类或标签，每个标签不超过 32 个字符。';return}
   updateLibraryGroup(items,t=>({category:name?canonCategory(name):t.category,tags:splitTags([...libTags(t),...labels].join(' '))}),error,()=>{resetLibrary();libTab='own';renderLibrary();toast('已整理 '+items.length+' 条收藏')});
 });
};

// Suggestions are just metadata. No write occurs until the editor's confirm button.

function recommendationPayload(kind,text,parsed,title){
 const raw=text.trim();
 return {资料类型:libraryTypes[kind],原有标题:title.trim(),正文摘录:raw.length<=6000?raw:raw.slice(0,4200)+'\n…中间部分略…\n'+raw.slice(-1750),
    链接域名:parsed?.host||'',分类目录:catalog.groups.filter(g=>g.name).map(g=>({分类:g.name,标签:[...g.tags]}))};
}
function parseRecommendation(raw){
 const data=unpack(raw);
 const bad=()=>{throw Error('AI 返回的标题、分类或标签无效，已保留原填写。请重新推荐或手动保存。')};
 if(!nonempty(data.title)||data.title.length>80||/[\r\n]/.test(data.title)||!nonempty(data.category)||!Array.isArray(data.tags)||data.tags.length>3)bad();
 const group=groupFor(data.category.trim()==='未分类'?'':data.category.trim());
 if(!group||!group.name&&data.tags.length)bad();
 const tags=data.tags.map(v=>{
   const choice=nonempty(v)&&group.tags.find(t=>sameLabel(t,v.replace(/^#/,'').trim()));
   if(!choice)bad();
   return choice;
 });
 return {title:data.title.trim(),category:group.name,tags:[...new Set(tags)]};
}
function recommendationEditor({body,title,text,url,cat,tags,error,submit,kind,save,valid,caption}){
 const bar=submit.parentElement,dialogTitle=$('dialogTitle').textContent;
 const head=make('div',null,'recommendHead');head.id='recPreview';head.hidden=true;
 const summary=make('div'),switchBack=btn('恢复原填写',()=>{setFields(previous);reset()},'accent');
 head.append(summary,switchBack);body.prepend(head);
 const settings=btn('模型设置',()=>{
   const where=location.hash;
   body.remove();
   $('panel').addEventListener('close',()=>{
     if(location.hash!==where||$('panel').open)return;
     const outer=panel(dialogTitle);outer.append(body);refresh();
   },{once:true});
   showModelSettings();
 },'accent');
 const info=make('div',null,'recommendInfo'),notice=make('span');
 info.append(notice,settings);bar.before(info);
 const manual=btn('手动保存',save,'outlined');
 manual.id='manualSave';
 const run=btn('',suggest,'outlined');run.id='recommendPhrase';
 bar.insertBefore(manual,submit);bar.insertBefore(run,submit);
 let previous=null,ready=false,applied=null;
 const metadata=[title.previousElementSibling,title,cat.closest('.libPair'),tags.previousElementSibling,tags,tags.nextElementSibling];
 const anchors=metadata.map(node=>{
   const mark=document.createComment('field position');node.before(mark);return mark;
 });
 const reviewFields=make('div',null,'recommendedFields');reviewFields.hidden=true;head.after(reviewFields);
 function placeFields(preview){
   reviewFields.hidden=!preview;
   if(preview)reviewFields.append(...metadata);
   else metadata.forEach((node,i)=>anchors[i].after(node));
 }
 function setFields(values){
   title.value=values.title;cat.value=values.category;tags.value=values.tags;
   cat.dispatchEvent(new Event('input'));tags.oninput();
 }
 function refresh(){
   const m=modelRoute(),connected=['session','api'].includes(m.via);
   const turn=connected?'AI 推荐并预览':'AI 推荐';
   run.innerHTML=icon('Sparkles')+(ready?'重新推荐':turn);
   run.className='outlined'+(connected&&!ready?' blue':'');
   submit.hidden=connected&&!ready;
   submit.textContent=ready?'确认保存':caption();
   manual.hidden=!connected||ready;
   info.hidden=ready;
   notice.textContent=connected?'推荐时向 '+m.name+' 提交本条标题、最多 6000 字正文、链接域名和分类标签。'+(m.via==='api'?'可能产生费用。':''):'可直接保存，或连接模型获取标题、分类和标签建议。';
 }
 function reset(){
   if(ready){ready=false;placeFields(false);head.hidden=true;$('dialogTitle').textContent=dialogTitle;summary.replaceChildren()}
   refresh();
 }
 async function suggest(){
   if(aiActive('recommend')||run.disabled||!valid())return;
   const m=modelRoute();
   if(!['session','api'].includes(m.via)){settings.click();return}
   const parsed=kind()==='link'?parseSourceUrl(url.value,true):null;
   if(parsed&&!text.value.trim()&&!title.value.trim()){
     error.textContent='请先补充链接用途或摘录。AI 不会访问链接，只有域名不足以判断内容。';text.focus();return;
   }
   error.textContent='';
   const payload=recommendationPayload(kind(),text.value,parsed,title.value);
   const version=()=>JSON.stringify([kind(),text.value,url.value,title.value,cat.value,tags.value]);
   const initial=version();
   await runAI(m,async ask=>{
     const rec=parseRecommendation(await ask('recommend','AI 正在推荐标题、分类和标签',{},payload));
     if(!body.isConnected||!$('panel').open)return;
     if(!ready)previous={title:title.value,category:cat.value,tags:tags.value};
     ready=true;
     applied={...rec,tags:rec.tags.join(' ')};setFields(applied);placeFields(true);
     summary.replaceChildren(make('strong','AI 推荐 · 尚未保存'),make('p','可以修改下方标题、分类和标签，确认后再入库。'));
     head.hidden=false;$('dialogTitle').textContent='确认收藏';refresh();
     $('dialogContent').scrollTop=0;
     title.focus({preventScroll:true});
   },suggest,{scope:'recommend',anchor:bar,current:()=>body.isConnected&&$('panel').open&&initial===version()});
 }
 body.addEventListener('input',e=>{if(e.isTrusted)clearAI('recommend')});
 for(const el of [text,url])el.addEventListener('input',()=>{if(ready){const keep={...previous};for(const [k,el] of Object.entries({title,category:cat,tags}))if(el.value!==applied[k])keep[k]=el.value;setFields(keep);reset();error.textContent='内容已更新，请重新推荐或手动填写。'}});
 refresh();
 return {reset,refresh,setBusy(flag){run.disabled=manual.disabled=submit.disabled=flag}};
}
// Whitespace separates terms. A term can match across line breaks.
// Build highlights from text nodes, never from user-supplied markup.
const libTerms=s=>[...new Set(s.trim().toLocaleLowerCase().split(/\s+/u).filter(Boolean))];
function keywordRank(t,terms){
 if(!terms.length)return 1;
 const fields=[t.title,libCategory(t),...libTags(t),libProject(t),t.legacyCategory||'',libraryTypes[libKind(t)],t.text,t.url||''].map(searchKey);
 const title=fields[0],joined=terms.join('');
 let score=title===joined?180:title.includes(joined)?60:0;
 for(const term of terms){
   let best=0;
   for(let i=0;i<fields.length;i++){
     const s=fields[i],pos=s.indexOf(term);
     if(pos===-1)continue;
     const weight=i===0?80:i<fields.length-2?44:16;
     best=Math.max(best,weight+(s===term?20:pos===0?8:0));
   }
   if(!best)return 0;
   score+=best;
 }
 return score;
}
function libRanges(s,terms){
 if(!terms.length||!s)return [];
 const map=[],parts=[];
 for(let i=0;i<s.length;){
   const cp=String.fromCodePoint(s.codePointAt(i));
   if(!/\s/u.test(cp)){
     const c=cp.toLocaleLowerCase();parts.push(c);
     for(let j=0;j<c.length;j++)map.push([i,i+cp.length]);
   }
   i+=cp.length;
 }
 const flat=parts.join(''),ranges=[];
 for(const term of terms){
   let i=flat.indexOf(term);
   while(i>=0){
     ranges.push([map[i][0],map[i+term.length-1][1]]);
     i=flat.indexOf(term,i+term.length);
   }
 }
 return ranges.sort((a,b)=>a[0]-b[0]);
}
function putMarks(el,s,terms){
 const ranges=libRanges(s,terms);
 if(!ranges.length){el.textContent=s;return}
 let start=0;
 for(let i=0;i<ranges.length;i++){
   let [left,right]=ranges[i];
   while(i+1<ranges.length&&ranges[i+1][0]<=right)right=Math.max(right,ranges[++i][1]);
   if(left>start)el.append(document.createTextNode(s.slice(start,left)));
   el.append(make('mark',s.slice(left,right)));start=right;
 }
 el.append(document.createTextNode(s.slice(start)));
}
function libSnippet(text,terms){
 if(text.length<=156)return text;
 const s=searchKey(text);
 let first=Infinity;
 for(const term of terms){const i=s.indexOf(term);if(i>=0)first=Math.min(first,i)}
 let start=0;
 if(Number.isFinite(first)&&first>30){
   let left=first-30;
   while(start<text.length&&left>0)if(!/\s/.test(text[start++]))left--;
 }
 if(/[\uDC00-\uDFFF]/.test(text[start]))start--;
 const excerpt=[...text.slice(start,start+312)].slice(0,156).join('');
 return (start?'…':'')+excerpt+(start+excerpt.length<text.length?'…':'');
}

function searchCandidates(scope,include){
 return scope.map((t,i)=>{
   const row={id:i+1,标题:t.title,类型:libraryTypes[libKind(t)],分类:libCategory(t),标签:libTags(t)};
   if(include){
     const content=t.text.trim();
     row.摘录=content.length<=480?content:content.slice(0,350)+'…'+content.slice(-129);
   }
   return row;
 });
}
function parseLibHits(raw,batch,scope){
 const parsed=unpack(raw),ids=new Set(batch.map(x=>x.id)),out=new Map();
 if(!Array.isArray(parsed.matches))throw Error('无法识别检索结果，请重试。');
 for(const row of parsed.matches){
   if(!row||!ids.delete(row.id)||!Number.isInteger(row.score)||row.score<1||row.score>100||!nonempty(row.reason))throw Error('AI 返回了未知编号、重复编号或不完整的匹配依据。请重试。');
   out.set(scope[row.id-1],{score:row.score,reason:row.reason.trim().slice(0,120)});
 }
 return out;
}
function semanticSearch(){
 const query=val('libSearch'),scope=libScope(),m=modelRoute();
 if(aiActive('library'))return;
 if(!query){toast('先输入想找的内容，例如“客户回访怎么开口”');$('libSearch').focus();return}
 if(!scope.length){toast('当前筛选范围为空，请先调整筛选条件');return}
 if(!requireModel(m))return;
 const size=20,rounds=Math.ceil(scope.length/size);
 const b=panel('AI 语义搜索');
 const include=make('input');include.type='checkbox';include.id='libInclude';include.checked=true;
 const l=make('label',null,'libPinLine');l.append(include,make('span','附上正文摘录，每条最多 480 字'));
 b.append(make('p','查找「'+query+'」'),make('p','按当前筛选范围检索 '+scope.length+' 条，包含 '+scope.filter(t=>!t.builtin).length+' 条个人收藏。发送查询、标题、类型、分类和标签。不会另附项目名、链接字段、原文件或历史记录。','infoLine'),l);
 const preview=make('details',null,'recap'),summary=make('summary','预览将发送的内容'),sample=make('pre',null,'libFull');
 preview.append(summary,sample);b.append(preview);
 const refresh=()=>{if(preview.open)sample.textContent=JSON.stringify({查询:query,候选:searchCandidates(scope,include.checked)},null,2)};
 preview.ontoggle=include.onchange=refresh;
 b.append(make('p','使用 '+m.name+'，共 '+rounds+' 次请求。'+(m.via==='api'?'服务商可能收费。':''),'infoLine'));
 const bar=make('div',null,'dialogBar');
 bar.append(btn('取消',closePanel,'outlined'),btn('模型设置',showModelSettings,'outlined'),btn('开始搜索',()=>{
   const data=searchCandidates(scope,include.checked);
   closePanel();
   runAI(m,async ask=>{
     const matches=new Map();
     for(let i=0;i<rounds;i++){
       const batch=data.slice(size*i,size*(i+1));

       const raw=await ask('search','AI 正在查找相关资料 · '+(i+1)+' / '+rounds,{},{查询:query,候选:batch});
       for(const [t,v] of parseLibHits(raw,batch,scope))matches.set(t,v);
     }
     if(query!==val('libSearch'))return;
     libAI={query,scope,matches,model:m.name};libPage=0;libSelect=null;$('libOrder').value='rank';renderLibrary();
   },semanticSearch,{scope:'library',current:()=>{
     const now=libScope();
     return val('libSearch')===query&&now.length===scope.length&&now.every((t,i)=>t===scope[i]);
   }});
 },'outlined blue'));
 b.append(bar);
}
$('semanticSearch').onclick=semanticSearch;

// Only the current brief goes to the host. No project history, local paths,
// parser buffers, media bytes or saved library entries are included.
function briefMetadata(d){
  const mode=modes[d.kind]?.title||'由 AI 判断';
  const refs=d.files.filter(f=>!f.url&&(isMedia(f)||!f.text)).map(f=>f.name);
  const links=d.files.filter(f=>f.url).length;
  const notice=[refs.length?'请在目标平台另附原件：'+refs.join('、')+'。':'',links?'网页仅转交了 '+links+' 条链接和填写的摘录，请核对访问权限。':''].filter(Boolean).join(' ');
  return {mode,refs,notice};
}
function requestFields(d,simulate=false){
  const x=briefMetadata(d);
  return {
    角色:d.role||'由 AI 判断',任务类型:x.mode,背景:d.background,目标:d.goal,使用对象:d.audience,
    参考依据:d.basis,必须做到:d.must,违禁与边界:d.avoid,信息不足时:d.missing,交付形式:d.output,
    验收标准:d.criteria,使用平台:d.place,结果格式:d.format||'根据目标自动选择',
    格式和结构:d.spec||'自动设计合适的结构',补充约束:d.limits,
    提示词上限:promptLimits(d).label,精细度:levels[d.detail][0],
    模拟案例:simulate?'另附一份模拟结果，注明虚构部分':'不需要',
    参考资料:d.reference,附件和链接:d.files.map(f=>({
      类型:sourceNames[f.type],名称:f.title||f.name,平台:f.platform,链接:f.url,
      内容说明:f.summary,用途:f.use,重点时段:f.range,时长:f.duration,正文或摘录:f.text
    })),另需原件:x.refs
  };
}
function studioRequest(d,simulate=false){return JSON.stringify(requestFields(d,simulate),null,2)}
const studioAgents={
 codex:['Codex','Codex 本地项目对话'],workbuddy:['WorkBuddy','WorkBuddy 本机任务'],
 doubao:['豆包','豆包「工作 → 本地电脑」'],qianwen:['千问','千问 Go!「本地电脑」'],
 dsh:['DeepSeek Harness','DeepSeek Harness 本地对话'],antigravity:['Antigravity','反重力的本地对话（This Computer）'],
 generic:['其他 Agent','支持本机任务的 Agent 对话']
};
const studioClient=document.documentElement.dataset.studioClient;
const studioACP=document.documentElement.dataset.acpModel;
const studioIndependent=studioACP!==undefined||!!document.documentElement.dataset.cliClient;
const studioManaged=document.documentElement.dataset.agentRunner==='1';
const studioAgentName=()=>document.documentElement.dataset.agentLabel||studioAgents[studioClient]?.[0]||'客户端';
const studioModelName=()=>studioAgentName()+(studioIndependent?' 独立会话'+(studioACP?' · '+studioACP:''):' 当前对话');
let installTarget=Object.hasOwn(studioAgents,studioClient)?studioClient:'codex',studioCaps=null;
let studioListening=!studioManaged,studioRefreshing=false;
const historySetup=false;
let buddy={mode:'',admin:false,rev:''};
const choiceLabels={shared:'自动保存到本机',manual:'按需保存',test:'独立测试'};
const choiceNotes={
 test:'从空白开始，自动保存到独立测试区。不会读取或更改正式历史。',
 shared:'和这台电脑上的其他工作台共享，可单次关闭。',
 manual:'仅在主动选择项目或「未分类」后保存。'
};
const wbDefault=()=>!buddy.mode||buddy.mode==='manual'||!db?temporary:localProject;
async function buddyStart(){
  document.querySelector('main').inert=true;
  try{
    buddy=await (await sessionFetch('history-choice')).json();
    if(!buddy.mode)return buddyChoose();
    await startStudio();
    if(!buddy.admin)$('pageLead').dataset.buddy='standalone';
  }catch{storageProblem('无法读取保存偏好。请在客户端重新打开工作台，检查本机保存权限。')}
}
function buddyChoose(){
  const d=make('dialog',null,'wbChoose');
  d.setAttribute('aria-labelledby','wbTitle');
  const title=make('h2','自动保存新提示词到历史记录？');title.id='wbTitle';
  d.append(make('small','SUSU5　/　'+studioAgentName()),title,
    make('p','为这个客户端选择一次。以后可在「同步」更改。'));
  const issue=make('p','','error');
  const setup=studioFlow.setup(d);
  for(const [mode,label] of Object.entries(choiceLabels)){
    if(mode==='test'&&studioClient!=='workbuddy')continue;
    const option=make('button');option.type='button';option.dataset.choice=mode;
    option.append(make('strong',label+(mode===buddy.mode?' · 当前':'')),make('span',choiceNotes[mode]));
    option.onclick=async()=>{
      if(mode===buddy.mode){d.close();return}
      if(buddy.mode&&(pendingSaves||[...aiTasks.values()].some(t=>t.running)||hasDraft())){
        issue.textContent='请先保存或清空草稿，等待任务完成再切换。';return;
      }
      d.inert=true;
      try{
        await sessionFetch('history-choice',JSON.stringify({mode,previous:buddy.rev}));
        setup(mode);location.reload();
      }catch{d.inert=false;issue.textContent='未能记住选择。请刷新页面，检查是否已在其他窗口更改设置。'}
    };
    d.append(option);
  }
  d.append(make('p','正式保存时，附件原件将一起保存在所选文件夹。仅本次会话的内容不会归档。'),issue);
  if(buddy.mode)d.append(btn('取消',()=>d.close(),'quiet'));
  else d.oncancel=e=>e.preventDefault();
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}
function buddySettings(){
  const info=sxBox(studioAgentName()+' · '+choiceLabels[buddy.mode]);
  info.id='wbSettings';
  info.append(make('p',choiceNotes[buddy.mode]),btn('更改保存方式',buddyChoose,'outlined blue'));
  $('pageLead').textContent=buddy.mode==='test'?'正在使用独立测试区。':!buddy.admin?'本机工作台可直接保存。收取其他对话成稿需另行启用同步服务。':'管理本机历史和其他客户端提交的提示词。';
  $('wbSettings')?.remove();$('sxMain').before(info);
}
function buddyAudit(d){
  return {filing:!!historySetup&&d.project!==temporary&&!d.saveMatter};

}
function buddyName(value){
  if(typeof value!=='string')return '';
  const label=value.trim().replace(/\s+/g,' ');
  return !label||label.length>50||['仅本次会话','未分类','全部项目'].includes(label)?'':label;
}
function buddyFile(d,prompt,manual){
  const project=d.project||localProject;
  const a=prompt.audit;
  if(!historySetup||manual||prompt.imported||!a?.passed||!db||project===temporary||d.saveMatter)return d;
  let target=project,folder,createdProject;
  const name=buddyName(a.filing?.project),topic=buddyName(a.filing?.matter);
  if(project===localProject&&name&&!buddyExplicit){
    let item=projects.find(x=>searchKey(x.name)===searchKey(name));
    if(!item){
      item=createdProject={id:uid(),created:Date.now(),name};
      projects.unshift(item);
    }
    target=item.id;
  }
  if(topic)folder=matters.find(x=>x.project===target&&searchKey(x.name)===searchKey(topic));
  return {...d,project:target,saveMatter:folder?.id||'',wbTitle:topic,wbNew:createdProject};
}
let buddyExplicit=false;
function buddyReset(){
  buddyExplicit=false;
  $('project').value=wbDefault();
  syncProjectLead();
}

/* Web edition. A public page never connects to a visitor's model or loopback service. */
const modelConfig={name:'未连接 AI 模型',source:'client'},modelToken='';
const availableClient=()=>'';
const routeModel=()=>'manual';
const protectedMessage='内置提示词属于受保护内容，无法查看或导出。';
const sessionFetch=async()=>{throw new Error('本网页未连接本机服务。')};
const callModel=sessionFetch,askSession=sessionFetch;
let selectedClient='codex';
function showModelSettings(){
 const root=panel('设置');vault.tabs(root,false);
 root.classList.add('webSetup');
 const top=make('div',null,'webIntro');
 top.append(make('strong','未连接 AI 模型'),make('p','当前网页可以编辑需求、选模板、整理提示词库和查看网页历史。生成、优化和跨客户端同步需要在本机工作台使用。'));
 root.append(top);
 const tabs=make('div',null,'webTabs');
 const area=make('section',null,'webSteps');
 const installTab=btn('连接客户端',()=>switchTab(false)),apiTab=btn('在本机配置 API',()=>switchTab(true));
 tabs.append(installTab,apiTab);
 root.append(tabs,area);
 function switchTab(api){
  installTab.setAttribute('aria-pressed',String(!api));
  apiTab.setAttribute('aria-pressed',String(api));area.replaceChildren();
  if(api){
   area.append(make('h3','在本机配置 API'),make('p','网页不会接收密钥。先用已安装技能的客户端打开本机工作台，再进入「模型设置 → 配置 API」。'),
    make('p','选择服务商，填写模型名称和密钥，测试通过后再使用。密钥只在当次本机页面有效。'),
    btn('查看客户端连接方式',()=>switchTab(false),'outlined blue'));
   return
  }
  const launch="请在当前本机客户端打开 SUSU5 提示词工作台并连接可用模型。已有 susu5-ai-prompt-generator 技能就直接启动，不覆盖。未安装时先确认 Node.js 18+，仅从 https://susu5.cn/downloads/SUSU5-Connect.cjs 下载到新临时目录，禁止跟随重定向，核对文件 SHA-256 为 ae703576e4b46c8e88420761711ec2cdd76a6931c17dde8ce8bd6c9b1b8a757b，匹配后在该目录运行 node SUSU5-Connect.cjs --connect ，让安装器识别客户端并打开一次。若返回 current 模式，请按已安装技能的会话协议继续连接。下载或校验失败请停止并提示我从 https://susu5.cn/downloads/ 手动安装。首次由我选择数据目录、保存和同步权限，保留现有历史和设置。";
  const go=make('div',null,'webBar');
  const download=make('a','手动安装','outlined blue');download.href='../downloads/index.html';download.id='studioDownloads';download.target='_blank';download.rel='noopener';
  if(launch)go.append(btn('复制连接指令',()=>copyText(launch,'已复制，请在客户端本机对话中发送'),'go'));go.append(download);
  area.append(make('h3','在客户端使用 AI'),make('p','复制指令，发送到本机 AI 客户端。首次使用会校验并安装技能，已安装会直接打开。'),go,
    make('p','网页和客户端独立保存，可通过「设置 → 数据与备份」转移资料。','webFoot'));
 }

 switchTab(false);
 $('panel').addEventListener('close',()=>root.classList.remove('webSetup'),{once:true});
}

$('modelSettings').onclick=showModelSettings;

const keys=['context','people','goal','basis','must','avoid','missing','output','pass'];
const labels={context:'任务背景',people:'使用人和对象',goal:'这次的目标',basis:'参考依据',must:'必须做到',avoid:'违禁与边界',missing:'信息不足时',output:'交付形式',pass:'怎样算完成'};
const fieldsHelp={context:'已经发生了什么？',people:'谁来用，最后给谁看？',goal:'最希望达成的结果',basis:'可依据哪些真实资料？',must:'一定要保留的关键信息或动作',avoid:'禁用词、隐私和不可承诺的事项，也可填写“无额外限制”',missing:'缺少证据时是留空、追问，还是标为待核实？',output:'交付什么、用什么形式、成品多长？',pass:'说一个能直接检查的完成标准'};
const q=(field,title,options,multi=false,hint='')=>({field,title,options,multi,hint});
const cases=[
  {
    "icon": "MessageCircleMore",
    "name": "试课后跟进",
    "summary": "家长说孩子喜欢试听课，但没时间上。怎么接着聊？",
    "raw": "试听后家长说孩子喜欢老师，但课外活动太多。我想在微信上接着聊，又不想显得在催报名。"
  },
  {
    "icon": "NotebookPen",
    "name": "整理会议记录",
    "summary": "开完会有一堆零散笔记，帮我理清下一步要做的事。",
    "raw": "我们开完项目会，我手上有一堆零散笔记。想发到项目群，让大家知道下一步该做什么。"
  },
  {
    "icon": "ChartNoAxesCombined",
    "name": "分析转化数据",
    "summary": "两个渠道的试听和付费数据差很多，想知道差在哪。",
    "raw": "我们有两个渠道的试听和付费数据，想给运营负责人讲清楚为什么表现不一样。"
  }
];

const stages=['start','ask','review','finish'];
const stepNames=['说说想法','补充细节','核对需求','获取提示词'];
const defaults=()=>({platform:'ChatGPT',length:'3000',detail:'normal'});
const emptyAnswer=()=>({selected:[],free:'',unsure:false});
let state=null,directMode=false,paused=null,seed={},savedSettings=defaults();
function showStage(index){
 window.susuDraftChanged?.();
 if(state)state.phase=index;
 $('start').hidden=directMode;$('direct').hidden=!directMode;
 const pages=[directMode?'direct':'start',...stages.slice(1)];
 for(const [i,id] of pages.entries())$(id).hidden=i!==index;
 if(index===0&&!directMode)renderSeed();
 $('navDirect').setAttribute('aria-pressed',String(directMode));
 $('navGuide').setAttribute('aria-pressed',String(!directMode));
 $('navDirect').hidden=index!==0&&!directMode;
 $('navGuide').hidden=index!==0&&directMode;
 $('progress').hidden=index===0;document.body.dataset.phase=index;
 $('generatorPage').dataset.mode=directMode?'direct':'guide';
 if(!directMode&&index===0)$('belowPad').append($('saveLine'));
 else if(directMode&&index===0)$('direct').querySelector('.directActions').before($('saveLine'));
 else if(index===2)$('review').querySelector('.confirmBar').before($('saveLine'));
 else $('privacyLine').before($('saveLine'));
 $('quickSettings').hidden=directMode||index!==0;
 $('saveLine').hidden=index===3||index===1||(index===2&&state?.view!=='card');
 refreshSettings();
  const names=directMode?['填写需求卡',null,...stepNames.slice(2)]:[stepNames[0],state?.list?.length?stepNames[1]:null,...stepNames.slice(2)];
 $('steps').innerHTML=names.map((t,j)=>!t?'':'<li class="'+(index===j?'here':index>j?'done':'')+'"><button data-step="'+j+'" '+(j>=index?'disabled':'')+' '+(j===index?'aria-current="step"':'')+'><b>'+(j<index?icon('Check'):j+1-(!names[1]&&j>1?1:0))+'</b>'+t+'</button></li>').join('');
 [...$('steps').querySelectorAll('button')].forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.step);
   if(i===0){showStage(0);return}
   if(i===1){askAt(0);return}
   if(i===2){if(!state.compiled){showStage(0);return}review()}
 });
 if(!$('generatorPage').hidden&&!$('panel').open&&(index!==0||state||directMode)){
   window.scrollTo({top:0,behavior:'instant'});$(pages[index]).querySelector('h1')?.focus({preventScroll:true});
 }
 if(!$('generatorPage').hidden)document.title='提示词生成 · SUSU5 Prompt Studio';
}
function reset(){
 window.susuDraftChanged?.();
 window.susuView?.reset();
 clearAI('generator');
 resetDirect();currentEntry=null;if(historySetup)buddyReset();syncSaveMatter('');restored=false;dirty=false;setTemplate('');revisionBanner(null);handoffStatus('');state=null;uploads=[];$('idea').value='';$('resources').hidden=true;$('attach').setAttribute('aria-expanded','false');showFiles();showStage(0);
}
$('again').onclick=()=>confirmChange('重新开始会清空两种输入方式中的内容、资料和回答。',()=>{const stay=directMode;reset();if(stay)openDirect()});

$('navGuide').onclick=()=>{if(directMode)openGuide();else {if(state?.phase)showStage(0);$('idea').focus()}};
$('attach').onclick=()=>{$('resources').hidden=!$('resources').hidden;$('attach').setAttribute('aria-expanded',String(!$('resources').hidden))};
function chooseExample(i){
 const fill=()=>{const config={...savedSettings},destination=currentEntry?'':$('saveMatter').value;reset();syncSaveMatter(destination);savedSettings=config;refreshSettings();$('idea').value=cases[i].raw;$('idea').focus();dirty=true};
 if(populated())confirmChange('使用示例会替换本次输入和资料。要继续吗？',fill);
 else fill();
}
function addExamples(where){
 cases.forEach((c,i)=>{
   const b=btn('',()=>chooseExample(i),'starter s'+i);
   b.innerHTML='<span class="exampleIco">'+icon(c.icon)+'</span><strong>'+esc(c.name)+'</strong>'+icon('MoveUpRight')+'<p>'+esc(c.summary)+'</p>';where.append(b);
 });
}
addExamples($('examples'));
$('idea').oninput=()=>{clearAI('generator');dirty=true;updateForm()};
$('idea').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();$('generate').click()}};
function fresh(raw,c,ai,tour=false){
 return {raw,c,ai,tour,rev:1,serial:0,decisions:[],view:'recap',at:0,phase:0,answers:[],card:null,settings:{...savedSettings},changes:new Set(),pending:new Set(),suggested:new Set(),result:'',example:false,signature:JSON.stringify(materials())};
}
function beginGuide(force=false){
 if(aiActive('generator'))return;
 if(fixedFormat()&&(($('answerKind').value==='自定义'&&!val('answerSpec'))||($('answerKind').value==='JSON'&&/^\s*[\[{]/.test(val('answerSpec'))&&!validJSON(val('answerSpec'))))){
   openDirect();invalidFormat();return;
 }
 const raw=$('idea').value.trim();
 if(!raw){$('inputNote').textContent='先写一句你想做的事，或点下方示例试试。';$('idea').focus();return}
 if(uploads.some(f=>f.busy))return;
 const begin=()=>startSmart(raw,force);
 if(state&&state.raw===raw&&(state.invalid||state.signature!==JSON.stringify(materials()))){
   const s=state,last=s.list.length-1;
   if(last>=0&&!answerAt(last)&&!s.answers[last]?.unsure){s.list.pop();s.answers.pop()}
   s.at=Math.max(0,s.list.length-1);
   s.signature=JSON.stringify(materials());s.invalid=false;
   invalidateIntake(s);runIntake(s,force);return;
 }
 if(state&&!state.invalid&&state.raw===raw&&state.signature===JSON.stringify(materials())){
   if(state.compiled&&state.compiled.stamp===intakeStamp(state)){review();return}
   if(force){nextSmart(true);return}
   if(state.list?.length){askAt(state.at);return}
   if(state.decisions.length){runIntake(state,true);return}
 }
 if(state&&(state.list?.length||state.card))confirmChange('按新的内容重新梳理？原问答将不再沿用，已保存的历史不受影响。',begin);else begin();
}
$('generate').onclick=()=>beginGuide();
$('quickDraft').onclick=()=>beginGuide(true);
function answerAt(i){
 const a=state.answers[i];if(!a||a.unsure)return '';
 const parts=a.selected.map(n=>state.list[i]?.options[n]).filter(Boolean);
 if(a.free.trim())parts.push(a.free.trim());
 return parts.join('；');
}
function responseSheet(){
 return state.list.flatMap((item,i)=>answerAt(i)||state.answers[i]?.unsure?[{题目:item.title,对应:labels[item.field],回答:answerAt(i)||'未确定'}]:[]);
}
function sideNote(){
 const items=state.list.map((item,i)=>i<state.at?'<button class="noteLine" data-back="'+i+'"><span>'+esc(labels[item.field])+icon('Pencil')+'</span><strong>'+esc(answerAt(i)||'还没想好')+'</strong></button>':'').join('');
 return '<aside class="notes"><div class="noteTitle">'+icon('NotebookText')+'已整理的信息</div><div class="known"><small>'+'AI 已理解'+'</small><p>'+esc(state.list[state.at].known)+'</p></div>'+items+
 (materials().length?'<button class="textAct" id="viewDocs">'+icon('Paperclip')+'查看 '+materials().length+' 份资料</button>':'')+
 '<div class="noteFoot">'+icon('PenLine')+'确认前都可以再改</div></aside>';
}
function askAt(i){
 state.at=i;const item=state.list[i];const a=state.answers[i]??=emptyAnswer();
 const mode='第 '+(i+1)+' 题 · 按需补充';
 const content=$('ask');
 content.innerHTML='<div class="askGrid"><div class="surface question">'+
 '<div class="qtop"><span>'+icon('Sparkles')+' '+mode+'</span><button id="draftNow" class="accent">先看草稿</button></div>'+
 '<h1 tabindex="-1">'+esc(item.title)+'</h1><p class="caption">'+(item.multi?'可多选':'选一项')+'，也可以用自己的话回答。'+esc(item.hint||'')+'</p>'+
 '<div class="choicesList">'+item.options.map((t,j)=>'<button class="option '+(item.multi?'multi':'')+'" data-pick="'+j+'"><i>'+icon('Check')+'</i><span>'+esc(t)+'</span>'+(state.tour&&j===0?'<small>示例选择</small>':'')+'</button>').join('')+'</div>'+
 '<textarea rows="2" id="custom" aria-label="自己写或补充" placeholder="也可以自己写，或补充一点细节…">'+esc(a.free)+'</textarea>'+
 '<div class="qfoot"><button class="subtle" id="previous">'+icon('ChevronLeft')+(i?'上一题':'修改想法')+'</button><button class="subtle" id="unsure">还没想好</button>'+
 '<button id="next" class="go">'+(i===4?'整理需求':'继续')+icon('ArrowRight')+'</button></div></div>'+sideNote()+'</div>';
 const redraw=()=>{
   [...content.querySelectorAll('[data-pick]')].forEach((el,j)=>el.setAttribute('aria-pressed',String(a.selected.includes(j))));
   $('next').disabled=!answerAt(i);
 };
 const changed=()=>{dirty=true;
   a.unsure=false;
   state.list.length=state.answers.length=i+1;
   state.changes.clear();state.decisions=[];state.card=null;invalidateIntake(state);redraw();
 };
 content.querySelectorAll('[data-pick]').forEach((el,j)=>el.onclick=()=>{
   const alternate=/^没有(其他|额外)/.test(item.options[j]);
   if(a.selected.includes(j))a.selected=a.selected.filter(n=>n!==j);
   else if(!item.multi||alternate)a.selected=[j];
   else a.selected=[...a.selected.filter(n=>!/^没有(其他|额外)/.test(item.options[n])),j];
   changed();
 });
 $('custom').oninput=()=>{a.free=$('custom').value;changed()};
 content.querySelectorAll('[data-back]').forEach(el=>el.onclick=()=>askAt(+el.dataset.back));
 if($('viewDocs'))$('viewDocs').onclick=()=>materialList(dataFromForm());
 $('previous').onclick=()=>i?askAt(i-1):showStage(0);
 $('unsure').onclick=()=>{a.selected=[];a.free='';$('custom').value='';changed();a.unsure=true;advance()};
 $('draftNow').onclick=()=>{
   if(!answerAt(i))a.unsure=true;
   nextSmart(true);
 };
 $('next').onclick=advance;
 redraw();showStage(1);
}
function advance(){
 if(aiActive('generator'))return;
 const i=state.at;
 if(i+1<state.list.length){askAt(i+1);return}
 if(state.compiled&&state.compiled.stamp===intakeStamp(state)){state.view='recap';review();return}
 nextSmart();
}


// The form and the interview share one set of references and one approval screen.
// Preserve a paused interview until the user changes something that affects its questions.
const directInput=k=>$('d-'+k);
const emptyRestrictions='无额外限制';
const additionalLabels={kind:'任务类型',role:'AI 身份',extra:'补充要求',format:'固定回答格式'};
let previousDraft='',guidedMaterialsOpen=false,carryNotes={},carryPending=new Set();
function clearValidation(){
 $('direct').querySelectorAll('[aria-invalid]').forEach(e=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby')});
 $('manualError')?.remove();
 $('directHint').textContent='';$('directHint').classList.remove('problem');
}
for(const m of Object.values(modes))$('workKind').add(new Option(m.title,m.title));
function referenceSummary(){
 const ref=uploads.map(f=>(f.title||f.name)+(f.url?(f.text?'（链接和摘录）':'（仅链接）'):f.text?'（提供文字）':'（待提供原件）'));
 if(dataFromForm().reference)ref.unshift('粘贴的参考资料');
 return ref.join('、');
}
function fixedFormat(){return document.querySelector('input[name=specific]:checked').value==='yes'}
function addedDetails(){
 const f=fixedFormat()?[$('answerKind').value,$('answerSpec').value.trim()].filter(Boolean).join(' · '):'';
 return Object.fromEntries(Object.entries({kind:$('workKind').value,role:$('workRole').value.trim(),extra:$('workExtra').value.trim(),format:f}).filter(([,v])=>v));
}
function describeFields(map){
 return Object.fromEntries(Object.entries(map).map(([k,v])=>[labels[k]||additionalLabels[k],v]));
}
function readDirect(){
 return Object.fromEntries(keys.map(k=>[k,k==='missing'&&$('conflicts').value?$('conflicts').value:directInput(k).value.trim()]));
}
function signatureOfForm(){return JSON.stringify([readDirect(),addedDetails(),materials()])}
function updateChoices(){
 const items=directInput('avoid').value.split(/[；;\n]/).map(s=>s.trim());
 for(const b of $('quickBounds').children)b.setAttribute('aria-pressed',String(items.includes(b.textContent)));
 $('formatDetail').hidden=!fixedFormat();
 $('d-missing').hidden=!!$('conflicts').value;
 $('directSettings').querySelector('span').textContent=settingsText();
}
function resetDirect(){
 seed={};carryNotes={};carryPending=new Set();paused=null;directMode=false;savedSettings=defaults();guidedMaterialsOpen=false;previousDraft='';
 $('guidePad').append($('drop'));$('reference').value='';
 for(const k of keys)directInput(k).value='';
 for(const id of ['workRole','workExtra','answerSpec'])$(id).value='';
 for(const id of ['workKind','conflicts','answerKind'])$(id).selectedIndex=0;
 document.querySelector('input[name=specific][value=no]').checked=true;
 $('advanced').open=false;$('retained').open=false;
 clearValidation();
}
function writeDirect(k,v){
 if(k==='missing'){
  const standard=[...$('conflicts').options].some(o=>o.value===v);
  $('conflicts').value=standard?v:'';
 }
 directInput(k).value=v;
}
function projection(s){
 const data={...carryNotes,...seed,context:$('idea').value.trim()};
 if(!s||s.raw!==data.context)return data;
 if(s.card&&!s.changed){
   for(const k of keys)if(s.card[k])data[k]=s.card[k];
   if(!s.changes.has('basis')&&data.basis===referenceSummary())delete data.basis;
   return data;
 }
 if(s.c){data.people=s.c.people;data.avoid=s.c.given}
 s.list.forEach((item,i)=>{
   const v=answerAt(i);
   if(!v)return;
   const k=item.field;
   if(!seed[k]&&Object.hasOwn(carryNotes,k))data[k]=v;
   else data[k]=[data[k],v].filter(Boolean).join('；');
 });
 if(s.card)for(const k of s.changes)data[k]=s.card[k];
 return data;
}
function openDirect(){
 clearAI('generator');
 if(directMode&&state.phase===0)return;
 if(!directMode){
   const values=projection(state);
   paused=state;
   if(state)savedSettings={...state.settings};
   state=fresh(values.context,null,false);state.list=[];
   if(paused?.card&&!paused.changed&&paused.raw===$('idea').value.trim()){
     state.pending=new Set(paused.pending);
     state.suggested=new Set(paused.suggested);
   }else{
     for(const [k,v] of Object.entries(carryNotes)){
       if(values[k]!==v)continue;
       state.suggested.add(k);if(carryPending.has(k))state.pending.add(k);
     }
   }
   for(const k of keys)writeDirect(k,values[k]??(k==='missing'?$('conflicts').options[0].value:''));
   directMode=true;
   clearValidation();
   guidedMaterialsOpen=!$('resources').hidden;
   $('directPad').append($('drop'));$('resources').hidden=false;
   previousDraft=signatureOfForm();
   $('directHint').textContent=paused?'已带入填写内容，请核对后继续。':'';
 }
 updateChoices();showStage(0);
}
function seedContent(){return describeFields({...seed,...addedDetails()})}
function renderSeed(){
 const list=[...Object.entries(seedContent()),...Object.entries(carryNotes).filter(([k])=>k!=='context').map(([k,v])=>[labels[k]+'（待核对）',v])];
 $('retained').hidden=!list.length;
 $('retained').querySelector('summary').textContent='已带入 '+list.length+' 项需求，展开核对';
 $('retained').querySelector('div').replaceChildren(...list.map(([k,v])=>make('p',k+'　'+v)),btn('返回填卡修改',openDirect,'accent'));
}
function invalidFormat(){
 if(fixedFormat()&&$('answerKind').value==='JSON'&&/^\s*[\[{]/.test(val('answerSpec'))&&!validJSON(val('answerSpec'))){
   invalidDirect($('answerSpec'),'请检查 JSON 示例的引号、逗号和括号。');return true;
 }
 if(fixedFormat()&&$('answerKind').value==='自定义'&&!$('answerSpec').value.trim()){
   invalidDirect($('answerSpec'),'请粘贴格式样例、选择其他格式，或改为“无”。');return true;
 }
 return false;
}
function openGuide(){
 clearAI('generator');
 if(!directMode){if(state?.phase>0)showStage(0);$('idea').focus();return}
 const values=readDirect(),intact=previousDraft===signatureOfForm();
 savedSettings={...state.settings};
 if(!intact){
   $('idea').value=values.context;
   carryPending=new Set(state.pending);
   carryNotes=Object.fromEntries(Object.entries(values).filter(([k,v])=>v&&(state.pending.has(k)||state.suggested.has(k))));
   seed=Object.fromEntries(Object.entries(values).filter(([k,v])=>k!=='context'&&v&&!(k==='missing'&&v===$('conflicts').options[0].value)&&!carryNotes[k]));
 }
 directMode=false;
 $('guidePad').append($('drop'));
 $('resources').hidden=!guidedMaterialsOpen&&!dataFromForm().reference;
 $('attach').setAttribute('aria-expanded',String(!$('resources').hidden));
 state=intact?paused:null;paused=null;
 if(state){if(JSON.stringify(state.settings)!==JSON.stringify(savedSettings))state.invalid=true;state.settings={...savedSettings}}
 if(state?.invalid){showStage(0);return}
 if(state?.phase===1){askAt(state.at);return}
 if(state?.phase>=2){review();return}
 showStage(0);window.scrollTo(0,0);$('idea').focus({preventScroll:true});
}
function invalidDirect(el,msg){
 if(state.phase!==0)showStage(0);
 clearValidation();
 const note=make('p',msg,'manualError');note.id='manualError';
 el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',note.id);el.after(note);
 $('directHint').textContent=msg;$('directHint').classList.add('problem');
 el.focus();el.scrollIntoView({block:'center'});
}
function previewDirect(){
 if(aiActive('generator'))return;
 clearValidation();
 const v=readDirect();
 for(const [k,msg] of Object.entries({context:'请补充任务背景。',goal:'请写明希望达成的目标。',avoid:'请说明边界，或明确选择“无额外限制”。',missing:'请补充信息不足时的处理方式，或改选一种做法。'})){
   if(!v[k]){invalidDirect(directInput(k),msg);return}
 }
 if(invalidFormat()||uploads.some(f=>f.busy))return;
 if(state.compiled&&state.formStamp===signatureOfForm()&&!state.invalid&&state.compiled.stamp===intakeStamp(state)){review();return}
 organizeDirect(v);
}
function directChange(el){
 clearAI('generator');
 dirty=true;
 clearValidation();
 const k=el=== $('conflicts')?'missing':el.id.startsWith('d-')?el.id.slice(2):'';
 if(k){state.pending.delete(k);state.suggested.delete(k);state.changes.delete(k)}
 state.result='';state.example=false;updateChoices();
}
$('direct').addEventListener('input',e=>directChange(e.target));
$('direct').addEventListener('change',e=>{if(e.target.matches('select,input[type=radio]'))directChange(e.target)});
$('reference').addEventListener('input',markDirty);
for(const el of $('quickBounds').children)el.onclick=()=>{
 const choice=el.textContent,field=directInput('avoid');
 const values=field.value.split(/[；;\n]/).map(x=>x.trim()).filter(Boolean);
 const apply=()=>{
   if(values.includes(choice))field.value=values.filter(x=>x!==choice).join('；');
   else if(choice===emptyRestrictions)field.value=choice;
   else field.value=[...values.filter(x=>x!==emptyRestrictions),choice].join('；');
   directChange(field);
 };
 if(choice===emptyRestrictions&&values.length&&!values.includes(choice))confirmChange('选择“无额外限制”将清除已填写的边界。确定要替换吗？',apply);
 else apply();
};
$('navDirect').onclick=openDirect;
$('backGuide').onclick=openGuide;
$('previewCard').onclick=previewDirect;$('directSettings').onclick=$('quickSettings').onclick=settingsDialog;

function settingsText(){
 const s=state?.settings||savedSettings;return [s.platform,promptLimits({lengthPreset:s.length}).label,levels[s.detail][0]].join(' · ');
}
function questionHistory(){
 const b=panel(directMode?'填卡内容与资料':'原始想法与回答');
 if(state.view==='card'&&canApprove(state)){
   const content=studioRequest(cardData(),routeModel()==='session'&&!!state.simulate);
   const preview=make('details',null,'recap');
   preview.append(make('summary','查看需求与资料'),make('div',content,'plainNote'));
   b.append(btn('复制需求',()=>copyText(content,'已复制需求'),'outlined'),preview);
 }
 if(!directMode)b.append(make('h3','你的原话'),make('p',state.raw));
 const originals=directMode?describeFields(state.sourceCard):seedContent();
 if(directMode&&state.intake?.原话)b.append(make('h3','最初的想法'),make('p',state.intake.原话));
 for(const [k,v] of Object.entries(originals))if(v)b.append(make('h3',k),make('p',v));
 for(const item of (directMode&&Array.isArray(state.intake?.已回答)?state.intake.已回答:responseSheet()))b.append(make('h3',item.题目),make('p',item.回答));
 if(materials().length)b.append(btn('查看资料清单',()=>materialList(dataFromForm()),'accent'));
}
function settingsDialog(){
 const body=panel('提示词设置');const active=state?.settings||savedSettings;
 const platform=sourceField(body,'提示词用在哪里','place',active.platform,'例如 ChatGPT、豆包、工作流或企业微信');
 const places=make('div',null,'shortcuts');
 for(const p of ['ChatGPT','豆包','Codex','WorkBuddy','DeepSeekHarness','Antigravity','其他 Agent','Dify','阿里百炼','AI 模拟器'])places.append(btn(p,()=>{platform.value=p;platform.focus()}));
 body.append(places);
 function select(label,choices,value){
  const s=make('select');s.id='sel-'+label;const l=make('label',label,'sourceField');l.htmlFor=s.id;
  for(const [k,v] of choices)s.add(new Option(v,k));s.value=value;
  body.append(l,s);return s;
 }
 const length=select('提示词字数上限',lengthOptions.map(k=>[k,promptLimits({lengthPreset:k}).label]),active.length);
 const detail=select('精细度',Object.keys(levels).map(k=>[k,levels[k][0]]),active.detail);
 body.append(make('p','这里限制的是提示词本身的长度。微信或报告的字数请在「交付形式」里修改。','infoLine'));
 modalActions(body,'完成',()=>{dirty=true;savedSettings={platform:platform.value.trim()||'ChatGPT',length:length.value,detail:detail.value};const changed=state&&JSON.stringify(state.settings)!==JSON.stringify(savedSettings);
 if(changed){state.settings={...savedSettings};invalidateIntake(state);if(state.phase===0)state.invalid=true}
 closePanel();refreshSettings();if(directMode)updateChoices();
 if(state?.phase===2&&changed){review();rebuildCard()}});
}

// No prompt text, provider addresses, or project details in diagnostics.
const aiTimes=[],aiTasks=new Map(),aiUpdates=new Map();
// A deliberate change of step, answer or destination supersedes only this generator job.
$('generatorPage').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(aiActive('generator')&&b.matches('#entryMode [aria-pressed=true]')&&!state?.phase){e.stopImmediatePropagation();return}
 if(b.matches('[data-step],[data-answer],[data-back],#previous,#toAsk,#toRecap,#returnInput,#revise,#navGuide,#navDirect,#edit,#editRecap,[data-field],[data-fix],[data-pending],#fillGap')){
   clearAI('generator');
 }else if(aiActive('generator')&&b.matches('#generate,#quickDraft,#next,#draftNow,#unsure,#approve,#checkCard,#resumeCard,#previewCard,#recheck')){
   e.preventDefault();e.stopImmediatePropagation();
 }
},true);
$('generatorPage').addEventListener('change',e=>{
 if(e.target.matches('#project,#saveMatter,#includeSimulation')&&state?.phase===2)clearAI('generator');
});
const aiNav={generator:'home',optimize:'home',library:'library',sync:'syncNav'};
const aiActive=scope=>!!aiTasks.get(scope)?.running;
let aiNoticeTimer;
function recordTiming(t,status){
 const ms=(a,b)=>Math.max(0,Math.round(b-a));
 const row={stage:t.stage,via:t.via,status,queue:ms(t.start,t.sent??t.end),total:ms(t.start,t.end)};
 if(t.accepted)row.submission=ms(t.sent,t.accepted);
 if(t.first)row.first=ms(t.sent,t.first);
 if(t.received)row.response=ms(t.sent,t.received);
 if(t.rendered)row.ready=ms(t.start,t.rendered);
 row.stream=!!t.stream;
 aiTimes.unshift(row);if(aiTimes.length>80)aiTimes.pop();
}
function timingPanel(body){
 if(!aiTimes.length)return;
 const d=make('details',null,'aiTimings'),list=make('ol');
 d.append(make('summary','本页 AI 请求耗时'),list);
 const names={intake:'梳理需求',review:'核对需求卡',generate:'生成提示词',repair:'修订',audit:'质量审核',simulate:'模拟结果',optimize:'优化提示词',recommend:'分类推荐',search:'语义检索',sync:'同步归档'};
 for(const v of aiTimes.slice(0,12)){
   const duration=ms=>ms>=1000?(ms/1000).toFixed(2)+' 秒':ms+' 毫秒';
   const line=[names[v.stage]||v.stage,v.via==='api'?'API':'客户端',v.status,'共 '+duration(v.total)];
   if(v.queue>=10)line.push('排队 '+duration(v.queue));
   if(v.submission!=null)line.push('提交本机 '+duration(v.submission));
   if(v.stream&&v.first!=null)line.push('首段 '+duration(v.first));
   if(v.response!=null)line.push('收到全文 '+duration(v.response));
   if(v.ready!=null&&v.response!=null)line.push('页面处理 '+duration(Math.max(0,v.ready-v.queue-v.response)));
   list.append(make('li',line.join(' · ')));
 }
 body.append(d);
}
function refreshAIUpdates(page){
 if(page)aiUpdates.delete(page);
 const markers=new Map(),priority={busy:1,ready:2,error:3};
 for(const [key,id] of Object.entries(aiNav)){
   const flag=aiUpdates.get(key)?.flag||(aiActive(key)&&$(key+'Page').hidden?'busy':'');
   if(flag&&(!markers.has(id)||priority[flag]>priority[markers.get(id).flag]))markers.set(id,{key,flag});
 }
 for(const id of new Set(Object.values(aiNav))){
   const el=$(id),mark=markers.get(id);
   if(mark)el.dataset.update=mark.flag;else delete el.dataset.update;
   if(id==='home')el.setAttribute('href',mark?.key==='optimize'?'#/optimize':'#/generator');
 }
 const n=$('aiNotice');
 if(page&&n.dataset.page===page)n.hidden=true;
}
function aiNotify(scope,error,stage){
 if(!aiNav[scope]||!$(scope+'Page').hidden)return;
 const msg=error?'任务未完成，可返回重试':scope==='generator'?
  (stage==='audit'&&state?.phase===3?(currentEntry?.prompt.audit?.passed?'提示词已审核通过':'审核完成，仍有待修改项'):state?.phase===1?'有一个问题需要你确认':state?.phase===2?'需求已整理，请核对':'提示词已生成'):
  ({optimize:'提示词已优化',library:'语义搜索完成',sync:'同步处理完成'})[scope];
 aiUpdates.set(scope,{flag:error?'error':'ready'});refreshAIUpdates();
 const n=$('aiNotice');
 clearTimeout(aiNoticeTimer);
 n.href='#/'+scope;n.dataset.page=scope;n.firstElementChild.textContent=msg;n.hidden=false;
 aiNoticeTimer=setTimeout(()=>n.hidden=true,6500);
}
function clearAI(scope){
 const task=aiTasks.get(scope);
 if(task){
   aiTasks.delete(scope);
   task.running=false;task.box.remove();
   task.controller.abort('cancelled');
 }
 if(aiNav[scope])refreshAIUpdates(scope);
}
function placeTask(scope,box,anchor){
 if(anchor){anchor.before(box);return}
 if(scope==='generator'){
   if(state?.phase===1)$('ask').querySelector('.qfoot').before(box);
   else if(state?.phase===2)$('review').querySelector('.confirmBar').before(box);
   else if(state?.phase===3)$('finish').querySelector('.reviewSide').prepend(box);
   else if(directMode)$('direct').querySelector('.directActions').before(box);
   else $('guidePad').after(box);
 }else $({library:'semanticNote',optimize:'opError',sync:'sxMain'}[scope]).before(box);
}
function beginTask(scope,anchor){
 clearAI(scope);
 const controller=new AbortController(),box=make('div',null,'aiTask');
 box.dataset.scope=scope;
 const row=make('div',null,'aiLine'),title=make('span','正在准备…'),preview=make('div',null,'aiPreview');
 title.setAttribute('role','status');preview.hidden=true;
 row.append(make('span',null,'spinner'),title,btn(scope==='sync'?'停止等待':'取消',()=>clearAI(scope)));
  window.susuView?.loading(row);
 box.append(row,preview);
 const task={scope,box,row,title,preview,controller,running:true};
 placeTask(scope,box,anchor);
 aiTasks.set(scope,task);refreshAIUpdates();
 return task;
}

const nonempty=s=>typeof s==='string'&&!!s.trim();
function unpack(text){
 try{const x=JSON.parse(text.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,''));if(x&&typeof x==='object'&&!Array.isArray(x))return x}catch{}
 throw Error('模型未按约定返回 JSON，请重试。');
}
function modelRoute(){return {via:'manual',tag:'manual',name:'未连接 AI 模型'}}
function requireModel(m){
 if(m.via==='session'||m.via==='api')return true;
 if(m.via==='key'||m.via==='working'){showModelSettings();return false}
 const body=panel('当前未连接 AI 模型，请先连接客户端。');
 const title=$('dialogTitle');
 const [status,action]=title.textContent.split('，');
 title.replaceChildren(make('span',status+'，'),make('span',action));
 const bar=make('div',null,'dialogBar');
 const settings=btn('模型设置',showModelSettings,'outlined blue');
 settings.id='connectModel';
 body.append(make('p','在设置中复制连接指令，发给本机客户端。可下载本次需求和附件，在新工作台的「草稿」中导入。'));
  const input=$('optimizePage').hidden?$('idea'):$('opInput');
  if(input?.value.trim()&&(!$('generatorPage').hidden||!$('optimizePage').hidden))bar.append(btn('复制原话',()=>copyText(input.value.trim(),'已复制原话'),'outlined'));
  if(studioFlow.filled())bar.append(btn('带上本次需求',studioFlow.share,'outlined'));
  bar.append(settings);body.append(bar);settings.focus();
 return false;
}
function withModel(mode,go,bound=''){
 if(aiActive('generator'))return;
 const m=modelRoute();
 if(!requireModel(m))return;
 if(mode==='generate'&&!bound||bound===m.tag||(!bound&&mode!=='audit'&&m.via==='session')){go(m);return}
 if(mode==='generate'){
   const b=panel('生成模型已变更');
   b.append(make('p','这次将把已确认的需求和资料文字交给 '+m.name+'。'+(m.via==='api'?'服务商可能收费。':'')));
   const bar=make('div',null,'dialogBar');
   bar.append(btn('返回',closePanel,'outlined'),btn('继续',()=>{closePanel();go(m)},'outlined blue'));b.append(bar);return;
 }
 const b=panel(mode==='guide'?'开始 AI 访谈':mode==='card'?'请 AI 整理需求卡':'重新审核提示词');
 const step={guide:'AI 先判断缺什么，再逐题询问，最多 5 题。信息够用就直接重述，随时能先看草稿。',card:'AI 会核对输入，整理九项内容并检查遗漏与冲突。需你亲自确认后才生成。',audit:'AI 会对照已确认的需求和资料逐项检查原文。'}[mode];
 b.append(make('p',step),make('p','将把本次输入、回答和资料文字交给 '+m.name+'。文件原件不会上传。','infoLine'));
 if(m.via==='api')b.append(make('p','预计发起 '+({guide:'2～7',card:'1～2',audit:'1'}[mode])+' 次请求。改答、重新校对或重试会增加请求，可能产生费用。','infoLine'));
 const bar=make('div',null,'dialogBar');
 bar.append(btn(mode==='guide'?'同意并开始':'继续',()=>{closePanel();go(m)},'outlined blue'));b.append(bar);
}
async function runAI(model,job,retry,{scope='generator',anchor,current=()=>true,onDraft}={}){
 if(aiActive(scope)||!requireModel(model))return;
 const task=beginTask(scope,anchor),signal=task.controller.signal;
 task.via=model.via;
 const active=()=>aiTasks.get(scope)===task;
 const valid=()=>{
   signal.throwIfAborted();
   if(!current()){clearAI(scope);signal.throwIfAborted()}
   if(scope!=='sync'&&model.tag!==modelRoute().tag)throw Error('模型已变更，请确认后重试。');
 };
 let last;
 function finish(status){
   if(!last)return;
   last.end=performance.now();
   if(status==='完成')last.rendered=last.end;
   recordTiming(last,status);
 }
 async function ask(stage,title,options,user){
   valid();finish('完成');
   last={stage,via:model.via,start:performance.now()};
   task.stage=stage;task.title.textContent=title+'…';
   studioFlow.watch(task,last);
   if(stage!=='audit'){task.preview.hidden=true;task.preview.textContent=''}
   else if(!task.preview.hidden)task.preview.setAttribute('aria-label','审核中的草稿');
   const send=async()=>{
     valid();last.sent=performance.now();
     task.title.textContent=title+'…';
     const timer=setTimeout(()=>task.controller.abort('timeout'),stage==='sync'?300000:model.via==='api'?120000:900000);
     try{
       const text=await (model.via==='api'?callModel(modelConfig,modelToken,{stage,user,options},signal):askSession(stage,options,user,signal,last));


       last.received=performance.now();last.first??=last.received;
       valid();
       if(!nonempty(text))throw Error('本轮未收到有效回复。');
       return text.trim();
     }finally{clearTimeout(timer)}
   };
   if(model.via!=='session')return send();
   return scheduleClient(signal,send,()=>{task.title.textContent='已排队，上一轮完成后继续'});
 }
 try{
   await job(ask);
   if(!active()){finish('已取消');return}
   finish('完成');
   aiTasks.delete(scope);task.running=false;task.box.remove();
   aiNotify(scope,false,task.stage);
 }catch(e){
   const timeout=signal.reason==='timeout';
   finish(timeout?'超时':signal.aborted?'已取消':'失败');
   if(!active())return;
   if(!current()||signal.aborted&&!timeout){clearAI(scope);return}
   const message=timeout?'模型响应超时，已保留输入。':e.message||'没有收到完整回复。';
   task.running=false;task.box.dataset.error='';task.preview.remove();
   const dismiss=()=>clearAI(scope);
   task.row.replaceChildren(task.title);task.title.textContent=message;
   if(onDraft?.())task.row.append(btn('保留待审核稿',()=>{dismiss();if(current())onDraft(true)}));
   if(message!==protectedMessage&&scope!=='recommend'&&scope!=='sync')task.row.append(btn('模型设置',showModelSettings));
   if(message===protectedMessage)task.row.append(btn('关闭',dismiss));else task.row.append(btn('重试本步',()=>{dismiss();if(current())retry();else toast('输入已更新，请按新内容重新提交。')}),btn('关闭',dismiss));
   aiNotify(scope,true,task.stage);
 }
}

const intakeLimit=5;
const intakeKinds={intake:'梳理需求',review:'核对需求卡'};

const cleanChoice=s=>s.normalize('NFKC').replace(/[\s\p{P}]/gu,'').toLowerCase();
const isIntakeId=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(x);
function requireIntake(ok,msg){if(!ok)throw Error(msg||'本轮结果缺少必要信息，请重新请求。')}
function intakeSettings(s){
 return {platform:s.settings.platform,length:promptLimits({lengthPreset:s.settings.length}).label,detail:levels[s.settings.detail][0]};
}
function intakeStamp(s){
 return JSON.stringify([directMode,directMode?readDirect():val('idea'),seedContent(),carryNotes,materials(),s.settings,s.answers,s.decisions]);
}
function intakeInput(s,forceCard){
 const request={raw:s.raw,...intakeSettings(s)};
 const sources=[{id:'U0',kind:'原话',scope:'design',text:s.raw}];
 const filled=directMode?describeFields({...s.sourceCard,...addedDetails()}):seedContent();
 for(const [key,value] of Object.entries(filled))if(value&&!(directMode&&key===labels.context))
    sources.push({id:'U'+sources.length,scope:'design',kind:key,text:value});
 const uncertain=directMode?{}:describeFields(carryNotes);
 for(const [key,value] of Object.entries(uncertain))if(value)sources.push({id:'X'+sources.length,scope:'example',kind:'待核对 · '+key,text:value});
 materials().forEach((f,i)=>{
   const readable=!!f.文字?.trim(),meta=Object.entries(f).filter(([k,v])=>k!=='文字'&&v).map(([k,v])=>k+'='+v).join('，');
   const scope=/示例|例子|样例|聊天记录/.test([f.类型,f.用途].join(' '))?'example':'rule';
   sources.push({id:'R'+(i+1),scope:readable?scope:'example',kind:f.名称||'参考资料',text:meta+'\n'+(readable?'可读文字\n'+f.文字:'未读到正文，仅有链接或附件说明。')});
 });
 const answers=[],asked=[],skipped=[];
 s.list.forEach((item,i)=>{
   asked.push({gapId:item.gapId,field:item.field,title:item.title});
   const text=answerAt(i);
   if(!text||s.answers[i]?.unsure){skipped.push(item.gapId);return}
   const id='A'+(i+1);
   answers.push({id,gapId:item.gapId,text});
   sources.push({id,kind:'回答 · '+item.title,scope:'design',text});
 });
 const decisions=s.decisions.map(d=>({...d}));
 for(const d of decisions)if(d.action!=='reject')sources.push({id:d.id,kind:'用户修改 · '+(labels[d.field]||'重述'),scope:'design',text:d.text});
 const common={rev:s.rev,request,sources};
 const rejectIds=decisions.filter(d=>d.action==='reject').map(d=>d.statementId);
 return {common,asked,answers,skipped,decisions,rejectIds,forceCard,filled};
}
function verifyIntake(x,input){
 const src=new Map(input.sources.map(v=>[v.id,v]));
 requireIntake(x.rev===input.rev,'模型返回了其他版本的内容。请重试当前步骤。');
 const refs=(xs,required=true)=>Array.isArray(xs)&&(!required||xs.length>0)&&xs.every(id=>src.has(id));
 return {src,refs};
}
function assessmentResult(x,input){
 const {refs}=verifyIntake(x,input);
 requireIntake(nonempty(x.goalSummary)&&nonempty(x.notice)&&Array.isArray(x.gaps)&&['ready','draft','ask'].includes(x.route),'AI 没有明确能否停止追问。');
 const seen=new Set();
 for(const g of x.gaps){
   requireIntake(isIntakeId(g?.id)&&!seen.has(g.id)&&keys.includes(g.field)&&['blocker','optional','runtime'].includes(g.type)&&nonempty(g.issue)&&nonempty(g.impact)&&refs(g.refs),'缺口的影响、字段或引用来源无效。');
   seen.add(g.id);
 }
 const blocks=x.gaps.filter(g=>g.type==='blocker');
 const eligible=blocks.filter(g=>!input.skipped.includes(g.id)&&!input.excludedGaps.includes(g.id)&&!input.asked.some(q=>q.gapId===g.id));
 const canAsk=input.mode==='guided'&&!input.forceCard&&input.questionCount<input.limit&&eligible.length>0;
 if(!blocks.length)requireIntake(x.route==='ready'&&x.nextGapId===null,'没有关键缺口时应直接整理需求。');
 else if(canAsk)requireIntake(x.route==='ask'&&eligible.some(g=>g.id===x.nextGapId),'请只选择一个还未问过的关键缺口。');
 else requireIntake(x.route==='draft'&&x.nextGapId===null,'已停止访谈。请保留未决项，先整理草稿。');
 return x;
}
function interviewResult(x,input){
 verifyIntake(x,input);
 requireIntake(x.gapId===input.gap.id,'本题与刚才识别出的缺口不对应。');
 if(x.action==='recheck'&&nonempty(x.reason))return null;
 const a=x.question;
 requireIntake(x.action==='ask'&&nonempty(x.known)&&chars(x.known)<=80&&a?.field===input.gap.field&&nonempty(a.title)&&!x.questions&&typeof a.multi==='boolean'&&typeof a.hint==='string'&&
   Array.isArray(a.options)&&a.options.length>=2&&a.options.length<=4&&a.options.every(t=>nonempty(t)&&t.length<=160&&!/^(其他|其它|不确定|不知道|都不确定)$/.test(cleanChoice(t)))&&
   new Set(a.options.map(cleanChoice)).size===a.options.length,'需要同一缺口的一道问题、简短摘要和 2～4 个不同的选项。');
 if(input.asked.some(it=>cleanChoice(it.title)===cleanChoice(a.title)))return null;
 return {...q(a.field,a.title.trim(),a.options.map(t=>t.trim()),a.multi,a.hint),known:x.known.trim(),gapId:x.gapId};
}
function structuredCard(x,input){
 const {src,refs}=verifyIntake(x,input),ids=new Set(),pending=new Set();
 const blocks=input.assessment.gaps.filter(g=>g.type==='blocker');
 requireIntake(nonempty(x.restatement)&&chars(x.restatement)<=120&&Array.isArray(x.fields)&&x.fields.length===keys.length,'请返回 120 字内的重述和完整的九项需求卡。');
 let count=0;
 const fields=keys.map(field=>{
   const f=x.fields.find(a=>a?.field===field);
   requireIntake(Array.isArray(f?.statements),'需求卡字段缺失或重复。');
   const statements=f.statements.map(t=>{
     requireIntake(isIntakeId(t?.id)&&!ids.has(t.id)&&nonempty(t.text)&&['user','rule','suggestion','pending'].includes(t.origin)&&refs(t.refs,t.origin==='rule'||t.origin==='user'),labels[field]+'的内容、编号或出处无效。');
     ids.add(t.id);
     if(t.origin==='user'||t.origin==='rule'){
       const scope=t.origin==='rule'?'rule':'design';
       requireIntake(t.refs.some(id=>src.get(id).scope===scope),labels[field]+'的来源标注与原始资料不符。');
     }
     if(t.origin==='pending'){
       requireIntake(blocks.some(g=>g.id===t.gapId&&g.field===field),'待确认内容与本轮关键缺口不一致。');
       pending.add(t.gapId);
     }
     if(t.origin==='suggestion')requireIntake(++count<=2&&nonempty(t.benefit)&&!input.rejectIds.includes(t.id),'请保留至多两条带有理由、未被拒绝的可选建议。');
     requireIntake(!input.decisions.some(d=>d.action==='reject'&&cleanChoice(d.text)===cleanChoice(t.text)),'需求卡带回了你已拒绝的建议，请重新整理。');
     return {id:t.id,origin:t.origin,text:t.text.trim(),refs:t.refs,gapId:t.origin==='pending'?t.gapId:null,benefit:t.origin==='suggestion'?t.benefit:''};
   });
   return {field,statements};
 });
 requireIntake(blocks.every(g=>pending.has(g.id)),'草稿遗漏了未解决的关键项，请重新整理。');
 requireIntake(fields.some(f=>f.statements.some(v=>v.origin==='user'||v.origin==='rule'||v.origin==='pending')),'需求卡缺少可核对的内容。');
 return {rev:x.rev,restatement:x.restatement.trim(),fields};
}
function cardCheck(x,input){
 const {refs}=verifyIntake(x,input);
 const ids=new Set(input.card.fields.flatMap(f=>f.statements.map(t=>t.id)));
 requireIntake(['blocked','ready_for_user'].includes(x.status)&&nonempty(x.summary)&&Array.isArray(x.issues)&&x.issues.every(t=>
   keys.includes(t?.field)&&['block','note'].includes(t.severity)&&nonempty(t.problem)&&nonempty(t.fix)&&refs(t.refs,false)&&(t.statementId===null||ids.has(t.statementId)))&&
   Array.isArray(x.staleIds)&&x.staleIds.every(id=>ids.has(id)),'校对结果中的字段、出处或修正意见无效。');
 const blocked=x.issues.some(i=>i.severity==='block');
 requireIntake((x.status==='blocked')===blocked&&(!x.staleIds.length||blocked)&&(!input.assessment.gaps.some(g=>g.type==='blocker')||blocked),'校对结论与未解决的关键项不一致，请重新校对。');
 return x;
}
function invalidateIntake(s){
 clearAI('generator');
 s.rev++;s.checked=null;s.compiled=null;s.result='';s.example=false;s.changed=true;s.confirmed=null;s.view='recap';
}
function canApprove(s){
 return !!(s&&s.view==='card'&&s.compiled&&s.checked?.status==='ready_for_user'&&s.checked.rev===s.rev&&s.compiled.card.rev===s.rev&&!s.checked.staleIds.length&&!s.pending.size&&s.compiled.assessment.route==='ready'&&s.compiled.stamp===intakeStamp(s)&&!s.invalid);
}
function intakeDecision(field,text,action='edit',statementId=null){
 const s=state;
 if(action==='edit')s.decisions=s.decisions.filter(d=>d.field!==field||d.action==='reject');
 else s.decisions=s.decisions.filter(d=>!statementId||d.field!==field||d.statementId!==statementId||d.action==='add');
 s.decisions.push({id:'D'+(++s.serial),field,action,statementId,text});
 if(keys.includes(field))s.changes.add(field);
 invalidateIntake(s);dirty=true;
}
function projectCard(s,compiled){
 const {card,assessment,packet}=compiled;
 s.compiled=compiled;s.restatement=card.restatement;
 s.card=Object.fromEntries(card.fields.map(f=>[f.field,f.statements.filter(t=>['rule','user'].includes(t.origin)).map(t=>t.text).join('\n')]));
 s.pending=new Set(assessment.gaps.filter(g=>g.type==='blocker').map(g=>g.field));
 s.suggested=new Set();
 s.intake={原话:s.raw,已填要求:packet.filled,已回答:responseSheet(),已确认修改:packet.decisions.filter(d=>d.action!=='reject')};
 s.changed=false;s.invalid=false;s.checked=null;s.view='recap';s.result='';s.ai=true;
 if(directMode)s.formStamp=signatureOfForm();
}
function checkedRun(s,job,mode,done){
 if(aiActive('generator'))return;
 const stamp=intakeStamp(s),rev=s.rev;
 const current=()=>state===s&&rev===s.rev&&stamp===intakeStamp(s);
 function retry(){
   if(!current()){toast('输入已更新，请按新内容重新梳理。');return}
   withModel(mode,m=>{
     s.bound=m.tag;
     runAI(m,async ask=>{
       const step=async(stage,user,validate)=>{
         const title='AI 正在'+intakeKinds[stage];
         const text=await ask(stage,title,{},user);
         requireIntake(current(),'输入已更新，旧回复已忽略。');
         return validate(unpack(text),user);
       };
       const result=await job(step);
       if(current())done(result,stamp);
     },retry,{current});
   },s.bound);
 }
 retry();
}
function intakeRound(x,input){
 const a=x.assessment;
 requireIntake(a&&typeof a==='object','未收到完整性判断，请重试。');
 const assessment=assessmentResult(a,input);
 if(assessment.route==='ask'){
   requireIntake(x.interview&&!x.card,'本轮应返回一道追问，请重试。');
   const gap=assessment.gaps.find(g=>g.id===assessment.nextGapId);
   const item=interviewResult(x.interview,{...input,gap});
   return item?{item}:{excluded:gap};
 }
 requireIntake(x.card&&!x.interview,'缺少需求重述或需求卡，请重试。');
 return {assessment,card:structuredCard(x.card,{...input,assessment})};
}
function runIntake(s,forceCard=false,goToCard=false){
 const packet=intakeInput(s,forceCard);
 const {common,asked,answers,decisions,rejectIds,skipped}=packet;
 const excludedGaps=[],cancelled=[];
 checkedRun(s,async step=>{
   for(;;){
     const user={...common,mode:directMode?'form':'guided',asked,answers,skipped,excludedGaps,forceCard:forceCard||excludedGaps.length>=2,limit:intakeLimit,questionCount:asked.length,decisions,rejectIds,cancelled};
     const result=await step('intake',user,intakeRound);
     if(!result.excluded)return {...result,packet};
     excludedGaps.push(result.excluded.id);cancelled.push(result.excluded.issue);
   }
 },directMode?'card':'guide',(result,stamp)=>{
   if(result.item){
     s.list.push(result.item);s.invalid=false;s.card=null;s.changed=false;askAt(s.list.length-1);
   }else{
     projectCard(s,{...result,stamp});review();
     if(goToCard)setTimeout(()=>{if(state===s&&s.compiled?.stamp===stamp&&s.phase===2&&!aiActive('generator'))checkIntake()},0);
   }
 });
}
function checkIntake(){
 const s=state,c=s.compiled;
 if(!c||c.stamp!==intakeStamp(s)||s.invalid){rebuildCard();return}
 if(s.checked?.rev===s.rev){s.view='card';review();return}
 const {common,decisions}=c.packet;
 const user={...common,assessment:c.assessment,card:c.card,decisions,changed:[...s.changes]};
 checkedRun(s,step=>step('review',user,cardCheck),'card',result=>{s.checked=result;s.view='card';review()});
}
function rebuildCard(){
 const s=state;
 if(!s||!s.list)return;
 s.invalid=false;runIntake(s,true,true);
}
function startSmart(raw,force=false){
 const start=fresh(raw,null,true);start.list=[];
 state=start;runIntake(start,force);
}
function nextSmart(force=false){
 const s=state;
 if(!s||directMode||s.list.length>intakeLimit)return;
 if(!force&&responseSheet().length!==s.list.length)return;
 invalidateIntake(s);runIntake(s,force);
}
function organizeDirect(v){
 const s=state;
 invalidateIntake(s);s.sourceCard={...v};s.raw=v.context;s.list=[];s.answers=[];s.decisions=[];s.changes.clear();
 s.invalid=false;runIntake(s,true);
}

const intakeLabels={user:'用户明确',rule:'资料明确',suggestion:'AI 建议',pending:'待确认'};
function showEvidence(ids){
 const b=panel('核对依据');
 const evidence=state.compiled.packet.common.sources.filter(src=>ids.includes(src.id));
 if(!evidence.length)b.append(make('p','这是 AI 提出的可选做法，没有被列为必选条件。'));
 for(const x of evidence)b.append(make('h3',x.id+' · '+x.kind),make('div',x.text,'plainNote'));
}
function changeIntake(field,initial,help='',action='edit',id=null,proposed=''){
 const recap=field==='restatement';
 const b=panel(recap?'纠正 AI 的理解':'补充或修改 · '+labels[field]);
 if(help)b.append(make('p',help,'infoLine'));
 const area=sourceField(b,recap?'请直接写下更正后的想法':fieldsHelp[field],'adjust',initial,recap?'写下希望改正的地方':'补充明确的要求，或说明这项没有额外限制',5);
 if(proposed)b.append(btn('填入这条修正建议',()=>{area.value=proposed;area.focus()},'accent'));
 if(['avoid','missing'].includes(field)){
   const add=make('div',null,'extras');
   for(const x of field==='avoid'?['无额外限制','不得编造事实','不承诺未核实的事项','隐去个人隐私']:['缺资料先追问','保留原话，冲突处标为待确认','缺失字段留空，不猜测'])
     add.append(btn(x,()=>{if(x==='无额外限制'||area.value==='无额外限制')area.value=x;else if(!area.value.includes(x))area.value=[area.value,x].filter(Boolean).join('；')},'chip'));
   b.append(add);
 }
 const err=make('p','','error');b.append(err);
 modalActions(b,'保存并重新核对',()=>{
   const text=area.value.trim();if(!text){err.textContent='请写出这次要确认的内容。';area.focus();return}
   const returnToCard=state.view==='card';
   closePanel();intakeDecision(field,text,action,id);review();runIntake(state,true,returnToCard);
 });area.focus();
}
function intakeBack(){
 if(directMode||!state.list.length)showStage(0);else askAt(state.list.length-1);
}
function recapHTML(s){
 const {assessment,card}=s.compiled;
 const blocks=assessment.gaps.filter(g=>g.type==='blocker');
 const runtime=assessment.gaps.filter(g=>g.type==='runtime');
 const answered=s.answers.filter((a,i)=>a&&!a.unsure&&answerAt(i)).length;
 const stats=blocks.length?blocks.length+' 项待补充':'关键条件已齐';
 return '<div class="pageTitle"><div><h1 tabindex="-1">这次需求，我理解对了吗？</h1><p>先核对用途和结果。你可以纠正理解，再查看九项需求卡。</p></div><button class="quiet" id="evidence">'+icon('MessagesSquare')+'核对原始输入</button></div>'+
 '<div class="ibSplit"><section class="surface ibBox"><div class="ibRow"><h2>'+icon('Sparkles')+' AI 需求重述</h2><span class="ibTag '+(blocks.length?'pending':'user')+'">'+stats+'</span></div>'+
 '<p class="ibLead">'+esc(card.restatement)+'</p><button id="editRecap" class="accent">'+icon('PenLine')+'纠正这段理解</button>'+
 '<div class="ibStatus '+(blocks.length?'warn':'')+'">'+icon(blocks.length?'CircleAlert':'CircleCheck')+'<div>'+esc(assessment.notice)+blocks.map(g=>'<p>'+esc(g.issue)+'</p>').join('')+'</div></div>'+
 (runtime.length?'<h3>使用提示词时再确定</h3>'+runtime.map(g=>'<p class="ibBody">'+esc(g.issue)+' '+esc(g.impact)+'</p>').join(''):'')+
 '<p class="ibFoot">'+(directMode?'按已填需求整理':answered?'已采纳 '+answered+' 条回答':'依据现有输入整理')+' · '+esc(settingsText())+'</p></section>'+
 '<aside class="surface ibBox ibSide"><h2>'+icon('NotebookText')+' 关键选择</h2>'+
 (s.list.length?s.list.map((q,i)=>'<button class="ibAnswer" data-answer="'+i+'"><span>'+esc(q.title)+icon('Pencil')+'</span><b>'+esc(answerAt(i)||'已跳过，可在卡片补充')+'</b></button>').join(''):'<p class="ibBody">'+esc(assessment.goalSummary)+'</p>')+
 (materials().length?'<button class="accent" id="sourceReview">'+icon('Paperclip')+'查看 '+materials().length+' 份资料</button>':'')+
 (s.decisions.length?'<button class="accent" id="seeEdits">查看本轮修改</button>':'')+'</aside></div>'+
 '<div class="confirmBar surface"><button class="subtle" id="toAsk">'+icon('ChevronLeft')+(directMode?'返回填卡':s.list.length?'返回问答':'修改需求')+'</button>'+
 '<div class="noticeLine">下一步由 AI 对照原始输入检查遗漏和冲突</div><button class="go" id="checkCard">核对需求卡'+icon('ArrowRight')+'</button></div>';
}
function confirmHTML(s){
 const {card}=s.compiled,report=s.checked;
 const all=card.fields.flatMap(f=>f.statements),allowed=canApprove(s);
 const model=modelRoute();
 const option=!allowed?'请先处理关键缺口和校对问题':model.via==='session'?
   '<label class="simulationChoice"><input id="includeSimulation" type="checkbox" '+(s.simulate?'checked':'')+'>另附一份模拟结果</label>':
   model.via==='api'?'将发送给 '+esc(model.name)+'，预计 2～4 次请求。':'';
 const sourceBadge=t=>'<button type="button" title="查看出处" data-evidence="'+t.id+'" class="ibTag '+t.origin+'">'+intakeLabels[t.origin]+'</button>';
 function statement(t){
   const choice=t.origin==='suggestion',pending=t.origin==='pending';
   return '<div class="ibLine">'+sourceBadge(t)+'<div>'+esc(t.text)+
    (choice?'<div class="ibFoot">'+esc(t.benefit)+'</div><div class="ibBtns"><button class="accent" data-accept="'+t.id+'">采纳</button><button class="subtle" data-reject="'+t.id+'">不采用</button></div>':'')+
    (pending?' <button class="accent" data-pending="'+t.id+'">现在补充</button>':'')+'</div></div>';
 }
 const rows=card.fields.map(f=>'<div class="ibField"><button data-field="'+f.field+'">'+esc(labels[f.field])+icon('Pencil')+'</button><div>'+
   (f.statements.length?f.statements.map(statement).join(''):'<span class="ibFoot">本次未指定</span>')+'</div></div>').join('');
 const problems=report.issues.map((it,i)=>'<div class="ibIssue"><strong>'+esc(labels[it.field])+' · '+(it.severity==='block'?'需处理':'请留意')+'</strong><p>'+esc(it.problem)+'</p><p>'+esc(it.fix)+'</p>'+
   '<div class="ibBtns">'+(it.refs.length?'<button class="accent" data-proof="'+i+'">查看依据</button>':'')+'<button class="accent" data-fix="'+i+'">补充或修正</button></div></div>').join('');
 const extra=Object.entries(describeFields(addedDetails()));
 return '<div class="pageTitle"><div><h1 tabindex="-1">确认需求卡</h1><p>点字段名可以修改，点来源标签可以核对依据。只有你采纳的建议才会生效。</p></div><button class="quiet" id="evidence">'+icon('MessagesSquare')+'核对原始输入</button></div>'+
 '<div class="ibSplit"><section class="surface ibBox"><div class="ibRow"><h2>'+icon('NotebookText')+' 九项需求</h2><button id="editRecap" class="accent">纠正重述</button></div>'+
 '<p class="ibSummary">'+esc(s.restatement)+'</p>'+rows+'</section>'+
 '<aside class="surface ibBox ibSide"><h2>'+icon('ShieldCheck')+' 确认前校对</h2>'+
 '<div class="ibStatus '+(allowed?'':'warn')+'">'+icon(allowed?'CircleCheck':'CircleAlert')+'<div>'+esc(report.summary)+'</div></div>'+problems+
 (s.pending.size?'<button class="accent" id="fillGap">'+s.pending.size+' 个字段待确认，点此补充</button>':'')+
 (all.some(t=>t.origin==='suggestion')?'<p class="ibBody">卡片内的紫色建议默认不采用。'+(allowed?'你可以直接确认其余内容。':'请先处理上方的校对问题。')+'</p>':'')+
 (extra.length?'<details><summary>附加要求</summary>'+extra.map(([k,v])=>'<p class="ibBody">'+esc(k)+' · '+esc(v)+'</p>').join('')+'<button class="accent" id="editDetails">返回填卡修改</button></details>':'')+
 (materials().length?'<button class="accent" id="sourceReview">'+icon('Paperclip')+'核对 '+materials().length+' 份资料</button>':'')+
 '<button id="settingsBtn" class="ibAnswer"><span>'+icon('SlidersHorizontal')+'提示词设置'+icon('Pencil')+'</span><b>'+esc(settingsText())+'</b></button>'+
 (s.decisions.length?'<button class="accent" id="seeEdits">查看本轮修改</button>':'')+'</aside></div>'+
 '<div class="confirmBar surface"><button class="subtle" id="toRecap">'+icon('ChevronLeft')+'返回重述</button><div class="noticeLine">'+option+'</div>'+
 '<button id="approve" class="go" '+(allowed?'':'disabled')+'>'+icon('Sparkles')+'确认需求，生成提示词</button></div>';
}
function review(move=true){
 const s=state,r=$('review');
 if(!s)return;
 if(r.contains($('saveLine')))$('privacyLine').before($('saveLine'));
 const valid=s.compiled&&s.compiled.stamp===intakeStamp(s)&&!s.invalid;
 if(!valid){
   s.view='recap';
   r.innerHTML='<section class="surface ibBox"><h1 tabindex="-1">'+(s.decisions.length?'修改已保留，等待重新核对':'核对这份需求')+'</h1>'+
    '<p class="ibBody">'+esc(s.decisions.at(-1)?.text||s.restatement||s.raw)+'</p><p class="ibFoot">重新检查后才能生成新版本。已保存的版本不受影响。</p></section>'+
    '<div class="confirmBar surface"><button class="subtle" id="returnInput">返回输入</button><span class="noticeLine"></span><button id="resumeCard" class="go">重新核对</button></div>';
   $('returnInput').onclick=()=>showStage(0);
   $('resumeCard').onclick=()=>{if(directMode&&!s.compiled&&!s.decisions.length&&!s.changed){showStage(0);previewDirect()}else if(s.invalid)showStage(0);else rebuildCard()};
 }else{
   const details=s.view==='card'&&!!s.checked;
   r.innerHTML=details?confirmHTML(s):recapHTML(s);
   const bind=(id,fn)=>{if($(id))$(id).onclick=fn};
   bind('evidence',questionHistory);bind('sourceReview',()=>materialList(dataFromForm()));
   bind('seeEdits',()=>{const b=panel('本轮修改');for(const d of s.decisions)b.append(make('h3',(labels[d.field]||'需求重述')+' · '+({edit:'更正',accept:'采纳',reject:'不采用',add:'补充'})[d.action]),make('p',d.text))});
   bind('toAsk',intakeBack);bind('checkCard',checkIntake);bind('editRecap',()=>changeIntake('restatement',s.restatement));
   bind('toRecap',()=>{s.view='recap';review()});bind('settingsBtn',settingsDialog);bind('approve',approve);
   if($('includeSimulation'))$('includeSimulation').onchange=e=>{s.simulate=e.target.checked};
   bind('editDetails',()=>{openDirect();$('advanced').open=true;$('workKind').focus()});
   const action=(attr,fn)=>r.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>fn(b.dataset[attr]));
   action('answer',i=>askAt(+i));
   const fields=s.compiled.card.fields;
   const item=id=>fields.flatMap(f=>f.statements.map(t=>({...t,field:f.field}))).find(t=>t.id===id);
   action('evidence',id=>showEvidence(item(id).refs));
   action('field',k=>changeIntake(k,s.card[k],fields.find(f=>f.field===k).statements.filter(t=>t.origin==='pending').map(t=>t.text).join(' ')));
   const fill=t=>changeIntake(t.field,'',t.text,'add',t.id);
   action('pending',id=>fill(item(id)));
   bind('fillGap',()=>fill(item(fields.flatMap(f=>f.statements).find(t=>t.origin==='pending').id)));
   action('proof',i=>showEvidence(s.checked.issues[+i].refs));
   action('fix',i=>{
     const issue=s.checked.issues[+i];
     changeIntake(issue.field,'',issue.problem+' '+issue.fix+' 请核对后再保存。','add',issue.statementId,issue.fix);
   });
   for(const op of ['accept','reject'])action(op,id=>{
     const t=item(id);
     intakeDecision(t.field,t.text,op,id);review();rebuildCard();
   });
 }
 if(move)showStage(2);
 else if(s.phase===2){r.querySelector('.confirmBar').before($('saveLine'));$('saveLine').hidden=s.view!=='card'}
}

// Additive record fields keep the v1 workspace and earlier portable backups usable.
const extraFields={basis:'参考依据',must:'必须做到',avoid:'违禁与边界',missing:'信息不足时',output:'交付形式'};
const lengthOptions=['100','500','1000','3000','6000','20000',''];
function refreshSettings(){window.susuDraftChanged?.();$('quickSettings').querySelector('span').textContent=settingsText()}
function cardData(){
 const c=state.card,kind=Object.keys(modes).find(k=>modes[k].title===$('workKind').value)||'auto';
 return {restatement:state.restatement||'',intake:state.intake||null,confirmation:state.confirmed||null,project:$('project').value||localProject,saveMatter:$('saveMatter').value,kind,templateKey,role:val('workRole'),limits:val('workExtra'),
   background:c.context,goal:c.goal,audience:c.people,criteria:c.pass,
   ...Object.fromEntries(Object.keys(extraFields).map(k=>[k,c[k]||''])),
   format:fixedFormat()?$('answerKind').value:'',spec:fixedFormat()?val('answerSpec'):'',
   place:state.settings.platform,detail:state.settings.detail,lengthPreset:state.settings.length,
   reference:val('reference'),files:uploads.map(f=>({...f}))};
}
function populated(){
 return !!(dirty||val('idea')||uploads.length||val('reference')||currentEntry||templateKey||state?.answers.length||Object.keys(seed).length||
  Object.keys(addedDetails()).length||directMode&&keys.some(k=>k!=='missing'&&val('d-'+k)));
}
function hasDraft(){return populated()&&(!currentEntry||dirty||!historyList.includes(currentEntry))}
function replace(run){
 if(hasDraft())confirmChange('恢复后会替换当前尚未保存的内容和资料。是否继续？',run);
 else{closePanel();run()}
}
function setTemplate(key){
 templateKey=examples.some(x=>x[0]===key)?key:'';
 $('quickTemplate').value=templateKey;
}
function applySettings(d){
 savedSettings={platform:d.place||'ChatGPT',length:d.lengthPreset??DEFAULT_LIMIT,detail:d.detail||'normal'};
 if(state)state.settings={...savedSettings};
 setTemplate(d.templateKey);
 $('workKind').value=modes[d.kind]?.title||'';
 document.querySelector('input[name=specific][value='+(d.format?'yes':'no')+']').checked=true;
 $('answerKind').value=d.format||'自定义';
 if($('answerKind').selectedIndex<0)$('answerKind').selectedIndex=0;
 $('answerSpec').value=d.spec||'';
 if(directMode)updateChoices();
 refreshSettings();
}
function loadData(d,prompt=null,entry=null){
 const destination=entry?.matter||(!currentEntry?$('saveMatter').value:'');
 reset();
 $('idea').value=d.background;
 uploads=(d.files||[]).map(f=>({...f}));$('reference').value=d.reference||'';
 if(d.project)$('project').value=d.project;
 syncSaveMatter(destination);
 showFiles();openDirect();applySettings(d);
 const values={context:d.background,goal:d.goal,people:d.audience,pass:d.criteria};
 for(const k of Object.keys(extraFields))if(d[k])values[k]=d[k];
 for(const [k,v] of Object.entries(values))writeDirect(k,v||'');
 $('workRole').value=d.role||'';$('workExtra').value=d.limits||'';
 $('advanced').open=!!(d.role||d.limits);
 currentEntry=entry;restored=!!prompt;dirty=!prompt;
 revisionBanner(entry);updateChoices();syncProjectLead();
 if(prompt){
   state.sourceCard=readDirect();state.card={...state.sourceCard};
   state.raw=d.background;state.restatement=d.restatement||'';state.intake=d.intake||null;state.result=prompt.text;
   if(!d.avoid)state.pending.add('avoid');
   paintFinal();showStage(3);
 }else if(!d.avoid){
   $('directHint').textContent='请核对任务要求，并补充边界或选择“无额外限制”。';
 }
}
function sampleData(i){
 const [kind,,goal,reference,place,format,spec]=examples[i];
 const [background,audience,criteria]=exampleBriefs[kind];
 return {kind,templateKey:kind,background,goal,audience,criteria,reference,place,format,spec,role:'',limits:'',files:[]};
}
function loadExample(i){
 const d={...sampleData(i),lengthPreset:savedSettings.length,detail:savedSettings.detail};
 const fill=()=>{closePanel();openGenerator();loadData(d);toast('已填入示例需求和资料，请按实际情况修改')};
 if(!populated())return fill();
 const body=panel('使用「'+examples[i][1]+'」');
 body.append(make('p','仅套用设置会保留你的需求和资料，更新任务类型、使用平台和回答格式。'),make('p','填入完整示例会替换本次输入和附件，历史记录仍保留。','infoLine'));
 const apply=()=>{closePanel();openGenerator();openDirect();applySettings(d);dirty=true;toast('已保留需求和资料')};
 const bar=make('div',null,'dialogBar templateActions');
 bar.append(btn('取消',closePanel,'outlined'),btn('填入完整示例',fill,'outlined'),btn('仅套用设置',apply,'outlined blue'));body.append(bar);
}
$('quickTemplate').onchange=e=>{
 const chosenScene=e.target.value;const i=examples.findIndex(x=>x[0]===chosenScene);
 $('quickTemplate').value=templateKey;
 if(i>=0)loadExample(i);else sceneDesk.quick(chosenScene);
};
$('workKind').addEventListener('change',()=>{if(modes[templateKey]?.title!==$('workKind').value)setTemplate('')});
function handoffLabel(){
 const route=routeModel();
 const display={manual:'未连接 AI 模型',session:sessionState==='waiting'?'等待 '+studioAgentName()+' 回复':('已连接 '+studioAgentName()),
 api:modelConfig.name,key:'待填写密钥',working:'正在生成'}[route];
 $('connection').lastChild.textContent=display;$('connection').title=display;
 $('connection').classList.toggle('manual',['manual','key'].includes(route));
 if(!$('optimizePage').hidden)refreshOptimizer();
 syncProjectLead();
 if(state?.phase===2){
   review(false);
   const job=aiTasks.get('generator');
   if(job)placeTask('generator',job.box);
 }
 if(state?.phase===3&&!state.result)paintFinal();
}
function handoffStatus(msg){$('handoffStatus').hidden=!msg;$('handoffStatus').textContent=msg}
if(!document.documentElement.dataset.susu5Link)document.addEventListener('keydown',e=>{
 if($('panel').open||e.isComposing||$('generatorPage').hidden)return;
 if(e.key==='Escape'&&$('result')?.classList.contains('full'))expand(false);
 if(e.defaultPrevented||e.key!=='Enter'||!(e.ctrlKey||e.metaKey))return;
 if(!state?.phase){e.preventDefault();$(directMode?'previewCard':'generate').click()}
});

function studioDisconnected(){
  const e=Error('无法连接本机工作台。请在客户端重新发送连接指令。');
  e.studioOffline=true;return e;
}
const auditKeys=[...keys,'format','length'];
const auditNames={...labels,format:'平台、格式与精细度',length:'提示词字数'};

function generationBrief(d){
 return d.confirmation?{最终确认:requestFields(d),需求重述:d.confirmation.restatement,版本:d.confirmation.rev}:
   {最终确认:requestFields(d),原始输入与回答:d.intake};
}
function reviewRequest(d,text){
 return {...generationBrief(d),候选提示词:text,正文实际字数:chars(text),提示词上限:promptLimits(d).label};
}
function parseAudit(raw,d,text,model){
 const {checks,issues,filing}=unpack(raw);
 if(!Array.isArray(checks)||checks.length!==auditKeys.length||!auditKeys.every(k=>checks.some(c=>c?.field===k&&typeof c.pass==='boolean'&&nonempty(c.evidence)))||!Array.isArray(issues)||!issues.every(nonempty))throw Error('AI 审核未覆盖所有检查项，请重试审核。');
 const faults=[...issues],max=promptLimits(d).max;
 if(max&&chars(text)>max){
   const c=checks.find(c=>c.field==='length');
   c.pass=false;c.evidence='正文 '+chars(text)+' 字，超出上限 '+(chars(text)-max)+' 字。';
 }
 for(const c of checks)if(!c.pass&&!faults.some(s=>s.includes(c.evidence)))faults.push(auditNames[c.field]+' · '+c.evidence);
 return {checks,...(historySetup?{filing:{project:buddyName(filing?.project),matter:buddyName(filing?.matter)}}:{}),issues:faults,passed:!faults.length,model,at:Date.now()};
}
function auditHTML(prompt){
 const a=prompt?.audit;
 if(!a||!Array.isArray(a.checks)||!Array.isArray(a.issues))return '<p>此版本尚未完成 AI 审核。</p>';
 const list=items=>items.map(s=>'<li>'+esc(s)+'</li>').join('');
 return '<p class="auditStatus '+(a.passed?'ok':'flag')+'">'+(a.passed?(a.firstIssues?'修订后通过':'审核通过'):'仍需修改')+' · '+a.checks.filter(c=>c.pass).length+' / '+a.checks.length+' 项符合</p>'+
  '<small>'+esc(a.model)+'</small>'+
  (a.issues.length?'<ul class="auditIssues">'+list(a.issues)+'</ul>':'')+
  (Array.isArray(a.firstIssues)?'<details><summary>查看初审问题与修订稿</summary><ul>'+list(a.firstIssues)+'</ul><strong>修订前的提示词</strong><p class="plainNote">'+esc(a.firstText)+'</p></details>':'')+
  '<details '+(a.passed?'':'open')+'><summary>逐项核对依据</summary>'+a.checks.map(c=>'<div class="auditItem"><strong>'+esc(auditNames[c.field])+' · '+(c.pass?'符合':'需修改')+'</strong><p>'+esc(c.evidence)+'</p></div>').join('')+'</details>';
}
function auditExisting(){
 const entry=currentEntry;
 withModel('audit',m=>runAI(m,async ask=>{
   const {data:d,prompt}=entry;
   const raw=await ask('audit','AI 正在重新审核原文',{},reviewRequest(d,prompt.text));
   const report=parseAudit(raw,d,prompt.text,m.name);
   if(prompt.audit?.firstIssues)Object.assign(report,{firstIssues:prompt.audit.firstIssues,firstText:prompt.audit.firstText});
   prompt.audit=report;persistRecord(entry);
   if(entry===currentEntry)paintFinal();
 },auditExisting,{current:()=>currentEntry===entry&&historyList.includes(entry)}));
}
function approve(){
 if(state?.phase!==2||!canApprove(state)||aiActive('generator'))return;
 const owner=state,version=owner.rev;
 owner.confirmed={rev:version,status:'confirmed',restatement:owner.restatement,settings:intakeSettings(owner),
   fields:owner.compiled.card.fields.map(f=>({field:f.field,statements:f.statements.filter(t=>t.origin==='user'||t.origin==='rule')}))};
 const d=cardData(),parent=currentEntry,initial=JSON.stringify(d);
 const options={detail:d.detail};
 const brief=generationBrief(d);

 const current=()=>state===owner&&version===owner.rev&&state.phase===2&&canApprove(owner)&&currentEntry===parent&&JSON.stringify(cardData())===initial;
 let text='',audit=null,first=null,simulation='',repaired=false,author='';
 function save(){
   if(!current())return;
   const report=audit&&first?{...audit,firstIssues:first.issues,firstText:first.text}:audit;
   acceptAI(text,d,parent,initial,false,author,report,simulation);
 }
 function work(m){
   if(!current()){toast('需求已有变化，请重新确认。');return}
   runAI(m,async ask=>{
     if(!text){text=await ask('generate','AI 正在撰写提示词',options,brief);author=m.name}
     if(!audit)audit=parseAudit(await ask('audit',repaired?'AI 正在复审修订稿':'AI 正在对照需求逐项审核',buddyAudit(d),reviewRequest(d,text)),d,text,m.name);
     if(!audit.passed&&!repaired){
       const fixed=await ask('repair','初审发现问题，AI 正在修订',options,{...brief,原稿:text,初审问题:audit.issues,原稿字数:chars(text)});
       first={issues:audit.issues,text};text=fixed;author=m.name;repaired=true;audit=null;
       audit=parseAudit(await ask('audit','AI 正在复审修订稿',buddyAudit(d),reviewRequest(d,text)),d,text,m.name);
     }
     if(m.via==='session'&&owner.simulate&&audit.passed)simulation=await ask('simulate','AI 正在生成独立模拟结果',{},reviewRequest(d,text));
     save();
   },()=>withModel('generate',work,m.tag),{current,onDraft:keep=>keep?save():!!text});
 }
 withModel('generate',work);
}

// One confirmed submission per action. A late reply is associated with its original snapshot.
function acceptAI(text,d,parent,initial,imported=false,model='',audit=null,simulation=''){
 const x=briefMetadata(d);
 const prompt={text,mode:x.mode,place:d.place,format:d.format||'自动格式',detail:levels[d.detail][0],
   refs:x.refs,notice:x.notice,fit:'',viaAI:!imported,imported,model,audit,simulation,...promptLimits(d)};
 const same=historySetup&&d.project!==temporary&&historyList.find(e=>projectOf(e)!==temporary&&e.prompt.text?.trim()===text.trim());
 const entry=same||registerEntry(d,prompt,parent,parent?revisionSummary(parent.data,d):imported?'手动导入':'AI 生成');
 if(!state?.card||currentEntry!==parent||state.phase<2||JSON.stringify(cardData())!==initial){
   if(!$('historyPage').hidden)renderHistory();
   toast('原任务的结果已保存到历史记录');handoffStatus('');return;
 }
 currentEntry=entry;if(historySetup)$('project').value=projectOf(entry);syncSaveMatter(entry.matter);dirty=false;restored=false;revisionBanner(null);
 state.result=text;handoffStatus('');paintFinal();showStage(3);
 if(!$('generatorPage').hidden)toast((same?'已有相同正文，沿用原版本':imported?'已导入提示词':'已收到 AI 结果')+' · V'+entry.version);
}
function manualResult(){
 const body=panel('导入 AI 结果'),area=sourceField(body,'粘贴 AI 返回的最终提示词','answer','','仅粘贴提示词正文，保留原换行。',9);
 const error=make('p','','error');body.append(error);
 modalActions(body,'导入并保存',()=>{
   const t=area.value.trim();
   if(!t||t.startsWith('【SUSU5 工作台提交】')){error.textContent='请粘贴 AI 返回的提示词正文。';area.focus();return}
   const d=cardData();closePanel();acceptAI(t,d,currentEntry,JSON.stringify(d),true);
 });area.focus();
}
function expand(on){
 $('result').classList.toggle('full',on);
 $('expand').innerHTML=icon(on?'X':'Maximize2');$('expand').setAttribute('aria-label',on?'还原大小':'放大查看');
 document.querySelector('.topbar').inert=on;
 for(const el of document.querySelectorAll('.intakeBar,.way,.reviewSide,#finish .pageTitle'))el.inert=on;
}
function editResult(){
 const original=currentEntry;
 const body=panel('编辑提示词原文');
 const area=sourceField(body,'保存后会新增版本，保留原文。','editedPrompt',state.result,'填写提示词',12);
 const counter=make('p',lengthStatus(area.value,original.prompt),'infoLine');body.append(counter);
 area.oninput=()=>counter.textContent=lengthStatus(area.value,original.prompt);
 modalActions(body,'保存新版本',()=>{
    const text=area.value;
    if(!text.trim()){area.focus();return}
    if(text!==original.prompt.text){
      const d={...original.data,project:$('project').value||localProject,saveMatter:$('saveMatter').value};
      currentEntry=registerEntry(d,{...original.prompt,text,model:'',viaAI:false,imported:true,audit:null,simulation:''},original,'手动编辑原文',true);
      syncSaveMatter(currentEntry.matter);state.result=text;restored=false;revisionBanner(null);paintFinal();
    }
    closePanel();
 });area.focus();
}
function paintFinal(){
 const text=state.result,done=!!text,prompt=done?currentEntry?.prompt:null;
 const d=cardData(),waiting=sessionState==='waiting';
 const sub=done?((!db||projectOf(currentEntry)===temporary)?'仅在本页保留':(buddy.mode==='test'?'测试区 · ':'已保存到 ')+projectName(projectOf(currentEntry))+' / '+getMatter(currentEntry.matter).name)+' · V'+currentEntry.version+' · '+settingsText():waiting?'等待模型返回结果，请保持页面打开。':'把下面的需求交给 AI，收到提示词后可以导入并保存。';
 $('finish').innerHTML='<div class="pageTitle"><div><h1 tabindex="-1">'+(done?'你的提示词':'需求已确认')+'</h1><p>'+esc(sub)+'</p></div><button class="quiet" id="revise">'+icon('Pencil')+'修改需求卡</button></div>'+
 '<div class="finalGrid"><article class="surface finalText result" id="result"><div class="finalHead"><h2>'+icon('FileText')+(done?'提示词正文':'发给 AI 的需求')+'</h2>'+
 (done?'<button id="edit" class="accent">'+icon('PenLine')+'编辑原文</button>':'')+'<button id="expand" aria-label="放大查看">'+icon('Maximize2')+'</button></div>'+
 (prompt?.notice?'<p class="notice">'+esc(prompt.notice)+'</p>':'')+
 '<div class="resultText" tabindex="0" id="preview"></div>'+
 '<div class="finalActions">'+(done?'<small id="length" class="'+(prompt.max&&chars(text)>prompt.max?'over':'')+'">'+lengthStatus(text,prompt)+'</small>':
 (!waiting?'<button id="importResult" class="quiet">'+icon('Plus')+'导入 AI 结果</button>':''))+
 '<button class="quiet" id="download">'+icon('Download')+(done?'下载 TXT':'下载需求')+'</button><button class="go" id="copy">'+icon('Copy')+(done?'复制提示词':'复制需求')+'</button></div></article>'+
 '<aside class="surface reviewSide"><h2>'+icon('ClipboardList')+'AI 质量审核</h2>'+(done?auditHTML(prompt)+'<button class="accent" id="recheck">重新审核原文</button>':'<p>导入提示词后可以请求 AI 审核。</p>')+
 (prompt?.simulation?'<details><summary>模拟结果</summary><p class="plainNote">'+esc(prompt.simulation)+'</p></details>':'')+'<details><summary>手动对照需求</summary>'+
 ['must','avoid','missing','output','pass'].map(k=>'<label class="match"><input type="checkbox"><span><strong>'+labels[k]+'</strong>'+esc(state.card[k]||'未单独指定')+'</span></label>').join('')+
 '<span id="tally" aria-live="polite">已核对 0 / 5 项</span></details></aside></div>';
 const content=done?text:studioRequest(d,state.simulate);
 $('preview').textContent=content;
 if(!done&&routeModel()==='api')$('revise').textContent='返回确认并生成';
 $('revise').onclick=()=>{if(currentEntry)revisionBanner(currentEntry);if(!state.compiled){showStage(0);return}review()};
 $('copy').onclick=()=>copyText(content,done?'已复制提示词':'已复制需求');
 $('download').onclick=()=>done?saveText(prompt):downloadFile(content,'SUSU5_需求.txt');
 $('expand').onclick=()=>expand(!$('result').classList.contains('full'));
 if(done)$('recheck').onclick=auditExisting;
 if(done){
  const collect=btn('存入提示词库',()=>{expand(false);collectResult(currentEntry)},'accent');collect.id='collectResult';
  $('edit').before(collect);
  window.susuView?.offerOptimization(text);
 }
 if(done)$('edit').onclick=()=>{expand(false);editResult()};
 else if(!waiting)$('importResult').onclick=()=>{expand(false);manualResult()};
 $('finish').querySelectorAll('.match input').forEach(e=>e.onchange=()=>{$('tally').textContent='已核对 '+$('finish').querySelectorAll('.match input:checked').length+' / 5 项'});
}

let sxOrigins={};
const sourceLabels={codex:'Codex',workbuddy:'WorkBuddy',doubao:'豆包',qianwen:'千问',dsh:'DSH',antigravity:'Antigravity',generic:'其他 Agent'};
function syncSources(r){
 const primary=r.sourceClients?.length?r.sourceClients:[r.sourceClient||(/Codex/i.test(r.origin||'')||r.syncedBy==='codex-local-v1'?'codex':'local')];
 return [...new Set([...primary,...(sxOrigins[r.id]||[])])];
}
const sxTime=t=>t?new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'暂无';
let sxBusy=false,sxTab='hold',sxPage=0;
function sxOffline(){
 const root=$('sxMain');
 if($('sxReconnect'))return;
 const panel=sxBox('本机工作台连接已断开');
 panel.id='sxReconnect';panel.setAttribute('role','alert');
 const command='使用 $susu5-ai-prompt-generator 打开同步管理，连接当前内置模型';
 const actions=make('div',null,'sxBtns');
 actions.append(btn('重新检查连接',()=>renderSync(),'outlined'),
   btn('复制打开指令',()=>copyText(command,'已复制，请粘贴到 Codex 发送'),'outlined blue'));
 panel.append(make('p','旧页面可能已过期。把下方指令发给 Codex，在新页面查看同步状态。'),
   make('code',command),make('p','也可在原客户端发送「用 SUSU5 打开同步管理」。'),
   actions);
 root.replaceChildren(panel);
}
async function sxRequest(data){
 const result=await (await sessionFetch('sync-admin',JSON.stringify(data))).json();
 if(result.error)throw Error(result.error);
 return result;
}
function sxBox(title){
 const p=make('section',null,'card sxBox'),h=make('div',null,'sxHead');
 h.append(make('h2',title));p.append(h);return p;
}
function sxOpen(title){
 const d=make('dialog',null,'sxDialog'),h=make('header'),form=make('form');
 h.append(make('h2',title),btn('关闭',()=>d.close()));
 d.append(h,form);document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 return {d,form};
}
function sxInput(form,title,tag='input'){
 const l=make('label',title),field=make(tag);field.required=true;l.append(field);form.append(l);return field;
}
function sxSubmit(form,label,save){
 const error=make('p',null,'sxErr'),b=make('button',label,'outlined blue');
 form.append(error,b);form.onsubmit=async e=>{
  e.preventDefault();b.disabled=true;
  try{await save()}catch(e){error.textContent=e.message}finally{b.disabled=false}
 };
}
function sxImport(clients){
 const {d,form}=sxOpen('补录提示词');
 const sel=sxInput(form,'来源客户端','select');
 for(const c of clients.filter(x=>x.enabled))sel.add(new Option(c.label,c.id));
 const type=sxInput(form,'内容类型','select');type.add(new Option('单条提示词原文','paste'));type.add(new Option('导出的 JSON 对话 · 仅提取助理回复','export'));
 const text=sxInput(form,'粘贴正文，或选择本地文件','textarea');text.rows=6;text.maxLength=300000;
 const pick=make('input');pick.type='file';pick.accept='.txt,.md,.prompt,.json';pick.setAttribute('aria-label','选择导出的文件');form.append(pick);
 pick.onchange=async()=>{
  const f=pick.files[0];if(!f)return;
  if(f.size>1200000){toast('请选择小于 1.2 MB 的文本文件');return}
  text.value=await f.text();type.value=/\.json$/i.test(f.name)?'export':'paste';
 };
 form.append(make('p','仅提交允许归档的内容。JSON 支持 messages 数组中的 role 和 content 字段。AI 将在下一轮归类。'));
 sxSubmit(form,'提交到同步队列',async()=>renderSync({op:'import',client:sel.value,text:text.value,export:type.value==='export'},d));
}
async function sxReview(item){
 const key=item.key;
 let data;try{data=await sxRequest({op:'detail',key})}catch(e){return toast(e.message)}
 const {d,form}=sxOpen('确认归属');
 form.append(make('p',item.hold||'可等待 AI 自动归类，或直接指定归属。'),make('small',data.sources.join(' · ')));
 const lines=data.text.split('\n');
 const display=make('pre',lines.map((s,i)=>(i+1)+'  '+s).join('\n'));form.append(display);
 const span=make('div',null,'sxPair');form.append(span);
 const from=sxInput(span,'起始行'),to=sxInput(span,'结束行');
 for(const f of [from,to]){f.type='number';f.min=1;f.max=lines.length}
 from.value=1;to.value=lines.length;
 const pr=sxInput(form,'项目','select'),mt=sxInput(form,'事项','select'),pn=sxInput(form,'新项目名称'),mn=sxInput(form,'新事项名称');
 pn.maxLength=mn.maxLength=50;
 pr.add(new Option('请选择项目',''));for(const p of projects)pr.add(new Option(p.name,p.id));pr.add(new Option('＋ 新建项目','new'));
 pr.onchange=()=>{
  mt.replaceChildren(new Option('请选择事项',''));pn.parentElement.hidden=pn.disabled=pr.value!=='new';
  for(const m of matters.filter(m=>m.project===pr.value))mt.add(new Option(m.name+' · 当前 V'+m.high,m.id));
  mt.add(new Option('＋ 新建事项','new'));if(mt.options.length===2)mt.value='new';mt.onchange();
 };
 mt.onchange=()=>mn.parentElement.hidden=mn.disabled=mt.value!=='new';pr.onchange();
 const goal=sxInput(form,'用途摘要');goal.maxLength=180;
 sxSubmit(form,'确认并保存版本',async()=>renderSync({op:'save',key,project:pr.value==='new'?pn.value:projectName(pr.value),matter:mt.value,name:mn.value,goal:goal.value,lines:[+from.value,+to.value]},d));
}
async function sxAll(){
 if(sxBusy||aiActive('sync'))return;
 if(!availableClient())return toast('请连接 Codex 工作台会话后再试。');
 const m={via:'session',tag:'session',name:'客户端当前对话'};
 await runAI(m,async ask=>{
   const result=await ask('sync','正在同步并归类',{},{action:'sync'});
   if(!$('syncPage').hidden)toast(result.slice(0,150));
 },sxAll,{scope:'sync'});
 if(!$('syncPage').hidden)await renderSync();
}
function sxPaint(state){
 const root=$('sxMain');root.replaceChildren();
 const bar=make('div',null,'sxBar'),left=make('div'),right=make('div',null,'sxBtns');
 left.append(make('strong',state.pending+' 条等待 AI 归类  ·  '+state.held+' 条待确认'),make('p','本机最近检查 '+sxTime(state.checked)+'。扫描收取文件和回执，定时归类需在 Codex 开启归档任务。'));
 right.append(btn('补录提示词',()=>sxImport(state.clients),'outlined'),btn('扫描本机',()=>renderSync({op:'scan'}),'outlined blue'));
 if(document.documentElement.dataset.syncAgent){
  const b=btn('立即同步全部',sxAll,'outlined blue');b.id='sxAll';right.lastChild.classList.remove('blue');right.append(b);
 }
   bar.append(left,right);root.append(bar);
  studioFlow.syncSummary(root,state);
 const settings=make('details',null,'sxOptions'),period=make('select');
 period.setAttribute('aria-label','自动归档间隔');
 for(const h of [1,3,6,12,24])period.add(new Option(h===1?'每小时':'每 '+h+' 小时',h,false,h===state.hours));
 period.onchange=()=>renderSync({op:'cadence',hours:+period.value});
 const line=make('div',null,'sxHead');line.append(make('strong','自动归档间隔'),period);
 settings.append(make('summary','归档规则与频率'),line,make('p','启用后，Codex 定时任务每小时检查一次。按照设定间隔采集，排队中的内容会优先处理。上次完成 '+sxTime(state.lastRun*1000)+'。'),make('p','AI 识别正式稿、匹配项目和事项。相同正文自动合并，有实质变化时追加版本。不确定的内容交给你确认。每次写入前自动备份。'),make('p','暂停后停止处理该来源，恢复后补收。只支持已连接技能、交付文件和可用的会话事件，普通聊天可用补录。'));
 const modelHelp=make('p','如需立即采集 Codex 对话并归类，在 Codex 中说「用 susu5-ai-prompt-generator 立即同步全部」。');
 modelHelp.id='sxModelHelp';modelHelp.hidden=!!document.documentElement.dataset.syncAgent;settings.append(modelHelp);
 root.append(settings);
 if(state.skipped.length)root.append(make('p',state.skipped.join(' · '),'sxWarning'));
 const board=sxBox('同步来源'),header=board.firstChild;
 header.append(btn('刷新状态',()=>renderSync()));
 const rows=make('div',null,'sxRows');board.append(rows);
 const modes={codex:'本地项目与已完成的对话',workbuddy:'技能回传、工作目录',doubao:'技能回传、任务文件',qianwen:'工作区文件、技能回传',dsh:'技能回传、会话结束事件',antigravity:'反重力技能回传',generic:'通用技能回传'};
 for(const c of state.clients){
  const row=make('div',null,'sxRow'),name=make('div',null,'sxName'),sub=make('div'),count=make('div');
  const logo=make('b',({codex:'C',workbuddy:'W',doubao:'豆',qianwen:'千',dsh:'D',antigravity:'A',generic:'+'})[c.id],'sxLogo '+c.id);
  const details=make('details'),su=make('summary',modes[c.id]);details.append(su);
  for(const path of c.paths)details.append(make('small',path));
  if(c.id==='qianwen')details.append(make('small','千问 Go! 本地电脑模式下，将完整稿输出为「事项名-提示词.txt」或 Markdown 文件。'));
  if(['antigravity','generic'].includes(c.id))details.append(make('small','使用对应技能交付最终稿后自动提交回执。仅本次会话不保存，不扫描聊天记录。'));
  if(c.id==='dsh')details.append(make('small','在 DSH 的模型设置中连接可用模型，重启 web 或 headless 会话。插件仅接收完成的回复。'));
  if(['workbuddy','doubao'].includes(c.id))details.append(make('small','新建工作任务，调用 susu5-ai-prompt-generator 生成提示词并提交本机归档。'));
  if(!c.paths.length&&['workbuddy','doubao','qianwen'].includes(c.id))details.append(make('small','暂未发现工作目录，可用技能或补录。'));
  details.append(make('small',c.id==='codex'?'由本机 Codex 定时任务采集。':'仅收取技能交付稿、支持的本地文件或事件。未授权的云端对话不会被读取。'),make('small','最近接收 '+sxTime(c.receivedAt)));
  sub.append(make('strong',c.label),details);
  if(c.verified)sub.append(make('small',c.verified,'sxVerification'));
  name.append(logo,sub);
  count.append(make('span','收到 '+c.received+'　去重 '+c.duplicates+'　已存 '+c.saved),make('small',c.queue?'队列 '+c.queue+' 条':c.receivedAt?'上次接收 '+sxTime(c.receivedAt):'尚未收到正式稿'));
  const toggle=btn(c.enabled?'已开启':'已暂停',()=>renderSync({op:'toggle',client:c.id,enabled:!c.enabled}),'sxSwitch');
  toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',c.enabled);toggle.setAttribute('aria-label',c.label+' 自动同步');
  row.append(name,count,toggle);rows.append(row);
 }
 root.append(board);
 const box=sxBox('处理队列'),tabs=make('div',null,'sxBtns');
 box.firstChild.append(tabs);
 for(const [key,title] of [['hold','待确认 '+state.held],['all','全部 '+state.total],['log','同步日志']]){
  const b=btn(title,()=>{sxTab=key;sxPage=0;sxPaint(state)});b.setAttribute('aria-pressed',sxTab===key);tabs.append(b);
 }
 const items=sxTab==='log'?state.events:sxTab==='all'?state.items:state.items.filter(i=>i.hold);
 sxPage=Math.min(sxPage,Math.max(0,Math.ceil(items.length/8)-1));
 for(const item of items.slice(sxPage*8,sxPage*8+8)){
  const line=make('div',null,'sxLine'),main=make('div');
  main.append(make('small',sourceLabels[item.client]+' · '+sxTime(item.time)+(item.name?' · '+item.name:'')));
  if(item.message)main.append(make('span',item.message));
  else{
   main.append(make('strong',item.paused?'来源已暂停':item.hold||'等待 AI 归类'),make('p',item.text));
   const ops=make('div',null,'sxBtns');
   if(!item.paused){
    if(item.hold)ops.append(btn('交给 AI 重试',()=>renderSync({op:'retry',key:item.key})));
    ops.append(btn('忽略',()=>{if(confirm('忽略这条候选？原文件和历史记录会保留。'))renderSync({op:'skip',key:item.key})}),btn('确认归属',()=>sxReview(item),'outlined'));
   }
   line.append(ops);
  }
  line.prepend(main);box.append(line);
 }
 if(!items.length)box.append(make('p',sxTab==='hold'?'暂无需要你确认的归档。':sxTab==='all'?'队列为空。':'还没有同步日志。','sxEmpty'));
 if(items.length>8){
  const pager=make('div',null,'sxBtns');
  if(sxPage)pager.append(btn('上一页',()=>{sxPage--;sxPaint(state)}));
  pager.append(make('small',(sxPage+1)+' / '+Math.ceil(items.length/8)));
  if((sxPage+1)*8<items.length)pager.append(btn('下一页',()=>{sxPage++;sxPaint(state)}));
  box.append(pager);
 }
 if(state.total>state.items.length&&sxTab!=='log')box.append(make('small','优先显示前 200 条，处理后自动补充。'));
 root.append(box);
}
async function renderSync(data={op:'status'},dialog){
 if(historySetup){
   buddySettings();
   if(!buddy.admin||buddy.mode==='test'){$('sxMain').replaceChildren();return}
 }
 if(sxBusy)return;
 const root=$('sxMain');
 if(!sessionMode){
  const panel=sxBox('连接本机历史记录');
  panel.append(make('p','网页版与客户端分别保存记录。可通过备份包转移。跨客户端同步需要在已接入同步服务的本机工作台中操作。'),btn('模型设置',showModelSettings,'outlined blue'),btn('查看网页历史',()=>location.hash='/history','outlined'));
  root.replaceChildren(panel);return;
 }
 sxBusy=true;root.inert=true;
 if(!root.childElementCount)root.append(make('p','正在读取本机同步状态…'));
 try{
  const state=await sxRequest(data);dialog?.close();
  if(data.op==='import'||data.op==='scan'||data.op==='retry'){sxTab='all';sxPage=0}
  sxPaint(state);await checkStudioSync();
  if(data.op!=='status')toast(({scan:'扫描完成，新增 '+(state.last.new||0)+' 条候选',import:'已检查并合并重复内容',retry:'已重新排队',skip:'已忽略',save:'已处理，重复正文不会新增版本'})[data.op]||'来源设置已更新');
 }catch(e){
  if(e.studioOffline){
   const wasOffline=!!$('sxReconnect');
   sxOffline();
   if(dialog)throw e;
   if(data.op!=='status')toast('连接中断，请核对同步日志后再操作。');
   else if(wasOffline)toast('仍无法连接，请按提示重新打开。');
   return;
  }
  if(dialog)throw e;
  if($('sxReconnect'))root.replaceChildren();
  if(root.querySelector('.sxBox'))toast(e.message);
  else root.replaceChildren(make('p',e.message,'sxWarning'),btn('重试',()=>renderSync(),'outlined'));
 }finally{sxBusy=false;root.inert=false}
}

// The browser selects a small, inspectable set of excerpts. Only the model rewrites text.

const opProject=$('opProject'),opMatter=$('opMatter'),opInput=$('opInput'),opOutput=$('opOutput');
let opSource=[],opRendered='',opEdited=false,opAutoModel='';
function opClean(value){
 return String(value||'').replace(/\b(?:sk-[\w-]{12,}|Bearer\s+[\w.=-]+|1[3-9]\d{9})\b/gi,'[已隐藏]')
   .replace(/((?:api[_ -]?key|password|token|密码|密钥)\s*[:=：]\s*)[^\s,，;；]+/gi,'$1[已隐藏]').trim();
}
function opClip(text,limit){
 const s=opClean(text),a=Array.from(s.slice(0,limit*2+1));
 if(a.length<=limit)return s;
 return a.slice(0,Math.floor(limit*.7)).join('')+' … '+Array.from(s.slice(-limit)).slice(-Math.floor(limit*.3)).join('');
}
function opRecords(project,matter,specificId){
 if(!project)return [];
 // Use both project links so an orphan or a moved record cannot cross a project boundary.
 const topics=new Map(projectMatters(project).filter(m=>!matter||m.id===matter).map(m=>[m.id,m]));
 const best=new Map();
 for(const e of historyList){
   if(specificId&&e.id!==specificId)continue;const m=topics.get(e.matter);
   if(!m||projectOf(e)!==project||!nonempty(e.prompt?.text))continue;
   const prev=best.get(m.id);
   if(!prev||m.preferred===e.id||(m.preferred!==prev.id&&e.version>prev.version))best.set(m.id,e);
 }
 return [...best.values()].map(e=>{
   const m=topics.get(e.matter),d=e.data;
   const title=opClip(m.name,70);
   const summary=[['目标',d.restatement||d.goal],['必须做到',d.must],['边界',d.avoid],['交付',d.output]]
     .filter(([,v])=>nonempty(v)).map(([k,v])=>k+' · '+opClip(v,140)).join('\n');
   const excerpt=opClip(e.prompt.text,900);
   return {refID:e.id,title,version:e.version,preferred:e.id===m.preferred,summary,excerpt,created:e.created,
     match:searchKey(title+' '+summary),body:searchKey(excerpt)};
 }).sort((a,b)=>b.created-a.created);
}
function opRank(raw){
 const selected=window.susuView?.rank(opSource);
 if(selected)return selected.map(({title,version,preferred,summary,excerpt},i)=>({id:'H'+(i+1),title,version,preferred,summary,excerpt}));
 const terms=new Set();
 for(const word of raw.slice(0,1200).toLowerCase().match(/[\p{Script=Han}]+|[a-z0-9_-]+/gu)||[]){
   if(/^[a-z0-9_-]/.test(word)||word.length===1)terms.add(word);
   else for(let i=0;i<word.length-1;i++)terms.add(word.slice(i,i+2));
   if(terms.size>=100)break;
 }
 const words=[...terms].slice(0,100);
 const ranked=opSource.map(row=>({row,score:words.reduce((s,w)=>s+(row.match.includes(w)?4:row.body.includes(w)?1:0),0)}))
   .sort((a,b)=>b.score-a.score);
 const matches=ranked.filter(x=>x.score>0);
 return (matches.length?matches.slice(0,5):ranked.slice(0,3)).map(({row},i)=>{
   const {title,version,preferred,summary,excerpt}=row;
   return {id:'H'+(i+1),title,version,preferred,summary,excerpt};
 });
}
function opPacket(){
 return {raw:deskStudio.optRaw(),project:opProject.value?opClean(projectName(opProject.value)):'',history:deskStudio.reference()||opRank(val('opInput'))};
}
function opLabel(h){return h.title+' · V'+h.version+(h.preferred?'（常用）':'')}
function opPreview(){
 const data=opPacket(),list=data.history,m=modelRoute(),dest=m.via==='api'?m.name:studioModelName();
 $('opRun').disabled=!data.raw;
 $('opContext').hidden=!list.length;
 $('opSummary').textContent='预览 '+list.length+' 条历史摘录';
 $('opSnippets').replaceChildren(...list.map(h=>{
   const row=make('div');row.append(make('strong',opLabel(h)),make('p',[h.summary,h.excerpt].filter(Boolean).join('\n')));return row;
 }));
 const note=list.length?'':opProject.value?'暂无可用历史，仅优化原话。':'仅优化原话。';
 const connected=['api','session'].includes(m.via);
 $('opHint').textContent=note+(connected?'将'+(list.length?'原话和摘录':'原话')+'发给'+dest+'。'+(m.via==='api'?'可能产生费用。':''):'');
 $('opAutoLabel').hidden=!connected;
 if(!connected||opAutoModel!==m.tag)$('opAuto').checked=false;
 $('opError').hidden=true;
 $('opResult').hidden=opRendered!==JSON.stringify(data);
 return data;
}
function refreshOptimizer(){
 const chosen=!!opProject.dataset.chosen;
 const id=chosen?opProject.value:$('project').value;
 const selected=opMatter.value;
 opProject.replaceChildren(new Option('不引用历史',''));
 for(const p of projects)opProject.add(new Option(p.name,p.id));
 if(projectMatters(localProject).length)opProject.add(new Option('未分类',localProject));
 if(projectMatters(temporary).length)opProject.add(new Option('仅本次会话',temporary));
 if(chosen||(id!==temporary&&id!==localProject))opProject.value=id;
 if(opProject.selectedIndex<0)opProject.value='';
 opMatter.replaceChildren(new Option('全部事项',''));
 const items=projectMatters(opProject.value);
 for(const m of items)opMatter.add(new Option(m.name,m.id));
 if(items.some(m=>m.id===selected))opMatter.value=selected;
 $('opMatterLabel').hidden=items.length<2;
 opSource=opRecords(opProject.value,opMatter.value);
 opPreview();
}
function parseOptimization(text,data){
 const {prompt,used,missing}=unpack(text);
 if(!nonempty(prompt)||!Array.isArray(used)||used.some(id=>!data.history.some(h=>h.id===id))||
    !Array.isArray(missing)||missing.length>3||!missing.every(nonempty)||new Set(used).size!==used.length)throw Error('优化结果或引用不完整，请重试。');
 return {prompt:prompt.trim(),sources:data.history.filter(h=>used.includes(h.id)),missing};
}
function opCount(){
 $('opCount').textContent=count(opOutput.value);
 $('opCopy').disabled=$('opCollect').disabled=!opOutput.value.trim();
}
function startOptimization(){
 if(aiActive('optimize')||!val('opInput'))return;
 const m=modelRoute();
 if(!requireModel(m))return;
 const data=opPreview(),stamp=JSON.stringify(data);
 if(opEdited&&!$('opResult').hidden){
   confirmChange('重新优化会替换你编辑过的正文。',()=>{opEdited=false;startOptimization()});
   return;
 }
 runAI(m,async ask=>{
   const text=await ask('optimize','AI 正在优化提示词',{},data);
   const result=parseOptimization(text,data);
   if(stamp!==JSON.stringify(opPacket()))return;
   opRendered=stamp;opEdited=false;
   opOutput.value=result.prompt;opCount();
   $('opMissing').hidden=!result.missing.length;
   $('opMissing').textContent='待补充 · '+result.missing.join('　');
   $('opUsed').textContent=result.sources.length?'已参考 '+result.sources.map(opLabel).join('、'):'仅依据原话优化';
   $('opResult').hidden=false;
    window.susuView?.optimized(data,result,m);
   if(!$('optimizePage').hidden&&!$('panel').open&&$('opResult').getBoundingClientRect().bottom>innerHeight)$('opResult').scrollIntoView({block:'nearest'});
 },startOptimization,{scope:'optimize',current:()=>stamp===JSON.stringify(opPacket())});
}
opProject.onchange=()=>{
 clearAI('optimize');
 opProject.dataset.chosen='true';opMatter.value='';refreshOptimizer();
};
opMatter.onchange=()=>{clearAI('optimize');refreshOptimizer()};
$('opAuto').onchange=()=>{opAutoModel=$('opAuto').checked?modelRoute().tag:''};
opInput.oninput=e=>{
 clearAI('optimize');
 $('opClear').hidden=!opInput.value;
 opPreview();
 if(e.inputType==='insertFromPaste'&&$('opAuto').checked&&modelRoute().tag===opAutoModel)startOptimization();
};
opInput.onkeydown=e=>{
 if(!e.isComposing&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();startOptimization()}
};
$('opClear').onclick=()=>{
 clearAI('optimize');
 opInput.value='';opOutput.value='';opRendered='';opEdited=false;
 $('opClear').hidden=true;$('opContext').open=false;opPreview();opInput.focus();
};
opOutput.oninput=()=>{clearAI('optimize');opEdited=true;opCount()};
$('opRun').onclick=startOptimization;
$('opCopy').onclick=()=>copyText(opOutput.value.trim(),'已复制优化后的提示词');
$('opCollect').onclick=()=>editPhrase(null,{kind:'prompt',text:opOutput.value.trim(),project:opProject.value&&opProject.value!==temporary?opProject.value:localProject});

// All views share a local document. Switching pages preserves work in progress.
const scenarioMeta={
  sales:['销售服务','<svg><use href="#i-MessageSquareText"/></svg>','blue','从家长反馈里找出未报名的原因，写出下一条跟进微信。'],
  assignment:['销售服务','<svg><use href="#i-ScanText"/></svg>','teal','核对通话里的学员信息，标出缺失字段，避免错误配课。'],
  qa:['销售服务','<svg><use href="#i-ClipboardCheck"/></svg>','amber','对照客户问题和产品规则，评估销售回复并给出改写示范。'],
  train:['教学培训','<svg><use href="#i-GraduationCap"/></svg>','violet','扮演培训导师，用课堂实例练习向家长讲解学习进步。'],
  minutes:['办公分析','<svg><use href="#i-NotebookPen"/></svg>','violet','从会议记录提取负责人、协作要求、交付物和时间节点。'],
  data:['办公分析','<svg><use href="#i-ChartNoAxesCombined"/></svg>','blue','对比各渠道从试听到付费的转化表现，提出验证建议。'],
  writing:['内容创作','<svg><use href="#i-PenLine"/></svg>','amber','把真实的人机协作过程写成一篇简短的个人项目介绍。'],
  voice:['销售服务','<svg><use href="#i-Headset"/></svg>','teal','逐轮确认用户的预约意向和时间，区分意向与预约结果。']
};
let selectedCategory='全部',selectedEntry=null,renderedRoute=null;
const titles={
  generator:['提示词生成','填写需求和资料，交给 AI 生成提示词。'],
  optimize:['提示词优化','粘贴原话，AI 会结合所选项目的历史，写清目标、细节和限制。'],
  templates:['场景模板','按场景选择模板，查看示例需求和资料，或带入生成器继续编辑。'],
  library:['提示词库','收藏提示词、资料摘录和链接，按分类和标签快速查找。'],
  sync:['同步管理','汇集各端生成的提示词，由 Codex 归类、去重并追加版本。'],
  history:['历史记录','按项目和事项查找提示词，比较或恢复任一版。']
};
const searchKey=s=>String(s).toLocaleLowerCase().replace(/\s+/g,'');
function templateCard(e,index){
  const [key,title,,,platform,format]=e;
  const [,svg,tone,desc]=scenarioMeta[key];
  const card=make('article',null,'card scenario tone-'+tone);
  const top=make('div',null,'scenarioTop');
  const icon=make('div',null,'sceneIcon');icon.innerHTML=svg;icon.setAttribute('aria-hidden','true');
  const preview=make('a','预览','previewLink');
  preview.href='#/templates/'+key;preview.setAttribute('aria-label','预览'+title);
  preview.insertAdjacentHTML('beforeend','<svg><use href="#i-ChevronRight"/></svg>');
  top.append(icon,preview);
  const foot=make('div',null,'scenarioFoot');
  const tag=make('span',platform+' · '+(format||'自动格式'));
  const use=btn('使用模板',()=>loadExample(index),'accent');
  use.setAttribute('aria-label','使用模板 '+title);
  use.insertAdjacentHTML('beforeend','<svg><use href="#i-ArrowRight"/></svg>');
  foot.append(tag,use);
  card.append(top,make('h2',title),make('p',desc),foot);
  return card;
}
function renderCatalog(){
  const filter=searchKey(val('templateSearch'));
  const grid=$('templateGrid');grid.replaceChildren();
  for(const b of $('categories').children)b.setAttribute('aria-pressed',String(b.dataset.cat===selectedCategory));
  examples.forEach((e,i)=>{
    const [category,,,summary]=scenarioMeta[e[0]];
    if(selectedCategory!=='全部'&&selectedCategory!==category)return;
    const searchable=[e[1],category,summary,e[2],e[4],e[5]||'自动格式',modes[e[0]].title];
    if(!searchKey(searchable.join(' ')).includes(filter))return;
    grid.append(templateCard(e,i));
  });
  $('noTemplates').hidden=grid.childElementCount>0;
}
for(const category of ['全部',...new Set(examples.map(e=>scenarioMeta[e[0]][0]))]){
  if(category!=='全部'){
    const group=make('optgroup');group.label=category;
    for(const [key,title] of examples){
      if(scenarioMeta[key][0]===category)group.append(new Option(title,key));
    }
    $('quickTemplate').append(group);
  }
  const b=btn(category,()=>{selectedCategory=category;renderCatalog()});
  b.dataset.cat=category;
  if(category==='全部')b.append(make('span',examples.length));
  $('categories').append(b);
}
$('templateSearch').oninput=renderCatalog;
$('allTemplates').onclick=()=>{selectedCategory='全部';$('templateSearch').value='';renderCatalog();$('templateSearch').focus()};
function previewTemplate(i){
  const d=sampleData(i);
  const info=$('sampleInfo');
  info.replaceChildren();
  const fields=[['任务背景',d.background],['任务目标',d.goal],['使用对象',d.audience],['验收标准',d.criteria],['使用平台',d.place],['输出要求',[d.format||'自动格式',d.spec].filter(Boolean).join(' · ')]];
  for(const [label,text] of fields)info.append(make('dt',label),make('dd',text));
  renderText($('samplePrompt'),d.reference||'未提供示例资料');
  $('copySample').disabled=!d.reference;
  $('copySample').onclick=()=>copyText(d.reference,'已复制示例资料');
  $('useSample').onclick=()=>loadExample(i);
}

$('recordFiles').onclick=()=>materialList(selectedEntry.data);

$('saveRecord').onclick=()=>saveText(selectedEntry.prompt);
$('copyRecord').onclick=()=>copyText(selectedEntry.prompt.text);
$('restoreRecord').onclick=()=>{
  const target=selectedEntry;
  replace(()=>{
    openGenerator();
    loadData(target.data,target.prompt,target);
    toast('已恢复需求、参考资料和提示词');
  });
};

function renderPage(){
  const [name,kind]=location.hash.replace(/^#\/?/,'').split('/');
  const page=Object.hasOwn(titles,name)?name:'generator';
  const sampleIndex=page==='templates'?examples.findIndex(e=>e[0]===kind):-1;
  const route=page+'/'+(page==='library'&&kind==='community'?'community':sampleIndex);
  if(route===renderedRoute)return;
  const first=renderedRoute===null;
  renderedRoute=route;
  if($('panel').open)closePanel();
  if($('result')?.classList.contains('full'))expand(false);
  clearTimeout(notifyTimer);$('toast').hidden=true;
  for(const [key,id] of Object.entries({generator:'home',optimize:null,templates:'templates',library:'library',history:'history',sync:'syncNav'})){
    const active=page===key;
    $(key+'Page').hidden=!active;
    if(!id)continue;
    const selected=active||(key==='generator'&&page==='optimize');
    $(id).classList.toggle('active',selected);
    if(selected)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  refreshAIUpdates(page);
  const [title,lead]=sampleIndex<0?titles[page]:[examples[sampleIndex][1],'查看示例需求和参考资料。使用模板后可以替换为自己的资料。'];
  document.title=title+' · SUSU5 Prompt Studio';
  $('pageTitle').textContent=title;$('pageLead').textContent=lead;
  $('projectBar').hidden=page!=='generator';document.querySelector('.intro').hidden=page==='generator';
  $('manageBar').hidden=!['library','history'].includes(page);
  if(page==='templates'){
    $('catalog').hidden=sampleIndex>=0;
    $('templateDetail').hidden=sampleIndex<0;
    if(sampleIndex>=0)previewTemplate(sampleIndex);else renderCatalog();
  }else if(page==='history')renderHistory();
  else if(page==='optimize')refreshOptimizer();
  else if(page==='library'){hub.enter(kind==='community');renderLibrary()}
  else if(page==='sync')renderSync();
  else{syncProjectLead()}
  sceneDesk.route(page,sampleIndex);
  window.scrollTo({top:0,behavior:'instant'});
  if(!first)(page==='generator'?$('generatorPage').querySelector('.stage:not([hidden]) h1'):$('pageHeading'))?.focus({preventScroll:true});
}
function openGenerator(){
  if(!$('generatorPage').hidden)return;
  location.hash='/generator';
  renderPage();
}
window.history.scrollRestoration='manual';
if(!document.documentElement.dataset.susu5Link)window.addEventListener('hashchange',renderPage);
if(!document.documentElement.dataset.susu5Link){initSources();showStage(0);handoffLabel();if(historySetup)buddyStart();else startStudio();}

