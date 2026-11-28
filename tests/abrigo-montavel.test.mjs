import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeScenery, setProgress } from '../assets/index.js';

test('montagem posiciona as peças em sequência e conserva componentes anteriores', () => {
  const obj = makeScenery('abrigo_montavel', { progress: 0 });
  const piso = obj.getObjectByName('piso');
  const porta = obj.getObjectByName('porta');
  const teto = obj.getObjectByName('telhado');
  assert.ok(!piso.visible && !porta.visible && !teto.visible);
  setProgress(obj, .2);
  assert.ok(piso.visible && piso.position.x > 0 && !porta.visible);
  setProgress(obj, .5);
  assert.equal(piso.position.x, 0);
  assert.ok(obj.getObjectByName('parede_fundo').visible && !teto.visible);
  setProgress(obj, 1);
  assert.ok(piso.visible && porta.visible && teto.visible);
  assert.ok(teto.position.distanceTo(new THREE.Vector3(0, 2.83, 0)) < 1e-9);
});

test('corte frontal deixa interior visível sem modificar a estrutura', () => {
  const obj = makeScenery('abrigo_montavel', { corte: true });
  for (const name of ['fachada', 'porta', 'janela']) assert.equal(obj.getObjectByName(name).visible, false);
  for (const name of ['piso', 'parede_fundo', 'telhado']) assert.equal(obj.getObjectByName(name).visible, true);
  setProgress(obj, 0); setProgress(obj, 1);
  assert.equal(obj.getObjectByName('fachada').visible, false);
});

test('vidro e maçaneta usam materiais reutilizados e propriedades distintas', () => {
  const a = makeScenery('abrigo_montavel'), b = makeScenery('abrigo_montavel');
  assert.equal(a.getObjectByName('vidro').material, b.getObjectByName('vidro').material);
  assert.equal(a.getObjectByName('macaneta').material, b.getObjectByName('macaneta').material);
  assert.ok(a.getObjectByName('vidro').material.roughness < .5);
  assert.ok(a.getObjectByName('macaneta').material.metalness > .4);
});

test('porta preenchida cabe na abertura da fachada ao concluir a montagem', () => {
  const obj = makeScenery('abrigo_montavel');
  obj.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(obj.getObjectByName('porta'));
  assert.ok(Math.abs(bounds.min.x - (-.93)) < .03);
  assert.ok(Math.abs(bounds.max.x - .33) < .03);
  assert.ok(bounds.max.y >= 2.45 && bounds.max.y <= 2.5);
});

test('progresso é determinístico ao buscar para trás e independente da transformação global', () => {
  const obj = makeScenery('abrigo_montavel');
  const teto = obj.getObjectByName('telhado');
  setProgress(obj, .9);
  const position = teto.position.clone();
  setProgress(obj, .2); setProgress(obj, .9);
  assert.ok(teto.position.equals(position));
  obj.position.set(4, 2, -3); obj.rotation.y = .8; obj.scale.setScalar(1.2);
  obj.updateMatrixWorld(true);
  assert.ok(obj.worldToLocal(teto.getWorldPosition(new THREE.Vector3())).distanceTo(position) < 1e-8);
  setProgress(obj, 2);
  assert.equal(teto.position.y, 2.83);
});

test('rampa instala peça inteira e conserva inclinação ao buscar no tempo', () => {
  const obj = makeScenery('rampa_montavel', { progress: 0 });
  const ramp = obj.getObjectByName('rampa');
  const plank = obj.getObjectByName('plataforma');
  assert.equal(ramp.visible, false);
  setProgress(obj, .5); const offset = ramp.position.x;
  assert.ok(ramp.visible && offset > 0 && plank.rotation.x > 0);
  setProgress(obj, 1); assert.equal(ramp.position.x, 0);
  setProgress(obj, .5); assert.equal(ramp.position.x, offset);
  assert.equal(plank.parent, ramp);
});
