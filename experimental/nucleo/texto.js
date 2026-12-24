// Del marcado del curso a HTML. Acepta $…$, $$…$$ {etiqueta}, *énfasis*, listas, @referencias y bloques de tabla simples
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const util = { titulo: id => id, existe: () => false, eq: () => null }; // la app completa estas funciones con el gemelo
const cache = new Map();
export function mate(t, bloque = false) { const k = (bloque ? '#' : '') + t; let h = cache.get(k); if (h) return h; try { h = globalThis.katex.renderToString(t, { displayMode: bloque, throwOnError: false, strict: false, trust: false }); } catch { h = `<code>${esc(t)}</code>`; } if (cache.size > 6000) cache.clear(); cache.set(k, h); return h; }
export function linea(s) { // una línea con fórmulas y referencias
  const g = []; const pon = h => { g.push(h); return `\u0001${g.length - 1}\u0002`; };
  let t = String(s ?? '').replace(/\$\$([\s\S]+?)\$\$(?:\s*\{(\w+)\})?/g, (_, f) => pon(`<span class="bloque">${mate(f.trim(), true)}</span>`)).replace(/\$([^$]+)\$([.,;:)?]*)/g, (_, f, p) => pon(p ? `<span class="nb">${mate(f)}${p}</span>` : mate(f)));
  t = esc(t).replace(/@eq:(\w+)/g, (_, e) => { const n = util.eq(e); return n ? pon(`<a class="ref" role="button" tabindex="0" data-ir="${n}">la fórmula de ${esc(util.titulo(n))}</a>`) : 'la fórmula indicada'; }).replace(/@(?:def\.)?([a-zA-Z]\w*)/g, (_, e) => util.existe(e) ? pon(`<a class="ref" role="button" tabindex="0" data-ir="${e}">${esc(util.titulo(e))}</a>`) : e);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>').replace(/«/g, '«').replace(/`([^`]+)`/g, '<code>$1</code>');
  let u; do { u = t; t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => g[i]); } while (u !== t); return t;
}
export function parrafos(txt) { // varios párrafos y listas
  const B = [], src = String(txt ?? '').replace(/\$\$([\s\S]+?)\$\$(?:\s*\{(\w+)\})?/g, (_, f) => { B.push(`<div class="formula">${mate(f.trim(), true)}</div>`); return `\n\u0003${B.length - 1}\u0004\n`; });
  let h = '', lista = null; const cierra = () => { if (lista) { h += `</${lista}>`; lista = null; } }; let p = []; const suelta = () => { if (p.length) { h += `<p>${linea(p.join(' '))}</p>`; p = []; } };
  for (const l of src.split('\n')) { const s = l.trim(); let m; if (!s) { suelta(); cierra(); } else if (m = /^\u0003(\d+)\u0004$/.exec(s)) { suelta(); if (lista) h += `<li class="sig">${B[m[1]]}</li>`; else h += B[m[1]]; } else if (m = /^(\d+)\.\s+(.*)/.exec(s)) { suelta(); if (lista !== 'ol') { cierra(); h += '<ol>'; lista = 'ol'; } h += `<li>${linea(m[2])}</li>`; } else if (m = /^[-*]\s+(.*)/.exec(s)) { suelta(); if (lista !== 'ul') { cierra(); h += '<ul>'; lista = 'ul'; } h += `<li>${linea(m[1])}</li>`; } else if (/^\|/.test(s)) { suelta(); cierra(); h += `<p class="fila">${linea(s.replace(/^\||\|$/g, '').split('|').join(' · '))}</p>`; } else { if (lista) cierra(); p.push(s); } }
  suelta(); cierra(); return h;
}
export const plano = s => String(s ?? '').replace(/\$\$?/g, '').replace(/\\(?:mathbb|mathcal|operatorname|text|mathrm)\{([^}]*)\}/g, '$1').replace(/\\(?:le|leq)\b/g, '≤').replace(/\\(?:ge|geq)\b/g, '≥').replace(/\\to\b/g, '→').replace(/\\in\b/g, '∈').replace(/\\nabla/g, '∇').replace(/\\lambda/g, 'λ').replace(/\\infty/g, '∞').replace(/\\cdot/g, '·').replace(/\\top/g, 'ᵀ').replace(/\\[,;! ]/g, ' ').replace(/\\([a-zA-Z]+)/g, '$1').replace(/[{}]/g, '').replace(/@(?:def\.)?(\w+)/g, (_, e) => util.titulo(e)).replace(/\*/g, '');
export { esc };
