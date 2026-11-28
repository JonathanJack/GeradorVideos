import { baseCastelo, cesto, maca, moradora, paisagem } from './abertura.mjs';

const B = 1.4;
const grama = '#88ad5c';
const terra = '#604b35';
const madeira = '#946335';
const madeiraEscura = '#543b2a';
const superficieAgua = 0.49;
const deckY = B + 0.22;
const dobradicaZ = 8.14;
const carrinhoX = -2.95;
const carrinhoZ = 13.85;
const fimCarrinhoX = 1.28;

function forma(id, tipo, tamanho, pos, cor, extra = {}, params = {}) {
  return { id, asset: 'forma', pos, params: { tipo, tamanho, cor, ...params }, ...extra };
}

function caixa(id, tamanho, pos, cor, extra, params) {
  return forma(id, 'caixa', tamanho, pos, cor, extra, params);
}

function tubo(id, pos, pontos, raio, cor, extra = {}) {
  return { id, asset: 'tubo', pos, params: { pontos, raio, cor }, ...extra };
}

function travelling(pos, olha, posFinal, olhaFinal, fov, fovFinal = fov) {
  return { tipo: 'travelling', fov, de: { pos, olha }, para: { pos: posFinal, olha: olhaFinal, fov: fovFinal } };
}

function movimento(de, ate, x, z, clip) {
  return [{ de, ate, para: [x, z], ...(clip ? { clip } : {}) }];
}

const valas = [
  // O trecho da primeira pá abre primeiro. As outras frentes escavam em volta.
  [-14.3, -10.0, 8.2, 12.6, 30.18, 33.88],
  [-10.0, -5.6, 8.2, 12.6, 29.78, 33.48],
  [-5.6, -1.85, 8.2, 12.6, 22.74, 33.00],
  [-1.85, 2.25, 8.2, 12.6, 29.48, 33.48],
  [2.25, 6.7, 8.2, 12.6, 29.75, 33.88],
  [6.7, 10.5, 8.2, 12.6, 30.04, 34.13],
  [10.5, 14.3, 8.2, 12.6, 30.37, 34.38],
  [-14.3, -9.9, 1.2, 8.2, 30.49, 34.24],
  [-14.3, -9.9, -5.8, 1.2, 30.94, 34.64],
  [-14.3, -9.9, -12.8, -5.8, 31.31, 35.05],
  [9.9, 14.3, 1.2, 8.2, 30.64, 34.58],
  [9.9, 14.3, -5.8, 1.2, 31.01, 34.97],
  [9.9, 14.3, -12.8, -5.8, 31.37, 35.35],
  [-14.3, -7.15, -17.2, -12.8, 31.63, 35.46],
  [-7.15, 0, -17.2, -12.8, 32.07, 35.88],
  [0, 7.15, -17.2, -12.8, 32.16, 35.95],
  [7.15, 14.3, -17.2, -12.8, 31.74, 35.61]
];

function terraRemovida(inicio, fim) {
  const tampas = valas.flatMap(([esquerda, direita, fundo, frente, escava], index) => {
    if (escava + .25 < inicio) return [];
    return [caixa(
      `grama-retirada-${index}`,
      [direita - esquerda + .025, 1.21, frente - fundo + .025],
      [(esquerda + direita) / 2, B - 1.21, (fundo + frente) / 2],
      grama,
      escava < fim ? { some: escava } : {}
    )];
  });
  if (inicio < 29.79) {
    tampas.push(caixa('estrada-sobre-terra', [3.68, .035, 4.43], [0, B + .008, 10.4], '#bba077', fim > 29.54 ? { some: 29.54 } : {}));
  }
  return tampas;
}

