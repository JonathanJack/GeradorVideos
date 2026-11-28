import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projeto = fileURLToPath(new URL('..', import.meta.url));
const render = path.join(projeto, 'render');
const work = path.join(render, 'trechos');
const previa = process.argv.includes('--previa');
const fps = previa ? 24 : 30;
const stem = previa ? 'previa' : 'final';

function ffmpeg(args) {
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit', windowsHide: true });
  if (result.status !== 0) throw new Error(`FFmpeg retornou ${result.status ?? result.error?.message}.`);
}

if (process.argv.includes('--mixar')) {
  ffmpeg(['-i', path.join(projeto, 'narracao.wav'), '-i', path.join(projeto, 'efeitos.wav'), '-filter_complex',
    '[0:a]highpass=f=70,acompressor=threshold=-18dB:ratio=2.3:attack=7:release=108,volume=5dB,pan=stereo|c0=c0|c1=c0[voz];'
    + '[1:a]highpass=f=40,volume=1.1[amb];'
    + '[voz][amb]amix=inputs=2:weights=1 1:normalize=0,alimiter=limit=.84:attack=4:release=65:level=false:latency=true[saida]',
    '-map', '[saida]', '-ar', '48000', '-t', '60', '-c:a', 'pcm_s24le', path.join(projeto, 'mixagem.wav')]);
  process.exit(0);
}

const marcar = (t) => Math.round(t * fps);
const limites = [marcar(20) - 1, marcar(17.8), marcar(15), 0];
const duracoes = [marcar(.72), marcar(1.22) - marcar(.72), marcar(2) - marcar(1.22)];
const quadros = [];
for (const [trecho, duracao] of duracoes.entries()) {
  for (let i = 0; i < duracao; i++) {
    const proporcao = i / (trecho === duracoes.length - 1 ? duracao - 1 : duracao);
    quadros.push(Math.round(limites[trecho] + proporcao * (limites[trecho + 1] - limites[trecho])));
  }
}

const selecao = quadros.map((n) => `eq(n,${n})`).join('+');
const faixa = '.56+.14*sin(12*t)';
const filtros = [
  '[0:v]split[comeco][origem]',
  `[origem]select='${selecao}',reverse,setpts=N/(${fps}*TB),split[imagem][recorte]`,
  `[recorte]crop=iw:ih/23:0:'ih*(${faixa})',scroll=h=.024:hpos=.05,hue=s=.82,noise=alls=8:allf=t[faixa]`,
  `[imagem][faixa]overlay=x=0:y='H*(${faixa})'[fita]`,
  '[comeco]setpts=PTS-STARTPTS[a]',
  '[1:v]setpts=PTS-STARTPTS[b]',
  '[a][fita][b]concat=n=3:v=1:a=0[v]',
].join(';');

fs.writeFileSync(path.join(work, `rebobinada-${stem}.json`), JSON.stringify({ fps, sourceFramesInPlaybackOrder: quadros }, null, 2) + '\n');
ffmpeg(['-i', path.join(work, `${stem}-00-20.mp4`), '-i', path.join(work, `${stem}-22-60.mp4`), '-i', path.join(projeto, 'mixagem.wav'),
  '-filter_complex', filtros, '-map', '[v]', '-map', '2:a:0', '-c:v', 'libx264', '-preset', 'fast', '-crf', previa ? '24' : '16',
  '-r', String(fps), '-frames:v', String(fps * 60), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', '60', '-movflags', '+faststart',
  path.join(render, previa ? 'previa.mp4' : 'video.mp4'),
]);
