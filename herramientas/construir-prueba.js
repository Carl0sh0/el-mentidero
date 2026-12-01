#!/usr/bin/env node
/* El Mentidero · Prepara la copia para el enlace de prueba de Claude en la carpeta .prueba/
   (el visor de Claude no carga scripts sueltos: los datos van dentro de la página).
   Uso: node herramientas/construir-prueba.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '.prueba');
let s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const data = fs.readFileSync(path.join(ROOT, 'datos', 'noticias.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const tag = '<script src="datos/noticias.js"></script>';
if (!s.includes(tag)) throw new Error('No encuentro la carga de datos en index.html');
s = s.replace(tag, () => '<script>\n' + data + '\n</script>');
s = s.replace(/^<!doctype html>\s*<html lang="es">\s*<head>\s*/i, '').replace(/<\/head>\s*<body>/, '').replace(/<\/body>\s*<\/html>\s*$/, '');
s = s.replace(/<title>[^<]*<\/title>/, '<title>El Mentidero</title>');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'el-mentidero.html'), s);
const imgs = fs.readdirSync(path.join(ROOT, 'img'));
imgs.forEach(f => fs.copyFileSync(path.join(ROOT, 'img', f), path.join(OUT, 'img', f)));
const map = {}; imgs.forEach(f => map['img/' + f] = 'img/' + f);
console.log(JSON.stringify(map));
