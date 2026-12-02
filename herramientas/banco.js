#!/usr/bin/env node
/* El Mentidero · Banco de fotos con licencia (como el archivo de una agencia).
   El banco vive en datos/banco.json y sus fotos en img/. Solo entran fotos que se pueden publicar:
   CC0, CC BY, CC BY-SA, dominio público, Pool Moncloa, Irekia. Nada NC, ND ni «todos los derechos reservados».

   Uso diario (rápido):
     node herramientas/banco.js sugerir <id-noticia>            las 3 mejores fotos del banco para esa noticia
     node herramientas/banco.js buscar <palabras>               busca en el banco por persona, tema o lugar
     node herramientas/banco.js poner <id-noticia> <id-foto>    pone la foto en la noticia (img, alt, cap) y la registra
   Si no hay foto adecuada, traer una nueva al banco:
     node herramientas/banco.js buscar-commons <texto>          candidatos de Wikimedia Commons con licencia válida
     node herramientas/banco.js commons <id> "<Archivo.jpg>" "<etiquetas>"
     node herramientas/banco.js flickr <id> <url-foto-flickr> "<etiquetas>" ["<autor>"]   (solo CC0 o CC BY)
     node herramientas/banco.js url <id> <url-imagen> "<autor>" "<licencia>" <url-ficha> "<etiquetas>"
     node herramientas/banco.js lista                           todo el banco
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'datos', 'noticias.js'), BANCO = path.join(ROOT, 'datos', 'banco.json');
const UA = { 'User-Agent': 'ElMentidero-banco/1.0 (redaccion)' };
const MALA = /\b(NC|ND)\b|non.?commercial|no.?deriv|all rights reserved|todos los derechos/i;
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const stop = new Set('para como pero este esta esos esas desde entre sobre tras hasta tambien cuando donde porque sera seran sido tiene tienen hacer segun mas menos muy otro otra otros otras ante bajo cada todo toda todos todas'.split(' '));
const palabras = s => norm(s).split(/[^a-z0-9ñ]+/).filter(w => w.length > 3 && !stop.has(w));
const leer = () => fs.existsSync(BANCO) ? JSON.parse(fs.readFileSync(BANCO, 'utf8')) : [];
const guardar = b => fs.writeFileSync(BANCO, '[\n' + b.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');
function cargar() { global.window = {}; delete require.cache[require.resolve(DATA)]; require(DATA); return window.EL_MENTIDERO; }
async function get(url, json) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status === 429 || r.status >= 500) { await wait(2000 * (i + 1)); continue; }
    if (!r.ok) return null;
    return json ? r.json() : Buffer.from(await r.arrayBuffer());
  }
  return null;
}
const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const buena = l => !MALA.test(l) && /(CC0|CC BY|Public domain|Dominio p|Attribution|Pool Moncloa|Irekia|uso libre|PD)/i.test(l);

function guardarFoto(buf, id, ext) {
  fs.mkdirSync(path.join(ROOT, 'img'), { recursive: true });
  for (const e of ['jpg', 'png']) { const p = path.join(ROOT, 'img', id + '.' + e); if (fs.existsSync(p)) fs.unlinkSync(p); }
  fs.writeFileSync(path.join(ROOT, 'img', id + '.' + ext), buf);
  return 'img/' + id + '.' + ext;
}
function alBanco(e) {
  const b = leer().filter(x => x.id !== e.id); b.push(e); guardar(b);
  console.log('✓ banco:', e.id, '|', e.autor, '|', e.licencia, '|', e.f);
}
function puntua(texto, f) {
  const t = new Set(palabras(texto)); let p = 0;
  for (const w of palabras(f.tags + ' ' + (f.pie || ''))) if (t.has(w)) p += (f.tags.includes(w) ? 3 : 1);
  return p;
}
function ponerImagen(id, f) {
  let s = fs.readFileSync(DATA, 'utf8');
  const i = s.indexOf("id:'" + id + "'"); if (i < 0) throw new Error('No existe la noticia ' + id);
  let j = s.indexOf('\n{ id:', i + 5); if (j < 0) j = s.indexOf('\n]', i);
  let blq = s.slice(i, j);
  const q = t => "'" + String(t).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  const pie = f.pie || f.tags.split(',')[0];
  blq = blq.replace(/img:'[^']*'/, 'img:' + q(f.id));
  blq = blq.replace(/alt:'(?:[^'\\]|\\.)*'/, 'alt:' + q(pie));
  blq = blq.replace(/cap:'(?:[^'\\]|\\.)*'/, 'cap:' + q(pie));
  s = s.slice(0, i) + blq + s.slice(j);
  if (!new RegExp("\\n  '?" + f.id + "'?:").test(s.slice(s.indexOf('imagenes: {'), s.indexOf('\n}', s.indexOf('imagenes: {'))))) {
    const a = s.indexOf('imagenes: {\n'), b = s.indexOf('\n}', a);
    s = s.slice(0, b) + ',\n  ' + (/^[A-Za-z_][A-Za-z0-9_]*$/.test(f.id) ? f.id : "'" + f.id + "'") + ':' + JSON.stringify({ f: f.f, autor: f.autor, licencia: f.licencia, url: f.url }) + s.slice(b);
  }
  fs.writeFileSync(DATA, s);
  console.log('✓ ' + id + ' ← ' + f.id + ' (' + pie + ')\n  Revisa que el pie de foto describa el acto y la fecha reales.');
}

(async () => {
  const [cmd, a, b, c, d, e, g] = process.argv.slice(2);
  const banco = leer();
  if (cmd === 'lista') banco.forEach(x => console.log(x.id.padEnd(22), x.licencia.padEnd(14), x.tags.slice(0, 70)));
  else if (cmd === 'buscar') {
    const q = palabras([a, b, c, d].join(' '));
    banco.map(f => [q.filter(w => norm(f.tags + ' ' + (f.pie || '')).includes(w)).length, f]).filter(x => x[0]).sort((x, y) => y[0] - x[0])
      .forEach(([n, f]) => console.log(f.id.padEnd(22), f.licencia.padEnd(14), (f.pie || f.tags).slice(0, 90)));
  } else if (cmd === 'sugerir') {
    const n = cargar().noticias.find(x => x.id === a); if (!n) throw new Error('No existe ' + a);
    const txt = [n.title, n.title, n.dek, n.kicker, (n.claves || []).join(' '), n.body.join(' ')].join(' ');
    banco.map(f => [puntua(txt, f), f]).sort((x, y) => y[0] - x[0]).slice(0, 3)
      .forEach(([p, f]) => console.log(String(p).padStart(3), f.id.padEnd(22), f.licencia.padEnd(12), (f.pie || f.tags).slice(0, 80), f.id === n.img ? '(ya puesta)' : ''));
  } else if (cmd === 'poner') {
    const f = banco.find(x => x.id === b); if (!f) throw new Error('No está en el banco: ' + b); ponerImagen(a, f);
  } else if (cmd === 'buscar-commons') {
    const q = [a, b, c, d].filter(Boolean).join(' ');
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|size|extmetadata';
    const j = await get(u, true); const pgs = j && j.query ? Object.values(j.query.pages) : [];
    const r = pgs.map(p => { const i = p.imageinfo[0], m = i.extmetadata || {}; return { t: p.title.replace('File:', ''), w: i.width, l: strip(m.LicenseShortName && m.LicenseShortName.value), f: (m.DateTimeOriginal ? strip(m.DateTimeOriginal.value) : '').slice(0, 10), au: strip(m.Artist && m.Artist.value).slice(0, 30) }; })
      .filter(x => x.w >= 1200 && buena(x.l) && !/\.(svg|tif|pdf)$/i.test(x.t)).sort((x, y) => y.f.localeCompare(x.f));
    r.forEach(x => console.log((x.f || '?').padEnd(10), x.l.padEnd(12), String(x.w).padStart(5), x.au.padEnd(30), x.t));
    if (!r.length) console.log('Sin candidatos con licencia válida.');
  } else if (cmd === 'commons') {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1600&titles=' + encodeURIComponent('File:' + b.replace(/^File:/, ''));
    const j = await get(u, true), ii = j && Object.values(j.query.pages)[0].imageinfo; if (!ii) throw new Error('Archivo no encontrado');
    const m = ii[0].extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value);
    if (!buena(lic)) throw new Error('Licencia no válida: ' + lic);
    const buf = await get(ii[0].thumburl || ii[0].url, false), ext = /\.png/i.test(b) ? 'png' : 'jpg';
    const fecha = m.DateTimeOriginal ? strip(m.DateTimeOriginal.value).slice(0, 10) : '';
    alBanco({ id: a, f: guardarFoto(buf, a, ext), autor: strip(m.Artist && m.Artist.value).slice(0, 80) || 'Autor desconocido', licencia: lic, url: ii[0].descriptionurl, tags: c || a, fecha, pie: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 110) });
  } else if (cmd === 'flickr') {
    const h = await get(b, false); if (!h) throw new Error('No se pudo abrir la ficha'); const t = h.toString('utf8');
    const lic = +((t.match(/"license":\s*"?(\d+)/) || [])[1]);
    if (![9, 4, 11, 10].includes(lic)) throw new Error('Licencia Flickr ' + lic + ' no válida (solo CC0 o CC BY; 0 = todos los derechos reservados)');
    const nombre = { 9: 'CC0', 10: 'Dominio público', 4: 'CC BY', 11: 'CC BY' }[lic];
    const img = ((t.match(/property="og:image"\s+content="([^"]+)"/) || [])[1] || '').replace(/_[a-z]\.jpg/, '_b.jpg');
    const autor = e || strip((t.match(/"ownername":"([^"]+)"/) || t.match(/"realname":"([^"]+)"/) || [])[1]) || 'Flickr';
    const tit = strip((t.match(/property="og:title"\s+content="([^"]+)"/) || [])[1]);
    const buf = await get(img, false); if (!buf) throw new Error('No se pudo bajar la imagen: ' + img);
    alBanco({ id: a, f: guardarFoto(buf, a, 'jpg'), autor: autor + ' (Flickr)', licencia: nombre, url: b, tags: c || a, pie: tit });
  } else if (cmd === 'url') {
    if (!buena(d)) throw new Error('Licencia no válida: ' + d);
    const buf = await get(b, false); if (!buf) throw new Error('No se pudo bajar la imagen');
    alBanco({ id: a, f: guardarFoto(buf, a, /\.png/i.test(b) ? 'png' : 'jpg'), autor: c, licencia: d, url: e, tags: g || a });
  } else console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace('/*', ''));
})().catch(x => { console.error('✗', x.message); process.exit(1); });
