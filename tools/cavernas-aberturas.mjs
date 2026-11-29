// Gera somente as quatro frases de abertura, reutilizando a voz dos capítulos.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { gerarNarracao, duracaoAudio } from './voz/gerar.mjs';
import { capitulos } from './cavernas-capitulos.mjs';
const raiz=process.cwd();
const args=process.argv.slice(2), pos=args.indexOf('--voz');
const explicita=pos>=0?args[pos+1]:undefined;
if(pos>=0&&!explicita)throw Error('Informe o ID depois de --voz.');
execFileSync('ffmpeg',['-version'],{stdio:'ignore'});
execFileSync('ffprobe',['-version'],{stdio:'ignore'});
for(const cap of capitulos){
 const original=JSON.parse(fs.readFileSync(path.join(raiz,'projects',cap.slug,'voz.json'),'utf8'));
 if(original.provedor!=='elevenlabs'&&!explicita)throw Error('Informe a voz com --voz para '+cap.slug);
 const voz=explicita||original.voz;
 if(!voz)throw Error('Voz não identificada: '+cap.slug);
 const projeto=path.join('projects','acidentes-cavernas','aberturas',cap.slug);
 const pasta=path.join(raiz,projeto);
 fs.mkdirSync(pasta,{recursive:true});
 const texto=cap.fala+'\n';
 try{
  const anterior=JSON.parse(fs.readFileSync(path.join(pasta,'voz.json'),'utf8'));
  if(anterior.voz===voz&&fs.readFileSync(path.join(pasta,'narracao.txt'),'utf8')===texto&&duracaoAudio(path.join(pasta,anterior.audio))>0){
   console.log('Abertura já pronta:',cap.titulo);continue;
  }
 }catch{}
 fs.writeFileSync(path.join(pasta,'narracao.txt'),texto);
 console.log('Gerando apenas a abertura:',cap.titulo);
 await gerarNarracao(raiz,projeto,{provedor:'elevenlabs',voz});
}
console.log('Quatro aberturas prontas. Nenhuma narração completa foi refeita.');
