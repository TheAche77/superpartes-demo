/* Comparsa dolce allo scorrimento. Nessuna libreria. Rispetta prefers-reduced-motion. */
(function(){
  var H=document.documentElement;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(RM||!('IntersectionObserver' in window)) return;
  var els=[].slice.call(document.querySelectorAll('main section, main .wrap > h2'));
  els=els.filter(function(e){ if(e.closest('.hero')) return false; var r=e.getBoundingClientRect(); return r.top>window.innerHeight*0.9; });
  if(!els.length) return;
  H.classList.add('mood-js');
  els.forEach(function(e){ e.classList.add('mood-rv'); });
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('mood-in'); io.unobserve(en.target);} });
  },{rootMargin:'0px 0px -40px 0px',threshold:0});
  els.forEach(function(e){ io.observe(e); });
  /* sicurezza: se qualcosa resta nascosto (stampa, errori), mostralo */
  window.addEventListener('beforeprint',function(){ els.forEach(function(e){ e.classList.add('mood-in'); }); });
  setTimeout(function(){ els.forEach(function(e){ var r=e.getBoundingClientRect(); if(r.top<window.innerHeight&&r.bottom>0) e.classList.add('mood-in'); }); },2500);
})();
