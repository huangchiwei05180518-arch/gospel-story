(()=>{
'use strict';
const pages=[...document.querySelectorAll('[data-folio]')],byId=new Map(pages.map((p,i)=>[p.id,i]));
const bar=document.querySelector('[data-pager]'),prev=bar.querySelector('[data-prev]'),next=bar.querySelector('[data-next]'),select=document.querySelector('#folio-select'),dialog=document.querySelector('#toc-dialog');
let n=-1;
const original=pages[0].querySelector('svg'), screen=original.cloneNode(true);
screen.classList.add('screen-cover');
screen.removeAttribute('viewBox');
original.classList.add('print-cover');
original.setAttribute('aria-hidden','true');
original.insertAdjacentElement('afterend',screen);
const screenRows=[...screen.querySelectorAll('text')].map(row=>({row,x:Number(row.getAttribute('x')),y:Number(row.getAttribute('y')),size:Number(row.getAttribute('font-size'))}));
const printing=matchMedia('print');
function printFit(){
 if(printing.matches)return;
 const page=pages[n];
 if(n===0){
  const w=screen.clientWidth,h=screen.clientHeight;
  if(!w||!h)return;
  const artWidth=Math.min(w,h*.88);
  const scale=Math.min(artWidth/945,h/1420);
  screen.style.setProperty('--cover-stroke',String(3.4*scale));
  for(const {row,x,y,size} of screenRows){
   const title=row.classList.contains('pink');
   row.setAttribute('x',title?w/2:(w-artWidth)/2+x*artWidth/945);
   if(title)row.setAttribute('text-anchor','middle');
   row.setAttribute('y',y*h/1920);
   row.setAttribute('font-size',size*scale);
  }
  return;
 }
 const block=page?.querySelector('.print-body'),number=page?.querySelector('.number');
 if(!block||!number)return;
 block.style.removeProperty('--book-fit');
 block.style.removeProperty('--diagram-max');
 block.style.removeProperty('--book-density');
 const allowed=number.getBoundingClientRect().top-block.getBoundingClientRect().top-8;
 for(const density of [.35,.65,1]){
  if(block.offsetHeight<=allowed)break;
  block.style.setProperty('--book-density',String(density));
 }
 const natural=block.offsetHeight;
 const diagram=block.querySelector('.diagram svg');
 if(diagram&&natural>allowed){
  const initial=diagram.getBoundingClientRect().height;
  block.style.setProperty('--diagram-max',Math.max(Math.min(initial,Math.max(48,Math.min(154,allowed*.25))),initial-(natural-allowed)-3)+'px');
 }
 block.style.setProperty('--book-fit',String(Math.min(1,Math.max(1,allowed)/Math.max(1,block.offsetHeight))));
}
window.addEventListener('resize',printFit,{passive:true});
window.visualViewport?.addEventListener('resize',printFit,{passive:true});
printing.addEventListener('change',printFit);
document.fonts?.ready.then(printFit);

function read(focus=false){const to=byId.get(location.hash.slice(1))??0;if(to===n)return;n=to;for(const [i,page] of pages.entries()){page.hidden=i!==n;page.toggleAttribute('data-active',i===n)}select.value=pages[n].id;window.GospelReader?.position(bar.querySelector('[data-reader-count]'),n,pages.length);prev.disabled=n===0;next.disabled=n===pages.length-1;document.title=(n?pages[n].querySelector('h1').textContent+'｜':'')+'人生的奧祕｜福音傳講';printFit();if(focus){window.scrollTo(0,0);pages[n].querySelector('h1').focus({preventScroll:true})}}
function go(i){if(i<0||i>=pages.length)return;if(dialog.open)dialog.close();history.pushState(null,'','#'+pages[i].id);read(true)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!byId.has(a.hash.slice(1))||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;e.preventDefault();go(byId.get(a.hash.slice(1)));});
prev.addEventListener('click',()=>go(n-1));next.addEventListener('click',()=>go(n+1));select.addEventListener('change',()=>go(byId.get(select.value)));
window.addEventListener('hashchange',()=>read(true));window.addEventListener('popstate',()=>read(true));
document.querySelector('[data-toc]').addEventListener('click',()=>dialog.showModal());dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
const full=document.querySelector('[data-full]'),root=document.documentElement;
function fullUI(on){root.classList.toggle('reading-full',on);full.textContent=on?'退出全螢幕':'⛶';full.setAttribute('aria-label',on?'退出全螢幕':'全螢幕');full.setAttribute('aria-pressed',String(on))}
let native=false;full.addEventListener('click',async()=>{if(root.classList.contains('reading-full')){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});native=false;fullUI(false);return}if(document.fullscreenEnabled&&root.requestFullscreen){try{await root.requestFullscreen();native=!!document.fullscreenElement}catch{}}fullUI(true)});
document.addEventListener('fullscreenchange',()=>{if(native&&!document.fullscreenElement){native=false;fullUI(false)}});
let start;const surface=document.querySelector('main');surface.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1?[t.clientX,t.clientY]:null},{passive:true});surface.addEventListener('touchcancel',()=>{start=null},{passive:true});surface.addEventListener('touchend',e=>{if(!start||e.changedTouches.length!==1)return;const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];start=null;if(Math.abs(dx)>65&&Math.abs(dx)>1.5*Math.abs(dy))go(n+(dx<0?1:-1));},{passive:true});
document.addEventListener('keydown',e=>{if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(n+(e.key==='ArrowRight'?1:-1));}if(e.key==='Escape'&&root.classList.contains('reading-full')&&!document.fullscreenElement)fullUI(false);});
read(!!location.hash);bar.hidden=false;
})();
