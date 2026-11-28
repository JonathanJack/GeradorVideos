// Voz PAGA: ElevenLabs. O áudio já vem com o tempo de cada caractere (endpoint "with-timestamps"),
// então não precisa do Whisper. A chave fica no arquivo .env (ELEVENLABS_API_KEY) e nunca é impressa.

import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const API = 'https://api.elevenlabs.io/v1';
// Vozes prontas da conta (multilíngues). Escolha a sua com `node tools/voz.mjs vozes`.
export const MODELO_PADRAO = 'eleven_multilingual_v2';

function cabecalho(chave) {
  if (!chave) throw new Error('Falta a chave do ElevenLabs. Crie o arquivo .env (copie o .env.example) e preencha ELEVENLABS_API_KEY=...');
  return { 'xi-api-key': chave, 'Content-Type': 'application/json' };
}

async function erroApi(r) {
  let corpo = '';
  try { corpo = await r.text(); } catch { /* ignora */ }
  const dica = r.status === 401 || r.status === 403 ? 'A chave é inválida ou não tem permissão.'
    : r.status === 402 || /quota|credit/i.test(corpo) ? 'Os créditos do plano acabaram.'
      : r.status === 422 ? 'O ElevenLabs recusou o pedido (verifique o voiceId e o texto).'
        : r.status === 429 ? 'Muitos pedidos ao mesmo tempo. Espere um pouco.'
          : r.status === 404 ? 'Confira se a voz ainda está disponível na sua conta.' : '';
  return new Error(`ElevenLabs respondeu ${r.status}. ${dica}`.trim());
}

async function pedirElevenLabs(url, opcoes) {
  let resposta;
  try {
    resposta = await fetch(url, { ...opcoes, signal: AbortSignal.timeout(180_000) });
  } catch (e) {
    const dica = e.name === 'TimeoutError' ? 'O ElevenLabs excedeu o tempo de resposta.' : 'Não consegui conectar ao ElevenLabs.';
    throw new Error(`${dica} Confira a conexão e o histórico da conta antes de repetir a síntese.`);
  }
  if (!resposta.ok) throw await erroApi(resposta);
  try { return await resposta.json(); } catch { throw new Error('O ElevenLabs devolveu uma resposta inválida. Confira o histórico da conta antes de repetir a síntese.'); }
}

export async function listarVozes(chave) {
  const j = await pedirElevenLabs(`${API}/voices`, { headers: cabecalho(chave) });
  return (j.voices || []).map((v) => ({
    id: v.voice_id, nome: v.name, categoria: v.category,
    idioma: v.labels?.language || (v.verified_languages || []).map((l) => l.language).join(',') || '',
    descricao: v.labels?.descriptive || v.labels?.description || '',
  }));
}

// Converte o alinhamento por caractere em palavras (separadas por espaço) com início/fim em segundos.
export function palavrasDoAlinhamento(_texto, alinhamento) {
  const { characters: chars, character_start_times_seconds: ini, character_end_times_seconds: fim } = alinhamento ?? {};
  if (!Array.isArray(chars) || !Array.isArray(ini) || !Array.isArray(fim) || chars.length !== ini.length || chars.length !== fim.length) {
    throw new Error('O ElevenLabs devolveu tempos por caractere incompletos.');
  }
  const palavras = [];
  let atual = null;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (typeof ch !== 'string') throw new Error('O alinhamento do ElevenLabs contém caracteres inválidos.');
    if (!ch.trim()) {
      if (atual) { palavras.push(atual); atual = null; }
      continue;
    }
    if (!Number.isFinite(ini[i]) || !Number.isFinite(fim[i]) || ini[i] < 0 || fim[i] < ini[i]) {
      throw new Error('O alinhamento do ElevenLabs contém tempos inválidos.');
    }
    if (!atual) atual = { palavra: '', inicio: ini[i], fim: fim[i] };
    atual.palavra += ch;
    atual.fim = Math.max(atual.fim, fim[i]);
  }
  if (atual) palavras.push(atual);
  const inteiras = palavras.filter((p) => /[\p{L}\p{N}]/u.test(p.palavra));
  return inteiras.map((p, i) => ({ ...p, fim: Math.min(p.fim, inteiras[i + 1]?.inicio ?? Infinity) }))
    .filter((p) => p.fim > p.inicio);
}

const termos = (texto) => texto.toLowerCase().normalize('NFC').split(/\s+/)
  .map((palavra) => palavra.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean);

// Mede as palavras do roteiro encontradas em ordem, mesmo se o serviço omitir ou inserir termos.
function cobertura(texto, palavras) {
  const roteiro = termos(texto);
  const alinhadas = termos(palavras.map((p) => p.palavra).join(' '));
  if (!roteiro.length) return 0;
  let anteriores = new Uint16Array(alinhadas.length + 1);
  let atuais = new Uint16Array(alinhadas.length + 1);
  for (const palavra of roteiro) {
    for (let i = 1; i <= alinhadas.length; i++) {
      atuais[i] = palavra === alinhadas[i - 1] ? anteriores[i - 1] + 1 : Math.max(anteriores[i], atuais[i - 1]);
    }
    [anteriores, atuais] = [atuais, anteriores];
  }
  return +(anteriores[alinhadas.length] / roteiro.length).toFixed(3);
}

