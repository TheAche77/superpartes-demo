/* Hero della home. L'attributo data-hero-video su [data-hero-media] decide la sorgente:
   "poster" (predefinito) = solo il fermo immagine; "file" = assets/video/hero.mp4; "vimeo" = incorporamento Vimeo di sfondo,
   che resta visibile solo se parte davvero (il test del 10/12 ha dato 401: richiede la sfida Cloudflare e non è ammesso fuori dal suo dominio).
   Mai su schermi stretti o con "riduci movimento". */
(function(){
  var box=document.querySelector('[data-hero-media]');if(!box)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow=window.matchMedia&&matchMedia('(max-width: 860px)').matches;
  var sd=navigator.connection&&navigator.connection.saveData;
  if(RM||narrow||sd)return;
  var mode=box.getAttribute('data-hero-video')||'poster';if(mode!=='file'&&mode!=='vimeo')return;
  var vid=box.querySelector('video'),btn=document.querySelector('[data-hero-pause]'),state='off',frame=null;
  function playing(kind){
    box.classList.add('is-playing');box.setAttribute('data-kind',kind);
    if(btn){btn.hidden=false;btn.setAttribute('aria-pressed','false');}
  }
  function startVimeo(){
    var f=document.createElement('iframe');
    f.src='https://player.vimeo.com/video/1116153840?background=1&muted=1&loop=1&autoplay=1&dnt=1&autopause=0';
    f.setAttribute('allow','autoplay; fullscreen; picture-in-picture');
    f.setAttribute('title','Video di sfondo');f.setAttribute('aria-hidden','true');f.tabIndex=-1;
    f.className='hero-vimeo';frame=f;
    var done=false;
    function ok(){if(done)return;done=true;playing('vimeo');}
    function sub(){try{['play','timeupdate','error'].forEach(function(e){f.contentWindow.postMessage(JSON.stringify({method:'addEventListener',value:e}),'https://player.vimeo.com');});}catch(e){}}
    window.addEventListener('message',function(ev){
      if(ev.origin!=='https://player.vimeo.com'||ev.source!==f.contentWindow)return;
      var d=ev.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}
      if(!d)return;
      if(d.event==='ready')sub();
      if(d.event==='play'||d.event==='timeupdate')ok();
    });
    f.addEventListener('load',sub);
    box.appendChild(f);
    setTimeout(function(){if(!done){try{f.remove()}catch(e){}frame=null;box.setAttribute('data-kind','poster')}},7000);
  }
  function start(){
    if(mode==='vimeo'||!vid){startVimeo();return;}
    vid.src='assets/video/hero.mp4';vid.load();
    var p=vid.play();if(p&&p.then)p.then(function(){playing('file')}).catch(function(){});
  }
  if(btn)btn.addEventListener('click',function(){
    var pause=btn.getAttribute('aria-pressed')!=='true';
    btn.setAttribute('aria-pressed',pause?'true':'false');
    btn.querySelector('.it').textContent=pause?'Riprendi video':'Pausa video';
    btn.querySelector('.en').textContent=pause?'Play video':'Pause video';
    if(box.getAttribute('data-kind')==='file'){pause?vid.pause():vid.play();}
    else if(frame){frame.contentWindow.postMessage(JSON.stringify({method:pause?'pause':'play'}),'https://player.vimeo.com');}
  });
  if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
