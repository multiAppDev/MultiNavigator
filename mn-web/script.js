(function(){
  'use strict';
  const root=document.documentElement;
  if(root.dataset.preview!=='true')window.mnLocale?.bindSelector();
  // Automatic mode follows the system; explicit user choices take precedence.
  if(window.mnThemeCleanup)window.mnThemeCleanup();
  const darkButton=document.querySelector('[data-theme-toggle]');
  const choices=Array.from(document.querySelectorAll('[data-theme-choice]'));
  const popup=document.querySelector('#theme-options');
  const media=window.matchMedia('(prefers-color-scheme: dark)');
  const themeKey='mn-theme-preference-v2';
  let preference='auto';
  try{const saved=localStorage.getItem(themeKey);if(['auto','light','dark'].includes(saved))preference=saved;}catch(e){}
  const labels=root.lang==='es'?{auto:'Automático',light:'Claro',dark:'Oscuro'}:{auto:'Automatic',light:'Light',dark:'Dark'};
  function applyTheme(){
    const effective=preference==='auto'?(media.matches?'dark':'light'):preference;
    root.dataset.theme=effective;
    root.dataset.themePreference=preference;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',effective==='dark'?'#111a26':'#ffffff');
    if(darkButton){
      const label=(root.lang==='es'?'Tema: ':'Theme: ')+labels[preference]+(preference==='auto'?' ('+labels[effective]+')':'');
      darkButton.textContent=preference==='auto'?'◐':(effective==='dark'?'☾':'☀');
      darkButton.setAttribute('aria-label',label);
      darkButton.title=label;
    }
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===preference)));
  }
  function closeTheme(){if(popup)popup.hidden=true;darkButton?.setAttribute('aria-expanded','false');}
  function selectTheme(value){
    if(!['auto','light','dark'].includes(value))return;
    preference=value;
    try{localStorage.setItem(themeKey,value);}catch(e){}
    applyTheme();closeTheme();
  }
  darkButton?.addEventListener('click',()=>{
    if(!popup)return;
    const opening=popup.hidden;
    popup.hidden=!opening;
    darkButton.setAttribute('aria-expanded',String(opening));
  });
  choices.forEach(b=>b.addEventListener('click',()=>selectTheme(b.dataset.themeChoice)));
  const onSystemChange=()=>{if(preference==='auto')applyTheme();};
  const onOutside=event=>{if(!event.target.closest('.theme-picker'))closeTheme();};
  const onEscape=event=>{if(event.key==='Escape'&&popup&&!popup.hidden){closeTheme();darkButton?.focus();}};
  media.addEventListener('change',onSystemChange);
  document.addEventListener('click',onOutside);
  document.addEventListener('keydown',onEscape);
  window.mnThemeCleanup=()=>{media.removeEventListener('change',onSystemChange);document.removeEventListener('click',onOutside);document.removeEventListener('keydown',onEscape);};
  applyTheme();
  const menu=document.querySelector('[data-menu]');
  const nav=document.querySelector('#navigation');
  function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false')}
  menu?.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  window.addEventListener('resize',()=>{if(innerWidth>800)closeMenu()});
  const modal=document.querySelector('#image-viewer');
  const scroller=modal?.querySelector('.viewer-scroll');
  const target=modal?.querySelector('img');
  const level=modal?.querySelector('[data-zoom-level]');
  let scale=1, nativeWidth=0;
  function applyZoom(value, reset=false){
    if(!target||!nativeWidth)return;
    const old=scale;
    scale=Math.max(.15,Math.min(4,value));
    const x=scroller.scrollLeft, y=scroller.scrollTop;
    target.style.width=Math.round(nativeWidth*scale)+'px';
    if(level)level.textContent=Math.round(scale*100)+'%';
    if(reset){scroller.scrollTop=0;scroller.scrollLeft=0;}
    else if(old!==scale){scroller.scrollLeft=x*scale/old;scroller.scrollTop=y*scale/old;}
  }
  function fitWidth(){if(nativeWidth)applyZoom(Math.max(.15,(scroller.clientWidth-40)/nativeWidth),true);}
  document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{
    const source=button.querySelector('img'); if(!source||!modal||!target)return;
    nativeWidth=source.naturalWidth||Number(source.getAttribute('width'))||1000;
    target.src=source.currentSrc||source.src; target.alt=source.alt;
    if(typeof modal.showModal==='function'){
      modal.showModal();
      root.classList.add('viewer-open');
      requestAnimationFrame(()=>{
        // For tall settings, use at least the original width on desktop, with
        // natural vertical scrolling rather than reducing the entire screenshot.
        const initial=Math.min(1,Math.max(.15,(scroller.clientWidth-40)/nativeWidth));
        applyZoom(initial,true);
      });
    }else window.open(source.src,'_blank','noopener');
  }));
  modal?.querySelector('.dialog-close')?.addEventListener('click',()=>modal.close());
  modal?.querySelector('[data-zoom-in]')?.addEventListener('click',()=>applyZoom(scale*1.25));
  modal?.querySelector('[data-zoom-out]')?.addEventListener('click',()=>applyZoom(scale/1.25));
  modal?.querySelector('[data-zoom-fit]')?.addEventListener('click',fitWidth);
  modal?.querySelector('[data-zoom-actual]')?.addEventListener('click',()=>applyZoom(1,true));
  modal?.addEventListener('close',()=>root.classList.remove('viewer-open'));
  modal?.addEventListener('click',ev=>{if(ev.target===modal)modal.close()});
  modal?.addEventListener('keydown',ev=>{
    if(ev.key==='+'||ev.key==='='){ev.preventDefault();applyZoom(scale*1.25);}
    if(ev.key==='-'){ev.preventDefault();applyZoom(scale/1.25);}
    if(ev.key==='0'){ev.preventDefault();applyZoom(1,true);}
  });
})();
