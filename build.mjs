/* Prépare le site dans dist/ : les pages de public/, les polices et l'icône du téléphone de Rhouma. */
import fs from 'node:fs';import zlib from 'node:zlib';
const F='node_modules/@fontsource-variable/';
fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});fs.mkdirSync('dist/font',{recursive:true});
fs.copyFileSync(F+'bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2','dist/font/bodoni.woff2');
fs.copyFileSync(F+'bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2','dist/font/bodoni-i.woff2');
fs.copyFileSync(F+'jost/files/jost-latin-wght-normal.woff2','dist/font/jost.woff2');
/* Une cloche blanche sur fond rose, dessinée point par point. */
const N=512,px=Buffer.alloc((N*3+1)*N),disc=(x,y,a,b,r)=>(x-a)**2+(y-b)**2<=r*r;
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const bell=disc(x,y,256,226,92)&&y<=226||y>226&&y<=330&&Math.abs(x-256)<=92||y>330&&y<=362&&Math.abs(x-256)<=92+(y-330),
  c=disc(x,y,256,390,28)?[255,201,60]:bell||disc(x,y,256,128,15)?[255,255,255]:[224,36,111];px.set(c,y*(N*3+1)+1+x*3)}
const part=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),n=Buffer.alloc(4),k=Buffer.alloc(4);n.writeUInt32BE(d.length);k.writeUInt32BE(zlib.crc32(b));return Buffer.concat([n,b,k])},head=Buffer.alloc(13);
head.writeUInt32BE(N,0);head.writeUInt32BE(N,4);head.set([8,2,0,0,0],8);
fs.writeFileSync('dist/rhouma.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',head),part('IDAT',zlib.deflateSync(px)),part('IEND',Buffer.alloc(0))]));
