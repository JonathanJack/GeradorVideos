import fs from 'node:fs';
import { abertura } from './abertura.mjs';
import { reconstrucao } from './reconstrucao.mjs';
import { desfecho } from './desfecho.mjs';

const caminho = new URL('../storyboard.json', import.meta.url);
const primeirasCenas = abertura();
const quadroDePartida = primeirasCenas.at(-1);

// O player do pack exibe a maçã como referência. A edição usa quadros do
// trecho anterior e substitui integralmente este plano ao montar o MP4.
const rebobinada = {
  inicio: 20,
  fim: 22,
  camera: quadroDePartida.camera,
  objetos: quadroDePartida.objetos.map(({ movimentos, aparece, some, ...objeto }) => objeto),
  personagens: quadroDePartida.personagens.map(({ movimentos, acoes, ...personagem }) => ({
    ...personagem, acoes: [{ clip: 'crouch', de: 20, ate: 22 }],
  })),
  efeitos: [{ tipo: 'tremor', de: 20, ate: 22, intensidade: .18 }],
  edicao: { tipo: 'rebobinar', origem: [0, 20], destino: [20, 22], faixa: 'tracking de fita', narracao: false },
};

const storyboard = {
  versao: 1,
  titulo: 'Como um castelo medieval ganhava tempo?',
  formato: { largura: 1080, altura: 1920, fps: 30 },
  duracao: 60,
  audio: 'mixagem.wav',
  palavras: 'palavras.json',
  legendas: { ativo: false },
  ambiente: { fundo: 'campo', chao: 'grama', horario: 'tarde', nuvens: true, decoracao: false },
  qualidade: 'alta',
  cenas: [...primeirasCenas, rebobinada, ...reconstrucao(), ...desfecho()],
};

fs.writeFileSync(caminho, JSON.stringify(storyboard, null, 1) + '\n', 'utf8');
