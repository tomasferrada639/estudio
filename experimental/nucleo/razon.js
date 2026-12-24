// Estructura de las demostraciones. Una demostración es un grafo sin ciclos cuyos nodos son hipótesis, pasos y conclusión.
const REF = /@(?:def\.)?(\w+)/g;
export function lee(txt) { // formato de saber/anota
  const D = { H: [], C: null, E: '', I: '', P: [], X: {}, V: {}, ALT: [], M: [] };
  for (const l of txt.split('\n')) {
    const s = l.trim(); if (!s) continue; const c = s.split(/\s\|\s/); let m;
    if (m = /^H (\w)$/.exec(c[0])) D.H.push({ id: m[1], t: c[1], c: (c[2] || '').trim() });
    else if (c[0] === 'C') D.C = { t: c[1], c: (c[2] || '').trim() };
    else if (m = /^E (.*)/.exec(s)) D.E = m[1]; else if (m = /^I (.*)/.exec(s)) D.I = m[1];
    else if (m = /^([XV]) (\w)$/.exec(c[0])) D[m[1]][m[2]] = c.slice(1).join(' | ');
    else if (m = /^ALT (.*)/.exec(c[0])) D.ALT.push({ titulo: m[1], t: c[1] || '', nota: c[2] || '' });
    else if (m = /^M (\w+)$/.exec(c[0])) D.M.push({ n: m[1], t: c[1], por: c[2] || '' });
    else if (m = /^(\d+)([*!~]*)\s*<\s*(.*)$/.exec(c[0])) { const [por, aviso] = (c[2] || '').split(/\s*!!\s*/), refs = [...new Set([...(m[3] + ' ' + c[1] + ' ' + por).matchAll(REF)].map(r => r[1]))]; D.P.push({ id: m[1], clave: m[2].includes('*'), delicado: m[2].includes('!'), rutina: m[2].includes('~'), dep: m[3].split(',').map(x => x.trim()).filter(x => x && x[0] !== '@' && x !== '-'), refs, t: c[1], por: por || '', aviso: aviso || '' }); }
  }
  return completa(D);
}
// Agrega los pasos finales, de los que depende la conclusión
export function completa(D) { const usados = new Set(D.P.flatMap(p => p.dep)); D.finales = D.C?.dep || D.P.filter(p => !usados.has(p.id)).map(p => p.id); return D; }
const porId = D => new Map([...D.H.map(h => [h.id, { ...h, dep: [], hip: true }]), ...D.P.map(p => [p.id, p])]);
export function atras(D, ini) { const N = porId(D), S = new Set(), q = [...ini]; while (q.length) { const x = q.pop(); if (S.has(x) || !N.has(x)) continue; S.add(x); q.push(...N.get(x).dep); } return S; }
export function adelante(D, ini) { const S = new Set(ini); let c = true; while (c) { c = false; for (const p of D.P) if (!S.has(p.id) && p.dep.some(d => S.has(d))) { S.add(p.id); c = true; } } return S; }

