// Contrato opcional para objetos estáticos entre cortes; não verifica colisão nem câmera.
const num = x => typeof x === 'number' && Number.isFinite(x);
const pos = p => !p ? [0, 0, 0] : p.length === 2 ? [p[0], 0, p[1]] : p;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ordered = o => Object.fromEntries(Object.entries(o || {}).sort(([a], [b]) => a.localeCompare(b)));
export function etapaValida(keys) {
  return Array.isArray(keys) && keys.length > 0 && keys.every((k, i) => Array.isArray(k) && k.length === 2 && k.every(num) && k[1] >= 0 && k[1] <= 1 && (!i || k[0] > keys[i - 1][0]));
}

function progressAt(object, time, defs) {
  const keys = object.etapa;
  if (keys !== undefined) {
    if (!etapaValida(keys)) return null;
    if (time <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (time <= keys[i][0]) {
      const [a, x] = keys[i - 1], [b, y] = keys[i];
      return x + (y - x) * (time - a) / (b - a);
    }
    return keys.at(-1)[1];
  }
  const def = defs[object.asset];
  return object.params?.progress ?? def?.variants?.[object.variante]?.progress ?? def?.params?.progress?.[0] ?? null;
}

export function conferirContinuidade(sb, defs, error, warn) {
  if (sb.continuidade === undefined) return;
  if (!Array.isArray(sb.continuidade)) { error('"continuidade" deve ser uma lista de contratos.'); return; }
  const scenes = Array.isArray(sb.cenas) ? sb.cenas : [];
  for (const entry of sb.continuidade) {
    const { id, deCena, ateCena } = entry || {};
    if (typeof id !== 'string' || !id.trim() || !Number.isInteger(deCena) || !Number.isInteger(ateCena) || deCena < 1 || ateCena > scenes.length || ateCena <= deCena) {
      error('Contrato de continuidade exige id e intervalo de cenas válido (deCena < ateCena, começando em 1).'); continue;
    }
    let previous = null;
    for (let i = deCena - 1; i < ateCena; i++) {
      const scene = scenes[i];
      const matches = (scene?.objetos || []).filter(o => o?.id === id);
      if (matches.length !== 1) { error(`Continuidade de "${id}": objeto ausente ou duplicado na cena ${i + 1}.`); previous = null; continue; }
      const object = matches[0];
      if (object.movimentos?.length || object.anim || object.aparece !== undefined || object.some !== undefined) warn(`Continuidade de "${id}": cena ${i + 1} tem movimento ou visibilidade animada; posição e presença devem ser revistas visualmente.`);
      if (previous) {
        const prev = previous.object;
        if (prev.asset !== object.asset || prev.variante !== object.variante) error(`Continuidade de "${id}": asset ou variante mudou no corte para a cena ${i + 1}.`);
        const pa = { ...prev.params }, pb = { ...object.params }; delete pa.progress; delete pb.progress;
        if (!same(ordered(pa), ordered(pb))) error(`Continuidade de "${id}": parâmetros mudaram no corte para a cena ${i + 1}.`);
        if (!prev.anim && !object.anim && !prev.movimentos?.length && !object.movimentos?.length && (!same(pos(prev.pos), pos(object.pos)) || (prev.giro ?? 0) !== (object.giro ?? 0) || (prev.escala ?? 1) !== (object.escala ?? 1))) error(`Continuidade de "${id}": posição, giro ou escala mudou no corte para a cena ${i + 1}.`);
        const a = progressAt(prev, previous.scene.fim, defs), b = progressAt(object, scene.inicio, defs);
        if ((prev.etapa && a === null) || (object.etapa && b === null)) error(`Continuidade de "${id}": etapas devem ter tempos crescentes e valores entre 0 e 1.`);
        else if (a !== null && b !== null && Math.abs(a - b) > 1e-6) error(`Continuidade de "${id}": progresso muda de ${a.toFixed(3)} para ${b.toFixed(3)} no corte para a cena ${i + 1}.`);
      }
      previous = { object, scene };
    }
  }
}
