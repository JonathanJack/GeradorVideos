// Orquestra apenas os comandos de voz existentes do pack e a montagem do áudio.
// As credenciais são lidas do .env; nunca são gravadas ou exibidas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {gerarNarracao, lerEnv, frasesDePalavras, duracaoAudio} from '../../tools/voz/gerar.mjs';

const pasta = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(pasta, '../..');
const voiceId = 'wTABSOIKENuRDeLiHYDF';
const ownerId = '007e76dca27d7a1c13d1cf19cbda367f6ac2d7c3a07637f35a839873195c5bc4';
const blocos = JSON.parse(fs.readFileSync(path.join(pasta, 'blocos-narracao.json'), 'utf8'));
const envAntes = crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, '.env'))).digest('hex');
lerEnv(raiz);
const chave = process.env.ELEVENLABS_API_KEY;
const local = process.argv.includes('--montar-local');
const partes = path.join(pasta, 'audio-partes');
fs.mkdirSync(partes, {recursive:true});
fs.writeFileSync(path.join(pasta, 'narracao.txt'), blocos.map(b=>b.texto).join('\n')+'\n', 'utf8');

function executar(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner','-loglevel','error','-y',...args], {encoding:'utf8',windowsHide:true});
  if(r.status!==0) throw new Error(`Falha na montagem local de áudio: ${r.stderr.slice(-500)}`);
}

try {
  if(!local) {
    const r = await fetch(`https://api.elevenlabs.io/v1/voices/add/${ownerId}/${voiceId}`, {
      method:'POST',headers:{'xi-api-key':chave,'Content-Type':'application/json'},
      body:JSON.stringify({new_name:'Jonas - PT-BR - Castelo'}), signal:AbortSignal.timeout(30000),
    });
    const j = await r.json().catch(()=>({}));
    if(!r.ok && !['voice_already_cloned','voice_already_added','voice_already_exists'].includes(j.detail?.status))
      throw new Error(`Não foi possível habilitar a voz exata: HTTP ${r.status}, ${j.detail?.status||'pedido recusado'}.`);
    if(r.ok && j.voice_id && j.voice_id!==voiceId) throw new Error('O serviço retornou outro ID; a voz solicitada não será substituída.');
  }

  const tudo = [];
  const resumo = [];
  for(const b of blocos) {
    const dir = path.join(partes,b.id);
    fs.mkdirSync(dir,{recursive:true});
    const textoArq = path.join(dir,'narracao.txt');
    fs.writeFileSync(textoArq,b.texto+'\n','utf8');
    const vozArq = path.join(dir,'voz.json');
    const audio = path.join(dir,'narracao.mp3');
    if(!fs.existsSync(audio)) {
      if(local) throw new Error(`Falta a síntese ${b.id}.`);
      const r=await gerarNarracao(raiz,path.relative(raiz,dir).replace(/\\/g,'/'),{provedor:'elevenlabs',voz:voiceId,velocidade:1.0});
      console.log(`${b.id}: ${r.duracao}s, voz ${r.voz}`);
    }
    const meta=JSON.parse(fs.readFileSync(vozArq,'utf8'));
    if(meta.provedor!=='elevenlabs' || meta.voz!==voiceId) throw new Error('Um bloco contém outra voz; interrompido.');
    const duracao=duracaoAudio(audio);
    const janela=b.fim-b.inicio;
    const margem=b.id==='07-conclusao'?.40:.12;
    const alvo=janela-margem;
    const fator=Math.max(.80,duracao/alvo);
    if(fator>1.30) throw new Error(`Bloco ${b.id} precisa ser encurtado para manter a naturalidade (${fator.toFixed(2)}x).`);
    const wav=path.join(partes,b.id+'.wav');
    executar(['-i',audio,'-af',`atempo=${fator.toFixed(9)},apad,atrim=duration=${janela}`,'-ar','44100','-ac','1','-c:a','pcm_s16le',wav]);
    const palavras=JSON.parse(fs.readFileSync(path.join(dir,'palavras.json'),'utf8'));
    for(const w of palavras) tudo.push({palavra:w.palavra,inicio:+(b.inicio+w.inicio/fator).toFixed(3),fim:+(b.inicio+w.fim/fator).toFixed(3)});
    resumo.push({id:b.id,inicio:b.inicio,fim:b.fim,duracaoOriginal:duracao,fatorTempo:+fator.toFixed(6),audioLocal:path.relative(pasta,wav).replace(/\\/g,'/')});
  }
  const lista=path.join(partes,'concat.txt');
  fs.writeFileSync(lista,blocos.map(b=>`file '${b.id}.wav'`).join('\n')+'\n');
  executar(['-f','concat','-safe','0','-i',lista,'-c:a','pcm_s16le','-t','60',path.join(pasta,'narracao.wav')]);
  fs.writeFileSync(path.join(pasta,'narracao.falado.txt'),blocos.map(b=>b.texto).join('\n')+'\n');
  fs.writeFileSync(path.join(pasta,'palavras.json'),JSON.stringify(tudo,null,1)+'\n');
  const frases=frasesDePalavras(tudo);
  fs.writeFileSync(path.join(pasta,'frases.json'),JSON.stringify(frases,null,1)+'\n');
  const totalTexto=blocos.map(b=>b.texto).join(' ').trim().split(/\s+/).length;
  const envDepois=crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz,'.env'))).digest('hex');
  if(envAntes!==envDepois) throw new Error('O .env sofreu alteração externa durante a produção.');
  const metadados={provedor:'elevenlabs',voz:voiceId,nomeVoz:'Jonas - Dynamic, Lively, Friendly',idioma:'pt-BR',modelId:'eleven_multilingual_v2',audio:'narracao.wav',duracao:duracaoAudio(path.join(pasta,'narracao.wav')),palavras:tudo.length,frases:frases.length,coberturaTempos:tudo.length/totalTexto,fimDaFala:tudo.at(-1).fim,blocos:resumo,envPreservado:true,geradoEm:new Date().toISOString()};
  fs.writeFileSync(path.join(pasta,'voz.json'),JSON.stringify(metadados,null,2)+'\n');
  console.log(JSON.stringify({duracao:metadados.duracao,palavras:tudo.length,frases:frases.length,fimDaFala:metadados.fimDaFala,cobertura:metadados.coberturaTempos,blocos:resumo},null,2));
} catch(e) {
  console.error(String(e.message).split(chave||'__CHAVE_AUSENTE__').join('[OMITIDO]'));
  process.exitCode=1;
}
