import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { frasesDePalavras, gerarNarracao, provedorNarracao } from '../tools/voz/gerar.mjs';
import { gerarElevenLabs, palavrasDoAlinhamento } from '../tools/voz/elevenlabs.mjs';
import { normalizarNarracao } from '../tools/voz/normalizar.mjs';

function raizTeste(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'gerador-voz-'));
  t.after(() => {
    for (const nome of fs.readdirSync(raiz)) fs.unlinkSync(path.join(raiz, nome));
    fs.rmdirSync(raiz);
  });
  return raiz;
}

function tempos(texto) {
  const characters = Array.from(texto);
  return {
    characters,
    character_start_times_seconds: characters.map((_, i) => i * 0.05),
    character_end_times_seconds: characters.map((_, i) => i * 0.05 + 0.045),
  };
}

function simularFetch(t, fn) {
  const original = globalThis.fetch;
  globalThis.fetch = fn;
  t.after(() => { globalThis.fetch = original; });
}

test('ElevenLabs é o padrão e Kokoro pode ser selecionado explicitamente', () => {
  assert.equal(provedorNarracao({}), 'elevenlabs');
  assert.equal(provedorNarracao({ provedor: 'kokoro' }), 'kokoro');
  assert.equal(provedorNarracao({ provedor: 'kokoro' }, { provedor: 'elevenlabs' }), 'elevenlabs');
  assert.equal(provedorNarracao({}, { provedor: 'kokoro' }), 'kokoro');
});

test('tempos por caractere geram palavras em português sem sobreposição', () => {
  const alinhamento = tempos('Água — cai.');
  alinhamento.character_end_times_seconds[3] = 0.42;
  const palavras = palavrasDoAlinhamento('Água — cai.', alinhamento);
  assert.deepEqual(palavras.map((p) => p.palavra), ['Água', 'cai.']);
  assert.equal(palavras[0].inicio, 0);
  assert.equal(palavras[0].fim, palavras[1].inicio);
  assert.throws(() => palavrasDoAlinhamento('Água', { ...alinhamento, character_start_times_seconds: [] }), /incompletos/);
});

test('números por extenso preservam os limites das frases', () => {
  const { texto } = normalizarNarracao('Passaram 20. Depois chegaram 1.000.');
  assert.equal(texto, 'Passaram vinte. Depois chegaram mil.');
  const frases = frasesDePalavras(palavrasDoAlinhamento(texto, tempos(texto)));
  assert.deepEqual(frases.map((f) => f.texto), ['Passaram vinte.', 'Depois chegaram mil.']);
});

test('usa o alinhamento normalizado quando necessário e mede a cobertura real', async (t) => {
  const raiz = raizTeste(t);
  simularFetch(t, async () => new Response(JSON.stringify({ audio_base64: Buffer.from('amostra simulada').toString('base64'), normalized_alignment: tempos('A cai.') })));
  const r = await gerarElevenLabs({ texto: 'A água cai.', voiceId: 'voz-simulada', chave: 'chave-simulada', saida: path.join(raiz, 'narracao.mp3') });
  assert.equal(r.coberturaTempos, 0.667);
  assert.deepEqual(r.palavras.map((p) => p.palavra), ['A', 'cai.']);
});

test('síntese simulada publica arquivos consistentes, sem duplicar pedidos nem sobrescrever em caso de erro', async (t) => {
  const raiz = raizTeste(t);
  const texto = 'A água cai.';
  fs.writeFileSync(path.join(raiz, 'narracao.txt'), texto);
  const chaveSimulada = 'credencial-ficticia-apenas-para-teste';
  fs.writeFileSync(path.join(raiz, '.env'), `ELEVENLABS_API_KEY=${chaveSimulada}\nELEVENLABS_VOICE_ID=voz-simulada\n`);
  const anteriores = { chave: process.env.ELEVENLABS_API_KEY, voz: process.env.ELEVENLABS_VOICE_ID };
  delete process.env.ELEVENLABS_API_KEY;
  delete process.env.ELEVENLABS_VOICE_ID;
  t.after(() => {
    if (anteriores.chave === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = anteriores.chave;
    if (anteriores.voz === undefined) delete process.env.ELEVENLABS_VOICE_ID;
    else process.env.ELEVENLABS_VOICE_ID = anteriores.voz;
  });
  const mp3 = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=duration=0.8', '-f', 'mp3', 'pipe:1']);
  assert.equal(mp3.status, 0, mp3.error?.message || mp3.stderr.toString());
  let responder;
  const resposta = new Promise((resolve) => { responder = resolve; });
  let chamadas = 0;
  let falhar = false;
  simularFetch(t, async (url, opcoes) => {
    chamadas++;
    assert.match(url, /voz-simulada\/with-timestamps/);
    assert.equal(opcoes.headers['xi-api-key'], chaveSimulada);
    if (falhar) return new Response(`erro inclui ${chaveSimulada}`, { status: 401 });
    return resposta;
  });

  const primeira = gerarNarracao(raiz, '.');
  await assert.rejects(gerarNarracao(raiz, '.'), /já está gerando/);
  assert.equal(chamadas, 1);
  responder(new Response(JSON.stringify({ audio_base64: mp3.stdout.toString('base64'), alignment: tempos(texto) })));
  const resumo = await primeira;
  assert.equal(resumo.provedor, 'elevenlabs');
  assert.equal(resumo.coberturaTempos, 1);
  assert.equal(resumo.voz, 'voz-simulada');
  assert.ok(resumo.duracao >= 0.8);
  const arquivos = ['narracao.mp3', 'narracao.falado.txt', 'palavras.json', 'frases.json', 'voz.json'];
  const originais = arquivos.map((nome) => fs.readFileSync(path.join(raiz, nome)));
  assert.equal(JSON.parse(originais[3])[0].texto, texto);

  falhar = true;
  fs.writeFileSync(path.join(raiz, 'narracao.txt'), 'Texto novo.');
  await assert.rejects(gerarNarracao(raiz, '.'), (e) => /401/.test(e.message) && !e.message.includes(chaveSimulada));
  assert.deepEqual(arquivos.map((nome) => fs.readFileSync(path.join(raiz, nome))), originais);
  assert.ok(!fs.readdirSync(raiz).some((nome) => nome.startsWith('.voz-gerando')));
});
