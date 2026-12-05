(()=>{
 'use strict';
 const scenes=[...document.querySelectorAll('[data-scene]')],deck=document.querySelector('[data-deck]'),controls=document.querySelector('[data-controls]');
 const prev=controls.querySelector('[data-step="-1"]'),next=controls.querySelector('[data-step="1"]'),status=controls.querySelector('[data-progress]');
 const tabs=[...document.querySelectorAll('.scenes-nav [data-go]')],dots=document.querySelector('[data-dots]'),menu=document.getElementById('menu');
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let selected=-1,timer,scale=1,installPrompt;
 const cls=['outgoing','to-left','to-right','from-right','from-left'];
 dots.append(...scenes.slice(1).map(()=>document.createElement('span')));
 const getHash=()=>Math.max(0,scenes.findIndex(x=>x.id===location.hash.slice(1)));
 function finalize(){
  clearTimeout(timer);timer=undefined;
  scenes.forEach((x,i)=>{x.classList.remove(...cls);x.hidden=i!==selected;x.inert=i!==selected;if(i===selected)x.removeAttribute('aria-hidden');else x.setAttribute('aria-hidden','true');});
 }
 function change(n,{historyMode='none',animate=true,focus=false}={}){
  n=Math.min(scenes.length-1,Math.max(0,n));
  if(n===selected)return;
  const old=selected;finalize();selected=n;finalize();
  const forward=n>old,incoming=scenes[n];
  if(old>=0&&animate&&!mq.matches){
   const outgoing=scenes[old];outgoing.hidden=false;outgoing.classList.add('outgoing',forward?'to-left':'to-right');
   incoming.classList.add(forward?'from-right':'from-left');timer=setTimeout(finalize,370);
  }
  tabs.forEach((t,i)=>{if(n===i)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current');});
  [...dots.children].forEach((dot,i)=>{if(n===i+1)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
  prev.disabled=n===0;next.setAttribute('aria-label',n===0?'開始故事':n===scenes.length-1?'從頭看':'下一幕');next.textContent=n===scenes.length-1?'↻':'›';
  status.textContent=n===0?'封面':n+'／'+(scenes.length-1)+' 幕';document.body.dataset.slide=incoming.id;
  if(historyMode==='push')history.pushState(null,'',n?'#'+incoming.id:location.pathname+location.search);
  if(focus){window.scrollTo(0,0);incoming.querySelector('h1,h2')?.focus({preventScroll:true});}
 }
 function go(n){change(n,{historyMode:'push',focus:true});}
 function nextPage(){go(selected===scenes.length-1?0:selected+1);}
 document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(menu.open)menu.close();go(Number(b.dataset.go));}));
 document.querySelectorAll('[data-art]').forEach(b=>b.addEventListener('click',()=>{
  const on=b.closest('[data-scene]').classList.toggle('unfolded');
  b.setAttribute('aria-pressed',String(on));
 }));
 document.querySelectorAll('[data-dialog]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.dialog).showModal()));
 document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
 prev.addEventListener('click',()=>go(selected-1));next.addEventListener('click',nextPage);
 function applyType(n){scale=Math.max(.9,Math.min(1.35,n));document.documentElement.style.setProperty('--type',String(scale));
  document.querySelector('[data-font="-1"]').disabled=scale<=.9;document.querySelector('[data-font="1"]').disabled=scale>=1.35;
 }
 try{applyType(Number(localStorage.getItem('gospel-font'))||1);}catch{applyType(1);}
 document.querySelectorAll('[data-font]').forEach(b=>b.addEventListener('click',()=>{applyType(scale+Number(b.dataset.font)*.11);try{localStorage.setItem('gospel-font',String(scale));}catch{}}));
 let touch,skipClick=0;
 deck.addEventListener('touchstart',e=>{const t=e.touches[0];touch=e.touches.length===1?{x:t.clientX,y:t.clientY}:null;},{passive:true});
 deck.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 deck.addEventListener('touchend',e=>{
  if(!touch||e.changedTouches.length!==1)return;
  const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;
  if(Math.abs(dx)>54&&Math.abs(dx)>1.45*Math.abs(dy)){
   skipClick=Date.now()+420;
   if(dx<0&&selected<scenes.length-1)go(selected+1);
   if(dx>0&&selected>0)go(selected-1);
  }
 },{passive:true});
 deck.addEventListener('click',e=>{if(Date.now()<skipClick){e.preventDefault();e.stopImmediatePropagation();}},true);
 document.addEventListener('keydown',e=>{
  if(menu.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('a,button,summary,input,textarea,select,[contenteditable]'))return;
  if(e.key==='ArrowLeft'&&selected>0){e.preventDefault();go(selected-1);}
  if(e.key==='ArrowRight'&&selected<scenes.length-1){e.preventDefault();go(selected+1);}
 });
 const fullToggle=document.querySelector('[data-fullscreen]'),fullExit=document.querySelector('[data-fullscreen-exit]'),fullNotice=document.querySelector('[data-screen-notice]');
 const root=document.documentElement;let presenting=false,busy=false,noticeTimer,usedNative=false;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
 function viewMode(on){
  presenting=on;root.classList.toggle('is-presenting',on);fullExit.hidden=!on;fullToggle.setAttribute('aria-pressed',String(on));
  if(!on){clearTimeout(noticeTimer);fullNotice.hidden=true;}
 }
 async function openFullscreen(){
  if(busy||presenting)return;
  busy=true;
  if(!standalone()&&document.fullscreenEnabled&&root.requestFullscreen){
   try{await root.requestFullscreen();usedNative=document.fullscreenElement===root;}catch{usedNative=false;}
  }
  viewMode(true);fullExit.focus({preventScroll:true});busy=false;
  if(!usedNative&&!standalone()){
   fullNotice.textContent='這個瀏覽器無法隱藏網址列。可加入主畫面，開啟時就不會顯示網址列。';
   fullNotice.hidden=false;noticeTimer=setTimeout(()=>{fullNotice.hidden=true;},6500);
  }
 }
 async function closeFullscreen(){
  if(busy||!presenting)return;
  if(document.fullscreenElement===root){try{await document.exitFullscreen();}catch{return;}}
  usedNative=false;viewMode(false);fullToggle.focus({preventScroll:true});
 }
 fullToggle.addEventListener('click',openFullscreen);fullExit.addEventListener('click',closeFullscreen);
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&usedNative){usedNative=false;viewMode(false);fullToggle.focus({preventScroll:true});}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&presenting&&!document.fullscreenElement&&!menu.open){e.preventDefault();closeFullscreen();}});
 const install=document.querySelector('[data-install]');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;install.hidden=false;});
 install.addEventListener('click',async()=>{if(!installPrompt)return;const p=installPrompt;installPrompt=null;install.hidden=true;await p.prompt();});
 controls.hidden=false;change(getHash(),{animate:false});
 window.addEventListener('hashchange',()=>change(getHash()));window.addEventListener('popstate',()=>change(getHash()));
})();
