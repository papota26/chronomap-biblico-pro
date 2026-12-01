// Convierte dist-artifact/index.html en un fragmento publicable (sin <html>/<head>/<body>).
import { readFileSync, writeFileSync } from 'node:fs';
const s = readFileSync('dist-artifact/index.html', 'utf8');
let head = s.match(/<head>([\s\S]*)<\/head>/)[1];
const body = s.match(/<body>([\s\S]*)<\/body>/)[1];
head = head.replace(/<meta charset[^>]*>\s*/, '').replace(/<meta name="viewport"[^>]*>\s*/, '');
const title = head.match(/<title>.*?<\/title>/)[0];
head = head.replace(title, '');
// Iconos y manifiesto sólo tienen sentido en el sitio publicado (GitHub Pages).
head = head.replace(/\s*<link rel="(apple-touch-icon|icon|manifest)"[^>]*>/g, '');
writeFileSync('dist-artifact/chronomap.html', `${title}\n${head.trim()}\n${body.trim()}\n`);
console.log('dist-artifact/chronomap.html listo');