async function gerarTrecho({ texto, voiceId, chave, modelId = MODELO_PADRAO, velocidade = 1.0, saida }) {
  if (!voiceId) throw new Error('Falta escolher a voz do ElevenLabs: rode `node tools/voz.mjs vozes` e use `configurar-paga --voz <id>`.');
  if (!termos(texto).length) throw new Error('A narração está vazia. Escreva o texto que será falado.');
  if (texto.length > 4800) throw new Error(`O texto tem ${texto.length} caracteres; o limite por pedido é ~5000. Divida a narração.`);
  if (!Number.isFinite(velocidade) || velocidade < 0.7 || velocidade > 1.2) throw new Error('No ElevenLabs, escolha uma velocidade entre 0,7 e 1,2.');
  const url = `${API}/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`;
  const j = await pedirElevenLabs(url, {
    method: 'POST',
    headers: cabecalho(chave),
    body: JSON.stringify({
      text: texto,
      model_id: modelId,
      voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.0, use_speaker_boost: true, speed: velocidade },
    }),
  });
  const audio = typeof j?.audio_base64 === 'string' ? Buffer.from(j.audio_base64, 'base64') : null;
  if (!audio?.length) throw new Error('Resposta do ElevenLabs sem áudio. Confira o histórico da conta antes de repetir a síntese.');
  let palavras;
  let coberturaTempos = 0;
  for (const alinhamento of [j.alignment, j.normalized_alignment]) {
    if (!alinhamento) continue;
    let candidatas;
    try { candidatas = palavrasDoAlinhamento(texto, alinhamento); } catch { continue; }
    if (!candidatas.length) continue;
    const coberturaCandidata = cobertura(texto, candidatas);
    if (!palavras || coberturaCandidata > coberturaTempos) {
      palavras = candidatas;
      coberturaTempos = coberturaCandidata;
    }
    if (coberturaTempos === 1) break;
  }
  if (!palavras?.length) throw new Error('Resposta do ElevenLabs sem tempos válidos para as legendas. Confira o histórico da conta antes de repetir a síntese.');
  return { audio, palavras, duracaoFala: palavras.at(-1).fim, coberturaTempos };
}

// Divide preferencialmente em finais de frase, sem perder palavras.
export function dividirNarracao(texto, limite = 4800) {
  const partes = [];
  let restante = texto.trim();
  while (restante.length > limite) {
    const janela = restante.slice(0, limite + 1);
    const finais = [...janela.matchAll(/[.!?…]["”')\]]*\s+/gu)].filter(m => m.index + m[0].length <= limite);
    const ultimo = finais.at(-1);
    let corte = ultimo ? ultimo.index + ultimo[0].length : -1;
    if (corte < limite / 3) {
      const espacos = [...janela.matchAll(/\s+/gu)].filter(m => m.index > 0 && m.index <= limite);
      corte = espacos.at(-1)?.index ?? limite;
    }
    partes.push(restante.slice(0, corte).trim());
    restante = restante.slice(corte).trim();
  }
  if (restante) partes.push(restante);
  return partes;
}

function ffmpeg(args, entrada) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {input: entrada, maxBuffer: 512 * 1024 * 1024});
  if (r.error || r.status !== 0) throw new Error(`Falha ao unir áudio com FFmpeg: ${r.error?.message || r.stderr?.toString()}`);
  return r.stdout;
}

export async function gerarElevenLabs(opcoes) {
  const partes = dividirNarracao(opcoes.texto);
  if (partes.length <= 1) {
    const {audio, ...r} = await gerarTrecho(opcoes);
    fs.writeFileSync(opcoes.saida, audio);
    return r;
  }
  // Verifica FFmpeg antes de consumir créditos.
  ffmpeg(['-version']);
  const pcm = [], palavras = [];
  let offset = 0;
  for (const [i, texto] of partes.entries()) {
    console.log(`ElevenLabs: trecho ${i + 1}/${partes.length} (${texto.length} caracteres)`);
    const r = await gerarTrecho({...opcoes, texto});
    const dados = ffmpeg(['-i','pipe:0','-f','s16le','-ac','1','-ar','44100','pipe:1'], r.audio);
    if (!dados.length || dados.length % 2) throw new Error('Áudio de trecho inválido.');
    const duracao = dados.length / 88200;
    for (const p of r.palavras) palavras.push({...p, inicio: offset + p.inicio, fim: offset + p.fim});
    pcm.push(dados);
    offset += duracao;
  }
  ffmpeg(['-y','-f','s16le','-ac','1','-ar','44100','-i','pipe:0','-c:a','libmp3lame','-b:a','128k',opcoes.saida], Buffer.concat(pcm));
  return {palavras, duracaoFala: palavras.at(-1).fim, coberturaTempos: cobertura(opcoes.texto,palavras)};
}
