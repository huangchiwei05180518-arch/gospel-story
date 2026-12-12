(() => {
  'use strict';
  window.GospelReader=Object.freeze({position(output, index, total){
    if(output)output.value=(index+1)+' / '+total;
  }});
  const setup=()=>{
    const button=document.querySelector('[data-reader-full]');
    if(!button)return;
    const root=document.documentElement;
    let active=false,native=false,pending=false;
    function show(on){
      active=on;
      root.classList.toggle('reader-fullscreen',on);
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',on?'退出全螢幕':'全螢幕');
      button.title=button.getAttribute('aria-label');
    }
    button.addEventListener('click',async()=>{
      if(pending)return;
      pending=true;
      try{
        if(active){
          if(native&&document.fullscreenElement)await document.exitFullscreen();
          native=false; show(false);
        }else{
          if(document.fullscreenEnabled&&root.requestFullscreen){
            try{await root.requestFullscreen();native=document.fullscreenElement===root;}catch{/* visual fallback */}
          }
          show(true);
        }
      } finally {pending=false;}
    });
    document.addEventListener('fullscreenchange',()=>{if(native&&!document.fullscreenElement){native=false;show(false);}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!native&&!document.querySelector('dialog[open]'))show(false);});
  };
  setup();

  // Fit the artwork first; scale the whole composition only if text still needs room.
  function fixedCanvas(){
    const mode=document.body.dataset.fixedReader;
    if(mode!=='q'&&mode!=='story')return;
    const slides=[...document.querySelectorAll('[data-slide]')];
    if(!slides.length)return;
    for(const page of slides){
      const frame=document.createElement('div');
      frame.className='reader-fit';
      frame.dataset.readerCanvas='';
      frame.append(...Array.from(page.childNodes));
      page.append(frame);
    }
    const print=matchMedia('print');
    let id=0;
    function fit(){
      id=0;
      const page=slides.find(s=>!s.hidden);
      if(print.matches||!page)return;
      const frame=page.firstElementChild;
      frame.style.removeProperty('--reader-fit-art');
      frame.style.removeProperty('--reader-fit-scale');
      const center=parseFloat(getComputedStyle(frame).top);
      const bounds=page.getBoundingClientRect();
      const safeTop=Math.max(document.querySelector('.reader-top').getBoundingClientRect().bottom-bounds.top,0);
      const safeBottom=Math.max(bounds.bottom-document.querySelector('.reader-bottom').getBoundingClientRect().top,0);
      const available=2*Math.min(center-safeTop,page.clientHeight-safeBottom-center)-8;
      if(!Number.isFinite(available)||available<=0)return;
      const art=frame.querySelector(':scope > :is(.q-art,.freedom-art)');
      if(art&&frame.offsetHeight>available&&!matchMedia('(max-height:540px) and (orientation:landscape)').matches){
        const size=art.clientHeight;
        const surplus=frame.offsetHeight-available;
        frame.style.setProperty('--reader-fit-art',Math.max(Math.min(size,available*.18),size-surplus-3)+'px');
      }
      frame.style.setProperty('--reader-fit-scale',String(Math.min(1,available/Math.max(frame.offsetHeight,1))));
    }
    const schedule=()=>{if(!id)id=requestAnimationFrame(fit);};
    const changes=new MutationObserver(schedule);
    for(const page of slides)changes.observe(page,{attributes:true,attributeFilter:['hidden']});
    window.addEventListener('resize',schedule,{passive:true});
    window.visualViewport?.addEventListener('resize',schedule,{passive:true});
    print.addEventListener('change',schedule);
    document.fonts?.ready.then(schedule);
    schedule();
  }
  fixedCanvas();
})();
