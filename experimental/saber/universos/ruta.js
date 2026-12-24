// Universo «camino más corto». Cada modelo es una red en la que los algoritmos se ejecutan de verdad
import { dijkstra, bellmanFord, ciclos, alcanza, exactos } from '../../nucleo/redes.js'; import hallados from './hallados.js';
const R = String.raw;
export function propiedadesRed({ n, A }) {
  const C = ciclos(n, A), al = alcanza(n, A), D = exactos(n, A), sneg = !C.some(c => c.c < 0 && al.has(c.nodos[0])), dj = dijkstra(n, A).d, bf = bellmanFord(n, A), igual = d => d.every((x, i) => x === D[i]);
  const v = { nneg: A.every(a => a[2] >= 0), sneg, cpos: C.every(c => c.c > 0), aci: !C.length, alc: al.size === n, exi: sneg, dij: sneg && igual(dj), bf: sneg && igual(bf.d) && !bf.neg };
  v.bel = v.alc && C.every(c => c.nodos.includes(0) || c.c > 0); return v;
}
const nom = i => i === 0 ? 's' : 'abcdef'[i - 1];
export const describeRed = ({ A }) => A.map(([i, j, c]) => `$${nom(i)}\\xrightarrow{${c}}${nom(j)}$`).join(', ');
const mod = (id, n, A, nota) => { const G = { n, A }; return { id, t: describeRed(G), nota, G, v: propiedadesRed(G), exacto: true }; };
const U = {
  id: 'ruta', titulo: 'Caminos más cortos en una red', corto: 'Camino más corto',
  escena: R`Una red dirigida finita con costos $c_{ij}$ y origen $s$. Interesa $d(j)$, el costo menor de un camino de $s$ a $j$, donde se permite repetir nodos.`,
  grupos: [['Costos', ['nneg', 'sneg', 'cpos']], ['Forma de la red', ['aci', 'alc']], ['Conclusiones', ['exi', 'dij', 'bf', 'bel']]],
  atomos: {
    nneg: { t: R`Todos los costos cumplen $c_{ij}\ge0$`, c: 'costos no negativos', no: 'Hay un costo negativo' }, sneg: { t: 'No hay ciclos de costo negativo alcanzables desde $s$', c: 'sin ciclos negativos', no: 'Hay un ciclo negativo alcanzable' }, cpos: { t: 'Todo ciclo tiene costo positivo', c: 'ciclos positivos', no: 'Hay un ciclo de costo cero o negativo' },
    aci: { t: 'La red no tiene ciclos', c: 'red acíclica', no: 'La red tiene un ciclo' }, alc: { t: 'Todo nodo es alcanzable desde $s$', c: 'alcanzabilidad', no: 'Hay un nodo no alcanzable' },
    exi: { t: 'Existe un camino más corto a cada nodo alcanzable', c: 'existencia', fin: 1, no: 'Para algún nodo alcanzable no existe camino más corto' }, dij: { t: 'El algoritmo de Dijkstra entrega $d$', c: 'Dijkstra', fin: 1, no: 'Dijkstra se equivoca' }, bf: { t: 'Bellman–Ford entrega $d$ en $n-1$ iteraciones', c: 'Bellman–Ford', fin: 1, no: 'Bellman–Ford no entrega $d$' }, bel: { t: R`Las ecuaciones $d_s=0$, $d_j=\min_i(d_i+c_{ij})$ tienen solución real única`, c: 'ecuaciones de Bellman', fin: 1, no: 'Las ecuaciones de Bellman no tienen solución real única' }
  },
  reglas: [
    { de: ['nneg'], da: 'sneg', por: 'Una suma de costos no negativos es no negativa.' }, { de: ['cpos'], da: 'sneg', por: 'Ningún ciclo tiene costo negativo.' }, { de: ['aci'], da: 'cpos', por: 'No hay ciclos que revisar.' },
    { de: ['sneg'], da: 'exi', por: 'Quitar ciclos no aumenta el costo, y los caminos simples son finitos.', ref: 'bellman' }, { de: ['exi'], da: 'sneg', por: 'Recorrer muchas veces un ciclo negativo baja el costo sin límite.' },
    { de: ['nneg'], da: 'dij', por: 'Teorema de corrección de Dijkstra.', ref: 'dijkstra' }, { de: ['dij'], da: 'exi', por: 'Entrega las distancias, que por lo tanto existen.' }, { de: ['sneg'], da: 'bf', por: 'Teorema de Bellman–Ford.', ref: 'bf' }, { de: ['bf'], da: 'exi', por: 'Entrega las distancias, que por lo tanto existen.' },
    { de: ['cpos', 'alc'], da: 'bel', por: 'Siguiendo predecesores no se puede cerrar un ciclo, y se llega a $s$ con el costo exacto.', ref: 'bellman' }, { de: ['bel'], da: 'alc', por: 'Un nodo no alcanzable no recibe un valor real único.' }
  ],
  modelos: [
    mod('r1', 4, [[0, 1, 1], [0, 2, 4], [1, 2, 2], [2, 3, 1]], 'Todo funciona.'), mod('r2', 3, [[0, 1, 2], [0, 2, 3], [2, 1, -2]], 'Dijkstra fija $a$ con valor $2$ antes de ver el camino por $b$, que cuesta $1$.'),
    mod('r3', 3, [[0, 1, 1], [1, 2, -2], [2, 1, 1]], 'El ciclo entre $a$ y $b$ cuesta $-1$ y se puede recorrer cuantas veces se quiera.'), mod('r4', 3, [[0, 1, 1], [1, 2, 0], [2, 1, 0]], 'Con el ciclo de costo cero, $d_a=d_b=k$ resuelve las ecuaciones para todo $k\\le1$.'),
    ...hallados.ruta.map(([n, A], i) => ({ ...mod('r_' + i, n, A, ''), hallado: true }))
  ],
  alAzar(rnd) { const e = (a, b) => a + Math.floor(rnd() * (b - a + 1)), n = e(2, 4), A = [], pos = rnd() < .3; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && rnd() < .42) A.push([i, j, pos ? e(0, 5) : e(-3, 5)]); return { n, A }; },
  complejidad: G => G.n * 3 + G.A.length * 2 + G.A.reduce((s, a) => s + Math.abs(a[2]) * .2, 0),
  busca(cond, rnd, n = 6000) { let mejor = null, c0 = Infinity; for (let i = 0; i < n; i++) { const G = U.alAzar(rnd), c = U.complejidad(G); if (c >= c0 || !G.A.length) continue; const v = propiedadesRed(G); if (cond.every(l => l[0] === '-' ? !v[l.slice(1)] : v[l])) { c0 = c; mejor = G; } } return { modelo: mejor && { ...mod('azar-' + Math.round(c0 * 100), mejor.n, mejor.A, 'Encontrado por búsqueda automática. Los algoritmos se ejecutaron en la red y se compararon con todos los caminos simples.'), azar: true }, vistos: n }; },
  puedeBuscar: [], ejemplos: 'redes pequeñas'
};
export default U;
