// Compilador matemático. Convierte una demostración escrita en español (con fórmulas $…$) en un grafo de razonamiento.
// Trabaja con reglas del lenguaje, seguimiento de símbolos, el grafo del curso y el motor lógico. No usa modelos de lenguaje.
import { normal, literales, universoDe, LEXICO } from '../saber/lexico.js'; import { completa, atras } from './razon.js'; import { deduce, decide, minimos, cierre, neg, atomo } from './motor.js'; import { lee as leeExpr, iguales, menor, variables, clave as claveExpr } from './expresion.js'; import { CONCEPTOS, ALIAS, quita } from './gemelo.js';
const MATE = /\$\$[\s\S]+?\$\$(?:\s*\{\w+\})?|\$[^$]+\$/g;
const COMUNES = new Set('mathbb R N Z Q le ge leq geq lt gt to in ne top cdot frac tfrac dfrac text left right big Big bigl bigr operatorname sum min max inf sup lim infty quad qquad dots cdots ldots begin end array sqrt int prod forall exists subset cup cap varnothing nabla partial mathcal T d ast bar hat tilde overline langle rangle Vert vert mid setminus iff implies Rightarrow longrightarrow succ succeq prec preceq approx equiv pm circ boldsymbol mathbf not neq sen cos ln log exp e det dim ker conv epi dom limits substack'.split(' '));
export function simbolos(t) { const S = new Set(); for (const m of String(t).matchAll(MATE)) { const f = m[0].replace(/^\$+|\$+(?:\s*\{\w+\})?$/g, '').replace(/\\(?:text|operatorname|mathrm)\{[^}]*\}/g, ' '); for (const x of f.matchAll(/\\?([a-zA-Z]+)(\^\*|\^\{\*\})?/g)) { const w = x[1]; if (COMUNES.has(w)) continue; if (x[0][0] === '\\') S.add('\\' + w + (x[2] ? '*' : '')); else if (w.length <= 3) for (const c of w) !COMUNES.has(c) && S.add(c + (x[2] && c === w.at(-1) ? '*' : '')); } } return S; }
// corta en oraciones y, dentro de ellas, en afirmaciones, sin tocar las fórmulas
export function oraciones(txt) {
  const g = [], T = String(txt).replace(/^\s*\d+[.)]\s+/gm, m => '\n\n').replace(MATE, m => { g.push(m); return `\u0001${g.length - 1}\u0002`; }).replace(/\n\s*\n/g, ' ¶ ').replace(/\n/g, ' ');
  const pon = s => s.replace(/\u0001(\d+)\u0002/g, (_, i) => g[i]).replace(/\s+/g, ' ').trim(); const O = [];
  for (const par of T.split('¶')) for (let s of par.split(/(?<=[.;?!])\s+(?=[A-ZÁÉÍÓÚÑ¿\u0001(])|(?<=\u0002)\s+(?=(?:Luego|Entonces|Por lo tanto|Como|Así|Sea|Además|En efecto|Finalmente)\b)/)) { s = s.trim(); if (s) O.push(s); }
  return O.map(s => ({ s: pon(s), partes: afirma(s).map(p => ({ ...p, t: pon(p.t) })).filter(p => p.t.replace(/[^\wáéíóúñ$\\]/gi, '').length > 1) }));
}
const CONECTA = /(?:^|[,;:]?\s+)(por lo tanto|por lo que|por ende|por consiguiente|en consecuencia|de modo que|de manera que|de donde|as[ií] que|as[ií]|luego|entonces|lo que implica|lo cual implica|esto implica que|lo que da|lo que prueba|lo que contradice|lo cual contradice|y se concluye que|se concluye que|se sigue que|resulta que|se deduce que)(?=[\s,])/i;
const CAUSA = /[,;]?\s+(porque|ya que|pues|puesto que|dado que|debido a que|por ser|gracias a)\s+/i;
function afirma(s) { // [{t, rol, conector}]
  const R = []; let resto = s.trim(), m;
  if (m = /^(Como|Dado que|Puesto que|Ya que|Al ser|Por ser|Porque)\s+([\s\S]+?),\s+([\s\S]+)$/i.exec(resto)) { // «Como A, B»
    const a = m[2], b = m[3]; R.push({ t: a, rol: 'premisa', con: m[1].toLowerCase() }); resto = b.replace(/^(?:entonces|se tiene que|se tiene)\s+/i, ''); const c = afirma(resto); if (c.length) { c[0].usaPremisa = R.length; c[0].con ||= 'como'; } return [...R, ...c]; }
  if (m = /^Si\s+([\s\S]+?),\s*(?:entonces\s+)?([\s\S]+)$/i.exec(resto)) { R.push({ t: m[1], rol: 'caso', con: 'si' }); const c = afirma(m[2]); if (c.length) { c[0].usaPremisa = 1; c[0].con ||= 'si'; } return [...R, ...c]; }
  if ((m = CONECTA.exec(resto)) && m.index > 8) { const a = resto.slice(0, m.index), b = resto.slice(m.index + m[0].length); const c = afirma(a), d = afirma(b); if (d.length) { d[0].con = m[1].toLowerCase(); d[0].sigue = true; } return [...c, ...d]; }
  if (m = /^(Por lo tanto|Por consiguiente|En consecuencia|Luego|Entonces|As[ií]|De aqu[ií]|Se sigue que|Se concluye que|Finalmente|Por [^,$]{3,60})(?:,|\s)\s*([\s\S]+)$/i.exec(resto)) { const conector = m[1], c = afirma(m[2]); if (c.length) { if (/^por (?!lo tanto|consig)/i.test(conector)) { c[0].porque = conector; c[0].con ||= 'por'; } else { c[0].con = conector.toLowerCase(); c[0].sigue = true; } } return c; }
  if ((m = CAUSA.exec(resto)) && m.index > 8) { const a = resto.slice(0, m.index), b = resto.slice(m.index + m[0].length); const c = afirma(a); if (c.length) { c.at(-1).porque = b.replace(/[.;]$/, ''); } return c; }
  return [{ t: resto, rol: '' }];
}
const rolDe = t => /^(?:sea|sean|considere|considerem|tome|tomemos|fije|fijemos|elija|escoja|defina|definimos|se define|se toma|se elige|se fija|denote|denotemos|escriba|ponga|dado|dada|dados)\b/i.test(t) ? 'elige' : /^(?:suponga|supong|asuma|asumamos|se supone|por contradicci|por absurdo|si no\b)/i.test(t) ? 'supone' : /^(?:se (?:probar|demostrar|ver[aá]|mostrar)|hay que|basta|falta|queda por|quiero|queremos|probemos|veamos|para (?:probar|demostrar|ver))/i.test(t) ? 'meta' : '';
// nombres propios con que se citan resultados
const APODOS = [[/weierstrass/, 'weierstrass'], [/farkas/, 'farkas'], [/dualidad debil/, 'debil'], [/dualidad fuerte/, 'fuerte'], [/holgura complementaria/, 'holgura'], [/hiperplano separador|teorema de separacion/, 'separa'], [/hiperplano soporte|de soporte/, 'soporte'], [/(?:teorema|condiciones) (?:de )?kkt|karush/, 'kkt'], [/slater/, 'slater'], [/licq/, 'licq'], [/jensen/, 'jensen'], [/minimax|von neumann/, 'minimax'], [/bland/, 'bland'], [/flujo maximo y (?:el )?corte minimo|max.?flow/, 'mfmc'], [/edmonds/, 'edmonds'], [/\bhall\b/, 'hall'], [/totalmente unimodular/, 'unimodular'], [/bellman.?ford/, 'bf'], [/dijkstra/, 'dijkstra'], [/principio de optimalidad/, 'optimalidad'], [/ecuacion de bellman/, 'bellman'], [/desigualdad del gradiente|criterio de primer orden|condicion de primer orden/, 'primero'], [/criterio de segundo orden|condicion de segundo orden/, 'segundo'], [/condicion(?:es)? necesaria/, 'necesarias'], [/condicion(?:es)? suficiente/, 'suficiente'], [/coerciva? .{0,30}(?:alcanza|existe)/, 'coerciva'], [/teorema de representacion|minkowski/, 'represent'], [/no expansiva/, 'noexp'], [/meyer/, 'convx']];
// separa el enunciado en hipótesis y conclusión
export function enunciado(txt) {
  const t = String(txt).trim(); if (!t) return { H: [], C: null }; const O = oraciones(t), H = [], C = []; let vistoEntonces = false;
  for (const o of O) { let s = o.s.replace(/\.$/, ''); const g = []; const w = s.replace(MATE, m => { g.push(m); return `\u0001${g.length - 1}\u0002`; }), pon = x => x.replace(/\u0001(\d+)\u0002/g, (_, i) => g[i]).trim(); let m;
    if (m = /^(?:Si|Suponga que|Supongamos que|Sea|Sean)?\s*([\s\S]*?)[,]?\s+entonces\s+([\s\S]+)$/i.exec(w)) { trozo(m[1]).forEach(x => H.push(pon(x))); C.push(pon(m[2])); vistoEntonces = true; }
    else if (m = /^(?:Entonces|Luego|Demuestre que|Pruebe que|Se cumple que)[,]?\s+([\s\S]+)$/i.exec(w)) C.push(pon(m[1]));
    else if (/^(?:Sea|Sean|Suponga|Supongamos|Considere|Dado|Dada|Dados)\b/i.test(w)) trozo(w.replace(/^(?:Sea|Sean|Suponga(?:mos)?(?: que)?|Considere|Dad[oa]s?)\s+/i, '')).forEach(x => H.push(pon(x)));
    else if (m = /^(?:Todo|Toda|Un|Una|Cada)\s+([\s\S]+?)\s+(alcanza|tiene|admite|es|cumple|posee|se alcanza|converge|termina|no tiene|no es)\s+([\s\S]+)$/i.exec(w)) { trozo(m[1]).forEach(x => H.push(pon(x))); C.push(pon(m[2] + ' ' + m[3])); }
    else if (m = /^Si\s+([\s\S]+?),\s+([\s\S]+)$/i.exec(w)) { trozo(m[1]).forEach(x => H.push(pon(x))); C.push(pon(m[2])); } else C.push(pon(w)); }
  if (!C.length && H.length > 1) C.push(H.pop()); return { H, C: C.join('. ') || null, vistoEntonces };
}
const limpiaH = t => { const x = t.replace(/^(?:que|sea|sean|y)\s+/i, ''); return x[0] === '$' ? x : x[0].toUpperCase() + x.slice(1); };
const trozo = s => { const p = s.split(/,\s+(?:y\s+)?(?=(?:\u0001|sea|sean|con|donde|que|suponga|el|la|un|una|f\b))|\s+y\s+(?=(?:\u0001\d+\u0002\s+(?:es|son|un|una|no|convexo|cerrado)|sea|suponga|que|coerciv|continu|cerrad|acotad|convex|compact|se cumple|vale|hay|existe|tiene|el|la|los|las|no))|\s+(?=en (?:un|el)\s+(?:conjunto|convexo|compacto|cerrado|poliedro))/i).map(x => x.trim()).filter(Boolean); return p; };

