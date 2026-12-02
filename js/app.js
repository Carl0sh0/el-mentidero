/* El Mentidero · Funcionamiento de la web. Los contenidos están en datos/noticias.js */
var DATA = window.EL_MENTIDERO || {};
/* Página propia de una noticia (noticia/<id>.html): el cuerpo lleva data-articulo y las rutas se miden desde noticia/. */
var PAGE = document.body.getAttribute('data-articulo') || '', BASE = PAGE ? '../' : '';
function aurl(id){ return (PAGE ? '' : 'noticia/')+id+'.html'; }
(function(){
'use strict';

/* ========== CONFIGURACIÓN ========== */
var CONFIG = {
  youtubeChannelId: '',                       // ID del canal ("UC..."): activa la señal real
  youtubeChannelUrl: 'https://www.youtube.com/',
  tz: 'Europe/Madrid'
};

/* ========== UTILIDADES ========== */
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function safe(fn,n){try{fn()}catch(e){if(window.console)console.error('[El Mentidero] '+n,e)}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n,d){d=d||0;var s=Math.abs(n).toFixed(d).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return (n<0?'−':'')+s.join(',')}
function rich(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}
function norm(s){return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var I = {
  check:'<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  play:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  pause:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
  mute:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2"/></svg>',
  vol:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  fs:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  vplay:'<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
};

/* ========== IMÁGENES (Wikimedia Commons, licencia libre) ========== */
var IMG = DATA.imagenes;
function imgInfo(key){ return IMG[key] || null; }
function credit(i){ return ' Foto: <a href="'+esc(i.url)+'" target="_blank" rel="noopener">'+esc(i.autor)+'</a> · '+esc(i.licencia); }
function hydrate(root){
  $$('.ph[data-img]:not([data-done])', root||document).forEach(function(ph){
    ph.setAttribute('data-done','1');
    var info = imgInfo(ph.getAttribute('data-img'));
    if(!info){ ph.classList.add('loaded','failed'); return; }
    var img = new Image();
    img.alt = ph.getAttribute('data-alt') || '';
    img.decoding = 'async'; img.loading = 'lazy';
    if(ph.getAttribute('data-pos')) img.style.objectPosition = ph.getAttribute('data-pos');
    img.onload = function(){ img.classList.add('ok'); ph.classList.add('loaded'); };
    img.onerror = function(){ ph.classList.add('loaded','failed'); };
    img.src = BASE+info.f;
    ph.appendChild(img);
    var fig = ph.closest('figure'), cr = fig && fig.querySelector('.credit');
    if(cr) cr.innerHTML = credit(info);
  });
}
function bgImage(el,key){ var info = imgInfo(key); if(info) el.style.backgroundImage = 'url("'+BASE+info.f+'")'; }

/* ========== FUENTES ========== */
var SRC = DATA.fuentes;

/* ========== NOTICIAS ========== */
var SC = {politica:'#1B365D',congreso:'#7A4E9E',economia:'#2E6B4F',autonomias:'#A0661B',datos:'#2B6CB0'};
var ARTICLES = DATA.noticias;
var byId = {}; ARTICLES.forEach(function(a){ byId[a.id] = a; });
var HOME = DATA.portada;
var ROWS = ['politica','congreso','economia','autonomias'];
var SECTIONS = {portada:'Portada',politica:'Política',congreso:'Congreso',economia:'Economía',autonomias:'Autonomías',datos:'Hemeroteca y Datos',videos:'Vídeos'};

var PARTIES = DATA.partidos;
var PBY = {}; PARTIES.forEach(function(p){ PBY[p.id] = p; });
var BLOCS = DATA.bloques;

var TICKER = DATA.ultimaHora;
var LIVE = DATA.minuto;
var AGENDA = DATA.agenda;
var LOWER = DATA.rotulos;

var EXAMS = DATA.examenes;

var VIDEOS = DATA.videos;

function srcItems(keys){ return keys.map(function(k){ var s = SRC[k]; return '<li><span class="org">'+esc(s.o)+'</span><a href="'+s.u+'" target="_blank" rel="noopener">'+esc(s.t)+'</a></li>'; }).join(''); }
/* ========== CIFRAS CON FICHA ========== */
var CIF = DATA.cifras || {};
var EST = {oficial:'Dato oficial', provisional:'Oficial provisional', calculo:'Cálculo de la redacción', atribuido:'Información atribuida'};
function cifra(id){
  if(CIF[id] && id.charAt(0)!=='_') return CIF[id];
  var m = /^(esc|pct|dif)_(\w+)$/.exec(id); if(!m) return null;
  var p = PARTIES.filter(function(x){ return x.id===m[2]; })[0]; if(!p) return null;
  var b = CIF._esc || {}, o = {per:b.per, src:b.src, est:b.est, ok:b.ok, dir:b.dir, via:b.via};
  if(m[1]==='esc'){ o.v = String(p.s); o.u = 'escaños de '+p.n; o.q = 'Diputados que obtiene '+p.n+' en el Congreso'; }
  else if(m[1]==='pct'){ o.v = fmt(p.p,2)+' %'; o.u = 'de los votos, '+p.n; o.q = 'Porcentaje de voto de '+p.n; }
  else { if(p.d===null) return null; o.v = (p.d>0?'+':'−')+Math.abs(p.d); o.u = 'escaños de '+p.n+' respecto a 2023'; o.q = 'Diferencia de escaños frente a las elecciones de 2023'; }
  return o;
}
var DTF = new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
var DF = new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'});
function fdate(s){ if(!s) return ''; try{ return s.length<=10 ? DF.format(new Date(s+'T12:00:00Z')) : DTF.format(new Date(s)).replace(',',' a las'); }catch(e){ return s; } }
function cifBtn(id, from, label){ var c = cifra(id); if(!c) return esc(id); return '<button type="button" class="cifra" data-cifra="'+id+'"'+(from?' data-from="'+from+'"':'')+' aria-label="'+esc(c.v+' '+(c.u||'')+'. Ver la ficha del dato')+'">'+esc(label||c.v)+'</button>'; }
function richC(s, from){ return rich(s).replace(/\{\{(\w+)\}\}/g, function(_,id){ return cifBtn(id, from); }); }
function plainC(s){ return String(s).replace(/\{\{(\w+)\}\}/g, function(_,id){ var c = cifra(id); return c ? c.v : ''; }); }
function cifrasDe(a){
  var ids = [], seen = {};
  function add(id){ if(id && !seen[id] && cifra(id)){ seen[id] = 1; ids.push(id); } }
  (a.stats||[]).forEach(function(s){ add(s.k); });
  a.body.join(' ').replace(/\{\{(\w+)\}\}/g, function(_,id){ add(id); });
  return ids;
}
function checkLine(c){
  if(c.est==='calculo') return '<span class="chk-ok">Calculado por la redacción</span> el '+esc(fdate(c.ok))+'.';
  if(c.dir) return '<span class="chk-ok">✓ Cotejado en la fuente oficial</span> el '+esc(fdate(c.ok))+'.';
  var via = (c.via||[]).map(function(k){ return SRC[k] ? esc(SRC[k].t.split(' · ')[0]) : ''; }).filter(Boolean);
  if(c.est==='atribuido') return 'No es un dato oficial: lo afirma la fuente citada. Recogido el '+esc(fdate(c.ok))+'.';
  return '<span class="chk-no">Pendiente de cotejo directo</span> con la fuente oficial. '+(via.length ? 'Tomado de '+via.join(', ')+' el ' : 'Registrado el ')+esc(fdate(c.ok))+'.';
}
function openCifra(id, from){
  var c = cifra(id); if(!c) return;
  var s = SRC[c.src];
  var deps = (c.de||[]).map(function(d){ return cifBtn(d, from, (cifra(d)||{}).v+' · '+((cifra(d)||{}).u||'')); }).join('');
  openModal('<div class="m-eyebrow">Ficha del dato</div>'+
    '<div class="ficha-v" id="modalTitle">'+esc(c.v)+'</div><p class="ficha-u">'+esc(c.u||'')+'</p>'+
    '<div class="m-body"><dl class="ficha">'+
      '<dt>Qué mide</dt><dd>'+esc(c.q||'')+'</dd>'+
      (c.per ? '<dt>Periodo</dt><dd>'+esc(c.per)+'</dd>' : '')+
      '<dt>Tipo</dt><dd><span class="est est-'+c.est+'">'+esc(EST[c.est]||c.est)+'</span></dd>'+
      (s ? '<dt>Fuente</dt><dd><a href="'+s.u+'" target="_blank" rel="noopener">'+esc(s.t)+'</a></dd>' : '')+
      (c.m ? '<dt>Método</dt><dd>'+esc(c.m)+'</dd>' : '')+
      (deps ? '<dt>Calculado con</dt><dd><div class="cdeps">'+deps+'</div></dd>' : '')+
      '<dt>Comprobación</dt><dd>'+checkLine(c)+'</dd>'+
    '</dl></div>'+
    '<div class="m-foot">'+(from?'<button type="button" class="back-btn" data-article="'+from+'">← Volver a la noticia</button>':'<span></span>')+'<span>Si ves un error, avísanos: lo corregimos y lo explicamos.</span></div>');
}
function datosHTML(a){
  var ids = cifrasDe(a); if(!ids.length) return '';
  var dir = ids.filter(function(id){ var c = cifra(id); return c.dir || c.est==='calculo'; }).length;
  return '<div class="reader-datos"><h4>Los datos de esta noticia</h4><p>'+ids.length+' cifras con ficha · '+dir+' cotejadas o calculadas por la redacción · '+(ids.length-dir)+((ids.length-dir)===1?' pendiente':' pendientes')+' de cotejo directo. Toca cualquiera para ver de dónde sale.</p><ul class="cflist">'+
    ids.map(function(id){ var c = cifra(id); return '<li><b>'+esc(c.v)+'</b><span>'+esc(c.u||'')+'</span><i class="'+(c.dir||c.est==='calculo'?'chk-ok':'chk-no')+'">'+(c.dir||c.est==='calculo'?'✓':'Pendiente')+'</i>'+
      '<button type="button" class="stretch" data-cifra="'+id+'" data-from="'+a.id+'" aria-label="'+esc(c.v+' '+(c.u||'')+'. Ver ficha')+'"></button></li>'; }).join('')+'</ul></div>';
}
var LEVELS = '<div class="levels"><div><b class="n">1</b><span><strong>Dato oficial</strong>, con enlace a la fuente primaria.</span></div><div><b class="n">2</b><span><strong>Oficial provisional</strong>: avances y escrutinios que aún pueden cambiar.</span></div><div><b class="n">3</b><span><strong>Cálculo de la redacción</strong>, con el método y los datos de partida a la vista.</span></div><div><b class="n">4</b><span><strong>Información atribuida</strong>, siempre con «según».</span></div></div>';
/* Correcciones: salen solas de los apartados «## Corrección» de las noticias */
function correccionesList(){
  var out = [];
  ARTICLES.forEach(function(a){
    var i = a.body.indexOf('## Corrección'); if(i<0) return;
    var txt = []; for(var j=i+1; j<a.body.length && a.body[j].indexOf('## ')!==0; j++) txt.push(plainC(a.body[j]));
    out.push({a:a, t:txt.join(' ')});
  });
  return out;
}
function correccionesHTML(){
  var l = correccionesList();
  if(!l.length) return '<p>No hay correcciones registradas.</p>';
  return '<p>Cuando nos equivocamos, lo corregimos en la noticia y lo contamos aquí, con fecha, hora y motivo.</p><ul class="srclist">'+l.map(function(c){ return '<li><span class="org">'+esc(c.a.kicker)+'</span><span><a href="'+aurl(c.a.id)+'">'+esc(c.a.title)+'</a><br><small>'+esc(c.t)+'</small></span></li>'; }).join('')+'</ul>';
}
function cifrasResumen(){
  var ids = Object.keys(CIF).filter(function(k){ return k.charAt(0)!=='_'; });
  var cot = ids.filter(function(k){ return CIF[k].dir; }).length, calc = ids.filter(function(k){ return CIF[k].est==='calculo'; }).length;
  return {total:ids.length, cot:cot, calc:calc, pend:ids.length-cot-calc, fuentes:Object.keys(SRC).length, corr:correccionesList().length};
}
function metodoHTML(){
  var r = cifrasResumen();
  return '<p>En El Mentidero no te pedimos que nos creas: <strong>cada número se puede comprobar</strong> con un toque.</p>'+
    '<div class="proof-mini"><div><b>'+r.total+'</b><span>cifras con ficha</span></div><div><b>'+r.cot+'</b><span>cotejadas en la fuente oficial</span></div><div><b>'+r.calc+'</b><span>cálculos propios con su método</span></div><div><b>'+r.pend+'</b><span>pendientes de cotejo, y lo decimos</span></div></div>'+
    '<h3>1. Cada cifra, su ficha</h3><p>Toca cualquier número subrayado: verás qué mide, de qué periodo es, la fuente oficial con su enlace, si es definitivo o provisional y cuándo lo comprobamos.</p>'+
    '<h3>2. Cotejo automático con la fuente</h3><p>Un programa descarga los documentos oficiales (SEPE, Seguridad Social, Ministerios…) y compara cada cifra con lo que publicamos. Si no coincide, se revisa y se corrige. Si sale un dato nuevo, nos avisa.</p>'+
    '<h3>3. Cuatro tipos de dato, siempre a la vista</h3>'+LEVELS+
    '<h3>4. Corregimos en público</h3>'+correccionesHTML()+
    '<h3>5. Lo que nunca hacemos</h3><ul><li>Inventar citas, cifras o firmas.</li><li>Usar fotos sin licencia o generadas.</li><li>Tratar distinto a unos partidos que a otros.</li><li>Publicar sin fuente: si no está comprobado, no sale, o sale atribuido.</li></ul>';
}
var PAGES = {
  principios:{e:'El periódico',t:'Principios editoriales',h:'<ul><li><strong>Dato antes que relato.</strong> Cada cifra, con fuente y fecha.</li><li><strong>Información separada de opinión.</strong></li><li><strong>Mismo nivel de exigencia</strong> para todos los partidos.</li><li><strong>Correcciones visibles</strong>, con hora y motivo.</li><li><strong>Imágenes reales</strong>, nunca generadas o manipuladas.</li></ul>'},
  estilo:{e:'El periódico',t:'Libro de estilo y verificación',h:'<p>Cada dato se clasifica en cuatro niveles:</p>'+LEVELS},
  metodologia:{e:'Verificación',t:'Fuentes y metodología',h:LEVELS+'<h3>Fuentes de referencia</h3><ul class="srclist">'+srcItems(['interior','jec','ce','bde','ine','airef','hac','congreso'])+'</ul>'},
  redaccion:{e:'El periódico',t:'Redacción',h:'<p>Política, Congreso, Economía, Autonomías, Unidad de Datos y Vídeo. La Unidad de Datos revisa cada cifra antes de publicarla.</p>'},
  correcciones:{e:'El periódico',t:'Fe de errores',h:correccionesHTML()},
  metodo:{e:'El periódico',t:'Cómo trabajamos',h:metodoHTML()},
  legal:{e:'Legal',t:'Aviso legal',h:'<p>Titular: [Sociedad editora] · NIF: [pendiente] · Domicilio: [pendiente].</p>'},
  privacidad:{e:'Legal',t:'Privacidad',h:'<p><strong>Boletín.</strong> Usamos tu correo solo para enviarte el boletín. Puedes darte de baja en cualquier envío.</p><p><strong>Comentarios y propuestas.</strong> Guardamos el texto, la fecha y tu identificador de cuenta para moderarlo y publicarlo junto a tu nombre de perfil. Un comentario político puede revelar tu ideología: solo lo publicamos con tu consentimiento expreso, que puedes retirar pidiendo que lo borremos.</p><p>Responsable: [Sociedad editora] · Contacto de privacidad: [correo].</p>'},
  normas:{e:'Participación',t:'Normas de participación',h:'<ul><li><strong>Moderación previa.</strong> Ningún comentario se publica sin revisión.</li><li><strong>Respeto.</strong> No publicamos insultos, amenazas, discursos de odio ni ataques personales.</li><li><strong>Datos, no bulos.</strong> Si aportas una cifra, di de dónde sale.</li><li><strong>Nada de datos personales</strong> de terceros (teléfonos, direcciones, etc.).</li><li><strong>Denuncia</strong> lo que incumpla estas normas con el botón de cada comentario. Lo revisamos y, si procede, lo retiramos.</li><li>Tu comentario se publica con tu <strong>nombre de perfil</strong>. Puedes pedir que lo borremos en [correo].</li></ul>'},
  contacto:{e:'Legal',t:'Contacto',h:'<p>Redacción: [correo] · Correcciones: [correo] · Publicidad: [correo]</p>'},
  creditos:{e:'El periódico',t:'Créditos de las fotos',h:'<p>Fotos con licencia libre o de uso libre citando la fuente. Pulsa en cada una para ver su ficha y su licencia.</p><ul class="srclist">'+Object.keys(IMG).map(function(k){ var i = IMG[k], a = ARTICLES.filter(function(x){ return x.img===k; })[0]; return '<li><span class="org">'+esc(i.licencia)+'</span><a href="'+esc(i.url)+'" target="_blank" rel="noopener">'+esc(a ? a.alt : k)+' · '+esc(i.autor)+'</a></li>'; }).join('')+'</ul>'},
  indicadores:{e:'En datos',t:'Fuentes de los datos',h:'<ul class="srclist">'+
    '<li><span class="org">BdE</span><a href="'+SRC.bde.u+'" target="_blank" rel="noopener">Deuda: '+esc((cifra('deuda_pib')||{}).v||'100,3 %')+' del PIB (sept. 2026). Serie: 103,2 % (3T 2025), 101,4 % (2T 2026)</a></li>'+
    '<li><span class="org">INE</span><a href="'+SRC.ine11.u+'" target="_blank" rel="noopener">IPC: '+esc((cifra('ipc_nov')||{}).v||'4,1 %')+' interanual (nov. 2026, avance). Objetivo del BCE: 2 %</a></li>'+
    '<li><span class="org">Interior</span><a href="'+SRC.interior.u+'" target="_blank" rel="noopener">Participación provisional del 29-N: '+esc((cifra('e_part')||{}).v||'79,52 %')+'</a></li>'+
    '<li><span class="org">Hacienda</span><a href="'+SRC.hac.u+'" target="_blank" rel="noopener">Techo de gasto 2027: '+esc((cifra('techo')||{}).v||'226.032 M€')+' (+6,6 %)</a></li></ul>'}
};

/* ========== PLANTILLAS ========== */
function ph(img,w,alt,pos){ return '<div class="ph" data-img="'+img+'" data-w="'+w+'" data-alt="'+esc(alt)+'"'+(pos?' data-pos="'+pos+'"':'')+'><span class="ph-label">'+esc(alt)+'</span></div>'; }
function foto(a){ return !!(a.img && IMG[a.img]); }
function media(a,w){ return foto(a) ? ph(a.img,w,a.alt,a.pos) : !a.fig ? ph(a.img,w,a.alt,a.pos) : '<div class="ph fig loaded'+(a.fig.lt?' lt':'')+'" style="--c:'+SC[a.sec[0]]+'" role="img" aria-label="'+esc(a.fig.n+' · '+a.fig.l)+'"><b>'+esc(a.fig.n)+'</b><span>'+esc(a.fig.l)+'</span></div>'; }
var MES = {ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,sept:8,oct:9,nov:10,dic:11};
function ts(a){ var m = a.time.match(/(\d+) ([a-z]+)\.? (\d{4})(?: · (\d\d):(\d\d))?/); return m ? new Date(+m[3],MES[m[2]],+m[1],+(m[4]||0),+(m[5]||0)).getTime() : 0; }
function byDate(x,y){ return ts(y)-ts(x); }
function tag(a){ return '<span class="tag"><i style="background:'+SC[a.sec[0]]+'"></i>'+esc(a.kicker)+(a.arch ? ' · Archivo' : '')+'</span>'; }
/* Fecha de hoy y de ayer en Madrid, con el formato de los datos («2 dic. 2026») */
var MES_C = ['ene','feb','mar','abr','may','jun','jul','ago','sept','oct','nov','dic'];
function dayLabel(d){ var p = {}; new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Madrid',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d).forEach(function(x){ p[x.type] = x.value; }); return p.day+' '+MES_C[p.month-1]+'. '+p.year; }
var HOY = dayLabel(new Date()), AYER = dayLabel(new Date(Date.now()-864e5));
function when(t){ var p = t.split(' · '); var d = p[0]===HOY ? 'Hoy' : p[0]===AYER ? 'Ayer' : p[0].replace(/ \d{4}$/,''); return d + (p[1] ? ' · '+p[1] : ''); }
function readMin(a){ return Math.max(1, Math.round(a.body.join(' ').split(/\s+/).length/200)) + ' min'; }
function heroHTML(a){
  return '<article class="hero">'+media(a,1280)+
    '<div class="hero-over">'+tag(a)+
      '<h2 class="hero-t"><a class="stretch" href="'+aurl(a.id)+'">'+esc(a.title)+'</a></h2>'+
      '<div class="hero-meta"><span>'+esc(a.by)+' · '+esc(when(a.time))+'</span><button type="button" class="seal" data-seal="'+a.id+'">'+I.check+' '+a.src.length+' fuentes'+(cifrasDe(a).length ? ' · '+cifrasDe(a).length+' datos' : '')+'</button></div>'+
    '</div></article>';
}
function cardHTML(a){
  return '<article class="card"><figure>'+media(a,600)+'</figure>'+
    '<div class="card-b">'+tag(a)+'<h3 class="card-t"><a class="stretch" href="'+aurl(a.id)+'">'+esc(a.title)+'</a></h3><span class="card-m">'+esc(when(a.time))+'</span></div></article>';
}
function resultsTable(){
  return '<table class="res"><thead><tr><th>Partido</th><th>Escaños</th><th>Votos</th><th>Dif.</th></tr></thead><tbody>'+
    PARTIES.slice().sort(function(a,b){ return b.s-a.s || b.p-a.p; }).map(function(p){
      return '<tr><td><span class="dot" style="background:'+p.c+'"></span>'+esc(p.n)+'</td><td class="s">'+p.s+'</td><td>'+fmt(p.p,2)+' %</td><td class="'+(p.d>0?'up':'')+'">'+(p.d===null?'—':(p.d>0?'+':'−')+Math.abs(p.d))+'</td></tr>';
    }).join('')+'</tbody></table><p class="res-note">Escrutinio provisional al 99,99 %. «—»: sin candidatura equivalente en 2023.</p>';
}
function bodyHTML(a){
  var out = '', list = [];
  function flush(){ if(list.length){ out += '<ul class="figs">'+list.join('')+'</ul>'; list = []; } }
  a.body.forEach(function(p){
    if(p.indexOf('- ')===0){ list.push('<li>'+richC(p.slice(2), a.id)+'</li>'); return; }
    flush();
    if(p==='[[resultados]]') out += resultsTable();
    else if(p.indexOf('## ')===0) out += '<h3>'+esc(p.slice(3))+'</h3>';
    else out += '<p>'+richC(p, a.id)+'</p>';
  });
  flush(); return out;
}
function gaugeSVG(have,need){
  function pt(t,r){ var a = Math.PI*(1-t); return (60+r*Math.cos(a)).toFixed(1)+' '+(56-r*Math.sin(a)).toFixed(1); }
  var R = 44, f = Math.min(have/350,1), n = need/350, col = have>=need ? '#2E6B4F' : '#B4A99A';
  var m1 = pt(n,R-9).split(' '), m2 = pt(n,R+9).split(' ');
  return '<svg class="gauge" viewBox="0 0 120 66" role="img" aria-label="'+have+' escaños de '+need+' necesarios">'+
    '<path d="M'+pt(0,R)+' A'+R+' '+R+' 0 0 1 '+pt(1,R)+'" fill="none" stroke="#EFEDE7" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M'+pt(0,R)+' A'+R+' '+R+' 0 0 1 '+pt(f,R)+'" fill="none" stroke="'+col+'" stroke-width="10" stroke-linecap="round"/>'+
    '<line x1="'+m1[0]+'" y1="'+m1[1]+'" x2="'+m2[0]+'" y2="'+m2[1]+'" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>'+
    '<text x="60" y="52" text-anchor="middle" class="g-t">'+have+'/'+need+'</text><text x="60" y="64" text-anchor="middle" class="g-s">ESCAÑOS</text></svg>';
}

/* ========== PORTADA Y SECCIONES ========== */
var current = 'portada';
function renderFeed(sec){
  var home = (sec==='portada'||sec==='videos');
  var list = home ? HOME.map(function(id){ return byId[id]; }) : ARTICLES.filter(function(a){ return a.sec.indexOf(sec)>-1 && (sec==='datos' || !a.arch); }).sort(byDate);
  if(!list.length) list = HOME.map(function(id){ return byId[id]; });
  var h = list[0];
  $('#hero').innerHTML = heroHTML(h);
  $('#stats').innerHTML = (h.stats||[]).map(function(s){
    var inner = '<b>'+esc(s.v)+'</b><span>'+esc(s.l)+'</span><em class="pill '+s.c+'">'+esc(s.p)+'</em>';
    return s.k && cifra(s.k) ? '<button type="button" class="stat is-cifra" data-cifra="'+s.k+'" aria-label="'+esc(s.v+' '+s.l+'. Ver la ficha del dato')+'">'+inner+'</button>' : '<div class="stat">'+inner+'</div>';
  }).join('');
  $('#stats').hidden = !h.stats;
  $('#grid').innerHTML = list.slice(1).map(cardHTML).join('');
  var pr = $('#proof');
  if(pr){
    pr.hidden = sec!=='portada';
    if(!pr.innerHTML){
      var r = cifrasResumen();
      var item = function(n, t){ return '<button type="button" class="proof-i" data-open="metodo"><b>'+n+'</b><span>'+t+'</span></button>'; };
      pr.innerHTML = '<div class="proof-h"><span>Por qué fiarte de El Mentidero</span><button type="button" class="more" data-open="metodo">Cómo trabajamos →</button></div>'+
        '<div class="proof-g">'+item(r.total,'cifras con ficha: toca cualquier número')+item(r.cot,'cotejadas con la fuente oficial')+item(r.calc,'cálculos propios con el método a la vista')+item(r.corr,(r.corr===1?'corrección publicada':'correcciones publicadas')+', con hora y motivo')+'</div>';
    }
  }
  $('#latest').hidden = list.length<2;
  var used = {}; list.forEach(function(a){ used[a.id] = 1; });
  $('#secrows').innerHTML = home ? ROWS.map(function(r){
    /* En portada, solo noticias con foto (las cifras van dentro de la noticia) */
    var items = ARTICLES.filter(function(a){ return !used[a.id] && !a.arch && foto(a) && a.sec[0]===r; }).sort(byDate);
    ARTICLES.filter(function(a){ return !used[a.id] && !a.arch && foto(a) && a.sec[0]!==r && a.sec.indexOf(r)>-1; }).sort(byDate).forEach(function(a){ items.push(a); });
    items = items.slice(0,4); items.forEach(function(a){ used[a.id] = 1; });
    return items.length ? '<section class="srow" style="--c:'+SC[r]+'" aria-label="'+esc(SECTIONS[r])+'"><div class="h2"><h2>'+esc(SECTIONS[r])+'</h2><a class="more" href="#seccion/'+r+'">Ver todo →</a></div><div class="grid grid4">'+items.map(cardHTML).join('')+'</div></section>' : '';
  }).join('') : '';
  $('#secrows').hidden = !home;
  hydrate($('#main'));
}
function setSection(sec, scroll){
  if(!SECTIONS[sec]) sec = 'portada';
  current = sec;
  $$('#nav button').forEach(function(b){ b.setAttribute('aria-current', b.getAttribute('data-section')===sec ? 'true' : 'false'); });
  if(sec==='videos'){ renderFeed('portada'); $('#secbar').hidden = true; $('#videos').scrollIntoView({behavior:'smooth'}); return; }
  renderFeed(sec);
  var bar = $('#secbar'), n = ARTICLES.filter(function(a){ return a.sec.indexOf(sec)>-1; }).length;
  bar.hidden = sec==='portada';
  if(sec!=='portada') $('#secName').innerHTML = esc(SECTIONS[sec])+' <span>'+n+' piezas</span>';
  if(scroll) window.scrollTo({top:0, behavior:'smooth'});
}

/* ========== HEMICICLO ========== */
function renderHemicycle(){
  var svg = $('#hemiSvg'), N = 350, rows = 11, cx = 200, cy = 196, R = 190, r0 = R*0.38, dot = 4.6, radii = [], sum = 0, i, j;
  for(i=0;i<rows;i++){ radii.push(r0+(R-r0)*i/(rows-1)); sum += radii[i]; }
  var counts = radii.map(function(r){ return Math.round(N*r/sum); });
  counts[rows-1] += N - counts.reduce(function(a,b){ return a+b; },0);
  var pts = [];
  radii.forEach(function(r,k){ for(j=0;j<counts[k];j++){ var a = Math.PI*(1-j/(counts[k]-1)); pts.push({a:a,r:r,x:cx+r*Math.cos(a),y:cy-r*Math.sin(a)}); } });
  pts.sort(function(p,q){ return (q.a-p.a) || (p.r-q.r); });
  var idx = 0, html = '';
  PARTIES.forEach(function(p){
    html += '<g fill="'+p.c+'"><title>'+esc(p.n)+': '+p.s+'</title>';
    for(var k=0;k<p.s;k++){ var pt = pts[idx]; html += '<circle class="seat" cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="'+dot+'" style="transition-delay:'+(idx*3)+'ms"/>'; idx++; }
    html += '</g>';
  });
  svg.innerHTML = html+'<text x="200" y="180" text-anchor="middle" class="h-n">350</text><text x="200" y="197" text-anchor="middle" class="h-l">ESCAÑOS</text>';
  var main = ['pp','psoe','vox','erc','fa'], rest = 0;
  PARTIES.forEach(function(p){ if(main.indexOf(p.id)<0) rest += p.s; });
  $('#legend').innerHTML = main.map(function(id){ var p = PBY[id]; return '<span><i style="background:'+p.c+'"></i>'+esc(p.n)+' <b>'+p.s+'</b></span>'; }).join('')+'<span><i style="background:#C9C5BA"></i>Resto <b>'+rest+'</b></span>';
  $('#bars').innerHTML = BLOCS.map(function(b){
    var n = b.parts.reduce(function(s,id){ return s+PBY[id].s; },0), ok = n>=176;
    return '<div><div class="bar-top"><span>'+esc(b.l)+'</span><b>'+n+' <span class="pill '+(ok?'p-ok':'p-no')+'">'+(ok?'✓ Mayoría':'Faltan '+(176-n))+'</span></b></div>'+
      '<div class="bar-wrap"><div class="bar">'+b.parts.map(function(id){ var p = PBY[id]; return '<span style="width:'+(p.s/N*100).toFixed(2)+'%;background:'+p.c+'"></span>'; }).join('')+'</div><i class="maj" style="left:'+(176/N*100).toFixed(2)+'%" title="Mayoría absoluta: 176"></i></div></div>';
  }).join('');
  var block = $('#hemi');
  function on(){ block.classList.add('on'); }
  if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ on(); io.disconnect(); } },{threshold:0.05}); io.observe(block); }
  setTimeout(on, 4000);
}

