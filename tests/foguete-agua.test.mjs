import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeScenery, setProgress } from '../assets/index.js';

test('foguete mantém corpo, ponta e aletas no mesmo conjunto ao girar e mover', () => {
  for (const variant of ['defeituoso', 'desequilibrado', 'corrigido', 'pronto']) {
    const rocket = makeScenery('foguete_agua', { variant });
    const group = rocket.getObjectByName('corpo-e-componentes');
    const parts = ['corpo', 'ponta', 'aleta-1', 'aleta-2', 'aleta-3', 'aleta-4'].map((name) => rocket.getObjectByName(name));
    assert.ok(parts.every((part) => part && part.parent === group));
    rocket.updateMatrixWorld(true);
    const before = parts.map((part) => group.worldToLocal(part.getWorldPosition(new THREE.Vector3()).clone()));
    rocket.position.set(3, 7, -2); rocket.rotation.set(.3, .4, .7); rocket.scale.setScalar(1.3);
    rocket.updateMatrixWorld(true);
    parts.forEach((part, i) => assert.ok(group.worldToLocal(part.getWorldPosition(new THREE.Vector3()).clone()).distanceTo(before[i]) < 1e-8));
  }
});

test('montagem aproxima a ponta e as aletas sem deslocar o corpo', () => {
  const rocket = makeScenery('foguete_agua', { montagem: true, progress: 0 });
  const body = rocket.getObjectByName('corpo');
  const nose = rocket.getObjectByName('ponta');
  const fin = rocket.getObjectByName('aleta-1');
  const oldBody = body.position.clone();
  const oldNose = nose.position.clone();
  assert.ok(fin.position.x > 0);
  setProgress(rocket, 1);
  assert.ok(nose.position.y < oldNose.y);
  assert.equal(fin.position.x, 0);
  assert.ok(body.position.equals(oldBody));
  assert.ok(Math.abs(nose.position.y - .48 / 2 - (body.position.y + 1.2 / 2)) < 1e-8);
});
