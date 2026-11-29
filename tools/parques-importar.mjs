import fs from 'node:fs';
import path from 'node:path';
import {capitulos} from './parques-capitulos.mjs';
const origem=process.argv[2];
if(!origem)throw Error('Uso: node tools/parques-importar.mjs "C:\pasta que contém as quatro pastas do ZIP"');
const base=path.resolve(origem);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
let erros=0;
for(const cap of capitulos){
 const root=path.resolve('projects',cap.slug),src=path.join(base,cap.pasta),dst=path.join(root,'assets','geradas');
 const sb=read(path.join(root,'storyboard-base.json'));
 const usados=new Set(sb.cenas.flatMap(c=>c.hibrido.planos.map(p=>p.ilustracao).filter(Boolean)).map(f=>path.basename(f)));
 fs.mkdirSync(dst,{recursive:true});
 for(const f of usados){
  const de=path.join(src,'ilustracoes',f),para=path.join(dst,f);
  if(fs.existsSync(de)){if(!fs.existsSync(para))fs.copyFileSync(de,para);else if(!fs.readFileSync(de).equals(fs.readFileSync(para))){console.warn('Arquivo local diferente, preservado:',para);}}
  if(!fs.existsSync(para)){console.error('FALTA',de);erros++;}
 }
 // Os demais PNGs do pacote não são importados: alguns representam acidentes incorretamente.
 const creditFile=path.join(src,'fotografias_reais','creditos.json');
 const destCredit=path.join(root,'assets','creditos.json');let credits={};
 if(fs.existsSync(destCredit))credits=read(destCredit);
 if(fs.existsSync(creditFile)){
  const local=read(creditFile);
  for(const item of read(path.join(root,'fontes.json'))){
   const c=local[item.arquivo],de=path.join(src,'fotografias_reais',item.arquivo),para=path.join(root,'assets',item.arquivo);
   if(!c||!c.autor||!c.licenca||!fs.existsSync(de))continue;
   if(!fs.existsSync(para))fs.copyFileSync(de,para);
   if(fs.readFileSync(de).equals(fs.readFileSync(para)))credits['assets/'+item.arquivo]={...c,rotulo:item.rotulo};
  }
 }
 fs.writeFileSync(destCredit,JSON.stringify(credits,null,2));
 const storyboard=path.join(root,'storyboard.json');
 if(!fs.existsSync(storyboard))fs.copyFileSync(path.join(root,'storyboard-base.json'),storyboard);
 console.log(cap.slug+': '+usados.size+' ilustrações selecionadas; '+Object.keys(credits).length+' fotos com crédito.');
}
if(erros)process.exitCode=1;
else console.log('Importação concluída. Execute node tools/parques-validar.mjs.');
