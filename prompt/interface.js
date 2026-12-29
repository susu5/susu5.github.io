
/* V2 interactions for the signed client. Native controls retain ownership of all requests. */
(()=>{
'use strict';
if(document.documentElement.dataset.susu5Link)return;
const el=id=>document.getElementById(id), q=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
const html=(markup)=>{const t=document.createElement('template');t.innerHTML=markup.trim();return t.content.firstElementChild};
function add(where,markup,how='beforeend'){const a=html(markup);where.insertAdjacentElement(how,a);return a}
const codes={
 arrow:'M5 12h14m-5-5 5 5-5 5',diag:'M6 18 18 6M7 6h11v11',down:'m6 9 6 6 6-6', x:'m6 6 12 12M18 6 6 18',
 book:'M5 20V4q0-1 1-1h12v18H6a2 2 0 0 1 0-4h12M9 3v8l3-2 3 2V3',tick:'m4 13 5 5L20 6',
 swap:'M20 5v5h-5m5 0a8 8 0 0 0-14-3M4 19v-5h5m-5 0a8 8 0 0 0 14 3',
 save:'M6 3h12v18l-6-4-6 4Z',copy:'M8 9h12v12H8z M4 15V4h11',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 leaf:'M20 3C15 6 9 3 5 9q-4 8 5 10 10 1 10-16ZM3 21l12-12',
 pen:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4M4 16l4 4',link:'M10 7l2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2m1 8 8-8',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4m-8 7h2m4 0h2m-8 3h2',
 note:'M5 3h14v18H5zm3 5h8m-8 4h8m-8 4h4',plot:'M4 4v16h17M8 16v-3m5 3V9m5 7V5',
 chat:'M5 17l-2 4V7q0-3 3-3h12q3 0 3 3v7q0 3-3 3zM7 9h10m-10 4h6',
 pic:'M3 4h18v16H3zM4 17l7-7 5 6 2-2 3 4M16 8h.1',plus:'M12 4v16m-8-8h16'
};
const svg=k=>'<svg class="vic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+codes[k]+'"/></svg>';
const boat='<svg class="vBoat" viewBox="0 0 140 65" aria-hidden="true"><g class="vHull"><path d="M25 26 70 39 115 26 96 49H44Z" fill="#cfac78"/><path d="M25 26 84 44 96 49H44Z" fill="#f5ead0"/><path d="M51 33 70 9 90 33 70 40Z" fill="#ffefd1"/><path d="M70 9v31l20-7Z" fill="#d6bd95"/><path d="M43 49 115 26 96 49Z" fill="#e7d5ad"/><path d="M88 39h4v4h-4z" fill="#aa5341"/></g><g class="vRings" fill="none" stroke="currentColor" stroke-width=".85"><path d="M9 51q35 3 60 0t62 0m-98 6q20 2 41 0t29 0m-43 5h17"/></g></svg>';
const btnv=(name,fn,kind='',symbol='')=>{const b=document.createElement('button');b.type='button';b.className='vbtn '+kind;if(symbol)b.innerHTML=svg(symbol);b.append(name);b.onclick=fn;return b};
const content=(tag,t,cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=t;return n};
const meta=(t)=>content('span',t,'vMono');
const current=()=>location.hash.split('/')[1]||'generator';
const txt=el('idea'),intro=q('.intro'),hero=q('#start .hero'),opt=el('opInput'),out=el('opOutput'),result=el('opResult'),project=el('project');
const showRoute=r=>{location.hash='/'+r};
const brand=q('.top .brand');
brand.title='Susu5 · 个人创作档案\\n把好奇心，做成作品。'.replace('\\n','\n');
const brandLink=add(brand,'<a class="vHome" target="_blank" rel="noopener noreferrer" aria-label="打开 Susu5 个人网站" href="https://susu5.cn/"></a>','beforebegin');brandLink.append(brand);
for(const [id,label] of Object.entries({home:'生成或优化提示词',templates:'从熟悉的工作场景开始',library:'收藏值得反复使用的提示词',history:'找回每一次思考与修改',syncNav:'汇集、整理不同来源的提示词'}))el(id).title=label;
el('help').title='使用说明';el('attach').title='添加文档、音视频、网站地址或聊天记录链接';el('quickDraft').title='先按现有内容整理一版，再继续修改';el('generate').title='分析想法，确认本次需求';
const win=add(document.body,'<dialog class="vWin" aria-labelledby="vDialogTitle"><header><h2 id="vDialogTitle"></h2><button class="vClose" aria-label="关闭面板">'+svg('x')+'</button></header><section class="vBody"></section></dialog>');
const closeV=()=>win.close();
q('.vClose',win).onclick=closeV;win.onclick=e=>{if(e.target===win){let r=win.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeV()}};
const openV=(name,kind='')=>{win.className='vWin '+kind;el('vDialogTitle').textContent=name;const root=q('.vBody',win);root.replaceChildren();if(!win.open)win.showModal();win.scrollTop=0;return root};
const strip=(box,...buttons)=>{const bar=add(box,'<div class="vStrip"></div>');bar.append(...buttons);return bar};
const sub=q('p',hero);sub.replaceChildren('随意写下你的想法，',content('span','剩下的我们一起理清。'));
const heroLabel=add(q('div:first-child',hero),'<div class="vKicker"><i></i>SUSU5 &nbsp; / &nbsp; PROMPT STUDIO <b></b> 006</div>','afterbegin');
const markArt=add(hero,'<button type="button" class="vExpand" aria-label="欣赏纸上行舟完整封面"><span>纸上行舟　·　006</span>'+svg('expand')+'</button>');
markArt.onclick=()=>{
 const body=openV('纸上行舟　·　006','vFull');
 const photo=new Image();photo.alt='暮色湖面上的纸船和飞向远山的折纸鸟';
 const val=getComputedStyle(hero,'::before').backgroundImage;photo.src=val.slice(5,-2);
 body.append(photo,content('p','落笔成舟，想法有了去处。'));
};
add(hero,'<div class="vWaves" aria-hidden="true"><i></i><i></i><i></i></div>');
const status=add(el('connection'),'<button id="vEnv" type="button" aria-haspopup="dialog"><i></i><span role="status"></span>'+svg('down')+'</button>','afterend');
function readStatus(){
 const model=modelRoute(),label=el('connection').textContent.trim()||model.name;
 q('span',status).textContent=label;
 status.dataset.ready=['session','api'].includes(model.via)?'yes':'no';
 status.title=label+' · 查看工作环境';
 status.setAttribute('aria-label',status.title);
}
function showMenu(){
 const root=openV('当前工作环境','vEnvPane');
 const hour=new Date().getHours();
 root.append(content('h3',hour<5||hour>=22?'夜深了，先把灵感记下来。':hour<12?'早上好，今天想做点什么？':hour<18?'下午好，有什么想法值得花点时间理清？':'傍晚好，今天还有什么想做的事？'));
 const m=modelRoute(),list=add(root,'<dl></dl>');
 const target=!db||project.value===temporary?'仅本次会话':projectName(project.value);
 for(const [a,b] of [['连接状态',el('connection').textContent.trim()],['模型来源',m.name],['生成记录',target],['工作台版本','网页版  /  界面 V2']])list.append(content('dt',a),content('dd',b));
 root.append(content('p',el('privacyLine').textContent.trim()||'提交前请核对接收方和选中的参考资料。','vDim'));
 strip(root,btnv('使用说明',()=>{closeV();el('help').click()},'vOutline'),btnv('模型设置',()=>{closeV();el('modelSettings').click()},'vPrime'));
}
status.onclick=showMenu;
new MutationObserver(readStatus).observe(el('connection'),{childList:true,subtree:true,characterData:true});
const pageData={
 optimize:['PROMPT OPTIMIZATION','保留你的原意，把想法表达得更清楚。'],
 templates:['SCENE TEMPLATES','从一个熟悉的场景，开始新的创作。'],
 library:['PROMPT LIBRARY','把值得反复使用的内容，留在这里。'],
 history:['VERSION HISTORY','每一次修改，都有迹可循。'],
 sync:['SYNC CENTER','让分散在各处的创作，重新归集。']
};
Object.entries(pageData).forEach(([r,data])=>titles[r][1]=data[1]);
const vCaption=add(el('pageHeading'),'<small class="vCaption"></small>');
const art=add(intro,'<div id="vInk" aria-hidden="true"></div>');
const lineArt=(mode)=>{
 const motifs={
 optimize:'<path class="paper" d="M144 57l16-24 32 6-17 28zM159 39l20 4m-23 1 17 4m-20 1 22 4m-25 1 15 3M177 44l21-25 4 3-21 24-7 4z"/>',
 templates:'<path class="paper" d="m128 54 37 15 48-14-33-13zM132 48l32 14 44-13-31-12ZM140 39l25 15 35-12-24-12ZM148 38l14 8 26-8-11-5Z"/>',
 library:'<path class="paper" d="M126 39q22-7 43 7 17-15 40-10l6 23q-25-7-44 9-18-12-46-5zM169 46l2 22m11-29 2 16 5-5 6 3-3-18M133 46q15-3 28 5m-26 0q13-1 23 4"/>',
 history:'<g transform="translate(170 46) rotate(-13)"><ellipse class="paper" rx="37" ry="22"/><ellipse rx="31" ry="19"/><ellipse rx="24" ry="15"/><ellipse rx="17" ry="11"/><ellipse rx="10" ry="6"/><path d="M2-1l24-14-9 10 17-4"/></g>',
 sync:'<path class="paper" d="M96 36q27 15 60 13t39-13l7 2q-7 12-31 15c-23 4-56 11-19 23l-24-1q-28-11 16-22-38-5-48-17ZM148 39q9 6 14 7 17-14 23-14-14 9-18 16-15-1-19-9Z"/>'
 };
 let hills='';
 for(let i=0;i<12;i++)hills+='<path d="M0 '+(61+i*.94)+' Q34 '+(54+i*.45)+' 48 '+(39+i*.95)+'L59 '+(43+i*.76)+' 80 '+(23+i*1.55)+' Q126 '+(68+i*.21)+' 155 '+(50+i)+'T231 '+(29+i*1.5)+'L265 '+(55+i*.82)+' 294 '+(39+i*1.2)+' 320 '+(54+i*.92)+'"/>';
 return '<svg viewBox="0 0 320 86" fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="112" cy="30" r="15" stroke="none" fill="var(--s-amber)" opacity=".54"/><g opacity=".27" stroke-width=".85">'+hills+'</g><path opacity=".55" d="M25 72h95m-40 4h104m-30-5h135m-98 5h40M70 14l7 3 5-6m143 7 6 3 8-7m-22-6 5 2 4-4"/>'+motifs[mode]+'</svg>';
};
function adaptPage(){
 const r=current(),p=pageData[r];if(p){
  vCaption.textContent=p[0];art.innerHTML=lineArt(r);intro.dataset.view=r;
  if(!location.hash.split('/')[2]&&el('pageLead').textContent!==p[1]) el('pageLead').textContent=p[1];
 }
}
const footer=q('main>footer')||q('footer');footer.classList.add('vBottom');
footer.innerHTML='<div><a class="vSignature" href="/">Susu<span>.</span></a><span>把好奇心，做成作品。</span></div><div><button id="vHelp">使用说明</button><button id="vNotes">更新记录</button><a href="/projects/">更多作品 '+svg('diag')+'</a><span class="vMono">V2 · WEB</span></div>';
el('vHelp').onclick=()=>el('help').click();
el('vNotes').onclick=()=>{
 const b=openV('更新记录');
 b.append(meta('PROJECT 006  /  V2'),content('h3','从一句原话开始'),content('p','在首页换一组灵感，或从当前项目中选取历史摘录。点击右上角的连接状态，查看本次请求会交给谁。'),content('h3','在原稿上继续修改'),content('p','优化完成后，可以补充信息、再次优化、保存版本。未经选择的其他项目不会作为参考。'));
};
const rawCal='我想做个2027年的台历 要结合年目标计划、剩余日子、每日TODO。是html版本的，能让AI自动填入的。先要一个设计稿';
const cards=[
 ['产品设计','做一份年度台历','我想把年度目标、剩余时间和每天的待办放在一起，先看看设计效果。','界面设计','需求整理','cal',rawCal],
 ['日常办公','整理一次会议','讨论了很多事情，帮我理清已经确定的结论、负责人和下一步行动。','会议纪要','任务提取','note'],
 ['经营分析','看懂销售数据','两个渠道的试听和付费数据差很多，我想知道问题可能出在哪里。','数据分析','经营决策','plot'],
 ['销售服务','写一条跟进消息','家长说孩子很喜欢试听课，但平时太忙了。怎么接着聊才不会像在催报名？','微信沟通','客户跟进','chat'],
 ['内容创作','介绍我的 AI 工具','想写一篇文章，介绍我为什么做这个工具，以及它能帮谁解决什么问题。','项目介绍','个人写作','pen'],
 ['AI 绘画','画一只纸船','我想画一幅安静的山水画，湖面有一只纸船，远处是夕阳和飞鸟。','画面设计','山水插画','pic'],
 ['个人成长','安排一周阅读','我每天有二十分钟阅读时间，想读完一本书，也想留下有用的笔记。','个人计划','读书笔记','book'],
 ['销售月报','整理一份月报','请沿用本项目月报的格式，整理本月的销售汇报。','工作汇报','项目引用','plot'],
 ['学习交流','准备一场分享','我要给第一次接触 AI 的同事做一场十分钟分享，想用具体例子讲清楚。','演讲提纲','团队培训','note']
];
const hint=add(txt,'<div class="vPlaceholder" aria-hidden="true"><strong>写下你的想法……</strong><span></span></div>','afterend');
const countBox=add(el('attach'),'<span id="vCount"></span>','afterend');
let combo=0;
const ideas=q('#start .exampleTop');
ideas.innerHTML='<h2>从这里开始</h2><small class="vMono">IDEAS</small><span>选一个接近你需求的例子，改成自己的想法。</span><button id="vShuffle">'+svg('swap')+'换一组</button>';
function setText(field,value){
 field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
}
function fillCard(c){
 const change=()=>{hint.hidden=true;setText(txt,c[6]||c[2]);txt.scrollIntoView({block:'nearest',behavior:'auto'});toast('已带入示例，可以继续修改')};
 if(txt.value.trim()&&txt.value!==(c[6]||c[2]))confirmChange('用这个示例替换原话？已添加的资料会保留。',change);else change()
}
function drawCards(){
 const slot=el('examples');slot.replaceChildren();
 cards.slice(combo*3,combo*3+3).forEach((c,i)=>{
  const b=add(slot,'<button type="button" class="starter s'+i+'"><div class="vCardMeta"><i>'+svg(c[5])+'</i><span class="vNum">'+String(combo*3+i+1).padStart(2,'0')+'</span><span>'+c[0]+'</span>'+svg('diag')+'</div><strong>'+c[1]+'</strong><p>'+c[2]+'</p><div class="vTags"><small>'+c[3]+'</small><small>'+c[4]+'</small></div></button>');b.onclick=()=>fillCard(c)
 });
}
el('vShuffle').onclick=()=>{combo=(combo+1)%3;drawCards()};
function recount(){
 const n=Array.from(txt.value).length,k=uploads.length;
 countBox.textContent=n||k?(n?'已输入 '+n+' 字':'')+(k?(n?'　·　':'')+k+' 份资料':''):'';
 hint.hidden=!!txt.value;
}
q('span',hint).textContent='比如，'+cards[[0,3,4,5,7][Math.floor(Math.random()*5)]][2].replace(/^我想/,'想');
txt.placeholder='写下你的想法……';txt.addEventListener('input',recount);
new MutationObserver(recount).observe(el('fileList'),{childList:true,subtree:true});
const more=[['销售服务','客户跟进','微信沟通','chat'],['日常办公','会议纪要','任务提取','note'],['经营分析','数据分析','经营决策','plot']];
cases.forEach(({name,summary,raw},i)=>{
 const [group,tag,use,icon]=more[i]||['常用场景','需求整理','日常办公','note'];
 cards.push([group,name,summary,tag,use,icon,raw])
});
el('vShuffle').onclick=()=>{combo=(combo+1)%Math.ceil(cards.length/3);drawCards()};
drawCards();recount();readStatus();
const gRow=add(el('belowPad'),'<div id="vGenSources" class="vRef" hidden></div>','afterend');
const gSrc=add(el('newProject'),'<button class="vChoose" id="vGenChoose" title="从当前项目选择历史摘录">'+svg('link')+'引用历史</button>','afterend');
const oSrc=add(q('.opScope'),'<button class="vChoose" id="vOptChoose">'+svg('plus')+'选择参考</button>');
const oRow=add(q('.opScope'),'<div class="vRef" id="vOptSources" hidden></div>','afterend');
const refSet=(k)=>k==='gen'?project.value:el('opProject').value;
const available=(k)=>opRecords(refSet(k),k==='opt'?el('opMatter').value:'');
const sourceKey=k=>JSON.stringify([refSet(k),k==='opt'?el('opMatter').value:'']);
const picks={gen:null,opt:null};
function visibleRows(k,source){
 const pick=picks[k];
 if(!pick)return null;
 if(pick.scope!==sourceKey(k)){picks[k]=null;return null}
 return source.filter(r=>pick.ids.includes(r.refID));
}
const genRefs=()=>picks.gen?visibleRows('gen',available('gen'))||[]:[];
function repaint(k){
 const row=k==='gen'?gRow:oRow,button=k==='gen'?gSrc:oSrc;
 const list=picks[k]?visibleRows(k,available(k)):null;
 if(k==='gen'&&list&&!list.length){picks.gen=null;row.replaceChildren();row.hidden=true;button.innerHTML=svg('link')+'引用历史';return}
 button.innerHTML=svg('link')+(list?.length?'管理引用 · '+list.length:k==='gen'?'引用历史':'选择参考');
 row.replaceChildren();row.hidden=!list;
 if(!list)return;
 for(const r of list){
  const chip=btnv(opLabel(r)+' ×',()=>applyRefs(k,list.filter(x=>x.refID!==r.refID)),'vChip');
  chip.title='移除这条引用';row.append(chip);
 }
 if(k==='opt')row.append(btnv('恢复自动匹配',()=>applyRefs('opt',null),'','swap'));
 if(k==='gen'&&list.length)row.append(btnv('查看资料',()=>materialList(dataFromForm()),'','book'));
}
function applyRefs(k,list){
 picks[k]=list&&(k==='opt'||list.length)?{scope:sourceKey(k),ids:list.map(r=>r.refID)}:null;
 if(k==='opt'){clearAI('optimize');refreshOptimizer()}else markDirty();
 repaint(k);
}
function selectRefs(k){
 const b=openV('选择参考记录'),scope=sourceKey(k),list=available(k);
 const field=k==='gen'?project:el('opProject');
 if(!list.length){
  b.append(content('p',field.value?'当前范围没有可引用的历史。可以切换项目，或先保存一条提示词。':'先选一个参考项目，再从它的历史中勾选摘录。','vDim'));
  strip(b,btnv('查看历史',()=>{closeV();showRoute('history')}),btnv('选择项目',()=>{closeV();field.focus();field.scrollIntoView({block:'nearest'})},'vPrime'));return
 }
 const active=visibleRows(k,list);
 b.append(content('p','「'+projectName(field.value)+'」 · '+list.length+' 条。最多选 5 条，只提交勾选的摘录。','vDim'));
 const search=add(b,'<input type="search" aria-label="筛选历史摘录" placeholder="查找事项或正文">');
 const items=add(b,'<div class="vSources"></div>');
 const checks=list.map(r=>{
  const lab=add(items,'<label class="vSource"><input type="checkbox"><span></span></label>');
  const check=q('input',lab);
  check.checked=!!active?.some(x=>x.refID===r.refID);
  q('span',lab).append(content('strong',opLabel(r)),content('small',[r.summary,r.excerpt].filter(Boolean).join('\n')));
  check.onchange=()=>{if(checks.filter(c=>c.checked).length>5){check.checked=false;msg.textContent='最多选择 5 条记录。'}else msg.textContent='已选 '+checks.filter(c=>c.checked).length+' 条'};
  return check
 });
 const msg=add(b,'<div class="vDim" role="status"></div>');
 search.oninput=()=>{const val=searchKey(search.value);checks.forEach((c,i)=>c.parentElement.hidden=!(list[i].match+list[i].body).includes(val))};
 const save=btnv('确认引用',()=>{
  const selected=list.filter((_,i)=>checks[i].checked);
  const live=available(k);
  if(scope!==sourceKey(k)||selected.some(r=>!live.some(t=>t.refID===r.refID&&t.excerpt===r.excerpt&&t.summary===r.summary)))return selectRefs(k);
  applyRefs(k,selected);closeV();toast(selected.length?'已选择 '+selected.length+' 条记录':'本次不引用历史')
 },'vPrime');
 const bar=strip(b,btnv('清空勾选',()=>{checks.forEach(c=>c.checked=false);msg.textContent='已选 0 条'},'vOutline'),save);
 if(k==='opt')bar.prepend(btnv('自动匹配',()=>{closeV();applyRefs(k,null)}));
}
gSrc.onclick=()=>selectRefs('gen');oSrc.onclick=()=>selectRefs('opt');
project.addEventListener('change',()=>{if(picks.gen)applyRefs('gen',null)});
for(const id of ['opProject','opMatter'])el(id).addEventListener('change',()=>repaint('opt'));
const placeRefs=()=>{
 const parent=directMode?el('saveLine'):el('belowPad');
 if(gRow.previousElementSibling!==parent)parent.insertAdjacentElement('afterend',gRow);
 gSrc.hidden=document.body.dataset.phase!=='0'&&!!document.body.dataset.phase;
 repaint('gen');recount();
};
new MutationObserver(placeRefs).observe(el('generatorPage'),{attributes:true,attributeFilter:['data-mode']});
new MutationObserver(placeRefs).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
new MutationObserver(placeRefs).observe(el('saveMatter'),{childList:true});
new MutationObserver(()=>repaint('opt')).observe(el('opMatter'),{childList:true});
const opExamples=add(opt,'<div class="vTry"><span>试一下</span><button>年度台历</button><button>销售月报</button><button>微信跟进</button><small>Ctrl / ⌘ + Enter</small></div>','afterend');
all('button',opExamples).forEach((bt,i)=>bt.onclick=()=>{
 const c=cards[[0,7,3][i]],apply=()=>setText(opt,c[6]||c[2]);
 if(opt.value.trim())confirmChange('用示例替换当前原话？',apply);else apply()
});
const opDetails=add(el('opMissing'),'<div class="vDetails"></div>','afterend');
const opLabelV=add(out,'<div class="vLabel"></div>','beforebegin');
const opNew=add(el('opCollect'),'<button class="vbtn" id="vAgainOp">'+svg('swap')+'再次优化</button>','beforebegin');
const opSave=add(el('opCollect'),'<button class="vbtn" id="vSaveOp">'+svg('save')+'保存版本</button>','beforebegin');
let previous=null,parentEntry=null,lastRun=null;
let carriedId='';
function carryVersion(entry){
 carriedId=entry?.id&&entry.prompt?.text?.trim()===opt.value.trim()?entry.id:'';
}
function carriedVersion(){
 if(!carriedId)return null;
 const e=historyList.find(row=>row.id===carriedId);
 if(!e||e.prompt.text.trim()!==opt.value.trim())return null;
 if(el('opProject').value&&el('opProject').value!==projectOf(e))return null;
 if(el('opMatter').value&&el('opMatter').value!==e.matter)return null;
 return e;
}
opt.addEventListener('input',()=>{carriedId=''});
el('opClear').addEventListener('click',()=>{carriedId=''});
function followUp(note){
 if(!note||!out.value.trim()||aiActive('optimize'))return;
 if(!requireModel(modelRoute()))return;
 previous={raw:opt.value,version:out.value,run:lastRun,stamp:opRendered,edited:opEdited,parent:parentEntry};
 restore.hidden=false;
 setText(opt,out.value.trim()+'\n\n补充要求\n'+note);
 el('opRun').click()
}
const restore=add(opExamples,'<button type="button" hidden>恢复上次原话</button>');
function returnToInput(){
 if(!previous)return;
 const last=previous;previous=null;restore.hidden=true;
 setText(opt,last.raw);
 if(last.run&&JSON.stringify(opPacket())===last.stamp){
  opRendered=last.stamp;opEdited=last.edited;out.value=last.version;opCount();
  const {res,model}=last.run;
  el('opUsed').textContent=res.sources.length?'已参考 '+res.sources.map(opLabel).join('、'):'仅依据原话优化';
  el('opMissing').textContent='待补充 · '+res.missing.join('　');el('opMissing').hidden=true;
  optimized({raw:last.raw},res,model);
  parentEntry=last.parent;opPreview()
 }else{toast('已恢复原话，参考范围有变化，请重新优化')}
}
restore.onclick=()=>confirmChange('恢复上次原话？请先保存你想保留的版本。',returnToInput);
el('opClear').addEventListener('click',()=>{previous=parentEntry=lastRun=null;restore.hidden=true;opDetails.replaceChildren()});
opNew.onclick=()=>{
 if(!out.value.trim())return toast('请先填写正文');
 const b=openV('再次优化');
 b.append(content('p','将当前版本和修改意见一起带入原话框，再提交给模型。','vDim'));
 const note=add(b,'<textarea rows="4" aria-label="补充修改意见" placeholder="例如，保留年度目标，优先展示手机端效果。"></textarea>');
 strip(b,btnv('取消',closeV),btnv('再次优化',()=>{const val=note.value.trim();if(!val){note.focus();return}closeV();followUp(val)},'vPrime'));note.focus()
};
opSave.onclick=()=>{
 const v=out.value.trim();if(!v)return toast('请先填写要保存的内容');
 const b=openV('保存版本');
 const name=add(b,'<label class="vField">项目<select aria-label="保存项目"></select></label>').lastElementChild;
 const item=add(b,'<label class="vField">事项<select aria-label="保存事项"></select></label>').lastElementChild;
 const title=add(b,'<label class="vField">新事项名称<input type="text" maxlength="60" aria-label="新事项名称"></label>').lastElementChild;
 title.value=[...opt.value.trim().replace(/\s+/g,' ')].slice(0,24).join('');
 name.add(new Option('仅本次会话',temporary));
 if(db){name.add(new Option('未分类',localProject));for(const p of projects)name.add(new Option(p.name,p.id))}
 const origin=parentEntry&&historyList.find(x=>x.id===parentEntry.id);
 name.value=(origin&&projectOf(origin))||el('opProject').value||project.value||temporary;
 if(name.selectedIndex<0)name.value=temporary;
 const tip=add(b,'<p class="vDim"></p>');
 item.onchange=()=>{title.parentElement.hidden=!!item.value;tip.textContent=(name.value===temporary?'只在当前页面保留。':'保存在本机历史。')+(item.value?'新增版本，保留旧版。':'新建事项并保存为 V1。')};
 name.onchange=()=>{
  item.replaceChildren(new Option('新建事项',''));
  for(const m of projectMatters(name.value))item.add(new Option(m.name,m.id));
  item.value=(origin&&projectOf(origin)===name.value?origin.matter:el('opProject').value===name.value?el('opMatter').value:'')||'';
  if(item.selectedIndex<0)item.value='';item.onchange()
 };name.onchange();
 const save=btnv('确认保存',()=>{
  const dest=name.value,mid=item.value,label=mid?getMatter(mid)?.name:title.value.trim();
  if(!label||(mid&&getMatter(mid)?.project!==dest)){title.focus();return}
  if(origin&&origin.matter===mid&&origin.prompt.text===v){closeV();toast('当前版本已保存');return}
  save.disabled=true;
  const d=manualData(dest,label);d.background=opt.value.trim();d.wbTitle=label;d.saveMatter=mid;
  const prompt=plainPrompt(d,v);
  const unchanged=!!lastRun&&v===lastRun.res.prompt;
  if(unchanged)Object.assign(prompt,{viaAI:true,imported:false,model:lastRun.model.name});
  const e=registerEntry(d,prompt,origin?.matter===mid?origin:null,unchanged?'提示词优化':'优化后手动编辑',!unchanged);parentEntry=e;
  syncSaveMatter();closeV();
  Promise.resolve(saves).then(ok=>{if(ok!==false&&dest!==temporary)studioFlow.committedOpt()});
  Promise.resolve(saves).then(ok=>toast(dest===temporary?'仅本次会话保留 · V'+e.version:ok===false?'未能写入本机，请保留正文':'已保存到「'+projectName(dest)+'」 · V'+e.version));
 },'vPrime');
 strip(b,btnv('取消',closeV),save)
};
function optimized(data,res,model){
 lastRun={res,model:{name:model.name}};
 if(!previous||!data.raw.startsWith(previous.version.trim()+'\n\n补充要求\n')){previous=null;parentEntry=carriedVersion()}
 restore.hidden=!previous;
 opDetails.replaceChildren();
 opLabelV.replaceChildren(content('span','已优化'),content('span',model.name));
 const d=add(opDetails,'<details class="vDelta"><summary>'+svg('down')+'这次调整了什么</summary><ul></ul></details>');
 const list=q('ul',d);
 list.append(content('li','原话 '+[...data.raw].length+' 字，优化后 '+[...res.prompt].length+' 字。'),content('li',el('opUsed').textContent+'，待补充 '+res.missing.length+' 项。'));
 const orig=content('p',data.raw,'vOriginal');d.append(meta('原话对照'),orig);
 if(!res.missing.length)return;
 const area=add(opDetails,'<div class="vMissing"></div>');
 const form=add(area,'<div class="vQuestion"><h3>待补充</h3></div>');
 const fields=res.missing.map(s=>{
  const lab=content('label',s,'vField'),a=document.createElement('textarea');a.rows=2;a.placeholder='选填';lab.append(a);form.append(lab);return a
 });
 const unfold=btnv('补充要求 · '+fields.length,()=>{unfold.hidden=true;form.hidden=false;el('opMissing').hidden=true;fields[0].focus()},'','plus');
 unfold.hidden=true;area.append(unfold);
 strip(form,btnv('暂时跳过',()=>{form.hidden=true;unfold.hidden=false;el('opMissing').hidden=false}),btnv('补充并再次优化',()=>{
  const notes=fields.map((a,i)=>a.value.trim()?res.missing[i]+' '+a.value.trim():'').filter(Boolean);
  if(notes.length)followUp(notes.join('\n'));else fields[0].focus()
 },'vPrime'));
 el('opMissing').hidden=true
}
window.susuView=Object.freeze({
 sources:()=>genRefs().map(r=>['项目参考「'+opLabel(r)+'」',r.summary,r.excerpt].filter(Boolean).join('\n')).join('\n\n'),
 rank:rows=>visibleRows('opt',rows),
 reset:()=>{picks.gen=null;repaint('gen')},
 optimized,
 carryVersion,
 offerOptimization:text=>{
  const source=currentEntry;
  const action=btnv('继续优化',()=>{
   if(aiActive('optimize'))return toast('正在优化上次提交的内容，请稍后再试');
   const move=()=>{
    expand(false);el('opClear').click();
    el('opProject').value='';el('opProject').dataset.chosen='true';el('opMatter').value='';
    picks.opt=null;refreshOptimizer();showRoute('optimize');setText(opt,text);carryVersion(source);
    requestAnimationFrame(()=>opt.focus())
   };
   if(opt.value.trim())confirmChange('将本次正文带入「优化已有提示词」，替换之前的输入和结果？已保存的版本会保留。',move);
   else move()
  },'quiet','pen');
  el('download').before(action)
 },
 loading:row=>{row.firstElementChild.outerHTML=boat}
});
opt.addEventListener('input',()=>{
 if(previous&&!opt.value.startsWith(previous.version.trim()+'\n\n补充要求\n'))previous=null;
 restore.hidden=!previous
});
function applyPlaceholder(){
 const t=el('noPhrases');if(t.hidden||el('libraryPage').dataset.section)return;
 const blank=!phrases.length&&!el('libSearch')?.value;
 const heading=blank?'这里可以收藏你的好想法。':'没有找到匹配的内容。';
 const desc=blank?'遇到值得再次使用的内容，点击收藏，就可以随时回来找到它。':'换个关键词，或者清除筛选条件再试。';
 if(q('h2',t).textContent!==heading)q('h2',t).textContent=heading;
 if(q('p',t).textContent!==desc)q('p',t).textContent=desc
}
const libBlank=el('noPhrases');
new MutationObserver(applyPlaceholder).observe(libBlank,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
const startLib=btnv('去生成提示词',()=>showRoute('generator'),'','arrow');q('.actions',libBlank).append(startLib);
const notice=el('toast');
new MutationObserver(()=>{
 if(notice.hidden)return;
 if(notice.textContent.includes('已复制')){const button=document.activeElement;
  if(button&&button.tagName==='BUTTON'&&button.textContent.includes('复制')){button.classList.add('vCopied');setTimeout(()=>button.classList.remove('vCopied'),1450)}
 }
}).observe(notice,{childList:true});
add(q('.opActions .opInfo'),'<div id="vLocalText">保留原意 · 不擅自替你做决定</div>','afterbegin');
function onChange(){adaptPage();applyPlaceholder();recount();readStatus();placeRefs();repaint('opt')}
window.addEventListener('hashchange',()=>{if(win.open)closeV();onChange()});
document.addEventListener('click',()=>requestAnimationFrame(recount));
new MutationObserver(()=>{if(!intro.hidden)adaptPage()}).observe(intro,{attributes:true,attributeFilter:['hidden']});
onChange();
})();