function leito() {
  return [
    caixa('ditch-front', [28.6, .08, 4.41], [0, B - 1.25, 10.4], terra),
    caixa('ditch-left', [4.41, .08, 21], [-12.1, B - 1.25, -2.3], terra),
    caixa('ditch-back', [28.6, .08, 4.41], [0, B - 1.25, -15], terra),
    caixa('ditch-right', [4.41, .08, 21], [12.1, B - 1.25, -2.3], terra),
    ...[
      ['inner-front', [19.8, 1.18, .10], [0, B - 1.21, 8.18]],
      ['outer-front', [28.6, 1.18, .10], [0, B - 1.21, 12.62]],
      ['inner-back', [19.8, 1.18, .10], [0, B - 1.21, -12.78]],
      ['outer-back', [28.6, 1.18, .10], [0, B - 1.21, -17.22]],
      ['inner-left', [.10, 1.18, 21], [-9.88, B - 1.21, -2.3]],
      ['inner-right', [.10, 1.18, 21], [9.88, B - 1.21, -2.3]],
      ['outer-left', [.10, 1.18, 29.8], [-14.32, B - 1.21, -2.3]],
      ['outer-right', [.10, 1.18, 29.8], [14.32, B - 1.21, -2.3]]
    ].map(([id, size, pos]) => caixa(`ditch-earth-${id}`, size, pos, '#8d6945'))
  ];
}

function preencherAgua(inicio, fim, enchendo) {
  // Cada pulso cresce até tocar o trecho vizinho. O perfil inteiro permanece no plano seguinte.
  if (!enchendo) {
    return [
      ['front', [28.58, .05, 4.36], [0, superficieAgua, 10.4]],
      ['left', [4.36, .05, 21.065], [-12.1, superficieAgua + .002, -2.3]],
      ['back', [28.58, .05, 4.36], [0, superficieAgua, -15]],
      ['right', [4.36, .05, 21.065], [12.1, superficieAgua + .002, -2.3]]
    ].map(([id, size, pos]) => caixa(`water-${id}`, size, pos, '#438da5', {}, { brilho: true }));
  }
  return valas.flatMap(([esquerda, direita, fundo, frente, , agua], index) => {
    if (agua >= fim) return [];
    const fase = agua < inicio - .43 ? {} : { anim: { escala: [[agua, .001], [agua + .18, .42], [agua + .43, 1]] } };
    return [caixa(`water-sector-${index}`, [direita - esquerda + .016, .05, frente - fundo + .016], [
      (esquerda + direita) / 2,
      superficieAgua + (index % 2) * .002,
      (fundo + frente) / 2
    ], '#438da5', fase, { brilho: true })];
  });
}

export function fosso(inicio, fim, { escavar = false, agua = true, enchendo = false } = {}) {
  return [
    forma('colina', 'esfera', [57, 8, 53], [0, -4.1, 0], '#88ab58', {}, { apoiada: false }),
    forma('terraco', 'cilindro', [44, .12, 42], [0, 0, 0], grama),
    caixa('inner-island', [19.8, B, 21], [0, 0, -2.3], grama),
    caixa('outer-front', [44, B, 17], [0, 0, 21.1], grama),
    caixa('outer-back', [44, B, 6], [0, 0, -20.2], grama),
    caixa('outer-left', [7.7, B, 29.8], [-18.15, 0, -2.3], grama),
    caixa('outer-right', [7.7, B, 29.8], [18.15, 0, -2.3], grama),
    caixa('estrada-interna', [4.5, .035, 3.2], [0, B + .005, 6.6], '#bba077'),
    caixa('estrada-externa', [4.5, .035, 16.4], [0, B + .005, 20.8], '#bba077'),
    ...leito(),
    ...(escavar ? terraRemovida(inicio, fim) : []),
    ...(agua ? preencherAgua(inicio, fim, enchendo) : [])
  ];
}

export function aguaCorrente(inicio, fim) {
  return [
    { material: 'agua', caminho: [[-12.8, .59, 10.35], [-6.1, .54, 10.6], [.2, .54, 10.38], [6.8, .53, 10.38]], de: inicio, ate: fim, taxa: 18, tamanho: .048, dispersao: .46, velocidade: 3.4 },
    { material: 'agua', caminho: [[11.9, .54, 8.9], [12.17, .54, 2.1], [11.9, .54, -5.6]], de: inicio, ate: fim, taxa: 11, tamanho: .045, dispersao: .24, velocidade: 2.8 }
  ];
}

