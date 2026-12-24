// Motor lógico. Decide si unas hipótesis implican una conclusión dentro de un universo de propiedades.
// Un universo tiene propiedades (átomos), reglas demostradas y modelos concretos cuyas propiedades se conocen.
// Una respuesta es «demostrada» si hay una cadena de reglas, «refutada» si hay un modelo que cumple las hipótesis
// y no la conclusión, y «abierta» en otro caso. Nunca se adivina.

export const neg = l => l[0] === '-' ? l.slice(1) : '-' + l;
export const atomo = l => l[0] === '-' ? l.slice(1) : l;

// Convierte cada regla «p1,…,pk ⇒ c» en una cláusula y guarda su forma original para poder explicarla
function clausulas(U) {
  if (U._cl) return U._cl;
  U._cl = U.reglas.map((r, i) => ({ i, r, lits: [...r.de.map(neg), ...(r.da ? [r.da] : [])] }));
  return U._cl;
}

// Encadenamiento hacia adelante con costo mínimo. Devuelve Map lit → {costo, regla, de}
export function cierre(U, sup) {
  const cl = clausulas(U), R = new Map();
  for (const l of sup) R.set(l, { costo: 0, regla: null, de: [] });
  let choque = null, cambia = true;
  const conflicto = () => { for (const l of R.keys()) if (R.has(neg(l))) return l; return null; };
  while (cambia) {
    cambia = false;
    for (const c of cl) {
      for (const meta of c.lits) {
        // el literal meta se deduce si todos los demás son falsos
        let costo = 1, de = [], ok = true;
        for (const l of c.lits) { if (l === meta) continue; const n = R.get(neg(l)); if (!n) { ok = false; break; } costo += n.costo; de.push(neg(l)); }
        if (!ok) continue;
        const previo = R.get(meta);
        if (!previo || costo < previo.costo) { if (previo && previo.costo === 0) continue; R.set(meta, { costo, regla: c.i, de, contra: meta !== c.r.da }); cambia = true; }
      }
    }
  }
  // conflicto dentro de una cláusula sin conclusión, o entre un literal y su negación
  for (const c of cl) if (c.lits.every(l => R.has(neg(l)))) { choque = { regla: c.i, de: c.lits.map(neg) }; break; }
  const k = conflicto(); if (k && !choque) choque = { regla: null, de: [k, neg(k)] };
  return { R, choque };
}

// Reconstruye los pasos en orden, sin repetir
export function pasos(R, metas) {
  const orden = [], vistos = new Set();
  const ir = l => { if (vistos.has(l)) return; vistos.add(l); const n = R.get(l); if (!n) return; n.de.forEach(ir); orden.push({ lit: l, regla: n.regla, de: n.de, contra: n.contra }); };
  metas.forEach(ir); return orden;
}

// ¿sup ⊨ meta? Primero directo, después por contradicción y por casos (con profundidad acotada)
export function deduce(U, sup, meta, prof = 2) {
  const S = [...new Set(sup)], a = cierre(U, S);
  if (a.choque) return { ok: true, tipo: 'incompatible', pasos: pasos(a.R, a.choque.de), choque: a.choque };
  if (a.R.has(meta)) return { ok: true, tipo: 'directa', pasos: pasos(a.R, [meta]) };
  const b = cierre(U, [...S, neg(meta)]);
  if (b.choque) return { ok: true, tipo: 'contradiccion', supuesto: neg(meta), pasos: pasos(b.R, b.choque.de), choque: b.choque };
  if (prof > 0) {
    for (const q of Object.keys(U.atomos)) {
      if (b.R.has(q) || b.R.has('-' + q)) continue;
      const si = cierre(U, [...S, neg(meta), q]); if (!si.choque) continue;
      const no = cierre(U, [...S, neg(meta), '-' + q]); if (!no.choque) continue;
      return { ok: true, tipo: 'casos', supuesto: neg(meta), caso: q, ramas: [{ lit: q, pasos: pasos(si.R, si.choque.de), choque: si.choque }, { lit: '-' + q, pasos: pasos(no.R, no.choque.de), choque: no.choque }], pasos: [] };
    }
  }
  return { ok: false };
}

export const cumple = (m, l) => { const v = m.v[atomo(l)]; return v === undefined ? undefined : (l[0] === '-' ? !v : !!v); };
export const modelosDe = (U, sup) => U.modelos.filter(m => sup.every(l => cumple(m, l) === true));

