import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));

function executar(cmd, args, binario = false) {
  const r = spawnSync(cmd, args, {
    cwd: raiz, encoding: binario ? null : 'utf8', windowsHide: true, timeout: 90000,
  });
  assert.equal(r.status, 0, `${cmd}: ${r.error || ''}\n${r.stderr}\n${binario ? '' : r.stdout}`);
  return r.stdout;
}

function conferirMp4(arquivo, largura, altura, fps, quadros) {
  const info = JSON.parse(executar('ffprobe', [
    '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', arquivo,
  ]));
  const v = info.streams.find((s) => s.codec_type === 'video');
  const a = info.streams.find((s) => s.codec_type === 'audio');
  assert.deepEqual([v.width, v.height, v.codec_name, v.pix_fmt], [largura, altura, 'h264', 'yuv420p']);
  assert.equal(v.avg_frame_rate, `${fps}/1`);
  assert.equal(Number(v.nb_read_frames), quadros);
  assert.equal(a.codec_name, 'aac');
  assert.equal(a.channels, 2);
  assert.ok(Math.abs(Number(a.duration) - quadros / fps) <= 1 / fps);
  assert.ok(Math.abs(Number(info.format.duration) - quadros / fps) <= 1 / fps);
  executar('ffmpeg', ['-v', 'error', '-xerror', '-i', arquivo, '-map', '0:v', '-map', '0:a', '-f', 'null', '-']);
}

const cena = (inicio, fim, cor) => ({
  inicio, fim,
  objetos: [{ id: 'alvo', asset: 'forma', params: { tamanho: [2, 2, 2], cor } }],
  camera: { tipo: 'enquadrar', alvo: 'alvo', plano: 'medio', angulo: 5, elevacao: 1 },
});

test('o CLI exporta MP4 íntegro com dissolução, áudio e SRT em vídeo completo e trecho', (t) => {
  const pasta = fs.mkdtempSync(path.join(raiz, 'projects', '_qa-render-'));
  t.after(() => fs.rmSync(pasta, { recursive: true, force: true }));
  const projeto = path.relative(raiz, pasta);
  const storyboard = {
    versao: 1, titulo: 'Teste técnico', formato: { largura: 320, altura: 576, fps: 12 },
    duracao: 2.5, qualidade: 'basica', ambiente: { fundo: 'campo', decoracao: false, nuvens: false },
    audio: 'narracao.wav', palavras: 'palavras.json', legendas: { ativo: false },
    mixagem: { efeitos: [{ arquivo: 'narracao.wav', em: 1.4, db: -15, duracao: 0.1 }] },
    cenas: [cena(0, 1.25, '#ef412b'), { ...cena(1.25, 2.5, '#2276ed'), transicao: { tipo: 'dissolver', duracao: 0.5 } }],
  };
  fs.writeFileSync(path.join(pasta, 'storyboard.json'), JSON.stringify(storyboard));
  fs.writeFileSync(path.join(pasta, 'palavras.json'), JSON.stringify([
    { palavra: 'Antes', inicio: 0.2, fim: 0.46 },
    { palavra: 'corte', inicio: 0.9, fim: 1.1 },
    { palavra: 'Depois', inicio: 1.5, fim: 1.84 },
  ]));
  executar('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=330:duration=2.1', path.join(pasta, 'narracao.wav')]);
  executar(process.execPath, ['tools/render.mjs', projeto, '--cpu', '--legendas']);
  const saida = path.join(pasta, 'render');
  const video = path.join(saida, 'video.mp4');
  conferirMp4(video, 320, 576, 12, 30);
  const pixels = executar('ffmpeg', [
    '-v', 'error', '-i', video, '-vf', 'select=eq(n\\,4)+eq(n\\,15)+eq(n\\,22),format=rgb24,crop=2:2',
    '-fps_mode', 'passthrough', '-f', 'rawvideo', '-',
  ], true);
  assert.equal(pixels.length, 36);
  const [r1, , b1] = pixels.subarray(0, 3);
  const [r2, , b2] = pixels.subarray(12, 15);
  const [r3, , b3] = pixels.subarray(24, 27);
  assert.ok(r1 > b1 && r3 < b3 && r3 < r2 && r2 < r1 && b1 < b2 && b2 < b3, `cores dos três quadros: ${r1}/${b1}, ${r2}/${b2}, ${r3}/${b3}`);
  assert.match(fs.readFileSync(path.join(saida, 'video.srt'), 'utf8'), /00:00:00,200 --> 00:00:00,460\nAntes/);

  executar(process.execPath, ['tools/render.mjs', projeto, '--cpu', '--previa', '--legendas', '--de', '0.75', '--ate', '1.75']);
  conferirMp4(path.join(saida, 'previa.mp4'), 160, 288, 12, 12);
  const srt = fs.readFileSync(path.join(saida, 'previa.srt'), 'utf8');
  assert.match(srt, /00:00:00,150 --> 00:00:00,350\ncorte/);
  assert.match(srt, /00:00:00,750 --> 00:00:01,000\nDepois/);
  assert.doesNotMatch(srt, /Antes/);

  const exportado = fs.readFileSync(video);
  fs.writeFileSync(path.join(pasta, 'narracao.wav'), 'teste de entrada inválida');
  const erro = spawnSync(process.execPath, ['tools/render.mjs', projeto], { cwd: raiz, encoding: 'utf8' });
  assert.equal(erro.status, 1);
  assert.match(erro.stderr, /faixa de áudio legível/);
  assert.deepEqual(fs.readFileSync(video), exportado);
  assert.equal(fs.readdirSync(saida).filter((nome) => nome.includes('.parcial')).length, 0);
});
