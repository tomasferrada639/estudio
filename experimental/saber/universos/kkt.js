// Universo «restricciones generales». Condiciones de KKT, calificación de restricciones y dualidad en un punto factible x*
const R = String.raw, B = (s, o) => { const r = {}; o.forEach((k, i) => r[k] = s[i] === '?' ? undefined : s[i] === '1'); return r; };
const O = ['cvx', 'dif', 'afr', 'sla', 'lic', 'mfc', 'so2', 'loc', 'glo', 'kkt', 'uni', 'fin', 'igu', 'dal'], m = (id, t, s, nota) => ({ id, t, nota, v: B(s.replace(/ /g, ''), O) });
export default {
  id: 'kkt', titulo: 'Restricciones, multiplicadores y dualidad', corto: 'KKT y dualidad',
  escena: R`Se minimiza $f(x)$ sujeto a $g_i(x)\le0$ y $h_j(x)=0$ en $\mathbb R^n$. El punto $x^*$ es factible.`,
  grupos: [['Funciones', ['cvx', 'dif', 'afr']], ['Restricciones', ['sla', 'lic', 'mfc']], ['Curvatura', ['so2']], ['Conclusiones', ['loc', 'glo', 'kkt', 'uni', 'fin', 'igu', 'dal']]],
  atomos: {
    cvx: { t: 'El problema es convexo', c: 'convexidad', no: 'El problema no es convexo' }, dif: { t: R`$f$, $g_i$ y $h_j$ son de clase $C^1$`, c: 'diferenciabilidad', no: 'Alguna función no es diferenciable' }, afr: { t: 'Todas las restricciones son afines', c: 'restricciones afines', no: 'Alguna restricción no es afín' },
    sla: { t: 'Se cumple la condición de Slater', c: 'Slater', no: 'No hay un punto de Slater' }, lic: { t: 'En $x^*$ los gradientes activos son linealmente independientes (LICQ)', c: 'LICQ', no: 'Los gradientes activos son dependientes' }, mfc: { t: 'En $x^*$ se cumple la condición de Mangasarian–Fromovitz (MFCQ)', c: 'MFCQ', no: 'En $x^*$ no se cumple MFCQ' },
    so2: { t: 'En $x^*$ se cumple la condición suficiente de segundo orden', c: 'segundo orden', no: 'En $x^*$ no se cumple la condición de segundo orden' },
    loc: { t: '$x^*$ es mínimo local', c: 'mínimo local', fin: 1, no: '$x^*$ no es mínimo local' }, glo: { t: '$x^*$ es mínimo global', c: 'mínimo global', fin: 1, no: '$x^*$ no es mínimo global' }, kkt: { t: '$x^*$ cumple KKT con algún multiplicador', c: 'KKT', fin: 1, no: '$x^*$ no cumple KKT' }, uni: { t: 'El multiplicador de $x^*$ existe y es único', c: 'unicidad del multiplicador', fin: 1, no: 'El multiplicador no es único o no existe' },
    fin: { t: 'El valor óptimo es finito', c: 'valor finito', fin: 1, no: 'El valor óptimo no es finito' }, igu: { t: 'No hay brecha de dualidad y el valor es finito', c: 'dualidad fuerte', fin: 1, no: 'Hay brecha o el valor no es finito' }, dal: { t: 'El dual alcanza su óptimo sin brecha', c: 'dual alcanzado', fin: 1, no: 'El dual no se alcanza o hay brecha' }
  },
  reglas: [
    { de: ['glo'], da: 'loc', por: 'Un mínimo global es mínimo en cada vecindad.' }, { de: ['glo'], da: 'fin', por: 'El valor es $f(x^*)$.' }, { de: ['cvx', 'loc'], da: 'glo', por: 'En un problema convexo todo mínimo local es global.', ref: 'localglobal' },
    { de: ['lic'], da: 'mfc', por: 'Con gradientes independientes se puede resolver $\\nabla g_i^\\top d=-1$ y $\\nabla h_j^\\top d=0$.' }, { de: ['loc', 'dif', 'mfc'], da: 'kkt', ext: 1, por: 'Teorema de KKT con MFCQ. En el curso se demuestra con LICQ.', ref: 'kkt' }, { de: ['loc', 'dif', 'lic'], da: 'kkt', por: 'Teorema de KKT.', ref: 'kkt' }, { de: ['loc', 'dif', 'afr'], da: 'kkt', ext: 1, por: 'Con restricciones afines las direcciones factibles son un cono poliédrico y basta el lema de Farkas.', ref: 'farkas' },
    { de: ['cvx', 'dif', 'kkt'], da: 'glo', por: 'En un problema convexo KKT es suficiente.', ref: 'kktconv' }, { de: ['cvx', 'dif', 'kkt'], da: 'dal', por: 'El multiplicador de KKT es óptimo del dual y la brecha es cero.', ref: 'kktequiv' }, { de: ['glo', 'dal', 'dif'], da: 'kkt', por: 'Si no hay brecha y el dual se alcanza, $x^*$ minimiza el lagrangiano y hay holgura complementaria.', ref: 'kktequiv' },
    { de: ['lic', 'kkt'], da: 'uni', por: 'La combinación de gradientes independientes que da $-\\nabla f$ es única.', ref: 'kkt' }, { de: ['uni'], da: 'kkt', por: 'El multiplicador existe.' }, { de: ['uni', 'dif'], da: 'mfc', ext: 1, por: 'Si MFCQ falla hay una combinación nula de gradientes activos, y sumarla al multiplicador entrega otro.' },
    { de: ['cvx', 'sla', 'fin'], da: 'dal', por: 'Teorema de Slater.', ref: 'slater' }, { de: ['dal'], da: 'igu', por: 'No hay brecha.' }, { de: ['igu'], da: 'fin', por: 'El valor común es finito.' }, { de: ['afr'], da: 'sla', por: 'La condición sólo pide desigualdad estricta en las restricciones no afines, y $x^*$ es factible.', ref: 'slaterdef' }, { de: ['cvx', 'dif', 'mfc'], da: 'sla', ext: 1, por: 'Avanzando un poco en la dirección de MFCQ las restricciones no afines quedan estrictas.' },
    { de: ['so2'], da: 'loc', por: 'Condición suficiente de segundo orden.', ref: 'segundoorden' }, { de: ['so2'], da: 'kkt', por: 'La condición incluye que $x^*$ cumpla KKT.', ref: 'segundoorden' }, { de: ['so2'], da: 'dif', por: 'La condición supone funciones de clase $C^2$.', ref: 'segundoorden' }, { de: ['kkt'], da: 'dif', por: 'KKT se escribe con gradientes.', ref: 'kktdef' }
  ],
  //                                                               cvx dif afr sla lic mfc so2 loc glo kkt uni fin igu dal
  modelos: [
    m('k1', R`$\min\ (x-2)^2$ sujeto a $x\le1$, en $x^*=1$`, '1111111 1111111', 'Todo funciona, con $\\lambda=2$.'),
    m('k2', R`$\min\ x$ sujeto a $x^2\le0$, en $x^*=0$`, '1100000 1100110', 'Es convexo y $0$ es solución. Como $\\nabla g(0)=0$, ningún $\\lambda$ cumple $1+0\\lambda=0$. El dual vale $0$ y no se alcanza.'),
    m('k3', R`$\min\ -x^2$ sujeto a $-1\le x\le2$, en $x^*=0$`, '0111110 0011100', 'KKT se cumple en un máximo local.'),
    m('k4', R`$\min\ -x^2$ sujeto a $-1\le x\le2$, en $x^*=2$`, '0111111 1111100', 'Es la solución, con $\\lambda=4$. La función dual vale $-\\infty$ y hay brecha.'),
    m('k5', R`$\min\ -x^2$ sujeto a $-1\le x\le2$, en $x^*=-1$`, '0111111 1011100', 'Mínimo local que no es global.'),
    m('k6', R`$\min\ -x$ sujeto a $x\le1$ y $2x\le2$, en $x^*=1$`, '1111011 1110111', 'La misma restricción está escrita dos veces. Sirve todo $\\lambda\\ge0$ con $\\lambda_1+2\\lambda_2=1$.'),
    m('k7', R`$\min\ e^{-x}$ sujeto a $x^2/y\le0$ con dominio $y>0$, en $(0,1)$`, '1100000 1100100', 'Es convexo, el óptimo vale $1$ y el dual vale $0$. Hay brecha porque falta Slater.'),
    m('k8', R`$\min\ -x$ sujeto a $y\le(1-x)^3$ y $y\ge0$, en $(1,0)$`, '0101000 1100100', 'Ejemplo de Kuhn y Tucker. La solución está en una cúspide y no hay multiplicadores.'),
    m('k9', R`$\min\ x^2$ sujeto a $x^2\le0$, en $x^*=0$`, '1100001 1110111', 'KKT se cumple aunque falle toda calificación, porque $\\nabla f(0)=0$.'),
    m('k10', R`$\min\ x^3$ sin restricciones, en $x^*=0$`, '0111110 0011000', 'Punto crítico que no es mínimo.'),
    m('k11', R`$\min\ x+y$ sujeto a $x^2+y^2=2$, en $(-1,-1)$`, '0100111 1111111', 'No es convexo y aun así no hay brecha. El dual es $-\\frac1{2\\nu}-2\\nu$, con máximo $-2$.'),
    m('k12', R`$\min\ |x|$ sin restricciones, en $x^*=0$`, '1011110 1100111', 'Falta el gradiente. La versión con subgradientes sí funciona.'),
    m('k13', R`$\min\ -x$ sin restricciones, en $x^*=0$`, '1111110 0000000', 'El valor óptimo es $-\\infty$.'),
    m('k14', R`$\min\ -y$ sujeto a $y+x^2\le0$ y $y+2x^2\le0$, en $(0,0)$`, '1101011 1110111', 'Los dos gradientes activos son iguales. Hay Slater y MFCQ, y el multiplicador no es único.'),
    m('k15', R`$\min\ x^4$ sin restricciones, en $x^*=0$`, '1111110 1111111', 'Es solución y la condición de segundo orden no la detecta, porque $f\'\'(0)=0$.'),
    m('k16', R`$\min\ x^2-x^4$ sujeto a $-2\le x\le2$, en $x^*=0$`, '0111111 1011100', 'Mínimo local estricto. El mínimo global vale $-12$ y está en $\\pm2$.'),
    m('k17', R`$\min\ x^2-x^3$ sin restricciones, en $x^*=0$`, '0111111 1011000', 'Mínimo local de una función no acotada inferiormente.'),
    m('k18', R`$\min\ x^2$ sujeto a $x\le0$ y $-x\le0$, en $x^*=0$`, '1111001 1110111', 'El conjunto factible es un punto, descrito con dos desigualdades afines. MFCQ falla y KKT se cumple.'),
    m('k19', R`$\min\ x$ sujeto a $x\ge0$ y $x\le1$, en $x^*=1$`, '1111110 0000111', 'El punto elegido no es solución.'),
    m('k20', R`$\min\ |x|$ sujeto a $-1\le x\le1$, en $x^*=1$`, '1011110 0000111', 'Sin gradiente y en un punto que no es solución.'),
    m('k21', R`$\min\ |x|$ sujeto a $x^2\le0$, en $x^*=0$`, '1000000 1100111', 'Convexo, sin gradiente y sin Slater. El dual se alcanza en $\\lambda=0$.'),
    m('k22', R`$\min\ -\sqrt{|x|}$ sujeto a $-1\le x\le1$, en $x^*=0$`, '0011110 0000100', 'Sin convexidad ni gradiente, en un máximo.'),
    m('k23', R`$\min\ \min(x^2,\,1+(x-3)^2-2)$ sin restricciones, en $x^*=0$`, '0011110 1000111', 'Mínimo local que no es global. Sin restricciones el dual coincide con el primal.'),
    m('k24', R`$\min\ -x-y$ sujeto a $x^2\le0$ y $y\le0$, en $(0,0)$`, '1100000 1100110', 'Convexo, sin Slater y sin multiplicadores. El dual vale $\\sup_{\\lambda}-\\frac1{4\\lambda}=0$ y no se alcanza.'),
    m('k25', R`$\min\ -x^2$ sujeto a $x^2(x-1)^2\le0$, en $x^*=0$`, '0100001 1010110', 'El conjunto factible es $\\{0,1\\}$ y $0$ es un punto aislado, de modo que es mínimo local. La solución global es $1$, y el dual tiende a $-1$ sin alcanzarlo.')
  ], ejemplos: 'problemas con solución conocida'
};
