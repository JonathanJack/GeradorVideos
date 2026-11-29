import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {capitulos} from './parques-capitulos.mjs';
let errors=0;
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function valid(f){try{const r=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',f],{encoding:'utf8',stdio:['ignore','pipe','ignore'],windowsHide:true});const s=JSON.parse(r).streams?.[0];return s?.width>0&&s?.height>0;}catch{return false;}}
for(const cap of capitulos){
 const root=path.join('projects',cap.slug),sb=read(path.join(root,'storyboard-base.json'));
 const art=new Set(sb.cenas.flatMap(c=>c.hibrido.planos.map(p=>p.ilustracao).filter(Boolean)));
 let credits={};try{credits=read(path.join(root,'assets','creditos.json'));}catch{}
 const docs=new Set(sb.cenas.flatMap(c=>c.hibrido.planos.map(p=>p.documento).filter(Boolean)));
 for(const f of art)if(!valid(path.join(root,f))){console.error('FALTA OU INVÁLIDA:',path.join(root,f));errors++;}
 let ok=0;for(const f of docs){if(credits[f]&&valid(path.join(root,f)))ok++;else console.warn('FOTO OPCIONAL PENDENTE:',path.join(root,f));}
 if(!fs.existsSync(path.join(root,'storyboard.json'))){console.error('Execute o importador para '+cap.slug);errors++;}
 console.log(cap.slug+': '+art.size+' ilustrações previstas, '+ok+'/'+docs.size+' fotos disponíveis.');
}
if(errors){console.error('Corrija os arquivos antes de gerar voz.');process.exitCode=1;}else console.log('Validação concluída. Fotografias opcionais não bloqueiam a geração.');
