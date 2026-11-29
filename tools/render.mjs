// Exportação do player 3D existente via Chrome/Edge e FFmpeg.
// node tools/render.mjs projects/<nome> [--previa | --quadros | --capa T]
//     [--de S --ate S] [--legendas] [--cpu] [--720p] [--saida arquivo.mp4]

import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { spawn, spawnSync } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';
import { acharNavegador } from './navegador.mjs';
import { prepararAudio } from './audio.mjs';
import { gerarSrt, validarPalavras } from './legendas.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opcoesValor = new Set(['--saida', '--capa', '--de', '--ate']);
const opcoesFlag = new Set(['--previa', '--quadros', '--cpu', '--legendas', '--720p']);

function lerArgumentos(args) {
  const opcoes = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (opcoesValor.has(arg)) {
      const valor = args[++i];
      if (valor === undefined || valor.startsWith('--')) throw new Error(`Faltou o valor de ${arg}.`);
      opcoes[arg.slice(2)] = valor;
    } else if (opcoesFlag.has(arg)) opcoes[arg.slice(2)] = true;
    else if (arg.startsWith('--') || opcoes.projeto) throw new Error(`Argumento inválido: "${arg}".`);
    else opcoes.projeto = arg;
  }
  if (!opcoes.projeto) throw new Error('Uso: node tools/render.mjs projects/<nome> [--previa | --quadros | --capa T] [--de S --ate S] [--legendas] [--cpu] [--720p] [--saida arquivo.mp4]');
  return opcoes;
}

function lerJson(arq) {
  try { return JSON.parse(fs.readFileSync(arq, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { throw new Error(`Não consegui ler ${path.relative(raiz, arq)}: ${e.code || e.message}.`); }
}

function arquivoParcial(arq) {
  const { dir, name, ext } = path.parse(arq);
  return path.join(dir, `.${name}.${randomUUID()}.parcial${ext}`);
}

async function* capturarQuadros(page, { de, fps, total, previa }) {
  const inicio = Date.now();
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.renderAt(t), de + i / fps);
    yield await page.screenshot({ type: 'jpeg', quality: previa ? 80 : 95, optimizeForSpeed: true });
    if (i % 60 === 0 || i === total - 1) {
      const falta = i > 0 ? (Date.now() - inicio) * (total - 1 - i) / (i * 1000) : 0;
      process.stdout.write(`\rQuadro ${i + 1}/${total} (${Math.round((i + 1) / total * 100)}%) · ~${Math.round(falta)}s restantes   `);
    }
  }
  console.log('');
}

async function codificar(page, params, audio, saida) {
  const { fps, previa, total } = params;
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', 'pipe:0',
    ...audio.entradas,
    '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', previa ? 'veryfast' : 'medium', '-crf', previa ? '28' : '18',
    ...audio.opcoes,
    '-t', String(total / fps), '-movflags', '+faststart', saida,
  ], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });

  const terminou = once(ff, 'close').then(([code, signal]) => {
    if (code !== 0) throw new Error(`O FFmpeg interrompeu a codificação (${signal || code}). Confira o erro exibido acima.`);
  });
  try {
    await Promise.all([pipeline(capturarQuadros(page, params), ff.stdin), terminou]);
  } catch (e) {
    if (e.code === 'EPIPE' || e.code === 'ERR_STREAM_PREMATURE_CLOSE') await terminou;
    else ff.kill();
    throw e;
  }
}

function dimensoesRender(largura,altura,previa,hd){
 if(![largura,altura].every(n=>Number.isInteger(n)&&n>0))throw new Error('Confira as dimensões do storyboard.');
 // Limita o lado menor a 720px, preservando a proporção e sem ampliar fontes menores.
 const escala=hd?Math.min(1,720/Math.min(largura,altura)):previa?.5:1;
 return {W:Math.max(2,Math.round(largura*escala/2)*2),H:Math.max(2,Math.round(altura*escala/2)*2)};
}

