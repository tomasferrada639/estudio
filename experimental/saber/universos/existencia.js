// Universo «minimizar f en X». Las propiedades se deciden de manera exacta para funciones por trozos de una variable
import hallados from './hallados.js';
import { analiza, alAzar, describe, complejidad } from '../../nucleo/trozos.js';
const I = Infinity, q = (de, ha, ci, cd, a, b, c) => ({ de, ha, ci: !!ci, cd: !!cd, k: 'q', a, b, c }), e = (de, ha, ci, cd, a, b, c = 0) => ({ de, ha, ci: !!ci, cd: !!cd, k: 'e', a, b, c }), inv = (de, ha, ci, cd, a, c = 0) => ({ de, ha, ci: !!ci, cd: !!cd, k: 'i', a, c });
const uno = (id, T, nota) => { const d = describe(T); return { id, t: d.tex, nota, T, v: analiza(T).v, exacto: true }; };
const R = String.raw;

const U = {
  id: 'existencia', titulo: 'Minimizar una función en un conjunto', corto: 'Mínimos',
  escena: R`Se minimiza $f\colon X\to\mathbb R$ con $X\subset E$, donde $E$ es un espacio de Hilbert. Si la dimensión es finita, $E=\mathbb R^n$.`,
  grupos: [['Espacio y conjunto', ['fin', 'nv', 'cer', 'aco', 'com', 'xcv', 'abi', 'esp', 'pol']], ['Función', ['con', 'sci', 'coe', 'dif', 'cvx', 'est', 'fue', 'lin', 'inf']], ['Conclusiones', ['exi', 'uni', 'unq', 'lg', 'scv', 'crg']]],
  atomos: {
    fin: { t: 'El espacio tiene dimensión finita', c: 'dimensión finita', no: 'El espacio tiene dimensión infinita' },
    nv: { t: R`$X\ne\varnothing$`, c: 'no vacío', no: R`$X=\varnothing$` },
    cer: { t: '$X$ es cerrado', c: 'cerrado', no: '$X$ no es cerrado' },
    aco: { t: '$X$ es acotado', c: 'acotado', no: '$X$ no es acotado' },
    com: { t: '$X$ es compacto', c: 'compacidad', no: '$X$ no es compacto' },
    xcv: { t: '$X$ es convexo', c: 'convexidad del conjunto', no: '$X$ no es convexo' },
    abi: { t: '$X$ es abierto', c: 'abierto', no: '$X$ no es abierto' },
    esp: { t: '$X$ es todo el espacio', c: 'sin restricciones', no: '$X$ no es todo el espacio' },
    pol: { t: '$X$ es un poliedro', c: 'poliedro', no: '$X$ no es un poliedro' },
    con: { t: '$f$ es continua en $X$', c: 'continuidad', no: '$f$ no es continua' },
    sci: { t: '$f$ es semicontinua inferior', c: 'semicontinuidad inferior', no: '$f$ no es semicontinua inferior' },
    coe: { t: '$f$ es coerciva en $X$', c: 'coercividad', no: '$f$ no es coerciva' },
    dif: { t: R`$f$ es de clase $C^1$`, c: 'diferenciabilidad', no: R`$f$ no es de clase $C^1$` },
    cvx: { t: '$f$ es convexa', c: 'convexidad', no: '$f$ no es convexa' },
    est: { t: '$f$ es estrictamente convexa', c: 'convexidad estricta', no: '$f$ no es estrictamente convexa' },
    fue: { t: '$f$ es fuertemente convexa', c: 'convexidad fuerte', no: '$f$ no es fuertemente convexa' },
    lin: { t: '$f$ es afín y continua', c: 'linealidad', no: '$f$ no es afín' },
    inf: { t: '$f$ está acotada inferiormente en $X$', c: 'acotada inferiormente', no: '$f$ no está acotada inferiormente' },
    exi: { t: 'El mínimo se alcanza', c: 'existencia', fin: 1, no: 'El mínimo no se alcanza' },
    uni: { t: 'Hay a lo más una solución', c: 'unicidad', fin: 1, no: 'Hay más de una solución' },
    unq: { t: 'Hay exactamente una solución', c: 'existencia y unicidad', fin: 1, no: 'No hay exactamente una solución' },
    lg: { t: 'Todo mínimo local es global', c: 'mínimos globales', fin: 1, no: 'Hay un mínimo local que no es global' },
    scv: { t: 'El conjunto de soluciones es convexo', c: 'soluciones convexas', fin: 1, no: 'El conjunto de soluciones no es convexo' },
    crg: { t: 'Todo punto crítico es mínimo global', c: 'críticos globales', fin: 1, no: 'Hay un punto crítico que no es mínimo global' }
  },
  reglas: [
    { de: ['com'], da: 'cer', por: 'Un compacto es cerrado.' }, { de: ['com'], da: 'aco', por: 'Un compacto es acotado.' },
    { de: ['cer', 'aco', 'fin'], da: 'com', por: 'Heine–Borel. Sólo vale en dimensión finita.' },
    { de: ['con'], da: 'sci', por: 'Una función continua es semicontinua inferior.' }, { de: ['dif'], da: 'con', por: 'Una función diferenciable es continua.' },
    { de: ['fue'], da: 'est', por: R`El término $\frac m2\|x-y\|^2$ hace estricta la desigualdad.` }, { de: ['est'], da: 'cvx', por: 'La desigualdad estricta implica la otra.' },
    { de: ['cvx'], da: 'xcv', por: 'Una función convexa se define en un conjunto convexo.', ref: 'fconv' },
    { de: ['lin', 'xcv'], da: 'cvx', por: 'Una función afín cumple la desigualdad de la cuerda con igualdad.', ref: 'reglas' }, { de: ['lin'], da: 'dif', por: 'Una función afín y continua es su propia aproximación lineal.' },
    { de: ['pol'], da: 'cer', por: 'Un poliedro es intersección finita de semiespacios cerrados.', ref: 'poliedro' }, { de: ['pol'], da: 'xcv', por: 'Todo poliedro es convexo.', ref: 'convexos' },
    { de: ['esp'], da: 'cer', por: 'El espacio completo es cerrado.' }, { de: ['esp'], da: 'xcv', por: 'El espacio completo es convexo.' }, { de: ['esp'], da: 'nv', por: 'El espacio no es vacío.' }, { de: ['esp'], da: 'abi', por: 'El espacio completo es abierto.' },
    { de: ['esp'], da: 'pol', por: 'Es el poliedro sin restricciones.' }, { de: ['cer', 'abi', 'nv'], da: 'esp', por: 'El espacio es conexo, y los únicos conjuntos abiertos y cerrados son el vacío y el espacio.' }, { de: ['esp', 'aco'], da: null, por: 'Un espacio de dimensión positiva no es acotado.' },
    { de: ['aco'], da: 'coe', por: 'Si $X$ es acotado la condición de coercividad se cumple de manera vacía.' }, { de: ['lin', 'esp', 'coe'], da: null, por: R`Una función afín no tiende a $+\infty$ en sentidos opuestos.` },
    { de: ['nv', 'com', 'sci'], da: 'exi', por: 'Weierstrass, con semicontinuidad inferior.', ref: 'weierstrass' },
    { de: ['nv', 'cer', 'sci', 'coe', 'fin'], da: 'exi', por: 'Los conjuntos de nivel son compactos y se aplica Weierstrass.', ref: 'coerciva' },
    { de: ['cer', 'sci', 'coe', 'fin'], da: 'inf', por: 'Si $X$ no es vacío el mínimo se alcanza, y si es vacío no hay nada que acotar.', ref: 'coerciva' },
    { de: ['nv', 'pol', 'lin', 'inf', 'fin'], da: 'exi', por: 'En programación lineal un valor óptimo finito se alcanza.', ref: 'tricotomia' }, { de: ['nv', 'pol', 'lin', 'inf'], da: 'exi', ext: 1, por: 'También vale en dimensión infinita. El costo está en el espacio generado por los finitos vectores que definen el poliedro, y al pasar al cociente queda un problema de dimensión finita.', ref: 'farkas' },
    { de: ['nv', 'cer', 'cvx', 'sci', 'coe'], da: 'exi', ext: 1, por: 'En un espacio de Hilbert los cerrados, acotados y convexos son débilmente compactos y una función convexa semicontinua inferior lo es también para la topología débil.' },
    { de: ['fue', 'fin'], da: 'coe', por: R`La función está sobre una parábola $\ell(x)+\frac m2\|x-x_0\|^2$ que tiende a $+\infty$.`, ref: 'fconv' },
    { de: ['fue', 'sci'], da: 'coe', ext: 1, por: 'Una función convexa semicontinua inferior tiene un minorante afín continuo, y el término cuadrático lo domina lejos.' },
    { de: ['esp', 'lin', 'inf'], da: 'exi', por: 'Una función afín acotada inferiormente en todo el espacio es constante.' },
    { de: ['cvx', 'abi', 'fin'], da: 'con', ext: 1, por: 'En dimensión finita una función convexa es continua en el interior de su dominio.' },
    { de: ['exi'], da: 'nv', por: 'El mínimo es un punto de $X$.', ref: 'optimo' }, { de: ['exi'], da: 'inf', por: 'El valor mínimo es una cota inferior.', ref: 'optimo' },
    { de: ['cvx'], da: 'lg', por: 'Desde un punto que no es mínimo global se puede bajar de inmediato.', ref: 'localglobal' }, { de: ['cvx'], da: 'scv', por: 'Es un conjunto de nivel de una función convexa.', ref: 'localglobal' },
    { de: ['est'], da: 'uni', por: 'El punto medio de dos soluciones costaría menos.', ref: 'localglobal' }, { de: ['uni'], da: 'scv', por: 'El vacío y los conjuntos de un punto son convexos.' },
    { de: ['cvx'], da: 'crg', por: 'Donde el gradiente existe y es nulo, la tangente es una cota inferior constante.', ref: 'optconvexa' }, { de: ['lin'], da: 'crg', por: 'Si una función afín tiene un punto crítico, es constante.' },
    { de: ['abi', 'lin'], da: 'lg', por: 'En un abierto una función afín con un mínimo local es constante cerca de él, y por lo tanto en todas partes.' },
    { de: ['est', 'lin', 'nv'], da: 'exi', por: 'Sólo ocurre si $X$ tiene un único punto.' }, { de: ['-nv'], da: 'uni', por: 'Sin puntos no hay soluciones.' }, { de: ['-nv'], da: 'lg', por: 'Sin puntos no hay nada que verificar.' }, { de: ['-nv'], da: 'crg', por: 'Sin puntos no hay nada que verificar.' },
    { de: ['exi', 'uni'], da: 'unq', por: 'Existe una y no hay más.' }, { de: ['unq'], da: 'exi', por: 'Definición.' }, { de: ['unq'], da: 'uni', por: 'Definición.' }
  ],
  modelos: [
    uno('x2', [q(-I, I, 0, 0, 1, 0, 0)], 'El caso ideal. Todas las conclusiones se cumplen.'),
    uno('exp', [e(0, I, 1, 0, 1, -1)], 'El ínfimo es $0$ y las sucesiones minimizantes se van al infinito.'),
    uno('exptodo', [e(-I, I, 0, 0, 1, 1)], 'Estrictamente convexa, sin mínimo. La convexidad estricta da unicidad y no existencia.'),
    uno('recta', [q(-I, I, 0, 0, 0, 1, 0)], 'Una función lineal no constante no tiene mínimo en todo el espacio.'),
    uno('abierto', [q(0, 1, 0, 1, 0, 1, 0)], 'El candidato a mínimo es $0$, que no pertenece a $X$.'),
    uno('salto', [q(0, 0, 1, 1, 0, 0, 1), q(0, 1, 0, 1, 0, 1, 0)], 'En $0$ la función salta hacia arriba y el ínfimo queda sin alcanzar.'),
    uno('saltobueno', [q(0, 0, 1, 1, 0, 0, -1), q(0, 1, 0, 1, 0, 1, 0)], 'Salta hacia abajo. No es continua, es semicontinua inferior y el mínimo se alcanza.'),
    uno('hoyo', [q(-I, 0, 0, 0, 1, 0, 0), q(0, I, 0, 0, 1, 0, 0)], 'A $X$ le falta justo el punto donde estaría el mínimo.'),
    uno('hoyo2', [q(-I, 0, 0, 0, 1, 0, 0), q(0, 0, 1, 1, 0, 0, 1), q(0, I, 0, 0, 1, 0, 0)], 'Coerciva en un cerrado, pero con el valor cambiado en el mínimo.'),
    uno('pozos', [q(-I, 0, 0, 1, 1, 2, 0), q(0, I, 0, 0, 1, -4, 0)], 'Dos pozos de distinta profundidad. El de la izquierda es un mínimo local que no es global.'),
    uno('gemelos', [q(-I, 0, 0, 1, 1, 2, 0), q(0, I, 0, 0, 1, -2, 0)], 'Dos pozos iguales. El conjunto de soluciones es $\\{-1,1\\}$.'),
    uno('meseta', [q(-I, -1, 0, 1, 0, -1, -1), q(-1, 1, 0, 0, 0, 0, 0), q(1, I, 1, 0, 0, 1, -1)], 'Convexa con un intervalo completo de soluciones.'),
    uno('islas', [q(0, 1, 1, 1, 0, 1, 0), q(2, 3, 1, 1, 0, 1, 0)], '$2$ es mínimo local porque $X$ tiene dos partes.'),
    uno('parabolainv', [q(-1, 2, 1, 1, -1, 0, 0)], 'En $0$ la derivada es nula y hay un máximo. $-1$ es mínimo local y el global está en $2$.'),
    uno('valorabs', [q(-I, 0, 0, 1, 0, -1, 0), q(0, I, 0, 0, 0, 1, 0)], 'Convexa y coerciva, sin derivada en el mínimo.'),
    uno('inverso', [inv(0, I, 0, 0, 1)], 'Convexa y acotada inferiormente en un abierto, sin mínimo.'),
    uno('constante', [q(-I, I, 0, 0, 0, 0, 0)], 'Todos los puntos son solución.'),
    uno('saltox2', [q(0, 0, 1, 1, 0, 0, 1), q(0, I, 0, 0, 1, 0, 0)], 'Fuertemente convexa en un cerrado, con un salto hacia arriba en el borde.'),
    uno('doblesuave', [q(-I, -1, 0, 1, 1, 4, 4), q(-1, 1, 0, 0, -1, 0, 2), q(1, I, 1, 0, 1, -4, 4)], 'Dos pozos iguales unidos con derivada continua. El conjunto de soluciones es $\\{-2,2\\}$.'),
    uno('constantedos', [q(0, 1, 0, 0, 0, 0, 0), q(2, 3, 0, 0, 0, 0, 0)], 'Una constante en dos intervalos. Todos los puntos son solución y no forman un convexo.'),
    uno('pozossuaves', [q(-I, -1, 0, 1, 1, 4, 4), q(-1, 1, 0, 0, -1, 0, 2), q(1, I, 1, 0, .5, -3, 3.5)], 'De clase $C^1$ y coerciva, con un mínimo local en $-2$ que no es global.'),
    uno('vacio', [], 'Sin puntos factibles.'),
    uno('segmento', [q(0, 1, 1, 1, 0, 1, 0)], 'Un problema lineal en un poliedro acotado.'),
    uno('semirrecta', [q(0, I, 1, 0, 0, 1, 0)], 'Un problema lineal en un poliedro no acotado, con solución.'),
    uno('semirrecta2', [q(0, I, 1, 0, 0, -1, 0)], 'Un problema lineal no acotado.'),
    { id: 'bolaL2', t: R`$X$ la bola unitaria cerrada de $\ell^2$, $f(x)=(1-\|x\|^2)^2+\sum_k\frac{x_k^2}k$`, nota: R`En los vectores canónicos $f(e_k)=\frac1k\to0$, y $f>0$ siempre. $X$ es cerrado y acotado, pero no es compacto.`, v: { fin: false, nv: true, cer: true, aco: true, com: false, xcv: true, abi: false, esp: false, con: true, sci: true, coe: true, dif: true, cvx: false, est: false, fue: false, lin: false, inf: true, exi: false, uni: true, unq: false, scv: true } },
    { id: 'todoL2', t: R`$X=\ell^2$, $f(x)=(1-\|x\|^2)^2+\sum_k\frac{x_k^2}k$`, nota: R`Continua y coerciva en un cerrado, con ínfimo $0$ que no se alcanza. En dimensión infinita la coercividad no basta.`, v: { fin: false, nv: true, cer: true, aco: false, com: false, xcv: true, abi: true, esp: true, pol: true, con: true, sci: true, coe: true, dif: true, cvx: false, est: false, fue: false, lin: false, inf: true, exi: false, uni: true, unq: false, scv: true } },
    { id: 'norma2', t: R`$X=\ell^2$, $f(x)=\|x-a\|^2$`, nota: 'La convexidad compensa la falta de compacidad.', v: { fin: false, nv: true, cer: true, aco: false, com: false, xcv: true, abi: true, esp: true, pol: true, con: true, sci: true, coe: true, dif: true, cvx: true, est: true, fue: true, lin: false, inf: true, exi: true, uni: true, unq: true, lg: true, scv: true, crg: true } },
    { id: 'pesosL2', t: R`$X=\ell^2$, $f(x)=\sum_k\frac{(x_k-1)^2}{k^2}$`, nota: R`Convexa y continua. El único candidato es $(1,1,1,\dots)$, que no pertenece a $\ell^2$, y el ínfimo es $0$.`, v: { fin: false, nv: true, cer: true, aco: false, com: false, xcv: true, abi: true, esp: true, pol: true, con: true, sci: true, coe: false, dif: true, cvx: true, est: true, fue: false, lin: false, inf: true, exi: false, uni: true, unq: false, lg: true, scv: true, crg: true } },
    { id: 'discontinua', t: R`$X=\ell^2$, $f(x)=\|x\|^2+\ell(x)$ con $\ell$ lineal y no continua`, nota: R`En dimensión infinita hay funcionales lineales no acotados en la bola unitaria. $f$ es fuertemente convexa y no está acotada inferiormente.`, v: { fin: false, nv: true, cer: true, aco: false, com: false, xcv: true, abi: true, esp: true, pol: true, con: false, sci: false, coe: false, dif: false, cvx: true, est: true, fue: true, lin: false, inf: false, exi: false, uni: true, unq: false, lg: true, scv: true, crg: true } },
    { id: 'discontinua2', t: R`$X=\ell^2$, $f(x)=\|x\|^2+|\ell(x)-1|$ con $\ell$ lineal y no continua`, nota: R`Hay puntos tan cercanos a $0$ como se quiera con $\ell(x)=1$, luego el ínfimo es $0$ y no se alcanza.`, v: { fin: false, nv: true, cer: true, aco: false, com: false, xcv: true, abi: true, esp: true, pol: true, con: false, sci: false, coe: true, dif: false, cvx: true, est: true, fue: true, lin: false, inf: true, exi: false, uni: true, unq: false, lg: true, scv: true, crg: true } },
    { id: 'discolineal', t: R`$X=\{x\in\mathbb R^2:\|x\|\le1\}$, $f(x)=x_1$`, nota: 'Un convexo compacto que no es un poliedro.', v: { fin: true, nv: true, cer: true, aco: true, com: true, xcv: true, abi: false, esp: false, pol: false, con: true, sci: true, coe: true, dif: true, cvx: true, est: false, fue: false, lin: true, inf: true, exi: true, uni: true, unq: true, lg: true, scv: true, crg: true } },
    { id: 'hiperbola', t: R`$X=\{x\in\mathbb R^2:x_1x_2\ge1,\ x_1>0\}$, $f(x)=x_2$`, nota: 'Costo lineal acotado inferiormente en un convexo cerrado, sin mínimo. En un poliedro no puede ocurrir.', v: { fin: true, nv: true, cer: true, aco: false, com: false, xcv: true, abi: false, esp: false, pol: false, con: true, sci: true, coe: false, dif: true, cvx: true, est: false, fue: false, lin: true, inf: true, exi: false, uni: true, unq: false, lg: true, scv: true, crg: true } }
  ],
  // búsqueda automática. Prueba funciones por trozos al azar hasta encontrar una que cumpla los signos pedidos
  busca(cond, rnd, n = 4000) {
    let mejor = null, c0 = I, vistos = 0;
    for (let i = 0; i < n; i++) { const T = alAzar(rnd), v = analiza(T).v; vistos++; if (cond.every(l => l[0] === '-' ? v[l.slice(1)] === false : v[l] === true)) { const c = complejidad(T); if (c < c0) { c0 = c; mejor = T; } } }
    return { modelo: mejor && { ...uno('azar-' + Math.round(c0 * 100), mejor, 'Encontrado por búsqueda automática. Sus propiedades se decidieron de manera exacta.'), azar: true }, vistos };
  },
  puedeBuscar: ['fin'], ejemplos: 'funciones por trozos de una variable'
};
// una función representativa por cada combinación de propiedades hallada por herramientas/completar.mjs
const desc = L => L.map(([de, ha, ci, cd, k, a, b, c]) => ({ de: de === null ? -I : de, ha: ha === null ? I : ha, ci: !!ci, cd: !!cd, k, a, b, c }));
U.modelos.push(...hallados.existencia.map((L, i) => ({ ...uno('f' + (i + 1), desc(L), ''), hallado: true })));
export default U; export { uno };
