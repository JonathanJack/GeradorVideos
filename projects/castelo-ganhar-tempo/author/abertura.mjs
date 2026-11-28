// Composição de dados para o storyboard do pack.
export const B = 1.4;
const pedra = '#c6c4b4';
const arenito = '#dfd9c4';
const madeira = '#946335';
const madeiraEscura = '#543b2a';
const vermelho = '#bd4e39';
const azul = '#3179ad';
const bronze = '#bd813e';

const objeto = (id, asset, pos, params, extras = {}) => ({ id, asset, pos, params, ...extras });
const caixa = (id, tamanho, pos, cor, extras) => objeto(id, 'forma', pos, { tipo: 'caixa', tamanho, cor }, extras);
const cilindro = (id, tamanho, pos, cor, extras) => objeto(id, 'forma', pos, { tipo: 'cilindro', tamanho, cor }, extras);
const esfera = (id, tamanho, pos, cor, extras) => objeto(id, 'forma', pos, { tipo: 'esfera', tamanho, cor, apoiada: false }, extras);
const tubo = (id, pontos, pos, cor, raio, extras) => objeto(id, 'tubo', pos, { pontos, cor, raio }, extras);
const movimento = (de, ate, x, z, clip) => [{ de, ate, para: [x, z], ...(clip ? { clip } : {}) }];
const camera = (pos, olha, fov) => ({ tipo: 'fixa', pos, olha, fov });
const travelling = (pos, olha, destino, alvo, fov) => ({ tipo: 'travelling', fov, de: { pos, olha }, para: { pos: destino, olha: alvo } });
const acao = (clip, de, ate, extras) => ({ clip, de, ate, ...extras });

export function paisagem() {
  const out = [];
  for (const [i, x, z, h] of [[0, -19, -10, 5.8], [1, 20, -5, 6.5], [2, -19, 10, 4.6], [3, 21, 13, 4.8]]) {
    out.push(objeto(`arvore-${i}`, 'arvore_redonda', [x, B - .1, z], { height: h, leaf: i % 2 ? '#5f8f43' : '#619747', seed: i + 3 }));
  }
  for (const [i, x, z] of [[0, -14, 16], [1, 15, 18], [2, -18, -2], [3, 13, -17]]) {
    out.push(esfera(`rocha-${i}`, [1.3, .65, .95], [x, B + .2, z], '#909484'));
  }
  return out;
}

export function baseTerreno({ estrada = true } = {}) {
  const out = [
    esfera('colina', [57, 8, 53], [0, -2.6, 0], '#88ab58'),
    cilindro('terraco', [44, B, 42], [0, 0, 0], '#88ad5c'),
    ...paisagem(),
  ];
  if (estrada) out.push(caixa('estrada', [4.5, .037, 25], [0, B + .008, 17.5], '#bba077'));
  out.push(caixa('entrada-por-dentro', [4.5, .035, 5.5], [0, B + .008, 2.23], '#bba077'));
  return out;
}

function sino(campainha) {
  const eixo = [0, B + 4.78, 5.44];
  const chaves = campainha === undefined ? [] : [
    [campainha, 0], [campainha + .13, 29], [campainha + .36, -28],
    [campainha + .61, 22], [campainha + .90, -15], [campainha + 1.15, 10],
    [campainha + 1.41, -5], [campainha + 1.66, 0],
  ];
  const extra = chaves.length ? { anim: { eixo: 'z', giro: chaves } } : {};
  return [
    ...[-.57, .57].map((x, i) => caixa(`sino-pilar-${i}`, [.105, 1.03, .11], [x, B + 4.02, 5.44], madeiraEscura)),
    caixa('sino-travessa', [1.34, .15, .18], [0, B + 4.88, 5.44], madeiraEscura),
    tubo('sino-trava', [[0, .11, 0], [0, -.13, 0]], eixo, '#705237', .055, extra),
    tubo('sino-corpo', [[0, -.26, 0], [0, -.50, 0]], eixo, bronze, .25, extra),
    tubo('sino-boca', [[0, -.59, 0], [0, -.64, 0]], eixo, '#d69a4e', .33, extra),
    tubo('sino-badalo', [[0, -.61, 0], [0, -.77, 0]], eixo, '#6e4832', .056, extra),
  ];
}