function corrente(sx, rotacao) {
  const ancora = [sx * 1.55, B + 5.65, 7.64];
  const chaves = rotacao.flatMap(([t, graus], index) => {
    if (index === 0) return [[t, graus]];
    const [anteriorT, anteriorGraus] = rotacao[index - 1];
    const subdivisoes = Math.max(1, Math.ceil(Math.abs(graus - anteriorGraus) / 7));
    return Array.from({ length: subdivisoes }, (_, i) => {
      const parte = (i + 1) / subdivisoes;
      return [anteriorT + (t - anteriorT) * parte, anteriorGraus + (graus - anteriorGraus) * parte];
    });
  });
  const quadros = chaves.map(([t, graus]) => {
    const rad = graus * Math.PI / 180;
    const y = deckY - Math.sin(rad) * 4.24 - ancora[1];
    const z = dobradicaZ + Math.cos(rad) * 4.24 - ancora[2];
    return { t, len: Math.hypot(y, z), giro: Math.atan2(-y, z) * 180 / Math.PI };
  });
  return tubo(`bridge-chain-${sx}`, ancora, [[0, 0, 0], [0, 0, 1]], .010, '#403d38', {
    anim: { eixo: 'x', giro: quadros.map(({ t, giro }) => [t, giro]), escala: quadros.map(({ t, len }) => [t, len]) }
  });
}

export function ponte(inicio, fim, rotacao = [[inicio, 0], [fim, 0]]) {
  const base = [0, deckY, dobradicaZ];
  const anim = { eixo: 'x', giro: rotacao };
  return [
    ...Array.from({ length: 11 }, (_, index) => {
      const z = .15 + index * .44;
      return tubo(`bridge-plank-${index}`, base, [[-1.71, -.235, z], [1.71, -.235, z]], .235, index % 2 ? madeira : '#aa7847', { anim });
    }),
    ...[-1, 1].flatMap(sx => [
      tubo(`bridge-stringer-${sx}`, base, [[sx * 1.18, -.40, .05], [sx * 1.18, -.40, 4.59]], .12, madeiraEscura, { anim }),
      caixa(`bridge-post-${sx}`, [.27, 5.77, .29], [sx * 2.1, B, 7.60], madeiraEscura),
      tubo(`bridge-knee-${sx}`, [sx * 2.1, B, 0], [[0, 2.17, 7.55], [0, 4.1, 5.68]], .105, madeira),
      caixa(`bridge-hinge-block-${sx}`, [.48, .27, .65], [sx * 1.95, B, 7.98], '#99927f'),
      corrente(sx, rotacao)
    ]),
    tubo('bridge-header', [0, B + 5.67, 7.60], [[-2.35, 0, 0], [2.35, 0, 0]], .145, madeiraEscura),
    tubo('bridge-axle', base, [[-2.14, -.08, 0], [2.14, -.08, 0]], .10, '#3f4646')
  ];
}

function trabalhador(id, x, z, giro, cor, item) {
  return {
    id, preset: 'homem', pos: [x, B, z], giro,
    overrides: {
      top: { color: cor, stripe: cor, sleeves: 'long' },
      bottom: { color: '#615449', type: 'pants' },
      shoes: '#4c382b', hair: { style: 'short', color: '#47372a' },
      hat: { type: 'none' }, held: { R: item, L: 'none' }
    }
  };
}

function cavador(id, x, z, giro, inicio, fim, velocidade = 1) {
  return {
    ...trabalhador(id, x, z, giro, '#72856f', 'shovel'),
    acoes: [{ clip: 'dig', de: inicio, ate: fim, velocidade, suavizacao: .025 }]
  };
}

function carrinho(movimentos = []) {
  return {
    id: 'earth-barrow', asset: 'carrinho_mao', pos: [carrinhoX, B, carrinhoZ],
    giro: 90, params: { color: madeira }, movimentos
  };
}

function torrãoNaCaçamba(movimentos = []) {
  return forma('clod-in-barrow', 'esfera', [.38, .23, .38], [carrinhoX + .33, B + .60, carrinhoZ], '#76523b',
    { movimentos }, { apoiada: false });
}

