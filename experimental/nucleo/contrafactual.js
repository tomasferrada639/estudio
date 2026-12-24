// Universo contrafactual. Reúne el motor lógico (cuando el resultado tiene traducción) y la estructura de su demostración
import { decide, necesidad, minimos, recupera, consecuencias, cierre, neg, atomo, cumple } from './motor.js'; import { quita, autopsia } from './razon.js'; import PRE from '../saber/preajustes.js'; import { ALIAS } from './gemelo.js';
export { PRE };
export function analiza(U, sup, meta, { extra = [], base = null } = {}) {
  const d = decide(U, sup, meta, extra), r = { U, sup, meta, ...d }; r.necesidad = d.estado === 'demostrado' ? necesidad(U, sup, meta, extra) : []; r.minimos = d.estado === 'demostrado' ? minimos(U, sup, meta) : []; r.recupera = d.estado === 'demostrado' || d.estado === 'incompatible' ? [] : recupera(U, sup, meta, [], extra); r.opuesto = d.estado === 'demostrado' ? null : decide(U, sup, neg(meta), extra); r.cons = consecuencias(U, sup, extra);
  if (base) { const a = consecuencias(U, base, extra).res; r.cambios = Object.keys(U.atomos).filter(k => a[k] !== r.cons.res[k] && U.atomos[k].fin).map(k => ({ k, antes: a[k], ahora: r.cons.res[k] })); } return r;
}
// Resultados del curso que dejan de poder aplicarse al cambiar hipótesis, y los que se apoyan en ellos
export function afectados(U, base, sup, G) { const A = cierre(U, base).R, B = cierre(U, sup).R, dir = new Map(); for (const r of U.reglas) { if (!r.ref || !r.da) continue; const antes = r.de.every(l => A.has(l)), ahora = r.de.every(l => B.has(l)); if (antes && !ahora) dir.set(r.ref, r.de.filter(l => !B.has(l))); } const der = new Set(); for (const k of dir.keys()) for (const y of G.descendientes(k).d.keys()) if (!dir.has(y) && ['teo', 'prop', 'cor', 'lema', 'metodo'].includes(G.nodos.get(y)?.tipo)) der.add(y); return { directos: [...dir].map(([id, falta]) => ({ id, falta })), derivados: [...der] }; }
// Análisis con la estructura de la demostración, para cualquier resultado anotado
export function porDemostracion(D, fuera) { const q = quita(D, fuera), a = autopsia(D); return { ...q, ...{ notas: fuera.map(h => ({ h, t: D.H.find(x => x.id === h)?.t, rompe: D.X[h], sigue: D.V[h] })) }, estado: q.conclusion === 'vale' ? 'demostrado' : fuera.some(h => D.X[h]) ? 'refutado' : fuera.every(h => D.V[h]) ? 'demostrado' : 'abierto', a }; }
export const conceptoDe = h => ALIAS[h.c] || null;
export const frase = (U, l) => l[0] === '-' ? U.atomos[atomo(l)].no : U.atomos[l].t;
