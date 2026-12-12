(() => {
 const stage=document.querySelector('.q-stage'), tools=document.querySelector('.q-tools'), dialog=document.querySelector('dialog');
 const slides=[...document.querySelectorAll('[data-slide]')], count=document.querySelector('output');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, first=true, menuTrigger=null;
 function show(i,write=true,focus=false){
  if(i<0||i>=slides.length||(!first&&i===index))return;
  const back=i<index;first=false;
  slides.forEach((s,n)=>{s.hidden=n!==i;s.classList.remove('q-enter','q-animate');});
  index=i;const slide=slides[i];
  if(write){history.replaceState(null,'','#'+slide.id);window.scrollTo(0,0);}
  slide.style.setProperty('--from',back?'-1.3rem':'1.3rem');slide.classList.add('q-enter');
  if((slide.id==='journey'||slide.id==='fallen')&&!motion.matches)slide.classList.add('q-animate');
  window.GospelReader?.position(count,i,slides.length);
  tools.querySelector('[data-step="-1"]').disabled=i===0;
  tools.querySelector('[data-step="1"]').disabled=i===slides.length-1;
  dialog.querySelectorAll('[data-to]').forEach(b=>{if(b.dataset.to===slide.id)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  if(focus)slide.querySelector('h1,h2').focus({preventScroll:true});
 }
 const redirects={objects:'pairs',vessel:'purpose',inward:'rings',sin:'fallen',coming:'journey',three:'journey',death:'journey',receiving:'rebirth',call:'faith'};
 function openHash(){let id=location.hash.slice(1);if(Object.hasOwn(redirects,id)){id=redirects[id];history.replaceState(null,'','#'+id);}const i=slides.findIndex(s=>s.id===id);show(i<0?0:i,false);}
 openHash();
 window.addEventListener('hashchange',openHash);
 stage.addEventListener('click',e=>{
  const target=e.target.closest('button,a');
  if(!target)return;
  if(target.matches('[data-step]')){show(index+Number(target.dataset.step),true,true);return;}
  if(target.matches('[data-menu]')){menuTrigger=target;dialog.showModal();return;}
  if(target.matches('.q-replay')&&!motion.matches){const s=slides[index];s.classList.remove('q-animate');void s.offsetWidth;s.classList.add('q-animate');}
 });
 dialog.addEventListener('click',e=>{
  const target=e.target.closest('[data-to]');if(!target)return;
  dialog.close();show(slides.findIndex(s=>s.id===target.dataset.to),true,true);
 });
 dialog.addEventListener('close',()=>{if(dialog.contains(document.activeElement))menuTrigger?.focus();});
 window.GospelReader.bindNavigation(stage,(step,focus)=>show(index+step,true,focus));
 function updateMotion(){document.querySelectorAll('.q-replay').forEach(b=>b.hidden=motion.matches);} updateMotion();motion.addEventListener('change',updateMotion);
})();
