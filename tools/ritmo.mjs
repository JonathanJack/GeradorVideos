// Associa planos aos tempos produzidos junto da locução. Mantém os tempos autorais
// do storyboard e indica onde existe uma pausa para mover um corte, se necessário.
export function conferirFrases(cenas, frases, fps, duracao, erro, aviso) {
  if (!Array.isArray(frases) || !frases.length) {
    erro('O arquivo de frases deve conter uma lista de frases com tempos.');
    return;
  }

  const porNumero = new Map();
  let inicioAnterior = -1;
  for (const [i, frase] of frases.entries()) {
    const n = frase?.n ?? i + 1;
    if (!Number.isInteger(n) || n <= 0 || porNumero.has(n)
      || !Number.isFinite(frase?.inicio) || !Number.isFinite(frase?.fim)
      || frase.inicio < 0 || frase.inicio < inicioAnterior || frase.fim <= frase.inicio) {
      erro(`Frase ${i + 1}: confira o número e os tempos em ordem crescente.`);
      return;
    }
    porNumero.set(n, i);
    inicioAnterior = frase.inicio;
  }

  const tolerancia = 2 / (fps > 0 ? fps : 30);
  const meioDaPausa = (anterior, seguinte) => anterior && seguinte
    ? anterior.fim < seguinte.inicio ? (anterior.fim + seguinte.inicio) / 2 : seguinte.inicio
    : seguinte ? 0 : duracao;
  let ultima = -1;
  for (const [i, cena] of cenas.entries()) {
    if (cena.frases === undefined) continue;
    const rotulo = `Cena ${i + 1}`;
    const indices = Array.isArray(cena.frases) ? cena.frases.map((n) => porNumero.get(n)) : [];
    if (!indices.length || indices.some((p, j) => p === undefined || (j ? p !== indices[j - 1] + 1 : p <= ultima))) {
      erro(`${rotulo}: "frases" deve listar números de frases existentes, consecutivas na cena e sem repetir frases anteriores.`);
      continue;
    }
    const inicio = indices[0];
    const fim = indices.at(-1);
    ultima = fim;
    if (cena.inicio > frases[inicio].inicio + tolerancia) {
      const ponto = meioDaPausa(frases[inicio - 1], frases[inicio]);
      aviso(`${rotulo}: começa depois que a frase ${cena.frases[0]} já está sendo falada. Experimente o corte em ${ponto.toFixed(2)}s.`);
    }
    if (cena.fim < frases[fim].fim - tolerancia) {
      const ponto = meioDaPausa(frases[fim], frases[fim + 1]);
      aviso(`${rotulo}: termina antes da frase ${cena.frases.at(-1)}. Experimente o corte em ${ponto.toFixed(2)}s.`);
    }
  }
}
