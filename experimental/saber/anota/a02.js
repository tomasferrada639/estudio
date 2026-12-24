// Anotaciones de las semanas 5 a 7
export default {
debil: String.raw`
H a | $x$ es factible para el primal | factibilidad
H b | $p$ es factible para el dual | factibilidad
C | $p^\top b\le c^\top x$ | cota
E identidad exacta
I La diferencia de costos es una suma de productos con signo conocido, uno por cada restricción y uno por cada variable.
1 < a,b | $u_i=p_i(a_i^\top x-b_i)\ge0$ para todo $i$. | Los dos factores tienen signos compatibles por la tabla de @def.dual.
2 < a,b | $v_j=(c_j-p^\top A_j)x_j\ge0$ para todo $j$. | La misma tabla, por columnas.
3* < 1,2 | $\sum_iu_i+\sum_jv_j=c^\top x-p^\top b\ge0$. | Los términos $p^\top Ax$ se cancelan.
X a | Minimizar $x$ sujeto a $x\ge1$, con dual $\max p$, $0\le p$, $p=1$. El punto infactible $x=0$ da $c^\top x=0<1=p^\top b$.
X b | En el mismo problema $p=2$ no es factible para el dual y $p^\top b=2>1=c^\top x$ con $x=1$.
M 1 | $u_i\ge0$ porque $p_i\ge0$ para todo $i$. | Si la restricción es $\le$, $p_i\le0$ y también $a_i^\top x-b_i\le0$. El signo de $p_i$ depende del tipo de restricción.
`,
consecu: String.raw`
H a | $x$ y $p$ son factibles y $p^\top b=c^\top x$ | igualdad de costos
C | $x$ y $p$ son óptimos | optimalidad
E aplicación directa
I Si una cota inferior y un valor alcanzado coinciden, no queda espacio para mejorar.
1 < a | Para todo $y$ factible $c^\top y\ge p^\top b=c^\top x$. | @debil
2 < a | Para todo $q$ dual factible $q^\top b\le c^\top x=p^\top b$. | @debil
3 < 1,2 | Ambos son óptimos. | Definición de óptimo.
4~ < | Si el primal vale $-\infty$, no puede haber $p$ factible, porque daría una cota inferior finita. | @debil
X a | Si sólo se sabe que son factibles, puede haber brecha entre ambos costos.
M 4 | Si el primal es infactible, el dual es no acotado. | Ambos pueden ser infactibles a la vez. La implicación correcta va en el otro sentido.
`,
fuerte: String.raw`
H a | El problema es lineal, con finitas restricciones | linealidad
H b | El primal tiene solución | existencia
C | El dual tiene solución y los valores óptimos son iguales | dualidad fuerte
E construcción
I La última tabla del simplex contiene la solución dual. La condición de optimalidad del primal es la factibilidad del dual.
1 < a | Se lleva el problema a forma estándar con filas independientes. | @reduce
2 < 1,b | El simplex con regla anticiclos termina en una base óptima $B$, con $B^{-1}b\ge0$ y $c^\top-c_B^\top B^{-1}A\ge0$. | @bland y que el valor es finito. !! No basta con que exista una solución. Se necesita una base con costos reducidos no negativos, y la entrega el algoritmo.
3* < 2 | $p^\top=c_B^\top B^{-1}$ es factible para el dual. | $p^\top A\le c^\top$ es la condición sobre los costos reducidos.
4 < 3 | $p^\top b=c_B^\top x_B=c^\top x$. | Se reemplaza $x_B=B^{-1}b$.
5 < 4 | $p$ y $x$ son óptimos con el mismo valor. | @consecu
6~ < 5 | La conclusión pasa al problema original. | El dual del problema transformado equivale al dual del original.
X a | Minimizar $x$ sujeto a $x^2\le0$ tiene valor $0$, y su dual $\sup_{\lambda\ge0}-\frac1{4\lambda}=0$ no se alcanza.
X b | Con $\min\{-x:x\ge0\}$ el primal es no acotado y el dual es infactible.
ALT Con el lema de Farkas | Sea $x^*$ óptimo de $\min\{c^\top x:Ax\ge b\}$ e $I$ sus restricciones activas. Si $a_i^\top d\ge0$ para todo $i\in I$, $d$ es dirección factible y $c^\top d\ge0$. Por Farkas $c=\sum_{i\in I}p_ia_i$ con $p_i\ge0$. Con $p_i=0$ fuera de $I$, $p$ es factible para el dual y $p^\top b=\sum_{i\in I}p_ia_i^\top x^*=c^\top x^*$. Por dualidad débil es óptimo. | Usa @farkas en lugar del simplex. Es geométrica y no depende de ningún algoritmo.
M 2 | Como $x$ es una SBF óptima, los costos reducidos de cualquier base asociada son no negativos. | En un vértice degenerado una base óptima puede tener costos reducidos negativos. Hay que elegir la base que entrega el simplex.
M 3 | $p$ es factible porque $p=c_B^\top B^{-1}\ge0$. | En forma estándar $p$ es libre. Lo que se debe verificar es $p^\top A\le c^\top$.
`,
holgura: String.raw`
H a | $x$ es factible para el primal y $p$ para el dual | factibilidad
C | Ambos son óptimos si y sólo si $p_i(a_i^\top x-b_i)=0$ y $(c_j-p^\top A_j)x_j=0$ para todo $i,j$ | caracterización
E suma de no negativos
I La brecha es una suma de términos no negativos, por lo que es cero exactamente cuando todos lo son.
1 < a | $c^\top x-p^\top b=\sum u_i+\sum v_j$ con $u_i,v_j\ge0$. | Identidad de @debil.
2 < 1 | Si las condiciones se cumplen, la brecha es cero y ambos son óptimos. | @consecu
3! < 1 | Si ambos son óptimos, la brecha es cero. | @fuerte !! Es el único paso que necesita dualidad fuerte.
4* < 3,1 | Entonces todos los $u_i$ y $v_j$ son cero. | Una suma de no negativos es cero sólo si cada término lo es.
X a | Con $\min\{x:x\ge1\}$, $x=1$ y $p=0$ se cumple $p(x-1)=0$, pero $p$ no es factible y la segunda condición falla.
M 4 | Si ambos son óptimos, exactamente uno de los factores de cada producto es cero. | Pueden ser cero los dos, en casos degenerados. Que siempre exista un par con exactamente uno nulo es la holgura complementaria estricta, un resultado distinto.
`,
separa: String.raw`
H a | $S$ es convexo | convexidad
H b | $S$ es cerrado | cerrado
H c | $S\ne\varnothing$ | no vacío
H d | $z\notin S$ | punto exterior
C | Existe $a$ con $a^\top z<a^\top x$ para todo $x\in S$ | separación
E construcción geométrica
I El plano perpendicular al segmento que une $z$ con su punto más cercano deja a todo $S$ del otro lado.
1 < b,c | Existe $y\in S$ que minimiza $\|x-z\|$. | @coerciva, porque la distancia es continua y coerciva.
2 < 1,a | Para $x\in S$ y $0<\lambda\le1$, $y+\lambda(x-y)\in S$, luego $\|y-z\|^2\le\|y+\lambda(x-y)-z\|^2$. | Convexidad y elección de $y$.
3* < 2 | $(y-z)^\top(x-y)\ge0$. | Se desarrolla, se divide por $2\lambda$ y $\lambda\to0^+$. !! No se puede dividir por $\lambda=0$. Se usa el límite por la derecha.
4 < 1,d | $a=y-z\ne0$. | $y\in S$ y $z\notin S$.
5 < 3,4 | $a^\top x\ge a^\top y=a^\top z+\|a\|^2>a^\top z$. | Se reordena la desigualdad del paso 3.
X a | $S=\{-1,1\}\subset\mathbb R$ y $z=0$. Todo $a$ deja puntos de $S$ a ambos lados.
X b | $S=(0,1)$ y $z=0$. Se cumple $a^\top z<a^\top x$ con $a=1$, pero la separación con holgura uniforme falla. Con $S$ abierto en $\mathbb R^2$ unido a parte de su borde ni siquiera se tiene la desigualdad estricta. Ejemplo, $S=\{x_2>0\}\cup\{x_2=0,x_1>0\}$ y $z=0$.
V c | Con $S=\varnothing$ la conclusión se cumple de manera trivial con cualquier $a$. La demostración la usa, el resultado no.
X d | Si $z\in S$, con $x=z$ se tendría $a^\top z<a^\top z$.
M 3 | Como $y$ minimiza la distancia, $(y-z)^\top(x-y)=0$ para todo $x\in S$. | Sólo se puede avanzar hacia $x$ y no en sentido contrario. Se obtiene una desigualdad, salvo si $S$ es un subespacio.
M 1 | El punto más cercano existe porque $S$ es convexo. | La existencia viene de que $S$ es cerrado. La convexidad da la unicidad y el paso siguiente.
`,
farkas: String.raw`
H a | $A\in\mathbb R^{m\times n}$ tiene finitas columnas | finitud
C | Se cumple exactamente una de las alternativas, $Ax=b$ con $x\ge0$, o $p^\top A\ge0$ con $p^\top b<0$ | alternativa
E separación
I Si $b$ no está en el cono generado por las columnas, un hiperplano por el origen lo deja solo de un lado.
1~ < | Ambas no pueden ocurrir a la vez. | $0\le p^\top Ax=p^\top b<0$.
2 < a | Si falla la primera, $b\notin S=\{Ax:x\ge0\}$. | Definición de $S$.
3! < 2,a | $S$ es un poliedro, luego es convexo, cerrado y no vacío. | @fourier, porque es proyección de un poliedro. !! El cierre del cono es la parte difícil. Falla para conos con infinitos generadores.
4 < 3 | Existe $p$ con $p^\top b<p^\top y$ para todo $y\in S$. | @separa
5 < 4 | $p^\top b<0$. | $y=0\in S$.
6* < 4 | $p^\top A_i\ge0$ para todo $i$. | $\lambda A_i\in S$ para todo $\lambda>0$. Se divide por $\lambda$ y $\lambda\to\infty$.
7 < 5,6 | Se cumple la segunda alternativa. | Pasos anteriores.
X a | El cono generado por los infinitos vectores $(1,\frac1k)$, $k\ge1$, no contiene a $b=(1,0)$. Todo $p$ con $p^\top(1,\frac1k)\ge0$ cumple $p_1\ge0$, es decir, $p^\top b\ge0$. Fallan ambas alternativas.
ALT Con dualidad fuerte | Considere $\max\{0:Ax=b,x\ge0\}$ y su dual $\min\{p^\top b:p^\top A\ge0\}$. El dual es factible con $p=0$. Si el primal es factible, su valor es $0$ y por dualidad débil no hay $p$ con $p^\top b<0$. Si es infactible, el dual no puede tener solución, luego es no acotado y existe $p$ con $p^\top A\ge0$ y $p^\top b<0$. | Es muy breve, pero sólo es legítima si la dualidad fuerte se probó por otro camino, como el simplex.
M 3 | $S$ es cerrado porque es la imagen de un cerrado por una función lineal continua. | La imagen lineal de un cerrado puede no ser cerrada. Se usa que $\{x\ge0\}$ es un poliedro.
M 6 | $p^\top A_i\ge0$ porque $A_i\in S$ y $p^\top b<p^\top A_i$. | Sólo da $p^\top A_i>p^\top b$, que es un número negativo. Hay que usar todos los múltiplos.
`,
represent: String.raw`
H a | $P$ es un politopo, es decir, un poliedro acotado | acotado
H b | $P\ne\varnothing$ | no vacío
C | $P$ es la envoltura convexa de sus puntos extremos | representación
E contradicción
I Un punto que quedara fuera de la envoltura se podría separar, y entonces algún vértice tendría que ser todavía mejor.
1 < a,b | $P$ tiene finitos puntos extremos $x^1,\dots,x^k$, $k\ge1$, con envoltura $Q\subset P$. | @siempre, @finitos y @convexos.
2 < 1 | Si existe $z\in P\setminus Q$, hay $a$ con $a^\top z<a^\top x^i$ para todo $i$. | @separa, porque $Q$ es convexo y cerrado.
3 < a,b | Minimizar $a^\top x$ en $P$ tiene solución. | @weierstrass
4* < 3 | La alcanza un punto extremo. | @fundamental
5 < 2,4 | Contradicción, porque $z\in P$ cuesta menos que todos los extremos. | El mínimo no puede superar a $a^\top z$.
X a | $\{x\ge0\}\subset\mathbb R$ tiene un único punto extremo, $0$, y no es su envoltura. Hay que agregar direcciones extremas.
V b | Con $P=\varnothing$ la envoltura de ningún punto es vacía por convención.
M 1 | $Q$ contiene a $P$ porque todo punto es combinación de los extremos. | Eso es lo que se quiere probar. Lo inmediato es $Q\subset P$.
`,
arbitraje: String.raw`
H a | Hay finitos activos y escenarios | finitud
C | No hay arbitraje si y sólo si existe $q\ge0$ con $\pi^\top=q^\top R$ | alternativa
E aplicación directa
I Los precios sin arbitraje son los que se pueden explicar con pesos no negativos sobre los escenarios. Es Farkas leído en finanzas.
1 < a | O existe $q\ge0$ con $R^\top q=\pi$, o existe $x$ con $Rx\ge0$ y $\pi^\top x<0$, y no ambos. | @farkas con la matriz $R^\top$ y el vector $\pi$.
2* < 1 | La segunda alternativa es la existencia de un arbitraje. | Definición.
3 < 1,2 | No hay arbitraje si y sólo si existe $q$. | Las alternativas son excluyentes y exhaustivas.
X a | Con infinitos escenarios el cono puede no ser cerrado y se necesita una condición adicional.
M 1 | Si no hay arbitraje existe $q>0$ con todas sus componentes positivas. | Con esta definición de arbitraje sólo se obtiene $q\ge0$. Para $q>0$ se debe excluir además $Rx\ge0$, $Rx\ne0$ con costo cero.
`,
pasodual: String.raw`
H a | La tabla tiene costos reducidos no negativos | factibilidad dual
H b | La fila $\ell$ tiene $x_{B(\ell)}<0$ | infactibilidad primal
H c | $j$ alcanza el mínimo de $\bar c_i/|v_i|$ entre los $v_i<0$ | cociente mínimo
C | Se conserva $\bar c\ge0$ y el costo no disminuye. Si $v\ge0$, el primal es infactible | invariante
E verificación
I Es el simplex aplicado al dual, pero hecho sobre la misma tabla.
1 < a,b,c | La nueva entrada $i$ de la fila cero es $\bar c_i+v_i\bar c_j/|v_j|$. | Se suma un múltiplo de la fila $\ell$.
2~ < 1,a | Si $v_i\ge0$, es no negativa. | Suma de no negativos.
3* < 1,c | Si $v_i<0$, vale $|v_i|\big(\frac{\bar c_i}{|v_i|}-\frac{\bar c_j}{|v_j|}\big)\ge0$. | Elección de $j$.
4 < 1,b | El costo aumenta en $|x_{B(\ell)}|\,\bar c_j/|v_j|\ge0$. | Se mira la columna cero.
5 < b | Si $v\ge0$, la fila dice $\sum v_ix_i=x_{B(\ell)}<0$, imposible con $x\ge0$. | Suma de no negativos.
X c | Con otro índice alguna entrada de la fila cero se hace negativa y se pierde la factibilidad dual.
X a | Si la tabla inicial no es dual factible el método no garantiza nada, y se usa el simplex primal o una fase previa.
X b | Si todas las $x_B$ son no negativas la tabla ya es óptima y no hay paso que dar.
M 4 | El costo disminuye en cada paso, como en el simplex. | En el simplex dual el costo aumenta. Se llega al óptimo desde abajo, por puntos infactibles.
`,
minimax: String.raw`
H a | $A$ es una matriz finita | finitud
H b | Las estrategias son mixtas, es decir, vectores de probabilidad | convexidad
C | $\max_x\min_yx^\top Ay=\min_y\max_xx^\top Ay$ | dualidad fuerte
E reducción a programación lineal
I Cada jugador resuelve un problema lineal y los dos problemas son duales entre sí.
1 < a,b | Para $x$ fijo, $\min_yx^\top Ay=\min_jx^\top A_j$. | Una función lineal alcanza su mínimo en un vértice de $\Delta_n$, por @fundamental.
2* < 1 | El lado izquierdo es $\max v$ sujeto a $v\le x^\top A_j$, $\mathbf 1^\top x=1$, $x\ge0$. | Forma epigráfica, @epigrafo.
3 < 1 | El lado derecho es $\min w$ sujeto a $w\ge(Ay)_i$, $\mathbf 1^\top y=1$, $y\ge0$. | El mismo argumento.
4! < 2,3 | Los dos problemas son duales. | @def.dual aplicada al primero.
5 < a | Ambos son factibles y acotados por las entradas de $A$. | Una combinación convexa está entre el mínimo y el máximo.
6 < 4,5 | Los valores coinciden y se alcanzan. | @fuerte
X b | Con estrategias puras en el juego de cara o sello, $\max_i\min_ja_{ij}=-1$ y $\min_j\max_ia_{ij}=1$.
X a | Con infinitas estrategias puras puede no haber valor. En «gana quien dice el número mayor» el máximo de los mínimos es $-1$ y el mínimo de los máximos es $1$.
M 6 | Los valores coinciden porque siempre se puede intercambiar máximo y mínimo. | En general sólo vale $\max\min\le\min\max$. La igualdad requiere un teorema.
`,
cien: String.raw`
H a | $\delta_i>0$ es la variación máxima de $b_i$ por separado, en el sentido de $\Delta_i$ | rango individual
H b | $\sum_i|\Delta_i|/\delta_i\le1$ | cambio conjunto
C | La base sigue siendo óptima y el costo cambia en $p^\top\Delta$ | estabilidad
E convexidad
I Los cambios que conservan la base forman un convexo. Si contiene los extremos de cada eje, contiene su envoltura.
1 < | La base es óptima para $b+\Delta$ si y sólo si $\Delta\in D=\{\Delta:B^{-1}(b+\Delta)\ge0\}$. | Los costos reducidos no dependen de $b$, y @optimal.
2 < 1 | $D$ es un poliedro, luego es convexo y cerrado. | @convexos
3 < a,1 | $D$ contiene a $0$ y a los puntos $v^i=\pm\delta_ie_i$. | Definición de $\delta_i$.
4* < 3,b | $\Delta=\sum_ir_iv^i+(1-\sum_ir_i)0$ con $r_i=|\Delta_i|/\delta_i$ es una combinación convexa. | $r_i\ge0$ y $\sum r_i\le1$.
5 < 2,4 | $\Delta\in D$ y el costo es $p^\top(b+\Delta)$. | Un convexo contiene las combinaciones convexas.
X b | La regla es suficiente y no necesaria. Con suma mayor que $1$ la base puede dejar de ser óptima, o puede conservarse.
M 5 | Si la suma es mayor que $1$, la base deja de ser óptima. | La regla sólo es suficiente. $D$ puede ser mayor que la envoltura de los $v^i$.
`,
fconvexa: String.raw`
H a | $F(b)$ es el valor óptimo de $\min\{c^\top x:Ax=b,x\ge0\}$ para $b\in S$ | valor óptimo
H b | El dual es factible y $A$ tiene filas independientes | rango completo
C | $F$ es convexa en $S$ y $F(b)=\max_i(p^i)^\top b$ | convexidad
E dos puntos de vista
I Mezclar soluciones de dos problemas entrega una solución factible del problema mezclado. Visto desde el dual, $F$ es un máximo de finitas funciones lineales.
1 < a | Si $x^1,x^2$ resuelven para $b^1,b^2$, $\lambda x^1+(1-\lambda)x^2$ es factible para $\lambda b^1+(1-\lambda)b^2$. | Linealidad de $Ax=b$ y convexidad de $\{x\ge0\}$.
2* < 1 | $F(\lambda b^1+(1-\lambda)b^2)\le\lambda F(b^1)+(1-\lambda)F(b^2)$. | El valor óptimo no supera al costo de un punto factible.
3 < a,b | $F(b)=\max\{p^\top b:p^\top A\le c^\top\}$. | @fuerte
4! < b | El poliedro dual no contiene rectas y tiene puntos extremos. | @recta, porque $A$ tiene $m$ columnas independientes. !! El poliedro dual no depende de $b$. Por eso los mismos $p^i$ sirven para todo $b$.
5 < 3,4 | $F(b)=\max_i(p^i)^\top b$. | @fundamental
X b | Si el dual es infactible, $F(b)=-\infty$ donde el primal es factible.
V a | El argumento de los pasos 1 y 2 vale para cualquier problema convexo cuyo lado derecho se perturba.
M 2 | $F$ es lineal, porque la solución depende linealmente de $b$. | Sólo mientras la base no cambia. $F$ es lineal por partes.
`,
subgrad: String.raw`
H a | $F(b)$ es el valor óptimo de un problema lineal en forma estándar, finito en $S$ | valor óptimo
H b | $b^*\in S$ | factibilidad
C | $p$ es solución dual en $b^*$ si y sólo si $p\in\partial F(b^*)$ | caracterización
E doble implicación
I El precio dual entrega un plano que pasa por debajo del gráfico de $F$ y lo toca en $b^*$, y todo plano así viene de un precio dual.
1 < a,b | Sea $p$ óptimo dual en $b^*$, es decir, $p^\top A\le c^\top$ y $p^\top b^*=F(b^*)$. | @fuerte
2 < 1 | Para $b\in S$ y $x$ factible, $p^\top b\le c^\top x$, luego $p^\top b\le F(b)$. | @debil e ínfimo en $x$.
3 < 2,1 | $F(b)\ge F(b^*)+p^\top(b-b^*)$. | Se resta $p^\top b^*=F(b^*)$.
4 < b | Recíprocamente, si $p\in\partial F(b^*)$, para todo $x\ge0$ se cumple $(c^\top-p^\top A)x\ge F(b^*)-p^\top b^*$. | Se toma $b=Ax\in S$ en @def.subgradd y $F(Ax)\le c^\top x$.
5* < 4 | $p^\top A\le c^\top$. | Si una componente fuera negativa, un múltiplo grande de $e_j$ violaría la cota.
6 < 4,5 | $p^\top b^*\ge F(b^*)$, y por dualidad débil hay igualdad. | Se toma $x=0$ y se usa @debil.
7 < 3,6 | Vale la equivalencia. | Ambas implicaciones.
X a | En un problema convexo sin condición de regularidad puede no haber subgradientes. Con $F(u)=\inf\{x:x^2\le u\}=-\sqrt u$, $\partial F(0)=\varnothing$.
V b | Fija el punto en que se calcula.
M 5 | $p^\top A\le c^\top$ porque $p$ es un subgradiente y todo subgradiente es factible para el dual. | Es lo que se está probando. Falta el argumento con múltiplos de $e_j$.
`,
gconcava: String.raw`
H a | $G(c)$ es el valor óptimo de $\min\{c^\top x:x\in P\}$, finito en $T$ | valor óptimo
H b | $x^*$ es la única solución para $c^*$ y $c^*$ es interior a $T$, sólo para la diferenciabilidad | unicidad
C | $T$ es convexo, $G$ es cóncava y lineal por partes, y es diferenciable en $c^*$ con gradiente $x^*$ | concavidad
E ínfimo de lineales
I Para cada $x$ fijo el costo es lineal en $c$. Un mínimo de funciones lineales es cóncavo.
1 < a | $T=\{A^\top p+s:s\ge0\}$, que es convexo. | $G$ es finita si y sólo si el dual es factible, por @tricotomia y @consecu.
2* < a | $G(c)=\min_ic^\top x^i$ sobre los puntos extremos, luego es cóncava y lineal por partes. | @fundamental y mínimo de finitas funciones lineales.
3 < a | $G(c)\le c^\top x^*=G(c^*)+(x^*)^\top(c-c^*)$. | $x^*\in P$ es factible para todo $c$.
4! < b,2 | Cerca de $c^*$ el punto $x^*$ sigue siendo el único óptimo entre los extremos. | Los extremos son finitos y las desigualdades estrictas se conservan. !! La finitud entrega una vecindad común.
5 < 4 | $G(c)=c^\top x^*$ en una vecindad y $\nabla G(c^*)=x^*$. | Función lineal en una vecindad.
X b | Con $P=[0,1]$ y $c^*=0$, $G(c)=\min\{0,c\}$ no es diferenciable en $0$.
V a | La concavidad vale para cualquier conjunto factible, no sólo para poliedros.
M 2 | $G$ es convexa, igual que $F$. | $F$ depende del lado derecho y es convexa. $G$ depende del costo y es cóncava.
`,
};
