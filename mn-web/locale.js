(function(global){
  'use strict';
  const key='mn-language-preference';
  const valid=value=>value==='es'||value==='en';
  function detect(nav=global.navigator){
    const first=(nav?.languages?.[0]||nav?.language||'').trim();
    // BCP 47: es, es-ES, es-419, es-CO, es-PE, es-MX, etc.
    return /^es(?:[-_]|$)/i.test(first)?'es':'en';
  }
  function preferred(){
    try{
      const stored=global.localStorage.getItem(key);
      if(valid(stored))return stored;
    }catch(e){}
    return detect();
  }
  function remember(lang){
    if(valid(lang))try{global.localStorage.setItem(key,lang);}catch(e){}
  }
  function localizedHref(base,lang){
    const target=new URL((valid(lang)?lang:'en')+'/',base);
    if(target.protocol==='file:')target.pathname+='index.html';
    return target;
  }
  // The root is a neutral entry point, not a localized content page.
  function routeHome(){
    const base=global.location.href;
    const target=localizedHref(base,preferred());
    const from=new URL(base);
    target.search=from.search;
    target.hash=from.hash;
    global.location.replace(target.href);
  }
  function bindSelector(){
    global.document.querySelectorAll('.lang a[lang]').forEach(link=>{
      link.addEventListener('click',event=>{
        if(!valid(link.lang))return;
        remember(link.lang);
        // Keep ordinary crawlable links on the website, but allow direct local-file browsing too.
        if(global.location.protocol==='file:'&&global.document.documentElement.dataset.preview!=='true'){
          event.preventDefault();
          const target=new URL(link.href);
          target.pathname+='index.html';
          global.location.href=target.href;
        }
      });
    });
  }
  global.mnLocale={detect,preferred,remember,localizedHref,routeHome,bindSelector};
})(window);