export function baseCastelo({ construir = false, sinoEm } = {}) {
  const out = [];
  const corFiada = [pedra, '#bdbdab', arenito, '#c7c3af', pedra, '#d2ceba'];
  const fiadas = 6;
  const h = .55;
  for (const lado of [-1, 1]) {
    if (!construir) {
      out.push(caixa(`muralha-frente-${lado}`, [5.9, 3.3, 1.17], [lado * 5.27, B, 5], pedra));
      for (let fila = 1; fila < fiadas; fila++) {
        out.push(caixa(`junta-frente-${lado}-${fila}`, [5.9, .019, 1.178], [lado * 5.27, B + fila * h - .014, 5], '#92998d'));
      }
      for (let coluna = 1; coluna < 5; coluna++) {
        out.push(caixa(`junta-vertical-${lado}-${coluna}`, [.019, 3.3, 1.177], [lado * (2.32 + 1.18 * coluna), B, 5], '#aaa99b'));
      }
    }
    for (let fila = 0; fila < fiadas; fila++) {
      for (let coluna = 0; coluna < 5; coluna++) {
        if (!construir) continue;
        const x = lado * (2.32 + .59 + 1.18 * coluna);
        const quando = .01 + fila * .73 + coluna * .084 + (lado > 0 ? .2 : 0);
        const altura = B + fila * h;
        out.push(caixa(`fiada-${lado}-${fila}-${coluna}`, [1.15, h - .023, 1.17], [x, altura, 5], corFiada[(fila * 3 + coluna * 5 + (lado > 0 ? 1 : 0)) % corFiada.length], construir ? { aparece: quando } : {}));
      }
    }
    for (let merlon = 0; merlon < 3; merlon++) {
      out.push(caixa(`amea-frente-${lado}-${merlon}`, [.93, .85, 1.32], [lado * (3.1 + merlon * 2.05), B + 3.3, 5], arenito, construir ? { aparece: 5.28 + merlon * .25 } : {}));
    }
    out.push(caixa(`muralha-lateral-${lado}`, [1.2, 3.3, 11.8], [lado * 8.2, B, -1], pedra, construir ? { aparece: 4.58 + (lado > 0 ? .36 : 0) } : {}));
    for (const z of [-5.1, -1.1, 2.8]) {
      out.push(caixa(`amea-lateral-${lado}-${z}`, [1.34, .83, .95], [lado * 8.2, B + 3.3, z], arenito, construir ? { aparece: 5.75 + .03 * z } : {}));
    }
  }
  out.push(caixa('muralha-fundo', [17.5, 3.3, 1.2], [0, B, -7], pedra, construir ? { aparece: 4.23 } : {}));
  for (const [i, x, z] of [[0, -8.2, 5], [1, 8.2, 5], [2, -8.2, -7], [3, 8.2, -7]]) {
    if (construir) {
      for (let fila = 0; fila < 4; fila++) {
        out.push(cilindro(`torre-${i}-fiada-${fila}`, [3.8, .975, 3.8], [x, B + .975 * fila, z], (i + fila) % 2 ? pedra : arenito, { aparece: 4.04 + .66 * fila + .09 * i }));
      }
    } else out.push(cilindro(`torre-${i}`, [3.8, 3.9, 3.8], [x, B, z], i % 2 ? pedra : arenito));
    for (let j = 0; j < 4; j++) {
      const theta = j * Math.PI / 2;
      out.push(caixa(`torre-${i}-amea-${j}`, [.8, .9, .8], [x + Math.cos(theta) * 1.35, B + 3.9, z + Math.sin(theta) * 1.35], pedra, construir ? { aparece: 6.73 + .085 * j + .055 * i } : {}));
    }
  }
  const manter = construir ? { aparece: 6.24 } : {};
  out.push(caixa('torre-interna', [5.3, 6.7, 4.5], [0, B, -2.5], arenito, manter));
  out.push(objeto('torre-interna-telhado', 'forma', [0, B + 6.7, -2.5], { tipo: 'cone', tamanho: [6.8, 2.8, 6.8], cor: '#8b5550' }, construir ? { aparece: 6.76 } : {}));
  out.push(caixa('torre-interna-janela', [.75, 1.45, .04], [0, B + 4.7, -.225], '#59616a', construir ? { aparece: 6.65 } : {}));
  out.push(cilindro('castelo-bandeira-poste', [.11, 2.1, .11], [0, B + 9, -2.5], madeiraEscura, construir ? { aparece: 7.18 } : {}));
  out.push(caixa('castelo-bandeira-azul', [1.35, .75, .055], [.68, B + 10.2, -2.5], azul, { anim: { eixo: 'y', gira: 4 }, ...(construir ? { aparece: 7.3 } : {}) }));
  out.push(caixa('portal-viga-de-pedra', [4.66, .75, 1.26], [0, B + 3.3, 5], arenito, construir ? { aparece: 5.22 } : {}));
  for (const [i, x] of [-2.28, 2.28].entries()) {
    out.push(caixa(`portal-moldura-${i}`, [.29, 3.3, 1.30], [x, B, 5], '#b9b5a1', construir ? { aparece: 5.08 } : {}));
  }
  out.push(...sino(sinoEm).map(peca => construir ? { ...peca, aparece: 7.06 } : peca));
  return out;
}

