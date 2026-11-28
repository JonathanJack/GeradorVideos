import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makePreset } from '../assets/characters/presets.js';
import { sampleClip, playClip, moveSpeed } from '../assets/animations/animator.js';

test('sobrevivente carrega mochila no torso e infectados preservam esqueleto', () => {
  const s = makePreset('sobrevivente_mochila');
  const pack = s.root.getObjectByName('mochila');
  assert.ok(pack); assert.equal(pack.parent, s.joints.chest);
  for (const n of ['zumbi_civil','zumbi_trabalhador','zumbi_casaco']) assert.ok(makePreset(n).joints.chest);
});
test('passos e ataque mudam pose e movimentos têm velocidade', () => {
  const ch = makePreset('zumbi_civil');
  for (const n of ['cambalear','perseguir']) {
    assert.ok(moveSpeed(ch,n) > 0);
    assert.notDeepEqual(sampleClip(n,0).legL, sampleClip(n,.25).legL);
  }
  assert.notDeepEqual(sampleClip('ataque_zumbi',0).armL, sampleClip('ataque_zumbi',.35).armL);
  playClip(ch,'cair',1.1); ch.root.updateMatrixWorld(true);
  assert.ok(new THREE.Box3().setFromObject(ch.root).getSize(new THREE.Vector3()).y < 1.2);
});
