(() => {
 const stage=document.querySelector('.q-stage'), tools=document.querySelector('.q-tools'), toggle=document.querySelector('.q-tool-key'), dialog=document.querySelector('dialog');
 const slides=[...document.querySelectorAll('[data-slide]')], count=document.querySelector('output');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, first=true, touch=null, wasSwipe=false, menuTrigger=null;
 function vis(show) {tools.hidden=!show;toggle.textContent=show?'隱藏工具':'顯示工具';toggle.setAttribute('aria-expanded',String(show));}
 function show(i,write=true,focus=false){
  if(i<0||i>=slides.length||(!first&&i===index))return;
  const back=i<index;first=false;
  slides.forEach((s,n)=>{s.hidden=n!==i;s.classList.remove('q-enter','q-animate');});
  index=i;const slide=slides[i];
  if(write){history.replaceState(null,'','#'+slide.id);window.scrollTo(0,0);}
  slide.style.setProperty('--from',back?'-1.3rem':'1.3rem');slide.classList.add('q-enter');
  if(slide.id==='journey'&&!motion.matches)slide.classList.add('q-animate');
  count.value=(i+1)+' / '+slides.length;
  tools.querySelector('[data-step="-1"]').disabled=i===0;
  tools.querySelector('[data-step="1"]').disabled=i===slides.length-1;
  dialog.querySelectorAll('[data-to]').forEach(b=>{if(b.dataset.to===slide.id)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  if(focus)slide.querySelector('h1,h2').focus({preventScroll:true});
 }
 const redirects={objects:'pairs',vessel:'purpose',inward:'rings',sin:'fallen',coming:'journey',death:'three',receiving:'rebirth',call:'faith'};
 function openHash(){let id=location.hash.slice(1);if(Object.hasOwn(redirects,id)){id=redirects[id];history.replaceState(null,'','#'+id);}const i=slides.findIndex(s=>s.id===id);show(i<0?0:i,false);}
 openHash();vis(false);
 window.addEventListener('hashchange',openHash);
 stage.addEventListener('click',e=>{
  if(wasSwipe){wasSwipe=false;return;}
  const target=e.target.closest('button,a');
  if(!target){vis(tools.hidden);return;}
  if(target.matches('[data-step]')){show(index+Number(target.dataset.step),true,true);return;}
  if(target.matches('[data-toggle]')){vis(tools.hidden);return;}
  if(target.matches('[data-menu]')){menuTrigger=target;dialog.showModal();return;}
  if(target.matches('.q-replay')&&!motion.matches){const s=slides[index];s.classList.remove('q-animate');void s.offsetWidth;s.classList.add('q-animate');}
 });
 dialog.addEventListener('click',e=>{
  const target=e.target.closest('[data-to]');if(!target)return;
  dialog.close();show(slides.findIndex(s=>s.id===target.dataset.to),true,true);vis(false);
 });
 dialog.addEventListener('close',()=>{if(dialog.contains(document.activeElement))menuTrigger?.focus();});
 document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1),true,true);}
  if(e.key==='Escape')vis(false);
 });
 stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
 stage.addEventListener('touchend',e=>{
  if(!touch)return;const end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;touch=null;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.35)return;
  wasSwipe=true;setTimeout(()=>{wasSwipe=false;},300);
  show(index+(dx<0?1:-1));vis(false);
 },{passive:true});
 stage.addEventListener('touchcancel',()=>{touch=null;});
 if(motion.matches)document.querySelector('.q-replay').hidden=true;
})();