/* ========== MODAL ========== */
var modal = $('#modal'), mBody = $('#modalBody'), mBox = $('.modal-box',modal), lastFocus = null;
function openModal(html, wide){
  if(!modal.classList.contains('open')) lastFocus = document.activeElement;
  modal.className = 'modal open'+(wide?' wide':'');
  modal.setAttribute('aria-hidden','false');
  mBody.innerHTML = html;
  if(!PAGE) document.body.classList.add('no-scroll');
  mBox.scrollTop = 0; $('#mProg').style.width = '0';
  if(PAGE) window.scrollTo(0,0);
  hydrate(mBody);
  if(!PAGE) setTimeout(function(){ $('.modal-close',modal).focus(); },30);
}
function closeModal(){
  if(PAGE){ if(mBody.querySelector('.reader')) location.href = BASE+'index.html'; else openArticle(PAGE); return; }
  if(!modal.classList.contains('open')) return;
  modal.className = 'modal'; modal.setAttribute('aria-hidden','true');
  document.body.classList.remove('no-scroll'); mBody.innerHTML = '';
  if(location.hash.indexOf('#articulo/')===0) history.replaceState(null,'',location.pathname+location.search+(current!=='portada'?'#seccion/'+current:''));
  if(lastFocus && lastFocus.focus) try{ lastFocus.focus({preventScroll:true}); }catch(e){}
}
function openArticle(id){
  var a = byId[id]; if(!a) return;
  var rel = ARTICLES.filter(function(b){ return b.id!==a.id && b.sec.some(function(s){ return a.sec.indexOf(s)>-1; }); }).slice(0,3);
  openModal('<article class="reader">'+tag(a)+
    '<h2 class="reader-title" id="modalTitle">'+esc(a.title)+'</h2>'+
    '<p class="reader-dek">'+esc(a.dek)+'</p>'+
    '<div class="reader-meta"><b>'+esc(a.by)+'</b><span>'+(a.lugar ? esc(a.lugar)+' · ' : '')+esc(a.time)+(a.rev ? ' · Actualizado: '+esc(a.rev.replace(/ \d{4}/,'')) : '')+' · '+readMin(a)+' de lectura</span><button type="button" class="seal dark" data-seal="'+a.id+'" data-from="'+a.id+'">'+I.check+' '+esc(a.seal)+'</button></div>'+
    (!foto(a) && a.fig ? '<figure>'+media(a)+'</figure>' : '<figure>'+ph(a.img,1280,a.alt,a.pos)+'<figcaption>'+esc(a.cap)+'<span class="credit"></span></figcaption></figure>')+
    (a.claves && a.claves.length ? '<aside class="claves" aria-label="Lo esencial"><h4>Lo esencial</h4><ul>'+a.claves.map(function(c){ return '<li>'+esc(c)+'</li>'; }).join('')+'</ul></aside>' : '')+
    '<div class="reader-body">'+bodyHTML(a)+'</div>'+datosHTML(a)+
    '<div class="reader-src"><h4>Fuentes</h4><ul class="srclist">'+srcItems(a.src)+'</ul><div class="reader-actions"><button class="btn" type="button" data-copy="'+a.id+'">Copiar enlace</button></div></div>'+
    '<section class="talk" id="talk" data-art="'+a.id+'" aria-label="Comentarios"></section>'+
    (rel.length ? '<div class="related"><h4>Sigue leyendo</h4><div class="rel-grid">'+rel.map(cardHTML).join('')+'</div></div>' : '')+
  '</article>', true);
  renderTalk();
}
function openSources(id, from){
  var a = byId[id]; if(!a) return;
  openModal('<div class="m-eyebrow">Fuentes y metodología</div><h2 class="m-title" id="modalTitle">'+esc(a.title)+'</h2>'+
    '<div class="m-body"><ul class="srclist">'+srcItems(a.src)+'</ul><h3>Cómo verificamos</h3>'+LEVELS+'</div>'+
    '<div class="m-foot">'+(from?'<button type="button" class="back-btn" data-article="'+from+'">← Volver a la noticia</button>':'<span></span>')+'<span>Publicado: '+esc(a.time)+'</span></div>');
}
function openExam(i){
  var x = EXAMS[i]; if(!x) return;
  var L = {ok:['✓','Viable'],cond:['!','Condicionado'],no:['✕','Inviable']}[x.v];
  openModal('<div class="m-eyebrow">El Examen de los Datos</div><h2 class="m-title" id="modalTitle">'+esc(x.title)+'</h2>'+
    '<div class="m-body"><p>'+esc(x.prop)+'</p>'+
    '<p><span class="vb '+x.v+'"><i>'+L[0]+'</i>'+L[1]+'</span></p><p>'+esc(x.whyLong)+'</p>'+
    '<h3>Posiciones</h3><ul class="xpos">'+x.pos.map(function(p){ return '<li><span class="chip" style="color:'+p.c+'">'+esc(p.w)+'</span><span>'+esc(p.x)+'</span></li>'; }).join('')+'</ul>'+
    '<h3>Método</h3><p>'+esc(x.method)+'</p><h3>Fuentes oficiales</h3><ul class="srclist">'+srcItems(x.src)+'</ul></div>'+
    '<div class="m-foot"><span>Datos actualizados el '+esc(fdate(DATA.actualizado))+'</span></div>');
}
function openVideo(id){
  var v = VIDEOS.filter(function(x){ return x.id===id; })[0]; if(!v) return;
  var live = !!CONFIG.youtubeChannelId;
  openModal('<div class="m-eyebrow">'+esc(v.type)+' · '+(live ? esc(v.dur) : 'En producción')+'</div><h2 class="m-title" id="modalTitle">'+esc(v.title)+'</h2>'+
    '<div class="m-body"><p>'+esc(v.sum)+'</p><h3>'+(live ? 'Capítulos' : 'Guion previsto')+'</h3><ul class="chap">'+v.chap.map(function(c){ return '<li>'+(live ? '<time>'+c[0]+'</time>' : '')+'<span>'+esc(c[1])+'</span></li>'; }).join('')+'</ul>'+
    '<h3>Fuentes</h3><ul class="srclist">'+srcItems(v.src)+'</ul></div>'+
    (live ? '<div class="m-foot"><span>'+esc(v.date)+'</span><a class="btn btn-navy" href="'+CONFIG.youtubeChannelUrl+'" target="_blank" rel="noopener">'+I.vplay+' Ver en YouTube</a></div>'
          : '<div class="m-foot"><span>Estreno por anunciar en El Mentidero TV</span></div>'));
}
function openPage(key){
  if(key==='moderacion'){ if(P.admin) openMod(); return; }
  if(key==='newsletter'){
    openModal('<div class="m-eyebrow">Boletín</div><h2 class="m-title" id="modalTitle">Las claves del día, a las 7.00</h2>'+
      '<form class="nl-form" data-nl novalidate><label class="sr-only" for="nlM">Correo</label><input type="email" id="nlM" placeholder="Tu correo electrónico" required><button class="btn btn-navy" type="submit">Suscribirme</button>'+
      '<label class="chk"><input type="checkbox" required> <span>Acepto la <button type="button" data-open="privacidad">privacidad</button></span></label><p class="nl-msg" aria-live="polite"></p></form>');
    setTimeout(function(){ var i = $('#nlM'); if(i) i.focus(); },60); return;
  }
  var p = PAGES[key]; if(!p) return;
  openModal('<div class="m-eyebrow">'+esc(p.e)+'</div><h2 class="m-title" id="modalTitle">'+esc(p.t)+'</h2><div class="m-body">'+p.h+'</div>');
}


