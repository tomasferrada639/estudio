// Anotaciones de las semanas 11 a 13
export default {
gomory: String.raw`
H a | $x_{B(i)}+\sum_{j\in N}\bar a_{ij}x_j=\bar b_i$ es una fila de la tabla óptima de la relajación | ecuación válida
H b | $\bar b_i$ no es entero | fraccionario
H c | Todas las variables son enteras y no negativas | integralidad
C | $\sum_{j\in N}(\bar a_{ij}-\lfloor\bar a_{ij}\rfloor)x_j\ge\bar b_i-\lfloor\bar b_i\rfloor$ es válida para los enteros y corta la solución actual | corte válido
E redondeo
I Se redondea hacia abajo dos veces. La primera usa que las variables son no negativas y la segunda que son enteras.
1 < a,c | $x_{B(i)}+\sum\lfloor\bar a_{ij}\rfloor x_j\le\bar b_i$. | $x\ge0$ y $\lfloor\bar a_{ij}\rfloor\le\bar a_{ij}$.
2* < 1,c | $x_{B(i)}+\sum\lfloor\bar a_{ij}\rfloor x_j\le\lfloor\bar b_i\rfloor$. | El lado izquierdo es entero. !! Se necesita que *todas* las variables de la fila sean enteras.
3 < 2,a | Al restar de la ecuación de la fila se obtiene el corte. | Resta de una desigualdad y una igualdad.
4 < b | La solución actual no lo cumple, porque da $0\ge\bar b_i-\lfloor\bar b_i\rfloor>0$. | $x_N=0$ en la solución básica.
X b | Si $\bar b_i$ es entero el corte es $\ge0$ y no elimina nada.
X c | Con una variable continua, $x_1+0{,}5x_2=1{,}5$ admite $(1,1)$ y $(0{,}5;2)$. El corte $0{,}5x_2\ge0{,}5$ elimina el punto $(1{,}5;0)$, factible si $x_1$ es continua.
V a | La fila es combinación lineal de las restricciones, luego toda solución factible la cumple.
M 2 | Se puede redondear porque $\bar b_i$ no es entero. | Se puede redondear porque el lado izquierdo es entero. Que $\bar b_i$ no lo sea hace útil el corte.
`,
zd: String.raw`
H a | $X=\{x\ge0\ \text{entero}:Dx\ge d\}$ es finito y no vacío | finitud
H b | El dual lagrangiano relaja $Ax\ge b$ con multiplicadores $p\ge0$ | relajación
C | $z_D=\min\{c^\top x:Ax\ge b,\ x\in\operatorname{conv}(X)\}$, luego $z_{LP}\le z_D\le z_{IP}$ | cota
E dualidad lineal
I Maximizar un mínimo de finitas funciones afines es un problema lineal, y su dual reconstruye la envoltura convexa.
1 < a,b | $z_D$ es el valor de $\max y$ sujeto a $y+p^\top(Ax^k-b)\le c^\top x^k$ para todo $k$, $p\ge0$. | Forma epigráfica con $X=\{x^1,\dots,x^K\}$.
2* < 1 | Su dual es $\min\sum\alpha_kc^\top x^k$ con $\sum\alpha_k=1$, $\sum\alpha_k(Ax^k-b)\ge0$, $\alpha\ge0$. | @def.dual
3 < 2 | Con $x=\sum\alpha_kx^k$ es el problema en $\operatorname{conv}(X)$. | Definición de envoltura convexa.
4 < 1,3 | Los valores coinciden. | @fuerte
5 < 4 | $z_{LP}\le z_D\le z_{IP}$. | $X\subset\operatorname{conv}(X)\subset\{x\ge0:Dx\ge d\}$ y los mínimos sobre conjuntos mayores son menores.
6 < 5 | Si $\{Dx\ge d,x\ge0\}$ tiene extremos enteros y es acotado, $z_D=z_{LP}$. | Coincide con $\operatorname{conv}(X)$ por @represent.
X a | Si $X$ es infinito y no se describe con datos racionales, $\operatorname{conv}(X)$ puede no ser cerrado y el mínimo puede no alcanzarse.
V b | Relajar otras restricciones cambia la cota. Conviene relajar las que hacen difícil el problema.
M 5 | $z_D\ge z_{IP}$, porque el dual maximiza. | Todo valor $Z(p)$ es una cota inferior de $z_{IP}$, y también el mayor de ellos.
`,
separasub: String.raw`
H a | $x$ cumple las restricciones de grado y $0\le x\le1$ | factibilidad
C | Con $n-1$ problemas de flujo máximo se encuentra un subciclo violado o se prueba que no hay | separación
E reducción a flujo máximo
I Un subconjunto mal conectado con el resto es un corte de poca capacidad.
1 < a | $2\sum_{e\in E(S)}x_e+\sum_{e\in\delta(S)}x_e=2|S|$. | Se suman los grados de los nodos de $S$.
2* < 1 | La restricción de $S$ equivale a $\sum_{e\in\delta(S)}x_e\ge2$. | $\sum_{E(S)}x_e\le|S|-1$.
3 < 2,a | Con $x_e$ como capacidad, se debe verificar que todo corte vale al menos $2$. | $x\ge0$.
4 < 3 | Se fija el nodo $1$ y se calcula un corte mínimo con cada $t\ne1$. | Todo $S$ propio separa al nodo $1$ de algún $t$, y $\delta(S)=\delta(S^c)$.
5 < 4 | Son $n-1$ flujos máximos. | @mfmc
X a | Sin las restricciones de grado la equivalencia del paso 2 es falsa.
M 4 | Hay que calcular un corte mínimo para cada par de nodos. | Basta fijar un nodo, porque todo corte lo deja en uno de los dos lados.
`,
doblearbol: String.raw`
H a | El grafo es completo | completitud
H b | $c\ge0$ | no negatividad
H c | $c_{ik}\le c_{ij}+c_{jk}$ | desigualdad triangular
C | El recorrido construido cuesta $z_H\le2z_T\le2z_{IP}$ | aproximación
E cota por relajación
I El árbol mínimo cuesta menos que cualquier recorrido, y recorrerlo de ida y vuelta cuesta el doble.
1 < b | $z_T\le z_{IP}$. | Al quitar una arista del recorrido óptimo queda un árbol generador y el costo no aumenta.
2 < | El recorrido en profundidad de $T$ usa cada arista dos veces y cuesta $2z_T$. | Se baja y se sube por cada arista.
3! < 2,a,c | Al saltar los nodos ya visitados el costo no aumenta. | Desigualdad triangular. !! Es la hipótesis que hace posible el atajo.
4 < 1,3 | $z_H\le2z_T\le2z_{IP}$. | Pasos anteriores.
X c | Tres nodos con $c_{12}=c_{23}=1$ y $c_{13}=M$. El árbol cuesta $2$ y todo recorrido cuesta $M+2$, mayor que $4$ si $M>2$.
X a | Si falta una arista el atajo puede no existir.
V b | Se deduce de la desigualdad triangular con $c$ simétrico, porque $0=c_{ii}\le2c_{ij}$.
M 1 | $z_T=z_{IP}$, porque ambos conectan todos los nodos. | Un recorrido tiene una arista más y grados iguales a dos. En general $z_T<z_{IP}$.
`,
optimalidad: String.raw`
H a | El costo es la suma de costos por etapa | costo aditivo
H b | El estado siguiente depende sólo del estado y la decisión actuales | estado suficiente
H c | Los conjuntos de decisiones son finitos y no vacíos | finitud
C | $V_k(s)$ es el menor costo desde la etapa $k$, y se alcanza eligiendo minimizadores | optimalidad
E inducción
I Lo que queda por decidir sólo depende del pasado a través del estado.
1~ < | $J_N=V_N$, donde $J_k(s)$ es el menor costo desde la etapa $k$. | Definición.
2 < a | $J_k(s)=\min_{u_k}\min_{u_{k+1},\dots}\{\cdots\}$, y el costo $c_k(s,u_k)$ sale del segundo mínimo. | Se minimiza por partes. El primer sumando no depende de las decisiones futuras.
3! < 2,b | El mínimo interior es $J_{k+1}(g_k(s,u_k))$. | El corchete depende del pasado sólo por $s_{k+1}$. !! Si el costo futuro dependiera de cómo se llegó, el estado sería insuficiente.
4 < 3 | $J_k=V_k$. | Hipótesis de inducción $J_{k+1}=V_{k+1}$.
5 < 4,c | Los mínimos se alcanzan y definen una política óptima. | Conjuntos finitos.
X a | Minimizar el *producto* de dos costos que pueden ser negativos. Desde un estado conviene un mal valor futuro si el costo pasado fue negativo.
X b | Ruta más corta en que no se puede repetir el color del arco anterior. El nodo no es un estado suficiente, hay que agregar el último color.
X c | Con decisiones $u\in(0,1]$ y costo $u$ el ínfimo no se alcanza y no hay política óptima, aunque la recursión con ínfimos sigue valiendo.
M 3 | El mínimo interior depende de todas las decisiones anteriores. | Con un estado bien elegido depende sólo de $s_{k+1}$. Ése es el contenido del principio.
`,
aproxmochila: String.raw`
H a | $w_j\le K$ para todo $j$ | cada objeto cabe
H b | $0<\varepsilon<1$ y $\kappa=\varepsilon M/n$ con $M=\max_jc_j$ | redondeo
C | Se obtiene en $O(n^3/\varepsilon)$ una solución de valor al menos $(1-\varepsilon)z^*$ | aproximación
E cadena de desigualdades
I Redondear pierde a lo más $\kappa$ por objeto, y $\kappa$ se eligió para que la pérdida total sea una fracción $\varepsilon$ del óptimo.
1 < b | $\kappa\hat c_j\le c_j<\kappa\hat c_j+\kappa$. | Definición de parte entera.
2* < 1 | $\sum_{\hat S}c_j\ge\kappa\sum_{\hat S}\hat c_j\ge\kappa\sum_{S^*}\hat c_j\ge z^*-n\kappa$. | $\hat S$ es óptimo para los valores redondeados.
3 < 2,b | $\sum_{\hat S}c_j\ge z^*-\varepsilon M$. | Elección de $\kappa$.
4! < a | $M\le z^*$. | El objeto más valioso cabe por sí solo. !! Sin esta hipótesis $M$ puede ser mucho mayor que $z^*$ y la cota no sirve.
5 < 3,4 | $\sum_{\hat S}c_j\ge(1-\varepsilon)z^*$. | Se reemplaza.
6~ < b | El costo es $O(n^3/\varepsilon)$. | Los valores redondeados son a lo más $n/\varepsilon$ y la recursión cuesta $O(n^2\max\hat c_j)$.
X a | Un objeto de valor enorme que no cabe hace $M\gg z^*$, y los demás valores se redondean a cero. Se arregla al eliminarlo.
M 2 | $\hat S$ es óptimo para los valores originales. | Sólo lo es para los redondeados. De ahí viene la pérdida.
`,
heldkarp: String.raw`
H a | $C(S,k)$ es el menor costo de un camino desde $1$ que visita $S$ una vez y termina en $k$ | estado
C | $C(S,k)=\min_{m\in S\setminus\{k\}}\{C(S\setminus\{k\},m)+c_{mk}\}$, y el recorrido óptimo se calcula con $O(n^22^n)$ operaciones | recursión
E principio de optimalidad
I Para continuar un recorrido basta saber qué nodos se visitaron y dónde se está, no en qué orden.
1* < a | Si $m$ es el penúltimo nodo, el tramo hasta $m$ es óptimo para $(S\setminus\{k\},m)$. | Si no, se reemplaza por uno mejor sin cambiar el resto.
2 < 1 | Vale la recursión. | Se minimiza sobre $m$.
3 < 2 | El recorrido óptimo es $\min_k\{C(\{2,\dots,n\},k)+c_{k1}\}$. | Se cierra el camino.
4 < 2 | Hay a lo más $(n-1)2^{n-1}$ estados con $n-1$ comparaciones cada uno. | Conteo de subconjuntos y nodos finales.
V a | El conjunto visitado es parte del estado. Si se omite, la recursión describe caminos que repiten nodos.
M 4 | Hay $n!$ estados, tantos como recorridos. | Se agrupan los recorridos con el mismo conjunto y el mismo final. De $n!$ se baja a $n^22^n$.
`,
lqr: String.raw`
H a | $x_{k+1}=Ax_k+Bu_k$ con costo cuadrático aditivo | dinámica lineal
H b | $Q,Q_N\succeq0$ | semidefinida positiva
H c | $R\succ0$ | definida positiva
C | $V_k(x)=x^\top P_kx$ con la recursión de Riccati, y $u_k=-K_kx_k$ | política lineal
E inducción
I El mínimo en $u$ de una función cuadrática conjunta es cuadrático en $x$, y se alcanza en un punto que depende linealmente de $x$.
1~ < | $V_N(x)=x^\top Q_Nx$. | Definición.
2 < 1,a | $V_k(x)=\min_u\{x^\top Qx+u^\top Ru+(Ax+Bu)^\top P(Ax+Bu)\}$. | @optimalidad con mínimos que se alcanzan.
3! < 2,c | La función es cuadrática en $u$ con matriz $R+B^\top PB\succ0$. | $P\succeq0$ y $R\succ0$. !! La hipótesis de inducción debe incluir que $P\succeq0$.
4* < 3 | El mínimo es $u=-(R+B^\top PB)^{-1}B^\top PAx$. | Gradiente nulo en una función estrictamente convexa, @optconvexa.
5 < 4 | Al reemplazar resulta la recursión de Riccati. | Cálculo.
6 < 5,b | $P_k\succeq0$. | $V_k\ge0$ porque es una suma de costos no negativos.
X c | Con $R=0$ y $B=0$ el costo no depende de $u$ y $K_k$ no está definido. Con $R$ negativa el costo puede tender a $-\infty$.
X b | Con $Q_N=-1$, $R=\frac12$ y $A=B=1$ en una etapa, $\frac12u^2-(x+u)^2$ no está acotada inferiormente.
M 3 | La matriz $R+B^\top PB$ es definida positiva porque $B$ tiene rango completo. | No se supone nada sobre $B$. Basta $R\succ0$.
`,
operac: String.raw`
H a | Los conjuntos son convexos y $\phi(x)=Ax+b$ | convexidad
C | Son convexas la intersección, la imagen y la preimagen por $\phi$, las proyecciones, la suma y el producto | convexidad
E verificación
I Una función afín lleva segmentos en segmentos.
1~ < a | La intersección de convexos es convexa. | @convexos
2* < | $\phi(\theta x+(1-\theta)y)=\theta\phi(x)+(1-\theta)\phi(y)$. | Linealidad y pesos que suman $1$.
3 < 2,a | La imagen y la preimagen de un convexo son convexas. | El segmento entre dos imágenes es la imagen del segmento.
4 < 3 | Las proyecciones y la suma $C+D$ son convexas. | Son imágenes por funciones lineales, la suma de $C\times D$.
X a | La imagen de $[0,2\pi]$ por $t\mapsto(\cos t,\operatorname{sen}t)$, que no es afín, es una circunferencia.
M 4 | La unión y la diferencia de convexos son convexas. | $\{0\}\cup\{1\}$ no es convexo.
`,
soporte: String.raw`
H a | $C$ es convexo y no vacío | convexidad
H b | $x_0$ no es interior a $C$, o bien $D$ es convexo, no vacío y disjunto de $C$ | exterior
C | Existe $a\ne0$ con $a^\top x\le a^\top x_0$ en $C$, o con $a^\top x\le a^\top y$ para $x\in C$, $y\in D$ | separación
E límite de separaciones
I Se separa estrictamente a puntos cada vez más cercanos. Los hiperplanos se acumulan porque sus normales viven en una esfera compacta.
1! < a,b | Existe $x_k\to x_0$ con $x_k\notin\overline C$. | Un convexo y su clausura tienen el mismo interior. !! Falla para conjuntos no convexos. Es un hecho propio de los convexos.
2 < 1,a | Hay $a_k$ unitarios con $a_k^\top x<a_k^\top x_k$ para todo $x\in\overline C$. | @separa
3* < 2 | Una subsucesión converge a $a$ unitario. | Compacidad de la esfera.
4 < 3 | $a^\top x\le a^\top x_0$ para todo $x\in C$. | Límite de desigualdades. La estricta se pierde.
5 < a,b | $C-D$ es convexo y $0\notin C-D$. | @operac y conjuntos disjuntos.
6 < 5,4 | Existe $a\ne0$ con $a^\top(x-y)\le0$. | Primera parte con $x_0=0$.
X a | $C$ una circunferencia y $x_0$ su centro.
X b | Dos discos que se superponen no se pueden separar.
M 4 | En el límite se conserva la desigualdad estricta $a^\top x<a^\top x_0$. | Los límites sólo conservan $\le$. Si $x_0\in C$ la estricta es imposible.
M 3 | Una subsucesión de $(a_k)$ converge a $a$, que podría ser cero. | Se normaliza $\|a_k\|=1$ para que el límite también sea unitario. Sin normalizar el argumento falla.
`,
jensen: String.raw`
H a | $f$ es convexa en $D$ | convexidad
H b | $\theta_i\ge0$ y $\sum\theta_i=1$ | combinación convexa
C | $f(\sum\theta_ix_i)\le\sum\theta_if(x_i)$ | desigualdad
E argumento geométrico
I Un promedio de puntos del gráfico queda sobre el gráfico.
1 < a | $\operatorname{epi}f$ es convexo. | Equivale a la convexidad de $f$, @def.fconv.
2* < 1,b | $(\sum\theta_ix_i,\sum\theta_if(x_i))\in\operatorname{epi}f$. | Combinación convexa de $(x_i,f(x_i))$, por @convexos.
3 < 2 | $f(\sum\theta_ix_i)\le\sum\theta_if(x_i)$. | Definición de epígrafo.
X a | $f(x)=-x^2$, $x_1=-1$, $x_2=1$ y pesos $\frac12$ dan $0\le-1$, falso.
X b | $f(x)=x^2$ con pesos $2$ y $-1$ en $x_1=1$, $x_2=0$ da $4\le2$, falso.
ALT Por la tangente | Si $f$ es diferenciable en $z=\sum\theta_ix_i$, $f(x_i)\ge f(z)+\nabla f(z)^\top(x_i-z)$. Al multiplicar por $\theta_i$ y sumar, el término lineal se anula porque $\sum\theta_i(x_i-z)=0$. | Dos líneas, y se extiende a esperanzas. Requiere @primero.
M 2 | El punto promedio está en el gráfico de $f$. | Está en el epígrafo, es decir, sobre el gráfico o encima de él.
`,
primero: String.raw`
H a | $D$ es abierto y convexo | convexidad
H b | $f$ es diferenciable en $D$ | diferenciabilidad
C | $f$ es convexa si y sólo si $f(y)\ge f(x)+\nabla f(x)^\top(y-x)$ para todos $x,y\in D$ | caracterización
E doble implicación
I La pendiente de la cuerda es mayor que la de la tangente. De vuelta, dos tangentes en el punto intermedio reconstruyen la cuerda.
1 < a | Si $f$ es convexa, $\frac{f(x+t(y-x))-f(x)}t\le f(y)-f(x)$ para $0<t\le1$. | Se reordena la definición.
2* < 1,b | Con $t\to0^+$ resulta la desigualdad de la tangente. | Derivada direccional.
3 < a | Recíprocamente, para $z=\theta x+(1-\theta)y$ se aplica la desigualdad en $z$ hacia $x$ y hacia $y$. | $z\in D$ por convexidad.
4 < 3 | Al sumar con pesos $\theta$ y $1-\theta$ los términos lineales se cancelan. | $\theta(x-z)+(1-\theta)(y-z)=0$.
5 < 2,4 | Vale la equivalencia. | Ambas implicaciones.
X a | En $D=(-2,-1)\cup(1,2)$ la función $f(x)=0$ cumple la desigualdad, pero no es convexa según la definición porque $D$ no es convexo.
X b | $f(x)=|x|$ es convexa y no tiene gradiente en $0$. La desigualdad vale con subgradientes.
M 4 | Los términos lineales se cancelan porque $\nabla f(z)=0$. | $z$ es un punto cualquiera. Se cancelan porque $\theta x+(1-\theta)y-z=0$.
M 3 | Se aplica la desigualdad en $x$ hacia $z$ y en $y$ hacia $z$. | Así aparecen dos gradientes distintos que no se cancelan. El punto base debe ser $z$.
`,
segundo: String.raw`
H a | $D$ es abierto y convexo | convexidad
H b | $f$ es de clase $C^2$ | clase C2
C | $f$ es convexa si y sólo si $\nabla^2f\succeq0$ en $D$, y es estrictamente convexa si $\nabla^2f\succ0$ | caracterización
E Taylor
I El resto de Taylor de segundo orden es exactamente lo que separa a la función de su tangente.
1 < a,b | $f(y)=f(x)+\nabla f(x)^\top(y-x)+\frac12(y-x)^\top\nabla^2f(z)(y-x)$ con $z$ en el segmento. | Taylor con resto de Lagrange.
2 < 1 | Si $\nabla^2f\succeq0$ el resto es no negativo y $f$ es convexa. | @primero
3 < 1 | Si $\nabla^2f\succ0$ la desigualdad es estricta y $f$ es estrictamente convexa. | El mismo argumento con $x\ne y$.
4* < b | Si $v^\top\nabla^2f(x)v<0$, por continuidad es negativo en un segmento $x+tv$, $0\le t\le\delta$. | $f$ es $C^2$. !! La continuidad de la hessiana permite pasar de un punto a un segmento.
5 < 4,1 | $f(x+\delta v)<f(x)+\delta\nabla f(x)^\top v$, luego $f$ no es convexa. | Taylor y @primero.
X a | $f(x)=\frac1{x^2}$ en $D=(-1,0)\cup(0,1)$ cumple $f''>0$ en todo $D$. No es convexa, porque $D$ no es convexo y no hay cuerda que comparar entre $-\frac12$ y $\frac12$.
X b | $f(x)=|x|$ es convexa sin tener hessiana en $0$.
M 3 | $f$ es estrictamente convexa si y sólo si $\nabla^2f\succ0$. | $f(x)=x^4$ es estrictamente convexa y $f''(0)=0$. Sólo vale una implicación.
`,
reglas: String.raw`
H a | $f,f_i,F$ son convexas y $w_i\ge0$ | convexidad
H b | En la composición $h\circ f$, $h$ es convexa y no decreciente | monotonía
H c | En el ínfimo parcial, $F$ es convexa en $(x,y)$ y $C$ es convexo | convexidad conjunta
C | Son convexas la suma ponderada, $f(Ax+b)$, el supremo, $h\circ f$ y $\inf_{y\in C}F(x,y)$ | convexidad
E verificación
I Cada regla traduce la desigualdad de la cuerda, y la del supremo es una intersección de epígrafos.
1~ < a | La suma con pesos no negativos y la composición con una función afín son convexas. | Definición.
2* < a | $\operatorname{epi}(\sup f_\alpha)=\bigcap\operatorname{epi}f_\alpha$, que es convexo. | @operac
3! < a,b | $h(f(\theta x+(1-\theta)y))\le h(\theta f(x)+(1-\theta)f(y))\le\theta h(f(x))+(1-\theta)h(f(y))$. | $h$ no decreciente y después convexa. !! La primera desigualdad necesita la monotonía y la segunda la convexidad.
4 < c | Con $y_1,y_2$ casi óptimos para $x_1,x_2$, $g(\theta x_1+(1-\theta)x_2)\le F(\theta(x_1,y_1)+(1-\theta)(x_2,y_2))\le\theta g(x_1)+(1-\theta)g(x_2)+\varepsilon$. | Convexidad conjunta y $C$ convexo.
X a | $f(x)=x^2$ con peso $-1$.
X b | $h(t)=e^{-t}$ es convexa y decreciente, $f(x)=x^2$, y $e^{-x^2}$ no es convexa.
X c | $F(x,y)=xy$ es convexa en cada variable por separado, y $\inf_{y\in[-1,1]}xy=-|x|$ no es convexa.
M 3 | $h\circ f$ es convexa si $h$ y $f$ son convexas. | Falla con $h(t)=e^{-t}$ y $f(x)=x^2$. Hace falta que $h$ sea no decreciente.
M 2 | El ínfimo de funciones convexas es convexo. | $\min\{(x-1)^2,(x+1)^2\}$ no es convexa. La regla es para el supremo.
`,
localglobal: String.raw`
H a | $f$ es convexa | convexidad
H b | $X$ es convexo | convexidad del conjunto
H c | $f$ es estrictamente convexa, sólo para la unicidad | convexidad estricta
C | Todo mínimo local es global, el conjunto de soluciones es convexo y, con $f$ estrictamente convexa, hay a lo más una solución | mínimo global
E contradicción
I Desde un punto que no es mínimo global siempre se puede bajar, y el descenso empieza de inmediato.
1 < | Sea $x^*$ mínimo local y suponga $y\in X$ con $f(y)<f(x^*)$. | Hipótesis para contradecir.
2 < 1,b | $z=x^*+t(y-x^*)\in X$ para $0<t\le1$. | $X$ es convexo.
3* < 2,a | $f(z)\le(1-t)f(x^*)+tf(y)<f(x^*)$. | $f$ es convexa y $t>0$.
4 < 3 | Con $t$ pequeño $z$ está tan cerca de $x^*$ como se quiera, contradicción. | Definición de mínimo local.
5 < a,b | El conjunto de soluciones $X\cap\{f\le p^*\}$ es convexo. | Intersección de convexos, @convexos.
6 < c,b | Dos soluciones distintas darían un punto medio con costo menor. | Convexidad estricta.
X a | $f(x)=x^4-2x^2+\frac12x$ tiene un mínimo local que no es global.
X b | $f(x)=x$ en $X=[0,1]\cup[2,3]$. El punto $2$ es mínimo local y no global.
X c | $f(x)=\max\{|x|-1,0\}$ es convexa y tiene infinitas soluciones.
M 3 | $f(z)\le\min\{f(x^*),f(y)\}$ por convexidad. | La convexidad acota por el promedio ponderado y no por el mínimo. El promedio ya es menor que $f(x^*)$.
M 6 | Una función estrictamente convexa tiene exactamente una solución. | $e^x$ no tiene ninguna. La convexidad estricta da unicidad y no existencia.
`,
optconvexa: String.raw`
H a | $X$ es convexo | convexidad del conjunto
H b | $f$ es convexa | convexidad
H c | $f$ es diferenciable en un abierto que contiene a $X$ | diferenciabilidad
C | $x^*\in X$ es óptimo si y sólo si $\nabla f(x^*)^\top(y-x^*)\ge0$ para todo $y\in X$ | condición de optimalidad
E doble implicación
I Ninguna dirección que entra a $X$ puede bajar el costo, y para una función convexa eso basta en todo $X$.
1 < b,c | Si vale la condición, $f(y)\ge f(x^*)+\nabla f(x^*)^\top(y-x^*)\ge f(x^*)$. | @primero
2! < a,c | Si $\nabla f(x^*)^\top(y-x^*)<0$ para algún $y\in X$, $t\mapsto f(x^*+t(y-x^*))$ decrece cerca de $0$. | Derivada en $t=0$. !! Esta mitad no usa la convexidad de $f$, sólo la de $X$.
3 < 2,a | Hay puntos factibles mejores y $x^*$ no es óptimo. | El segmento está en $X$.
4 < 1,3 | Vale la equivalencia. | Ambas implicaciones.
5~ < 4 | Si $X=\mathbb R^n$ la condición es $\nabla f(x^*)=0$. | Se toma $y=x^*-\nabla f(x^*)$.
X a | $f(x)=(x-1)^2$ en $X=\{0,3\}$. El óptimo es $x^*=0$, con costo $1$ frente a $4$, y sin embargo $f'(0)(3-0)=-6<0$. La condición deja de ser necesaria.
X b | $f(x)=x^3$ en $\mathbb R$ cumple $f'(0)=0$ y $0$ no es mínimo.
X c | $f(x)=|x|$ tiene mínimo en $0$ sin gradiente.
M 1 | Si vale la condición, $f(y)\ge f(x^*)$ por Taylor. | Taylor de primer orden sólo da información cerca de $x^*$. La desigualdad global requiere la convexidad.
`,
};
