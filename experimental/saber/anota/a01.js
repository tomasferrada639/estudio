// Anotaciones de las semanas 1 a 4. Formato explicado en documentacion/ARQUITECTURA.md
export default {
weierstrass: String.raw`
H a | $X$ es compacto | compacidad
H b | $X\ne\varnothing$ | no vacío
H c | $f$ es continua en $X$ | continuidad
C | $f$ alcanza su mínimo en $X$ | existencia
E directa
I La compacidad convierte una sucesión que casi minimiza en un punto, y la continuidad asegura que ese punto minimiza de verdad.
1 < b | Existe una sucesión $(x_k)\subset X$ con $f(x_k)\to p^*=\inf_Xf$. | Definición de ínfimo, que es menor que $+\infty$ porque $X$ no es vacío.
2* < 1,a | Una subsucesión converge, $x_{k_j}\to x^*\in X$. | Compacidad secuencial en $\mathbb R^n$. !! Se usan las dos partes de la compacidad. La acotación da la subsucesión y el cierre asegura que el límite está en $X$.
3! < 2,c | $f(x^*)=\lim_jf(x_{k_j})$. | Continuidad en $x^*$. !! Basta $f(x^*)\le\liminf f(x_{k_j})$, es decir, semicontinuidad inferior.
4 < 1,3 | $f(x^*)=p^*$, luego $p^*$ es finito y se alcanza. | Unicidad del límite.
X a | $f(x)=e^{-x}$ en $X=[0,\infty)$ es continua, su ínfimo es $0$ y no se alcanza.
V b | Con $X=\varnothing$ la afirmación es falsa por convención, porque no hay puntos. La hipótesis sólo excluye ese caso.
X c | $f(x)=x$ si $0<x\le1$ y $f(0)=1$ en $X=[0,1]$. El ínfimo es $0$ y no se alcanza.
ALT Por cubrimientos | Si $f$ no alcanza $p^*$, los conjuntos $U_\alpha=\{x\in X:f(x)>\alpha\}$ con $\alpha>p^*$ son abiertos en $X$ por continuidad y cubren $X$. Por compacidad basta un número finito, y como están encajados basta el de menor $\alpha$, digamos $\alpha_0>p^*$. Entonces $f>\alpha_0$ en todo $X$, lo que contradice que $p^*$ sea el ínfimo. | Evita las sucesiones y vale en cualquier espacio topológico compacto.
M 2 | Como $X$ es acotado, una subsucesión converge a un punto $x^*\in X$. | La acotación sólo entrega un límite en $\overline X$. En $X=(0,1]$ la sucesión $\frac1k$ converge fuera de $X$. Falta que $X$ sea cerrado.
M 3 | Como $f(x_{k_j})\to p^*$ y $x_{k_j}\to x^*$, se tiene $f(x^*)=p^*$ para cualquier función $f$. | Sin continuidad el valor en el límite puede ser distinto del límite de los valores.
`,
coerciva: String.raw`
H a | $X$ es cerrado | cerrado
H b | $X\ne\varnothing$ | no vacío
H c | $f$ es continua en $X$ | continuidad
H d | $f$ es coerciva en $X$ | coercividad
C | $f$ alcanza su mínimo en $X$ | existencia
E reducción a un caso conocido
I La coercividad permite olvidar los puntos lejanos. Lo que queda es un compacto y se aplica Weierstrass.
1 < b | Se toma $x_0\in X$ y $L=\{x\in X:f(x)\le f(x_0)\}$, que contiene a $x_0$. | $X$ no es vacío.
2* < 1,d | $L$ es acotado. | Coercividad con $\alpha=f(x_0)$.
3! < 1,a,c | $L$ es cerrado. | Es la preimagen de $(-\infty,f(x_0)]$ por una función continua, dentro de un cerrado. !! Se necesitan ambas hipótesis. Si $X$ no es cerrado, $L$ es cerrado en $X$ pero no en $\mathbb R^n$.
4 < 2,3 | $L$ es compacto y no vacío. | Heine–Borel en $\mathbb R^n$.
5 < 4,c | Existe $x^*\in L$ que minimiza $f$ en $L$. | Se aplica @weierstrass.
6 < 5,1 | Si $x\in X\setminus L$, entonces $f(x)>f(x_0)\ge f(x^*)$. | Definición de $L$ y $x_0\in L$.
7 < 5,6 | $x^*$ es mínimo en $X$. | Todo punto está en $L$ o fuera de $L$.
X a | $f(x)=x^2$ en $X=\mathbb R\setminus\{0\}$. El ínfimo es $0$ y no se alcanza.
V b | Sólo excluye el caso trivial sin puntos factibles.
X c | $f(x)=x^2$ si $x\ne0$ y $f(0)=1$, en $X=\mathbb R$. Es coerciva y su ínfimo $0$ no se alcanza.
X d | $f(x)=e^{-x}$ en $X=\mathbb R$.
ALT Con una sucesión minimizante | Sea $f(x_k)\to p^*$. Si $(x_k)$ no fuera acotada, una subsucesión cumpliría $\|x_{k_j}\|\to\infty$ y por coercividad $f(x_{k_j})\to+\infty$, lo que contradice $p^*<\infty$. Luego $(x_k)$ es acotada, una subsucesión converge a $x^*\in X$ porque $X$ es cerrado, y por continuidad $f(x^*)=p^*$. | No requiere construir el conjunto $L$ y muestra que toda sucesión minimizante es acotada.
M 3 | $L$ es cerrado porque es la preimagen de un cerrado por la función continua $f$, aunque $X$ no sea cerrado. | La preimagen es cerrada relativa a $X$. Con $X=\mathbb R\setminus\{0\}$ y $f(x)=x^2$, $L=[-1,1]\setminus\{0\}$ no es cerrado.
M 2 | $L$ es acotado porque $f$ es continua y $X$ es cerrado. | Para $e^{-x}$ en $\mathbb R$ los conjuntos de nivel no son acotados. Se necesita la coercividad.
`,
epigrafo: String.raw`
H a | $p$ es el valor óptimo de minimizar $f$ en $X$ y $q$ el de minimizar $t$ sujeto a $x\in X$, $f(x)\le t$ | optimalidad
C | $p=q$, y $x^*$ es solución del primero si y sólo si $(x^*,f(x^*))$ lo es del segundo | equivalencia
E doble desigualdad
I Minimizar una función es bajar un techo horizontal hasta tocar su gráfico.
1 < a | Si $x\in X$, el par $(x,f(x))$ es factible para el segundo problema, luego $q\le f(x)$. | Se cumple $f(x)\le t$ con igualdad.
2 < 1 | $q\le p$. | Se toma ínfimo en $x\in X$.
3* < a | Si $(x,t)$ es factible, $p\le f(x)\le t$, luego $p\le q$. | Definición de ínfimo y de la restricción.
4 < 2,3 | $p=q$. | Dos desigualdades.
5 < 4 | $f(x^*)=p$ si y sólo si $(x^*,f(x^*))$ tiene costo $q$. | Los costos son el mismo número.
V a | No hay hipótesis sobre $f$ ni sobre $X$. Vale para cualquier función real, también si el ínfimo no se alcanza o es $-\infty$.
M 3 | Si $(x,t)$ es factible, entonces $f(x)=t$, luego $q=p$. | La restricción permite $t>f(x)$. La igualdad sólo se tiene en las soluciones.
`,
reduce: String.raw`
H a | El problema es lineal, con un número finito de restricciones | linealidad
C | Existe un problema equivalente en forma estándar | equivalencia
E construcción
I Cada tipo de restricción o de variable se traduce por separado, y la traducción se puede deshacer conservando el costo.
1 < a | Cada $a_i^\top x\le b_i$ se cambia por $a_i^\top x+s_i=b_i$ con $s_i\ge0$, y cada $a_i^\top x\ge b_i$ por $a_i^\top x-s_i=b_i$. | La holgura queda determinada por $x$.
2* < a | Cada variable libre se cambia por $x_j=x_j^+-x_j^-$ con $x_j^\pm\ge0$, y cada $x_j\le0$ por $-x_j'$. | Todo real es diferencia de dos no negativos.
3 < 1,2 | Todo punto factible original produce uno del nuevo problema con el mismo costo. | Se eligen $x_j^+=\max\{x_j,0\}$, $x_j^-=\max\{-x_j,0\}$.
4 < 1,2 | Todo punto factible del nuevo problema produce uno del original con el mismo costo. | Se reemplaza $x_j=x_j^+-x_j^-$ y se omiten las holguras. !! La correspondencia no es biyectiva, porque $(x_j^++t,x_j^-+t)$ representa el mismo $x_j$.
5 < 3,4 | Los valores óptimos coinciden y las soluciones se corresponden. | Doble desigualdad entre ínfimos.
V a | Las sustituciones de variables y holguras valen también con costo no lineal. La linealidad sólo se usa para que el resultado sea un problema lineal.
M 4 | La correspondencia entre puntos factibles de ambos problemas es una biyección. | Cada variable libre tiene infinitas descomposiciones $x_j^+-x_j^-$. La equivalencia no necesita biyección.
`,
convexos: String.raw`
H a | Los conjuntos $C_i$ son convexos | convexidad
C | La intersección es convexa, todo poliedro es convexo, un convexo contiene las combinaciones convexas de sus puntos y la envoltura de finitos puntos es convexa | convexidad
E inducción
I Una combinación de $k$ puntos es una combinación de dos, el último punto y una combinación de los demás.
1~ < a | Si $x,y\in\bigcap C_i$, el segmento está en cada $C_i$ y por lo tanto en la intersección. | Definición de convexidad.
2~ < | Un semiespacio es convexo, porque $a^\top(\lambda x+(1-\lambda)y)\ge\lambda\beta+(1-\lambda)\beta=\beta$. | Linealidad y $\lambda\in[0,1]$.
3 < 1,2 | Un poliedro es convexo. | Es intersección de semiespacios.
4* < a | Si $\lambda_k<1$, $\sum_{i\le k}\lambda_ix^i=\lambda_kx^k+(1-\lambda_k)\sum_{i<k}\frac{\lambda_i}{1-\lambda_k}x^i$, y la última suma está en el conjunto por inducción en $k$. | Los pesos $\frac{\lambda_i}{1-\lambda_k}$ son no negativos y suman $1$. !! El caso $\lambda_k=1$ se trata aparte, porque se dividiría por cero.
5 < 4 | Un convexo contiene las combinaciones convexas de sus puntos. | Definición de convexidad para dos puntos.
6 < | La combinación con peso $\theta$ de $\sum\lambda_ix^i$ y $\sum\mu_ix^i$ tiene coeficientes $\theta\lambda_i+(1-\theta)\mu_i\ge0$ que suman $1$. | Cálculo directo.
X a | La intersección de conjuntos no convexos puede no serlo. Basta un solo conjunto no convexo.
M 1 | La intersección y la unión de convexos son convexas. | $[0,1]\cup[2,3]$ no es convexo.
`,
equivalen: String.raw`
H a | $P$ es un poliedro descrito por finitas restricciones | finitud
H b | $x^*\in P$ | factibilidad
C | Son equivalentes que $x^*$ sea vértice, punto extremo y solución básica factible | equivalencia
E ciclo de implicaciones
I Un punto es una esquina cuando sus restricciones activas no dejan ninguna dirección libre para moverse en ambos sentidos.
1 < b | Vértice implica extremo. Si $x^*=\lambda y+(1-\lambda)z$ con $y,z\ne x^*$, entonces $c^\top x^*=\lambda c^\top y+(1-\lambda)c^\top z>c^\top x^*$. | El costo $c$ del vértice es estrictamente menor en $x^*$.
2 < b | Si $x^*$ no es SBF, los $a_i$ activos generan un subespacio propio y existe $d\ne0$ con $a_i^\top d=0$ para todos ellos. | Un subespacio propio tiene complemento ortogonal no trivial.
3! < 2,a | $x^*\pm\varepsilon d\in P$ para $\varepsilon>0$ pequeño. | Las activas se conservan y las demás son estrictas. !! Aquí se usa que hay un número finito de restricciones. Con infinitas, el $\varepsilon$ podría ser cero.
4 < 3 | Extremo implica SBF. | $x^*$ sería punto medio de dos puntos de $P$, contrarrecíproco.
5* < b | Con $c=\sum_{i\in I}a_i$, $c^\top x\ge\sum_{i\in I}b_i=c^\top x^*$ para todo $x\in P$. | Se suman las restricciones activas.
6 < 5 | La igualdad obliga a $a_i^\top x=b_i$ para todo $i\in I$. | Una suma de términos no negativos es cero sólo si todos lo son.
7 < 6 | SBF implica vértice. | Hay $n$ vectores independientes entre los $a_i$, luego el sistema tiene solución única $x^*$.
8 < 1,4,7 | Las tres nociones coinciden. | Vértice $\Rightarrow$ extremo $\Rightarrow$ SBF $\Rightarrow$ vértice.
X a | En el disco unitario todos los puntos del borde son extremos y son vértices, pero no hay soluciones básicas, porque el disco no se describe con finitas desigualdades. Además en un convexo cualquiera un extremo puede no ser vértice, como ocurre en los puntos donde un segmento se une a un arco tangente.
V b | Sólo fija el contexto. Las soluciones básicas pueden ser infactibles, y entonces no son vértices.
ALT Extremo implica vértice sin pasar por SBF | No es posible en general. Para convexos que no son poliedros la implicación es falsa, de modo que cualquier demostración debe usar la descripción finita. | Muestra que la hipótesis de finitud es esencial y dónde actúa.
M 3 | Como las restricciones no activas son estrictas en $x^*$, siguen siéndolo cerca aunque sean infinitas. | Con infinitas restricciones las holguras pueden tener ínfimo cero. En el disco, visto como intersección de semiespacios tangentes, no hay $\varepsilon$ común.
M 6 | La igualdad $c^\top x=c^\top x^*$ implica $x=x^*$ porque $c\ne0$. | Un solo hiperplano contiene muchos puntos. Se necesitan las $n$ igualdades independientes.
`,
finitos: String.raw`
H a | $P\subset\mathbb R^n$ está descrito por $m$ desigualdades | finitud
C | $P$ tiene a lo más $\binom mn$ soluciones básicas | finitud
E conteo
I Una solución básica queda determinada por las $n$ restricciones que elige.
1 < a | Cada solución básica corresponde a $n$ restricciones activas linealmente independientes. | @def.basica
2* < 1 | Cada elección de $n$ restricciones independientes determina un único punto. | Un sistema cuadrado invertible tiene solución única.
3 < 2 | Hay a lo más $\binom mn$ soluciones básicas. | Número de elecciones.
4 < 3 | El número de vértices es finito. | Todo vértice es solución básica por @equivalen.
X a | El disco unitario tiene infinitos puntos extremos.
M 2 | Hay exactamente $\binom mn$ soluciones básicas. | Algunas elecciones son dependientes y otras distintas entregan el mismo punto, que es el caso degenerado.
`,
basest: String.raw`
H a | $P=\{Ax=b,\ x\ge0\}$ con $A\in\mathbb R^{m\times n}$ | forma estándar
H b | $A$ tiene rango $m$ | rango completo
C | $x$ es solución básica si y sólo si $Ax=b$ y hay $m$ columnas independientes fuera de las cuales $x$ se anula | caracterización
E doble implicación
I Elegir restricciones activas equivale a elegir qué variables se anulan, y lo que queda es un sistema cuadrado.
1 < a | Si existen los índices, $x_i=0$ fuera de ellos y $Ax=b$ determinan $x$ de manera única. | $\sum_iA_{B(i)}x_{B(i)}=b$ tiene solución única, por independencia.
2 < 1 | El rango de las restricciones activas es $n$ y $x$ es solución básica. | Solución única equivale a rango $n$.
3 < a | Si $x$ es solución básica con componentes no nulas $x_{B(1)},\dots,x_{B(k)}$, el sistema $\sum_{i\le k}A_{B(i)}z_i=b$ tiene solución única. | Las restricciones activas determinan $x$.
4 < 3 | $A_{B(1)},\dots,A_{B(k)}$ son independientes, luego $k\le m$. | Unicidad de la solución.
5! < 4,b | Se agregan $m-k$ columnas hasta completar $m$ independientes, con variables nulas. | Teorema de extensión a una base de $\mathbb R^m$. !! Sin rango $m$ no se puede completar. Es el único lugar donde se usa la hipótesis.
6 < 2,5 | Vale la equivalencia. | Ambas implicaciones.
X b | Con $A=\begin{pmatrix}1&1\\1&1\end{pmatrix}$ y $b=(1,1)$, el punto $(1,0)$ es solución básica y no hay dos columnas independientes.
V a | La forma estándar no restringe el problema por @reduce, sólo la forma de escribirlo.
M 5 | Se pueden completar $m$ columnas independientes porque $m\le n$. | Con filas repetidas $m\le n$ y el rango es menor que $m$.
`,
recta: String.raw`
H a | $P=\{x:a_i^\top x\ge b_i,\ i\le m\}$ | finitud
H b | $P\ne\varnothing$ | no vacío
C | Son equivalentes que $P$ tenga un punto extremo, que no contenga rectas y que haya $n$ vectores $a_i$ independientes | equivalencia
E algoritmo que termina
I Desde cualquier punto se avanza sin perder las restricciones activas hasta chocar con una nueva. Si no hay rectas, siempre se choca.
1 < b | Se parte de $x\in P$ con conjunto activo $I$. Si los $a_i$ activos generan $\mathbb R^n$, $x$ es SBF. | @def.basica
2 < 1 | Si no, existe $d\ne0$ con $a_i^\top d=0$ para todo $i\in I$. | Complemento ortogonal no trivial.
3* < 2,a | Como la recta $x+\lambda d$ no está contenida en $P$, alguna restricción $j\notin I$ se activa en un primer $\lambda^*$. | Hay finitas restricciones, y cada una que se viola lo hace a partir de un valor finito.
4! < 3 | $a_j$ no es combinación de los $a_i$ activos, luego el rango activo aumenta. | $a_j^\top d\ne0$ y $a_i^\top d=0$ para $i\in I$. !! Sin este argumento el proceso podría no avanzar.
5 < 4 | Tras a lo más $n$ pasos se llega a una SBF. | El rango es a lo más $n$.
6 < 5 | Sin rectas hay un punto extremo. | @equivalen
7 < | Si hay un punto extremo, es SBF y hay $n$ vectores independientes. | @equivalen y @def.basica
8 < a | Si hay $n$ vectores independientes y $x+\lambda d\in P$ para todo $\lambda\in\mathbb R$, entonces $a_i^\top d=0$ para todo $i$ y $d=0$. | Una función afín acotada inferiormente en toda la recta es constante.
9 < 6,7,8 | Las tres condiciones son equivalentes. | Se cierra el ciclo.
X a | Un convexo cerrado cualquiera sin rectas también tiene puntos extremos, pero la tercera condición no tiene sentido y el argumento finito no se aplica.
X b | $\{x\in\mathbb R:x\ge1,\ -x\ge0\}=\varnothing$ tiene un vector independiente, no contiene rectas y no tiene puntos extremos.
M 8 | Si hay $n$ vectores independientes, $P$ es acotado. | $\{x\ge0\}$ cumple la condición y no es acotado. No contener rectas no impide contener semirrectas.
M 4 | El rango aumenta porque la restricción $j$ no estaba activa antes. | No basta que sea nueva, porque $a_j$ podría ser combinación de las anteriores. Se necesita $a_j^\top d\ne0$.
`,
siempre: String.raw`
H a | $P\ne\varnothing$ es un politopo o está en forma estándar | no vacío
C | $P$ tiene al menos una solución básica factible | existencia
E aplicación directa
I Ninguno de los dos tipos de conjunto deja espacio para una recta completa.
1 < a | Un conjunto acotado no contiene rectas. | Una recta no es acotada.
2 < a | Un subconjunto de $\{x\ge0\}$ no contiene rectas. | En $x+\lambda d$ con $d\ne0$ alguna coordenada se hace negativa.
3 < 1,2 | $P$ tiene un punto extremo, que es SBF. | @recta y @equivalen
X a | El semiplano $\{x_1\ge0\}\subset\mathbb R^2$ no es acotado ni está en forma estándar, contiene rectas y no tiene vértices.
M 2 | Todo poliedro contenido en un semiespacio tiene un punto extremo. | $\{x_1\ge0\}$ en $\mathbb R^2$ está en un semiespacio y contiene rectas verticales.
`,
fundamental: String.raw`
H a | $P$ es un poliedro con al menos un punto extremo | punto extremo
H b | El problema de minimizar $c^\top x$ en $P$ tiene solución | existencia
C | Existe un punto extremo de $P$ que es solución | punto extremo óptimo
E descenso a un subconjunto
I El conjunto de soluciones es otro poliedro, tiene esquinas, y una esquina de las soluciones es una esquina de todo $P$.
1 < b | $Q=\{x\in P:c^\top x=v\}$ es un poliedro no vacío. | Se agrega una igualdad a $P$.
2 < a,1 | $Q$ no contiene rectas. | $P$ no las contiene por @recta y $Q\subset P$.
3 < 1,2 | $Q$ tiene un punto extremo $x^*$. | @recta
4* < 3 | Si $x^*=\lambda y+(1-\lambda)z$ con $y,z\in P$, entonces $c^\top y=c^\top z=v$. | $c^\top y\ge v$, $c^\top z\ge v$ y su promedio es $v$.
5 < 4 | $y,z\in Q$, lo que contradice que $x^*$ sea extremo de $Q$. | Definición de $Q$.
6 < 5 | $x^*$ es extremo de $P$ y es solución. | Conclusión por contradicción.
X a | Minimizar $x_1$ en $\{x\in\mathbb R^2:x_1\ge0\}$ tiene soluciones, pero $P$ no tiene puntos extremos.
X b | Minimizar $-x$ en $[0,\infty)$. Hay un punto extremo y no hay solución.
M 5 | Un punto extremo de un subconjunto de $P$ siempre es extremo de $P$. | El punto medio de un lado es extremo de sí mismo como subconjunto. Se usa que $Q$ es una cara, es decir, el paso anterior.
M 6 | Todas las soluciones del problema son puntos extremos. | Si hay varias soluciones, los puntos intermedios también lo son y no son extremos.
`,
alcanza: String.raw`
H a | $P$ es un poliedro con al menos un punto extremo | punto extremo
H b | El valor óptimo es finito | acotado inferiormente
C | Existe un punto extremo óptimo | existencia
E algoritmo que termina
I Desde cualquier punto se llega a un vértice sin que el costo suba. Como hay finitos vértices, el mejor de ellos es óptimo.
1 < | Si el rango activo en $x$ es menor que $n$, existe $d\ne0$ ortogonal a las restricciones activas, con $c^\top d\le0$. | Se cambia $d$ por $-d$ si es necesario.
2* < 1,b | Si $c^\top d<0$, la semirrecta $x+\lambda d$ sale de $P$ y aparece una restricción nueva. | Si no saliera, el costo no estaría acotado.
3! < 1,a | Si $c^\top d=0$, la recta sale de $P$ en alguno de los dos sentidos. | $P$ no contiene rectas por @recta. !! El costo no cambia en ninguno de los sentidos, por lo que se puede elegir.
4 < 2,3 | El rango activo aumenta y el costo no aumenta. | La restricción nueva es independiente de las anteriores.
5 < 4 | Tras a lo más $n$ pasos hay una SBF $w$ con $c^\top w\le c^\top x$. | El rango es a lo más $n$.
6 < 5 | La SBF de menor costo $w^*$ cumple $c^\top w^*\le c^\top x$ para todo $x\in P$. | Hay finitas SBF por @finitos.
X a | En $\{x_1\ge0\}\subset\mathbb R^2$ el valor es finito y se alcanza, pero no en un punto extremo, porque no hay.
X b | Minimizar $-x$ en $[0,\infty)$.
ALT Por representación | Si $P$ tiene puntos extremos $x^1,\dots,x^r$ y direcciones extremas $w^1,\dots,w^s$, todo $x\in P$ es $\sum\lambda_ix^i+\sum\theta_jw^j$ con $\lambda\ge0$, $\sum\lambda_i=1$, $\theta\ge0$. Si algún $c^\top w^j<0$ el valor es $-\infty$. Si no, $c^\top x\ge\sum\lambda_ic^\top x^i\ge\min_ic^\top x^i$. | Es más corta, pero depende de @represent, que se prueba después.
M 6 | Como para todo $x$ hay una SBF no peor, existe una SBF óptima, aunque hubiera infinitas. | Con infinitas SBF el mínimo de sus costos podría no alcanzarse. La finitud es necesaria.
M 2 | Si $c^\top d<0$, la semirrecta sale de $P$ porque $P$ es acotado. | $P$ puede no ser acotado. Sale porque el costo está acotado inferiormente en $P$.
`,
tricotomia: String.raw`
H a | El problema es lineal, con finitas restricciones | linealidad
C | El problema es infactible, no acotado o tiene solución | existencia
E aplicación directa
I En programación lineal no existe el caso de un ínfimo finito que no se alcanza.
1 < a | El problema equivale a uno en forma estándar. | @reduce
2 < 1 | Si es factible, el poliedro en forma estándar tiene puntos extremos. | @siempre
3* < 2 | Si además el valor es finito, se alcanza. | @alcanza
4 < 3 | Se cumple una de las tres alternativas. | La equivalencia conserva valores y soluciones.
X a | Minimizar $e^{-x}$ en $[0,\infty)$ es factible, acotado inferiormente y no tiene solución.
M 3 | Si el valor es finito se alcanza por el teorema de Weierstrass. | El poliedro puede no ser compacto y el costo lineal no es coercivo.
`,
fourier: String.raw`
H a | $P\subset\mathbb R^{n+k}$ es un poliedro | finitud
C | La proyección de $P$ sobre $\mathbb R^n$ es un poliedro | cerradura
E eliminación de variables
I Existe un $y$ entre varias cotas inferiores y varias superiores si y sólo si cada inferior es menor o igual que cada superior.
1 < | Basta eliminar una variable $y\in\mathbb R$ y repetir $k$ veces. | Inducción en $k$.
2 < a,1 | Cada restricción entrega una cota $y\ge f_i(x)$, una cota $y\le g_j(x)$ o una condición $h_k(x)\ge0$, todas afines. | Se despeja $y$ según el signo de su coeficiente.
3* < 2 | Existe $y$ si y sólo si $\max_if_i(x)\le\min_jg_j(x)$ y $h_k(x)\ge0$. | Se puede tomar cualquier $y$ entre ambos valores.
4! < 3,2 | La condición equivale a $f_i(x)\le g_j(x)$ para todos los pares, que son finitas desigualdades lineales. | Un máximo es menor o igual que un mínimo si todos los pares lo cumplen. !! Se necesita que sean finitas para que el resultado sea un poliedro.
5 < 4 | La proyección es un poliedro. | Definición de poliedro.
X a | La proyección de un conjunto cerrado y convexo que no es poliedro puede no ser cerrada. La de $\{(x,y):xy\ge1,\ x>0\}$ sobre el eje $x$ es $(0,\infty)$.
M 4 | La proyección de $P$ está descrita por a lo más tantas desigualdades como $P$. | El número de pares puede crecer hasta cerca de $m^2/4$ en cada eliminación.
`,
optimal: String.raw`
H a | $x$ es una SBF de base $B$ del problema en forma estándar | forma estándar
H b | $\bar c\ge0$ | costos reducidos no negativos
H c | $x$ es no degenerada, sólo para el recíproco | no degeneración
C | Si $\bar c\ge0$, $x$ es óptima. Si $x$ es óptima y no degenerada, $\bar c\ge0$ | optimalidad
E identidad exacta
I El costo reducido es la derivada del costo al hacer entrar una variable, y la diferencia de costo con cualquier punto factible es una suma de esos costos con pesos no negativos.
1 < a | Si $y\in P$ y $d=y-x$, entonces $Ad=0$. | $Ay=Ax=b$.
2 < 1 | $d_B=-\sum_{j\in N}B^{-1}A_jd_j$. | Se despeja con $B$ invertible.
3* < 2 | $c^\top d=\sum_{j\in N}\bar c_jd_j$. | Se reemplaza $d_B$ y se usa @def.reducido.
4 < a | $d_j\ge0$ para todo $j\in N$. | $x_j=0$ e $y_j\ge0$.
5 < 3,4,b | $c^\top(y-x)\ge0$ para todo $y\in P$. | Suma de productos no negativos.
6! < a,c | Si $\bar c_j<0$ y $x$ no es degenerada, la dirección básica $d^j$ es factible. | $x_B>0$ permite avanzar un $\theta>0$. !! En un vértice degenerado el paso puede ser cero, y el recíproco falla.
7 < 6 | El costo disminuye al avanzar, luego $x$ no es óptima. | Contrarrecíproco con @def.dirfac.
X b | Con $\bar c_j<0$ en un punto no degenerado, $x$ no es óptima, por la segunda parte.
X c | Minimizar $-x_1$ sujeto a $x_1+x_2=0$, $x\ge0$. El único punto factible es óptimo. Con la base $x_2$, $\bar c_1=-1<0$.
V a | Es el contexto. Todo problema lineal se puede llevar a forma estándar.
M 6 | Si $\bar c_j<0$, la dirección básica $d^j$ siempre permite avanzar y bajar el costo. | Si $x$ es degenerada el cociente mínimo puede ser cero.
M 4 | $d_j\ge0$ para todo $j$, porque $y\ge0$. | Para las variables básicas $d_j=y_j-x_j$ puede ser negativo. Sólo vale para las no básicas, en que $x_j=0$.
`,
cambio: String.raw`
H a | $u=B^{-1}A_j$ tiene alguna componente positiva | dirección acotada
H b | $\ell$ alcanza el mínimo cociente $\theta^*=\min_{u_i>0}x_{B(i)}/u_i$ | cociente mínimo
C | $\bar B$ es una base e $y=x+\theta^*d$ es su SBF, con costo $c^\top x+\theta^*\bar c_j$ | cambio de base
E verificación
I La variable que sale es la primera en llegar a cero, y como su coeficiente $u_\ell$ no es nulo la nueva matriz sigue siendo invertible.
1 < a,b | $Ay=b$, $y\ge0$ e $y_{B(\ell)}=0$. | $Ad=0$ y la elección del menor cociente.
2* < b | $\det(B^{-1}\bar B)=u_\ell>0$. | $B^{-1}\bar B=[e_1\cdots u\cdots e_m]$ con $u$ en la columna $\ell$.
3 < 2 | $\bar B$ es invertible. | Determinante no nulo.
4 < 1,3 | $y$ es la solución básica de $\bar B$. | Cumple $Ay=b$ y se anula fuera de $\bar B$, por @basest.
5 < 4 | El costo es $c^\top x+\theta^*\bar c_j$. | $c^\top d=\bar c_j$.
X a | Si $u\le0$ no hay cociente y la semirrecta $x+\theta d$ es factible para todo $\theta\ge0$.
X b | Si se elige otro índice con $u_i>0$, alguna variable se hace negativa y el punto no es factible.
M 2 | $\bar B$ es invertible porque $A_j$ no pertenece a $B$. | Una columna distinta puede ser combinación de las demás. Se necesita $u_\ell\ne0$.
`,
termina: String.raw`
H a | El problema es factible | factibilidad
H b | Todas las SBF son no degeneradas | no degeneración
C | El simplex termina, con una base óptima o con una dirección de costo $-\infty$ | término finito
E monotonía y finitud
I El costo baja estrictamente en cada paso, por lo que no se puede volver a una base, y las bases son finitas.
1 < a | Se parte de una SBF, que existe. | @siempre
2 < | Si $\bar c\ge0$, la solución es óptima. | @optimal
3 < | Si $\bar c_j<0$ y $u\le0$, $d$ cumple $Ad=0$, $d\ge0$, $c^\top d<0$ y el costo es $-\infty$. | La semirrecta es factible.
4* < b | En otro caso $\theta^*>0$ y el costo disminuye estrictamente. | $x_B>0$ y @cambio.
5 < 4 | Ninguna SBF se repite. | El costo es una función estrictamente decreciente de la iteración.
6 < 5,1 | El método termina. | Hay finitas SBF por @finitos.
X a | Si el problema es infactible no hay SBF inicial. La primera fase lo detecta.
X b | Con degeneración y la regla del costo reducido más negativo existen ejemplos que repiten bases, como el de Beale.
M 5 | Ninguna SBF se repite porque en cada iteración cambia la base. | Con degeneración pueden cambiar las bases sin que cambie el punto, y volver a la inicial.
`,
tablaok: String.raw`
H a | La tabla corresponde a la base $B$ | base
C | Después del pivote la tabla corresponde a $\bar B$ | invariante
E álgebra de filas
I Pivotear es multiplicar por una matriz invertible, y la fila cero queda determinada por anularse en las variables básicas.
1 < a | Las operaciones de filas equivalen a premultiplicar por una matriz invertible $Q$ con $Qu=e_\ell$ y $Qe_i=e_i$ si $i\ne\ell$. | Operaciones elementales.
2* < 1 | $QB^{-1}\bar B=I$, luego $QB^{-1}=\bar B^{-1}$. | Las columnas de $B^{-1}\bar B$ son $e_i$ y $u$.
3 < 2 | Las filas $1$ a $m$ son $\bar B^{-1}[\,b\mid A\,]$. | Se aplica $Q$ a $B^{-1}[\,b\mid A\,]$.
4 < 1 | La fila cero tiene la forma $[\,0\mid c^\top]-p^\top[\,b\mid A\,]$ para algún $p$. | Se suma un múltiplo de una fila que es combinación de filas de $[\,b\mid A\,]$.
5 < 4 | $p^\top=c_{\bar B}^\top\bar B^{-1}$. | Las entradas de las variables de $\bar B$ son cero.
V a | Es un invariante. Se cumple al inicio por construcción.
M 5 | La fila cero es correcta porque el pivote no la modifica. | El pivote anula en ella la entrada de la variable que entra, de modo que cambia.
`,
bland: String.raw`
H a | Se usa la regla de Bland para entrar y salir | regla del menor índice
C | El simplex no repite bases y termina | término finito
E contradicción
I En un ciclo se mira la variable de mayor índice que participa. Al salir y al entrar entrega signos incompatibles.
1 < | Si una base se repite, el costo es constante en el ciclo, todos los pasos son $\theta^*=0$ y $x$ no cambia. | El costo nunca aumenta.
2* < 1 | Sea $F$ el conjunto de variables que entran y salen en el ciclo, todas nulas en $x$, y $t$ su mayor índice. | $F$ es finito y no vacío.
3 < 2,a | En una base $B$ del ciclo sale $t$ y entra $s$, con $\bar c_s<0$ y $u_t>0$. En otra base $B^*$ entra $t$, luego $c^*_t<0$ y $c^*_j\ge0$ para $j<t$. | Regla de entrada de Bland.
4! < 3 | $(c^*)^\top d=c^\top d=\bar c_s<0$, con $d$ la dirección básica de $s$ en $B$. | $Ad=0$ y $c^*-c$ es combinación de filas de $A$. !! Es la identidad que conecta dos bases distintas del ciclo.
5 < 4 | Existe $r$ con $c^*_rd_r<0$, y $r\in F$ con $r\le t$. | $d_r\ne0$ obliga a $r\in B\cup\{s\}$ y $c^*_r\ne0$ a $r\notin B^*$.
6 < 5,3 | $r<t$, luego $c^*_r>0$, $d_r<0$ y $u_r>0$. | $c^*_td_t=-c^*_tu_t>0$, de modo que $r\ne t$.
7 < 6,a,1 | La regla habría elegido $r$ para salir en lugar de $t$, contradicción. | $x_r=0$ y $u_r>0$ dan cociente mínimo, y $r<t$.
X a | Con la regla del costo reducido más negativo el simplex puede ciclar.
M 7 | La contradicción aparece porque $r$ debía entrar antes que $t$. | $r$ ya es básica en $B$. Lo que se contradice es la regla de salida.
M 1 | Si una base se repite, el costo disminuyó y volvió a aumentar. | El costo del simplex nunca aumenta. En un ciclo permanece constante.
`,
lexico: String.raw`
H a | Las filas $1$ a $m$ de la tabla inicial son lexicográficamente positivas | orden inicial
H b | Se usa la regla lexicográfica de salida | regla lexicográfica
C | Las filas siguen siendo positivas, la fila cero aumenta estrictamente y el método termina | término finito
E monotonía y finitud
I Si el costo no distingue dos bases, se agregan más coordenadas hasta que alguna las distinga.
1 < a,b | Las filas $1$ a $m$ siguen siendo lexicográficamente positivas. | La regla elige el menor cociente lexicográfico, único porque las filas son independientes.
2* < 1 | A la fila cero se le suma $-\bar c_j/u_\ell>0$ veces una fila lexicográficamente positiva, luego aumenta estrictamente. | $\bar c_j<0$ y $u_\ell>0$.
3 < 2 | Ninguna base se repite. | La fila cero está determinada por la base.
4 < 3 | El método termina. | Hay finitas bases.
X b | Con otra regla de salida las filas pueden perder el signo y el argumento se pierde. El simplex puede ciclar.
V a | Siempre se puede lograr al reordenar las columnas de modo que las primeras formen la identidad.
M 3 | Ninguna base se repite porque el costo aumenta estrictamente. | El costo es sólo la primera coordenada y puede no cambiar. Aumenta la fila completa en el orden lexicográfico.
`,
fase1: String.raw`
H a | $b\ge0$ en el problema auxiliar $\min\sum y_i$, $Ax+y=b$, $x,y\ge0$ | no negatividad
C | $P=\{Ax=b,\ x\ge0\}\ne\varnothing$ si y sólo si el valor auxiliar es cero | factibilidad
E doble implicación
I La suma de las variables artificiales mide cuánto falta para cumplir las restricciones.
1 < | Si $x\in P$, $(x,0)$ es factible con costo cero, que es el menor posible. | $y\ge0$.
2 < a | El problema auxiliar es factible, con $x=0$ e $y=b$, y su costo está acotado por cero. | $b\ge0$.
3* < 2 | Tiene solución. | @tricotomia
4 < 3 | Si el valor es cero, la solución tiene $y=0$ y $x\in P$. | Suma de no negativos igual a cero.
V a | Se obtiene al multiplicar por $-1$ las filas con $b_i<0$.
M 4 | Si el ínfimo auxiliar es cero, hay puntos con $y$ tan pequeño como se quiera, luego $P\ne\varnothing$ por continuidad. | La cercanía no basta en general. Se usa que un problema lineal alcanza su valor óptimo.
`,
kleem: String.raw`
H a | $0<\varepsilon<\frac12$ y $P_n$ es el cubo deformado | construcción
C | $P_n$ tiene $2^n$ vértices y hay un recorrido monótono que los visita todos | cota de peor caso
E inducción
I Se recorre el cubo de dimensión $n-1$ en la cara inferior, se sube, y se recorre al revés en la cara superior.
1 < a | $0<x_i\le1$ en $P_n$ y $\varepsilon x_{i-1}<\frac12<1-\varepsilon x_{i-1}$. | Inducción en $i$.
2 < 1 | En cada par de restricciones a lo más una es activa, luego hay $2^n$ vértices. | Cada vértice elige una de cada par.
3* < 2 | Sea $v^1,\dots,v^N$ el recorrido de $P_{n-1}$ con última coordenada creciente. Los puntos $(v^k,\varepsilon v^k_{n-1})$ tienen última coordenada creciente. | Hipótesis de inducción.
4 < 3 | Se sube de $(v^N,\varepsilon v^N_{n-1})$ a $(v^N,1-\varepsilon v^N_{n-1})$ por una arista. | Cambia una sola restricción activa.
5! < 4 | Los puntos $(v^k,1-\varepsilon v^k_{n-1})$ con $k$ de $N$ a $1$ también tienen última coordenada creciente. | $v^k_{n-1}$ decrece al recorrer al revés. !! El signo menos de la cota superior es lo que hace funcionar el argumento.
6 < 3,4,5 | Se visitan $2N=2^n$ vértices y el costo $-x_n$ baja en cada paso. | Se suman ambas mitades.
X a | Con $\varepsilon=0$ se obtiene el cubo unitario y el costo $-x_n$ es constante en cada cara, de modo que el recorrido deja de ser monótono.
M 6 | Toda regla de pivoteo requiere $2^n-1$ pasos en este ejemplo. | Existe un camino corto. El resultado afirma que hay una regla que recorre todos los vértices.
`,
};
