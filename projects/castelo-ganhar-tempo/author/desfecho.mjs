import { baseCastelo, cameraTeste, cesto, maca, moradora, paisagem, tropaTeste } from './abertura.mjs';
import { aguaCorrente, fosso, ponte } from './reconstrucao.mjs';

const chao = 1.4;
const sinoEm = 44.75;
const fimDaMarcha = 44.8;
const margem = 12.87;
const chegada = 50;
const inicioDaPonte = 49.15;
const fimDaPonte = 50.75;
const parada = 5.93;

function camera(pos, olha, fov) {
  return { tipo: 'fixa', pos, olha, fov };
}

function caminhoCamera(pos, olha, ate, miraFinal, fov) {
  return { tipo: 'travelling', de: { pos, olha }, para: { pos: ate, olha: miraFinal }, fov };
}

function cenario(inicio, fim, estado = 'baixada') {
  const rotacao = estado === 'erguendo'
    ? [[inicio, 0], [inicioDaPonte, 0], [fimDaPonte, -82], [fim, -82]]
    : [[inicio, estado === 'alta' ? -82 : 0], [fim, estado === 'alta' ? -82 : 0]];
  return [...paisagem(), ...baseCastelo({ sinoEm }), ...fosso(inicio, fim), ...ponte(inicio, fim, rotacao)];
}

function percurso(de, ate, z, x = 0.08) {
  return { de, ate, para: [x, z] };
}

function travessia(z, altura, passos, caminhoCesto) {
  const movimentos = passos.map((p) => ({ ...p, clip: 'carry' }));
  const personagem = moradora([0.08, altura, z], { movimentos });
  const pos = [0.08, altura + 0.94, z - 0.36];
  const objetos = [...cesto({ pos, movimentos: caminhoCesto }), ...maca('maca-no-cesto', [pos[0], pos[1] + 0.21, pos[2]], {
    movimentos: caminhoCesto,
  })];
  return { personagem, objetos };
}

function momento(inicio, fim, ajuntamento, quem, objetos, lente, estado = 'baixada') {
  return {
    inicio, fim,
    objetos: [...cenario(inicio, fim, estado), ...ajuntamento.objetos, ...objetos],
    personagens: [...ajuntamento.personagens, ...quem],
    camera: lente,
    fluxos: aguaCorrente(inicio, fim),
  };
}

function espera(inicio, fim) {
  return tropaTeste(inicio, fim, margem, margem);
}

function crianca(inicio, fim, acoes) {
  return {
    id: 'crianca-da-maca', preset: 'crianca', pos: [2.91, chao, 7.23], giro: 90,
    overrides: {
      height: 0.70, top: { color: '#c39545', sleeves: 'long' },
      bottom: { color: '#685547', type: 'pants' }, shoes: '#493325', hat: { type: 'none' },
    },
    acoes: [{ clip: 'idle', de: inicio, ate: fim, expressao: 'happy' }, ...acoes],
  };
}

function acaoBraco(de, ate, dir, lado = 'R') {
  return {
    clip: 'point', de, ate, camada: 1, mascara: [`arm${lado}`],
    params: { dir, side: lado }, suavizacao: 0.25, expressao: 'happy',
  };
}

function dentro(inicio, fim, entrega, lente) {
  const mae = moradora([3.8, chao, 7.23], {
    giro: -90,
    acoes: [
      { clip: 'idle', de: inicio, ate: fim, expressao: 'happy' },
      ...(entrega ? [acaoBraco(52.62, 54.85, 'forward')] : []),
      { clip: 'nod', de: entrega ? 54.67 : 57.02, ate: entrega ? 55.36 : 57.9, camada: 2, mascara: ['head'] },
    ],
  });
  const menino = crianca(inicio, fim, [
    { ...acaoBraco(entrega ? 53.23 : inicio, fim, 'forwardUp', 'L'), suavizacao: entrega ? 0.28 : 0 },
    { clip: 'nod', de: entrega ? 54.71 : 57.44, ate: entrega ? 55.35 : 58.17, camada: 2, mascara: ['head'] },
  ]);
  const cesta = cesto({ pos: [3.57, chao + 0.77, 6.91] });
  const banco = {
    id: 'apoio-do-cesto', asset: 'forma', pos: [3.57, chao, 6.91],
    params: { tipo: 'caixa', tamanho: [0.52, 0.77, 0.45], cor: '#97734e' },
  };
  const posMaca = entrega ? [3.48, chao + 1.04, 6.98] : [3.20, chao + 1.04, 7.04];
  const fruta = maca('maca-do-abrigo', posMaca, {
    escala: 0.82, ...(entrega ? { movimentos: [percurso(53.65, 54.36, 7.04, 3.20)] } : {}),
  });
  return momento(inicio, fim, espera(inicio, fim), [mae, menino], [banco, ...cesta, ...fruta], lente, 'alta');
}

export function desfecho() {
  const exterior = momento(42, 45.9, tropaTeste(42, fimDaMarcha, 16.65, margem), [], [], cameraTeste);
  const pelaPonte = travessia(12.93, chao + 0.21,
    [percurso(45.9, 49, 8.11)], [percurso(45.9, 49, 7.75)]);
  const chegadaAoPortao = travessia(8.11, chao,
    [percurso(49, chegada, parada), percurso(50.31, 51.85, 7.23, 3.8)],
    [percurso(49, chegada, parada - 0.36), percurso(50.31, 51.85, 7.35, 4.14)]);
  chegadaAoPortao.personagem.acoes = [{ clip: 'carry', de: chegada, ate: 50.31, params: { walking: 0 } }];

  return [
    exterior,
    momento(45.9, 49, espera(45.9, 49), [pelaPonte.personagem], pelaPonte.objetos,
      caminhoCamera([5.9, 3.43, 12.7], [0.38, 2.23, 12.53], [5.5, 3.25, 8.65], [0.3, 2.26, 8.09], 48)),
    momento(49, 52, espera(49, 52), [chegadaAoPortao.personagem], chegadaAoPortao.objetos,
      caminhoCamera([6.5, 4.6, 11.4], [0.65, 3.0, 8.08], [6.1, 4.9, 11.1], [0.66, 3.3, 8.08], 52), 'erguendo'),
    dentro(52, 56.12, true, caminhoCamera([4.56, 3.43, 5.72], [3.13, 2.30, 7.65],
      [4.42, 3.31, 5.80], [3.14, 2.35, 7.53], 64)),
    dentro(56.12, 60, false, camera([4.15, 3.51, 5.67], [2.93, 2.61, 8.10], 63)),
  ];
}
