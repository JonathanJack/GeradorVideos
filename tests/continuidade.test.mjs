import test from 'node:test';
import assert from 'node:assert/strict';
import { conferirContinuidade, etapaValida } from '../tools/continuidade.mjs';
import { SCENERY } from '../assets/index.js';

const model = () => ({
  continuidade: [{ id: 'abrigo', deCena: 1, ateCena: 3 }],
  cenas: [
    { inicio: 0, fim: 4, objetos: [{ id: 'abrigo', asset: 'abrigo_montavel', pos: [0, 0], params: { corte: true }, etapa: [[0, 0], [4, .5]] }] },
    { inicio: 4, fim: 8, objetos: [{ id: 'abrigo', asset: 'abrigo_montavel', pos: [0, 0, 0], params: { corte: true }, etapa: [[4, .5], [8, 1]] }] },
    { inicio: 8, fim: 12, objetos: [{ id: 'abrigo', asset: 'abrigo_montavel', params: { progress: 1, corte: true } }] },
  ],
});
function run(sb) { const errors = [], warnings = []; conferirContinuidade(sb, SCENERY, e => errors.push(e), w => warnings.push(w)); return { errors, warnings }; }

test('contrato aceita progressão contínua e projetos sem contrato', () => {
  assert.deepEqual(run(model()), { errors: [], warnings: [] });
  assert.deepEqual(run({ cenas: [] }), { errors: [], warnings: [] });
});
test('detecta desaparecimento, deslocamento e regressão de etapa', () => {
  const missing = model(); missing.cenas[1].objetos = [];
  assert.match(run(missing).errors.join(), /ausente/);
  const moved = model(); moved.cenas[1].objetos[0].pos = [2, 0];
  assert.match(run(moved).errors.join(), /posição/);
  const reset = model(); reset.cenas[2].objetos[0].params.progress = 0;
  assert.match(run(reset).errors.join(), /progresso/);
});
test('não certifica movimento ou visibilidade que não consegue avaliar', () => {
  const s = model(); s.cenas[1].objetos[0].anim = { pos: [[4, [1, 0, 0]]] };
  assert.match(run(s).warnings.join(), /revistas visualmente/);
  const invalid = model(); invalid.cenas[1].objetos[0].etapa = [[4, .5], [4, 1]];
  assert.match(run(invalid).errors.join(), /tempos crescentes/);
});

test('etapas rejeitam listas vazias, tempo duplicado e progresso fora do intervalo', () => {
  for (const keys of [[], [[0, 0], [0, 1]], [[1, 1], [0, 0]], [[0, -0.1]], [[0, 1.1]], [[0, NaN]]]) assert.equal(etapaValida(keys), false);
  assert.equal(etapaValida([[0, 0], [4, .5], [8, 1]]), true);
});
