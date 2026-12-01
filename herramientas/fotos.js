#!/usr/bin/env node
/* El Mentidero · Añade o sustituye una foto en datos/noticias.js y la guarda en img/.
   Solo fotos con licencia que permita publicarlas: Wikimedia Commons (libre) o "Pool Moncloa"
   (uso libre citando la fuente, según el aviso legal de lamoncloa.gob.es).

   Uso:
     node herramientas/fotos.js commons <clave> <idioma:Título_Wikipedia> [más candidatos...]
     node herramientas/fotos.js archivo <clave> <Nombre_de_archivo_en_Commons.jpg>
     node herramientas/fotos.js url <clave> <url-de-la-imagen> "<autor>" "<licencia>" <url-de-la-ficha>
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'datos', 'noticias.js');
const UA = { 'User-Agent': 'news-prototype-image-fetch/1.0' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 90);

async function get(url, json) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status === 429 || r.status >= 500) { await wait(2000 * (i + 1)); continue; }
    if (!r.ok) return null;
    return json ? r.json() : Buffer.from(await r.arrayBuffer());
  }
  return null;
}
async function commonsFile(file) {
  const q = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&titles=' + encodeURIComponent('File:' + file);
  const j = await get(q, true); if (!j) return null;
  const pg = Object.values(j.query.pages)[0], ii = pg.imageinfo && pg.imageinfo[0]; if (!ii) return null;
  const m = ii.extmetadata || {};
  return { img: ii.thumburl || ii.url, autor: strip(m.Artist && m.Artist.value) || 'Autor desconocido', licencia: strip(m.LicenseShortName && m.LicenseShortName.value) || 'Ver ficha', url: ii.descriptionurl };
}
async function fromWikipedia(cands) {
  for (const c of cands) {
    const [lang, ...rest] = c.split(':'); const title = rest.join(':');
    const j = await get(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, true);
    await wait(800);
    const o = j && j.originalimage && j.originalimage.source;
    if (!j || j.type === 'disambiguation' || !o || /\.svg/i.test(o)) continue;
    const info = await commonsFile(decodeURIComponent(o.split('/').pop().split('?')[0]));
    if (info) return info;
  }
  return null;
}
async function save(key, info) {
  const buf = await get(info.img, false); if (!buf) throw new Error('No se pudo descargar ' + info.img);
  const ext = /\.png(\?|$)/i.test(info.img) ? 'png' : 'jpg';
  for (const e of ['jpg', 'png']) { const p = path.join(ROOT, 'img', key + '.' + e); if (fs.existsSync(p)) fs.unlinkSync(p); }
  fs.mkdirSync(path.join(ROOT, 'img'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'img', key + '.' + ext), buf);
  const entry = { f: 'img/' + key + '.' + ext, autor: info.autor, licencia: info.licencia, url: info.url };
  let s = fs.readFileSync(DATA, 'utf8');
  const a = s.indexOf('imagenes: {\n'), b = s.indexOf('\n}', a);
  const block = s.slice(a + 'imagenes: {\n'.length, b).split(',\n').filter(l => l.trim() && !l.trim().startsWith(key + ':'));
  block.push('  ' + key + ':' + JSON.stringify(entry));
  s = s.slice(0, a) + 'imagenes: {\n' + block.join(',\n') + s.slice(b);
  fs.writeFileSync(DATA, s);
  console.log(key, '→', entry.f, '|', entry.autor, '|', entry.licencia, '|', Math.round(buf.length / 1024) + ' KB');
}
(async () => {
  const [mode, key, ...rest] = process.argv.slice(2);
  if (!mode || !key) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(1); }
  let info = null;
  if (mode === 'commons') info = await fromWikipedia(rest);
  else if (mode === 'archivo') info = await commonsFile(rest[0]);
  else if (mode === 'url') info = { img: rest[0], autor: rest[1], licencia: rest[2], url: rest[3] };
  if (!info) { console.error(key, ': no se encontró una foto con licencia libre'); process.exit(2); }
  await save(key, info);
})().catch(e => { console.error(e.message); process.exit(1); });
