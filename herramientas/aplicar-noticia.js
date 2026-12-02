#!/usr/bin/env node
/* El Mentidero · Aplica a datos/noticias.js una noticia nueva o reescrita desde un archivo JSON.
   Evita editar a mano un archivo enorme: se escribe solo lo que cambia.

   Uso:  node herramientas/aplicar-noticia.js <archivo.json>
   Formato del JSON:
     { "id": "a-sanchez",
       "set": { "title": "…", "dek": "…", "time": "…", "rev": "…", "src": ["ce"], "claves": ["…"], "body": ["…", "## Ladillo", "…"] },
       "cifras":  { "clave": { "v": "90 días", "u": "…", "q": "…", "src": "…", "est": "oficial", "per": "…", "ok": "2026-12-02" } },
       "fuentes": { "pr_x": { "o": "Prensa", "t": "Medio · Titular", "u": "https://…" } } }
   - Los campos de "set" sustituyen a los de la noticia (el resto se conserva). Si el id no existe, se crea al principio.
   - "cifras" se añaden (o sustituyen) al registro; "fuentes", a las fuentes.
   Después: node herramientas/comprobar.js y node herramientas/generar-paginas.js */
const fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, '..', 'datos', 'noticias.js');
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const val = v => typeof v === 'string' ? q(v) : JSON.stringify(v);
const lit = v => Array.isArray(v) ? '[' + v.map(lit).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).map(k => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : q(k)) + ':' + lit(v[k])).join(',') + '}' : val(v);
const ORDEN = ['id', 'sec', 'kicker', 'img', 'pos', 'alt', 'cap', 'title', 'dek', 'by', 'time', 'rev', 'seal', 'src', 'lugar', 'claves', 'body'];

function bloque(a) {
  const k = ORDEN.filter(x => a[x] !== undefined).concat(Object.keys(a).filter(x => !ORDEN.includes(x)));
  const l = k.map(x => {
    if (x === 'body') return '  body:[\n' + a.body.map(p => '   ' + q(p)).join(',\n') + '\n  ]';
    if (x === 'claves') return '  claves:[' + a.claves.map(q).join(',') + ']';
    if (x === 'src') return '  src:[' + a.src.map(q).join(',') + ']';
    return x + ':' + val(a[x]);
  });
  // primeras claves en la línea de la llave, como el resto del archivo
  const cab = l.slice(0, 5).map(s => s.trim()).join(', ');
  return '{ ' + cab + ',\n' + l.slice(5).map(s => s.startsWith('  ') ? s : '  ' + s).join(',\n').replace(/,\n  body:/, ',\n  body:') + '}';
}
function insertarEn(s, marca, lineas) {
  const a = s.indexOf(marca); if (a < 0) throw new Error('No encuentro ' + marca);
  const b = s.indexOf('\n},', a); if (b < 0) throw new Error('No encuentro el cierre de ' + marca);
  return s.slice(0, b) + (s.slice(a, b).trimEnd().endsWith(',') || /\{\s*$/.test(s.slice(a, b)) ? '' : ',') + '\n' + lineas + s.slice(b);
}
const [, , f] = process.argv; if (!f) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(1); }
const j = JSON.parse(fs.readFileSync(f, 'utf8'));
global.window = {}; require(DATA); const D = window.EL_MENTIDERO;
const actual = D.noticias.find(n => n.id === j.id);
const nueva = Object.assign({}, actual || { id: j.id }, j.set || {});
let s = fs.readFileSync(DATA, 'utf8');
const ini = s.indexOf("{ id:'" + j.id + "'");
if (ini >= 0) {
  let fin = s.indexOf('\n{ id:', ini + 5); if (fin < 0) fin = s.indexOf('\n]', ini);
  const resto = s.slice(ini, fin), coma = /,\s*$/.test(resto) ? ',' : '';
  s = s.slice(0, ini) + bloque(nueva) + coma + s.slice(fin);
} else { const n = s.indexOf('noticias: [\n') + 'noticias: [\n'.length; s = s.slice(0, n) + bloque(nueva) + ',\n' + s.slice(n); }
if (j.fuentes) for (const [k, v] of Object.entries(j.fuentes)) {
  s = s.replace(new RegExp('\\n  ' + k + ':\\{[^\\n]*\\},?(?=\\n)'), '');
  s = insertarEn(s, 'fuentes: {', '  ' + k + ':' + lit(v));
}
if (j.cifras) for (const [k, v] of Object.entries(j.cifras)) {
  s = s.replace(new RegExp('\\n  ' + k + ':\\{[^\\n]*\\},?(?=\\n)'), '');
  s = insertarEn(s, 'cifras: {', '  ' + k + ':' + lit(v) + ',');
}
fs.writeFileSync(DATA, s);
console.log('✓ ' + j.id + ' aplicada' + (j.cifras ? ' · ' + Object.keys(j.cifras).length + ' cifras' : '') + (j.fuentes ? ' · ' + Object.keys(j.fuentes).length + ' fuentes' : ''));
