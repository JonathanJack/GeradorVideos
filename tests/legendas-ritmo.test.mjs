import assert from 'node:assert/strict';
import test from 'node:test';
import { montarBlocosLegendas } from '../engine/legendas.js';
import { gerarSrt, validarPalavras } from '../tools/legendas.mjs';
import { conferirFrases } from '../tools/ritmo.mjs';

const palavra = (palavra, inicio, fim) => ({ palavra, inicio, fim });
const palavras = [
  palavra('Chão', 0.20, 0.46),
  palavra('firme.', 0.49, 0.86),
  palavra('Pilar', 1.42, 1.61),
  palavra('sobe.', 1.66, 2.02),
];

test('as janelas de legenda usam os tempos da fala, sem cobrir a pausa entre frases', () => {
  const blocos = montarBlocosLegendas(validarPalavras(palavras), { palavrasPorBloco: 2 });
  assert.deepEqual(blocos.map(({ de, ate }) => [de, ate]), [[0.20, 0.86], [1.42, 2.02]]);
  assert.deepEqual(montarBlocosLegendas(palavras).map(({ de, ate }) => [de, ate]),
    [[0.20, 0.46], [0.49, 0.86], [1.42, 1.61], [1.66, 2.02]]);
});

test('SRT de trecho recorta e desloca as legendas e omite palavras fora do intervalo', () => {
  const srt = gerarSrt(palavras, { palavrasPorBloco: 2 }, 0.5, 1.5);
  assert.equal(srt, '1\n00:00:00,000 --> 00:00:00,360\nfirme.\n\n2\n00:00:00,920 --> 00:00:01,000\nPilar\n');
  assert.equal(gerarSrt(palavras, {}, 0.9, 1.1), '');
  assert.equal(gerarSrt(palavras, { palavrasPorBloco: 2 }, 0.47, 0.9), '1\n00:00:00,020 --> 00:00:00,390\nfirme.\n');
});

test('palavras inválidas ou fora de ordem dão diagnóstico sem rejeitar sobreposição', () => {
  assert.throws(() => validarPalavras({}), /lista/);
  assert.throws(() => validarPalavras([palavra('firme', 2, 1)]), /Palavra 1/);
  assert.throws(() => validarPalavras(palavras.toReversed()), /ordem/);
  const sobrepostas = [palavra('Corte', 0.1, 0.5), palavra('para', 0.48, 0.6)];
  assert.equal(montarBlocosLegendas(validarPalavras(sobrepostas))[0].ate, 0.48);
});

const frases = [{ n: 1, inicio: 0.20, fim: 0.86 }, { n: 2, inicio: 1.42, fim: 2.02 }];
function diagnostico(cenas) {
  const erros = [];
  const avisos = [];
  conferirFrases(cenas, frases, 30, 2.5, (a) => erros.push(a), (a) => avisos.push(a));
  return { erros, avisos };
}

test('cenas associadas podem cortar na pausa sem alterar os tempos autorais', () => {
  const cenas = [{ inicio: 0, fim: 1.14, frases: [1] }, { inicio: 1.14, fim: 2.5, frases: [2] }];
  assert.deepEqual(diagnostico(cenas), { erros: [], avisos: [] });
  assert.equal(cenas[0].fim, 1.14);
});

test('cenas avisam o corte dentro da frase e rejeitam referência repetida', () => {
  const { avisos, erros } = diagnostico([{ inicio: 0, fim: 0.6, frases: [1] }, { inicio: 0.6, fim: 2.5, frases: [1] }]);
  assert.match(avisos[0], /corte em 1.14s/);
  assert.match(erros[0], /sem repetir/);
});
