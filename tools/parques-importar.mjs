import fs from 'node:fs';
import path from 'node:path';
import {capitulos} from './parques-capitulos.mjs';
import {grupos} from './parques-visuais.mjs';
const origem=process.argv[2];
if(!origem)throw Error('Uso: node tools/parques-importar.mjs "C:\pasta que contém as quatro pastas do ZIP"');
const base=path.resolve(origem);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
let erros=0;
for(const cap of capitulos){
 const root=path.resolve('projects',cap.slug),src=path.join(base,cap.pasta),dst=path.join(root,'assets','geradas');
 const sb=read(path.join(root,'storyboard-base.json'));
 const usados=new Set(grupos[cap.slug].flatMap(g=>g.art));
 fs.mkdirSync(dst,{recursive:true});
 for(const f of usados){
  const de=path.join(src,'ilustracoes',f),para=path.join(dst,f);
  if(fs.existsSync(de))fs.copyFileSync(de,para);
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
   if(!c||!c.autor||!c.licenca||c.titulo!==item.titulo||!fs.existsSync(de))continue;
   fs.copyFileSync(de,para);
   if(fs.readFileSync(de).equals(fs.readFileSync(para)))credits['assets/'+item.arquivo]={...c,rotulo:item.rotulo};
  }
 }
 fs.writeFileSync(destCredit,JSON.stringify(credits,null,2));
 const storyboard=path.join(root,'storyboard.json');
 if(!fs.existsSync(storyboard))fs.copyFileSync(path.join(root,'storyboard-base.json'),storyboard);
 console.log(cap.slug+': '+usados.size+' ilustrações selecionadas; '+Object.keys(credits).length+' fotos com crédito.');
}
const fimOrigem=path.join(base,'Finalizacao','finalizacao.png'),fimDestino=path.resolve('assets/fim-ilustrado/finalizacao.png');
fs.mkdirSync(path.dirname(fimDestino),{recursive:true});
if(fs.existsSync(fimOrigem)){fs.copyFileSync(fimOrigem,fimDestino);console.log('Finalização importada:',fimDestino);}
else if(!fs.existsSync(fimDestino)){console.error('FALTA',fimOrigem);erros++;}
if(erros)process.exitCode=1;
else console.log('Importação concluída. Execute node tools/parques-validar.mjs.');
