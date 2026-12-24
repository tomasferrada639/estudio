// Universo «término del simplex». El algoritmo se ejecuta con aritmética racional desde la base inicial de holguras
import { q, simplexEstandar, subconj, resuelve } from '../../nucleo/exacto.js';
const R = String.raw, reglas = { dantzig: 'Dantzig', bland: 'Bland', lex: 'lexicográfica' };
export function propiedadesSimplex({ A, b, c, regla }) { // A ya incluye las holguras en las primeras m columnas
  const a = A.map(f => f.map(q)), B = b.map(q), C = c.map(q), m = A.length, r = simplexEstandar(a, B, C, { regla, base0: [...Array(m).keys()], tope: 60 }); let ndg = true;
  for (const I of subconj(C.length, m)) { const x = resuelve(a.map(f => I.map(j => f[j])), B); if (x && x.every(t => t.s >= 0) && x.some(t => !t.s)) { ndg = false; break; } }
  return { v: { ndg, bla: regla === 'bland', lex: regla === 'lex', dec: r.hist.every(h => h.paso.s > 0), ter: r.estado !== 'cicla' && r.estado !== 'tope' }, r };
}
const lin = c => { let s = ''; c.forEach((k, j) => { const v = q(k); if (!v.s) return; const a = v.s < 0 ? v.neg() : v; s += (v.s < 0 ? '-' : s ? '+' : '') + (a.eq(q(1)) ? '' : a.tex()) + `x_{${j + 1}}`; }); return s || '0'; };
const mod = (id, A, b, c, regla, nota) => { const P = { A, b, c, regla }, p = propiedadesSimplex(P); return { id, t: `$\\min\\ ${lin(c)}$ sujeto a ` + A.map((f, i) => `$${lin(f)}=${b[i]}$`).join(', ') + R`, $x\ge0$, con la regla de ` + (regla === 'lex' ? 'salida lexicográfica' : reglas[regla]), nota, P, v: p.v, exacto: true, extra: `El simplex termina en estado «${p.r.estado}» tras ${p.r.hist.length} pivotes.` }; };
const Beale = [[[1, 0, 0, '1/4', -8, -1, 9], [0, 1, 0, '1/2', -12, '-1/2', 3], [0, 0, 1, 0, 0, 1, 0]], [0, 0, 1], [0, 0, 0, '-3/4', 20, '-1/2', 6]];
const U = {
  id: 'simplex', titulo: 'Término del método simplex', corto: 'Simplex',
  escena: R`El simplex se aplica a un problema estándar $\min c^\top x$, $Ax=b$, $x\ge0$ con $A$ de rango completo por filas, desde una solución básica factible.`,
  grupos: [['Problema', ['ndg']], ['Regla de pivote', ['bla', 'lex']], ['Conclusiones', ['dec', 'ter']]],
  atomos: { ndg: { t: 'Toda solución básica factible es no degenerada', c: 'no degeneración', no: 'Hay una solución básica factible degenerada' }, bla: { t: 'Se usa la regla de Bland', c: 'regla de Bland', no: 'No se usa la regla de Bland' }, lex: { t: 'Se usa la regla lexicográfica', c: 'regla lexicográfica', no: 'No se usa la regla lexicográfica' }, dec: { t: 'El costo baja estrictamente en cada pivote', c: 'descenso', fin: 1, no: 'Algún pivote no baja el costo' }, ter: { t: 'El método termina en una cantidad finita de pivotes', c: 'término', fin: 1, no: 'El método cicla' } },
  reglas: [{ de: ['ndg'], da: 'dec', por: 'El paso $\\theta^*$ es positivo y el costo reducido de la variable que entra es negativo.', ref: 'cambio' }, { de: ['dec'], da: 'ter', por: 'Ninguna base se repite y hay una cantidad finita de bases.', ref: 'termina' }, { de: ['bla'], da: 'ter', por: 'Teorema de Bland.', ref: 'bland' }, { de: ['lex'], da: 'ter', por: 'La fila de costos crece en orden lexicográfico y ninguna base se repite.', ref: 'lexico' }, { de: ['bla', 'lex'], da: null, por: 'Son dos reglas de pivote distintas.' }],
  modelos: [
    mod('p1', [[1, 0, 1, 1], [0, 1, 1, -1]], [2, 1], [0, 0, -1, -1], 'dantzig', 'Sin degeneración.'), mod('p2', ...Beale, 'dantzig', 'Ejemplo de Beale. Tras seis pivotes degenerados reaparece la primera base.'), mod('p3', ...Beale, 'bland', 'El mismo problema con la regla de Bland termina.'), mod('p4', ...Beale, 'lex', 'El mismo problema con la regla lexicográfica termina.'),
    mod('p5', [[1, 0, 1, 1], [0, 1, 1, -1]], [2, 1], [0, 0, -1, -1], 'bland', 'Sin degeneración y con la regla de Bland.'), mod('p6', [[1, 0, 1, 1], [0, 1, 1, -1]], [2, 1], [0, 0, -1, -1], 'lex', 'Sin degeneración y con la regla lexicográfica.'), mod('p7', [[1, 0, 1, 1], [0, 1, 1, -1]], [1, 0], [0, 0, -1, 0], 'dantzig', 'Hay degeneración y el método termina igual.')
  ],
  alAzar(rnd) { const e = (a, b) => a + Math.floor(rnd() * (b - a + 1)), m = 2, n = e(1, 3); return { A: Array.from({ length: m }, (_, i) => [...Array.from({ length: m }, (_, k) => +(i === k)), ...Array.from({ length: n }, () => e(-2, 3))]), b: Array.from({ length: m }, () => rnd() < .35 ? 0 : e(1, 4)), c: [...Array(m).fill(0), ...Array.from({ length: n }, () => e(-4, 3))], regla: ['dantzig', 'bland', 'lex'][e(0, 2)] }; },
  complejidad: P => P.c.length * 3 + P.A.flat().reduce((s, x) => s + Math.abs(x), 0) * .5 + P.c.reduce((s, x) => s + Math.abs(x), 0) * .4,
  busca(cond, rnd, n = 1500) { let mejor = null, c0 = Infinity; for (let i = 0; i < n; i++) { const P = U.alAzar(rnd), c = U.complejidad(P); if (c >= c0) continue; const { v } = propiedadesSimplex(P); if (cond.every(l => l[0] === '-' ? !v[l.slice(1)] : v[l])) { c0 = c; mejor = P; } } return { modelo: mejor && { ...mod('azar-' + Math.round(c0 * 100), mejor.A, mejor.b, mejor.c, mejor.regla, 'Encontrado por búsqueda automática y ejecutado con aritmética racional.'), azar: true }, vistos: n }; },
  puedeBuscar: [], ejemplos: 'problemas en forma estándar'
};
export default U;
