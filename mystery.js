(()=>{
'use strict';
const pages=[...document.querySelectorAll('[data-folio]')],byId=new Map(pages.map((p,i)=>[p.id,i]));
const bar=document.querySelector('[data-pager]'),prev=bar.querySelector('[data-prev]'),next=bar.querySelector('[data-next]'),select=document.querySelector('#folio-select'),dialog=document.querySelector('#toc-dialog');
let n=-1;
function printFit(){
 const page=pages[n],block=page?.querySelector('.print-body'),number=page?.querySelector('.number');
 if(!block||!number)return;
 block.style.transform='scaleX(.80)';
 const allowed=number.getBoundingClientRect().top-block.getBoundingClientRect().top-9;
 const natural=block.getBoundingClientRect().height;
 if(natural>allowed)block.style.transform='scale(.80,'+Math.max(.62,allowed/natural)+')';
}
window.addEventListener('resize',printFit,{passive:true});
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
