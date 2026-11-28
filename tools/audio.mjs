import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const TAXA = 48000;
const FORMATO_MIX = `aformat=sample_fmts=fltp:sample_rates=${TAXA}:channel_layouts=stereo`;
const mapaVideo = ['-map', '0:v:0'];
const codecAudio = ['-c:a', 'aac', '-b:a', '192k'];
const amostras = (s) => Math.round(s * TAXA);
const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const numero = (v, campo, minimo, maximo) => {
  if (!Number.isFinite(v) || v < minimo || v > maximo) throw new Error(`${campo} deve ser um número entre ${minimo} e ${maximo}.`);
  return v;
};

function caminhoAudio(pasta, arquivo, campo) {
  if (typeof arquivo !== 'string' || !arquivo.trim()) throw new Error(`${campo} deve indicar um arquivo de áudio dentro do projeto.`);
  return path.join(pasta, arquivo);
}

function verificarFaixa(caminho, campo) {
  if (!fs.statSync(caminho, { throwIfNoEntry: false })?.isFile()) throw new Error(`${campo} aponta para um arquivo inexistente (${path.basename(caminho)}).`);
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=index', '-of', 'csv=p=0', caminho], { encoding: 'utf8' });
  // O FFmpeg ainda valida a mídia se só ele estiver disponível.
  if (r.error?.code === 'ENOENT') return;
  if (r.status !== 0 || !r.stdout?.trim()) throw new Error(`${campo} não contém uma faixa de áudio legível (${path.basename(caminho)}).`);
}

function lerMixagem(sb, pasta) {
  const mix = sb.mixagem;
  if (mix === undefined) return null;
  if (!objeto(mix)) throw new Error('mixagem deve ser um objeto.');
  const vozDb = numero(mix.vozDb ?? 0, 'mixagem.vozDb', -80, 24);
  let musica;
  if (mix.musica !== undefined) {
    if (!objeto(mix.musica)) throw new Error('mixagem.musica deve ser um objeto.');
    const { arquivo, db = -22, loop = true } = mix.musica;
    if (typeof loop !== 'boolean') throw new Error('mixagem.musica.loop deve ser true ou false.');
    musica = {
      caminho: caminhoAudio(pasta, arquivo, 'mixagem.musica.arquivo'),
      db: numero(db, 'mixagem.musica.db', -80, 24),
      loop,
    };
  }
  const listaEfeitos = mix.efeitos ?? [];
  if (!Array.isArray(listaEfeitos)) throw new Error('mixagem.efeitos deve ser uma lista.');
  const efeitos = listaEfeitos.map((efeito, i) => {
    const campo = `mixagem.efeitos[${i}]`;
    if (!objeto(efeito)) throw new Error(`${campo} deve ser um objeto.`);
    const { arquivo, em, db = -14, duracao } = efeito;
    if (!Number.isFinite(em) || em < 0 || em >= sb.duracao) throw new Error(`${campo}.em deve estar entre o início e o fim do vídeo (em segundos).`);
    if (duracao !== undefined && (!Number.isFinite(duracao) || duracao <= 0)) throw new Error(`${campo}.duracao deve ser maior que zero (em segundos).`);
    return { caminho: caminhoAudio(pasta, arquivo, `${campo}.arquivo`), em, db: numero(db, `${campo}.db`, -80, 24), duracao, campo };
  });
  return { vozDb, musica, efeitos };
}

function verificarArquivosMix(mixagem) {
  const verificados = new Set();
  function verificarUmaVez(caminho, campo) {
    if (verificados.has(caminho)) return;
    verificarFaixa(caminho, campo);
    verificados.add(caminho);
  }
  if (mixagem?.musica) verificarUmaVez(mixagem.musica.caminho, 'mixagem.musica.arquivo');
  for (const efeito of mixagem?.efeitos ?? []) verificarUmaVez(efeito.caminho, `${efeito.campo}.arquivo`);
}