/* ========== PARTICIPACIÓN ========== */
var P = {mode:'loading', db:null, user:null, uid:null, admin:false, write:null, comments:[], props:[], votes:{}, reacts:{}, mine:{items:[]}, queue:[], people:{}, loaded:false, slow:false, wq:Promise.resolve()};
var TFMT = new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:CONFIG.tz});
function pTime(t){ try{ return TFMT.format(new Date(+t)); }catch(e){ return ''; } }
function pStr(v,max){ return String(v==null?'':v).slice(0,max); }
function pCan(){ return P.mode==='on' && !!P.uid && P.write!==false; }
function pName(uid){ var p = P.people[uid]; return (p && p.name) || 'Lector'; }
function pAvatar(uid){ var p = P.people[uid]; return p && p.avatarUrl ? '<img alt="" src="'+esc(p.avatarUrl)+'">' : '<img alt="">'; }
function pResolve(ids){
  if(!P.user || !P.user.profiles) return;
  var need = ids.filter(function(id, i){ return id && ids.indexOf(id)===i && !P.people[id]; });
  if(!need.length) return;
  P.user.profiles(need).then(function(ps){ need.forEach(function(id){ P.people[id] = ps[id] || {name:''}; }); pRefresh(true); }, function(){});
}
function pWrite(fn){ var p = P.wq.then(fn); P.wq = p.catch(function(){}); return p; }
function pFail(e){ if(e && e.code==='invalid_argument'){ P.write = false; pRefresh(); return 'No tienes permiso para participar en esta página.'; } if(e && e.code==='quota_exceeded') return 'Se ha llenado el espacio de participación. Avisa a la redacción.'; if(e && e.code==='limite') return 'Tienes demasiados envíos pendientes. Espera a que se revisen.'; return 'No se ha podido enviar. Inténtalo de nuevo.'; }
function pSubmit(item){
  var items = (P.mine.items||[]).slice();
  if(items.length>=20) return Promise.reject({code:'limite'});
  item.id = 'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  item.ts = Date.now();
  items.push(item);
  return pWrite(function(){ return P.db.doc('envios/'+P.uid).set({items:items}); });
}
function pMyVotes(){ var v = P.votes[P.uid]; return (v && v.p) || {}; }
function pMyReacts(){ var r = P.reacts[P.uid]; return (r && r.a) || {}; }
function pVoteCount(pid){ var n = 0; for(var u in P.votes){ var m = P.votes[u] && P.votes[u].p; if(m && m[pid]) n++; } return n; }
function pReactCount(art){ var c = {yes:0,no:0}; for(var u in P.reacts){ var m = P.reacts[u] && P.reacts[u].a; if(m && m[art]===1) c.yes++; else if(m && m[art]===-1) c.no++; } return c; }

