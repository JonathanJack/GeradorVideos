import { montarBlocosLegendas } from '../engine/legendas.js';

export function validarPalavras(palavras) {
  if (!Array.isArray(palavras)) throw new Error('O arquivo de palavras deve conter uma lista.');
  let inicioAnterior = -1;
  palavras.forEach((p, i) => {
    if (!p || typeof p.palavra !== 'string' || !p.palavra.trim()
      || !Number.isFinite(p.inicio) || !Number.isFinite(p.fim)
      || p.inicio < 0 || p.fim <= p.inicio || p.inicio < inicioAnterior) {
      throw new Error(`Palavra ${i + 1}: confira o texto e os tempos em ordem crescente.`);
    }
    inicioAnterior = p.inicio;
  });
  return palavras;
}

function codigoTempo(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor(ms / 60000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
    + ',' + String(ms % 1000).padStart(3, '0');
}

export function gerarSrt(palavras, cfg, de, ate) {
  const linhas = [];
  for (const bloco of montarBlocosLegendas(palavras, cfg)) {
    const visiveis = bloco.palavras.filter((w) => w.fim > de && w.inicio < ate);
    if (!visiveis.length) continue;
    const inicio = Math.round((Math.max(visiveis[0].inicio, de) - de) * 1000);
    const fim = Math.round((Math.min(bloco.ate, ate, Math.max(...visiveis.map((w) => w.fim))) - de) * 1000);
    if (fim <= inicio) continue;
    const texto = visiveis.map((w) => w.palavra.trim().replace(/\s+/g, ' ')).join(' ');
    linhas.push(`${linhas.length + 1}\n${codigoTempo(inicio)} --> ${codigoTempo(fim)}\n${cfg.maiusculas ? texto.toUpperCase() : texto}\n`);
  }
  return linhas.length ? linhas.join('\n') : '';
}
