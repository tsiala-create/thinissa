/* Sur Netlify : l'état de la maison tient dans un fichier de Netlify Blobs, les photos dans un autre espace. */
import {getStore} from '@netlify/blobs';
import {makeApi,fresh} from '../../api.mjs';
const db=()=>getStore({name:'thinissa',consistency:'strong'}),pics=()=>getStore({name:'thinissa-photos',consistency:'strong'});
const read=async()=>{const r=await db().getWithMetadata('etat',{type:'json'});if(r)return r;await db().setJSON('etat',fresh(),{onlyIfNew:true});return db().getWithMetadata('etat',{type:'json'})};
const store={load:async()=>(await read()).data,
  /* Deux écritures en même temps : la seconde relit et recommence, rien ne se perd. */
  change:async fn=>{for(let i=0;i<12;i++){const{data,etag}=await read(),r=fn(data);data.v++;if((await db().setJSON('etat',data,{onlyIfMatch:etag})).modified)return r;await new Promise(o=>setTimeout(o,40+Math.random()*160*(i+1)))}throw Error('Trop d’écritures en même temps.')},
  putFile:(f,b)=>pics().set(f,b),getFile:f=>pics().get(f,{type:'arrayBuffer'}),delFile:f=>pics().delete(f)};
export default(req,ctx)=>makeApi(store,process.env)(req,ctx.ip);
export const config={path:['/api/*','/files/*']};
