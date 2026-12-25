/* Version sans serveur, pour Netlify : copie public/ dans dist/ et active la mémoire locale. */
import fs from 'node:fs';
fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});fs.mkdirSync('dist/font',{recursive:true});
for(const[n,f]of Object.entries({'bodoni.woff2':'bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2','bodoni-i.woff2':'bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2','jost.woff2':'jost/files/jost-latin-wght-normal.woff2'}))fs.copyFileSync('node_modules/@fontsource-variable/'+f,'dist/font/'+n);
const h=fs.readFileSync('dist/index.html','utf8');fs.writeFileSync('dist/index.html',h.replace('<title>','<meta name="thinissa-local" content="1">\n<meta name="robots" content="noindex">\n<title>'));
