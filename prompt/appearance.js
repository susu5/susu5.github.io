(()=>{
 const root=document.documentElement,control=document.getElementById('studioTheme');
 const key='susu5:prompt:web:appearance';
 function apply(mode){
   root.dataset.susu=mode;
   const label=mode==='dark'?'切换到亮色模式':'切换到暗色模式';
   control.setAttribute('aria-label',label);control.title=label;
   document.querySelector('meta[name=theme-color]').content=mode==='dark'?'#111a17':'#fbfcf9';
 }
 try{if(localStorage.getItem(key)==='light')apply('light')}catch{}
 control.addEventListener('click',()=>{
   apply(root.dataset.susu==='light'?'dark':'light');
   try{localStorage.setItem(key,root.dataset.susu)}catch{}
 });
})();
