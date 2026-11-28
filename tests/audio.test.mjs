import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepararAudio, validarMixagem } from '../tools/audio.mjs';

const TAXA = 48000;

function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', ...args]);
  assert.equal(r.status, 0, r.error?.message || r.stderr?.toString());
  return r.stdout;
}

function pastaTeste(t) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'gerador-audio-'));
  t.after(() => {
    for (const nome of fs.readdirSync(pasta)) fs.unlinkSync(path.join(pasta, nome));
    fs.rmdirSync(pasta);
  });
  return pasta;
}

function criarTom(pasta, arquivo, frequencia, duracao, ganho = 1) {
  ffmpeg(['-f', 'lavfi', '-i', `sine=frequency=${frequencia}:sample_rate=${TAXA}:duration=${duracao}`,
    '-af', `volume=${ganho}`, path.join(pasta, arquivo)]);
}

function renderAudio(sb, pasta, de = 0, ate = sb.duracao, nome = 'teste') {
  const { entradas, opcoes } = prepararAudio(sb, pasta, { de, ate });
  const saida = path.join(pasta, `${nome}.mp4`);
  ffmpeg(['-f', 'lavfi', '-i', 'color=c=blue:s=32x32:r=30', ...entradas, ...opcoes,
    '-c:v', 'libx264', '-t', String(ate - de), saida]);
  return ffmpeg(['-i', saida, '-map', '0:a:0', '-af', 'pan=mono|c0=c0', '-ar', String(TAXA), '-f', 'f32le', 'pipe:1']);
}

function amplitude(dados, frequencia, inicio, fim) {
  let real = 0;
  let imaginario = 0;
  const primeiro = Math.round(inicio * TAXA);
  const ultimo = Math.round(fim * TAXA);
  for (let i = primeiro; i < ultimo; i++) {
    const fase = i * 2 * Math.PI * frequencia / TAXA;
    const valor = dados.readFloatLE(i * 4);
    real += Math.cos(fase) * valor;
    imaginario += Math.sin(fase) * valor;
  }
  return 2 * Math.hypot(real, imaginario) / (ultimo - primeiro);
}

test('mixagem mantém narração, abaixa a música e posiciona o efeito no trecho', (t) => {
  const pasta = pastaTeste(t);
  criarTom(pasta, 'voz.wav', 220, 0.65, 4);
  criarTom(pasta, 'música curta.wav', 996, 0.25);
  criarTom(pasta, 'efeito.wav', 1480, 0.3, 2);
  const sb = {
    duracao: 2.2, audio: 'voz.wav',
    mixagem: { musica: { arquivo: 'música curta.wav', db: -12 }, efeitos: [{ arquivo: 'efeito.wav', em: 1.45, db: 0, duracao: 0.15 }] },
  };
  const completo = renderAudio(sb, pasta);
  const voz = amplitude(completo, 220, 0.25, 0.45);
  const musicaComVoz = amplitude(completo, 996, 0.25, 0.45);
  const musicaSemVoz = amplitude(completo, 996, 1.25, 1.45);
  assert.ok(voz > 0.25, `narração com amplitude ${voz}`);
  assert.ok(musicaSemVoz > 0.01, `música em loop com amplitude ${musicaSemVoz}`);
  assert.ok(musicaComVoz < musicaSemVoz * 0.55, `ducking: ${musicaComVoz} contra ${musicaSemVoz}`);

  const trecho = renderAudio(sb, pasta, 1.3, 1.9, 'trecho');
  assert.ok(amplitude(trecho, 1480, 0.04, 0.12) < 0.005);
  assert.ok(amplitude(trecho, 1480, 0.18, 0.28) > 0.14);
  assert.ok(amplitude(trecho, 1480, 0.37, 0.47) < 0.005);
  assert.ok(Math.abs(trecho.length / 4 / TAXA - 0.6) < 0.03);
});

test('mixagem limita os picos e aceita uma única faixa de efeitos', (t) => {
  const pasta = pastaTeste(t);
  criarTom(pasta, 'efeito.wav', 440, 0.5, 4);
  const sb = { duracao: 1, mixagem: { efeitos: [{ arquivo: 'efeito.wav', em: 0, db: 12 }] } };
  const dados = renderAudio(sb, pasta);
  let pico = 0;
  for (let i = 4800; i < 19200; i++) pico = Math.max(pico, Math.abs(dados.readFloatLE(i * 4)));
  assert.ok(pico > 0.75 && pico < 0.97, `pico decodificado ${pico}`);
});

test('o áudio legado é preservado e um trecho após seu fim recebe silêncio', (t) => {
  const pasta = pastaTeste(t);
  criarTom(pasta, 'mixagem.wav', 400, 0.4);
  const sb = { duracao: 1, audio: 'mixagem.wav' };
  assert.ok(amplitude(renderAudio(sb, pasta), 400, 0.05, 0.3) > 0.1);
  const trecho = renderAudio(sb, pasta, 0.6, 0.9, 'trecho');
  assert.ok(trecho.length > 0.29 * TAXA * 4);
  assert.ok(trecho.every((v) => v === 0));
});

test('arquivos configurados ou ilegíveis têm erros claros', (t) => {
  const pasta = pastaTeste(t);
  const legado = prepararAudio({ duracao: 1, audio: 'ausente.wav' }, pasta);
  assert.match(legado.avisos[0], /ausente\.wav.*não encontrado/);
  const sb = { duracao: 1, mixagem: { musica: { arquivo: 'ausente.wav' } } };
  assert.throws(() => validarMixagem(sb, pasta), /mixagem\.musica\.arquivo.*inexistente/);
  assert.doesNotThrow(() => validarMixagem(sb, pasta, { verificarArquivos: false }));
  fs.writeFileSync(path.join(pasta, 'ilegivel.wav'), 'sem áudio');
  assert.throws(() => prepararAudio({ duracao: 1, audio: 'ilegivel.wav' }, pasta), /audio.*faixa de áudio legível/);
  assert.throws(() => prepararAudio({ duracao: 1, mixagem: { efeitos: [{ arquivo: 'ilegivel.wav', em: 1 }] } }, pasta), /efeitos\[0\]\.em/);
});
