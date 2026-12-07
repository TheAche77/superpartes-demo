(function(){
var H=document.documentElement;
var lang=localStorage.getItem('sp-lang')||'it';H.setAttribute('data-lang',lang);H.lang=lang;
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-toggle-lang]');if(b){lang=lang==='it'?'en':'it';localStorage.setItem('sp-lang',lang);H.setAttribute('data-lang',lang);H.lang=lang;render();}
  var m=e.target.closest('.menu-btn');if(m){var u=document.querySelector('.nav ul');u.classList.toggle('open');m.setAttribute('aria-expanded',u.classList.contains('open'));}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var u=document.querySelector('.nav ul.open'),m=document.querySelector('.menu-btn');if(u){u.classList.remove('open');m.setAttribute('aria-expanded','false');m.focus()}}});
var T={it:{cat:{all:'Tutte',mercati:'Mercati',economia:'Economia',global:'Mondo',lusso:'Moda & Design',immobiliare:'Immobiliare',firenze:'Firenze & Toscana',istituzioni:'BCE'},upd:'Ultimo aggiornamento',ago:'fa',min:'min',h:'h',now:'ora',sint:'Generata',model:'modello',fxt:'Cambi di riferimento BCE del'},
        en:{cat:{all:'All',mercati:'Markets',economia:'Economy',global:'World',lusso:'Fashion & Design',immobiliare:'Real estate',firenze:'Florence & Tuscany',istituzioni:'ECB'},upd:'Last updated',ago:'ago',min:'min',h:'h',now:'now',sint:'Generated',model:'model',fxt:'ECB reference rates of'}};
var D={news:null,sum:null,fx:null},filter='all';
function rome(iso,opt){try{return new Date(iso).toLocaleString(lang==='it'?'it-IT':'en-GB',Object.assign({timeZone:'Europe/Rome'},opt||{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}))}catch(e){return iso}}
function rel(iso){if(!iso)return'';var m=Math.round((Date.now()-new Date(iso))/60000),t=T[lang];if(m<1)return t.now;if(m<60)return m+' '+t.min+' '+t.ago;if(m<48*60)return Math.round(m/60)+' '+t.h+' '+t.ago;return rome(iso,{day:'2-digit',month:'short'})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(u){return fetch(u+'?t='+Math.floor(Date.now()/60000),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
var base=document.body.getAttribute('data-base')||'';
function refresh(){Promise.all([load(base+'data/news.json'),load(base+'data/summary.json'),load(base+'data/fx.json')]).then(function(r){D.news=r[0]||D.news;D.sum=r[1]||D.sum;D.fx=r[2]||D.fx;render()})}
function render(){
  var t=T[lang],n=D.news;
  document.querySelectorAll('[data-upd]').forEach(function(el){if(n)el.innerHTML=t.upd+': <b>'+rome(n.updated)+'</b> ('+rel(n.updated)+') · Europe/Rome'});
  var tr=document.querySelector('.ticker .track');
  if(tr&&n){var items=n.items.slice(0,30),h=items.map(function(i){return '<a href="'+esc(i.link)+'" target="_blank" rel="noopener"><b>'+esc(i.src.split(' · ')[0])+' · '+rel(i.time)+'</b>'+esc(i.t)+'</a>'}).join('');tr.innerHTML=h+h;tr.style.setProperty('--dur',Math.max(90,items.length*7)+'s')}
  var fx=document.querySelector('.fxbar .wrap');
  if(fx&&D.fx){var r=D.fx.rates;fx.innerHTML='<span>'+t.fxt+' '+esc(D.fx.date)+':</span>'+Object.keys(r).map(function(k){return '<span>EUR/'+k+' <b>'+r[k].toLocaleString(lang==='it'?'it-IT':'en-GB',{maximumFractionDigits:4})+'</b></span>'}).join('')+'<a href="'+D.fx.source_url+'" target="_blank" rel="noopener" style="color:#fff">Fonte: BCE</a>'}
  var tabs=document.querySelector('.tabs');
  if(tabs){
    if(tabs.getAttribute('data-l')!==lang){tabs.setAttribute('data-l',lang);
      tabs.innerHTML=Object.keys(t.cat).map(function(k){return '<button type="button" data-cat="'+k+'" aria-pressed="'+(k===filter)+'">'+t.cat[k]+'</button>'}).join('');
      tabs.onclick=function(e){var b=e.target.closest('button');if(b){filter=b.dataset.cat;render()}}}
    else{tabs.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.cat===filter))})}}
  var box=document.querySelector('[data-news]');
  if(box&&n){var lim=+box.getAttribute('data-news')||12,list=n.items.filter(function(i){return filter==='all'||i.cat===filter}).slice(0,lim);
    box.innerHTML=list.map(function(i){return '<article><a href="'+esc(i.link)+'" target="_blank" rel="noopener">'+esc(i.t)+'</a><div class="meta">'+esc(i.src)+' · '+(i.time?rome(i.time):'s.d.')+' · '+t.cat[i.cat]+'</div></article>'}).join('')}
  var s=document.querySelector('[data-sintesi]');
  if(s&&D.sum){s.innerHTML='<ol>'+D.sum.punti.map(function(p){return '<li>'+esc(p.testo.replace(/\s*\[[\d,\s]+\]\s*/g,' ').trim())+'<div class="f">'+p.fonti.map(function(f){return '<a href="'+esc(f.link)+'" target="_blank" rel="noopener">'+esc(f.src)+'</a>'}).join(' · ')+'</div></li>'}).join('')+'</ol><p class="f">'+t.sint+': '+rome(D.sum.generated)+' (Europe/Rome) · '+t.model+': '+esc(D.sum.model)+' · '+D.sum.n_titoli+' titoli analizzati</p>'}
}
refresh();setInterval(refresh,5*60*1000);setInterval(render,60*1000);
})();
(function(){var el=document.querySelector('[data-log]');if(!el)return;var q='?v='+Math.floor(Date.now()/6e4);
function f(u){return fetch(u+q).then(function(r){return r.json()}).catch(function(){return null})}
function tm(x){try{return new Date(x).toLocaleString(document.documentElement.dataset.lang==='en'?'en-GB':'it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' (Roma)'}catch(e){return x}}
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
Promise.all([f('data/news.json'),f('data/summary.json'),f('data/rejects.json')]).then(function(a){var n=a[0],s=a[1],r=a[2],h='<ul>';
if(n){var ok=(n.feeds||[]).filter(function(x){return x.ok}).length;h+='<li>Notizie / News: <b>'+tm(n.updated)+'</b> · '+(n.items||[]).length+' · feed '+ok+'/'+(n.feeds||[]).length+'</li>';
(n.feeds||[]).filter(function(x){return !x.ok}).forEach(function(x){h+='<li class="muted">Feed KO: '+e(x.src)+' ('+e(x.err)+')</li>'})}
if(s)h+='<li>Sintesi / Briefing: <b>'+tm(s.generated)+'</b> · '+e(s.model)+' · '+(s.punti||[]).length+'</li>';
if(r){h+='<li>Filtro qualità / Quality filter: <b>'+tm(r.generated)+'</b> · scarti / rejected: <b>'+r.n+'</b></li>';(r.scarti||[]).slice(0,8).forEach(function(x){h+='<li class="muted">'+e(x.tipo)+': '+e(x.motivo)+' — '+e(x.t||x.testo||'').slice(0,120)+'</li>'})}
el.innerHTML=h+'</ul>'})})();
