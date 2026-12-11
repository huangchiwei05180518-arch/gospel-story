(() => {
 'use strict';
 const slides=[...document.querySelectorAll('[data-slide]')], dialog=document.querySelector('#toc');
 const pager=document.querySelector('[data-pager]'), menu=document.querySelector('[data-menu]');
 const previous=pager.querySelector('[data-step="-1"]'), next=pager.querySelector('[data-step="1"]');
 const byId=new Map(slides.map((p,i)=>[p.id,i])); let current=-1,touch=null;
 function show(target,write=false,focus=false){
  if(target<0||target>=slides.length||target===current)return;
  if(dialog.open)dialog.close();
  current=target;const slide=slides[current];
  slides.forEach((s,i)=>s.hidden=i!==current);
  previous.disabled=current===0;next.disabled=current===slides.length-1;
  window.GospelReader.position(pager.querySelector('[data-reader-count]'),current,slides.length);
  for(const b of dialog.querySelectorAll('[data-to]'))b.toggleAttribute('aria-current',b.dataset.to===slide.id);
  dialog.querySelector('[aria-current]')?.setAttribute('aria-current','true');
  if(write)history.pushState(null,'',current?'#'+slide.id:location.pathname+location.search);
  if(focus){window.scrollTo(0,0);slide.querySelector('h1,h2').focus({preventScroll:true});}
 }
 function fromUrl(focus=false){show(byId.get(location.hash.slice(1))??0,false,focus);}
 window.addEventListener('popstate',()=>fromUrl(true));window.addEventListener('hashchange',()=>{if(byId.has(location.hash.slice(1))||!location.hash)fromUrl(true);});
 document.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button||button.disabled)return;
  if(button.matches('[data-menu]'))dialog.showModal();
  else if(button.matches('[data-step]'))show(current+Number(button.dataset.step),true,true);
  else if(button.matches('[data-to]')){const same=current===byId.get(button.dataset.to);if(same){dialog.close();menu.focus({preventScroll:true});}else show(byId.get(button.dataset.to),true,true);}
 });
 document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select,textarea'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1),true,true);}
 });
 const surface=document.querySelector('main');
 surface.addEventListener('touchstart',e=>{const t=e.touches[0];touch=e.touches.length===1?[t.clientX,t.clientY]:null;},{passive:true});
 surface.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
 surface.addEventListener('touchend',e=>{if(!touch||e.changedTouches.length!==1)return;const t=e.changedTouches[0],x=t.clientX-touch[0],y=t.clientY-touch[1];touch=null;if(Math.abs(x)>65&&Math.abs(x)>1.5*Math.abs(y))show(current+(x<0?1:-1),true);},{passive:true});
 fromUrl();
})();