const roupaMedieval = (cor, held = { R: 'none', L: 'none' }) => ({
  top: { color: cor, stripe: cor, sleeves: 'long' }, bottom: { color: '#55504b', type: 'pants' },
  shoes: '#4c382b', hair: { style: 'short', color: '#47372a' }, hat: { type: 'none' }, held,
});

export function moradora(pos, extras = {}) {
  return {
    id: 'moradora', preset: 'mulher', pos, giro: 180,
    overrides: {
      top: { color: '#b28053', stripe: '#276ea5', sleeves: 'long' }, bottom: { color: '#8d543f', type: 'skirt' },
      shoes: '#533527', hair: { style: 'long', color: '#246da5' },
      hat: { type: 'none' },
    },
    ...extras,
  };
}

export function cesto({ pos, movimentos = [], giro = [], de, ate, offset = [0, 0, 0], id = 'cesto' }) {
  const facetas = 10;
  const out = [];
  const p = (angulo, r, y) => [offset[0] + Math.cos(angulo) * r, offset[1] + y, offset[2] + Math.sin(angulo) * r * .77];
  const extras = { movimentos, ...(giro.length ? { anim: { eixo: 'x', giro } } : {}), ...(de === undefined ? {} : { aparece: de }), ...(ate === undefined ? {} : { some: ate }) };
  for (let i = 0; i < facetas; i++) {
    const a = i * 2 * Math.PI / facetas;
    out.push(tubo(`${id}-talas-${i}`, [p(a, .18, 0), p(a, .255, .22)], pos, i % 2 ? '#b47d48' : '#896038', .035, extras));
  }
  for (const [i, raio, altura] of [[0, .18, 0], [1, .211, .083], [2, .24, .165], [3, .255, .225]]) {
    const pontos = Array.from({ length: facetas + 1 }, (_, j) => p(j * 2 * Math.PI / facetas, raio, altura));
    out.push(tubo(`${id}-volta-${i}`, pontos, pos, i % 2 ? '#c59456' : '#9e6a37', .036, extras));
  }
  return out;
}

export function maca(id, pos, extras = {}) {
  const extra = { ...extras };
  const stemPos = [pos[0], pos[1], pos[2]];
  return [
    esfera(id, [.25, .23, .24], pos, '#cb3f30', extra),
    tubo(`${id}-talo`, [[.015, .075, 0], [.028, .155, .01]], stemPos, madeiraEscura, .013, extra),
    tubo(`${id}-folha`, [[.026, .155, .01], [.085, .16, .022]], stemPos, '#59894d', .021, extra),
  ];
}

export const cameraTeste = camera([6, 7.15, 23.4], [0, 2.73, 10.65], 54);

export function tropaTeste(de, ate, zInicial, zFinal) {
  const objetos = [];
  const personagens = [];
  const anda = zInicial !== zFinal;
  for (const [i, x, z] of [[0, -.02, 0], [1, -.78, 1.37], [2, .78, 1.55], [3, -.42, 2.85], [4, .61, 3.08]]) {
    personagens.push({
      id: `soldado-${i}`, preset: 'homem', pos: [x, B + .045, zInicial + z], giro: 180,
      overrides: roupaMedieval(i === 0 ? '#9c4940' : vermelho),
      ...(anda ? { movimentos: movimento(de, ate, x, zFinal + z, 'walk') } : {}),
    });
  }
  const x = .31;
  const z = -.11;
  const altura = B + .80;
  const move = anda ? { movimentos: movimento(de, ate, x, zFinal + z), giro: 180 } : { giro: 180 };
  const pos = [x, altura, zInicial + z];
  objetos.push(tubo('estandarte-vara', [[0, 0, 0], [0, 2.0, 0]], pos, madeiraEscura, .039, move));
  objetos.push(esfera('estandarte-ponta', [.13, .13, .13], [x, altura + 2.05, zInicial + z], '#ab7d45', move));
  const giroPano = [[de - .01, -8], [de + .35, 4], [de + .83, -6], [de + 1.33, 8], [de + 2.03, -6], [de + 2.56, 5], [de + 3.15, -4], [de + 4.2, 6], [de + 5, 0]];
  objetos.push(caixa('estandarte-pano', [1.22, .76, .055], [x + .58, altura + 1.17, zInicial + z], '#cd3030', {
    ...move, ...(anda ? { movimentos: movimento(de, ate, x + .58, zFinal + z) } : {}), anim: { eixo: 'y', giro: giroPano },
  }));
  return { objetos, personagens };
}

