#!/usr/bin/env node
/* El Mentidero · Comprueba que los datos son coherentes antes de publicar.
   Uso: node herramientas/comprobar.js            (rápido)
        node herramientas/comprobar.js --enlaces  (además abre cada enlace de las fuentes) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
eval(fs.readFileSync(path.join(ROOT, 'datos', 'noticias.js'), 'utf8'));
const D = window.EL_MENTIDERO, html = ['index.html', 'js/app.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const P = []; const ok = (c, m) => { if (!c) P.push(m); };
const SECCIONES = ['politica', 'congreso', 'economia', 'autonomias', 'datos'];
const byId = {};
D.noticias.forEach(a => {
  ok(!byId[a.id], 'id duplicado: ' + a.id); byId[a.id] = a;
  ok(a.fig || D.imagenes[a.img], a.id + ': sin foto ni cifra (img "' + a.img + '")');
  if (!a.fig) { ok(a.alt, a.id + ': falta alt'); ok(a.cap, a.id + ': falta pie de foto'); }
  (a.src || []).forEach(k => ok(D.fuentes[k], a.id + ': fuente inexistente ' + k));
  ok((a.src || []).length, a.id + ': sin fuentes');
  a.sec.forEach(s => ok(SECCIONES.includes(s), a.id + ': sección inexistente ' + s));
  ['title', 'dek', 'by', 'time', 'kicker', 'seal'].forEach(f => ok(a[f], a.id + ': falta ' + f));
  ok(/^\d{1,2} (ene|feb|mar|abr|may|jun|jul|ago|sept|oct|nov|dic)\. \d{4}( · \d\d:\d\d)?$/.test(a.time), a.id + ': fecha con formato raro "' + a.time + '"');
  ok(Array.isArray(a.body) && a.body.length, a.id + ': sin cuerpo');
});
D.portada.forEach(id => { ok(byId[id], 'portada: ' + id + ' no existe'); ok(!byId[id] || D.imagenes[byId[id].img], 'portada: ' + id + ' no tiene foto (en portada, toda noticia lleva foto con licencia)'); });
D.noticias.forEach(a => { if (a.img && D.imagenes[a.img]) ok(a.alt && a.cap, a.id + ': con foto necesita alt y cap'); });
ok((D.portada.length - 1) % 3 === 0, 'portada: "Lo último" debería tener 3, 6 o 9 noticias (ahora ' + (D.portada.length - 1) + ')');
D.ultimaHora.forEach(t => ok(byId[t[2]], 'última hora: ' + t[2] + ' no existe'));
D.minuto.forEach(l => ok(!l.a || byId[l.a], 'minuto a minuto: ' + l.a + ' no existe'));
D.examenes.forEach(x => (x.src || []).forEach(k => ok(D.fuentes[k], 'examen "' + x.title + '": fuente ' + k)));
D.videos.forEach(v => { (v.src || []).forEach(k => ok(D.fuentes[k], 'vídeo ' + v.id + ': fuente ' + k)); ok(v.graphic || D.imagenes[v.img], 'vídeo ' + v.id + ' sin imagen'); });
if (fs.existsSync(path.join(ROOT, 'noticia'))) {
  const hay = fs.readdirSync(path.join(ROOT, 'noticia')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
  const faltan = D.noticias.filter(a => !hay.includes(a.id)).map(a => a.id), sobran = hay.filter(id => !byId[id]);
  ok(!faltan.length && !sobran.length, 'noticia/: páginas desactualizadas (faltan: ' + faltan.join(', ') + ' · sobran: ' + sobran.join(', ') + '). Ejecuta: node herramientas/generar-paginas.js');
}
const MALA = /(NC|ND)|non.?commercial|no.?deriv|all rights reserved|todos los derechos/i;
Object.values(D.imagenes).forEach(i => ok(!MALA.test(i.licencia), 'foto con licencia no válida (NC/ND/reservada): ' + i.f + ' · ' + i.licencia));
let banco = []; try { banco = JSON.parse(fs.readFileSync(path.join(ROOT, 'datos', 'banco.json'), 'utf8')); } catch (e) {}
banco.forEach(f => { ok(fs.existsSync(path.join(ROOT, f.f)), 'banco ' + f.id + ': falta el archivo ' + f.f); ok(f.autor && f.licencia && /^https:/.test(f.url) && f.tags, 'banco ' + f.id + ': falta autor, licencia, ficha o etiquetas'); ok(!MALA.test(f.licencia), 'banco ' + f.id + ': licencia no válida (' + f.licencia + ')'); });
Object.entries(D.imagenes).forEach(([k, i]) => { ok(fs.existsSync(path.join(ROOT, i.f)), 'foto ' + k + ': falta el archivo ' + i.f); ok(i.autor && i.licencia && /^https:\/\//.test(i.url), 'foto ' + k + ': falta autor, licencia o ficha'); });
Object.entries(D.fuentes).forEach(([k, s]) => ok(/^https:\/\//.test(s.u), 'fuente ' + k + ': enlace no https'));
const seats = D.partidos.reduce((s, p) => s + p.s, 0); ok(seats === 350, 'los escaños suman ' + seats);
[...new Set([...html.matchAll(/data-open="([^"]+)"/g)].map(m => m[1]))].forEach(k => ok(['newsletter', 'moderacion'].includes(k) || html.includes('  ' + k + ':{'), 'botón sin página: ' + k));
// ---- Cifras con ficha ----
const C = D.cifras || {}, EST = ['oficial', 'provisional', 'calculo', 'atribuido'];
const partido = id => D.partidos.find(p => p.id === id);
const existe = id => { if (C[id] && id[0] !== '_') return true; const m = /^(esc|pct|dif)_(\w+)$/.exec(id); return !!(m && partido(m[2]) && (m[1] !== 'dif' || partido(m[2]).d !== null)); };
Object.entries(C).forEach(([k, c]) => {
  if (k[0] === '_') { ok(D.fuentes[c.src] && EST.includes(c.est), 'cifra ' + k + ': fuente o tipo no válido'); return; }
  ['v', 'u', 'q', 'per', 'src', 'est', 'ok'].forEach(f => ok(c[f], 'cifra ' + k + ': falta ' + f));
  ok(D.fuentes[c.src], 'cifra ' + k + ': fuente inexistente ' + c.src);
  ok(EST.includes(c.est), 'cifra ' + k + ': tipo "' + c.est + '" no válido (' + EST.join(', ') + ')');
  ok(!isNaN(Date.parse(c.ok)), 'cifra ' + k + ': fecha de comprobación no válida');
  if (c.est === 'calculo') { ok(c.m, 'cifra ' + k + ': un cálculo necesita su método (m)'); ok((c.de || []).length, 'cifra ' + k + ': un cálculo necesita sus datos de partida (de)'); }
  if (c.est === 'atribuido') ok(/^pr_/.test(c.src), 'cifra ' + k + ': lo atribuido debe citar una fuente de prensa');
  (c.de || []).forEach(d => ok(existe(d), 'cifra ' + k + ': dato de partida inexistente ' + d));
  (c.via || []).forEach(v => ok(D.fuentes[v], 'cifra ' + k + ': medio inexistente ' + v));
});
const usadas = new Set();
const tokens = s => [...String(s).matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
D.noticias.forEach(a => {
  ['title', 'dek', 'cap', 'alt'].forEach(f => ok(!tokens(a[f] || '').length, a.id + ': no uses {{cifras}} en ' + f));
  a.body.forEach(p => tokens(p).forEach(t => { ok(existe(t), a.id + ': cifra inexistente {{' + t + '}}'); usadas.add(t); }));
  (a.stats || []).forEach(s => { if (s.k) { ok(existe(s.k), a.id + ': stats con cifra inexistente ' + s.k); usadas.add(s.k); } });
});
[...html.matchAll(/data-cifra="(\w+)"/g)].forEach(m => { ok(existe(m[1]), 'index.html: data-cifra inexistente ' + m[1]); usadas.add(m[1]); });
// Cobertura: números que aparecen en el texto de las noticias sin ficha (aproximado: no cuenta años, artículos de leyes, horas ni días del mes)
const MESES = '(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)';
const sinFicha = {}; let nSin = 0, nCon = 0;
D.noticias.forEach(a => {
  const txt = a.body.filter(p => p !== '[[resultados]]').join(' \n ');
  nCon += tokens(txt).length;
  const limpio = txt.replace(/\{\{\w+\}\}/g, ' ');
  const re = /(?<![\w.,])[−-]?\d[\d.]*(?:,\d+)?(?:\s?%)?/g; let m;
  while ((m = re.exec(limpio))) {
    const n = m[0].replace(/\.$/, ''), antes = limpio.slice(Math.max(0, m.index - 12), m.index), despues = limpio.slice(m.index + n.length, m.index + n.length + 16);
    if (/^(19|20)\d\d$/.test(n)) continue;                                   // años
    if (antes.lastIndexOf('«') > antes.lastIndexOf('»')) continue;            // dentro de una cita
    if (/(arts?\.|artículos?|Ley|Directiva|Decreto|Reglamento)\s*$/i.test(antes)) continue;
    if (/^\d{1,2}\.\d\d$/.test(n) || /^:\d\d\b/.test(despues) || /\b\d{1,2}:$/.test(antes)) continue; // horas (10.00 o 14:25)
    if (new RegExp('^\\s*(de ' + MESES + '|al \\d|y \\d+ de ' + MESES + '|[\u2013-]\\d+ de ' + MESES + '|-N)').test(despues)) continue; // fechas
    if (/^(1|2)$/.test(n)) continue;                                          // «1», «2» sueltos
    (sinFicha[a.id] = sinFicha[a.id] || []).push(n); nSin++;
  }
});
const cif = Object.keys(C).filter(k => k[0] !== '_');
const cotejadas = cif.filter(k => C[k].dir || C[k].est === 'calculo').length;
console.log('Cifras con ficha: ' + cif.length + ' en el registro (' + cotejadas + ' cotejadas o calculadas, ' + (cif.length - cotejadas) + ' pendientes de cotejo directo) · ' + usadas.size + ' distintas en uso');
console.log('Cobertura del texto: ' + nCon + ' cifras con ficha y ' + nSin + ' posibles sin ficha (' + Math.round(100 * nCon / Math.max(1, nCon + nSin)) + ' %)');
if (process.argv.includes('--cifras')) Object.entries(sinFicha).forEach(([id, l]) => console.log('  ' + id + ': ' + l.join(' · ')));
const porSeccion = {}; D.noticias.forEach(a => a.sec.forEach(s => porSeccion[s] = (porSeccion[s] || 0) + 1));
console.log('Noticias:', D.noticias.length, '· Fuentes:', Object.keys(D.fuentes).length, '· Fotos:', Object.keys(D.imagenes).length, '· Por sección:', JSON.stringify(porSeccion));
(async () => {
  if (process.argv.includes('--enlaces')) {
    for (const [k, s] of Object.entries(D.fuentes)) {
      try { const c = new AbortController(); setTimeout(() => c.abort(), 20000);
        const r = await fetch(s.u, { signal: c.signal, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36' } });
        if (!r.ok) console.log('  aviso enlace', r.status, k, s.u);
      } catch (e) { console.log('  aviso enlace', 'sin respuesta', k, s.u); }
    }
  }
  if (P.length) { console.log('\nPROBLEMAS (' + P.length + '):\n- ' + P.join('\n- ')); process.exit(1); }
  console.log('Todo correcto.');
})();
