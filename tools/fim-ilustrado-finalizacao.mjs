// Encerramento compartilhado: gera a voz uma vez e reutiliza em todos os documentários.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gerarNarracao,duracaoAudio} from './voz/gerar.mjs';
export const pastaFinalizacao='assets/fim-ilustrado';
export const textoFinalizacao='Se gostou do vídeo, considere se inscrever no canal. Deixe o like e conte nos comentários qual história você quer ver por aqui. Até o próximo Fim Ilustrado!';
export function lerFinalizacao(raiz=process.cwd()){
 const pasta=path.join(raiz,pastaFinalizacao);
 const imagem=path.join(pasta,'finalizacao.png');
 if(!fs.existsSync(imagem)||fs.statSync(imagem).size===0)throw Error('Importe a imagem em '+imagem);
 const v=JSON.parse(fs.readFileSync(path.join(pasta,'voz.json'),'utf8'));
 if(fs.readFileSync(path.join(pasta,'narracao.txt'),'utf8').trim()!==textoFinalizacao)throw Error('Texto da finalização mudou. Gere a voz novamente.');
 const audio=path.join(pasta,v.audio),duracao=duracaoAudio(audio);
 if(!(duracao>0))throw Error('Narração da finalização inválida.');
 return {imagem,audio,duracao,voz:v.voz};
}
export function anexarFinalizacao(out,cenas,offset,segment,fps=30){
 const x=lerFinalizacao(),frames=Math.max(20*fps,Math.ceil((x.duracao+1)*fps));
 const imagem=path.relative(out,x.imagem).split(path.sep).join('/');
 segment(x.audio,frames/fps);
 cenas.push({inicio:offset/fps,fim:(offset+frames)/fps,finalizacaoCanal:true,hibrido:{tipo:'documental',subtitulo:'Fim Ilustrado',planos:[{ilustracao:imagem,movimento:'fixo'}]}});
 return offset+frames;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const raiz=process.cwd(),pasta=path.join(raiz,pastaFinalizacao);
 const args=process.argv.slice(2),i=args.indexOf('--voz'),voz=i>=0?args[i+1]:'d0S17RELIjkqvUSKy7fr';
 if(!voz||voz.startsWith('--'))throw Error('Informe --voz ID.');
 if(!fs.existsSync(path.join(pasta,'finalizacao.png')))throw Error('Importe a imagem da finalização antes de gerar a voz.');
 let cache;try{cache=lerFinalizacao(raiz);}catch{}
 if(cache?.voz===voz)console.log('Finalização já pronta, sem gasto de créditos.');
 else{
  fs.writeFileSync(path.join(pasta,'narracao.txt'),textoFinalizacao+'\n');
  await gerarNarracao(raiz,pastaFinalizacao,{provedor:'elevenlabs',voz});
  console.log('Finalização narrada pronta para reutilizar.');
 }
}