function fluxo(material, origem, destino, de, ate, extra = {}) {
  return { material, origem, ...(destino ? { destino } : {}), de, ate, ...extra };
}

function montes() {
  return [0, 1, 2].map((i) => ({
    id: `montes-do-fosso-${i}`, asset: 'monte', pos: [-10 + 6.3 * i, B, 15.65],
    params: { material: 'terra', raio: .95, progress: 1 },
    etapa: [[29.32 + i * .25, .04], [32.6 + i * .12, .82]]
  }));
}

function fundo(inicio, fim, fossoOptions) {
  return [...paisagem(), ...baseCastelo(), ...fosso(inicio, fim, fossoOptions)];
}

export function reconstrucao() {
  const cortes = [22, 25.85, 29.32, 33, 36.55, 39.32, 42];
  const cenas = [];
  const adicionar = (index, montar) => {
    const [inicio, fim] = cortes.slice(index, index + 2);
    cenas.push({ inicio, fim, ...montar(inicio, fim) });
  };

  adicionar(0, (inicio, fim) => ({
    objetos: [
      ...fundo(inicio, fim, { escavar: true, agua: false }),
      carrinho(),
      tubo('clod-falling', [-3.26, B + .48, carrinhoZ], [[0, .64, 0], [.06, .67, .05]], .145, '#76523b', {
        aparece: 23.76,
        anim: { eixo: 'z', giro: [[23.76, 63], [24.19, 14], [24.93, -77], [fim, -77]] }
      })
    ],
    personagens: [cavador('primeira-pa', -4.30, 13.58, 42, inicio, fim, 1.26)],
    fluxos: [
      fluxo('terra', [-3.90, B + .085, 13.2], [-4.09, B + .018, 13.78], 22.02, 22.49, { taxa: 32, tamanho: .063, arco: .13 }),
      fluxo('poeira', [-3.97, B + .08, 13.27], null, 22.08, 22.7, { taxa: 10, tamanho: .055, vida: .6 }),
      fluxo('terra', [-2.65, B + .64, carrinhoZ], [-2.57, B + .51, carrinhoZ + .09], 24.93, 25.19, { taxa: 32, tamanho: .048, arco: .17 })
    ],
    camera: travelling([-3.85, 2.20, 17.65], [-3.48, 1.99, 13.6], [-3.45, 2.35, 17.55], [-3.26, 2, 13.55], 51)
  }));

  adicionar(1, (inicio, fim) => {
    const rolar = movimento(26.05, 29.09, fimCarrinhoX, carrinhoZ);
    return {
      objetos: [
        ...fundo(inicio, fim, { escavar: true, agua: false }),
        carrinho(rolar),
        torrãoNaCaçamba(movimento(26.05, 29.09, fimCarrinhoX + .33, carrinhoZ))
      ],
      personagens: [{
        ...trabalhador('carrinheiro', carrinhoX - .74, carrinhoZ, 90, '#b58954', 'none'),
        movimentos: movimento(26.05, 29.09, fimCarrinhoX - .74, carrinhoZ, 'push')
      }],
      fluxos: [
        fluxo('poeira', { ancora: 'earth-barrow', desloca: [0, .025, .53] }, null, 26.08, 29.12, { taxa: 7, tamanho: .045, vida: .5, vento: .14 })
      ],
      camera: travelling([-4.13, 2.45, 17.6], [-3.04, 2.04, carrinhoZ], [3.06, 5.9, 19.55], [1.0, 1.4, 12.38], 41, 46)
    };
  });

  adicionar(2, (inicio, fim) => ({
    objetos: [...fundo(inicio, fim, { escavar: true, agua: false }), ...montes()],
    personagens: [
      cavador('vala-esquerda', -6.45, 13.0, 172, inicio, fim, 1.15),
      cavador('vala-direita', 6.21, 13.2, 177, inicio, fim, 1.4),
      cavador('vala-lateral', 14.75, -.58, 265, inicio, fim, 1.23),
      cavador('vala-atras', 5.2, -17.6, -3, inicio, fim, .91)
    ],
    fluxos: [
      fluxo('terra', [-6.34, B + .61, 12.82], [-6.91, B + .16, 14.35], 29.53, 32.38, { taxa: 20, tamanho: .1, arco: .40, dispersao: .34 }),
      fluxo('terra', [6.44, B + .63, 12.89], [7.21, B + .15, 14.39], 29.78, 32.75, { taxa: 18, tamanho: .12, arco: .58 }),
      fluxo('poeira', [14.31, B + .2, -.44], null, 30.75, 32.83, { taxa: 14, tamanho: .19, subida: .55, vida: .8 })
    ],
    camera: travelling([19.4, 34.5, 30.0], [0, 1.15, -1.1], [16.8, 39.7, 24.8], [0, 1.0, -1.75], 56),
    textos: [{ texto: 'O fosso', de: 31.08, ate: 33, estilo: 'titulo' }]
  }));

  adicionar(3, (inicio, fim) => ({
    objetos: [...fundo(inicio, fim, { agua: true, enchendo: true }), ...montes()],
    personagens: [
      { ...trabalhador('encarregado-fosso', -5.06, 13.18, 172, '#72856f', 'none'), acoes: [
        { clip: 'point', de: 33.66, ate: 35.28, params: { dir: 'down' } }
      ] }
    ],
    fluxos: [
      fluxo('agua', [-4.72, .98, 12.62], [-4.54, .54, 11.42], 33.11, fim, { taxa: 100, tamanho: .036, arco: .035, dispersao: .14, espalha: .39, vida: .54 }),
      fluxo('agua', [-5.95, .77, 10.46], [-3.08, .50, 10.19], 33.08, 34.41, { taxa: 47, tamanho: .042, arco: .025, dispersao: .35, vida: .65 }),
      fluxo('agua', [2.11, .67, 10.14], [6.27, .51, 10.31], 33.78, 35.94, { taxa: 56, tamanho: .035, arco: .025, vida: .88, dispersao: .43 })
    ],
    camera: travelling([-12.05, 8.4, 20.3], [-2.55, .59, 10.45], [-10.5, 7.6, 18.1], [.65, .56, 10.2], 52)
  }));

  adicionar(4, (inicio, fim) => ({
    objetos: [
      ...fundo(inicio, fim),
      ...ponte(inicio, fim, [[inicio, -82], [36.72, -82], [37.4, -59], [38.5, -17], [38.92, 0], [fim, 0]])
    ],
    personagens: [{
      ...trabalhador('madeireiro-ponte', -2.54, 7.52, 14, '#b58954', 'none'),
      acoes: [{ clip: 'point', de: 36.64, ate: 39.16, params: { dir: 'forward' } }]
    }],
    fluxos: aguaCorrente(inicio, fim),
    camera: travelling([9.95, 7.6, 17.6], [.05, 3.73, 9.08], [8.62, 5.85, 15.5], [.05, 2.8, 9.67], 48),
    textos: [{ texto: 'A ponte levadiça', de: 37.85, ate: 39.32, estilo: 'titulo' }]
  }));

  adicionar(5, (inicio, fim) => {
    const x = .34;
    const z = 12.89;
    const zFinal = 8.18;
    const de = 39.47;
    const ate = 41.82;
    return {
      objetos: [
        ...fundo(inicio, fim), ...ponte(inicio, fim),
        ...cesto({ pos: [x, deckY + .91, z - .36], movimentos: movimento(de, ate, x, zFinal - .36) }),
        ...maca('maca-na-ponte', [x + .12, deckY + 1.10, z - .36], { movimentos: movimento(de, ate, x + .12, zFinal - .36) })
      ],
      personagens: [moradora([x, deckY, z], { movimentos: movimento(de, ate, x, zFinal, 'carry') })],
      fluxos: aguaCorrente(inicio, fim),
      camera: travelling([-1.24, 3.00, 15.47], [.20, 2.54, 12.80], [-1.30, 3.10, 10.85], [.25, 2.56, 8.32], 55)
    };
  });

  return cenas;
}



