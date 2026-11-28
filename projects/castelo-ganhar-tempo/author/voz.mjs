import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { gerarNarracao, frasesDePalavras } from '../../../tools/voz/gerar.mjs';

const projeto = fileURLToPath(new URL('..', import.meta.url));
const raiz = fileURLToPath(new URL('../../..', import.meta.url));
const voz = 'wTABSOIKENuRDeLiHYDF';
const ler = (arquivo) => JSON.parse(fs.readFileSync(arquivo, 'utf8'));
const json = (arquivo, dados) => fs.writeFileSync(path.join(projeto, arquivo), JSON.stringify(dados, null, 2) + '\n');
const blocos = ler(path.join(projeto, 'blocos-narracao.json'));
const texto = blocos.map((bloco) => bloco.texto).join('\n') + '\n';
fs.writeFileSync(path.join(projeto, 'narracao.txt'), texto);

const entradas = [];
const filtros = [];
const palavras = [];
const resumo = [];
const falado = [];

for (const [indice, bloco] of blocos.entries()) {
  const pasta = path.join(projeto, 'audio-partes', bloco.id);
  fs.mkdirSync(pasta, { recursive: true });
  const fonte = path.join(pasta, 'narracao.txt');
  const audio = path.join(pasta, 'narracao.mp3');
  const meta = path.join(pasta, 'voz.json');
  const refazer = !fs.existsSync(audio) || !fs.existsSync(meta) || !fs.existsSync(fonte)
    || fs.readFileSync(fonte, 'utf8').trim() !== bloco.texto;
  if (refazer) {
    fs.writeFileSync(fonte, bloco.texto + '\n');
    const entrada = path.relative(raiz, pasta).replaceAll('\\', '/');
    await gerarNarracao(raiz, entrada, { provedor: 'elevenlabs', voz });
  }
  const info = ler(meta);
  if (info.provedor !== 'elevenlabs' || info.voz !== voz) throw new Error(`Voz divergente no bloco ${bloco.id}.`);
  falado.push(fs.readFileSync(path.join(pasta, 'narracao.falado.txt'), 'utf8').trim());

  const tempos = ler(path.join(pasta, 'palavras.json'));
  const comeco = Math.max(0, tempos[0].inicio - 0.06);
  const fim = Math.min(info.duracao, tempos.at(-1).fim + 0.13);
  const fator = Math.max(1, (fim - comeco) / (bloco.limite - bloco.inicio));
  if (fator > 1.24) console.warn(`Ajuste de ritmo no bloco ${bloco.id}: ${fator.toFixed(3)}×.`);
  const deslocamento = bloco.inicio - comeco / fator;
  for (const termo of tempos) palavras.push({
    palavra: termo.palavra,
    inicio: +(termo.inicio / fator + deslocamento).toFixed(3),
    fim: +(termo.fim / fator + deslocamento).toFixed(3),
  });
  entradas.push('-i', audio);
  filtros.push(`[${indice}:a]atrim=start=${comeco}:end=${fim},asetpts=PTS-STARTPTS,atempo=${fator.toFixed(6)},aresample=48000,afade=t=in:d=0.012,afade=t=out:st=${Math.max(0, (fim - comeco) / fator - 0.055)}:d=0.050,adelay=${Math.round(bloco.inicio * 1000)}:all=1[v${indice}]`);
  resumo.push({ id: bloco.id, inicio: bloco.inicio, fimDaFala: palavras.at(-1).fim, duracaoOriginal: info.duracao, fator: +fator.toFixed(4) });
  console.log(`${bloco.id}: ${bloco.inicio}–${palavras.at(-1).fim}s, ritmo ${fator.toFixed(3)}×`);
}

const rotulos = blocos.map((_, i) => `[v${i}]`).join('');
filtros.push(`${rotulos}amix=inputs=${blocos.length}:normalize=0,apad=whole_dur=60[voz]`);
const ffmpeg = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...entradas,
  '-filter_complex', filtros.join(';'), '-map', '[voz]', '-ac', '1', '-t', '60', '-c:a', 'pcm_s24le', path.join(projeto, 'narracao.wav'),
], { encoding: 'utf8', windowsHide: true });
if (ffmpeg.status !== 0) throw new Error(ffmpeg.stderr || 'Falha na montagem da voz.');

fs.writeFileSync(path.join(projeto, 'narracao.falado.txt'), falado.join('\n') + '\n');
const frases = frasesDePalavras(palavras);
json('palavras.json', palavras);
json('frases.json', frases);
json('voz.json', {
  provedor: 'elevenlabs', voz, idioma: 'pt-BR', modelo: 'eleven_multilingual_v2', audio: 'narracao.wav',
  duracao: 60, fimDaFala: palavras.at(-1).fim, palavras: palavras.length, frases: frases.length,
  coberturaTempos: palavras.length / texto.trim().split(/\s+/).length, blocos: resumo,
});
