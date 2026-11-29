import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {capitulos} from './parques-capitulos.mjs';
const args=process.argv.slice(2),i=args.indexOf('--voz'),voz=i>=0?args[i+1]:'d0S17RELIjkqvUSKy7fr';
if(!voz||voz.startsWith('--'))throw Error('Informe --voz ID.');
execFileSync(process.execPath,['tools/parques-validar.mjs'],{stdio:'inherit'});
for(const cap of capitulos){
 const p='projects/'+cap.slug,hash=createHash('sha256').update(fs.readFileSync(path.join(p,'narracao.txt'))).update(voz).digest('hex'),stamp=path.join(p,'voz-cache.txt');
 try{
  if(fs.readFileSync(stamp,'utf8')===hash){
   const v=JSON.parse(fs.readFileSync(path.join(p,'voz.json'),'utf8'));
   if(v.voz===voz&&fs.statSync(path.join(p,v.audio)).size>0){
    execFileSync(process.execPath,['tools/stickman-cenas-alinhar.mjs',p],{stdio:'inherit'});console.log('Reutilizado:',cap.slug);continue;
   }
  }
 }catch{}
 execFileSync(process.execPath,['tools/voz.mjs','gerar',p,'--provedor','elevenlabs','--voz',voz],{stdio:'inherit'});
 fs.writeFileSync(stamp,hash);
}
