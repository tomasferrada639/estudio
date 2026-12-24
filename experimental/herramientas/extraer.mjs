// Lee el taller de Optimización (sólo lectura) y escribe saber/curso.json, la copia propia que usa el laboratorio.
// Uso: node herramientas/extraer.mjs [ruta al index.html del taller]
import fs from 'node:fs'; import vm from 'node:vm';
const ruta = process.argv[2] || new URL('../../universidad/optimizacion/index.html', import.meta.url), h = fs.readFileSync(ruta, 'utf8');
const guiones = [...h.matchAll(/<script(?![^>]*(?:src|type=))[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1].replace(/<\\\/(script)/gi, '</$1'));
// el taller guarda sus datos en el objeto TI. Se ejecutan sólo los guiones de datos, en un contexto vacío y sin acceso a nada más
process.on('unhandledRejection', () => {}); // guiones de interfaz que no aplican aquí
const c = { console: { log() {} } }; vm.createContext(c);
for (const s of guiones) { if (!/\bTI\b/.test(s)) continue; try { vm.runInContext(s, c, { timeout: 20000 }); } catch { /* no es de datos */ } }
const TI = vm.runInContext('TI', c), nodos = [], problemas = [], semanas = [], eqs = {};
const TIPOS = new Set(['def', 'teo', 'prop', 'cor', 'lema', 'ej', 'obs', 'ar']);
for (let w = 1; w <= 16; w++) {
  const S = TI.sem[w]; semanas.push({ n: w, titulo: S.titulo, corto: S.corto, meta: S.meta });
  let sec = '', previo = null, k = 0; const L = TI.teo[w].split('\n');
  for (let i = 0; i < L.length; i++) {
    if (/^# /.test(L[i])) { sec = L[i].slice(2).trim(); previo = null; continue; }
    const m = /^:::(\w+)(?:\[(\w+)\])?\s*(.*)$/.exec(L[i]); if (!m || !m[1]) continue;
    const cuerpo = []; while (++i < L.length && L[i].trim() !== ':::') cuerpo.push(L[i]); const texto = cuerpo.join('\n').trim();
    for (const e of texto.matchAll(/\$\$\s*\{(\w+)\}/g)) eqs[e[1]] = previo && m[1] === 'dem' ? previo.id : m[2] || null;
    if (m[1] === 'dem') { if (previo) previo.dem = texto; continue; }
    if (!TIPOS.has(m[1])) continue; let id = m[2] || `s${w}n${++k}`; if (m[1] === 'ar') id = `${id}_${w}`; else if (nodos.some(x => x.id === id)) throw Error('identificador repetido ' + id); previo = { id, tipo: m[1], sem: w, sec, titulo: m[3].trim(), texto }; nodos.push(previo);
  }
  (TI.lib[w] || []).forEach((p, i) => problemas.push({ id: `p${w}-${i + 1}`, sem: w, fuente: p.f, niv: p.niv, texto: p.t, pistas: p.pistas || [], sol: p.sol || '' }));
}
const contra = TI.contra.map((x, i) => ({ id: `c${i + 1}`, sem: x.n, titulo: x.t, texto: x.d, muestra: x.r }));
const J = { curso: 'Optimización', origen: 'universidad/optimizacion', semanas, nodos, problemas, contra, eqs };
fs.writeFileSync(new URL('../saber/curso.json', import.meta.url), JSON.stringify(J));
const n = {}; nodos.forEach(x => n[x.tipo] = (n[x.tipo] || 0) + 1); console.log(n, 'demostraciones', nodos.filter(x => x.dem).length, 'problemas', problemas.length, 'contraejemplos', contra.length, 'KB', Math.round(JSON.stringify(J).length / 1024));