function talkHTML(art){
  var list = P.comments.filter(function(c){ return c.art===art; }).sort(function(a,b){ return a.ts-b.ts; });
  var h = '<h4>Comentarios <small>'+(P.mode==='on' ? list.length : '')+'</small></h4>';
  if(P.mode==='local') return h+'<p class="p-note">Los comentarios y las reacciones funcionan en la versión publicada de El Mentidero.</p>';
  if(P.mode==='loading') return h+'<p class="p-note">'+(P.slow ? 'No podemos cargar los comentarios ahora mismo.' : 'Cargando comentarios…')+'</p>';
  if(P.mode==='off') return h+'<p class="p-note">Inicia sesión para leer y escribir comentarios.</p>';
  var rc = pReactCount(art), mine = pMyReacts()[art] || 0, can = pCan();
  var out = '<div class="react"><p>¿Te ha aclarado algo esta noticia?</p>'+
    '<button type="button" data-react="1" data-art="'+art+'" aria-pressed="'+(mine===1)+'"'+(can?'':' disabled')+'>Sí <b>'+rc.yes+'</b></button>'+
    '<button type="button" data-react="-1" data-art="'+art+'" aria-pressed="'+(mine===-1)+'"'+(can?'':' disabled')+'>No mucho <b>'+rc.no+'</b></button></div>';
  out += h;
  var denun = {}; (P.mine.items||[]).forEach(function(i){ if(i.tipo==='denuncia') denun[i.ref] = 1; });
  out += list.length ? '<ul class="cmts">'+list.map(function(c){
    return '<li>'+pAvatar(c.uid)+'<div><div class="cmt-h"><span>'+esc(pName(c.uid))+'</span><time>'+esc(pTime(c.ts))+'</time></div><p>'+esc(c.texto)+'</p><div class="cmt-act">'+
      (can && c.uid!==P.uid ? (denun[c.id] ? '<button type="button" disabled>Denunciado</button>' : '<button type="button" data-denunciar="'+c.id+'" data-art="'+art+'">Denunciar</button>') : '')+
      (P.admin ? '<button type="button" data-retirar="'+c.id+'">Retirar</button>' : '')+'</div></div></li>';
  }).join('')+'</ul>' : '<p class="p-empty">Todavía no hay comentarios publicados.</p>';
  if(!can) return out+'<p class="p-note">Puedes leer los comentarios. Para participar necesitas una cuenta con permiso de colaborador.</p>';
  var pend = (P.mine.items||[]).filter(function(i){ return i.tipo==='comentario' && i.art===art; });
  return out+'<form class="pform" data-cform="'+art+'" novalidate><div class="fld"><label class="lb" for="cTxt">Tu comentario</label><textarea id="cTxt" maxlength="600" required placeholder="Aporta un dato, una duda o tu opinión. Con respeto."></textarea></div>'+
    '<div class="pform-row"><label class="chk"><input type="checkbox" required> <span>Acepto las <button type="button" data-open="normas">normas</button> y que se publique con mi nombre tras moderación.</span></label><span class="cnt" data-cnt>0/600</span><button class="btn btn-navy" type="submit">Enviar a moderación</button></div><p class="p-msg" aria-live="polite"></p></form>'+
    (pend.length ? '<ul class="p-mine">'+pend.map(function(i){ return '<li><b>Pendiente</b>'+esc(pStr(i.texto,140))+(i.texto.length>140?'…':'')+'</li>'; }).join('')+'</ul>' : '');
}
function renderTalk(){ var t = $('#talk'); if(!t) return; var keep = $('#cTxt',t), val = keep ? keep.value : '', ck = $('input[type=checkbox]',t), cv = ck && ck.checked, foc = document.activeElement===keep; t.innerHTML = talkHTML(t.getAttribute('data-art')); var n = $('#cTxt',t); if(n){ n.value = val; var c = $('input[type=checkbox]',t); if(c) c.checked = !!cv; var cnt = $('[data-cnt]',t); if(cnt) cnt.textContent = val.length+'/600'; if(foc) n.focus(); } pResolve(P.comments.map(function(c){ return c.uid; })); }