async function main() {
  const opcoes = lerArgumentos(process.argv.slice(2));
  const pasta = path.resolve(raiz, opcoes.projeto);
  const projeto = path.relative(raiz, pasta).replace(/\\/g, '/');
  if (path.isAbsolute(projeto) || projeto === '..' || projeto.startsWith('../')) {
    throw new Error('O projeto precisa estar na pasta do gerador.');
  }
  const sb = lerJson(path.join(pasta, 'storyboard.json'));
  if (!Number.isFinite(sb.duracao) || sb.duracao <= 0 || !Array.isArray(sb.cenas) || !sb.cenas.length) {
    throw new Error('O storyboard precisa de "duracao" positiva e ao menos uma cena. Rode tools/validar.mjs.');
  }

  const { previa, cpu } = opcoes;
  const hd = !!opcoes['720p'];
  if(hd && previa) throw new Error('Escolha --720p ou --previa, não ambos.');
  const largura = sb.formato?.largura ?? 1080;
  const altura = sb.formato?.altura ?? 1920;
  const fpsOriginal = sb.formato?.fps ?? 30;
  const {W,H} = dimensoesRender(largura,altura,previa,hd);
  const fps = previa ? Math.min(fpsOriginal, 24) : fpsOriginal;
  const capa = opcoes.capa === undefined ? undefined : Number(opcoes.capa);
  const quadros = capa === undefined && opcoes.quadros;
  const video = capa === undefined && !quadros;
  if (![largura, altura].every((n) => Number.isInteger(n) && n > 0) || !Number.isFinite(fps) || fps <= 0
    || (video && (W % 2 || H % 2))) {
    throw new Error('Confira "formato": largura e altura inteiras positivas (pares na saída MP4) e FPS positivo.');
  }
  if (capa !== undefined && (!Number.isFinite(capa) || capa < 0 || capa > sb.duracao)) {
    throw new Error(`O tempo da capa deve estar entre 0 e ${sb.duracao}s.`);
  }

  const de = Number(opcoes.de ?? 0);
  const ate = Math.min(Number(opcoes.ate ?? sb.duracao), sb.duracao);
  const total = Math.round((ate - de) * fps);
  const fimRender = de + total / fps;
  if (video && (!Number.isFinite(de) || !Number.isFinite(Number(opcoes.ate ?? sb.duracao)) || de < 0 || total <= 0)) {
    throw new Error(`Intervalo inválido. Use --de e --ate em segundos, dentro da duração de ${sb.duracao}s e com pelo menos um quadro.`);
  }

  const navegador = acharNavegador();
  if (!navegador) throw new Error('Não encontrei Chrome, Edge ou Brave. Defina CHROME_PATH com o executável do navegador.');
  if (video && spawnSync('ffmpeg', ['-version'], { windowsHide: true }).status !== 0) {
    throw new Error('O FFmpeg não está disponível no PATH.');
  }
  const audio = video ? prepararAudio(sb, pasta, { de, ate: fimRender }) : null;
  for (const aviso of audio?.avisos || []) console.warn(`Aviso: ${aviso}`);
  let srt;
  if (video && opcoes.legendas) {
    if (typeof sb.palavras !== 'string' || !sb.palavras) throw new Error('Defina "palavras" no storyboard para exportar o SRT.');
    const palavras = validarPalavras(lerJson(path.join(pasta, sb.palavras)));
    srt = gerarSrt(palavras, sb.legendas ?? {}, de, fimRender);
    if (!srt) console.warn('Aviso: o intervalo exportado não contém palavras para o SRT.');
  }

  const saidaDir = path.join(pasta, 'render');
  fs.mkdirSync(saidaDir, { recursive: true });

  const temporarios = [];
  const { server, port } = await startServer(0, '127.0.0.1');
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: navegador,
      headless: true,
      args: [
        '--no-sandbox', '--hide-scrollbars', '--mute-audio', '--ignore-gpu-blocklist', '--enable-webgl',
        ...(cpu ? ['--use-angle=swiftshader'] : []), '--enable-unsafe-swiftshader',
        `--window-size=${W},${H}`,
      ],
      defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    page.on('console', (m) => { if (m.type() === 'error') console.error('[página]', m.text()); });
    const query = new URLSearchParams({ projeto, render: '1', w: String(W), h: String(H) });
    await page.goto(`http://127.0.0.1:${port}/engine/player.html?${query}`, { waitUntil: 'load' });
    await page.waitForFunction('window.__pronto === true || window.__erro', { timeout: 120000 });
    const erro = await page.evaluate(() => window.__erro);
    if (erro) throw new Error(erro);

    if (capa !== undefined) {
      const arq = opcoes.saida || path.join(saidaDir, 'capa.png');
      await page.evaluate((t) => window.renderAt(t), capa);
      await page.screenshot({ path: arq, type: 'png' });
      console.log(`Capa salva em ${path.relative(raiz, arq)} (instante ${capa}s, ${W}×${H}).`);
      return;
    }

    if (quadros) {
      const dir = path.join(saidaDir, 'quadros');
      fs.mkdirSync(dir, { recursive: true });
      for (const [i, { inicio, fim }] of sb.cenas.entries()) {
        const instantes = [['inicio', inicio + Math.min(0.4, (fim - inicio) * 0.15)], ['meio', (inicio + fim) / 2]];
        for (const [nome, t] of instantes) {
          await page.evaluate((x) => window.renderAt(x), t);
          const arq = path.join(dir, `cena${String(i + 1).padStart(2, '0')}_${nome}.png`);
          await page.screenshot({ path: arq, type: 'png' });
        }
      }
      console.log(`${sb.cenas.length * 2} quadros salvos em ${path.relative(raiz, dir)} (${W}×${H}).`);
      return;
    }

    const saida = opcoes.saida || path.join(saidaDir, previa ? 'previa.mp4' : hd ? 'video-720p.mp4' : 'video.mp4');
    const parcial = arquivoParcial(saida);
    temporarios.push(parcial);
    if (srt !== undefined) {
      if (path.extname(saida).toLowerCase() === '.srt') throw new Error('Escolha um arquivo de vídeo para --saida.');
      const alvoSrt = saida.slice(0, saida.length - path.extname(saida).length) + '.srt';
      const parcialSrt = arquivoParcial(alvoSrt);
      temporarios.push(parcialSrt);
      fs.writeFileSync(parcialSrt, srt, { encoding: 'utf8', flag: 'wx' });
      await codificar(page, { de, fps, total, previa }, audio, parcial);
      fs.renameSync(parcial, saida);
      fs.renameSync(parcialSrt, alvoSrt);
      console.log(`Legendas em ${path.relative(raiz, alvoSrt)}.`);
    } else {
      await codificar(page, { de, fps, total, previa }, audio, parcial);
      fs.renameSync(parcial, saida);
    }
    const mb = (fs.statSync(saida).size / 1e6).toFixed(1);
    console.log(`Pronto: ${path.relative(raiz, saida)} (${W}×${H}, ${fps} fps, ${(total / fps).toFixed(2)}s, ${mb} MB).`);
  } finally {
    await browser?.close().catch(() => {});
    server.close();
    for (const arq of temporarios) fs.rmSync(arq, { force: true });
  }
}

main().catch((e) => {
  console.error(`\nErro no render: ${e.message}`);
  process.exitCode = 1;
});
