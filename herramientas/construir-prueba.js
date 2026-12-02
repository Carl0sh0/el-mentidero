#!/usr/bin/env node
/* El Mentidero · Prepara la copia para el enlace de prueba de Claude en la carpeta .prueba/
   (el visor de Claude no carga archivos sueltos: estilos, datos y programa van dentro de la página).
   Uso: node herramientas/construir-prueba.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '.prueba');
const leer = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sinCierre = s => s.replace(/<\/script/gi, '<\\/script');
let s = leer('index.html');
const meter = (etiqueta, html) => { if (!s.includes(etiqueta)) throw new Error('No encuentro en index.html: ' + etiqueta); s = s.replace(etiqueta, () => html); };
meter('<link rel="stylesheet" href="css/estilos.css">', '<style>\n' + leer('css/estilos.css').replace(/<\/style/gi, '<\\/style') + '</style>');
meter('<script src="datos/noticias.js"></script>', '<script>\n' + sinCierre(leer('datos/noticias.js')) + '\n</script>');
meter('<script src="js/app.js"></script>', '<script>\n' + sinCierre(leer('js/app.js')) + '\n</script>');
s = s.replace(/^<!doctype html>\s*<html lang="es">\s*<head>\s*/i, '').replace(/<\/head>\s*<body>/, '').replace(/<\/body>\s*<\/html>\s*$/, '');
s = s.replace(/<title>[^<]*<\/title>/, '<title>El Mentidero</title>');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'el-mentidero.html'), s);
const imgs = fs.readdirSync(path.join(ROOT, 'img'));
imgs.forEach(f => fs.copyFileSync(path.join(ROOT, 'img', f), path.join(OUT, 'img', f)));
const map = {}; imgs.forEach(f => map['img/' + f] = 'img/' + f);
console.log(JSON.stringify(map));