export function compila({ enun = '', dem = '' }, G) {
  const E = enunciado(enun), H = E.H.map((t, i) => ({ id: 'abcdefghijklmnopq'[i], t: limpiaH(t), c: concepto(t), sim: simbolos(t) })), P = [], uid = elige(E, enun, dem);
  const reg = new Map(); H.forEach(h => h.sim.forEach(s => reg.has(s) || reg.set(s, h.id))); let n = 0, contra = null, ult = null; const O = oraciones(dem);
  const premisasDe = p => { const c = CONCEPTOS.filter(k => k.pat.test(p)).map(k => k.id), sp = simbolos(p), L = H.filter(h => { if (!h.c || !c.includes(h.c)) return false; const obj = [...h.sim].filter(y => /^[A-Zfgh]/.test(y)); return !obj.length || !sp.size || obj.some(y => sp.has(y)); }).map(h => h.id), x = mapaPrem(p); return x ? [...new Set([...L, x.id])] : L; };
  const mapaPrem = p => { // premisa citada: hipótesis o paso anterior con mayor parecido
    let r = null; const s = simbolos(p), w = palabras(p); for (const x of [...H, ...P]) { const y = x.sim, z = x.pal ||= palabras(x.t); let k = [...w].filter(a => z.has(a)).length * 1.4 + [...s].filter(a => y.has(a)).length * .6; const fm = formula(p); if (fm && formula(x.t).includes(fm)) k += 3; if (P.includes(x)) k += .15; if (k > 1.3 && (!r || k >= r.k)) r = { id: x.id, k }; } return r; };
  for (const o of O) { let premisas = []; for (const a of o.partes) {
      const t = a.t.replace(/[.;,]$/, '').replace(/^(?:que|se tiene que|se tiene|se cumple que)\s+/i, '');
      if (a.rol === 'premisa' || a.rol === 'caso') { const x = premisasDe(t); if (x.length && a.rol === 'premisa') { premisas.push(...x); continue; } const p = nuevo(t, a.rol === 'caso' ? 'caso' : 'afirma', a.con); if (a.rol === 'premisa') { enlaza(p, t, a, []); } P.push(p); premisas.push(p.id); ult = p; continue; }
      let rol = rolDe(t); if ((/contradicci|absurdo/i.test(t) || /contradice/i.test(a.con || '')) && rol !== 'supone') rol = 'cierra'; const p = nuevo(/contradice/i.test(a.con || '') ? 'Contradicción con que ' + t.replace(/^que /, '') : t, rol || 'afirma', a.con || ''); if (a.porque) p.por = a.porque.replace(/^por\s+/i, 'Por '); if (/^por (?:contradicci|absurdo)/i.test(t) || rol === 'supone') contra = p.id;
      enlaza(p, t + ' ' + (a.porque || ''), a, premisas); if (rol === 'cierra' && contra) p.dep.add(contra); P.push(p); if (rol !== 'meta') ult = p; premisas = a.usaPremisa ? [] : premisas; } }
  function nuevo(t, rol, con) { return { id: String(++n), t: t[0]?.toUpperCase() + t.slice(1), rol, con, dep: new Set(), refs: [], por: '', sim: simbolos(t), pal: palabras(t), razones: {} }; }
  function enlaza(p, todo, a, prem) {
    const dep = (id, porque) => { if (id && id !== p.id && !p.dep.has(id)) { p.dep.add(id); p.razones[id] = porque; } };
    for (const m of todo.matchAll(/@(?:def\.)?(\w+)/g)) if (G?.nodos.has(m[1]) && !p.refs.includes(m[1])) p.refs.push(m[1]); const s = normal(todo); for (const [re, id] of APODOS) if (re.test(s) && G?.nodos.has(id) && !p.refs.includes(id)) p.refs.push(id);
    prem.forEach(x => dep(x, 'es la premisa de la misma oración')); if (a.sigue && ult) dep(ult.id, `sigue al conector «${a.con}»`);
    if (a.porque) premisasDe(a.porque).forEach(x => dep(x, 'se cita en la justificación'));
    // conceptos de las hipótesis nombrados en este paso
    for (const h of H) { const k = CONCEPTOS.find(c => c.id === h.c); if (k && k.pat.test(todo) && !p.dep.has(h.id) && !(p.rol === 'meta')) dep(h.id, `menciona ${k.n.toLowerCase()}`); }
    // símbolos presentados antes
    if (p.rol !== 'meta') for (const y of p.sim) { const o = reg.get(y); if (o && !(H.some(h => h.id === o) && ['f', 'x', 'X', 'n'].includes(y))) dep(o, `usa ${y.length > 1 ? 'el símbolo' : 'el símbolo'} $${y.replace('*', '^*')}$, presentado ahí`); }
    // si nada lo sostiene, sigue al paso anterior
    if (!p.dep.size && ult && !['elige', 'supone', 'meta'].includes(p.rol)) dep(ult.id, 'continúa el argumento anterior'); for (const y of p.sim) if (!reg.has(y)) reg.set(y, p.id);
  }
  const D = { H: H.map(({ id, t, c }) => ({ id, t, c: nombreConcepto(c) })), C: { t: E.C || P.at(-1)?.t || '', c: '' }, E: tecnica(dem), I: '', P: P.map(p => ({ id: p.id, t: p.t, dep: [...p.dep], refs: p.refs, por: p.por, rol: p.rol, con: p.con, razones: p.razones, clave: false, delicado: false, rutina: false, aviso: '' })), X: {}, V: {}, ALT: [], M: [], propio: true, uid, enun, dem };
  poda(D); revisa(D, G); return completa(D);
}
function elige(E, enun, dem) { let r = null; for (const id of Object.keys(LEXICO)) { const h = new Set(literales(E.H.join('. ') || enun, id).map(x => x.l)), c = literales(E.C || '', id).map(x => x.l).filter(l => !h.has(l)), k = (normal(enun + ' ' + dem).match(new RegExp(LEXICO[id].clave.source, 'g')) || []).length, p = h.size + (c.length ? 3 : 0) + Math.min(4, k) * .5; if ((h.size || c.length) && (!r || p > r.p)) r = { id, p }; } return r?.id || universoDe(enun + ' ' + dem)?.id || null; }
const palabras = t => new Set((quita(String(t).replace(MATE, ' ')).match(/[a-z]{4,}/g) || []).filter(w => !/^(?:para|todo|toda|como|entonces|luego|tiene|tienen|existe|punto|sean|cual|esto|este|esta|donde|sobre|cada|cumple)$/.test(w)).map(w => w.replace(/(?:es|os|as|s|a|o|e)$/, ''))), formula = t => [...String(t).matchAll(MATE)].map(m => m[0].replace(/[$\s]/g, '')).filter(x => x.length > 4).join('|');
export function concepto(t) { let r = null; const s = String(t); for (const id of ['compacidad', 'fuerte', 'estricta', 'coercividad', 'calificacion', 'kktc', 'nodegeneracion', 'convexidad', 'continuidad', 'definida', 'lipschitz', 'hessiana', 'diferenciabilidad', 'cerrado', 'acotado', 'rango', 'integralidad', 'poliedro', 'optimalidad', 'factibilidad', 'novacio', 'linealidad']) { const c = CONCEPTOS.find(k => k.id === id); if (c.pat.test(s)) { r = id; break; } } return r; }
const nombreConcepto = id => CONCEPTOS.find(c => c.id === id)?.n.toLowerCase() || '';
export function tecnica(s) { const t = normal(s); return /por contradiccion|por absurdo|contradice|contradiccion|imposible/.test(t) ? 'contradicción' : /induccion|paso inductivo|caso base/.test(t) ? 'inducción' : /reciproc|la otra implicacion|\bida\b|vuelta/.test(t) ? 'doble implicación' : /taylor/.test(t) ? 'Taylor' : /primer caso|segundo caso|en el caso|caso 1/.test(t) ? 'casos' : /subsucesion|sucesion minimizante/.test(t) ? 'sucesiones y compacidad' : /se define|defina|se construye|considere la funcion/.test(t) ? 'construcción' : 'directa'; }
// quita dependencias que ya llegan por otro camino, salvo las hipótesis citadas de manera explícita
function poda(D) { for (const p of D.P) p.dep = p.dep.filter(d => { if (!/símbolo/.test(p.razones[d] || '')) return true; const otros = p.dep.filter(x => x !== d); return !(D.P.some(q => q.id === d) && atras(D, otros).has(d)); }); }

