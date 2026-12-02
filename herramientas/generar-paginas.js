#!/usr/bin/env node
/* El Mentidero · Genera una página propia por noticia (noticia/<id>.html), sitemap.xml y robots.txt.
   Cada página es una copia de index.html con su título, descripción, Open Graph y datos estructurados
   (NewsArticle) y con el texto completo ya escrito, para que se lea sin JavaScript y Google lo indexe.
   Con JavaScript, js/app.js (body data-articulo) pinta encima el lector completo con fichas de cifras.

   Uso:  node herramientas/generar-paginas.js            (ejecutar tras cambiar noticias, antes de publicar)
   Al publicar con dominio:  BASE_URL=https://dominio node herramientas/generar-paginas.js
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const BASE_URL = (process.env.BASE_URL || '').replace(/\/$/, '');
global.window = {}; require(path.join(ROOT, 'datos', 'noticias.js'));
const D = window.EL_MENTIDERO;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d) => { const p = Math.abs(n).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '−' : '') + p.join(','); };

// Valor visible de {{clave}} (misma lógica que cifra() de js/app.js)
function cifra(id) {
  const C = D.cifras || {};
  if (C[id] && id[0] !== '_') return C[id];
  const m = /^(esc|pct|dif)_(\w+)$/.exec(id); if (!m) return null;
  const p = D.partidos.find(x => x.id === m[2]); if (!p) return null;
  if (m[1] === 'esc') return { v: String(p.s) };
  if (m[1] === 'pct') return { v: fmt(p.p, 2) + ' %' };
  if (p.d === null) return null;
  return { v: (p.d > 0 ? '+' : '−') + Math.abs(p.d) };
}
const plano = s => String(s).replace(/\{\{(\w+)\}\}/g, (_, id) => { const c = cifra(id); return c ? c.v : ''; });
const rico = s => esc(plano(s)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// «1 dic. 2026 · 12:20» (hora de Madrid) → ISO con zona horaria
const MES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12 };
function ultimoDomingo(y, m) { const d = new Date(Date.UTC(y, m, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.getUTCDate(); }
function iso(t) {
  const m = String(t).match(/(\d+) ([a-z]+)\.? (\d{4})(?: · (\d\d):(\d\d))?/); if (!m) return undefined;
  const y = +m[3], mo = MES[m[2]], d = +m[1], hh = +(m[4] || 12), mm = +(m[5] || 0);
  const ini = Date.UTC(y, 2, ultimoDomingo(y, 3), 1), fin = Date.UTC(y, 9, ultimoDomingo(y, 10), 1);
  const u = Date.UTC(y, mo - 1, d, hh - 1, mm);
  const off = (u >= ini && u < fin) ? 2 : 1;
  const p = n => String(n).padStart(2, '0');
  return y + '-' + p(mo) + '-' + p(d) + 'T' + p(hh) + ':' + p(mm) + ':00+0' + off + ':00';
}
const abs = u => BASE_URL ? BASE_URL + '/' + u : '../' + u;

function cuerpo(a) {
  let out = '', lista = [];
  const flush = () => { if (lista.length) { out += '<ul>' + lista.join('') + '</ul>'; lista = []; } };
  a.body.forEach(p => {
    if (p.startsWith('- ')) { lista.push('<li>' + rico(p.slice(2)) + '</li>'); return; }
    flush();
    if (p === '[[resultados]]') return;
    out += p.startsWith('## ') ? '<h2>' + esc(p.slice(3)) + '</h2>' : '<p>' + rico(p) + '</p>';
  });
  flush(); return out;
}
function articulo(a) {
  return '<div id="seoArticle"><article>' +
    '<h1>' + esc(a.title) + '</h1><p class="dek">' + esc(a.dek) + '</p>' +
    '<p class="meta">' + esc(a.by) + ' · ' + (a.lugar ? esc(a.lugar) + ' · ' : '') + esc(a.time) + '</p>' +
    (a.claves && a.claves.length ? '<h2>Lo esencial</h2><ul>' + a.claves.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>' : '') +
    cuerpo(a) +
    '<h2>Fuentes</h2><ul>' + a.src.map(k => { const s = D.fuentes[k]; return s ? '<li>' + esc(s.o) + ' · <a href="' + esc(s.u) + '">' + esc(s.t) + '</a></li>' : ''; }).join('') + '</ul>' +
    '<p><a href="../index.html">← Portada de El Mentidero</a></p></article></div>';
}
function cabeza(a) {
  const f = D.imagenes[a.img], img = f ? abs(f.f) : '';
  const url = BASE_URL ? BASE_URL + '/noticia/' + a.id + '.html' : a.id + '.html';
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title.slice(0, 110), description: a.dek, inLanguage: 'es-ES',
    datePublished: iso(a.time), dateModified: iso(a.rev || a.time), author: { '@type': 'Organization', name: 'El Mentidero' },
    publisher: { '@type': 'Organization', name: 'El Mentidero' } };
  if (img) ld.image = [img];
  if (BASE_URL) ld.mainEntityOfPage = url;
  return '<title>' + esc(a.title) + ' — El Mentidero</title>\n<meta name="description" content="' + esc(a.dek) + '">\n' +
    (BASE_URL ? '<link rel="canonical" href="' + esc(url) + '">\n' : '') +
    '<meta property="og:type" content="article"><meta property="og:site_name" content="El Mentidero"><meta property="og:locale" content="es_ES">\n' +
    '<meta property="og:title" content="' + esc(a.title) + '"><meta property="og:description" content="' + esc(a.dek) + '">\n' +
    (img ? '<meta property="og:image" content="' + esc(img) + '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + esc(img) + '">\n' : '') +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n';
}

const plantilla = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
fs.rmSync(path.join(ROOT, 'noticia'), { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, 'noticia'), { recursive: true });
D.noticias.forEach(a => {
  let h = plantilla;
  h = h.replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, () => cabeza(a).trim());
  for (const [de, a2] of [['href="css/', 'href="../css/'], ['src="datos/', 'src="../datos/'], ['src="js/', 'src="../js/'], ['href="noticia/', 'href="']]) h = h.split(de).join(a2);
  h = h.replace(/(<a\b[^>]*?\bhref=")#/g, '$1../index.html#');
  h = h.replace('<body>', '<body data-articulo="' + a.id + '">');
  h = h.replace('<main id="main">', () => articulo(a) + '\n<main id="main">');
  fs.writeFileSync(path.join(ROOT, 'noticia', a.id + '.html'), h);
});
const U = BASE_URL || '.';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [U + '/'].concat(D.noticias.map(a => U + '/noticia/' + a.id + '.html')).map(u => '  <url><loc>' + u + '</loc></url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (BASE_URL ? 'Sitemap: ' + BASE_URL + '/sitemap.xml\n' : ''));
console.log('Páginas generadas: ' + D.noticias.length + ' en noticia/ · sitemap.xml · robots.txt' + (BASE_URL ? '' : ' (sin BASE_URL: enlaces relativos; define BASE_URL al publicar)'));
