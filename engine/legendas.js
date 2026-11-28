// Legendas estilo "Shorts": poucas palavras por vez, em caixa alta, com a palavra falada em destaque.
// Entrada: palavras = [{ palavra, inicio, fim }] (segundos) — gerado por `node tools/voz.mjs gerar`.

export function montarBlocosLegendas(palavras, cfg = {}) {
  const porBloco = cfg.palavrasPorBloco ?? 1; // padrão: uma palavra por vez, como nos Shorts de referência
  const fimDeFrase = /[.!?…]+["”')\]]*$/;

  const blocos = [];
  let atual = [];
  for (const w of palavras) {
    if (atual.length && w.inicio - atual.at(-1).fim >= 0.45) {
      blocos.push(atual);
      atual = [];
    }
    atual.push(w);
    const quebra = fimDeFrase.test(w.palavra) || (/[,;:]$/.test(w.palavra) && atual.length >= 2) || atual.length >= porBloco;
    if (quebra) { blocos.push(atual); atual = []; }
  }
  if (atual.length) blocos.push(atual);

  return blocos.map((b, i) => {
    const fimFala = Math.max(...b.map((w) => w.fim));
    const proximo = blocos[i + 1]?.[0].inicio ?? Infinity;
    return { de: b[0].inicio, ate: Math.min(fimFala, proximo), palavras: b };
  });
}

function blocoEm(blocos, t) {
  let de = 0;
  let ate = blocos.length;
  while (de < ate) {
    const meio = (de + ate) >>> 1;
    if (blocos[meio].de <= t) de = meio + 1;
    else ate = meio;
  }
  const i = de - 1;
  return i >= 0 && t < blocos[i].ate ? i : -1;
}

export function criarLegendas(container, palavras, cfg = {}) {
  const blocos = montarBlocosLegendas(palavras, cfg);
  const maiusculas = cfg.maiusculas ?? false;

  container.className = 'legenda';
  if (cfg.corDestaque) container.style.setProperty('--destaque', cfg.corDestaque);
  if (cfg.tamanho) container.style.setProperty('--tam-legenda', String(cfg.tamanho));
  if (cfg.posicaoY !== undefined) container.style.setProperty('--pos-legenda', String(cfg.posicaoY));

  let blocoAtual = -2;
  let spans = [];

  function mostrar(i) {
    container.textContent = '';
    spans = blocos[i].palavras.map((w) => {
      const s = document.createElement('span');
      s.textContent = maiusculas ? w.palavra.toUpperCase() : w.palavra;
      container.appendChild(s);
      container.appendChild(document.createTextNode(' '));
      return s;
    });
  }

  return {
    atualizar(t) {
      const i = blocoEm(blocos, t);
      if (i !== blocoAtual) {
        blocoAtual = i;
        if (i < 0) { container.textContent = ''; container.style.visibility = 'hidden'; spans = []; }
        else { container.style.visibility = 'visible'; mostrar(i); }
      }
      if (i >= 0) {
        const ativa = blocos[i].palavras.findLastIndex((w) => w.inicio <= t && t < w.fim);
        spans.forEach((s, k) => s.classList.toggle('ativa', k === ativa));
      }
    },
  };
}