// ---------- revisión con herramientas exactas
export function revisa(D, G) {
  const R = []; const uid = D.uid, U = uid && G?.universos?.[uid]; const dicho = new Map(); // literal → paso donde se afirma
  if (U) { for (const h of D.H) { h.lit = literales(h.t, uid).map(x => x.l); h.lit.forEach(l => dicho.has(l) || dicho.set(l, h.id)); } D.C.lit = literales(D.C.t, uid).map(x => x.l); }
  for (const p of D.P) { p.rev = []; const formulas = [...p.t.matchAll(MATE)].map(m => m[0].replace(/^\$+|\$+(?:\s*\{\w+\})?$/g, ''));
    for (const f of formulas) p.rev.push(...revisaFormula(f, D, p));
    if (U && p.rol !== 'meta') { const L = literales(p.t, uid); p.lit = L.map(x => x.l); const LH = literales(p.por || '', uid).map(x => x.l);
      if (p.rol === 'elige' || p.rol === 'supone' || p.rol === 'caso') { p.lit.forEach(l => dicho.has(l) || dicho.set(l, p.id)); continue; }
      const antes = [...dicho.keys()]; for (const l of p.lit) { if (dicho.has(l) || antes.includes(neg(l))) continue; const cit = [...new Set([...LH, ...p.dep.flatMap(d => [...D.H, ...D.P].find(x => x.id === d)?.lit || [])])].filter(x => x !== l); const a = cit.length ? decide(U, cit, l) : { estado: 'abierto' }, b = decide(U, antes, l);
        if (a.estado === 'demostrado') p.rev.push({ ok: true, lit: l, t: 'El motor lo deduce de las premisas citadas.', prueba: a.prueba, uid }); else if (b.estado === 'demostrado') { const m = minimos(U, antes, l)[0] || antes, falta = m.filter(x => !cit.includes(x)); p.rev.push({ ok: true, lit: l, implicita: falta, t: falta.length ? 'Es válido, pero usa sin decirlo ' + falta.map(x => frase(U, x)).join(' y ') + '.' : 'El motor lo deduce de lo anterior.', prueba: b.prueba, uid, dep: falta.map(x => dicho.get(x)).filter(Boolean) }); (p.rev.at(-1).dep || []).forEach(d => { if (d !== p.id && !p.dep.includes(d)) { p.dep.push(d); p.razones[d] = 'hipótesis implícita, encontrada por el motor'; } }); }
        else if (b.estado === 'refutado') p.rev.push({ ok: false, lit: l, t: 'No se sigue de lo que se ha dicho hasta aquí.', modelo: b.modelos[0], uid, sup: antes }); else if (b.estado === 'incompatible') p.rev.push({ ok: null, t: 'Lo supuesto hasta aquí es contradictorio, como corresponde en una demostración por contradicción.', uid }); }
      p.lit.forEach(l => dicho.has(l) || dicho.set(l, p.id)); } }
  if (U && D.C.lit?.length) { const sup = [...new Set(D.H.flatMap(h => h.lit || []))]; D.global = D.C.lit.filter(l => !sup.includes(l)).map(l => ({ lit: l, sup, uid, ...decide(U, sup, l) })); }
  return D;
}
const frase = (U, l) => `«${(l[0] === '-' ? U.atomos[atomo(l)].no : U.atomos[l].t)}»`;
// Identidades y desigualdades algebraicas de un paso. Sólo se afirma lo que se pudo decidir
export function revisaFormula(f, D, p) {
  const R = []; if (/\\(?:in|to|subset|forall|exists|begin|sum|int|lim|nabla|succ|prec|mid|cup|cap|min|max|inf|sup|cdots|dots|ldots|top|mathbb)\b|\\\||[<>]?\\{|'|\^\\\*|\^\*|_\{?[a-z]*k/.test(f)) return R; const c = f.replace(/\\left|\\right/g, '').split(/(\\leq?\b|\\geq?\b|<|>|=|\\ne(?:q)?\b)/).map(x => x.trim()); if (c.length < 3 || c.length % 2 === 0) return R;
  for (let i = 0; i + 2 < c.length; i += 2) { let a, b; try { a = leeExpr(c[i]); b = leeExpr(c[i + 2]); } catch { continue; } const op = c[i + 1], V = new Set([...variables(a), ...variables(b)]); if (!V.size && a.k !== 'n' && b.k !== 'n') continue; if (/^[a-zA-Z]$|^\\[a-z]+$/.test(c[i]) && op === '=') continue; const simplesolo = a.k === 'v' || b.k === 'v' || a.k === 'n' && b.k !== 'n' || b.k === 'n' && a.k !== 'n'; const T = `$${c[i]}${op} ${c[i + 2]}$`;
    if (op === '=') { const r = iguales(a, b); if (r.r === 'si') R.push({ ok: true, alg: true, t: `Identidad verificada, ${T}, por ${r.por}.` }); else if (r.r === 'parece') R.push({ ok: null, alg: true, t: `${T} coincide en ${r.n} puntos al azar. Es un indicio y no una demostración.` }); else if (r.r === 'no' && !simplesolo) R.push({ ok: null, alg: true, falla: true, t: `${T} no es una identidad. Con ${punto(r.punto)} el lado izquierdo vale ${num(r.x)} y el derecho ${num(r.y)}. Debe seguirse de una hipótesis o es un error.` }); }
    else if (/\\le|\\ge|<|>/.test(op) && !simplesolo) { const inv = /ge|>/.test(op), r = menor(inv ? b : a, inv ? a : b, { estricto: /<|>/.test(op) }); if (r.r === 'si') R.push({ ok: true, alg: true, t: `Desigualdad verificada, ${T}, porque la diferencia ${r.por.startsWith('es') ? r.por : 'se decide por ' + r.por}.` }); else if (r.r === 'no') R.push({ ok: null, alg: true, falla: true, t: `${T} no vale para todos los valores. Falla con ${punto(r.punto)}. Debe seguirse de una hipótesis o es un error.` }); } }
  return R;
}
export const num = x => { const v = Math.abs(x) < 1e-12 ? 0 : +(+x).toPrecision(5); return `$${String(v).replace('.', '{,}').replace(/e([+-]?\d+)/, '\\cdot10^{$1}').replace('^{+', '^{')}$`; };
export const punto = E => Object.entries(E).map(([k, v]) => `$${k}=${String(+(+v).toFixed(3)).replace('.', '{,}')}$`).join(', ');
// Convierte la estructura editable en texto numerado
export const aTexto = D => [...D.H.map(h => `(${h.id}) ${h.t}.`), ...D.P.map(p => `${p.id}. ${p.t}. [${[...p.dep, ...p.refs.map(r => '@' + r)].join(', ')}]`)].join('\n');
