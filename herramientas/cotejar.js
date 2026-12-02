#!/usr/bin/env node
/* El Mentidero · Coteja cada cifra con su documento oficial.
   Uso: node herramientas/cotejar.js             (solo informa)
        node herramientas/cotejar.js --guardar   (marca como cotejadas las que coinciden: dir:1 y hora)

   Cada cifra que se pueda cotejar lleva en datos/noticias.js un campo cot:
     cot:{url:'…pdf', periodo:'NOVIEMBRE DE 2026', fila:'^AMBOS SEXOS', col:0}
       url      documento oficial (PDF o HTML)
       periodo  texto que debe aparecer en el documento; si no está, el documento ya es de otro periodo
       fila     expresión regular de la línea donde está el dato (se usa la primera que coincide)
       col      qué número de esa línea (0 = el primero)
       div      opcional {fila, col}: el valor es fila/div en porcentaje con dec decimales (por defecto 2)
     o, para notas de prensa oficiales en HTML:
     cot:{url:'…', periodo:'en noviembre', patron:'registrado ([0-9.]+) ocupados', signo:'-'}
       patron   expresión regular con el dato entre paréntesis; signo se antepone si el texto lo dice con palabras («menos»)
       escala   multiplica y redondea (p. ej. 0.001 para pasar miles de euros a millones; el número se escribe con puntos de miles)
       coma     la fuente usa punto decimal (10.18): se convierte a coma (10,18)
       paginas  en PDF muy grandes, lee solo las primeras N páginas
   Los escaños y porcentajes de los partidos se cotejan con cifras._esc.cotPartidos:
     {url, periodo, paginas, filas:{pp:'^PP [0-9]', …}, colEsc:{cc:1}, colPct:{cc:3}}  (por defecto, columnas 0 y 2)
     En los CSV usa siempre patron (la coma separa campos, no decimales). En las expresiones, mejor [0-9] que \d.
   Para leer PDF hace falta pdftotext (poppler-utils) o Python con pypdf.
   Si un dato no coincide, NO se cambia: se avisa para que lo revise la redacción. */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'datos', 'noticias.js');
const GUARDAR = process.argv.includes('--guardar');
global.window = {}; eval(fs.readFileSync(F, 'utf8'));
const D = window.EL_MENTIDERO, C = D.cifras || {};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36';

const cache = {};
async function texto(url, paginas) {
  const clave = url + '#' + (paginas || '');
  if (cache[clave]) return cache[clave];
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 45000);
  const r = await fetch(url, { signal: c.signal, headers: { 'User-Agent': UA } }); clearTimeout(t);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  let txt;
  if (/\.pdf($|\?)/i.test(url) || buf.slice(0, 4).toString() === '%PDF') {
    const tmp = path.join(os.tmpdir(), 'mentidero-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.pdf');
    fs.writeFileSync(tmp, buf);
    try { txt = execFileSync('pdftotext', ['-raw', '-enc', 'UTF-8', ...(paginas ? ['-l', String(paginas)] : []), tmp, '-'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }); }
    catch (e) {
      try { txt = execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', 'import sys,pypdf;print("\\n".join(p.extract_text() or "" for p in pypdf.PdfReader(sys.argv[1]).pages[:int(sys.argv[2]) or None]))', tmp, String(paginas || 0)], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }); }
      catch (e2) { throw new Error('no puedo leer el PDF: instala poppler-utils (pdftotext) o pypdf'); }
    } finally { fs.rmSync(tmp, { force: true }); }
  } else txt = buf.toString('utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ');
  return (cache[clave] = txt);
}
const sinAcentos = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const norm = s => String(s).replace(/[−–]/g, '-').replace(/[%\s+]|€|M€|días?/g, '').replace(/^-0,/, '-0,');
const numero = s => parseFloat(norm(s).replace(/\./g, '').replace(',', '.'));
function leer(txt, fila, col) {
  const re = new RegExp(fila, 'm');
  const linea = txt.split(/\r?\n/).find(l => re.test(l.trim()));
  if (!linea) return null;
  const nums = linea.match(/[-−]?\d[\d.]*(?:,\d+)?/g) || [];
  return nums[col] === undefined ? null : nums[col];
}

