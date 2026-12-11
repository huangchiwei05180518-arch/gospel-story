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
})();
