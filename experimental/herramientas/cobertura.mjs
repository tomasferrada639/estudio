// ¿Qué parte de las preguntas «estas hipótesis, ¿implican esta conclusión?» queda decidida? Uso: node herramientas/cobertura.mjs universo k
import { decide } from '../nucleo/motor.js'; import { incoherencias } from '../nucleo/motor.js';
const [, , id, k = 3, ver = 40] = process.argv, U = (await import(`../saber/universos/${id}.js`)).default, at = Object.keys(U.atomos), H = at.filter(a => !U.atomos[a].fin), C = at.filter(a => U.atomos[a].fin);
const sub = (k, s = 0, p = []) => k == 0 ? [p] : H.slice(s).flatMap((h, i) => sub(k - 1, s + i + 1, [...p, h])); const d = {}, ab = [];
console.log(id, 'reglas', U.reglas.length, 'modelos', U.modelos.length, 'incoherencias', incoherencias(U).map(x => x.modelo + ':' + x.r.de + '>' + x.r.da));
for (let j = 0; j <= +k; j++) for (const S of sub(j)) for (const m of C) { const e = decide(U, S, m).estado; d[e] = (d[e] || 0) + 1; if (e === 'abierto') ab.push(S + '>' + m); }
console.log(d, ab.length, ab.slice(0, +ver).join('  '));
