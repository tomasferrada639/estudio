// Universo «problema lineal». Propiedades exactas con aritmética racional
import { propiedades } from '../../nucleo/exacto.js'; import hallados from './hallados.js';
const R = String.raw, num = x => String(x).replace('.', '{,}');
const vars = n => n === 1 ? ['x'] : ['x_1', 'x_2', 'x_3'].slice(0, n);
export const lin = (a, V = vars(a.length)) => { let s = ''; a.forEach((k, j) => { if (!k) return; s += (k < 0 ? '-' : s ? '+' : '') + (Math.abs(k) === 1 ? '' : num(Math.abs(k))) + V[j]; }); return s || '0'; };
export function describe(L) { const V = vars(L.c.length); return R`$\min\ ${lin(L.c, V)}$ sujeto a ` + L.A.map((f, i) => { const s = f.filter(x => x).length === 1, j = f.findIndex(x => x); if (s && f[j] === 1) return `$${V[j]}\\ge${num(L.b[i])}$`; if (s && f[j] === -1) return `$${V[j]}\\le${num(-L.b[i])}$`; return f.every(x => x <= 0) && f.some(x => x) ? `$${lin(f.map(x => -x || 0), V)}\\le${num(-L.b[i] || 0)}$` : `$${lin(f, V)}\\ge${num(L.b[i])}$`; }).join(', ') + (L.c.length > 1 && L.c.some((c, j) => !c && L.A.every(f => !f[j])) ? R`, con $x\in\mathbb R^${L.c.length}$` : ''); }
const mod = (id, A, b, c, nota, sabido) => { const L = { A, b, c }; return { id, t: describe(L), nota, L, v: { ...propiedades(A, b, c).v, ...sabido }, exacto: true }; };
const U = {
  id: 'lineal', titulo: 'Problemas lineales y su dual', corto: 'Programación lineal',
  escena: R`Se minimiza $c^\top x$ en el poliedro $P=\{x\in\mathbb R^n:Ax\ge b\}$. Su dual es $\max\,p^\top b$ sujeto a $p\ge0$, $p^\top A=c^\top$.`,
  grupos: [['Poliedro', ['nv', 'aco', 'rec', 'pos', 'ver']], ['Costo y dual', ['inf', 'fin', 'dfa']], ['Degeneración', ['ndg', 'dnd']], ['Integralidad', ['tu', 'bint', 'vint']], ['Conclusiones', ['sol', 'vsol', 'dsol', 'igu', 'pun', 'dun', 'sint']]],
  atomos: {
    nv: { t: R`$P\ne\varnothing$`, c: 'factibilidad', no: R`$P=\varnothing$` }, aco: { t: '$P$ es acotado', c: 'acotado', no: '$P$ no es acotado' }, rec: { t: '$P$ no contiene rectas', c: 'sin rectas', no: '$P$ contiene una recta' },
    pos: { t: R`Las restricciones incluyen $x\ge0$`, c: 'no negatividad', no: R`Las restricciones no incluyen $x\ge0$` }, ver: { t: '$P$ tiene un vértice', c: 'punto extremo', no: '$P$ no tiene vértices' },
    inf: { t: 'El costo está acotado inferiormente en $P$', c: 'acotado inferiormente', no: 'El costo no está acotado inferiormente' }, fin: { t: 'El valor óptimo es finito', c: 'valor finito', no: 'El valor óptimo no es finito' }, dfa: { t: 'El dual es factible', c: 'factibilidad dual', no: 'El dual es infactible' },
    ndg: { t: 'Hay una solución que es vértice no degenerado', c: 'no degeneración', no: 'Ninguna solución es un vértice no degenerado' }, dnd: { t: 'Hay una solución dual básica no degenerada', c: 'no degeneración dual', no: 'Ninguna solución dual básica es no degenerada' },
    tu: { t: '$A$ es totalmente unimodular', c: 'unimodularidad', no: '$A$ no es totalmente unimodular' }, bint: { t: '$b$ es entero', c: 'integralidad', no: '$b$ no es entero' }, vint: { t: 'Todos los vértices de $P$ son enteros', c: 'vértices enteros', no: 'Hay un vértice no entero' },
    sol: { t: 'El problema tiene solución', c: 'existencia', fin: 1, no: 'El problema no tiene solución' }, vsol: { t: 'Hay un vértice óptimo', c: 'punto extremo óptimo', fin: 1, no: 'No hay un vértice óptimo' }, dsol: { t: 'El dual tiene solución', c: 'solución dual', fin: 1, no: 'El dual no tiene solución' },
    igu: { t: 'Los valores óptimos del primal y del dual son finitos e iguales', c: 'dualidad fuerte', fin: 1, no: 'No hay igualdad de valores finitos' }, pun: { t: 'La solución del primal es única', c: 'unicidad', fin: 1, no: 'La solución del primal no es única o no existe' }, dun: { t: 'La solución del dual es única', c: 'unicidad dual', fin: 1, no: 'La solución del dual no es única o no existe' }, sint: { t: 'Hay una solución óptima entera', c: 'solución entera', fin: 1, no: 'No hay una solución óptima entera' }
  },
  reglas: [
    { de: ['aco'], da: 'rec', por: 'Una recta no es acotada.', ref: 'siempre' }, { de: ['pos'], da: 'rec', por: R`Un subconjunto de $\{x\ge0\}$ no contiene rectas.`, ref: 'siempre' }, { de: ['-nv'], da: 'aco', por: 'El conjunto vacío es acotado.' }, { de: ['-nv'], da: 'vint', por: 'Sin puntos no hay vértices que revisar.' },
    { de: ['nv', 'rec'], da: 'ver', por: 'Se avanza hasta activar $n$ restricciones independientes.', ref: 'recta' }, { de: ['ver'], da: 'rec', por: 'Un vértice requiere $n$ vectores $a_i$ independientes.', ref: 'recta' }, { de: ['ver'], da: 'nv', por: 'Un vértice es un punto de $P$.', ref: 'esquinas' },
    { de: ['aco'], da: 'inf', por: 'Una función lineal es acotada en un conjunto acotado.' }, { de: ['fin'], da: 'nv', por: R`Por convención el valor es $+\infty$ si $P=\varnothing$.`, ref: 'optimo' }, { de: ['fin'], da: 'inf', por: 'El valor óptimo es una cota inferior.', ref: 'optimo' }, { de: ['nv', 'inf'], da: 'fin', por: 'El ínfimo de un conjunto no vacío y acotado inferiormente es finito.', ref: 'optimo' },
    { de: ['fin'], da: 'sol', por: 'Un valor óptimo finito se alcanza.', ref: 'tricotomia' }, { de: ['sol'], da: 'fin', por: 'El valor es el costo de la solución.', ref: 'optimo' },
    { de: ['sol', 'ver'], da: 'vsol', por: 'El conjunto de soluciones es una cara y tiene un punto extremo.', ref: 'fundamental' }, { de: ['vsol'], da: 'sol', por: 'Un vértice óptimo es una solución.' }, { de: ['vsol'], da: 'ver', por: 'Un vértice óptimo es un vértice.' },
    { de: ['sol'], da: 'dsol', por: 'Dualidad fuerte.', ref: 'fuerte' }, { de: ['sol'], da: 'igu', por: 'Dualidad fuerte.', ref: 'fuerte' }, { de: ['dsol'], da: 'sol', por: 'Dualidad fuerte aplicada al dual, cuyo dual es el primal.', ref: 'fuerte' }, { de: ['igu'], da: 'sol', por: 'El valor es finito y se alcanza.', ref: 'tricotomia' },
    { de: ['dsol'], da: 'dfa', por: 'Una solución es factible.' }, { de: ['dfa'], da: 'inf', por: 'Todo $p$ factible entrega la cota $p^\\top b$.', ref: 'debil' },
    { de: ['ndg'], da: 'vsol', por: 'Es un caso particular.' }, { de: ['ndg'], da: 'dun', por: 'Con exactamente $n$ restricciones activas independientes, la holgura complementaria determina $p$.', ref: 'holgura' }, { de: ['dnd'], da: 'dsol', por: 'Es un caso particular.' }, { de: ['dnd'], da: 'pun', por: 'Las $n$ restricciones con $p_i>0$ deben ser activas y determinan $x$.', ref: 'holgura' },
    { de: ['pun'], da: 'vsol', por: 'El conjunto de soluciones es una cara de un solo punto, que es extremo.', ref: 'equivalen' }, { de: ['dun'], da: 'dsol', por: 'La solución única es una solución.' },
    { de: ['pun', 'ndg'], da: 'dnd', ext: 1, por: 'Existe un par con holgura complementaria estricta, y por unicidad es el único par. Las $n$ activas tienen $p_i>0$.' }, { de: ['dun', 'dnd'], da: 'ndg', ext: 1, por: 'El mismo argumento de holgura estricta, con los papeles cambiados.' },
    { de: ['tu', 'bint'], da: 'vint', por: 'Cada vértice resuelve un sistema con determinante $\\pm1$ y lado derecho entero.', ref: 'unimodular' }, { de: ['vsol', 'vint'], da: 'sint', por: 'El vértice óptimo es entero.' }, { de: ['sint'], da: 'sol', por: 'Es una solución.' }, { de: ['sol', 'tu', 'bint'], da: 'sint', ext: 1, por: 'Aunque no haya vértices, toda cara no vacía de un sistema totalmente unimodular con lado derecho entero contiene un punto entero.' }
  ],
  modelos: [
    mod('triangulo', [[1, 0], [0, 1], [-1, -1]], [0, 0, -2], [-1, -2], 'Todo funciona. Solución única en un vértice no degenerado.'),
    mod('lado', [[1, 0], [0, 1], [-1, -1]], [0, 0, -2], [-1, -1], 'El costo es paralelo a un lado y hay infinitas soluciones.'),
    mod('degenerado', [[1, 0], [0, 1], [-1, -1], [-1, 0]], [0, 0, -2, -2], [-1, 0], 'En $(2,0)$ se cruzan tres restricciones. La solución es única y hay varios multiplicadores.'),
    mod('semiplano', [[1, 0]], [0], [1, 0], 'Hay soluciones, pero ninguna es un vértice.'),
    mod('noacotado', [[1]], [0], [-1], 'El costo baja sin límite y el dual es infactible.'),
    mod('infactible', [[1], [-1]], [1, 0], [1], 'El primal es infactible y el dual es no acotado.'),
    mod('ambos', [[1, 0], [-1, 0]], [1, 0], [0, 1], 'El primal y el dual son infactibles a la vez.'),
    mod('medio', [[2, 0], [0, 1], [-2, 0], [0, -1]], [1, 0, -3, -1], [1, 0], 'Los datos son enteros y los vértices no.'),
    mod('fraccion', [[1], [-1]], [0.5, -2], [1], 'La matriz es totalmente unimodular y $b$ no es entero.'),
    mod('triangulounimod', [[1, 1], [1, -1], [0, 1]], [1, 0, 0], [1, 0], 'La matriz tiene determinante $-2$ y el vértice óptimo es $(\\frac12,\\frac12)$.'),
    mod('franja', [[2, 0]], [1], [1, 0], 'No hay vértices, de modo que «todos los vértices son enteros» se cumple de manera vacía. Ninguna solución es entera.', { sint: false }),
    mod('franjab', [[1, 0]], [0.5], [1, 0], 'La matriz es totalmente unimodular, $b$ no es entero y no hay vértices.', { sint: false }),
    ...hallados.lineal.map(([A, b, c], i) => ({ ...mod('L' + (i + 1), A, b, c, ''), hallado: true }))
  ],
  alAzar(rnd) { const e = (a, b) => a + Math.floor(rnd() * (b - a + 1)), n = rnd() < .22 ? 1 : 2, A = [], b = []; if (rnd() < .5) for (let j = 0; j < n; j++) { A.push(Array.from({ length: n }, (_, k) => +(k === j))); b.push(0); } const m = e(A.length ? 0 : 1, 4 - (A.length ? 1 : 0)); for (let i = 0; i < m; i++) { let f; do f = Array.from({ length: n }, () => e(-2, 2)); while (f.every(x => !x)); A.push(f); b.push(rnd() < .1 ? e(-3, 3) / 2 : e(-3, 3)); } let c; do c = Array.from({ length: n }, () => e(-2, 2)); while (c.every(x => !x) && rnd() < .9); return { A, b, c }; },
  complejidad: L => L.A.length * 3 + L.c.length * 2 + L.A.flat().reduce((s, x) => s + Math.abs(x), 0) * .5 + L.b.reduce((s, x) => s + Math.abs(x) * .3 + (Number.isInteger(x) ? 0 : 2), 0) + L.c.reduce((s, x) => s + Math.abs(x) * .3, 0),
  busca(cond, rnd, n = 500) { let mejor = null, c0 = Infinity, vistos = 0; for (let i = 0; i < n; i++) { const L = U.alAzar(rnd), v = propiedades(L.A, L.b, L.c).v; vistos++; if (cond.every(l => l[0] === '-' ? v[l.slice(1)] === false : v[l] === true)) { const k = U.complejidad(L); if (k < c0) { c0 = k; mejor = L; } } } return { modelo: mejor && { ...mod('azar-' + Math.round(c0 * 100), mejor.A, mejor.b, mejor.c, 'Encontrado por búsqueda automática, con aritmética racional.'), azar: true }, vistos }; },
  puedeBuscar: [], ejemplos: 'problemas lineales pequeños'
};
export default U; export { mod };
