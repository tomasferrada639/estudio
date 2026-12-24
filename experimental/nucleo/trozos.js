// Funciones de una variable definidas por trozos, con propiedades que se deciden de manera exacta.
// Un trozo es {de, ha, ci, cd, k, a, b, c}. ci y cd dicen si incluye cada extremo.
// k = 'q' es a x² + b x + c, k = 'e' es a e^{b x} + c, k = 'i' es a / x + c en un intervalo que no contiene al 0.
const INF = Infinity, EPS = 1e-12;
const V = {
  q: (t, x) => t.a * x * x + t.b * x + t.c, e: (t, x) => t.a * Math.exp(t.b * x) + t.c, i: (t, x) => t.a / x + t.c
};
const D = { q: (t, x) => 2 * t.a * x + t.b, e: (t, x) => t.a * t.b * Math.exp(t.b * x), i: (t, x) => -t.a / (x * x) };
export const valor = (t, x) => V[t.k](t, x);
const igual = (a, b) => a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)));
// límite en un extremo, finito o no
function limite(t, x, lado) {
  if (Number.isFinite(x)) { if (t.k === 'i' && x === 0) return t.a === 0 ? t.c : (t.a > 0) === (lado > 0) ? INF : -INF; return valor(t, x); }
  if (t.k === 'q') return t.a ? (t.a > 0 ? INF : -INF) : t.b ? (t.b > 0 === x > 0 ? INF : -INF) : t.c;
  if (t.k === 'e') return t.b > 0 === x > 0 ? (t.a > 0 ? INF : t.a < 0 ? -INF : t.c) : t.c;
  return t.c;
}
const derLim = (t, x) => Number.isFinite(x) ? (t.k === 'i' && x === 0 ? -Math.sign(t.a) * INF : D[t.k](t, x)) : null;
const conv = t => t.k === 'q' ? Math.sign(t.a) : t.k === 'e' ? Math.sign(t.a) : Math.sign(t.a) * (t.de >= 0 ? 1 : -1);
const punto = t => t.de === t.ha;
const plano = t => punto(t) || (t.k === 'q' && t.a === 0 && t.b === 0) || (t.k !== 'q' && t.a === 0);
const afin = t => punto(t) || (t.k === 'q' && t.a === 0) || (t.k !== 'q' && t.a === 0);

