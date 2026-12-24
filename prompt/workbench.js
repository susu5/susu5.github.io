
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
    if(!f.url&&isMedia(f)&&!f.file)detail.unshift('需重新关联原件');
    const meta=make('small',detail.filter(Boolean).join(' · '));
    meta.title=f.error||meta.textContent;
    body.append(title,meta);
    const info=btn('编辑',()=>f.url?linkEditor(f.type,f):isMedia(f)?inspectMedia(f):inspectDoc(f),'accent');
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
    uploads.push(data);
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
        const result=await readSource(file,{});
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
function markDirty(){clearAI('generator');dirty=true;if(state)state.invalid=true;updateForm()}
function updateForm(){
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
    ['提示词优化','选项目，粘贴原话，点击「优化提示词」。可缩小到某个事项，展开查看将发给模型的历史摘录。每个事项优先取常用版，没有常用版则取最新版。选「不引用历史」只改写原话。优化结果可以编辑、复制或存入提示词库，不会覆盖原版本。'],
    ['02　组合参考资料','文字、文档、视频、音频、网站和聊天记录可同时添加。每项可单独注明用途。点「编辑」补充说明、核对摘录或指定时间段。'],
    ['文档','支持 TXT、MD、CSV、JSON、HTML、DOCX、XLSX、PPTX 和文字型 PDF。表格取原始值，扫描页和图片不会自动识别。单个文档超过 16 MB、超过 24 万字、无法提取文字或文档正文总计超过 50 万字时保留文件名，可手动补充内容。'],
    ['视频与音频','可选择本地文件，浏览器支持的格式可预览，也可从「网站地址」添加线上音视频。请填写重点时段、分析目的，或粘贴字幕和转写稿。网页不自动听写，不将媒体文件打包进 TXT。需要核实画面或声音时，请在目标平台另附原件。'],
    ['网站和聊天记录','可添加多条链接。支持 Codex、WorkBuddy、豆包对话或分析链接。网页只传递链接和摘录，不抓取正文。受限链接可粘贴原文或添加导出的聊天文件。分享前请检查链接权限和敏感信息。'],
    ['03　选择用途与格式','告诉 AI 提示词将用在哪里。没有固定格式时由 AI 安排结构。选择「有」可指定格式，或粘贴自己的完整模板。指定 JSON 时可填一段示例，也可以用文字说明字段。'],
    ['04　提示词字数与精细度','默认要求 AI 将提示词控制在 3000 字以内，可另选上限或不限字数。精简版突出关键指令，标准版写清步骤，详细版说明判断条件，深度版增加边界案例和复核方法。收到正文后按实际字符统计，包含标点、空格和换行。超出上限时可以编辑或请 AI 精简。'],
    ['05　模型设置','优先使用技能会话或客户端提供的对话入口。本机服务可连接内置云服务地址。独立文件、任意转发地址和本地自设的模型地址不会收到受保护的任务。测试连接会向所选接口发送一条短消息，可能产生少量费用。保存默认设置只保留服务商、地址、模型名称和优先顺序。密钥刷新后失效。'],
    ['生成与审核','AI 会结合资料和每轮回答按需追问，重述需求、整理卡片。在确认页核对边界、提示词设置和资料。确认后，AI 生成提示词并另行审核，有问题时自动修订一次并复审。'],
    ['等待与重试','梳理、生成和审核时可切到其他页面。完成后点击「查看」返回。编辑本次输入会停止沿用旧回复。客户端一次处理一条请求，排队时可单独取消。只有通过检查的完整响应才会显示在页面中。可在「模型设置」查看本页请求耗时。'],
    ['接口连接失败','请在自己的客户端打开完整工作台，或从技能目录的 assets 文件夹启动 SUSU5_启动模型版.cmd。不同入口的历史和默认配置独立，请在切换前备份。'],
    ['06　场景模板','在提示词生成页点击「选择模板」即可填入示例。已有草稿或附件时，选「仅套用设置」可保留自己的需求和资料。项目、提示词字数和精细度都保持不变。需要对比或预览模板时，可进入「场景模板」页。'],
    ['07　归档与隐私','生成前可选择项目和事项。选择已有事项会新增一个版本，保持“自动新建事项”会按任务目标建立独立事项。独立网页版默认在当前浏览器保存收到或导入的提示词、输入文字、附件信息、已嵌入的正文和链接。临时任务请选择「仅本次会话」。未提交或未导入结果的草稿不会自动保存。会话版默认仅本页保留，选“未分类”或其他项目会把记录写入本机用户目录下 .susu5/prompt-studio。音视频和文档原件请自行保留。切换浏览器、移动网页或清除站点数据可能导致记录不可见，请先在历史记录页导出备份。'],
    ['08　历史改版','按项目展开事项，查看每一版的提示词、需求和资料。编辑为新版会保留原文。重述并优化会先整理需求卡，确认后才生成。可将任一版设为常用。对比版本可选择任意两版，点“…”可恢复为新版、移动单个版本或存入提示词库。点击事项名称旁的铅笔可改名或连同全部版本移动。'],
    ['09　提示词库','可直接保存提示词、资料摘录或常用链接。内置 10 个分类和 33 个标签，可在“管理”中自定义。选择分类即可点选对应标签，也能手动填写。接入客户端或 API 后，选择“AI 推荐并预览”自动填写标题、分类和标签，修改后点击“确认保存”。手动保存不调用模型，项目可不选。文档仅保存提取的文字。点击标题查看全文，选择“用作资料”可追加到生成器的参考资料。生成结果和历史记录都能直接存入库。'],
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
  $('storeAlert').textContent=message+' 请在「历史记录 → 备份与恢复」导出重要内容。';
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
function commit(changes){
 if(!db||!changes.length)return Promise.resolve(!changes.length);
 try{
  if(sessionMode){
   const body=JSON.stringify(changes.map(([store,item])=>[store,typeof item==='string'?item:storedItem(store,item)]));
   saves=pendingSave(saves.then(()=>sessionFetch('workspace',body)).then(async response=>{
    if(response.headers.get('content-type')?.includes('application/json')){
     const {assigned}=await response.json();
     for(const [id,version] of assigned||[]){
       const e=historyList.find(row=>row.id===id);
       if(!e)continue;
       e.version=e.prompt.version=version;
       const m=getMatter(e.matter);if(m)m.high=Math.max(m.high,version);
     }
     if(assigned?.length){if(!$('historyPage').hidden)renderHistory();syncSaveMatter()}
    }
    return true;
   }).catch(()=>{
    storageProblem('未能保存到本机，本次更改仅在当前页面有效。');return false;
   }));
   return saves;
  }
  const tx=db.transaction([...new Set(changes.map(c=>c[0]))],'readwrite');
  const done=new Promise(resolve=>{
   tx.oncomplete=()=>resolve(true);
   tx.onabort=()=>{storageProblem('本次本机保存失败，修改仅在当前页可见。');resolve(false)};
  });
  try{
   for(const [store,value] of changes){
    const table=tx.objectStore(store);
    if(typeof value==='string')table.delete(value);
    else table.put(storedItem(store,value));
   }
  }catch{tx.abort()}
  return pendingSave(done);
 }catch{storageProblem('无法写入浏览器存储，本次修改仅在当前页可见。');return Promise.resolve(false)}
}
function persistRecord(e){
  if(projectOf(e)!==temporary)commit([['records',e]]);
}
async function startStudio(){
  document.querySelector('main').inert=true;
  try{
    const data=sessionMode?await (await sessionFetch('workspace')).json():await new Promise((resolve,reject)=>{
      const request=indexedDB.open('SUSU5.promptStudio.susu5.web',3);
      request.onupgradeneeded=()=>{
        for(const key of [...Object.keys(stores),'catalog'])if(!request.result.objectStoreNames.contains(key))request.result.createObjectStore(key,{keyPath:'id'});
      };
      request.onerror=request.onblocked=reject;
      request.onsuccess=()=>{
        db=request.result;
        db.onversionchange=()=>{db.close();db=null;storageProblem('存储已更新，请刷新后继续。')};
        const names=[...Object.keys(stores),'catalog'];
        const tx=db.transaction(names,'readonly');
        const items=names.map(k=>[k,tx.objectStore(k).getAll()]);
        tx.oncomplete=()=>resolve(items.map(([k,r])=>[k,r.result]));
        tx.onabort=reject;
      };
    });
    if(sessionMode)db=true;
    let saved;
    for(const [k,items] of data){
      if(k==='catalog'){saved=items.find(x=>x.id==='library');continue}
      if(Object.hasOwn(stores,k))for(const item of items.sort((a,b)=>b.created-a.created))stores[k].push(item);
    }
    applyCatalog(includeTopics(saved?checkCatalog(saved):initialCatalog(),phrases));
  }catch(e){db=null;storageProblem(sessionMode?(e.studioOffline?e.message:'暂时无法读取本机历史，请检查工作台连接。'):'浏览器未允许本机存储。刷新或关闭后，本次内容会清空。')}
  document.querySelector('main').inert=false;
  refreshProjects();initHistory();if(sessionMode)buddyReset();renderPage();
  if(sessionMode&&db)startSyncMonitor();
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
   badge.title='前往「同步管理」查看待确认项。历史记录中的自动归档版本可在原始需求里查看来源。';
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
  const privacy=temp?'当前记录仅在本页保留。':'保存的记录留在此浏览器中。';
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
function readBackup(data){
  const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
  const strings=(o,keys)=>keys.every(k=>typeof o[k]==='string');
  const verify=value=>{if(!value)throw Error('invalid')};
  verify(data?.format==='susu5-studio-1');
  const fresh={};
  if(data.matters===undefined)data.matters=[];
  for(const [store,list] of Object.entries(stores)){
    verify(Array.isArray(data[store]));
    const ids=new Set(list.map(e=>e.id));
    fresh[store]=data[store].filter(e=>{
      verify(e&&validId(e.id)&&Number.isFinite(e.created));
      if(ids.has(e.id))return false;
      ids.add(e.id);return true;
    });
  }
  const mapped=new Map([[localProject,localProject],...projects.map(p=>[p.id,p.id])]);
  fresh.projects=fresh.projects.filter(p=>{
    verify(typeof p.name==='string'&&p.name.trim()&&p.name.length<=50);
    const same=projects.find(i=>searchKey(i.name)===searchKey(p.name));
    mapped.set(p.id,same?.id||p.id);return !same;
  });
  for(const m of fresh.matters){
    verify(typeof m.name==='string'&&m.name.trim()&&m.name.length<=60);
    verify(Number.isSafeInteger(m.high)&&m.high>=0&&m.high<100000000);
    verify(!m.preferred||validId(m.preferred));
    verify(!m.legacySeries||validId(m.legacySeries));
    m.project=mapped.get(m.project)||localProject;
    m.name=uniqueName(m.project,m.name,fresh.matters.slice(0,fresh.matters.indexOf(m)));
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
$('backups').onclick=()=>{
  const body=panel('备份与恢复');
  body.append(make('p','备份为本机 JSON 文件，包含项目、事项、常用版本标记、分类与标签、提示词库内容、历史版本、资料文字及链接。原始文件和「仅本次会话」的记录不在备份中。备份未加密，请妥善保管。'));
  const bar=make('div',null,'dialogBar'),pick=make('input');
  pick.type='file';pick.accept='.json';pick.hidden=true;pick.id='restoreBackup';
  const error=make('div','','error');body.append(error,pick,bar);
  bar.append(btn('导入备份',()=>pick.click(),'outlined'),btn('导出备份',()=>{
    const day=new Date().toISOString().slice(0,10);
    downloadFile(JSON.stringify(backupData()),'SUSU5_提示词备份_'+day+'.json','application/json');
    closePanel();
  },'outlined blue'));
  pick.onchange=async()=>{
    if(!pick.files.length)return;
    try{
      const data=JSON.parse(await pick.files[0].text()),fresh=readBackup(data);
      const next=restoreCatalog(data.catalog,fresh.phrases);
      const changes=Object.entries(fresh).flatMap(([k,items])=>items.map(e=>[k,e]));
      if(next)changes.push(['catalog',next]);
      if(!changes.length){error.textContent='没有新记录，已有内容已跳过。';return}
      confirmChange('将新增 '+fresh.projects.length+' 个项目、'+fresh.phrases.length+' 条收藏和 '+fresh.records.length+' 条历史。'+(next?'同时导入分类与标签。':'')+'已有记录会保留。',async()=>{
        const saved=await commit(changes);if(next)applyCatalog(next);
        for(const [k,list] of Object.entries(fresh)){
          for(const item of list)stores[k].push(item);
          stores[k].sort((a,b)=>b.created-a.created);
        }
        refreshProjects();toast(saved?'备份已导入':'备份已导入当前页面，尚未写入本机。');
      });
    }catch{error.textContent='无法读取，请选择本工具导出的有效 JSON 备份。'}
    finally{pick.value=''}
  };
};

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
document.addEventListener('click',e=>{if(!e.target.closest('#hmMore'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hmMenu').hidden){setMenu(false);$('hmMore').focus()}});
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
 picker.onchange=()=>{desc.textContent=picker.value===temporary?'仅在本页保留。要长期保存，请选择未分类或具体项目。':project===temporary&&size?'确认后，全部 '+size+' 个版本及资料文字会保存到本机。':help};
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
const libAll=()=>[...phrases];
const libUnique=list=>[...new Set(list)].sort((a,b)=>a.localeCompare(b,'zh-CN'));
let libTab='all',libCat='',libAI=null,libPage=0,libSelect=null;
const libPageSize=24;
function libScope(ignoreCategory=false){
 const project=$('libFilter').value,kind=$('libType').value,tag=$('libTag').value;
 return libAll().filter(t=>
  (libTab==='all'||libTab==='built'&&t.builtin||libTab==='own'&&!t.builtin||libTab==='pin'&&t.pinned)&&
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
 const cats=catalogNames(),tags=catalogTags();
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
 const group=libCat?groupFor(libCat==='未分类'?'':libCat):null;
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
   const pin=btn(t.pinned?'已置顶':'置顶',()=>{t.pinned=!t.pinned;commit([['phrases',t]]);renderLibrary()},'pin');
   pin.setAttribute('aria-pressed',String(!!t.pinned));header.append(pin);
 }
 const text=make('p'),raw=t.text||t.url||'';
 const snippet=libSnippet(raw,terms);
 putMarks(text,snippet,terms);text.onclick=()=>inspectPhrase(t);text.title='查看全文';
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
 box.append(meta);
 const actions=make('div',null,'phraseFoot');
 if(!t.builtin){
   actions.append(btn('编辑',()=>editPhrase(t)),btn('删除',()=>confirmChange('删除收藏「'+t.title+'」？',()=>{
     phrases.splice(phrases.indexOf(t),1);commit([['phrases',t.id]]);changeLibrary();toast('已删除收藏');
   })));
 }
 if(t.url){
   const a=make('a','打开链接');a.href=parseSourceUrl(t.url,true)?.url||'#';a.target='_blank';a.rel='noopener noreferrer';actions.append(a);
 }
 actions.append(btn('用作资料',()=>useLibraryItem(t)));
 const copy=btn('',async()=>{
    if(await copyText(t.url||t.text)){
      copy.querySelector('span').textContent='已复制';
      setTimeout(()=>copy.querySelector('span').textContent=t.url?'复制链接':'复制',1600);
    }
 },'copyPhrase');
 copy.innerHTML=icon('Copy')+'<span>'+(t.url?'复制链接':'复制')+'</span>';
 copy.setAttribute('aria-label','复制 '+t.title);actions.append(copy);
 box.append(actions);return box;
}
function renderLibrary(){
 libNav();
 const query=val('libSearch'),terms=libTerms(query),scope=libScope(),order=$('libOrder').value;
 if(libAI&&(libAI.query!==query||libAI.scope.length!==scope.length||scope.some((t,i)=>libAI.scope[i]!==t)))libAI=null;
 const rows=scope.filter(t=>!libSelect||!t.builtin).map(t=>{
   const hit=libAI?.matches.get(t);
   return {t,hit,rank:libAI?hit?.score||0:keywordRank(t,terms)};
 }).filter(o=>o.rank>0);
 rows.sort((a,b)=>{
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
 $('libGrid').replaceChildren(...displayed.map(r=>phraseCard(r.t,terms,r.hit)));
 const filtered=!!(libCat||libTab!=='all'||$('libTag').value||$('libFilter').value||$('libType').value);
 $('libCount').textContent=libSelect?'可整理 '+n+' 条个人收藏':(libAI?'语义匹配 ':query?'关键词匹配 ':'共 ')+n+' 条'+(query?' / '+scope.length+' 条':'');
 $('clearLib').hidden=!filtered&&!query;
 $('libOrder').options[0].text=query?'相关性优先':'置顶优先';
 $('libPager').hidden=pages<2;$('libPager').querySelector('span').textContent=(libPage+1)+' / '+pages;
 $('libPrev').disabled=libPage===0;$('libNext').disabled=libPage+1>=pages;
 $('semanticNote').hidden=!libAI;
 $('semanticNote').querySelector('span').textContent=libAI?libAI.model+' · 按含义检索了 '+scope.length+' 条':'';
 $('noPhrases').hidden=n>0;
 $('noPhrases').querySelector('p').textContent=!scope.length?'当前分类或筛选范围内没有内容，试试查看全部。':libAI?'AI 没有找到语义相关的收藏，试试换一种说法。':'可用空格分开关键词，或试试 AI 语义搜索。';
 $('bulkLib').hidden=!rows.some(r=>!r.t.builtin)||!!libSelect;
 $('bulkBar').hidden=!libSelect;
 if(libSelect){
   const current=displayed.map(r=>r.t);
   const all=current.every(t=>libSelect.has(t));
   $('selectLib').textContent=all?'取消本页全选':'全选本页';
   $('selectLib').onclick=()=>{for(const t of current)if(all)libSelect.delete(t);else libSelect.add(t);renderLibrary()};
   bulkStatus();
 }
}
for(const b of $('libraryTabs').children)b.onclick=()=>{
 if(b.dataset.tab==='built'){toast(protectedMessage);return}
 libTab=b.dataset.tab;
 if(libTab==='built'){for(const id of ['libFilter','libTag','libType'])$(id).value='';libCat=''}
 if(libTab==='all')for(const id of ['libFilter','libTag','libType'])$(id).value='';
 if(libTab==='all')libCat='';
 changeLibrary();
};
$('libCatMobile').onchange=e=>chooseLibCategory(e.target.value);
$('libSearch').oninput=()=>changeLibrary();
for(const id of ['libType','libTag','libFilter'])$(id).onchange=e=>{
 if(libTab==='built'&&e.target.value)libTab='all';changeLibrary();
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
 return {id:'library',groups:d.groups.map(({name,tags})=>({name,tags})),samples:d.samples.map(({category,tags})=>({category,tags}))};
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
async function saveLibraryChanges(items,next=includeTopics(catalog,items)){
 if(!db)throw Error('storage');
 const rows=items.map(t=>['phrases',t]);
 if(JSON.stringify(next)!==JSON.stringify(catalog))rows.push(['catalog',next]);
 if(!rows.length)return;
 if(sessionMode){
   const pending=saves.then(()=>sessionFetch('workspace',JSON.stringify(rows)));
   saves=pending.catch(()=>{});await pending;
 }else await new Promise((resolve,reject)=>{
   const tx=db.transaction([...new Set(rows.map(([k])=>k))],'readwrite');
   tx.oncomplete=resolve;tx.onabort=tx.onerror=reject;
   for(const [k,t] of rows)tx.objectStore(k).put(t);
 });
 applyCatalog(next);
}
function catalogCount(name){
 return libAll().filter(t=>sameLabel(t.category||'',name)).length;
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
 fileInfo.append(pick,upload,make('small','支持 PDF、Word、Excel、TXT 等，仅保存提取的文字。'));body.append(fileInfo);
 const fields=make('div',null,'libPair'),left=make('div'),right=make('div');
 fields.append(left,right);body.append(fields);
 const cat=categoryInput(left,src.category||(libCat==='未分类'?'':libCat));
 const project=libProjectInput(right,src.project||$('libFilter').value);
 const tags=tagInput(body,src.tags||($('libTag').value?[$('libTag').value]:[]));
 const pin=make('input');pin.type='checkbox';pin.id='libPin';pin.checked=!!src.pinned;
 const pinLine=make('label',null,'libPinLine');pinLine.append(pin,make('span','置顶这条收藏'));
 const error=make('p','','error');error.setAttribute('role','alert');body.append(pinLine,error);
 const typeText={prompt:['提示词正文 *','填写常用指令，复制时保留原文和换行。','保存提示词'],note:['资料正文 *','粘贴话术、规则或素材，也可从文档提取。','保存资料'],link:['说明或摘录（选填）','记录这个链接的用途和重点，方便以后搜索。','保存链接']};
 const applyKind=k=>{
   if(kind!==k)recommendation?.reset();kind=k;error.textContent='';
   for(const b of typeButtons)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
   url.hidden=url.previousElementSibling.hidden=kind!=='link';
   fileInfo.hidden=kind==='link';text.previousElementSibling.textContent=typeText[k][0];text.placeholder=typeText[k][1];recommendation?.refresh();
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
   const item={id:edit?original.id:uid(),title:title.value.trim()||[...(parsed?.host||text.value.trim().split('\n')[0])].slice(0,32).join(''),
     text:text.value,url:parsed?.url||'',kind,category:canonCategory(cat.value),tags:labels,project:project.value,pinned:pin.checked,created:Date.now()};
   busy=true;recommendation.setBusy(true);
   try{await saveLibraryChanges([item])}catch{busy=false;recommendation.setBusy(false);error.textContent='未能保存，请检查本机存储或客户端连接。正文仍在此处，可复制备份。';return}
   if(edit)Object.assign(original,item);else phrases.unshift(item);
   if(body.isConnected)closePanel();
   if(!$('libraryPage').hidden){
     resetLibrary();libTab='own';renderLibrary();
     const saved=edit?original:item;
     const ranked=libScope().sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.created-a.created);
     libPage=Math.floor(ranked.indexOf(saved)/libPageSize);renderLibrary();
     const el=$('libGrid').children[ranked.indexOf(saved)%libPageSize];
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
 const body=panel(t.title);
 body.append(make('p',[libraryTypes[libKind(t)],libCategory(t),...libTags(t).map(x=>'#'+x),libProject(t)].filter(Boolean).join(' · '),'infoLine'));
 const full=make('div',null,'libFull');putMarks(full,libText(t),libTerms(val('libSearch')));body.append(full);
 const bar=make('div',null,'dialogBar');bar.append(btn(t.builtin?'收藏':'编辑',()=>editPhrase(t),'outlined'),btn('用作资料',()=>{closePanel();useLibraryItem(t)},'outlined'),btn('复制全部',()=>copyText(libText(t)),'outlined blue'));body.append(bar);
}
function useLibraryItem(t){
 const append=()=>{
   const ref=$('reference');
   ref.value=[ref.value.trimEnd(),'【'+t.title+'】\n'+libText(t)].filter(Boolean).join('\n\n');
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
    make('p','为这个客户端选择一次。以后可在「同步管理」更改。'));
  const issue=make('p','','error');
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
        location.reload();
      }catch{d.inert=false;issue.textContent='未能记住选择。请刷新页面，检查是否已在其他窗口更改设置。'}
    };
    d.append(option);
  }
  d.append(make('p','保存提示词、需求卡、回答和资料文字，不保存附件原件，也不导入旧聊天。'),issue);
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
 const root=panel('模型设置');
 root.classList.add('webSetup');
 const top=make('div',null,'webIntro');
 top.append(make('strong','未连接 AI 模型'),make('p','当前网页可以编辑需求、选模板、整理提示词库和查看浏览器历史。生成、优化和跨客户端同步需要在本机工作台使用。'));
 root.append(top);
 const tabs=make('div',null,'webTabs');
 const area=make('section',null,'webSteps');
 const installTab=btn('连接客户端',()=>switchTab(false)),apiTab=btn('配置 API',()=>switchTab(true));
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
  const field=make('label','使用的客户端','webClient'),select=make('select');
  select.id='agentSelect';
  for(const [id,[name]] of Object.entries(studioAgents))select.add(new Option(name,id));
  select.value=selectedClient;field.append(select);
  const details=make('div',null,'webInstall');
  area.append(field,details);
  const update=()=>{
   selectedClient=select.value;
   const [name,where]=studioAgents[selectedClient];
   details.replaceChildren();
   const go=make('div',null,'webBar');
   const launch='请使用 susu5-ai-prompt-generator 打开完整的 SUSU5 提示词工作台，自动识别当前客户端并连接我自己的可用模型。按技能说明持续处理网页请求，断开连接后停止，保留原有设置和历史记录。';
   go.append(btn('复制启动指令',()=>copyText(launch,'已复制，请在客户端本机对话中发送'),'go'));
   details.append(make('h3','已安装技能？在 '+name+' 中启动'),make('p','将下方指令发到'+where+'。客户端会在本机打开已连接的工作台。'),go);
   details.append(make('p','安装包暂未开放下载。此指令仅适用于已安装技能的客户端。','webAccess'));
   details.append(make('p','网页与本机工作台分开保存。草稿、附件和浏览器历史不会自动转移，切换前请复制或导出需要的内容。','webFoot'))
  };
  select.onchange=update;update()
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
const aiNav={generator:'home',optimize:'optimizeNav',library:'library',sync:'syncNav'};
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
 for(const [key,id] of Object.entries(aiNav)){
   const el=$(id);
   const flag=aiUpdates.get(key)?.flag||(aiActive(key)&&$(key+'Page').hidden?'busy':'');
   if(flag)el.dataset.update=flag;else delete el.dataset.update;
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
 body.append(make('p','原有输入已保留。请通过模型设置打开本机工作台，按需复制你的内容。'));
  const input=$('optimizePage').hidden?$('idea'):$('opInput');
  if(input?.value.trim()&&(!$('generatorPage').hidden||!$('optimizePage').hidden))bar.append(btn('复制原话',()=>copyText(input.value.trim(),'已复制原话'),'outlined'));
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
function refreshSettings(){$('quickSettings').querySelector('span').textContent=settingsText()}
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
 const i=examples.findIndex(x=>x[0]===e.target.value);
 $('quickTemplate').value=templateKey;
 if(i>=0)loadExample(i);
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
document.addEventListener('keydown',e=>{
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
   make('code',command),make('p','也可以双击「SUSU5_同步管理.cmd」或安装包中的「02_打开同步管理.cmd」。'),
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
  panel.append(make('p','网页记录保存在当前浏览器，与本机历史库各自独立。跨客户端同步需要在已接入同步服务的本机工作台中操作。'),btn('模型设置',showModelSettings,'outlined blue'),btn('查看浏览器历史',()=>location.hash='/history','outlined'));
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
function opRecords(project,matter){
 if(!project)return [];
 // Use both project links so an orphan or a moved record cannot cross a project boundary.
 const topics=new Map(projectMatters(project).filter(m=>!matter||m.id===matter).map(m=>[m.id,m]));
 const best=new Map();
 for(const e of historyList){
   const m=topics.get(e.matter);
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
 return {raw:val('opInput'),project:opProject.value?opClean(projectName(opProject.value)):'',history:opRank(val('opInput'))};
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
  const route=page+'/'+sampleIndex;
  if(route===renderedRoute)return;
  const first=renderedRoute===null;
  renderedRoute=route;
  if($('panel').open)closePanel();
  if($('result')?.classList.contains('full'))expand(false);
  clearTimeout(notifyTimer);$('toast').hidden=true;
  for(const [key,id] of Object.entries({generator:'home',optimize:'optimizeNav',templates:'templates',library:'library',history:'history',sync:'syncNav'})){
    const active=page===key;
    $(key+'Page').hidden=!active;
    $(id).classList.toggle('active',active);
    if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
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
  else if(page==='library')renderLibrary();
  else if(page==='sync')renderSync();
  else{syncProjectLead()}
  window.scrollTo({top:0,behavior:'instant'});
  if(!first)(page==='generator'?$('generatorPage').querySelector('.stage:not([hidden]) h1'):$('pageHeading'))?.focus({preventScroll:true});
}
function openGenerator(){
  if(!$('generatorPage').hidden)return;
  location.hash='/generator';
  renderPage();
}
window.history.scrollRestoration='manual';
window.addEventListener('hashchange',renderPage);
if(!document.documentElement.dataset.susu5Link){initSources();showStage(0);handoffLabel();if(historySetup)buddyStart();else startStudio();}