(async () => {
  const filas = { ok: [], mal: [], periodo: [], error: [] };
  const sinCot = Object.keys(C).filter(k => k[0] !== '_' && !C[k].cot && C[k].est !== 'calculo' && !C[k].dir);
  async function cotejarUno(k, q, publicado) {
    try {
      const txt = await texto(q.url, q.paginas);
      if (q.periodo && !sinAcentos(txt).includes(sinAcentos(q.periodo))) { filas.periodo.push(k + ': el documento ya no es de «' + q.periodo + '» (puede haber dato nuevo) · ' + q.url); return false; }
      let oficial = q.patron ? ((new RegExp(q.patron).exec(txt) || [])[1] || null) : leer(txt, q.fila, q.col || 0);
      if (oficial === null) { filas.error.push(k + ': no encuentro ' + (q.patron ? 'el patrón' : 'la fila /' + q.fila + '/') + ' en ' + q.url); return false; }
      if (q.signo) oficial = q.signo + oficial;
      if (q.escala) oficial = Math.round(parseFloat(String(oficial).replace(',', '.')) * q.escala).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      else if (q.coma) oficial = String(oficial).replace('.', ',');
      if (q.div) {
        const den = leer(txt, q.div.fila, q.div.col || 0);
        if (den === null) { filas.error.push(k + ': no encuentro el divisor /' + q.div.fila + '/'); return false; }
        oficial = (100 * numero(oficial) / numero(den)).toFixed(q.dec === undefined ? 2 : q.dec).replace('.', ',');
      }
      if (norm(oficial) === norm(publicado)) { filas.ok.push(k); return true; }
      filas.mal.push(k + ': publicamos «' + publicado + '» y el documento oficial dice «' + oficial + '» · ' + q.url); return false;
    } catch (e) { filas.error.push(k + ': ' + (e.name === 'AbortError' ? 'la fuente no responde' : e.message) + ' · ' + q.url); return false; }
  }
  for (const [k, c] of Object.entries(C)) if (c.cot && k[0] !== '_') await cotejarUno(k, c.cot, c.v);
  // Escaños y porcentajes de cada partido (claves automáticas esc_ y pct_), contra el informe oficial del escrutinio
  const guardarEsc = [];
  const cp = C._esc && C._esc.cotPartidos;
  if (cp) {
    let todos = true;
    for (const p of D.partidos) {
      const fila = (cp.filas || {})[p.id];
      if (!fila) { filas.error.push('esc_' + p.id + ': sin fila en cotPartidos'); todos = false; continue; }
      const ce = (cp.colEsc || {})[p.id] || 0, cpct = (cp.colPct || {})[p.id] || 2;
      todos = (await cotejarUno('esc_' + p.id, { url: cp.url, periodo: cp.periodo, paginas: cp.paginas, fila, col: ce }, String(p.s))) && todos;
      todos = (await cotejarUno('pct_' + p.id, { url: cp.url, periodo: cp.periodo, paginas: cp.paginas, fila, col: cpct }, p.p.toFixed(2).replace('.', ','))) && todos;
    }
    if (todos) guardarEsc.push('_esc');
  }
  const ahora = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  console.log('COTEJO CON LAS FUENTES OFICIALES · ' + ahora);
  console.log('✓ Coinciden: ' + filas.ok.length + (filas.ok.length ? ' (' + filas.ok.join(', ') + ')' : ''));
  if (filas.mal.length) console.log('✗ NO COINCIDEN (' + filas.mal.length + '):\n  - ' + filas.mal.join('\n  - '));
  if (filas.periodo.length) console.log('↻ Documento de otro periodo (' + filas.periodo.length + '):\n  - ' + filas.periodo.join('\n  - '));
  if (filas.error.length) console.log('? Sin poder cotejar (' + filas.error.length + '):\n  - ' + filas.error.join('\n  - '));
  console.log('· Sin método de cotejo automático todavía: ' + sinCot.length + (sinCot.length ? ' (' + sinCot.join(', ') + ')' : ''));
  if (GUARDAR && filas.ok.length) {
    let s = fs.readFileSync(F, 'utf8');
    filas.ok.filter(k => C[k]).concat(guardarEsc).forEach(k => {
      s = s.replace(new RegExp('^(  ' + k + ':\\{.*)$', 'm'), line => line.replace(/,dir:\d/, '').replace(/,ok:'[^']*'/, ",dir:1,ok:'" + ahora + "'"));
    });
    fs.writeFileSync(F, s);
    console.log('Guardado: ' + (filas.ok.filter(k => C[k]).length + guardarEsc.length) + ' cifras marcadas como cotejadas a las ' + ahora + '.');
  }
  process.exit(filas.mal.length ? 1 : 0);
})();