export function analiza(T) {
  T = [...T].sort((p, q) => p.de - q.de || p.ha - q.ha);
  const v = { fin: true, nv: T.length > 0 };
  // componentes conexas de X
  const comp = [];
  for (const t of T) { const u = comp[comp.length - 1]; if (u && u.ha === t.de && (u.cd || t.ci)) { u.ha = t.ha; u.cd = punto(t) ? true : t.cd; u.T.push(t); } else comp.push({ de: t.de, ha: t.ha, ci: t.ci || punto(t), cd: t.cd || punto(t), T: [t] }); }
  v.cer = comp.every(c => (c.de === -INF || c.ci) && (c.ha === INF || c.cd));
  // un extremo abierto puede estar cubierto por el siguiente componente sólo si se tocan, caso ya unido
  v.aco = T.every(t => Number.isFinite(t.de) && Number.isFinite(t.ha)); v.com = v.cer && v.aco;
  v.xcv = comp.length <= 1; v.esp = comp.length === 1 && comp[0].de === -INF && comp[0].ha === INF;
  v.abi = comp.every(c => (c.de === -INF || !c.ci) && (c.ha === INF || !c.cd)); v.pol = v.cer && v.xcv;
  // puntos especiales y sus límites laterales dentro de X
  const P = new Set(); for (const t of T) { if (Number.isFinite(t.de)) P.add(t.de); if (Number.isFinite(t.ha)) P.add(t.ha); }
  const en = x => T.find(t => (x > t.de && x < t.ha) || (x === t.de && (t.ci || punto(t))) || (x === t.ha && (t.cd || punto(t))));
  const izq = x => T.find(t => !punto(t) && t.de < x && t.ha >= x), der = x => T.find(t => !punto(t) && t.de <= x && t.ha > x);
  const f = x => { const t = en(x); return t ? valor(t, x) : undefined; };
  let con = true, sci = true, dif = true;
  const E = [...P].filter(x => en(x)).map(x => { const l = izq(x), r = der(x), y = f(x); return { x, y, l, r, yl: l ? limite(l, x, -1) : undefined, yr: r ? limite(r, x, 1) : undefined, dl: l ? derLim(l, x) : undefined, dr: r ? derLim(r, x) : undefined }; });
  for (const e of E) for (const y of [e.yl, e.yr]) if (y !== undefined) { if (!igual(y, e.y)) { con = false; dif = false; if (y < e.y) sci = false; } }
  for (const e of E) if (e.l && e.r && !(Number.isFinite(e.dl) && Number.isFinite(e.dr) && igual(e.dl, e.dr))) dif = false;
  v.con = con; v.sci = sci; v.dif = dif;
  // coercividad
  v.coe = T.every(t => (t.de !== -INF || limite(t, -INF, 1) === INF) && (t.ha !== INF || limite(t, INF, -1) === INF));
  // convexidad
  const interior = e => e.l && e.r;
  v.cvx = v.xcv && T.every(t => punto(t) || conv(t) >= 0) && E.every(e => interior(e) ? igual(e.yl, e.y) && igual(e.yr, e.y) && e.dl <= e.dr + EPS : [e.yl, e.yr].every(y => y === undefined || y <= e.y + 1e-9));
  const largos = T.filter(t => !punto(t));
  v.est = v.cvx && largos.every(t => !afin(t));
  v.fue = v.est && largos.every(t => t.k === 'q' || (t.k === 'e' ? Number.isFinite(t.b > 0 ? t.de : t.ha) : Number.isFinite(t.de) && Number.isFinite(t.ha)));
  v.lin = largos.length === 0 ? T.length <= 2 : largos.every(t => afin(t) && igual(coefB(t), coefB(largos[0])) && igual(coefC(t), coefC(largos[0]))) && E.every(e => igual(e.y, coefB(largos[0]) * e.x + coefC(largos[0])));
  // ínfimo, y dónde se alcanza
  let p = INF; const cand = [];
  for (const t of T) {
    if (punto(t)) { cand.push([t.de, valor(t, t.de)]); continue; }
    p = Math.min(p, limite(t, t.de, 1), limite(t, t.ha, -1));
    if (t.ci) cand.push([t.de, valor(t, t.de)]); if (t.cd) cand.push([t.ha, valor(t, t.ha)]);
    if (t.k === 'q' && t.a) { const x = -t.b / (2 * t.a); if (x > t.de && x < t.ha) cand.push([x, valor(t, x)]); }
    if (plano(t)) cand.push([Number.isFinite(t.de) ? (Number.isFinite(t.ha) ? (t.de + t.ha) / 2 : t.de + 1) : Number.isFinite(t.ha) ? t.ha - 1 : 0, valor(t, 0) || t.c]);
  }
  for (const [, y] of cand) p = Math.min(p, y);
  v.inf = p > -INF; const min = cand.filter(([, y]) => igual(y, p)); v.exi = p > -INF && min.length > 0 && T.length > 0;
  const planosMin = T.filter(t => !punto(t) && plano(t) && igual(t.c, p));
  const xs = [...new Set(min.map(m => m[0]))].sort((a, b) => a - b);
  v.uni = !v.exi || (planosMin.length === 0 && xs.length <= 1); v.unq = v.exi && v.uni;
  // el conjunto de soluciones es convexo si entre soluciones consecutivas todo punto lo es
  v.scv = !v.exi || xs.every((x, i) => i === 0 || [.25, .5, .75].every(s => { const z = xs[i - 1] + s * (x - xs[i - 1]), y = f(z); return y !== undefined && igual(y, p); }));
  if (v.exi && planosMin.length && v.scv) { for (const t of planosMin) for (const x of [t.de, t.ha]) if (Number.isFinite(x) && en(x) && !igual(f(x), p)) { /* extremo que no es solución */ if (izq(x) && der(x) && planosMin.includes(izq(x)) && planosMin.includes(der(x))) v.scv = false; } }
  // mínimos locales y puntos críticos
  const lado = (y, yl, t, s) => { if (yl === undefined) return true; if (!igual(yl, y)) return yl > y; const d = derLim(t, s.x) * s.d; if (Math.abs(d) > EPS) return d > 0; return plano(t) || conv(t) >= 0; };
  let lg = true, crg = true; const loc = [];
  const mira = x => { const y = f(x); if (y === undefined) return; const l = izq(x), r = der(x); const ok = lado(y, l && limite(l, x, -1), l, { x, d: -1 }) && lado(y, r && limite(r, x, 1), r, { x, d: 1 }); if (ok) { loc.push(x); if (!igual(y, p)) lg = false; }
    const dl = l && igual(limite(l, x, -1), y) ? derLim(l, x) : l ? NaN : undefined, dr = r && igual(limite(r, x, 1), y) ? derLim(r, x) : r ? NaN : undefined; const ds = [dl, dr].filter(d => d !== undefined); if (ds.length && ds.every(d => Math.abs(d) <= EPS) && !igual(y, p)) crg = false; };
  for (const [x] of cand) mira(x); for (const e of E) mira(e.x);
  v.lg = lg; v.crg = crg;
  return { v, p, sol: xs, planos: planosMin, loc: [...new Set(loc)], comp };
}
const coefB = t => t.k === 'q' ? t.b : 0, coefC = t => t.k === 'q' ? t.c : t.c;

