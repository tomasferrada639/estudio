// Evaluador de pronunciación. Corre en un hilo aparte, dentro del equipo, y no envía la voz a ninguna parte
// Modelo NVIDIA NeMo FastConformer CTC multilingüe (CC BY 4.0), exportado por sherpa-onnx
let ses = null, TK = null, OK = null, POR = null, MAXL = 1;
const N = 512, HOP = 160, MEL = 80, BL = 2560;
const HANN = new Float64Array(N); for (let i = 0; i < 400; i++) HANN[56 + i] = .5 - .5 * Math.cos(2 * Math.PI * i / 399);
const FB = (() => { const f = x => x < 1000 ? x * 3 / 200 : 15 + Math.log(x / 1000) / (Math.log(6.4) / 27), g = z => z < 15 ? z * 200 / 3 : 1000 * Math.exp((z - 15) * Math.log(6.4) / 27), m = f(8000), p = Array.from({ length: MEL + 2 }, (_, i) => g(m * i / (MEL + 1))), R = []; for (let i = 0; i < MEL; i++) { const [a, b, c] = p.slice(i, i + 3), r = []; for (let q = 0; q <= N / 2; q++) { const h = q * 16000 / N, w = Math.max(0, Math.min((h - a) / (b - a), (c - h) / (c - b))) * 2 / (c - a); if (w > 0) r.push([q, w]); } R.push(r); } return R; })();
const COS = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), SIN = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
const INV = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r = r << 1 | i >> b & 1; return r; });
function fft(re, im) { for (let i = 0; i < N; i++) { const j = INV[i]; if (j > i) { const t = re[i]; re[i] = re[j]; re[j] = t; } } im.fill(0); for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = COS[k * st], d = SIN[k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
function rasgos(x) {
  const n = x.length + N, y = new Float64Array(n); y[N / 2] = x[0]; for (let i = 1; i < x.length; i++) y[N / 2 + i] = x[i] - .97 * x[i - 1];
  const T = 1 + Math.floor((n - N) / HOP), F = new Float32Array(MEL * T), re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < T; t++) { for (let i = 0; i < N; i++) re[i] = y[t * HOP + i] * HANN[i]; fft(re, im); for (let m = 0; m < MEL; m++) { let e = 0; for (const [q, w] of FB[m]) e += w * (re[q] * re[q] + im[q] * im[q]); F[m * T + t] = Math.log(e + 2 ** -24); } }
  for (let m = 0; m < MEL; m++) { let s = 0, v = 0; for (let t = 0; t < T; t++) s += F[m * T + t]; s /= T; for (let t = 0; t < T; t++) v += (F[m * T + t] - s) ** 2; v = Math.sqrt(v / Math.max(1, T - 1)) + 1e-5; for (let t = 0; t < T; t++) F[m * T + t] = (F[m * T + t] - s) / v; }
  return [F, T];
}
function fichas(t) { TK = t; OK = t.map(x => /^▁?[a-zA-ZàèéìíòóùúÀÈÉ'’.,?!]*$/.test(x) && x !== '<unk>'); POR = new Map(); t.forEach((x, k) => { if (!OK[k] || k === BL || k === 0) return; const s = x.toLowerCase().replace('’', "'").replace(/[.,?!]/g, ''); if (!s) return; if (!POR.has(s)) POR.set(s, []); POR.get(s).push(k); MAXL = Math.max(MAXL, s.length); }); }
const PUNT = () => PUNT.x ||= TK.map((x, k) => [x, k]).filter(([x]) => /^▁?[.,?!]$/.test(x)).map(([, k]) => k);
// Texto que se entendió, usando solo letras del italiano
function lee(L, T, V) { let o = '', p = -1, conf = 0, n = 0; for (let t = 0; t < T; t++) { let b = BL, m = L[t * V + BL]; for (let k = 0; k < BL; k++) if (OK[k] && L[t * V + k] > m) { m = L[t * V + k]; b = k; } if (b !== p && b !== BL) { o += TK[b]; conf += m; n++; } p = b; } return { texto: o.replace(/▁/g, ' ').trim(), conf: n ? conf / n : -9 }; }
// Alinea la frase esperada con el audio y compara, palabra por palabra, con lo mejor que se podría haber oído
function alinea(L, T, V, frase) {
  const w = frase.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-zà-ÿ' ]/g, ' ').replace(/' /g, "'").trim().split(/\s+/).filter(Boolean), s = w.map(x => '▁' + [...x].map(c => POR.has(c) ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('')).join(''), n = s.length, pal = []; { let i = -1; for (const c of s) { if (c === '▁') i++; pal.push(i); } }
  const E = [], des = Array.from({ length: n + 1 }, () => []); for (let i = 0; i < n; i++) for (let l = 1; l <= MAXL && i + l <= n; l++) { const z = s.slice(i, i + l), K = POR.get(z); if (K) { des[i].push(E.length); E.push([i, i + l, K]); } if (s[i] !== '▁') { const K3 = POR.get('▁' + z); if (K3) { des[i].push(E.length); E.push([i, i + l, K3]); } } if (s[i] === '▁' && l > 1) { const K2 = POR.get(z.slice(1)); if (K2) { des[i].push(E.length); E.push([i, i + l, K2]); } } }
  const S = n + 1 + E.length, INF = -1e9; let a = new Float64Array(S).fill(INF); const B = new Int32Array(S * T), Lb = new Float64Array(T), mej = new Float64Array(T), P = PUNT();
  for (let t = 0; t < T; t++) { let b = L[t * V + BL]; for (const k of P) b = Math.max(b, L[t * V + k]); Lb[t] = b; let m = b; for (let k = 0; k < BL; k++) if (OK[k] && L[t * V + k] > m) m = L[t * V + k]; mej[t] = m; }
  const em = (t, e) => { let m = INF; for (const k of E[e][2]) m = Math.max(m, L[t * V + k]); return m; };
  a[0] = Lb[0]; for (const e of des[0]) a[n + 1 + e] = em(0, e);
  for (let t = 1; t < T; t++) { const c = new Float64Array(S).fill(INF), pon = (d, o, v) => { if (v > c[d]) { c[d] = v; B[t * S + d] = o; } }; for (let i = 0; i <= n; i++) if (a[i] > INF / 2) { pon(i, i, a[i] + Lb[t]); for (const e of des[i]) pon(n + 1 + e, i, a[i] + em(t, e)); } for (let e = 0; e < E.length; e++) { const o = n + 1 + e, v = a[o]; if (v < INF / 2) continue; pon(o, o, v + em(t, e)); const j = E[e][1]; pon(j, o, v + Lb[t]); for (const f of des[j]) if (!E[f][2].some(k => E[e][2].includes(k))) pon(n + 1 + f, o, v + em(t, f)); } a = c; }
  let q = n, bv = a[n]; E.forEach((e, i) => { if (e[1] === n && a[n + 1 + i] > bv) { bv = a[n + 1 + i]; q = n + 1 + i; } }); if (bv < INF / 2) return w.map(p => ({ p, d: -20 }));
  const G = w.map(p => ({ p, s: 0, n: 0 })), ini = w.map(() => 1e9), fin = w.map(() => -1); for (let t = T - 1; t >= 0; t--) { if (q > n) { const e = E[q - n - 1], g = pal[e[0]], d = em(t, q - n - 1) - mej[t]; G[g].s += d; G[g].n++; ini[g] = Math.min(ini[g], t); fin[g] = Math.max(fin[g], t); } else { const g = pal[Math.min(q, n - 1)]; if (mej[t] - Lb[t] > .5) { G[g].s += Lb[t] - mej[t]; } } q = B[t * S + q]; }
  return G.map((g, i) => ({ p: g.p, d: g.n ? g.s / g.n : -20, i: ini[i], f: fin[i] }));
}
async function evalua(x, frase) { const [F, T] = rasgos(x), o = await ses.run({ audio_signal: new ort.Tensor('float32', F, [1, MEL, T]), length: new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1]) }), R = o[ses.outputNames[0]], [, t, V] = R.dims, L = R.data; const r = lee(L, t, V); if (frase) r.palabras = alinea(L, t, V, frase); return r; }
if (typeof module !== 'undefined') module.exports = { rasgos, fichas, evalua, pon: (s, o) => { ses = s; globalThis.ort = o; } };
else {
  importScripts('voz/ort.wasm.min.js'); ort.env.wasm.wasmPaths = new URL('voz/', self.location.href).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  onmessage = async ({ data: m }) => {
    try {
      if (m.k === 'carga') {
        const { partes, bytes, fichas: ft } = await (await fetch('voz/modelo.json')).json(); fichas(ft); const M = new Uint8Array(bytes); let o = 0;
        for (const p of partes) { const r = await fetch('voz/' + p); if (!r.ok) throw new Error('red'); const l = r.body.getReader(); for (; ;) { const { done, value } = await l.read(); if (done) break; M.set(value, o); o += value.length; postMessage({ k: 'avance', v: o, t: bytes }); } }
        postMessage({ k: 'armando' }); ses = await ort.InferenceSession.create(M, { executionProviders: ['wasm'], graphOptimizationLevel: 'basic', enableMemPattern: false }); postMessage({ k: 'listo' });
      }
      if (m.k === 'evalua') postMessage({ k: 'res', id: m.id, r: await evalua(m.x, m.frase) });
    } catch (e) { postMessage({ k: 'error', id: m.id, e: String(e && e.message || e) }); }
  };
}