// Respuesta completa a la pregunta «¿sup implica meta?»
export function decide(U, sup, meta, extra = []) {
  const d = deduce(U, sup, meta);
  if (d.ok) return { estado: d.tipo === 'incompatible' ? 'incompatible' : 'demostrado', prueba: d };
  const M = [...U.modelos, ...extra].filter(m => sup.every(l => cumple(m, l) === true) && cumple(m, meta) === false);
  if (M.length) return { estado: 'refutado', modelos: M };
  return { estado: 'abierto', compatibles: [...U.modelos, ...extra].filter(m => sup.every(l => cumple(m, l) === true)) };
}

// Análisis de cada hipótesis. Qué ocurre si se quita sólo esa
export function necesidad(U, sup, meta, extra) { return sup.map(h => ({ h, ...decide(U, sup.filter(x => x !== h), meta, extra) })); }

// Subconjuntos mínimos de las hipótesis que bastan
export function minimos(U, sup, meta) {
  const res = [], n = sup.length; if (n > 12) return res;
  const orden = [...Array(1 << n).keys()].sort((a, b) => bits(a) - bits(b));
  for (const k of orden) {
    if (res.some(r => (r & k) === r)) continue;
    const S = sup.filter((_, i) => k >> i & 1); if (deduce(U, S, meta, 0).ok) res.push(k);
  }
  return res.map(k => sup.filter((_, i) => k >> i & 1));
}
const bits = k => { let c = 0; while (k) { c += k & 1; k >>= 1; } return c; };

// Condiciones que recuperan la conclusión. Una o dos propiedades que, agregadas, permiten demostrarla y son compatibles
export function recupera(U, sup, meta, prohibidos = [], extra = []) {
  const usados = new Set([...sup.map(atomo), atomo(meta), ...prohibidos]), C = Object.keys(U.atomos).filter(a => !usados.has(a) && !U.atomos[a].fin), res = [];
  const sirve = S => { const T = [...sup, ...S]; const c = cierre(U, T); if (c.choque || !(c.R.has(meta) || deduce(U, T, meta, 0).ok)) return null; const m = [...U.modelos, ...extra].find(m => T.every(l => cumple(m, l) === true)); return { agrega: S, solas: cierre(U, S).R.has(meta), ejemplo: m || null }; };
  for (const a of C) { const r = sirve([a]); if (r) res.push(r); }
  const unicos = new Set(res.map(r => r.agrega[0]));
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
    if (unicos.has(C[i]) || unicos.has(C[j])) continue;
    if (cierre(U, [C[i]]).R.has(C[j]) || cierre(U, [C[j]]).R.has(C[i])) continue;
    const r = sirve([C[i], C[j]]); if (r) res.push(r);
  }
  return res.sort((a, b) => a.agrega.length - b.agrega.length || (a.solas - b.solas) || (!!b.ejemplo - !!a.ejemplo));
}

// Todo lo que se puede concluir de unas hipótesis, y lo que se sabe falso en general
export function consecuencias(U, sup, extra = []) {
  const { R, choque } = cierre(U, sup), res = {};
  for (const a of Object.keys(U.atomos)) {
    if (R.has(a)) res[a] = sup.includes(a) ? 'dado' : 'demostrado';
    else if (R.has('-' + a)) res[a] = sup.includes('-' + a) ? 'negado' : 'imposible';
    else res[a] = decide(U, sup, a, extra).estado;
  }
  return { res, choque };
}

// Revisión de coherencia. Todo modelo debe respetar todas las reglas
export function incoherencias(U, modelos = U.modelos) {
  const mal = [];
  for (const m of modelos) for (const c of clausulas(U)) if (c.lits.every(l => cumple(m, l) === false)) mal.push({ modelo: m.id || m.t, regla: c.i, r: c.r });
  return mal;
}

// Busca implicaciones con exactamente k reglas distintas en su demostración más corta. Sirve para crear desafíos
export function cadena(U, sup, meta) {
  const d = deduce(U, sup, meta, 0); if (!d.ok || d.tipo !== 'directa') return null;
  const S = new Set(d.pasos.filter(p => p.regla !== null).map(p => p.regla)); return { largo: S.size, prueba: d };
}
