// Gera a narração de um projeto: lê projects/<nome>/narracao.txt e escreve o áudio, palavras.json e frases.json.
// Usa ElevenLabs por padrão; uma configuração ou opção explícita pode selecionar o Kokoro local.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { normalizarNarracao } from './normalizar.mjs';
import { caminhosVoz, ambientePython } from './instalar.mjs';
import { gerarElevenLabs } from './elevenlabs.mjs';

export function lerEnv(raiz) {
  const arq = path.join(raiz, '.env');
  if (!fs.existsSync(arq)) return;
  for (const linha of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

export function lerConfigVoz(raiz) {
  const arq = path.join(raiz, 'config', 'voz.json');
  return fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : {};
}

export function provedorNarracao(cfg, opcoes = {}) {
  return opcoes.provedor || cfg.provedor || 'elevenlabs';
}

export function duracaoAudio(arq) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', arq], { encoding: 'utf8' });
  const d = parseFloat(r.stdout);
  return Number.isFinite(d) ? d : null;
}

// Agrupa palavras em frases (para o agente alinhar as cenas com as frases da narração).
export function frasesDePalavras(palavras) {
  const frases = [];
  let atual = [];
  for (const w of palavras) {
    atual.push(w);
    if (/[.!?…]+["”')\]]*$/.test(w.palavra)) { frases.push(atual); atual = []; }
  }
  if (atual.length) frases.push(atual);
  return frases.map((ws, i) => ({
    n: i + 1, texto: ws.map((w) => w.palavra).join(' '), inicio: ws[0].inicio, fim: ws[ws.length - 1].fim,
  }));
}

function gerarKokoro(raiz, cfg, opcoes, falado, destino, arqPal) {
  const c = caminhosVoz(raiz);
  const k = cfg.kokoro ?? {};
  if (!fs.existsSync(c.py) || !k.modelo || !k.vozes) throw new Error('A voz local não está configurada. Rode `node tools/voz.mjs instalar` para preparar Kokoro e Whisper.');
  const localizar = (nome) => path.isAbsolute(nome) ? nome : path.join(c.modelos, nome);
  const modeloLocal = localizar(k.modelo);
  const vozesLocal = localizar(k.vozes);
  if (![modeloLocal, vozesLocal].every(fs.existsSync)) throw new Error('Os arquivos locais do Kokoro não foram encontrados. Confira kokoro.modelo e kokoro.vozes em config/voz.json.');
  const voz = opcoes.voz || k.voz || 'pf_dora';
  const env = ambientePython(raiz);
  delete env.ELEVENLABS_API_KEY;
  env.HF_HUB_OFFLINE = '1';
  const rodar = (script, args, etapa) => {
    const r = spawnSync(c.py, [path.join(raiz, 'tools', 'voz', 'py', script), ...args], { encoding: 'utf8', env, maxBuffer: 1 << 28 });
    if (r.status !== 0) {
      const detalhe = r.error?.message || (r.stderr || r.stdout || '').trim().split('\n').slice(-6).join('\n');
      throw new Error(`${etapa}. Confira a instalação local de Kokoro e Whisper. ${detalhe}`.trim());
    }
    return JSON.parse(r.stdout.trim().split('\n').pop());
  };
  const tts = rodar('kokoro_tts.py', [
    '--modelo', modeloLocal, '--vozes', vozesLocal, '--texto', falado, '--saida', destino,
    '--voz', voz, '--velocidade', String(opcoes.velocidade ?? k.velocidade ?? 1), ...(k.runtime ? ['--runtime', k.runtime] : []),
  ], 'Falha ao gerar a voz');
  const alinhamento = rodar('alinhar.py', ['--audio', destino, '--texto', falado, '--saida', arqPal, '--modelo', k.whisper || 'base'], 'Falha ao marcar o tempo das palavras');
  return {
    palavras: JSON.parse(fs.readFileSync(arqPal, 'utf8')), duracaoFala: tts.duracao,
    voz, coberturaTempos: alinhamento.cobertura, tempoSintese: tts.tempoSintese,
  };
}

// Os arquivos anteriores ficam disponíveis se a síntese, o alinhamento ou a publicação falhar.
function publicarNarracao(temporaria, pasta, arquivos) {
  for (const nome of arquivos) {
    const atual = path.join(pasta, nome);
    if (fs.existsSync(atual)) fs.copyFileSync(atual, path.join(temporaria, `${nome}.anterior`));
  }
  const publicados = [];
  try {
    for (const nome of arquivos) {
      fs.renameSync(path.join(temporaria, nome), path.join(pasta, nome));
      publicados.push(nome);
    }
  } catch (e) {
    let falhaNaRestauracao = false;
    for (const nome of publicados.reverse()) {
      const anterior = path.join(temporaria, `${nome}.anterior`);
      const destino = path.join(pasta, nome);
      try {
        if (fs.existsSync(anterior)) fs.renameSync(anterior, destino);
        else fs.unlinkSync(destino);
      } catch { falhaNaRestauracao = true; }
    }
    if (falhaNaRestauracao) throw Object.assign(new Error(`A publicação falhou e os arquivos anteriores foram preservados em ${path.basename(temporaria)}.`), { preservarTemporaria: true });
    throw e;
  }
}

export async function gerarNarracao(raiz, projeto, opcoes = {}) {
  lerEnv(raiz);
  const pasta = path.join(raiz, projeto);
  const arqTexto = path.join(pasta, 'narracao.txt');
  if (!fs.existsSync(arqTexto)) throw new Error(`Não achei ${path.join(projeto, 'narracao.txt')}. Escreva a narração nesse arquivo primeiro.`);
  const cfg = lerConfigVoz(raiz);
  const provedor = provedorNarracao(cfg, opcoes);
  if (!['elevenlabs', 'kokoro'].includes(provedor)) throw new Error(`Provedor de voz desconhecido: "${provedor}" (use "kokoro" ou "elevenlabs").`);
  if (opcoes.velocidade !== undefined && (!Number.isFinite(opcoes.velocidade) || opcoes.velocidade <= 0)) throw new Error('--velocidade deve ser um número maior que zero.');
  const { texto, avisos } = normalizarNarracao(fs.readFileSync(arqTexto, 'utf8'));
  if (!/[\p{L}\p{N}]/u.test(texto)) throw new Error('A narração está vazia. Escreva o texto que será falado em narracao.txt.');

  const trava = path.join(pasta, '.voz-gerando.lock');
  try { fs.closeSync(fs.openSync(trava, 'wx')); } catch (e) {
    if (e.code === 'EEXIST') throw new Error('Este projeto já está gerando narração. Aguarde terminar antes de repetir.');
    throw e;
  }
  let temporaria;
  let limparTemporaria = true;
  try {
    temporaria = fs.mkdtempSync(path.join(pasta, '.voz-gerando-'));
    const falado = path.join(temporaria, 'narracao.falado.txt');
    fs.writeFileSync(falado, texto + '\n', 'utf8');
    if (avisos.length) console.log(`Normalização: ${avisos.length} número(s) escrito(s) por extenso.`);

    const audio = provedor === 'kokoro' ? 'narracao.wav' : 'narracao.mp3';
    const destino = path.join(temporaria, audio);
    const arqPal = path.join(temporaria, 'palavras.json');
    const { voiceId, modelId, velocidade } = cfg.elevenlabs ?? {};
    const vozElevenLabs = opcoes.voz || voiceId || process.env.ELEVENLABS_VOICE_ID;
    const r = provedor === 'kokoro'
      ? gerarKokoro(raiz, cfg, opcoes, falado, destino, arqPal)
      : await gerarElevenLabs({ texto, voiceId: vozElevenLabs, chave: process.env.ELEVENLABS_API_KEY,
        modelId, velocidade: opcoes.velocidade ?? velocidade ?? 1, saida: destino });
    const { palavras, coberturaTempos, tempoSintese } = r;
    const frases = frasesDePalavras(palavras);
    const duracao = duracaoAudio(destino);
    if (!duracao && spawnSync('ffprobe', ['-version']).status === 0) throw new Error('O áudio gerado não pôde ser lido pelo FFmpeg. Confira a faixa antes de repetir a síntese.');
    if (coberturaTempos < 0.9) console.warn(`Aviso: ${Math.round(coberturaTempos * 100)}% das palavras têm alinhamento confirmado. Revise os tempos antes de publicar.`);
    const resumo = {
      provedor, audio, duracao: +(duracao ?? r.duracaoFala).toFixed(2), palavras: palavras.length, frases: frases.length,
      voz: r.voz ?? vozElevenLabs, coberturaTempos, tempoSintese,
    };
    fs.writeFileSync(arqPal, JSON.stringify(palavras, null, 1));
    fs.writeFileSync(path.join(temporaria, 'frases.json'), JSON.stringify(frases, null, 1));
    fs.writeFileSync(path.join(temporaria, 'voz.json'), JSON.stringify({ ...resumo, geradoEm: new Date().toISOString() }, null, 2));
    publicarNarracao(temporaria, pasta, [audio, 'palavras.json', 'frases.json', 'narracao.falado.txt', 'voz.json']);
    return resumo;
  } catch (e) {
    limparTemporaria = !e.preservarTemporaria;
    throw e;
  } finally {
    try {
      if (temporaria && limparTemporaria) {
        for (const nome of fs.readdirSync(temporaria)) fs.unlinkSync(path.join(temporaria, nome));
        fs.rmdirSync(temporaria);
      }
    } finally { fs.unlinkSync(trava); }
  }
}
