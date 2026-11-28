// Abrigo modular em metros, origem no centro da base e fachada em +Z.
// A montagem é determinística e pode ser avaliada fora de ordem.
import * as THREE from 'three';
import { register, bx, mesh, rbox } from '../scenery/kit.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
// Materiais compartilhados: brilho discreto diferencia vidro e metal sem textura ou custo de luz extra.
const glass = new THREE.MeshStandardMaterial({ color: '#83bdd2', roughness: .27, metalness: .08, flatShading: true });
const metal = new THREE.MeshStandardMaterial({ color: '#e6ca68', roughness: .35, metalness: .5, flatShading: true });

register('abrigo_montavel', {
  category: 'obra',
  label: 'Abrigo elevado montável',
  description: 'Abrigo esquemático: suportes, piso elevado, painéis, porta, janela e telhado chegam em sequência por etapa. 3,6 × 3 m.',
  params: {
    progress: [1, 'progresso de montagem entre 0 e 1'],
    parede: ['#d9bf8c', 'cor dos painéis'],
    telhado: ['#be674c', 'cor da cobertura'],
    corte: [false, 'omite a fachada para visualizar o interior'],
  },
  variants: { estrutura: { progress: 0.32 }, paredes: { progress: 0.72 } },
  make(root, p) {
    const pieces = [];
    function piece(name, from, to, start, end, draw) {
      const group = new THREE.Group();
      group.name = name;
      root.add(group);
      draw(group);
      pieces.push({ group, from: new THREE.Vector3(...from), to: new THREE.Vector3(...to), start, end });
    }
    piece('suportes', [0, 1.1, 0], [0, 0, 0], 0, .15, g => {
      for (const x of [-1.5, 1.5]) for (const z of [-1.15, 1.15]) bx(g, '#867058', .24, .55, .24, x, 0, z, .025);
    });
    piece('piso', [3, .55, 0], [0, .55, 0], .12, .32, g => {
      bx(g, '#a87646', 3.6, .18, 3, 0, 0, 0, .025);
      for (let x = -1.5; x <= 1.5; x += .5) bx(g, '#c7955c', .035, .02, 2.95, x, .18, 0, .005);
    });
    piece('parede_fundo', [0, 2.4, -1.45], [0, .73, -1.45], .3, .47, g => bx(g, p.parede, 3.5, 2.1, .14, 0, 0, 0, .02));
    for (const side of [-1, 1]) piece(side < 0 ? 'parede_esquerda' : 'parede_direita', [side * 3, .73, 0], [side * 1.73, .73, 0], .42, .59, g => bx(g, p.parede, .14, 2.1, 2.8, 0, 0, 0, .02));
    piece('fachada', [0, 2.4, 1.45], [0, .73, 1.45], .54, .70, g => {
      bx(g, p.parede, .8, 2.1, .14, -1.35, 0, 0, .02);
      bx(g, p.parede, 1.4, 2.1, .14, 1.05, 0, 0, .02);
      bx(g, p.parede, 1.3, .35, .14, -.3, 1.75, 0, .02);
    });
    piece('porta', [-.3, 2.7, 1.54], [-.3, .73, 1.54], .67, .79, g => {
      bx(g, '#80583b', 1.26, 1.73, .08, 0, 0, 0, .02);
      const knob = bx(g, '#e6ca68', .07, .07, .04, .48, .82, .06, .01);
      knob.name = 'macaneta'; knob.material = metal;
    });
    piece('janela', [2.8, 1.9, 1.54], [1.05, 1.65, 1.54], .72, .84, g => {
      bx(g, '#f4f0de', .85, .7, .07, 0, 0, 0, .02);
      const pane = bx(g, '#83bdd2', .68, .53, .04, 0, .08, .05, .01);
      pane.name = 'vidro'; pane.material = glass;
      bx(g, '#f4f0de', .035, .55, .04, 0, .08, .08, .005);
    });
    piece('telhado', [0, 4.4, 0], [0, 2.83, 0], .82, 1, g => {
      bx(g, p.telhado, 3.9, .18, 3.3, 0, 0, 0, .03);
      for (const x of [-1.3, -.65, 0, .65, 1.3]) bx(g, '#a45542', .045, .025, 3.15, x, .18, 0, .005);
    });
    root.userData.setProgress = (progress) => {
      const t = clamp(progress);
      for (const piece of pieces) {
        const k = ease((t - piece.start) / (piece.end - piece.start));
        const fachadaOmitida = p.corte && ['fachada', 'porta', 'janela'].includes(piece.group.name);
        piece.group.visible = !fachadaOmitida && t > piece.start;
        piece.group.position.copy(piece.from).lerp(piece.to, k);
      }
    };
    root.userData.setProgress(p.progress);
  },
});

register('rampa_montavel', {
  category: 'obra', label: 'Rampa modular montável',
  description: 'Rampa estilizada de acesso: desloca-se lateralmente até a posição final com etapa. Não calcula acessibilidade nem colisões.',
  params: {
    progress: [1, 'progresso de instalação entre 0 e 1'],
    largura: [1.3, 'largura em metros'],
    comprimento: [2, 'projeção horizontal em metros'],
    altura: [.73, 'altura da extremidade elevada em metros'],
  },
  variants: { montagem: { progress: 0 } },
  make(root, p) {
    const ramp = new THREE.Group(); ramp.name = 'rampa'; root.add(ramp);
    const angle = Math.atan2(p.altura, p.comprimento);
    const length = Math.hypot(p.altura, p.comprimento);
    const plank = mesh(rbox(p.largura, .12, length, .025), '#ae7a48', {
      parent: ramp, pos: [0, p.altura / 2 + .08, 0], rot: [angle, 0, 0],
    });
    plank.name = 'plataforma';
    // Travessas aderem à mesma inclinação da superfície e ao mesmo grupo móvel.
    for (let i = -2; i <= 2; i++) {
      const z = i * length / 6;
      const slat = mesh(rbox(p.largura - .08, .035, .05, .008), '#d1a16b', {
        parent: plank, pos: [0, .075, z],
      });
      slat.name = `travessa-${i + 3}`;
    }
    root.userData.setProgress = value => {
      const k = ease(value);
      ramp.visible = value > 0;
      ramp.position.set(2.4 * (1 - k), 0, 0);
    };
    root.userData.setProgress(clamp(p.progress));
  },
});