function renderVerif(){
  var v = $('#verif'); if(!v) return;
  var head = '<div><h3>¿Lo verificamos?</h3><p class="sub">Propón una frase de un político con una cifra o un dato. La más votada pasa a El Examen de los Datos.</p>';
  if(P.mode==='local'){ v.innerHTML = head+'<p class="p-note" style="margin-top:14px">Las propuestas y los votos funcionan en la versión publicada.</p></div><div></div>'; return; }
  if(P.mode!=='on'){ v.innerHTML = head+'<p class="p-note" style="margin-top:14px">'+(P.mode==='off' ? 'Inicia sesión para ver y votar las propuestas.' : (P.slow ? 'No podemos cargar las propuestas ahora mismo.' : 'Cargando propuestas…'))+'</p></div><div></div>'; return; }
  var can = pCan(), my = pMyVotes();
  var list = P.props.map(function(p){ return {p:p, n:pVoteCount(p.id)}; }).sort(function(a,b){ return b.n-a.n || b.p.ts-a.p.ts; });
  var max = list.reduce(function(m,x){ return Math.max(m,x.n); },1);
  var ul = list.length ? '<ul class="props">'+list.map(function(x){ var on = !!my[x.p.id];
    return '<li><span><q>'+esc(x.p.texto)+'</q><span class="who">'+esc(x.p.quien)+(P.admin?' · <button type="button" class="adm" data-retirarp="'+x.p.id+'">Retirar</button>':'')+'</span></span>'+
      '<button type="button" class="vote" data-vote="'+x.p.id+'" aria-pressed="'+on+'" aria-label="'+(on?'Quitar voto':'Votar')+': '+esc(pStr(x.p.texto,80))+'"'+(can?'':' disabled')+'>'+x.n+'<small>'+(on?'Votado':'Votar')+'</small></button><i class="bar" style="width:'+(x.n/max*100)+'%"></i></li>'; }).join('')+'</ul>'
    : '<p class="p-empty" style="margin-top:14px">Aún no hay propuestas publicadas. Envía la primera.</p>';
  var pend = (P.mine.items||[]).filter(function(i){ return i.tipo==='propuesta'; });
  var form = can ? '<form class="pform" data-pform novalidate><div class="fld"><label class="lb" for="pTxt">La frase o el dato</label><textarea id="pTxt" maxlength="280" required placeholder="Copia la frase tal cual se dijo."></textarea></div>'+
      '<div class="fld"><label class="lb" for="pWho">Quién lo dijo y dónde</label><input type="text" id="pWho" maxlength="90" required placeholder="Nombre, cargo y medio o acto"></div>'+
      '<div class="pform-row"><label class="chk"><input type="checkbox" required> <span>Acepto las <button type="button" data-open="normas">normas</button>.</span></label><button class="btn btn-navy" type="submit">Proponer</button></div><p class="p-msg" aria-live="polite"></p></form>'+
      (pend.length ? '<ul class="p-mine">'+pend.map(function(i){ return '<li><b>Pendiente</b>'+esc(pStr(i.texto,120))+'</li>'; }).join('')+'</ul>' : '')
    : '<p class="p-note">Puedes ver las propuestas. Para proponer y votar necesitas una cuenta con permiso de colaborador.</p>';
  var keepT = $('#pTxt',v), keepW = $('#pWho',v), t1 = keepT ? keepT.value : '', t2 = keepW ? keepW.value : '', fid = document.activeElement && v.contains(document.activeElement) ? document.activeElement.id : '', kc = $('form input[type=checkbox]',v), kcv = kc && kc.checked;
  v.innerHTML = head+ul+'</div><div>'+form+'</div>';
  if(t1 && $('#pTxt',v)) $('#pTxt',v).value = t1; if(t2 && $('#pWho',v)) $('#pWho',v).value = t2;
  var nc = $('form input[type=checkbox]',v); if(nc && kcv) nc.checked = true; if(fid && $('#'+fid,v)) $('#'+fid,v).focus();
  pResolve(P.props.map(function(p){ return p.uid; }));
}

