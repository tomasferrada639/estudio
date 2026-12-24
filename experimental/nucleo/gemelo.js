// Gemelo matemático. Un único grafo con todo el curso, compartido por los módulos de la aplicación.
// Una arista {a, b, t, por} se lee «b depende de a». Los tipos t son
// origen (a es donde el curso introduce el concepto b), usa (la demostración de b cita a), define (el enunciado usa la definición a), requiere (a es hipótesis de b), trata (el enunciado menciona a),
// implicito (la demostración usa a sin nombrarlo), justifica (a respalda el método b), contra (b muestra un límite de a), practica (el problema b ejercita a), personal
import CONCEPTOS, { ALIAS, METODOS } from '../saber/conceptos.js'; import { lee, autopsia, firma, parecido } from './razon.js';
export const FUERTES = new Set(['usa', 'define', 'justifica', 'personal']);
export class Gemelo {
  constructor(curso, anota) {
    this.curso = curso; this.nodos = new Map(); this.sale = new Map(); this.entra = new Map(); this.dem = new Map(); this.conceptos = CONCEPTOS; this.metodos = METODOS; this.personales = [];
    for (const c of CONCEPTOS) this.nodo({ id: 'k_' + c.id, tipo: 'concepto', titulo: c.n, sem: 0, con: c, texto: '' });
    for (const n of curso.nodos) this.nodo({ ...n }); for (const m of METODOS) this.nodo({ id: m.id, tipo: 'metodo', titulo: m.n, sem: m.sem, texto: m.t, met: m });
    for (const c of curso.contra) this.nodo({ id: c.id, tipo: 'contra', titulo: c.titulo, sem: c.sem, texto: c.texto, dem: c.muestra }); for (const p of curso.problemas) this.nodo({ id: p.id, tipo: 'problema', titulo: `${p.fuente}`, sem: p.sem, texto: p.texto, dem: p.sol, pistas: p.pistas, niv: p.niv });
    for (const k in anota) if (this.nodos.has(k)) this.dem.set(k, lee(anota[k]));
    this.enlaza(); this.indice();
  }
  nodo(n) { this.nodos.set(n.id, n); this.sale.set(n.id, []); this.entra.set(n.id, []); }
  arista(a, b, t, por = '') { if (a === b || !this.nodos.has(a) || !this.nodos.has(b)) return; const S = this.sale.get(a); const y = S.find(e => e.b === b && e.t === t); if (y) { if (!y.por) y.por = por; return; } const e = { a, b, t, por }; S.push(e); this.entra.get(b).push(e); }
  enlaza() {
    const refs = s => [...String(s || '').matchAll(/@(?:def\.)?([a-zA-Z]\w*)/g)].map(m => m[1]).filter(x => x !== 'eq'), eq = s => [...String(s || '').matchAll(/@eq:(\w+)/g)].map(m => this.curso.eqs[m[1]]).filter(Boolean);
    for (const c of CONCEPTOS) { this.arista(c.ide, 'k_' + c.id, 'origen', 'Aquí se introduce.'); }
    for (const n of [...this.nodos.values()]) {
      if (['concepto', 'metodo'].includes(n.tipo)) continue; const D = this.dem.get(n.id);
      for (const r of [...refs(n.texto), ...eq(n.texto)]) this.arista(r, n.id, 'define', 'El enunciado la menciona.'); for (const r of [...refs(n.dem), ...eq(n.dem)]) this.arista(r, n.id, 'usa', n.tipo === 'problema' ? 'La solución lo cita.' : 'La demostración lo cita.');
      if (D) { for (const p of D.P) for (const r of p.refs) this.arista(r, n.id, 'usa', `Paso ${p.id}. ${p.por}`); for (const h of D.H) { const k = ALIAS[h.c]; if (k) this.arista('k_' + k, n.id, 'requiere', h.t); } const k = ALIAS[D.C?.c]; n.concluye = k || null; }
      const exp = new Set(CONCEPTOS.filter(c => c.pat.test(n.texto) || c.pat.test(n.titulo)).map(c => c.id)), enDem = new Set(CONCEPTOS.filter(c => c.pat.test(n.dem || '')).map(c => c.id)); n.conceptos = [...exp]; n.conDem = [...enDem];
      for (const c of exp) this.arista('k_' + c, n.id, 'trata', 'Aparece en el enunciado.');
    }
    // uso implícito. Tres fuentes: señales en el texto, resultados citados que lo requieren y conceptos que lo implican
    for (const n of this.nodos.values()) {
      if (!n.dem || !['teo', 'prop', 'cor', 'lema', 'ej'].includes(n.tipo)) continue; const dice = n.titulo + ' ' + n.texto + ' ' + n.dem; n.implicito = [];
      for (const c of CONCEPTOS) { if (c.pat.test(dice) || this.entra.get(n.id).some(e => e.t === 'requiere' && e.a === 'k_' + c.id)) continue; const por = []; for (const [re, t] of c.usa || []) { const m = re.exec(n.dem); if (m) por.push({ t, cita: contexto(n.dem, m.index) }); } for (const e of this.entra.get(n.id)) if (e.t === 'usa' && this.entra.get(e.a).some(x => x.t === 'requiere' && x.a === 'k_' + c.id)) por.push({ t: `usa «${this.nodos.get(e.a).titulo}», que lo tiene como hipótesis`, ref: e.a }); if (por.length) { n.implicito.push({ c: c.id, por }); this.arista('k_' + c.id, n.id, 'implicito', por.map(p => p.t).join('. ')); } }
    }
    for (const m of METODOS) { m.just.forEach(j => this.arista(j, m.id, 'justifica', 'Demuestra que el método funciona.')); m.req.forEach(c => this.arista('k_' + c, m.id, 'requiere', 'El método lo necesita.')); }
  }
  // índice de palabras y símbolos para búsquedas y semejanzas
  indice() {
    this.df = new Map(); this.vec = new Map(); const N = this.nodos.size; for (const n of this.nodos.values()) { const f = new Map(); for (const [s, w] of [[n.titulo, 3], [n.texto, 1], [n.dem, .35], [n.tipo === 'concepto' ? n.con.pat.source : '', .3]]) for (const t of fichas(s)) f.set(t, (f.get(t) || 0) + w); this.vec.set(n.id, f); for (const t of f.keys()) this.df.set(t, (this.df.get(t) || 0) + 1); }
    for (const [id, f] of this.vec) { let s = 0; for (const [t, w] of f) { const v = (1 + Math.log(w + 1)) * Math.log(1 + N / this.df.get(t)); f.set(t, v); s += v * v; } s = Math.sqrt(s) || 1; for (const [t, v] of f) f.set(t, v / s); }
    // problemas y contraejemplos se enlazan con los resultados más parecidos de su semana o de semanas anteriores
    const R = [...this.nodos.values()].filter(n => ['teo', 'prop', 'cor', 'lema', 'def'].includes(n.tipo));
    for (const n of this.nodos.values()) if (n.tipo === 'problema' || n.tipo === 'contra') { const L = R.filter(r => r.sem && Math.abs(r.sem - n.sem) <= (n.tipo === 'contra' ? 1 : 0)).map(r => [r.id, this.coseno(n.id, r.id)]).filter(x => x[1] > .09).sort((a, b) => b[1] - a[1]).slice(0, 2); for (const [r, s] of L) this.arista(r, n.id, n.tipo === 'contra' ? 'contra' : 'practica', `Enlace por semejanza de contenido, ${Math.round(s * 100)} %.`); }
    // pares muy parecidos que el curso no conecta
    this.ocultas = []; const T = R.filter(r => r.tipo !== 'def'); for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i].id, b = T[j].id; if (this.conecta(a, b)) continue; const s = this.coseno(a, b); if (s > .22) this.ocultas.push({ a, b, s, por: this.comunes(a, b) }); } this.ocultas.sort((x, y) => y.s - x.s);
  }
  coseno(a, b) { const u = this.vec.get(a), v = this.vec.get(b); let s = 0; const [p, r] = u.size < v.size ? [u, v] : [v, u]; for (const [t, w] of p) { const z = r.get(t); if (z) s += w * z; } return s; }
  comunes(a, b, n = 5) { const u = this.vec.get(a), v = this.vec.get(b); return [...u].filter(([t]) => v.has(t)).map(([t, w]) => [t, w * v.get(t)]).sort((x, y) => y[1] - x[1]).slice(0, n).map(x => x[0]); }
  conecta(a, b) { return this.sale.get(a).some(e => e.b === b) || this.sale.get(b).some(e => e.b === a); }
  busca(txt, { tipos = null, n = 12 } = {}) { const q = new Map(); for (const t of fichas(txt)) q.set(t, 1); const pal = [...q.keys()], R = []; for (const [id, f] of this.vec) { const x = this.nodos.get(id); if (tipos && !tipos.includes(x.tipo)) continue; let s = 0; for (const t of pal) { s += f.get(t) || 0; if (!f.has(t) && t.length > 4) for (const [k, w] of f) if (k.startsWith(t.slice(0, -1))) { s += w * .6; break; } } const ti = quita(x.titulo); if (ti === quita(txt)) s += 3; else if (quita(txt).length > 3 && ti.includes(quita(txt))) s += 1; if (s > 0) R.push([id, s]); } return R.sort((a, b) => b[1] - a[1]).slice(0, n).map(([id, s]) => ({ id, s })); }
  // recorridos. T es el conjunto de tipos de arista admitidos
  ancestros(id, T = FUERTES, tope = 99) { return this.recorre(id, 'entra', 'a', T, tope); }
  descendientes(id, T = FUERTES, tope = 99) { return this.recorre(id, 'sale', 'b', T, tope); }
  recorre(id, lado, ext, T, tope) { const d = new Map([[id, 0]]), via = new Map(), q = [id]; while (q.length) { const x = q.shift(); if (d.get(x) >= tope) continue; for (const e of this[lado].get(x) || []) { if (!T.has(e.t) || d.has(e[ext])) continue; d.set(e[ext], d.get(x) + 1); via.set(e[ext], e); q.push(e[ext]); } } d.delete(id); return { d, via }; }
  camino(a, b, T = new Set([...FUERTES, 'origen', 'requiere', 'trata', 'implicito', 'contra', 'practica'])) { const via = new Map([[a, null]]), q = [a]; while (q.length) { const x = q.shift(); if (x === b) { const L = []; let y = b; while (via.get(y)) { const [z, e] = via.get(y); L.unshift({ de: z, a: y, e }); y = z; } return L; } for (const e of this.sale.get(x)) if (T.has(e.t) && !via.has(e.b)) { via.set(e.b, [x, e]); q.push(e.b); } for (const e of this.entra.get(x)) if (T.has(e.t) && !via.has(e.a)) { via.set(e.a, [x, e]); q.push(e.a); } } return null; }
  // orden en que conviene estudiar lo necesario para llegar a un nodo
  ruta(id) { const { d } = this.ancestros(id, new Set([...FUERTES])), S = new Set([...d.keys(), id]), R = [], v = new Set(); const ir = x => { if (v.has(x)) return; v.add(x); this.entra.get(x).filter(e => FUERTES.has(e.t) && S.has(e.a)).sort((p, q) => this.nodos.get(p.a).sem - this.nodos.get(q.a).sem).forEach(e => ir(e.a)); if (x !== id) R.push(x); }; ir(id); return R; }
  // qué cambia si un concepto deja de estar disponible
  impacto(c) { const k = 'k_' + c, dir = [], imp = [], sig = new Set(); const equi = new Set([k, ...CONCEPTOS.filter(x => (x.da || []).includes(c)).map(x => 'k_' + x.id)]); for (const e of this.sale.get(k)) { if (e.t === 'requiere' && this.nodos.get(e.b).tipo !== 'metodo') dir.push(e); if (e.t === 'implicito') imp.push(e); } const met = this.sale.get(k).filter(e => e.t === 'requiere' && this.nodos.get(e.b).tipo === 'metodo'); const D = dir.map(e => { const A = this.dem.get(e.b), hs = A ? A.H.filter(h => ALIAS[h.c] === c) : []; return { id: e.b, hip: hs, cae: hs.some(h => A.X[h.id]), sigue: hs.length && hs.every(h => A.V[h.id]) }; }); for (const x of D) if (!x.sigue) for (const y of this.descendientes(x.id).d.keys()) sig.add(y); D.forEach(x => sig.delete(x.id)); return { directos: D, implicitos: imp, metodos: met.map(e => e.b), derivados: [...sig].filter(x => !['problema', 'contra'].includes(this.nodos.get(x).tipo)), problemas: [...sig].filter(x => this.nodos.get(x).tipo === 'problema'), equi }; }
  semejantes(id, n = 6) { const D = this.dem.get(id); if (!D) return []; const f = firma(D), c = new Set(this.nodos.get(id).conDem), R = []; for (const [k, E] of this.dem) { if (k === id) continue; const g = firma(E), d = new Set(this.nodos.get(k).conDem || []), j = [...c].filter(x => d.has(x)).length / (new Set([...c, ...d]).size || 1), s = parecido(f, g) * .75 + j * .25; R.push({ id: k, s, igual: f.E === g.E && !!f.E, g }); } return R.sort((a, b) => b.s - a.s).slice(0, n); }
  porEstructura() { const M = new Map(); for (const [k, D] of this.dem) { if (!M.has(D.E)) M.set(D.E, []); M.get(D.E).push(k); } return [...M].filter(x => x[0]).sort((a, b) => b[1].length - a[1].length); }
  cobertura() { return { nodos: this.nodos.size, aristas: [...this.sale.values()].reduce((s, l) => s + l.length, 0), demostraciones: this.dem.size, pasos: [...this.dem.values()].reduce((s, d) => s + d.P.length, 0) }; }
  // material agregado por la persona. Cada elemento es {id, tipo, titulo, texto, dem?, usa:[ids], requiere:[conceptos], D?}
  agrega(p) { this.nodo({ ...p, sem: p.sem ?? 17, propio: true }); if (p.D) this.dem.set(p.id, p.D); (p.usa || []).forEach(r => this.arista(r, p.id, 'personal', 'Enlace propio.')); (p.requiere || []).forEach(c => this.arista('k_' + c, p.id, 'requiere', '')); const n = this.nodos.get(p.id), s = (p.titulo + ' ' + p.texto); n.conceptos = CONCEPTOS.filter(c => c.pat.test(s)).map(c => c.id); n.conDem = CONCEPTOS.filter(c => c.pat.test(p.dem || '')).map(c => c.id); n.conceptos.forEach(c => this.arista('k_' + c, p.id, 'trata', 'Aparece en el enunciado.')); const f = new Map(); let t2 = 0; for (const t of fichas(p.titulo + ' ' + p.titulo + ' ' + s + ' ' + (p.dem || ''))) { const v = Math.log(1 + this.nodos.size / (this.df.get(t) || 1)); f.set(t, v); } f.forEach(v => t2 += v * v); t2 = Math.sqrt(t2) || 1; f.forEach((v, k) => f.set(k, v / t2)); this.vec.set(p.id, f); }
  retira(id) { for (const L of [this.sale, this.entra]) for (const [k, l] of L) L.set(k, l.filter(e => e.a !== id && e.b !== id)); this.nodos.delete(id); this.sale.delete(id); this.entra.delete(id); this.vec.delete(id); this.dem.delete(id); }
}
const contexto = (s, i) => { const a = Math.max(0, s.lastIndexOf('.', i - 1) + 1), z = s.indexOf('.', i); return s.slice(a, z < 0 ? undefined : z + 1).replace(/\s+/g, ' ').trim().slice(0, 260); };
export const quita = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VACIAS = new Set('para que los las una uno del con por sea son esta este esto como mas sus sin cada todo toda todos todas entonces existe tiene sobre entre cuando donde desde hay ser pero tambien luego asi porque cual cuya cuyo ademas ambos pues solo misma mismo otra otro muy cumple dado dada demuestre encuentre suponga tal left right frac text mathbb mathcal quad qquad cdot top begin end array hline big bigl bigr leq geq'.split(' '));
export function fichas(s) { return (quita(s).replace(/\\([a-z]+)/g, ' $1 ').match(/[a-z]{3,}/g) || []).filter(t => !VACIAS.has(t)).map(raiz); }
const raiz = t => t.length < 5 ? t : t.replace(/(?:aciones|acion|amientos?|idades|idad|mente)$/, '').replace(/(?:es|os|as|s)$/, '').replace(/[aeo]$/, '');
export { CONCEPTOS, ALIAS, METODOS };
