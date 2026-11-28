import * as THREE from 'three';
import { register } from './kit.js';

// Modelo fictício: todas as peças pertencem ao mesmo grupo e compartilham o pivô da base.
register('foguete_agua', {
  category: 'objetos',
  label: 'Foguete de água fictício',
  description: 'Foguete estilizado com corpo, ponta e aletas unidos; etapa anima a montagem da ponta e das aletas.',
  params: {
    corpo: ['#e7f3ff', 'cor do corpo'],
    detalhe: ['#f15b42', 'cor da ponta e das aletas'],
    montagem: [false, 'anima os componentes com etapa quando verdadeiro'],
    progress: [1, 'progresso da montagem entre 0 e 1'],
    desalinhamento: [0, 'inclinação visual do corpo defeituoso em graus'],
    pontaLarga: [false, 'ponta rombuda para comparação visual'],
    pesoVisivel: [false, 'mostra marcador ilustrativo de peso'],
  },
  variants: {
    defeituoso: { desalinhamento: 12, pontaLarga: true },
    desequilibrado: { pesoVisivel: true },
    corrigido: {},
    pronto: { corpo: '#d8f2ff', detalhe: '#ef5239' },
  },
  make(g, p) {
    const rocket = new THREE.Group();
    rocket.name = 'conjunto-foguete';
    g.add(rocket);
    const hull = new THREE.Group();
    hull.name = 'corpo-e-componentes';
    hull.rotation.z = (p.desalinhamento || 0) * Math.PI / 180;
    rocket.add(hull);
    const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, flatShading: true });
    const bodyMat = mat(p.corpo), accent = mat(p.detalhe);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, 1.2, 12), bodyMat);
    body.name = 'corpo'; body.position.y = .72; hull.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.235, .235, .12, 12), mat('#2d8fb6'));
    band.position.y = .47; hull.add(band);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(p.pontaLarga ? .20 : 0, .23, .48, 12), accent);
    nose.name = 'ponta'; hull.add(nose);
    const fins = [];
    for (let i = 0; i < 4; i++) {
      const pivot = new THREE.Group(); pivot.name = `aleta-${i + 1}`;
      pivot.rotation.y = i * Math.PI / 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(.30, .40, .08), accent);
      fin.position.set(.32, .30, 0); pivot.add(fin); hull.add(pivot); fins.push(pivot);
    }
    if (p.pesoVisivel) {
      const weight = new THREE.Mesh(new THREE.SphereGeometry(.115, 8, 6), mat('#ffcf42'));
      weight.name = 'indicador-peso'; weight.position.set(.19, .94, .18); hull.add(weight);
    }
    g.userData.setProgress = (value) => {
      const q = p.montagem ? value : 1;
      nose.position.set(.35 * (1 - q), 1.56 + .25 * (1 - q), 0);
      fins.forEach((fin) => { fin.position.x = .25 * (1 - q); });
    };
    g.userData.setProgress(p.progress);
  },
});