function modHTML(){
  var rows = [];
  P.queue.forEach(function(q){ (q.items||[]).forEach(function(i){ rows.push({uid:q.uid, i:i}); }); });
  rows.sort(function(a,b){ return a.i.ts-b.i.ts; });
  if(!rows.length) return '<p class="p-empty">No hay nada pendiente de revisar.</p>';
  var cm = {}; P.comments.forEach(function(c){ cm[c.id] = c; });
  return '<ul class="modq">'+rows.map(function(r){ var i = r.i, k = i.tipo==='denuncia' ? '<span class="k den">Denuncia</span>' : '<span class="k">'+(i.tipo==='propuesta'?'Propuesta':'Comentario')+'</span>';
    var a = i.art && byId[i.art], body = i.tipo==='denuncia' ? (cm[i.ref] ? cm[i.ref].texto : '(El comentario ya no está publicado)') : i.texto;
    var meta = esc(pName(r.uid))+' · '+esc(pTime(i.ts))+(a ? ' · '+esc(a.title) : '')+(i.tipo==='propuesta' ? ' · Autor de la frase: '+esc(i.quien) : '');
    var ok = i.tipo==='denuncia' ? 'Retirar comentario' : 'Aprobar', no = i.tipo==='denuncia' ? 'Mantener' : 'Rechazar';
    return '<li>'+k+'<p>'+esc(body)+'</p><div class="meta">'+meta+'</div><div class="acts"><button type="button" class="btn btn-navy" data-mod-ok="'+r.uid+'|'+i.id+'">'+ok+'</button><button type="button" class="btn" data-mod-no="'+r.uid+'|'+i.id+'">'+no+'</button></div></li>';
  }).join('')+'</ul>';
}
function openMod(){ openModal('<div class="m-eyebrow">Moderación</div><h2 class="m-title" id="modalTitle">Pendiente de revisar</h2><div class="m-body" id="modq">'+modHTML()+'</div>'); pResolve(P.queue.map(function(q){ return q.uid; })); }
function pQueueCount(){ return P.queue.reduce(function(n,q){ return n+(q.items||[]).length; },0); }
function pRefresh(namesOnly){
  renderTalk(); renderVerif();
  var m = $('#modq'); if(m) m.innerHTML = modHTML();
  var b = $('#modBtn'); if(b){ b.hidden = !P.admin; var n = pQueueCount(); b.textContent = 'Moderación'+(n ? ' ('+n+')' : ''); }
}
function pModAct(key, approve){
  var parts = key.split('|'), owner = parts[0], id = parts[1];
  var q = P.queue.filter(function(x){ return x.uid===owner; })[0]; if(!q) return;
  var item = (q.items||[]).filter(function(i){ return i.id===id; })[0]; if(!item) return;
  var rest = q.items.filter(function(i){ return i.id!==id; });
  var step = Promise.resolve();
  if(approve){
    if(item.tipo==='comentario') step = pWrite(function(){ return P.db.doc('comentarios/'+item.id).set({art:pStr(item.art,40), uid:owner, texto:pStr(item.texto,600), ts:item.ts}); });
    else if(item.tipo==='propuesta') step = pWrite(function(){ return P.db.doc('propuestas/'+item.id).set({texto:pStr(item.texto,280), quien:pStr(item.quien,90), uid:owner, ts:item.ts}); });
    else if(item.tipo==='denuncia' && item.ref) step = pWrite(function(){ return P.db.doc('comentarios/'+item.ref).delete(); });
  }
  step.then(function(){ return pWrite(function(){ return P.db.doc('envios/'+owner).set({items:rest}); }); })
      .then(function(){ toast(approve ? (item.tipo==='denuncia' ? 'Comentario retirado' : 'Publicado') : (item.tipo==='denuncia' ? 'Denuncia descartada' : 'Rechazado')); }, function(e){ toast(pFail(e)); });
}
function pListen(path, onDocs){
  try{ return P.db.collection(path).onSnapshot(function(snap){ if(!snap.metadata.fromCache) P.loaded = true; onDocs(snap.docs); pRefresh(); }, function(){ }); }catch(e){ return null; }
}
function initParticipa(){
  var c = window.claude;
  if(!c || typeof c.use!=='function'){ P.mode = 'local'; pRefresh(); return; }
  pRefresh();
  setTimeout(function(){ if(!P.loaded){ P.slow = true; pRefresh(); } }, 10000);
  Promise.all([c.use('db'), c.use('user')]).then(function(r){
    P.db = r[0]; P.user = r[1];
    if(!P.db){ P.mode = 'off'; pRefresh(); return; }
    var u = P.user;
    return Promise.all([u ? u.id() : null, u ? u.canEdit() : false, u ? u.can('data.write') : null]).then(function(v){
      P.uid = v[0]; P.admin = !!v[1]; P.write = null; P.mode = 'on';
      pListen('comentarios', function(docs){ P.comments = docs.map(function(d){ var x = d.data()||{}; return {id:d.id, art:pStr(x.art,40), uid:pStr(x.uid,200), texto:pStr(x.texto,600), ts:+x.ts||0}; }); });
      pListen('propuestas', function(docs){ P.props = docs.map(function(d){ var x = d.data()||{}; return {id:d.id, texto:pStr(x.texto,280), quien:pStr(x.quien,90), uid:pStr(x.uid,200), ts:+x.ts||0}; }); });
      pListen('votos', function(docs){ var m = {}; docs.forEach(function(d){ var x = d.data()||{}; m[d.id] = {p:(x.p && typeof x.p==='object') ? x.p : {}}; }); P.votes = m; });
      pListen('reacciones', function(docs){ var m = {}; docs.forEach(function(d){ var x = d.data()||{}; m[d.id] = {a:(x.a && typeof x.a==='object') ? x.a : {}}; }); P.reacts = m; });
      if(P.uid) try{ P.db.doc('envios/'+P.uid).onSnapshot(function(d){ var x = d.exists ? d.data() : null; P.mine = {items:(x && Array.isArray(x.items)) ? x.items : []}; pRefresh(); }, function(){}); }catch(e){}
      if(P.admin) pListen('envios', function(docs){ P.queue = docs.map(function(d){ var x = d.data()||{}; return {uid:d.id, items:Array.isArray(x.items) ? x.items : []}; }); });
      pRefresh();
    });
  }).catch(function(){ P.mode = 'off'; pRefresh(); });
}
function initParticipaEvents(){
  document.addEventListener('click', function(e){
    var t;
    if((t = e.target.closest('[data-react]'))){
      if(!pCan()) return;
      var art = t.getAttribute('data-art'), val = +t.getAttribute('data-react'), map = {}, cur = pMyReacts();
      for(var k in cur) map[k] = cur[k];
      if(map[art]===val) delete map[art]; else map[art] = val;
      P.reacts[P.uid] = {a:map}; pRefresh();
      pWrite(function(){ return P.db.doc('reacciones/'+P.uid).set({a:map}); }).catch(function(err){ toast(pFail(err)); });
      return;
    }
    if((t = e.target.closest('[data-vote]'))){
      if(!pCan()) return;
      var pid = t.getAttribute('data-vote'), vm = {}, cv = pMyVotes();
      for(var j in cv) vm[j] = cv[j];
      if(vm[pid]) delete vm[pid]; else vm[pid] = 1;
      P.votes[P.uid] = {p:vm}; pRefresh();
      pWrite(function(){ return P.db.doc('votos/'+P.uid).set({p:vm}); }).catch(function(err){ toast(pFail(err)); });
      return;
    }
    if((t = e.target.closest('[data-denunciar]'))){
      if(!pCan()) return;
      t.disabled = true;
      pSubmit({tipo:'denuncia', ref:t.getAttribute('data-denunciar'), art:t.getAttribute('data-art')}).then(function(){ toast('Denuncia enviada a moderación'); }, function(err){ t.disabled = false; toast(pFail(err)); });
      return;
    }
    if((t = e.target.closest('[data-retirar]')) && P.admin){ var cid = t.getAttribute('data-retirar'); pWrite(function(){ return P.db.doc('comentarios/'+cid).delete(); }).then(function(){ toast('Comentario retirado'); }, function(err){ toast(pFail(err)); }); return; }
    if((t = e.target.closest('[data-retirarp]')) && P.admin){ var rid = t.getAttribute('data-retirarp'); pWrite(function(){ return P.db.doc('propuestas/'+rid).delete(); }).then(function(){ toast('Propuesta retirada'); }, function(err){ toast(pFail(err)); }); return; }
    if((t = e.target.closest('[data-mod-ok]')) && P.admin){ t.disabled = true; pModAct(t.getAttribute('data-mod-ok'), true); return; }
    if((t = e.target.closest('[data-mod-no]')) && P.admin){ t.disabled = true; pModAct(t.getAttribute('data-mod-no'), false); return; }
  });
  document.addEventListener('input', function(e){ if(e.target.id==='cTxt'){ var c = $('#talk [data-cnt]'); if(c) c.textContent = e.target.value.length+'/600'; } });
  document.addEventListener('submit', function(e){
    var form = e.target, msg = $('.p-msg', form), ck = $('input[type=checkbox]', form), item = null;
    if(form.hasAttribute('data-cform')){
      e.preventDefault();
      var txt = $('#cTxt', form).value.trim();
      if(txt.length<3){ msg.className = 'p-msg err'; msg.textContent = 'Escribe tu comentario.'; $('#cTxt', form).focus(); return; }
      item = {tipo:'comentario', art:form.getAttribute('data-cform'), texto:pStr(txt,600)};
    } else if(form.hasAttribute('data-pform')){
      e.preventDefault();
      var pt = $('#pTxt', form).value.trim(), pw = $('#pWho', form).value.trim();
      if(pt.length<10){ msg.className = 'p-msg err'; msg.textContent = 'Escribe la frase completa.'; $('#pTxt', form).focus(); return; }
      if(pw.length<3){ msg.className = 'p-msg err'; msg.textContent = 'Indica quién lo dijo y dónde.'; $('#pWho', form).focus(); return; }
      item = {tipo:'propuesta', texto:pStr(pt,280), quien:pStr(pw,90)};
    } else return;
    if(!ck.checked){ msg.className = 'p-msg err'; msg.textContent = 'Acepta las normas para enviar.'; ck.focus(); return; }
    if(!pCan()){ msg.className = 'p-msg err'; msg.textContent = 'No tienes permiso para participar en esta página.'; return; }
    var btn = $('button[type=submit]', form); btn.disabled = true;
    pSubmit(item).then(function(){
      $$('textarea,input[type=text]', form).forEach(function(x){ x.value = ''; }); ck.checked = false;
      var m2 = $('.p-msg', form) || msg; m2.className = 'p-msg ok'; m2.textContent = 'Recibido. Se publicará cuando lo revise la moderación.';
      var cnt = $('[data-cnt]', form); if(cnt) cnt.textContent = '0/600';
    }, function(err){ var m3 = $('.p-msg', form) || msg; m3.className = 'p-msg err'; m3.textContent = pFail(err); }).then(function(){ var b2 = $('button[type=submit]', form); if(b2) b2.disabled = false; });
  });
}

