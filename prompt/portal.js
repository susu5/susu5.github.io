/* No service discovery, no frame for an ordinary visit. */
(()=>{
'use strict';
const prefix='#susu5-v1=';
if(!location.hash.startsWith(prefix)){
 addEventListener('DOMContentLoaded',()=>{
   const label=()=>{if(!document.title.includes('未连接')&&document.getElementById('vEnv')?.dataset.ready==='no')document.title+=' · 网页版未连接'};
   new MutationObserver(label).observe(document.querySelector('title'),{childList:true});
   label();
 });
 return;
}
let raw=location.hash.slice(prefix.length);
history.replaceState(null,'',location.pathname);
if(window!==top||location.origin!=='https://susu5.cn'||location.pathname!=='/prompt/')return;
let m=/^([1-9]\d{3,4}):([a-f0-9]{48}):(generator|optimize|history|library|templates|sync)$/.exec(raw);
raw='';
if(!m||Number(m[1])>65535||Number(m[1])<1024)return;
const origin='http://127.0.0.1:'+m[1];
let claim=m[2]+':'+m[3];
m=null;
document.documentElement.dataset.susu5Link='1';
const style=document.createElement('style');
style.textContent='html[data-susu5-link]{background:#111a17}html[data-susu5-link] body{visibility:hidden;overflow:hidden}html[data-susu5-link] body.s5link{visibility:visible;margin:0;display:grid;place-items:center;min-height:100dvh}#s5connected{border:0;position:fixed;inset:0;width:100%;height:100%;background:#111a17}#s5waiting{width:min(464px,91vw);padding:28px;border:1px solid var(--s-line,#486659);border-radius:16px;color:var(--s-ink,#dfebe5);background:var(--s-card,#18221d)}#s5waiting small{letter-spacing:2px;color:var(--s-mint,#80d2ac)}#s5waiting h1{font-size:22px;margin:15px 0}#s5waiting p{line-height:1.9;margin-bottom:18px}#s5waiting button{padding:9px 14px;margin:6px 12px 4px 0;color:inherit;border:1px solid var(--s-mint,#80d2ac);border-radius:9px}';
document.head.append(style);
document.addEventListener('DOMContentLoaded',()=>{
 const box=document.createElement('section');
 box.id='s5waiting';box.setAttribute('role','status');
 function make(tag,caption){
   const n=document.createElement(tag);n.textContent=caption;box.append(n);return n;
 }
 make('small','SUSU5  /  PROMPT STUDIO');
 const title=make('h1','正在连接本机工作台');
 const msg=make('p','如浏览器询问是否允许访问本机，请确认这是你刚刚从客户端启动的工作台。');
 const local=make('button','打开本机工作台');
 const skip=make('button','使用未连接版');
 const frame=document.createElement('iframe');
 frame.id='s5connected';frame.title='SUSU5 本机工作台';frame.hidden=true;
 frame.referrerPolicy='no-referrer';
 frame.sandbox='allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-modals';
 frame.allow='clipboard-write '+origin+'; local-network-access '+origin+'; loopback-network '+origin;
 const path=origin+'/_susu5/open';
 let sent=false,complete=false;
 function quit(){
   clearTimeout(auto);clearTimeout(slow);clearTimeout(ttl);removeEventListener('message',receive);
   claim='';frame.remove();
 }
 function expired(){
   quit();local.hidden=true;
   title.textContent='连接已失效';
   msg.textContent='请回到客户端重新启动技能，或继续使用未连接版。';
 }
 let auto;
 const slow=setTimeout(()=>{
   if(complete)return;
   title.textContent='还没有连上本机工作台';
   msg.textContent='检查浏览器是否允许此网站访问本机。也可在客户端启动时指定本机模式，原有数据仍会保留。';
 },8000);
 auto=setTimeout(()=>{
   if(!complete&&!sent&&claim){
     title.textContent='正在切换到本机工作台';
     local.click();
   }
 },15000);
 const ttl=setTimeout(expired,120000);
 skip.onclick=()=>{quit();location.replace('/prompt/')};
 local.onclick=()=>{
   if(sent||!claim)return;
   const url=path+'#'+claim;
   quit();location.replace(url);
 };
 function receive(e){
   if(e.origin!==origin||e.source!==frame.contentWindow)return;
   if(sent&&e.data?.type==='susu5:status'&&typeof e.data.title==='string'&&/^SUSU5 · [a-zA-Z一-龥 ]{1,40}$/.test(e.data.title)){document.title=e.data.title;return}
   if(complete)return;
   if(e.data?.type==='susu5:hello'&&!sent&&claim){
     sent=true;local.hidden=true;
     frame.contentWindow.postMessage({type:'susu5:pair',claim},origin);
     claim='';
   }else if(e.data?.type==='susu5:expired')expired();
   else if(e.data?.type==='susu5:opened'&&sent){
     complete=true;clearTimeout(auto);clearTimeout(slow);clearTimeout(ttl);
     box.remove();frame.hidden=false;
     if(!document.title.startsWith('SUSU5 · '))document.title='SUSU5 · 本机工作台';
   }
 }
 addEventListener('message',receive);
 frame.src=path;
 document.body.replaceChildren(box,frame);document.body.className='s5link';
 addEventListener('pagehide',e=>{if(!e.persisted)quit()});
},{once:true});
})();