export function autopsia(D) {
  const N = porId(D), usa = atras(D, D.finales), nivel = {}, prof = x => nivel[x] ??= N.get(x)?.dep.length ? 1 + Math.max(...N.get(x).dep.filter(d => N.has(d)).map(prof), 0) : 0; D.P.forEach(p => prof(p.id)); D.H.forEach(h => nivel[h.id] = 0);
  const sobranH = D.H.filter(h => !usa.has(h.id)).map(h => h.id), sobranP = D.P.filter(p => !usa.has(p.id)).map(p => p.id);
  // citas directas que ya llegan por otro paso
  const redund = []; for (const p of D.P) for (const d of p.dep) { const otros = p.dep.filter(x => x !== d); if (N.has(d) && atras(D, otros).has(d) && !otros.includes(d)) redund.push({ de: d, a: p.id }); }
  // cuellos de botella: pasos por los que pasa todo camino de las hipótesis a la conclusión
  const cuello = D.P.filter(p => usa.has(p.id)).filter(p => { const S = new Set(), q = [...D.finales].filter(x => x !== p.id); while (q.length) { const x = q.pop(); if (S.has(x)) continue; S.add(x); for (const d of N.get(x)?.dep || []) if (d !== p.id) q.push(d); } return !D.H.some(h => S.has(h.id)) || D.finales.length === 1 && D.finales[0] === p.id; }).map(p => p.id);
  const peso = {}; for (const p of [...D.H, ...D.P]) peso[p.id] = adelante(D, [p.id]).size - 1;
  // hipótesis que entran juntas en un mismo paso
  const primera = {}; for (const h of D.H) primera[h.id] = D.P.filter(p => p.dep.includes(h.id)).map(p => p.id);
  const saltos = D.P.filter(p => p.delicado || p.aviso || (!p.por && !p.refs.length && !p.rutina) || p.dep.length > 3).map(p => ({ id: p.id, por: p.aviso ? 'advertencia' : p.delicado ? 'paso delicado' : !p.por ? 'sin justificación escrita' : 'reúne muchas premisas' }));
  const ancho = {}; Object.entries(nivel).forEach(([, v]) => ancho[v] = (ancho[v] || 0) + 1);
  return { nivel, prof: Math.max(0, ...Object.values(nivel)), ancho: Math.max(...Object.values(ancho)), usa, sobranH, sobranP, redund, cuello, peso, primera, saltos, refs: [...new Set(D.P.flatMap(p => p.refs))] };
}
// Versión breve. Cada paso de rutina que sólo sirve a otro paso se une a él
export function condensa(D) {
  const P = D.P.map(p => ({ ...p, dep: [...p.dep], junto: [] })), consumo = id => P.filter(p => p.dep.includes(id)); let cambia = true;
  while (cambia) { cambia = false; for (const p of P) { if (p.clave || p.delicado || p.aviso || D.finales.includes(p.id)) continue; const c = consumo(p.id); if (c.length !== 1 || !(p.rutina || p.dep.length <= 1) || c[0].junto.length > 1) continue; const s = c[0]; s.dep = [...new Set([...s.dep.filter(d => d !== p.id), ...p.dep])]; s.junto = [...p.junto, p, ...s.junto]; s.refs = [...new Set([...p.refs, ...s.refs])]; P.splice(P.indexOf(p), 1); cambia = true; break; } }
  return { ...D, P };
}
// Efecto de quitar hipótesis o de rechazar pasos. Devuelve qué queda en pie
export function quita(D, fuera, negados = []) { const F = new Set(fuera), mal = new Set(negados), est = {}; D.H.forEach(h => est[h.id] = F.has(h.id) ? 'quitada' : 'vale'); let c = true; D.P.forEach(p => est[p.id] = mal.has(p.id) ? 'negado' : 'vale'); while (c) { c = false; for (const p of D.P) if (est[p.id] === 'vale' && p.dep.some(d => est[d] && est[d] !== 'vale')) { est[p.id] = 'cae'; c = true; } } const directos = D.P.filter(p => est[p.id] === 'cae' && p.dep.some(d => F.has(d) || mal.has(d))).map(p => p.id); return { est, directos, queda: D.P.filter(p => est[p.id] === 'vale').map(p => p.id), conclusion: D.finales.every(f => est[f] === 'vale') ? 'vale' : 'cae' }; }
// Firma de la estructura, para comparar demostraciones
export function firma(D) { const a = autopsia(D), u = D.finales.length, r = D.P.filter(p => p.dep.length > 1).length; return { E: D.E, prof: a.prof, ancho: a.ancho, pasos: D.P.length, finales: u, uniones: r, claves: D.P.filter(p => p.clave).length, vec: [a.prof / 6, a.ancho / 5, D.P.length / 8, u / 3, r / 5] }; }
export const parecido = (f, g) => (f.E && f.E === g.E ? .55 : 0) + .45 * (1 - Math.min(1, Math.hypot(...f.vec.map((x, i) => x - g.vec[i])) / 1.2));
// Orden de lectura en renglones por nivel, para dibujar
export function capas(D, a = autopsia(D)) { const L = []; for (const x of [...D.H, ...D.P]) (L[a.nivel[x.id]] ||= []).push(x.id); return L.filter(Boolean); }