export function validarMixagem(sb, pasta, { verificarArquivos = true } = {}) {
  const mixagem = lerMixagem(sb, pasta);
  if (verificarArquivos) verificarArquivosMix(mixagem);
}

// O vídeo é a entrada 0. Cue, ducking e fades são calculados na linha do tempo do projeto antes do recorte.
export function prepararAudio(sb, pasta, { de = 0, ate = sb.duracao } = {}) {
  const mixagem = lerMixagem(sb, pasta);
  verificarArquivosMix(mixagem);
  const avisos = [];
  let voz = sb.audio ? caminhoAudio(pasta, sb.audio, 'audio') : null;
  if (voz && !fs.existsSync(voz)) {
    avisos.push(`Áudio "${sb.audio}" não encontrado. A narração ficará ausente.`);
    voz = null;
  }
  if (voz) verificarFaixa(voz, 'audio');

  const recorte = `atrim=start=${de}:end=${ate},asetpts=N/SR/TB`;
  const entradas = [];
  if (!mixagem || (!mixagem.musica && !mixagem.efeitos.length && mixagem.vozDb === 0)) {
    if (!voz) return { entradas, opcoes: mapaVideo, avisos };
    entradas.push('-i', voz);
    return { entradas, opcoes: [...mapaVideo, '-map', '1:a:0', '-af', `asetpts=N/SR/TB,apad,${recorte}`, ...codecAudio], avisos };
  }

  const fimDaMixagem = amostras(Math.max(sb.duracao, ate));
  const preencher = `apad=whole_len=${fimDaMixagem},atrim=end_sample=${fimDaMixagem}`;
  const filtros = [];
  const canais = [];
  let entrada = 0;
  const adicionarEntrada = (caminho, loop = false) => {
    if (loop) entradas.push('-stream_loop', '-1');
    entradas.push('-i', caminho);
    return `[${++entrada}:a:0]${FORMATO_MIX},asetpts=N/SR/TB`;
  };

  if (voz) {
    filtros.push(`${adicionarEntrada(voz)},volume=${mixagem.vozDb}dB,${preencher}[voz]`);
    if (mixagem.musica) filtros.push('[voz]asplit=2[narracao][detector]');
    canais.push(mixagem.musica ? '[narracao]' : '[voz]');
  }
  if (mixagem.musica) {
    const { caminho, db, loop } = mixagem.musica;
    const fadeIn = Math.min(0.12, sb.duracao / 4);
    const fadeOut = Math.min(0.22, sb.duracao / 4);
    filtros.push(`${adicionarEntrada(caminho, loop)},volume=${db}dB,${preencher},afade=t=in:d=${fadeIn},afade=t=out:st=${sb.duracao - fadeOut}:d=${fadeOut}[musica]`);
    if (voz) filtros.push('[musica][detector]sidechaincompress=threshold=0.035:ratio=4:attack=12:release=280[trilha]');
    canais.push(voz ? '[trilha]' : '[musica]');
  }
  for (const [i, efeito] of mixagem.efeitos.entries()) {
    const faixa = adicionarEntrada(efeito.caminho);
    const limite = Math.min(efeito.duracao ?? Infinity, sb.duracao - efeito.em);
    filtros.push(`${faixa},atrim=end_sample=${Math.max(1, amostras(limite))},volume=${efeito.db}dB,adelay=${amostras(efeito.em)}S:all=1[efeito${i}]`);
    canais.push(`[efeito${i}]`);
  }
  if (!canais.length) return { entradas, opcoes: mapaVideo, avisos };
  filtros.push(`${canais.join('')}amix=inputs=${canais.length}:duration=longest:normalize=0,${preencher},alimiter=limit=0.84:level=false:latency=true,${recorte}[audioFinal]`);
  return {
    entradas,
    opcoes: ['-filter_complex', filtros.join(';'), ...mapaVideo, '-map', '[audioFinal]', ...codecAudio],
    avisos,
  };
}