function pedreiro(id, pos, giro, acoes) {
  return { id, preset: 'homem', pos, giro, overrides: roupaMedieval('#ab926a'), acoes };
}

function poeira(origem, de, ate, tamanho = .09) {
  return { material: 'poeira', origem, de, ate, taxa: 9, tamanho, subida: .28, vento: .16, vida: .66 };
}

function cena(inicio, fim, extras) {
  return { inicio, fim, objetos: [], personagens: [], fluxos: [], textos: [], ...extras };
}

export function abertura() {
  const cenas = [];
  const estrada = (t) => 28.25 - 1.35 * t;
  for (const [de, ate] of [[0, 4], [4, 8], [8, 12]]) {
    const tropas = tropaTeste(de, ate, estrada(de), estrada(ate));
    const objetos = [...baseTerreno(), ...baseCastelo({ construir: de < 8 }), ...tropas.objetos];
    let mostrar;
    let personagens;
    let fluxos;
    if (de === 0) {
      objetos.push(caixa('pedra-assentada', [.57, .39, .49], [-1.3, B + .09, 3.64], arenito, {
        movimentos: movimento(.08, 1.12, -1.29, 4.36), anim: { eixo: 'x', giro: [[0, -26], [.61, -10], [1.12, 0]] },
      }));
      objetos.push(caixa('alcova-da-primeira-pedra', [.63, .10, .54], [-1.29, B, 4.36], pedra));
      mostrar = travelling([-.92, 1.68, -.21], [-1.09, 1.98, 4.36], [-.92, 3.20, -.53], [-1.05, 2.98, 5.71], 60);
      personagens = [pedreiro('pedreiro', [-1.72, B, 3.91], 74, [acao('crouch', 0, 1.1, { suavizacao: .08 }), acao('carry', 0, 1.15, { camada: 1, mascara: ['arms'], params: { walking: 0 } }), acao('point', 1.22, 2.55, { params: { dir: 'down' } }), acao('look_around', 2.6, 4)])];
      fluxos = [poeira([-1.28, B + .15, 4.33], 1.12, 1.35, .05)];
    } else if (de === 4) {
      mostrar = travelling([5.69, 3.28, 15.2], [.6, 3.1, 5], [10.8, 11.6, 23.2], [0, 4.95, 2.6], 53);
      personagens = [pedreiro('pedreiro', [-3.15, B, 6.18], 161, [acao('hammer', de, ate)]), pedreiro('ajudante', [3.03, B, 6.16], 196, [acao('hammer', de, ate)])];
      fluxos = [poeira([-3.14, B + 1.3, 5.65], de, 6.22), poeira([3.03, B + 2.1, 5.65], 5.8, 7.45)];
    } else {
      mostrar = travelling([4.6, 5.80, 25.0], [.18, 3.25, 11.15], [4.4, 5.02, 22.5], [.18, 3.25, 9.55], 53);
      personagens = [pedreiro('pedreiro', [-3.15, B, 6.18], 6, [acao('look_around', de, ate)])];
      fluxos = [poeira({ ancora: 'soldado-0', desloca: [0, .09, -.1] }, de, ate, .07)];
    }
    cenas.push(cena(de, ate, { objetos, personagens: [...personagens, ...tropas.personagens], fluxos, camera: mostrar }));
  }

  const tropasRua = tropaTeste(12, 15, estrada(12), estrada(15));
  const x = -1.33;
  const z = 7.97;
  const fimCaminho = 3.78;
  const fimEntrada = 14.27;
  const y = B + .047;
  const alturaCesto = y + .83;
  const distanciaCesto = .34;
  const carregar = { pos: [x, alturaCesto, z - distanciaCesto], movimentos: [
    ...movimento(12, fimEntrada, x, fimCaminho - distanciaCesto),
    ...movimento(14.30, 14.50, x + .34, fimCaminho),
    ...movimento(14.50, 14.70, x + .08, fimCaminho + distanciaCesto),
  ] };
  cenas.push(cena(12, 15, {
    objetos: [
      ...baseTerreno(), ...baseCastelo(), ...tropasRua.objetos, ...cesto(carregar),
      ...maca('maca-no-cesto', [x, alturaCesto + .22, z - distanciaCesto], { movimentos: carregar.movimentos }),
    ],
    personagens: [moradora([x, y, z], {
      movimentos: movimento(12, fimEntrada, x, fimCaminho, 'carry'),
      viraPara: [{ em: 14.30, alvo: 'soldado-0' }],
      acoes: [acao('surprised', 14.29, 15, { camada: 1, mascara: ['head', 'face'], suavizacao: .20 })],
    }), ...tropasRua.personagens],
    fluxos: [poeira({ ancora: 'soldado-0', desloca: [0, .12, -.18] }, 13.42, 15, .055)],
    camera: travelling([.52, 2.91, 7.11], 'moradora', [.65, 2.92, 2.36], 'moradora', 64),
  }));

  const sinoEm = 17.75;
  const tropasPerto = tropaTeste(15, 17.8, estrada(15), estrada(17.8));
  const cestoParado = [x + .08, alturaCesto, fimCaminho + distanciaCesto];
  cenas.push(cena(15, 17.8, {
    objetos: [
      ...baseTerreno(), ...baseCastelo({ sinoEm }), ...tropasPerto.objetos, ...cesto({ pos: cestoParado }),
      ...maca('maca-no-cesto', [x, alturaCesto + .22, cestoParado[2]]),
    ],
    personagens: [moradora([x, y, fimCaminho], { giro: 12, acoes: [acao('carry', 15, 17.8, { params: { walking: 0 } })] }), ...tropasPerto.personagens],
    fluxos: [poeira({ ancora: 'soldado-0', desloca: [0, .10, -.34] }, 15.08, 17.8, .06)],
    camera: cameraTeste,
  }));

  const tropasDentro = tropaTeste(17.8, 19.37, estrada(17.8), estrada(19.37));
  const queda = [[17.8, 0], [18.11, 0], [18.2, -5], [18.41, -41], [18.52, -35], [18.66, -38], [20, -38]];
  const pivote = [cestoParado[0], B + .026, cestoParado[2] + .80];
  const compensacao = [0, alturaCesto - pivote[1], -.80];
  const posMaNoChao = [x + .18, B + .16, 3.56];
  const giroMaca = [[18.43, 0], [19.31, 760], [19.53, 792], [20, 792]];
  cenas.push(cena(17.8, 20, {
    objetos: [
      ...baseTerreno(), ...baseCastelo({ sinoEm }), ...tropasDentro.objetos,
      ...cesto({ pos: pivote, offset: compensacao, giro: queda }),
      tubo('maca-caindo', [[.04, compensacao[1] + .21, -.78], [.05, compensacao[1] + .22, -.81]], pivote, '#cb3f30', .117, {
        anim: { eixo: 'x', giro: [[17.8, 0], [18.15, 0], [18.23, -9], [18.43, -47]] }, some: 18.42,
      }),
      ...maca('maca-rola', posMaNoChao, {
        aparece: 18.42, movimentos: [{ de: 18.43, ate: 19.03, para: [-.67, 2.66] }, { de: 19.03, ate: 19.36, para: [-.49, 2.42] }],
        anim: { eixo: 'x', giro: giroMaca },
      }),
    ],
    personagens: [moradora([x, y, fimCaminho], {
      giro: 12, acoes: [acao('carry', 17.8, 18.12, { params: { walking: 0 }, suavizacao: .05 }), acao('surprised', 18.12, 20, { expressao: 'surprised' })],
    }), ...tropasDentro.personagens],
    fluxos: [poeira([-1.25, B + .06, 3.68], 18.43, 18.65, .067)],
    camera: travelling([-3.44, 2.77, 4.13], [-1.24, 2.27, 3.96], [-2.91, 2.00, 2.48], [-.55, 1.74, 2.65], 51),
  }));

  return cenas;
}
