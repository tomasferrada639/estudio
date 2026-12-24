// Anotaciones de las semanas 8 a 10
export default {
arboles: String.raw`
H a | El grafo es finito y conexo | conexidad
C | Un árbol con más de un nodo tiene una hoja, un conexo es árbol si y sólo si tiene $n-1$ arcos, los caminos son únicos y todo conjunto sin ciclos se completa a un árbol generador | estructura
E inducción
I Quitar una hoja deja un árbol más pequeño. Casi todo sobre árboles se prueba así.
1* < a | Todo árbol con más de un nodo tiene una hoja. | Si no, un recorrido sin repetir arcos seguiría siempre y repetiría un nodo, porque son finitos.
2 < 1 | Un árbol de $n$ nodos tiene $n-1$ arcos. | Inducción al quitar una hoja.
3 < 2,a | Un conexo con ciclos tiene más de $n-1$ arcos. | Se quitan arcos de ciclos sin perder la conexión, hasta llegar a un árbol.
4~ < | Dos nodos de un árbol están unidos por un único camino. | Dos caminos distintos formarían un ciclo.
5 < 4 | Al agregar un arco se forma exactamente un ciclo. | Cada ciclo corresponde a un camino entre sus extremos.
6 < a | Un conjunto sin ciclos se completa a un árbol generador. | Mientras no sea conexo hay un arco que une dos componentes, y no forma ciclos.
X a | El camino infinito en ambos sentidos es conexo, sin ciclos y no tiene hojas. Dos nodos aislados no forman un grafo conexo y no hay árbol generador.
M 2 | Todo grafo con $n$ nodos y $n-1$ arcos es un árbol. | Un triángulo más un nodo aislado tiene $4$ nodos y $3$ arcos. Falta la conexión.
`,
arbolbase: String.raw`
H a | La red es conexa y $\tilde A$ es la matriz de incidencia sin la fila de un nodo | conexidad
C | $n-1$ columnas de $\tilde A$ son independientes si y sólo si los arcos forman un árbol generador | caracterización
E doble implicación
I Numerar los nodos quitando hojas deja la matriz triangular, y un ciclo es una dependencia lineal.
1 < a | Un árbol con más de un nodo tiene al menos dos hojas, luego siempre hay una distinta de la raíz. | @arboles
2 < 1 | Se numeran nodos y arcos al quitar hojas. El arco $i$ une el nodo $i$ con uno de número mayor. | Construcción.
3* < 2 | La matriz de base es triangular inferior con diagonal $\pm1$, luego es invertible. | Orden de la numeración.
4 < | Si $n-1$ arcos no forman un árbol, contienen un ciclo $C$. | @arboles
5 < 4 | El vector $h^C$ cumple $Ah^C=0$ y las columnas son dependientes. | En cada nodo del ciclo un arco entra y otro sale.
6 < 3,5 | Vale la equivalencia y el rango es $n-1$. | La red conexa tiene un árbol generador.
X a | Si la red tiene $k$ componentes conexas, el rango de la matriz de incidencia es $n-k$ y no hay árbol generador.
M 4 | Si $n-1$ arcos no forman un árbol, el grafo no es conexo. | Es cierto, pero la dependencia viene del ciclo, que existe porque $n-1$ arcos sin ciclos formarían un árbol.
`,
integral: String.raw`
H a | Es un problema de flujo sin capacidades en una red conexa | matriz de incidencia
H b | Los suministros $b_i$ son enteros | integralidad
H c | Los costos $c_{ij}$ son enteros, sólo para el dual | integralidad
C | Toda solución básica es entera, y toda solución básica dual es entera | integralidad
E cálculo directo
I Resolver un sistema triangular con diagonal $\pm1$ nunca produce fracciones.
1 < a | La matriz de base es triangular con diagonal $\pm1$ y entradas enteras. | @arbolbase
2* < 1,b | Al resolver $Bf_T=\tilde b$ sólo hay sumas, restas y divisiones por $\pm1$. | Sustitución.
3 < 1,c | Lo mismo vale para $p^\top B=c_T^\top$. | Sustitución hacia atrás.
X a | $2x=1$, $x\ge0$ tiene datos enteros y solución básica $\frac12$.
X b | Una red de dos nodos con suministro $\frac12$ tiene flujo $\frac12$.
X c | Con costo $\frac12$ en un arco, el potencial dual es $\frac12$.
M 2 | Las soluciones son enteras porque los datos son enteros. | No basta. En $2x=1$ los datos son enteros. Se usa que la diagonal es $\pm1$.
`,
ciclored: String.raw`
H a | $T$ es un árbol generador con potenciales $p$ y costos reducidos nulos en $T$ | base
H b | $(i,j)\notin T$ y $C$ es el ciclo que forma con $T$ | ciclo fundamental
C | $\bar c_{ij}$ es el costo de los arcos de avance de $C$ menos el de los de retroceso | interpretación
E suma telescópica
I Al recorrer un ciclo los potenciales se cancelan y sólo quedan los costos.
1* < b | $\sum_C\pm(p_k-p_l)=0$. | Suma telescópica en un ciclo.
2 < 1 | $\sum_C\pm\bar c_{kl}=\sum_C\pm c_{kl}$. | $\bar c_{kl}=c_{kl}-(p_k-p_l)$.
3 < 2,a | El lado izquierdo es $\bar c_{ij}$. | Los arcos de $T$ tienen costo reducido cero.
V a | Los potenciales existen para todo árbol generador, porque el sistema es triangular.
M 3 | El lado izquierdo es cero, porque todos los arcos del ciclo están en $T$. | El arco $(i,j)$ no está en $T$ y es el único que aporta.
`,
unimodular: String.raw`
H a | $A$ es la matriz de incidencia de un grafo dirigido | matriz de incidencia
H b | $b$ y $u$ son enteros | integralidad
C | Todo menor de $A$ vale $0$ o $\pm1$, y los puntos extremos de $\{Af=b,\ 0\le f\le u\}$ son enteros | unimodularidad
E inducción
I Cada columna tiene a lo más un $1$ y un $-1$. O se desarrolla por ella, o las filas suman cero.
1 < a | Cada columna de una submatriz $M$ tiene a lo más un $1$ y un $-1$. | Un arco sale de un nodo y entra a otro.
2~ < 1 | Si una columna es nula, $\det M=0$. | Propiedad del determinante.
3 < 1 | Si una columna tiene una sola entrada no nula, se desarrolla por ella. | Hipótesis de inducción en el tamaño.
4* < 1 | Si todas tienen un $1$ y un $-1$, las filas suman cero y $\det M=0$. | Las filas son dependientes.
5 < 2,3,4 | Todo menor vale $0$, $1$ o $-1$. | Se cubren todos los casos.
6 < 5 | Las bases de $\begin{pmatrix}\tilde A&0\\I&I\end{pmatrix}$ tienen determinante $\pm1$. | Desarrollo por las columnas de holgura y las filas de $I$.
7 < 6,b | Los puntos extremos son enteros. | Regla de Cramer con lado derecho entero.
X a | La matriz de incidencia de un triángulo *no dirigido* tiene determinante $\pm2$, y el poliedro $\{x\ge0:x_1+x_2=1,x_2+x_3=1,x_1+x_3=1\}$ tiene al punto $(\frac12,\frac12,\frac12)$ como único elemento.
X b | Un arco con capacidad $\frac12$ y suministro $\frac12$.
M 4 | Si todas las columnas tienen dos entradas no nulas, $\det M=0$. | En un grafo no dirigido las dos entradas son $1$ y el determinante puede ser $\pm2$. Importan los signos opuestos.
`,
cortedebil: String.raw`
H a | $f$ es un flujo factible de valor $v$, con $0\le f\le u$ | factibilidad
H b | $S$ es un corte, con $s\in S$ y $t\notin S$ | corte
C | $v=\sum_{i\in S,j\notin S}f_{ij}-\sum_{i\in S,j\notin S}f_{ji}\le C(S)$ | cota
E doble conteo
I Todo lo que llega a $t$ tuvo que cruzar la frontera de $S$.
1 < a,b | Se suman los balances de los nodos de $S$, y el resultado es $v$. | El único nodo de $S$ con balance no nulo es $s$.
2* < 1 | Los arcos con ambos extremos en $S$ se cancelan y sólo quedan los de la frontera. | Aparecen una vez con cada signo.
3 < 2,a | $v\le C(S)$. | $f_{ij}\le u_{ij}$ y $f_{ji}\ge0$.
X a | Sin la condición $f\ge0$ un flujo negativo de entrada haría superar la capacidad del corte.
X b | Si $t\in S$, la suma de balances es $0$ y no $v$.
M 3 | $v=C(S)$ porque los arcos de la frontera están saturados. | Sólo ocurre en un corte mínimo con un flujo máximo. En general hay desigualdad.
`,
mfmc: String.raw`
H a | $f$ es un flujo factible de valor finito | factibilidad
H b | El flujo máximo es finito, para la última afirmación | acotado
C | Son equivalentes que $f$ sea máximo, que no haya caminos aumentantes y que un corte tenga capacidad igual a su valor | equivalencia
E ciclo de implicaciones
I Si no se puede aumentar, los nodos alcanzables desde el origen forman un corte lleno.
1 < a | Si hay un camino aumentante el valor se puede aumentar. | Se envía el mínimo residuo del camino, que es positivo.
2 < | Si $C(S)=v$, $f$ es máximo. | @cortedebil
3* < a | Sin caminos aumentantes, sea $S$ el conjunto de nodos alcanzables desde $s$. Entonces $t\notin S$ y $S$ es un corte. | Definición de camino aumentante.
4 < 3 | Los arcos que salen de $S$ están saturados y los que entran tienen flujo cero. | De otro modo su otro extremo sería alcanzable.
5 < 4 | $v=C(S)$. | Igualdad de @cortedebil.
6! < 1,2,5,b | Si el flujo máximo es finito se alcanza, y es igual al corte mínimo. | Es un problema lineal, @tricotomia. !! Hace falta que el máximo se alcance. El método de aumentos no lo garantiza con capacidades irracionales.
X b | Si hay un camino de $s$ a $t$ con capacidades infinitas, no hay flujo máximo y todo corte tiene capacidad infinita.
V a | Todo problema de flujo con $u\ge0$ tiene el flujo nulo.
ALT Por dualidad lineal | El flujo máximo es un problema lineal. Su dual es $\min\sum u_{ij}y_{ij}$ con $y_{ij}\ge p_j-p_i$, en que $p_s=0$, $p_t=1$, $y\ge0$. Su matriz es totalmente unimodular por @unimodular, luego tiene solución con $p\in\{0,1\}$, y $S=\{i:p_i=0\}$ es un corte con esa capacidad. Por @fuerte coincide con el flujo máximo. | Muestra que el teorema es dualidad fuerte más integralidad.
M 6 | El flujo máximo se alcanza porque el algoritmo de aumentos siempre termina. | Con capacidades irracionales puede no terminar, y ni siquiera converger al máximo. La existencia viene de la programación lineal.
M 4 | Los arcos que entran a $S$ también están saturados. | Los que entran tienen flujo cero. Si tuvieran flujo positivo se podría cancelar y su origen sería alcanzable.
`,
terminaff: String.raw`
H a | Las capacidades son enteras | integralidad
H b | El flujo máximo $v^*$ es finito | acotado
C | Ford–Fulkerson termina en a lo más $v^*$ aumentos con un flujo entero | término finito
E monotonía y finitud
I El valor sube de a unidades enteras y tiene techo.
1 < a | Si el flujo es entero, el aumento $\delta$ es un entero positivo. | $\delta$ es un mínimo de residuos enteros positivos.
2* < 1 | El valor aumenta al menos en $1$ y el flujo sigue siendo entero. | Inducción desde el flujo nulo.
3 < 2,b | Hay a lo más $v^*$ aumentos. | El valor no supera a $v^*$.
X a | Existen redes con capacidades irracionales donde los aumentos tienden a cero y el método no termina, incluso con valor límite menor que el máximo.
X b | Con un camino de capacidad infinita el valor crece sin límite.
M 3 | El método termina en a lo más $m$ aumentos, uno por arco. | Un arco puede saturarse y liberarse muchas veces. En el ejemplo clásico con capacidades $C$ y un arco central de capacidad $1$ se hacen $2C$ aumentos.
`,
edmonds: String.raw`
H a | En cada paso se elige un camino aumentante con el menor número de arcos | camino más corto
H b | La red tiene $n$ nodos y $m$ arcos | finitud
C | Hay a lo más $nm$ aumentos, cualesquiera sean las capacidades | cota polinomial
E función potencial
I Las distancias al origen nunca disminuyen, y cada vez que un arco se bloquea de nuevo su distancia subió en dos.
1 < a | Los únicos sentidos nuevos utilizables son los opuestos a los recorridos, de distancia $k+1$ a $k$. | Se recorre un camino mínimo.
2* < 1 | Las distancias $d(i)$ no disminuyen. | Los sentidos nuevos no acortan ningún camino.
3 < b | En cada aumento algún arco se bloquea en un sentido, con $d(j)=d(i)+1$. | El que alcanza el mínimo residuo.
4! < 2,3 | Entre dos bloqueos en el mismo sentido la distancia de $i$ aumenta al menos en $2$. | Se debe recorrer antes en sentido contrario, con $d'(i)=d'(j)+1\ge d(j)+1=d(i)+2$. !! Usa la monotonía de las distancias, no sólo la definición.
5 < 4,b | Cada arco se bloquea a lo más $n/2$ veces por sentido. | $d(i)<n$.
6 < 5 | Hay a lo más $2m\cdot\frac n2=nm$ aumentos. | Cada aumento bloquea algún par de arco y sentido.
X a | Con caminos cualesquiera el número de aumentos puede depender de las capacidades y no estar acotado por $nm$.
V b | Es la notación. En una red infinita la cota no tiene sentido.
M 4 | Una vez bloqueado, un arco no vuelve a usarse. | Puede liberarse si se recorre en sentido contrario. Lo que se prueba es que eso ocurre pocas veces.
`,
hall: String.raw`
H a | $G$ es bipartito con partes finitas $X$ e $Y$ | finitud
H b | $|N(W)|\ge|W|$ para todo $W\subset X$ | condición de Hall
C | Existe un emparejamiento que cubre $X$ | existencia
E reducción a flujo máximo
I Un grupo con pocos vecinos es un corte pequeño. Si no hay grupos así, el corte mínimo vale $|X|$.
1~ < | La condición es necesaria. | Los elementos de $W$ se emparejan con vecinos distintos.
2 < a | Se construye una red con capacidades $1$ desde $s$ y hacia $t$, e infinitas entre $X$ e $Y$. | Un flujo entero de valor $|X|$ es un emparejamiento que cubre $X$.
3 < 2 | Si $S$ es un corte finito y $W=S\cap X$, entonces $N(W)\subset S$. | No puede salir de $S$ un arco de capacidad infinita.
4* < 3,b | $C(S)=|X\setminus W|+|S\cap Y|\ge|X|-|W|+|N(W)|\ge|X|$. | Condición de Hall.
5 < 4 | El corte mínimo vale $|X|$. | El corte $\{s\}$ alcanza ese valor.
6 < 5 | Hay un flujo entero de valor $|X|$. | @mfmc y @terminaff
X a | Con $X$ infinito la condición no basta. $X=\{0,1,2,\dots\}$, $Y=\{1,2,\dots\}$, $0$ vecino de todos y cada $n\ge1$ vecino sólo de $n$.
X b | Dos personas que sólo pueden hacer la misma tarea.
M 6 | Hay un flujo de valor $|X|$, luego hay un emparejamiento. | Un flujo fraccionario no define un emparejamiento. Se necesita que exista uno entero.
`,
bellman: String.raw`
H a | No hay ciclos dirigidos de largo negativo | ciclos no negativos
C | $d_s=0$ y $d_j=\min_{(i,j)}(d_i+c_{ij})$ para $j\ne s$ | ecuación recursiva
E principio de optimalidad
I Un tramo inicial de un camino mínimo también es mínimo.
1 < a | Para todo arco $(i,j)$, $d_j\le d_i+c_{ij}$. | Un camino mínimo hasta $i$ seguido del arco es un recorrido hasta $j$, y sin ciclos negativos los recorridos no son más cortos que los caminos.
2* < a | Si $i$ es el penúltimo nodo de un camino mínimo hasta $j$, $d_j-c_{ij}\ge d_i$. | El tramo hasta $i$ es un camino hasta $i$.
3 < 1,2 | Se alcanza la igualdad para ese $i$. | Dos desigualdades.
4~ < a | $d_s=0$. | El recorrido vacío mide $0$ y no hay recorridos cerrados negativos.
X a | Con un ciclo de largo $-1$ alcanzable, los recorridos no tienen largo mínimo. Si $d$ se define con caminos sin repetir nodos, la ecuación falla.
M 1 | Un camino hasta $i$ seguido de $(i,j)$ es un camino hasta $j$. | Puede pasar antes por $j$ y repetir nodos. Es un recorrido, y sólo sin ciclos negativos se puede acortar a un camino no más largo.
`,
bf: String.raw`
H a | No hay ciclos negativos alcanzables, para la convergencia | ciclos no negativos
C | $d_j(k)$ es el largo mínimo con a lo más $k$ arcos, $d(n-1)$ es exacto y un cambio en el paso $n$ delata un ciclo negativo | convergencia
E inducción
I Con cada iteración se permite un arco más. Sin ciclos negativos, más de $n-1$ arcos no ayudan.
1 < | $d_j(k+1)=\min\{d_j(k),\min_i d_i(k)+c_{ij}\}$ es el mínimo con a lo más $k+1$ arcos. | Se separa el último arco del recorrido.
2* < a,1 | Los caminos mínimos usan a lo más $n-1$ arcos. | Un camino con más arcos repite un nodo y contiene un ciclo, que se puede quitar sin alargar.
3 < 2 | $d(n-1)$ contiene los largos mínimos. | Pasos anteriores.
4 < 3 | Si $d(n)\ne d(n-1)$ hay un ciclo negativo. | Contrarrecíproco.
X a | Con un ciclo negativo las etiquetas siguen bajando para siempre.
M 2 | Los caminos mínimos usan a lo más $n$ arcos. | Con $n$ nodos un camino sin repetir nodos tiene a lo más $n-1$ arcos.
`,
dijkstra: String.raw`
H a | $c\ge0$ | costos no negativos
C | Al agregar $k$ a $S$, su etiqueta es el largo mínimo | corrección
E inducción
I El nodo pendiente más cercano no puede mejorar pasando por otro pendiente, porque los arcos no restan.
1 < | Por inducción las etiquetas de $S$ son correctas. Sea $\pi$ un camino de $s$ a $k$, $j$ su primer nodo fuera de $S$ e $i$ el anterior. | Todo camino a $k$ sale de $S$ en algún momento.
2 < 1 | El tramo de $\pi$ hasta $j$ mide al menos $d_i+c_{ij}\ge d_j$. | Etiqueta correcta de $i$ y actualización de $d_j$.
3! < 2,a | El largo de $\pi$ es al menos $d_j$. | El tramo de $j$ a $k$ es no negativo. !! Es el único lugar donde se usa $c\ge0$.
4 < 3 | $d_j\ge d_k$, luego $\pi$ mide al menos $d_k$. | $k$ se eligió con la menor etiqueta.
5 < 4 | $d_k$ es el largo mínimo. | Hay un camino de ese largo.
X a | Arcos $s\to a$ de costo $1$, $s\to b$ de costo $2$ y $b\to a$ de costo $-2$. Dijkstra fija $d_a=1$ y el mínimo es $0$.
M 3 | El tramo de $j$ a $k$ es no negativo porque no hay ciclos negativos. | Sin ciclos negativos un tramo puede ser negativo. Hace falta que cada arco sea no negativo.
`,
convx: String.raw`
H a | $X$ es finito | finitud
H b | $X\ne\varnothing$ | no vacío
C | $\operatorname{conv}(X)$ es un poliedro con extremos en $X$, y minimizar $c^\top x$ en $X$ o en $\operatorname{conv}(X)$ da el mismo valor | formulación ideal
E doble desigualdad
I Un costo lineal no gana nada al promediar.
1 < a | $\operatorname{conv}(X)$ es un poliedro. | Es la proyección de $\{(x,\lambda):x=\sum\lambda_ix^i,\lambda\ge0,\sum\lambda_i=1\}$, por @fourier.
2~ < | $\min_{\operatorname{conv}X}\le\min_X$. | $X\subset\operatorname{conv}(X)$.
3* < | Si $x=\sum\lambda_ix^i$, $c^\top x=\sum\lambda_ic^\top x^i\ge\min_Xc^\top x$. | Linealidad y pesos que suman $1$.
4 < 1,2,3 | Los valores coinciden. | Doble desigualdad.
5 < 1 | Un extremo de $\operatorname{conv}(X)$ pertenece a $X$. | Los puntos con peso positivo coinciden con él.
X a | La envoltura convexa de $\{(k,\frac1k):k\ge1\}$ no es cerrada, luego no es un poliedro.
V b | Con $X=\varnothing$ ambos valores son $+\infty$.
M 3 | $f(x)\ge\min_Xf$ para cualquier función $f$ y $x\in\operatorname{conv}(X)$. | Vale para $f$ lineal o cóncava. Con $f(x)=x^2$ y $X=\{-1,1\}$ el mínimo en la envoltura es $0$.
`,
correctobb: String.raw`
H a | Las variables enteras están acotadas en la relajación | acotado
C | El método termina, y al terminar $U$ es el valor óptimo o el problema es infactible | corrección
E invariante y finitud
I Nunca se bota un punto que pudiera mejorar, y el árbol no puede crecer para siempre.
1 < | Al ramificar no se pierden puntos enteros. | Ninguno tiene $\lfloor x_j^*\rfloor<x_j<\lceil x_j^*\rceil$.
2 < | Un subproblema se descarta sólo si no puede contener una solución mejor que $U$. | Es infactible, su cota es al menos $U$ o se conoce su óptimo.
3* < 1,2 | Toda solución de costo menor que $U$ está en algún pendiente. | Invariante.
4 < 3 | Sin pendientes, $U$ es óptimo. | Invariante aplicado al final.
5! < a | El árbol es finito. | Cada ramificación reduce el rango de una variable entera y los rangos son finitos. !! Sin cotas el método puede no terminar, aunque el problema sea sencillo.
6 < 4,5 | El método termina con la respuesta correcta. | Pasos anteriores.
X a | Minimizar $0$ sujeto a $2x-2y=1$, $x,y\ge0$ enteros. La relajación es factible en toda la recta y se ramifica para siempre.
M 2 | Un subproblema se descarta si la solución de su relajación es entera, porque ya no puede mejorar. | Se descarta, pero antes se actualiza $U$ con esa solución. Si se omite se puede perder el óptimo.
`,
expobb: String.raw`
H a | $n$ es impar | paridad
H b | Se usan relajaciones lineales y se ramifica en variables fraccionarias | método
C | Se examinan al menos $2^{(n+1)/2}$ subproblemas | cota inferior
E conteo
I La paridad impide una solución entera de costo cero, pero la relajación no la ve hasta que se fija la mitad de las variables.
1 < a | $x_{n+1}=1$ en todo punto factible y el óptimo es $1$. | Paridad de $2\sum x_i+x_{n+1}=n$.
2* < a,b | Con a lo más $\frac{n-1}2$ variables fijas en cada valor, la relajación vale $0$. | Las libres pueden sumar $\frac n2-k_1$.
3 < 2 | La solución de la relajación es fraccionaria. | $\frac n2-k_1$ no es entero.
4 < 1,3 | El subproblema no se puede descartar. | No es infactible, no es entero y su cota es menor que $1$.
5 < 4 | El árbol contiene todos los niveles hasta $\frac{n+1}2$. | Todo nodo con a lo más $\frac{n-1}2$ variables fijas se ramifica.
X a | Con $n$ par, $x_{n+1}=0$ es posible y basta fijar $\frac n2$ variables en $1$ para obtener una solución entera de costo $0$.
X b | Con un corte de paridad, $x_{n+1}\ge1$, el problema se resuelve en el primer nodo.
M 5 | El problema es difícil para cualquier método, porque requiere $2^{(n+1)/2}$ pasos. | Sólo lo es para este tipo de método. Una observación de paridad lo resuelve de inmediato.
`,
};
