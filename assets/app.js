var ICO_PAUSE='<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><rect x="3" y="2" width="3.2" height="12"/><rect x="9.8" y="2" width="3.2" height="12"/></svg>';
var ICO_PLAY='<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';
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
function refresh(){Promise.all([load(base+'data/news.json'),load(base+'data/summary.json'),load(base+'data/fx.json'),document.querySelector('[data-meteo]')?load(base+'data/weather.json'):null]).then(function(r){D.news=r[0]||D.news;D.sum=r[1]||D.sum;D.fx=r[2]||D.fx;D.w=r[3]||D.w;render()})}
var WMO={0:['sereno','clear'],1:['quasi sereno','mostly clear'],2:['poco nuvoloso','partly cloudy'],3:['nuvoloso','cloudy'],45:['nebbia','fog'],48:['nebbia','fog'],51:['pioviggine','drizzle'],53:['pioviggine','drizzle'],55:['pioviggine','drizzle'],61:['pioggia debole','light rain'],63:['pioggia','rain'],65:['pioggia forte','heavy rain'],71:['neve debole','light snow'],73:['neve','snow'],75:['neve forte','heavy snow'],80:['rovesci','showers'],81:['rovesci','showers'],82:['rovesci forti','heavy showers'],95:['temporale','thunderstorm'],96:['temporale','thunderstorm'],99:['temporale','thunderstorm']};
var guest=(function(){var v=null;try{var q=new URLSearchParams(location.search).get('ospite');if(q!==null){v=q.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' ]/g,'').replace(/\s+/g,' ').trim().slice(0,30);if(v)sessionStorage.setItem('sp_ospite',v);else sessionStorage.removeItem('sp_ospite')}else v=sessionStorage.getItem('sp_ospite')}catch(e){}return v||''})();
function hello(t){var g=document.querySelector('[data-greet]');if(!g)return;var it=lang==='it';
  var h=+new Date().toLocaleString('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',hour12:false});
  var w=h>=4&&h<13?(it?'Buongiorno':'Good morning'):h>=13&&h<18?(it?'Buon pomeriggio':'Good afternoon'):(it?'Buonasera':'Good evening');
  g.textContent=w+(guest?' '+guest:'');
  var d=document.querySelector('[data-today]');if(d){var s=new Date().toLocaleDateString(it?'it-IT':'en-GB',{timeZone:'Europe/Rome',weekday:'long',day:'numeric',month:'long',year:'numeric'});d.textContent=(it?'Oggi è ':'Today is ')+s}
  var m=document.querySelector('[data-meteo]');
  if(m&&D.w&&D.w.current){var c=D.w.current,k=WMO[c.weather_code]||['',''];
    m.textContent=Math.round(c.temperature_2m)+' °C, '+(it?k[0]:k[1])}
  var u=document.querySelector('[data-usd]');
  if(u&&D.fx&&D.fx.rates&&D.fx.rates.USD){u.textContent=D.fx.rates.USD.toLocaleString(it?'it-IT':'en-GB',{minimumFractionDigits:2,maximumFractionDigits:4})+' $'}
}
var TS={bound:false};
function ticker(){
  var box=document.querySelector('.tstrip'),tr=document.querySelector('.t-track');
  if(!box||!tr)return;
  var it=lang==='it', parts=[];
  if(D.news&&D.news.items&&D.news.items.length){
    D.news.items.slice(0,15).forEach(function(x){
      parts.push('<a class="t-n" href="'+esc(x.link)+'" target="_blank" rel="noopener"><span class="t-meta">'+esc(x.src.split(' · ')[0])+' · '+rel(x.time)+'</span> '+esc(x.t)+'</a>');
    });
  }
  if(D.fx&&D.fx.rates){
    var r=D.fx.rates, dt=new Date(D.fx.date+'T12:00:00Z').toLocaleDateString(it?'it-IT':'en-GB',{day:'numeric',month:'long'});
    var rates=['USD','GBP','CHF','JPY'].filter(function(k){return r[k]}).map(function(k){return '1 € = '+r[k].toLocaleString(it?'it-IT':'en-GB',{maximumFractionDigits:4})+' '+k}).join(' · ');
    var bce=D.fx.source_url||'https://www.ecb.europa.eu/';
    parts.push('<span class="t-fx">'+(it?'Cambi BCE del ':'ECB rates of ')+esc(dt)+' · '+rates+' · <a href="'+esc(bce)+'" target="_blank" rel="noopener">'+(it?'Fonte: BCE':'Source: ECB')+'</a></span>');
  }
  if(!parts.length)return;
  var html=parts.join('<span class="t-dot" aria-hidden="true"> · </span>');
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  tr.innerHTML=rm?html:html+html;
  tr.style.setProperty('--tdur', Math.max(50, Math.min(80, parts.length*5))+'s');
  if(!rm){var n=tr.querySelectorAll('a, .t-fx'); n.forEach(function(el,i){if(i>=parts.length){el.setAttribute('aria-hidden','true'); if(el.tagName==='A')el.setAttribute('tabindex','-1')}})}
  if(!TS.bound){TS.bound=true;
    var pb=box.querySelector('.t-p'), held=false;
    function setP(p){box.classList.toggle('paused',p);pb.innerHTML=p?ICO_PLAY:ICO_PAUSE;pb.setAttribute('aria-pressed',String(p));pb.setAttribute('aria-label',p?'Riprendi lo scorrimento':'Metti in pausa lo scorrimento')}
    if(rm){setP(true);pb.hidden=true}else setP(false);
    pb.addEventListener('click',function(){held=!held;setP(held)});
    box.addEventListener('mouseenter',function(){if(!rm)setP(true)});
    box.addEventListener('mouseleave',function(){if(!rm&&!held)setP(false)});
    box.addEventListener('touchstart',function(){setP(true)},{passive:true});
  }
}
function render(){
  var t=T[lang],n=D.news;
  document.querySelectorAll('[data-upd]').forEach(function(el){if(n)el.innerHTML=t.upd+': <b>'+rome(n.updated)+'</b> ('+rel(n.updated)+') · Europe/Rome'});
  ticker();
  hello(t);
  var tabs=document.querySelector('.tabs');
  if(tabs){
    if(tabs.getAttribute('data-l')!==lang){tabs.setAttribute('data-l',lang);
      tabs.innerHTML=Object.keys(t.cat).map(function(k){return '<button type="button" data-cat="'+k+'" aria-pressed="'+(k===filter)+'">'+t.cat[k]+'</button>'}).join('');
      tabs.onclick=function(e){var b=e.target.closest('button');if(b){filter=b.dataset.cat;render()}}}
    else{tabs.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.cat===filter))})}}
  var box=document.querySelector('[data-news]');
  if(box&&n){var lim=+box.getAttribute('data-news')||12,list;
    if(box.hasAttribute('data-top')){list=[];['mercati','economia','firenze','global','immobiliare'].forEach(function(c){if(list.length<lim){var x=n.items.filter(function(i){return i.cat===c&&i.d})[0];if(x)list.push(x)}})}
    else list=n.items.filter(function(i){return filter==='all'||i.cat===filter}).slice(0,lim);
    box.innerHTML=list.map(function(i){return '<article><a href="'+esc(i.link)+'" target="_blank" rel="noopener">'+esc(i.t)+'</a>'+(i.d?'<p class="dsc">'+esc(i.d)+'</p>':'')+'<div class="meta">'+esc(i.src)+' · '+(i.time?rome(i.time):'s.d.')+' · '+t.cat[i.cat]+'</div></article>'}).join('')}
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
(function(){var bar=document.querySelector('.mkt');if(!bar)return;var tr=bar.querySelector('.mk-track'),lab=bar.querySelector('[data-mk-lab]'),pb=bar.querySelector('.mk-p');
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function it(){return document.documentElement.getAttribute('data-lang')!=='en'}
function nf(v,d){return v.toLocaleString(it()?'it-IT':'en-GB',{minimumFractionDigits:d,maximumFractionDigits:d})}
function spark(a,up){if(!a||a.length<2)return'';var mn=Math.min.apply(0,a),mx=Math.max.apply(0,a),r=mx-mn||1;return '<svg viewBox="0 0 44 18" aria-hidden="true"><polyline fill="none" stroke="'+(up?'#7fd49a':'#ff9b94')+'" stroke-width="1.6" points="'+a.map(function(v,i){return (i*44/(a.length-1)).toFixed(1)+','+(16-(v-mn)/r*14).toFixed(1)}).join(' ')+'"/></svg>'}
function setP(p){bar.classList.toggle('paused',p);pb.innerHTML=p?ICO_PLAY:ICO_PAUSE;pb.setAttribute('aria-pressed',String(p));pb.setAttribute('aria-label',p?'Riprendi lo scorrimento degli indici':'Metti in pausa lo scorrimento degli indici')}
var held=false;
pb.addEventListener('click',function(){held=!held;setP(held)});
bar.addEventListener('mouseenter',function(){if(!rm)setP(true)});
bar.addEventListener('mouseleave',function(){if(!rm&&!held)setP(false)});
bar.addEventListener('touchstart',function(){setP(true)},{passive:true});
if(rm){pb.hidden=true}
(function(go){if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',function(){setTimeout(go,300)})})(function(){fetch('data/markets.json?v='+Math.floor(Date.now()/6e4)).then(function(r){return r.ok?r.json():null}).then(function(d){
 if(!d||!d.items||!d.items.length)return;var L=d.items.slice();for(var i=L.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=L[i];L[i]=L[j];L[j]=t}
 var h=L.map(function(x){var p=x.change_pct,cls=p==null?'mk-na':p>=0?'mk-up':'mk-dn',pill=p==null?(it()?'var. n.d.':'chg n/a'):(p>=0?'+':'−')+nf(Math.abs(p),2)+'%';
  return '<a class="mk-i" href="'+e(x.source_url)+'" target="_blank" rel="noopener" title="'+e(x.name)+(x.stale?' (dato precedente)':'')+'"><b>'+e(x.name)+'</b><span class="mk-v">'+nf(x.value,2)+'</span><span class="mk-pill '+cls+'">'+pill+'</span></a>'}).join('');
 tr.innerHTML=rm?h:h+h;tr.style.setProperty('--mkdur',Math.max(40,Math.min(60,L.length*4.5))+'s');
 if(rm)tr.querySelectorAll('a').forEach(function(a,i){});else tr.querySelectorAll('a').forEach(function(a,i){if(i>=L.length){a.setAttribute('tabindex','-1');a.setAttribute('aria-hidden','true')}});
 var u=new Date(d.updated).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'});
 lab.textContent=(it()?'Dati ritardati · Yahoo Finance · agg. ':'Delayed data · Yahoo Finance · upd. ')+u+(it()?' · Solo informativo, non è consulenza finanziaria':' · For information only, not financial advice');bar.hidden=false}).catch(function(){})});
})();
