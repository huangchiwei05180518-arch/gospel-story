(() => {
 'use strict';
 const slides=[...document.querySelectorAll('[data-slide]')], dialog=document.querySelector('#toc');
 const pager=document.querySelector('[data-pager]'), menu=document.querySelector('[data-menu]');
 const previous=pager.querySelector('[data-step="-1"]'), next=pager.querySelector('[data-step="1"]');
 const byId=new Map(slides.map((p,i)=>[p.id,i])); let current=-1;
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
 window.GospelReader.bindNavigation(document.querySelector('main'),(step,focus)=>show(current+step,true,focus));
 fromUrl();
})();