/* ========== INICIALIZACIÓN ========== */
function initClock(){
  var tF = new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:CONFIG.tz});
  function tick(){ $('#plClock').textContent = tF.format(new Date()); }
  tick(); setInterval(tick, 15000);
}
function initTicker(){
  var el = $('#tkItem'), i = 0, hold = false;
  if(TICKER && TICKER[0]){ el.href = aurl(TICKER[0][2]); el.innerHTML = '<time>'+esc(TICKER[0][0])+'</time><span>'+esc(TICKER[0][1])+'</span>'; }
  var mb = $('.mast-l b'); if(mb){ var f = new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date()).replace(/^\w/,function(c){ return c.toUpperCase(); }); mb.textContent = f; }
  el.addEventListener('mouseenter',function(){ hold = true; }); el.addEventListener('mouseleave',function(){ hold = false; });
  setInterval(function(){
    if(hold || document.hidden) return;
    el.classList.add('out');
    setTimeout(function(){ i = (i+1)%TICKER.length; var t = TICKER[i]; el.href = aurl(t[2]); el.innerHTML = '<time>'+t[0]+'</time><span>'+esc(t[1])+'</span>'; el.classList.remove('out'); },300);
  }, 6000);
}
function initNav(){
  $('#nav').addEventListener('click', function(e){
    var b = e.target.closest('button[data-section]'); if(!b) return;
    var s = b.getAttribute('data-section');
    if(s==='videos'){ setSection('videos'); return; }
    if(location.hash==='#seccion/'+s) setSection(s,true); else location.hash = '#seccion/'+s;
  });
  var head = $('#head'), mast = $('#mast');
  var lastY = window.pageYOffset;
  function onScroll(){
    var y = window.pageYOffset, desk = window.innerWidth >= 1024;
    head.classList.toggle('scrolled', y > (desk ? mast.offsetHeight - 1 : 8));
    if(desk || y < 120 || !$('#searchPanel').hidden) head.classList.remove('tuck');
    else if(y > lastY + 6) head.classList.add('tuck');
    else if(y < lastY - 6) head.classList.remove('tuck');
    if(Math.abs(y - lastY) > 6 || y < 120) lastY = y;
  }
  window.addEventListener('resize', onScroll);
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
}
function route(){
  if(PAGE) return;
  var h = decodeURIComponent(location.hash||'');
  if(h.indexOf('#articulo/')===0){ if(byId[h.slice(10)]) openArticle(h.slice(10)); else { closeModal(); history.replaceState(null,'',location.pathname+location.search); } return; }
  closeModal();
  if(h.indexOf('#seccion/')===0) setSection(h.slice(9), true);
}
function initSearch(){
  var panel = $('#searchPanel'), btns = $$('.js-search'), btn = btns[0], q = $('#q'), sr = $('#sr'), act = -1;
  var AM = {a:'[aáàäâ]',e:'[eéèëê]',i:'[iíìïî]',o:'[oóòöô]',u:'[uúùüû]',n:'[nñ]',c:'[cç]'};
  var HINT = '<div class="sr-hint">'+['Presupuestos','Investidura','Deuda','Senado','Vox'].map(function(w){ return '<button type="button" class="chip-q" data-q="'+w+'">'+w+'</button>'; }).join('')+'</div>';
  function mark(text,query){ var pat = norm(query).split('').map(function(ch){ return AM[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }).join(''); try{ return esc(text).replace(new RegExp(pat,'gi'),function(m){ return '<mark>'+m+'</mark>'; }); }catch(e){ return esc(text); } }
  function open(){ panel.hidden = false; btns.forEach(function(b){ b.setAttribute('aria-expanded','true'); }); if(!q.value) sr.innerHTML = HINT; setTimeout(function(){ q.focus(); },30); }
  function close(){ panel.hidden = true; btns.forEach(function(b){ b.setAttribute('aria-expanded','false'); }); }
  function run(){
    var v = q.value.trim(); act = -1;
    if(v.length<2){ sr.innerHTML = HINT; return; }
    var nv = norm(v);
    var res = ARTICLES.filter(function(a){ return norm(a.sec.map(function(x){ return SECTIONS[x]; }).join(' ')+' '+a.kicker+' '+a.title+' '+a.dek+' '+plainC(a.body.join(' '))).indexOf(nv)>-1; }).slice(0,6);
    var vids = VIDEOS.filter(function(x){ return norm(x.title+' '+x.sum).indexOf(nv)>-1; });
    sr.innerHTML = (res.map(function(a){ return '<a href="'+aurl(a.id)+'">'+media(a,250)+'<span><span class="sr-t">'+mark(a.title,v)+'</span><span class="sr-s">'+esc(SECTIONS[a.sec[0]])+' · '+esc(when(a.time))+'</span></span></a>'; }).join('')+
      vids.map(function(x){ return '<a href="#videos" data-video="'+x.id+'"><span class="ph loaded" style="background:var(--navy)"></span><span><span class="sr-t">'+mark(x.title,v)+'</span><span class="sr-s">Vídeo · '+esc(x.dur)+'</span></span></a>'; }).join('')) || HINT;
    hydrate(sr);
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){ btn = b; panel.hidden ? open() : close(); }); });
  $('#searchClose').addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && !panel.hidden && !modal.classList.contains('open')){ close(); btn.focus(); } });
  q.addEventListener('input', run);
  q.addEventListener('keydown', function(e){
    var links = $$('a',sr);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ if(!links.length) return; e.preventDefault(); act = (act+(e.key==='ArrowDown'?1:-1)+links.length)%links.length; links.forEach(function(l,k){ l.classList.toggle('act',k===act); }); }
    else if(e.key==='Escape'){ close(); btn.focus(); }
  });
  $('#searchForm').addEventListener('submit', function(e){ e.preventDefault(); var l = $$('a',sr)[act>-1?act:0]; if(l) l.click(); });
  sr.addEventListener('click', function(e){
    var h = e.target.closest('[data-q]'); if(h){ q.value = h.getAttribute('data-q'); run(); q.focus(); return; }
    if(e.target.closest('a')) setTimeout(close,0);
  });
}
function initLive(){
  $('#liveList').innerHTML = LIVE.map(function(l){ return '<li><time>'+esc(l.t)+(l.d && l.d!==HOY ? '<small>'+esc(l.d===AYER ? 'Ayer' : l.d.replace(/ \d{4}$/,''))+'</small>' : '')+'</time><div><span class="k">'+esc(l.k)+'</span><p>'+esc(l.x)+'</p></div>'+(l.a?'<a class="stretch" href="'+aurl(l.a)+'" aria-label="'+esc(l.x)+'"></a>':'')+'</li>'; }).join('');
  $('#agendaList').innerHTML = AGENDA.map(function(g){ return '<li><time>'+esc(g.t)+'</time><div><span class="k">'+esc(g.k)+'</span><p>'+esc(g.x)+'</p></div></li>'; }).join('');
  var tabs = $$('.seg button');
  function select(t){ tabs.forEach(function(x){ var on = x===t; x.setAttribute('aria-selected',on?'true':'false'); x.tabIndex = on?0:-1; $('#'+x.getAttribute('aria-controls')).hidden = !on; }); }
  tabs.forEach(function(t,i){
    t.addEventListener('click', function(){ select(t); });
    t.addEventListener('keydown', function(e){ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ var n = tabs[(i+1)%2]; select(n); n.focus(); } });
  });
}
function initPlayer(){
  var player = $('#player'), shell = $('#playerShell'), lower = $('#plLower'), playB = $('#plPlay'), muteB = $('#plMute'), fsB = $('#plFs');
  var paused = false, muted = true, li = 0;
  playB.innerHTML = I.pause; muteB.innerHTML = I.mute; fsB.innerHTML = I.fs;
  $('#ytLink').href = CONFIG.youtubeChannelUrl; $('#subBtn').href = CONFIG.youtubeChannelUrl;
  var crawl = LOWER.map(function(l){ return '<span>'+esc(l[0])+' · '+esc(l[1])+'</span>'; }).join('');
  $('#plCrawl').innerHTML = crawl+crawl;
  bgImage($('#plBg'),'cortes');
  if(CONFIG.youtubeChannelId){
    /* Con canal real: etiquetas de directo */
    muteB.hidden = false; $('#ytLink').hidden = false; $('#subBtn').hidden = false;
    $('.live-badge').lastChild.textContent = 'EN DIRECTO'; $('.live-chan').textContent = 'El Mentidero TV';
    $('.pl-live').lastChild.textContent = 'EN DIRECTO'; $('#nowTxt').textContent = 'El Mentidero TV en directo';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/live_stream?channel='+encodeURIComponent(CONFIG.youtubeChannelId)+'&autoplay=1&mute=1';
    f.title = 'El Mentidero TV en directo'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    player.appendChild(f);
  }
  setInterval(function(){
    if(paused||document.hidden) return;
    lower.classList.add('out');
    setTimeout(function(){ li = (li+1)%LOWER.length; lower.innerHTML = '<span class="l1">'+esc(LOWER[li][0])+'</span><span class="l2">'+esc(LOWER[li][1])+'</span>'; lower.classList.remove('out'); },450);
  }, 6500);
  playB.addEventListener('click', function(){ paused = !paused; player.classList.toggle('is-paused',paused); $('#plPaused').hidden = !paused; playB.innerHTML = paused?I.play:I.pause; playB.setAttribute('aria-label',paused?'Reanudar':'Pausar'); });
  muteB.addEventListener('click', function(){ muted = !muted; muteB.innerHTML = muted?I.mute:I.vol; muteB.setAttribute('aria-label',muted?'Activar sonido':'Silenciar'); if(!CONFIG.youtubeChannelId && !muted) toast('Audio disponible al conectar el canal de YouTube'); });
  fsB.addEventListener('click', function(){
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    if(fe){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; }
    var req = shell.requestFullscreen || shell.webkitRequestFullscreen; if(req) req.call(shell);
  });
}
function initExams(){
  var L = {ok:['✓','Viable'],cond:['!','Condicionado'],no:['✕','Inviable']};
  $('#xgrid').innerHTML = EXAMS.map(function(x,i){
    var seats = x.need ? '<div class="xm"><small>Escaños</small>'+gaugeSVG(x.have,x.need)+'<span class="note">'+esc(x.needNote)+'</span></div>'
                       : '<div class="xm"><small>Escaños</small><b>'+esc(x.needTxt)+'</b><span class="note">'+esc(x.needNote)+'</span></div>';
    return '<article class="xc"><div class="xc-top"><span class="xc-cat">'+esc(x.cat)+'</span><span class="vb '+x.v+'"><i>'+L[x.v][0]+'</i>'+L[x.v][1]+'</span></div>'+
      '<h3>'+esc(x.title)+'</h3>'+
      '<div class="xc-grid"><div class="xm"><small>Coste</small><b>'+x.cost+'</b><span class="note">'+esc(x.costNote)+'</span></div>'+seats+'</div>'+
      '<p class="xc-why">'+esc(x.why)+'</p>'+
      '<button class="xc-go" type="button" data-exam="'+i+'">Ver fuentes oficiales →</button></article>';
  }).join('');
}
function initVideos(){
  /* Pie: transparencia sobre la comprobación de las cifras */
  var ids = Object.keys(CIF).filter(function(k){ return k.charAt(0)!=='_'; });
  var ok = ids.filter(function(k){ return CIF[k].dir || CIF[k].est==='calculo'; }).length;
  $('#demoNote').textContent = 'Versión de prueba · Datos actualizados el '+fdate(DATA.actualizado)+' · '+ids.length+' cifras con ficha, '+ok+' cotejadas o calculadas por la redacción';
  $('#vgrid').innerHTML = VIDEOS.map(function(v,i){
    var media = v.graphic ? '<span class="vgraphic" aria-hidden="true"><b>'+esc(v.graphic)+'</b></span>' : ph(v.img,i===0?1280:640,v.title);
    return '<a class="vt'+(i===0?' vt-lg':'')+'" href="#videos" data-video="'+v.id+'"><span class="vt-sizer"></span>'+media+
      '<span class="vplay">'+I.vplay+'</span><span class="vt-over"><span class="vt-badges"><b>'+esc(v.type)+'</b><b>'+(CONFIG.youtubeChannelId ? esc(v.dur) : 'En producción')+'</b></span><span class="vt-t">'+esc(v.title)+'</span></span></a>';
  }).join('');
  hydrate($('#vgrid'));
}
var toastT;
function toast(m){ var t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('show'); },2600); }
function initGlobal(){
  document.addEventListener('click', function(e){
    var t;
    if((t = e.target.closest('[data-close]'))){ closeModal(); return; }
    if((t = e.target.closest('[data-cifra]'))){ e.preventDefault(); e.stopPropagation(); openCifra(t.getAttribute('data-cifra'), t.getAttribute('data-from')); return; }
    if((t = e.target.closest('[data-seal]'))){ e.preventDefault(); e.stopPropagation(); openSources(t.getAttribute('data-seal'), t.getAttribute('data-from')); return; }
    if((t = e.target.closest('[data-article]'))){ openArticle(t.getAttribute('data-article')); return; }
    if((t = e.target.closest('[data-exam]'))){ openExam(+t.getAttribute('data-exam')); return; }
    if((t = e.target.closest('[data-video]'))){ e.preventDefault(); openVideo(t.getAttribute('data-video')); return; }
    if((t = e.target.closest('[data-open]'))){ e.preventDefault(); openPage(t.getAttribute('data-open')); return; }
    if((t = e.target.closest('[data-copy]'))){ var u = new URL(aurl(t.getAttribute('data-copy')), location.href).href; if(navigator.clipboard) navigator.clipboard.writeText(u).then(function(){ toast('Enlace copiado'); },function(){ toast(u); }); else toast(u); return; }
    if((t = e.target.closest('a[href^="#articulo/"]')) && location.hash===t.getAttribute('href')){ e.preventDefault(); route(); }
  });
  document.addEventListener('keydown', function(e){
    if(!modal.classList.contains('open')) return;
    if(e.key==='Escape'){ closeModal(); return; }
    if(e.key==='Tab'){
      var f = $$('a[href],button,input',mBox).filter(function(x){ return x.offsetParent!==null; });
      if(!f.length) return;
      if(e.shiftKey && document.activeElement===f[0]){ e.preventDefault(); f[f.length-1].focus(); }
      else if(!e.shiftKey && document.activeElement===f[f.length-1]){ e.preventDefault(); f[0].focus(); }
    }
  });
  mBox.addEventListener('scroll', function(){ var max = mBox.scrollHeight - mBox.clientHeight; $('#mProg').style.width = max>0 ? (mBox.scrollTop/max*100)+'%' : '0'; }, {passive:true});
  document.addEventListener('submit', function(e){
    var form = e.target; if(!form.hasAttribute('data-nl')) return;
    e.preventDefault();
    var em = $('input[type=email]',form), ck = $('input[type=checkbox]',form), msg = $('.nl-msg',form);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())){ msg.className = 'nl-msg err'; msg.textContent = 'Escribe un correo válido.'; em.focus(); return; }
    if(!ck.checked){ msg.className = 'nl-msg err'; msg.textContent = 'Acepta la política de privacidad.'; ck.focus(); return; }
    store('em-boletin','1'); msg.className = 'nl-msg ok'; msg.textContent = '¡Listo! Mañana a las 7.00 en tu correo.'; em.value = ''; ck.checked = false;
  });
  window.addEventListener('hashchange', route);
}

safe(initGlobal,'global');
safe(initClock,'reloj');
safe(initTicker,'última hora');
safe(initNav,'navegación');
safe(function(){ setSection('portada'); },'portada');
safe(renderHemicycle,'hemiciclo');
safe(initLive,'directo');
safe(initPlayer,'reproductor');
safe(initExams,'examen');
safe(initVideos,'vídeos');
safe(initSearch,'buscador');
safe(initParticipaEvents,'participación: eventos');
safe(initParticipa,'participación');
safe(function(){ if(PAGE){ var ft = $('.foot'); if(ft) ft.parentNode.insertBefore(modal, ft); openArticle(PAGE); var seo = $('#seoArticle'); if(seo) seo.parentNode.removeChild(seo); } else if(location.hash) route(); },'ruta');
})();
