// Recorre objetos al azar, guarda el más simple por cada combinación de propiedades y revisa que ninguno viole una regla.
// Uso: node herramientas/completar.mjs [funciones] [problemas lineales] [redes] [polinomios]
import fs from 'node:fs'; import { azar } from './azar.mjs'; import { incoherencias } from '../nucleo/motor.js';
import { analiza, alAzar, complejidad, describe } from '../nucleo/trozos.js'; import { propiedades } from '../nucleo/exacto.js';
import E from '../saber/universos/existencia.js'; import L from '../saber/universos/lineal.js'; import P from '../saber/universos/ruta.js'; import { propiedadesRed } from '../saber/universos/ruta.js'; import C, { propiedadesPunto } from '../saber/universos/punto.js'; import X, { propiedadesSimplex } from '../saber/universos/simplex.js'; import previos from '../saber/universos/hallados.js';
const clave = (U, v) => Object.keys(U.atomos).map(a => v[a] === undefined ? '?' : +v[a]).join('');
function recorre(U, N, nuevo, evalua, costo, texto) {
  const M = new Map(), base = new Set(U.modelos.filter(m => !m.hallado).map(m => clave(U, m.v))); let mal = 0;
  for (let i = 0; i < N; i++) { const T = nuevo(), v = evalua(T), k = clave(U, v), c = costo(T), p = M.get(k); if (!p) { const b = incoherencias(U, [{ id: 'azar', v }]); if (b.length) { mal++; console.log('VIOLA', b[0].r.de, b[0].r.da, texto(T)); } } if (!p || c < p.c) M.set(k, { c, T }); }
  const S = [...M].filter(([k]) => !base.has(k)).map(([, x]) => x).sort((a, b) => a.c - b.c); console.log(`${U.id}: ${N} casos, ${M.size} combinaciones distintas, ${mal} contradicciones, ${S.length} modelos nuevos`); return S;
}
const n1 = +(process.argv[2] ?? 300000), n2 = +(process.argv[3] ?? 60000), n3 = +(process.argv[4] ?? 60000), n4 = +(process.argv[5] ?? 200000), r = azar(2026), n = x => x === null ? 'null' : x;
const fila = t => `[${[Number.isFinite(t.de) ? t.de : null, Number.isFinite(t.ha) ? t.ha : null, +t.ci, +t.cd, JSON.stringify(t.k), t.a, t.b ?? 0, +t.c.toFixed(9)].map(n).join(',')}]`;
const e = n1 ? recorre(E, n1, () => alAzar(r), T => analiza(T).v, complejidad, T => describe(T).tex).map(x => '[' + x.T.sort((p, q) => p.de - q.de || p.ha - q.ha).map(fila).join(',') + ']') : previos.existencia.map(x => JSON.stringify(x));
const l = n2 ? recorre(L, n2, () => L.alAzar(r), P => propiedades(P.A, P.b, P.c).v, L.complejidad, JSON.stringify).map(x => JSON.stringify([x.T.A, x.T.b, x.T.c])) : previos.lineal.map(x => JSON.stringify(x));
const g = n3 ? recorre(P, n3, () => { let G; do G = P.alAzar(r); while (!G.A.length); return G; }, propiedadesRed, P.complejidad, JSON.stringify).map(x => JSON.stringify([x.T.n, x.T.A])) : previos.ruta.map(x => JSON.stringify(x));
const c = n4 ? recorre(C, n4, () => C.alAzar(r), propiedadesPunto, C.complejidad, JSON.stringify).map(x => JSON.stringify(x.T)) : previos.punto.map(x => JSON.stringify(x));
if (n4) recorre(X, n4 / 20, () => X.alAzar(r), P => propiedadesSimplex(P).v, X.complejidad, JSON.stringify);
fs.writeFileSync(new URL('../saber/universos/hallados.js', import.meta.url), `// Generado por herramientas/completar.mjs. Un ejemplo por cada combinación de propiedades encontrada\nexport default { existencia: [\n${e.join(',\n')}\n],\nlineal: [\n${l.join(',\n')}\n],\nruta: [\n${g.join(',\n')}\n],\npunto: [\n${c.join(',\n')}\n] };\n`);
