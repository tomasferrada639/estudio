// Aritmética racional exacta y programación lineal sin errores de redondeo
const mcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export class Q {
  constructor(n, d = 1n) { if (d === 0n) throw Error('división por cero'); if (d < 0n) { n = -n; d = -d; } const g = mcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  static de(x) { if (x instanceof Q) return x; if (typeof x === 'bigint') return new Q(x); if (typeof x === 'number') { if (Number.isInteger(x)) return new Q(BigInt(x)); const s = x.toFixed(12).replace(/0+$/, ''), k = s.split('.')[1]?.length || 0; return new Q(BigInt(s.replace('.', '')), 10n ** BigInt(k)); } const s = String(x).trim().replace(',', '.').replace('−', '-'); const m = s.match(/^([+-]?\d*\.?\d+)\s*(?:\/\s*(\d*\.?\d+))?$/); if (!m) throw Error('número no reconocido: ' + x); const p = t => { const k = t.split('.')[1]?.length || 0; return new Q(BigInt(t.replace('.', '')), 10n ** BigInt(k)); }; return m[2] ? p(m[1]).div(p(m[2])) : p(m[1]); }
  mas(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); } menos(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  por(o) { return new Q(this.n * o.n, this.d * o.d); } div(o) { return new Q(this.n * o.d, this.d * o.n); } neg() { return new Q(-this.n, this.d); }
  get s() { return this.n > 0n ? 1 : this.n < 0n ? -1 : 0; } cmp(o) { const x = this.n * o.d - o.n * this.d; return x > 0n ? 1 : x < 0n ? -1 : 0; } eq(o) { return this.n === o.n && this.d === o.d; }
  get entero() { return this.d === 1n; } num() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
  tex() { return this.d === 1n ? String(this.n) : `${this.n < 0n ? '-' : ''}\\frac{${this.n < 0n ? -this.n : this.n}}{${this.d}}`; }
}
const O = new Q(0n), U = new Q(1n); export const q = Q.de;
export const punto = (a, b) => a.reduce((s, x, i) => s.mas(x.por(b[i])), O);

// Resuelve A z = b por eliminación. Devuelve null si no hay solución única
export function resuelve(A, b) {
  const n = A.length, M = A.map((f, i) => [...f, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; while (p < n && !M[p][c].s) p++; if (p === n) return null; [M[c], M[p]] = [M[p], M[c]]; const v = M[c][c]; M[c] = M[c].map(x => x.div(v)); for (let i = 0; i < n; i++) if (i !== c && M[i][c].s) { const k = M[i][c]; M[i] = M[i].map((x, j) => x.menos(k.por(M[c][j]))); } }
  return M.map(f => f[n]);
}
export function rango(A) { const M = A.map(f => [...f]); let r = 0; const n = M[0]?.length || 0; for (let c = 0; c < n && r < M.length; c++) { let p = r; while (p < M.length && !M[p][c].s) p++; if (p === M.length) continue; [M[r], M[p]] = [M[p], M[r]]; for (let i = r + 1; i < M.length; i++) if (M[i][c].s) { const k = M[i][c].div(M[r][c]); M[i] = M[i].map((x, j) => x.menos(k.por(M[r][j]))); } r++; } return r; }
export function det(A) { const M = A.map(f => [...f]), n = M.length; let d = U; for (let c = 0; c < n; c++) { let p = c; while (p < n && !M[p][c].s) p++; if (p === n) return O; if (p !== c) { [M[c], M[p]] = [M[p], M[c]]; d = d.neg(); } d = d.por(M[c][c]); for (let i = c + 1; i < n; i++) if (M[i][c].s) { const k = M[i][c].div(M[c][c]); for (let j = c; j < n; j++) M[i][j] = M[i][j].menos(k.por(M[c][j])); } } return d; }

// ¿fila a / a[j] es menor que fila b / b[j] en orden lexicográfico?
const menorLex = (a, b, j) => { for (let h = 0; h < a.length; h++) { const d = a[h].div(a[j]).cmp(b[h].div(b[j])); if (d) return d < 0; } return false; };
// Simplex de dos fases sobre min c·x, A x = b, x ≥ 0. regla: 'bland', 'dantzig' o 'lex' (entrada de Dantzig, salida lexicográfica)
export function simplexEstandar(A, b, c, { regla = 'bland', tope = 400, base0 = null } = {}) {
  const m = A.length, n = c.length; let T = A.map((f, i) => { const s = b[i].s < 0; return [s ? b[i].neg() : b[i], ...f.map(x => s ? x.neg() : x)]; });
  const signo = b.map(x => x.s < 0 ? -1 : 1), hist = []; let B, cic = false;
  const corre = (z, N, B, reg) => { const vistas = new Set(); for (let k = 0; k < tope; k++) {
      const cl = B.join(','); if (vistas.has(cl)) { cic = true; return 'cicla'; } vistas.add(cl);
      let j = -1; for (let i = 1; i <= N; i++) if (z[i].s < 0) { if (reg === 'bland') { j = i; break; } if (j < 0 || z[i].cmp(z[j]) < 0) j = i; } if (j < 0) return 'optimo';
      let l = -1, mejor = null; for (let i = 0; i < m; i++) if (T[i][j].s > 0) { const r = T[i][0].div(T[i][j]); const d = mejor === null ? -1 : r.cmp(mejor); if (d < 0 || (d === 0 && (reg === 'lex' ? menorLex(T[i], T[l], j) : B[i] < B[l]))) { l = i; mejor = r; } } if (l < 0) return { rayo: j };
      hist.push({ entra: j - 1, sale: B[l] - 1, paso: mejor, base: B.map(x => x - 1) }); piv(z, l, j); B[l] = j; } return 'tope'; };
  const piv = (z, l, j) => { const v = T[l][j]; T[l] = T[l].map(x => x.div(v)); for (let i = 0; i < m; i++) if (i !== l && T[i][j].s) { const k = T[i][j]; T[i] = T[i].map((x, h) => x.menos(k.por(T[l][h]))); } if (z[j].s) { const k = z[j]; for (let h = 0; h < z.length; h++) z[h] = z[h].menos(k.por(T[l][h])); } };
  let redund = [];
  if (base0) { B = base0.map(j => j + 1); const inv = B.map((j, i) => i); for (let i = 0; i < m; i++) { const z = Array(n + 1).fill(O); let f = i; while (f < m && !T[f][B[i]].s) f++; if (f === m) throw Error('base singular'); [T[i], T[f]] = [T[f], T[i]]; piv(z, i, B[i]); } }
  else {
    T = T.map((f, i) => [...f, ...Array(m).fill(O).map((_, k) => k === i ? U : O)]); B = T.map((_, i) => n + 1 + i);
    const z = Array(n + m + 1).fill(O).map((_, j) => T.reduce((s, f) => s.menos(f[j]), O)).map((x, j) => j > n ? O : x); const r = corre(z, n, B, 'bland'); if (z[0].s !== 0) return { estado: 'infactible', hist, fase: 1 };
    for (let i = 0; i < m; i++) if (B[i] > n) { let j = 1; while (j <= n && !T[i][j].s) j++; if (j <= n) { piv(z, i, j); B[i] = j; } else redund.push(i); }
  }
  const z = Array(T[0]?.length || n + 1).fill(O); for (let j = 1; j <= n; j++) z[j] = c[j - 1]; for (let i = 0; i < m; i++) if (B[i] <= n && z[B[i]].s) { const k = z[B[i]]; for (let h = 0; h < z.length; h++) z[h] = z[h].menos(k.por(T[i][h])); }
  const antes = hist.length, r = corre(z, n, B, regla), x = Array(n).fill(O); for (let i = 0; i < m; i++) if (B[i] <= n) x[B[i] - 1] = T[i][0];
  const base = B.map(j => j - 1), info = { x, base, hist, fase2: hist.length - antes, reducidos: z.slice(1, n + 1), costo: z[0].neg(), T, redund };
  if (r === 'cicla') return { estado: 'cicla', ...info }; if (r === 'tope') return { estado: 'tope', ...info };
  if (typeof r === 'object') { const d = Array(n).fill(O); d[r.rayo - 1] = U; for (let i = 0; i < m; i++) if (B[i] <= n) d[B[i] - 1] = T[i][r.rayo].neg(); return { estado: 'no acotado', rayo: d, ...info }; }
  // multiplicadores a partir de las columnas artificiales, corregidos por el signo de cada fila
  let p = null; if (!base0) p = signo.map((s, i) => { const v = z[n + 1 + i].neg(); return s < 0 ? v.neg() : v; });
  return { estado: 'optimo', p, ...info };
}
// Problema general. filas = [{a:[…], op:'>='|'<='|'=', b}], signos = '+' | '-' | 'l' por variable
export function lineal({ c, filas, signos, max = false }, op = {}) {
  const n = c.length; signos = signos || Array(n).fill('+'); const cq = c.map(q).map(x => max ? x.neg() : x), F = filas.map(f => ({ a: f.a.map(q), op: f.op, b: q(f.b) })), cols = [];
  signos.forEach((s, j) => { cols.push([j, s === '-' ? -1 : 1]); if (s === 'l') cols.push([j, -1]); }); const h = F.filter(f => f.op !== '=').length, A = [], b = []; let k = 0;
  for (const f of F) { const fila = cols.map(([j, s]) => s < 0 ? f.a[j].neg() : f.a[j]), H = Array(h).fill(O); if (f.op !== '=') H[k++] = f.op === '<=' ? U : U.neg(); A.push([...fila, ...H]); b.push(f.b); }
  const ce = [...cols.map(([j, s]) => s < 0 ? cq[j].neg() : cq[j]), ...Array(h).fill(O)]; const r = simplexEstandar(A, b, ce, op); const rec = v => { const x = Array(n).fill(O); cols.forEach(([j, s], i) => { x[j] = s < 0 ? x[j].menos(v[i]) : x[j].mas(v[i]); }); return x; };
  const S = { estado: r.estado, pivotes: r.hist.length, crudo: r }; if (r.x) { S.x = rec(r.x); S.costo = punto(c.map(q), S.x); } if (r.rayo) S.rayo = rec(r.rayo); if (r.p) S.p = max ? r.p.map(v => v.neg()) : r.p; return S;
}
// Dual según la tabla de la semana 5
export function dual({ c, filas, signos, max = false }) {
  signos = signos || c.map(() => '+'); const m = filas.length, A = filas.map(f => f.a);
  const sp = filas.map(f => f.op === '=' ? 'l' : (f.op === '>=') !== max ? '+' : '-'), F = c.map((cj, j) => ({ a: filas.map((_, i) => A[i][j]), op: signos[j] === 'l' ? '=' : (signos[j] === '+') !== max ? '<=' : '>=', b: cj }));
  return { c: filas.map(f => f.b), filas: F, signos: sp, max: !max };
}
const subconj = function* (n, k, s = 0, p = []) { if (p.length === k) { yield p; return; } for (let i = s; i < n; i++) yield* subconj(n, k, i + 1, [...p, i]); };
export { subconj };

// Propiedades exactas de min c·x en P = {A x ≥ b}, con pocas variables
export function propiedades(A, b, c) {
  const n = c.length, m = A.length, a = A.map(f => f.map(q)), B = b.map(q), C = c.map(q), lib = Array(n).fill('l'), filas = a.map((f, i) => ({ a: f, op: '>=', b: B[i] })), v = {};
  const L = (cc, ff = filas, max = false) => lineal({ c: cc, filas: ff, signos: lib, max }); const e = i => C.map((_, j) => j === i ? U : O);
  const r = L(C); v.nv = r.estado !== 'infactible'; v.fin = r.estado === 'optimo'; v.inf = r.estado !== 'no acotado'; v.sol = v.fin;
  v.aco = !v.nv || C.every((_, i) => L(e(i)).estado === 'optimo' && L(e(i), filas, true).estado === 'optimo');
  const rg = rango(a); v.rec = !v.nv || rg === n; v.ver = v.nv && rg === n; v.pos = C.every((_, j) => a.some((f, i) => !B[i].s && f.every((x, k) => k === j ? x.s > 0 : !x.s)));
  const D = dual({ c: C, filas, signos: lib }), d = lineal(D); v.dfa = d.estado !== 'infactible'; v.dsol = d.estado === 'optimo'; v.igu = v.sol && v.dsol && r.costo.eq(d.costo);
  // vértices
  const V = []; if (v.nv && rg === n) for (const I of subconj(m, n)) { const x = resuelve(I.map(i => a[i]), I.map(i => B[i])); if (!x) continue; if (a.every((f, i) => punto(f, x).cmp(B[i]) >= 0) && !V.some(y => y.x.every((t, k) => t.eq(x[k])))) V.push({ x, act: a.map((f, i) => i).filter(i => punto(a[i], x).eq(B[i])) }); }
  const opt = v.sol ? V.filter(y => punto(C, y.x).eq(r.costo)) : []; v.vsol = opt.length > 0; v.ndg = opt.some(y => y.act.length === n);
  if (v.sol) { const cara = [...filas, { a: C, op: '=', b: r.costo }]; v.pun = C.every((_, i) => { const x = L(e(i), cara), y = L(e(i), cara, true); return x.estado === 'optimo' && y.estado === 'optimo' && x.costo.eq(y.costo); }); } else v.pun = false;
  if (v.dsol) { const cara = [...D.filas, { a: D.c, op: '=', b: d.costo }], ej = j => D.c.map((_, k) => k === j ? U : O); v.dun = D.c.every((_, j) => { const x = lineal({ c: ej(j), filas: cara, signos: D.signos }), y = lineal({ c: ej(j), filas: cara, signos: D.signos, max: true }); return x.estado === 'optimo' && y.estado === 'optimo' && x.costo.eq(y.costo); }); } else v.dun = false;
  if (rg === n) { v.dnd = false; if (v.dsol) for (const I of subconj(m, n)) { const At = C.map((_, k) => I.map(i => a[i][k])), p = resuelve(At, C); if (p && p.every(t => t.s > 0) && punto(p, I.map(i => B[i])).eq(d.costo)) { v.dnd = true; break; } } }
  v.bint = B.every(x => x.entero); v.vint = V.every(y => y.x.every(t => t.entero)); v.tu = a.every(f => f.every(x => x.entero && x.n >= -1n && x.n <= 1n)); if (v.tu) for (let k = 2; k <= Math.min(m, n) && v.tu; k++) for (const I of subconj(m, k)) { for (const J of subconj(n, k)) { const t = det(I.map(i => J.map(j => a[i][j]))); if (!t.entero || t.n > 1n || t.n < -1n) { v.tu = false; break; } } if (!v.tu) break; }
  if (!v.sol) v.sint = false; else if (opt.some(y => y.x.every(t => t.entero))) v.sint = true; else if (n === 1) v.sint = v.pun ? false : undefined; else if (v.pun) v.sint = false; else { v.sint = undefined; const K = 12; ext: for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) { const x = [q(i), q(j)]; if (punto(C, x).eq(r.costo) && a.every((f, h) => punto(f, x).cmp(B[h]) >= 0)) { v.sint = true; break ext; } } if (v.sint === undefined && opt.length > 1) v.sint = false; }
  return { v, V, opt, r, d, D };
}
