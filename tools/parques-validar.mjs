import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {capitulos} from './parques-capitulos.mjs';
import {grupos,agruparCenas} from './parques-visuais.mjs';
export function imagemValida(f){
 try{
  const r=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',f],{encoding:'utf8',stdio:['ignore','pipe','ignore'],windowsHide:true});
  const s=JSON.parse(r).streams?.[0];return s?.width>=1280&&s?.height>=720;
 }catch{return false;}
}
export function selecionarImagens(root,cap,sb,hashes){
 const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
 const manifest=read('fontes.json');let credits={};try{credits=read('assets/creditos.json');}catch{}
 const escolhidos={};
 const cenas=agruparCenas(sb,cap,manifest,(f,doc)=>{
  const file=path.join(root,f);
  if(doc&&(!credits[f]?.autor||!credits[f]?.licenca||!credits[f]?.fonte))return false;
  if(!imagemValida(file))return false;
  const hash=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if(hashes.has(hash))return false;
  hashes.add(hash);if(doc)escolhidos[f]=credits[f];return true;
 });
 return {cenas,local:escolhidos};
}
if(process.argv[1]&&path.basename(process.argv[1])==='parques-validar.mjs'){
 let erros=0;const hashes=new Set();
 for(const cap of capitulos){
  try{
   const root=path.join('projects',cap.slug),sb=JSON.parse(fs.readFileSync(path.join(root,'storyboard.json'),'utf8'));
   const {cenas,local}=selecionarImagens(root,cap,sb,hashes);
   const planos=cenas.flatMap(c=>c.hibrido.planos);
   console.log(cap.slug+': '+planos.filter(p=>p.ilustracao).length+' ilustrações nativas; '+Object.keys(local).length+' fotos válidas e únicas.');
  }catch(e){console.error(e.message);erros++;}
 }
 if(!imagemValida('assets/fim-ilustrado/finalizacao.png')){console.error('Finalização ausente ou inválida. Importe o pacote Revisao_3.');erros++;}
 if(erros)process.exitCode=1;else console.log('Validação concluída. Nenhum arquivo de imagem repetido; fotos opcionais ausentes não bloqueiam.');
}