const num = x => { const s = String(Math.round(x * 1000) / 1000).replace('-', '−').replace('.', '{,}'); return s; };
function formula(t) {
  if (t.k === 'e') { const a = t.a === 1 ? '' : t.a === -1 ? '-' : num(t.a) + '\\,', b = t.b === 1 ? 'x' : t.b === -1 ? '-x' : num(t.b) + 'x'; return `${a}e^{${b}}` + resto(t.c); }
  if (t.k === 'i') return `${t.a < 0 ? '-' : ''}\\frac{${num(Math.abs(t.a))}}x` + resto(t.c);
  let s = ''; if (t.a) s += (t.a === 1 ? '' : t.a === -1 ? '-' : num(t.a)) + 'x^2'; if (t.b) s += (t.b > 0 && s ? '+' : t.b < 0 ? '-' : '') + (Math.abs(t.b) === 1 ? '' : num(Math.abs(t.b))) + 'x'; if (t.c || !s) s += s ? resto(t.c) : num(t.c);
  return s.replace(/−/g, '-');
}
const resto = c => c ? (c > 0 ? '+' : '-') + num(Math.abs(c)) : '';
const ext = x => x === INF ? '\\infty' : x === -INF ? '-\\infty' : num(x).replace('−', '-');
export const intervalo = c => c.de === c.ha ? `\\{${ext(c.de)}\\}` : `${c.ci ? '[' : '('}${ext(c.de)}${Number.isInteger(c.de) || !Number.isFinite(c.de) ? ',' : ';'}${ext(c.ha)}${c.cd ? ']' : ')'}`;
export function describe(T) {
  T = [...T].sort((p, q) => p.de - q.de || p.ha - q.ha); const { comp } = analiza(T); const X = comp.length ? comp.map(intervalo).join('\\cup') : '\\varnothing';
  const G = []; for (const t of T) { const s = formula(t), g = G.find(g => g.s === s); (g ? g.t : (G.push({ s, t: [] }), G[G.length - 1].t)).push(t); }
  const donde = t => punto(t) ? `x=${ext(t.de)}` : t.de === -INF ? (t.ha === INF ? '' : `x${t.cd ? '\\le ' : '<'}${ext(t.ha)}`) : t.ha === INF ? `x${t.ci ? '\\ge ' : '>'}${ext(t.de)}` : `${ext(t.de)}${t.ci ? '\\le ' : '<'}x${t.cd ? '\\le ' : '<'}${ext(t.ha)}`;
  const F = G.length <= 1 ? (G[0] ? G[0].s : '0') : `\\begin{cases}${G.map(g => `${g.s}&${g.t.map(donde).join('\\ \\text{o}\\ ')}`).join('\\\\')}\\end{cases}`;
  return { X, F, tex: `$X=${X}$, $f(x)=${F}$` };
}

// Generador aleatorio con números pequeños. rnd() entrega un número en [0,1)
export function alAzar(rnd) {
  const ent = (a, b) => a + Math.floor(rnd() * (b - a + 1)), si = p => rnd() < p;
  const partes = []; const n = si(.78) ? 1 : 2; let x = si(.3) ? -INF : ent(-3, 1);
  for (let c = 0; c < n; c++) {
    let ci = x === -INF ? false : si(.72); const m = si(.45) ? 1 : si(.7) ? 2 : 3; let y0 = null;
    if (Number.isFinite(x) && si(.08)) { partes.push({ de: x, ha: x, ci: true, cd: true, k: 'q', a: 0, b: 0, c: ent(-1, 2) }); if (si(.5)) { ci = false; } else { x += ent(1, 2); continue; } }
    for (let i = 0; i < m; i++) {
      const fin = i === m - 1 && c === n - 1 && si(.4), ha = fin ? INF : (x === -INF ? ent(-1, 1) : x + ent(1, 3)), cd = ha === INF ? false : i === m - 1 ? si(.72) : si(.5);
      const u = rnd(); let t = { de: x, ha, ci, cd, k: 'q', a: 0, b: 0, c: 0 };
      if (u < .4) { t.a = si(.75) ? 1 : -1; t.b = 2 * ent(-2, 2); } else if (u < .72) t.b = ent(-2, 2); else if (u < .82) { t.k = 'e'; t.a = si(.8) ? 1 : -1; t.b = si(.5) ? 1 : -1; } else if (u < .88 && x >= 0) { t.k = 'i'; t.a = si(.8) ? 1 : -1; } 
      if (t.k === 'i' && x === 0) { t.ci = false; }
      if (y0 !== null && si(.8) && Number.isFinite(x) && !(t.k === 'i' && x === 0)) t.c = Math.round((y0 - valor({ ...t, c: 0 }, x)) * 1e9) / 1e9; else t.c = ent(-1, 2);
      partes.push(t); if (ha === INF) return partes; y0 = valor(t, ha); ci = !cd; x = ha;
      if (si(.06) && !cd && i < m - 1) { partes.push({ de: x, ha: x, ci: true, cd: true, k: 'q', a: 0, b: 0, c: ent(-1, 2) }); ci = false; }
    }
    x += ent(1, 2);
  }
  return partes;
}
export const complejidad = T => T.length * 3 + T.reduce((s, t) => s + (t.k === 'q' ? Math.abs(t.a) * 1.2 + Math.min(3, Math.abs(t.b)) * .5 + (Number.isInteger(t.c) ? Math.abs(t.c) * .4 : 3) : 2.5), 0);
