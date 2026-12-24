// Anotaciones de las semanas 14 a 16
export default {
necesarias: String.raw`
H a | $x^*$ es mínimo local de $f$ en $\mathbb R^n$ | mínimo local
H b | $f$ es de clase $C^2$ cerca de $x^*$ | clase C2
C | $\nabla f(x^*)=0$ y $\nabla^2f(x^*)\succeq0$ | condición necesaria
E reducción a una variable
I Mirando la función a lo largo de cada recta, todo se reduce al criterio de una variable.
1 < a | Para cada $d$, $\phi(t)=f(x^*+td)$ tiene un mínimo local en $t=0$. | Restricción a una recta.
2 < 1,b | $0=\phi'(0)=\nabla f(x^*)^\top d$ para todo $d$. | Criterio de una variable.
3 < 2 | $\nabla f(x^*)=0$. | Se toma $d=\nabla f(x^*)$.
4* < 1,3,b | $0\le\phi(t)-\phi(0)=\frac{t^2}2d^\top\nabla^2f(x^*)d+o(t^2)$. | Taylor de segundo orden.
5 < 4 | $d^\top\nabla^2f(x^*)d\ge0$. | Se divide por $t^2$ y $t\to0$.
X a | En un punto que no es mínimo local el gradiente puede ser cualquiera.
X b | $f(x)=|x|$ tiene un mínimo en $0$ y no tiene gradiente.
M 5 | $d^\top\nabla^2f(x^*)d>0$. | El límite sólo conserva $\ge$. $f(x)=x^4$ tiene mínimo en $0$ con $f''(0)=0$.
M 2 | $\phi'(0)=0$ también si el dominio es un conjunto cerrado $X$. | Si $x^*$ está en el borde no se puede avanzar en ambos sentidos, y sólo se obtiene $\nabla f(x^*)^\top d\ge0$ en direcciones factibles.
`,
suficiente: String.raw`
H a | $\nabla f(x^*)=0$ | punto crítico
H b | $\nabla^2f(x^*)\succ0$ | definida positiva
H c | $f$ es de clase $C^2$ cerca de $x^*$ | clase C2
C | $f(x)\ge f(x^*)+\gamma\|x-x^*\|^2$ cerca de $x^*$, que es mínimo local estricto | mínimo local
E Taylor
I El término cuadrático es positivo en todas las direcciones con una cota común, y gana al resto.
1 < b | $d^\top\nabla^2f(x^*)d\ge\lambda\|d\|^2$ con $\lambda>0$ el menor valor propio. | Matriz simétrica definida positiva.
2 < a,c,1 | $f(x)-f(x^*)\ge\frac\lambda2\|x-x^*\|^2+o(\|x-x^*\|^2)$. | Taylor con gradiente nulo.
3! < 2 | Existe $\varepsilon$ con resto menor que $\frac\lambda4\|x-x^*\|^2$. | Definición de $o$. !! La cota es uniforme en las direcciones. En dimensión finita la da la compacidad de la esfera.
4 < 2,3 | Sirve $\gamma=\frac\lambda4$. | Se resta.
X a | $f(x)=x^2+x$ en $x^*=0$ tiene $f''>0$ y no es mínimo.
X b | $f(x)=x^3$ en $0$ tiene $f'=f''=0$ y no es mínimo local.
X c | Sin segunda derivada el criterio no tiene sentido. Hay que usar otra información, como la convexidad.
M 3 | $x^*$ es mínimo global, porque el término cuadrático es positivo. | Taylor sólo informa cerca de $x^*$. $f(x)=x^2-x^4$ tiene mínimo local en $0$ y no está acotada inferiormente.
`,
gradgrande: String.raw`
H a | $\nabla^2f\succeq mI$ con $m>0$ | convexidad fuerte
H b | $p^*$ es el valor mínimo de $f$ | valor óptimo
C | $\|\nabla f(x)\|^2\ge2m(f(x)-p^*)$ | cota de error
E minimizar una cota inferior
I Una función fuertemente convexa está sobre una parábola. El fondo de esa parábola limita cuánto falta por bajar.
1 < a | $f(y)\ge f(x)+\nabla f(x)^\top(y-x)+\frac m2\|y-x\|^2$. | Taylor de segundo orden.
2* < 1 | El lado derecho es mínimo en $y=x-\frac1m\nabla f(x)$, con valor $f(x)-\frac1{2m}\|\nabla f(x)\|^2$. | Función cuadrática en $y$.
3 < 2,b | $p^*\ge f(x)-\frac1{2m}\|\nabla f(x)\|^2$. | La cota vale para todo $y$.
X a | $f(x)=x^4$ cerca de $0$ cumple $|f'|^2=16x^6\ll x^4$. No hay $m>0$ que sirva.
V b | Existe porque la convexidad fuerte implica coercividad, @coerciva.
M 3 | $p^*=f(x)-\frac1{2m}\|\nabla f(x)\|^2$. | Es una cota inferior. La igualdad sólo ocurre si $f$ es la parábola.
`,
gradlineal: String.raw`
H a | $mI\preceq\nabla^2f\preceq MI$ con $m>0$ | convexidad fuerte
H b | El paso es $t=\frac1M$ o se usa búsqueda exacta | paso
C | $f(x^k)-p^*\le(1-\frac mM)^k(f(x^0)-p^*)$ | convergencia lineal
E contracción
I Cada paso baja una fracción fija de lo que falta. La cota superior dice cuánto se baja y la inferior cuánto falta.
1 < a,b | $f(x^{k+1})\le f(x^k)-\frac1{2M}\|\nabla f(x^k)\|^2$. | Cota superior cuadrática en $y=x-\frac1M\nabla f(x)$. La búsqueda exacta es aún mejor.
2* < a | $\|\nabla f(x^k)\|^2\ge2m(f(x^k)-p^*)$. | @gradgrande
3 < 1,2 | $f(x^{k+1})-p^*\le(1-\frac mM)(f(x^k)-p^*)$. | Se combinan.
4~ < 3 | Se itera. | Inducción en $k$.
X a | Con $f(x)=x^4$ el método converge, pero más lento que cualquier progresión geométrica.
X b | Con $f(x)=\frac M2x^2$ y paso $t=\frac2M$ se tiene $x^{k+1}=-x^k$, y con un paso mayor diverge.
M 1 | El costo baja en $\frac1M\|\nabla f\|^2$, por Taylor de primer orden. | El término cuadrático devuelve la mitad. La cota correcta es $\frac1{2M}\|\nabla f\|^2$.
`,
invariante: String.raw`
H a | $T$ es invertible y $\tilde f(y)=f(Ty)$ | cambio de variables
H b | $\nabla^2f(x)$ es invertible | hessiana invertible
C | $d_N=T\tilde d_N$ si $x=Ty$ | invariancia
E cálculo directo
I Newton usa la geometría que le da la propia función, y por eso no le importa la escala de las variables.
1 < a | $\nabla\tilde f(y)=T^\top\nabla f(x)$ y $\nabla^2\tilde f(y)=T^\top\nabla^2f(x)T$. | Regla de la cadena.
2* < 1,b,a | $\tilde d_N=-(T^\top\nabla^2f\,T)^{-1}T^\top\nabla f=T^{-1}d_N$. | Inversa de un producto.
X a | Si $T$ no es invertible el paso no se puede devolver a la variable $x$.
X b | Con hessiana singular el paso de Newton no está definido.
M 2 | El método del gradiente cumple la misma propiedad. | $-\nabla\tilde f=-T^\top\nabla f$, y $T(-T^\top\nabla f)=-TT^\top\nabla f\ne-\nabla f$ salvo si $T$ es ortogonal.
`,
newtoncuad: String.raw`
H a | $\nabla f(x^*)=0$ | punto crítico
H b | $\nabla^2f(x^*)\succeq mI$ con $m>0$ | hessiana invertible
H c | La hessiana es Lipschitz con constante $L$ | Lipschitz
H d | $\|x^0-x^*\|\le\frac m{2L}$ | inicio cercano
C | $\|x^{k+1}-x^*\|\le\frac Lm\|x^k-x^*\|^2$ | convergencia cuadrática
E contracción
I El paso de Newton sería exacto si la hessiana fuera constante. El error es lo que cambia la hessiana, multiplicado por la distancia.
1 < b,c,d | Con $e=x-x^*$, $\|H^{-1}\|\le\frac2m$. | La hessiana cambia a lo más en $L\|e\|\le\frac m2$.
2 < a | $\nabla f(x)=\int_0^1\nabla^2f(x^*+te)e\,dt$. | Teorema fundamental del cálculo.
3* < 2 | $x^{k+1}-x^*=H^{-1}\int_0^1(\nabla^2f(x)-\nabla^2f(x^*+te))e\,dt$. | $e-H^{-1}\nabla f(x)=H^{-1}(He-\nabla f(x))$.
4 < 1,3,c | La norma es a lo más $\frac2m\int_0^1L(1-t)\|e\|^2dt=\frac Lm\|e\|^2$. | Constante de Lipschitz.
5! < 4,d | El nuevo punto está más cerca y el argumento se repite. | $\frac Lm\|e\|\le\frac12$. !! Sin este paso la cota sólo valdría para la primera iteración.
X b | $f(x)=x^4$, $x^{k+1}=\frac23x^k$. La convergencia es lineal.
X d | $f(x)=\sqrt{1+x^2}$ con $|x^0|>1$. $x^{k+1}=-(x^k)^3$ y el método diverge.
X c | $f(x)=x^2+|x|^{5/2}$ tiene hessiana continua y no Lipschitz en $0$. La convergencia es de orden $\frac32$.
X a | Si $x^*$ no es crítico, Newton no converge a él.
M 4 | La cota demuestra que Newton converge desde cualquier punto inicial. | Se usó que $x$ está a distancia menor que $\frac m{2L}$. Lejos, el método puro puede divergir.
`,
kkt: String.raw`
H a | $x^*$ es mínimo local del problema | mínimo local
H b | En $x^*$ se cumple LICQ o MFCQ | regularidad
H c | $f,g_i,h_j$ son de clase $C^1$ | diferenciabilidad
C | Existen $\lambda\ge0$ y $\nu$ con las condiciones KKT, únicos si vale LICQ | condición necesaria
E contradicción
I Si no hubiera multiplicadores, Farkas entregaría una dirección que baja el costo sin violar nada a primer orden. La regularidad permite seguirla dentro del conjunto factible.
1 < | Si no existen multiplicadores, hay $d$ con $\nabla f^\top d<0$, $\nabla g_i^\top d\le0$ para $i\in I$ y $\nabla h_j^\top d=0$. | @farkas con los vectores $\nabla g_i$ y $\pm\nabla h_j$.
2* < 1,b | Con $v=d+\varepsilon e$ las desigualdades de las restricciones activas pasan a ser estrictas. | $e$ es el vector de MFCQ, que existe también bajo LICQ. !! Sin $e$ la dirección podría ser sólo tangente y salir del conjunto.
3! < 2,b,c | Hay una curva $x(t)$ con $x(0)=x^*$, $x'(0)=v$ y $h(x(t))=0$. | Teorema de la función implícita, porque los $\nabla h_j$ son independientes.
4 < 3 | Para $t>0$ pequeño $x(t)$ es factible. | Derivada negativa en las activas y continuidad en las demás.
5 < 4 | $f(x(t))<f(x^*)$. | $\frac d{dt}f(x(t))|_0=\nabla f^\top v<0$.
6 < 5,a | Contradicción, luego existen multiplicadores. | Definición de mínimo local.
7~ < b | Con LICQ son únicos. | Sistema lineal con columnas independientes.
X b | Minimizar $x$ sujeto a $x^2\le0$. El único punto factible es $0$, con $\nabla g(0)=0$, y $1+\lambda\cdot0=0$ no tiene solución.
X a | Un punto cualquiera puede no tener multiplicadores. La condición es necesaria para mínimos.
X c | $f(x)=|x|$ tiene mínimo en $0$ y no hay gradiente.
ALT Restricciones afines | Si todas las restricciones son afines no se necesita regularidad. La dirección $d$ del primer paso cumple $x^*+td$ factible para $t>0$ pequeño, porque las funciones afines coinciden con su desarrollo de primer orden. Entonces $f(x^*+td)<f(x^*)$, lo que contradice la hipótesis. | Más corta. Explica por qué en programación lineal y cuadrática KKT vale siempre.
M 2 | La dirección $d$ de Farkas apunta hacia adentro del conjunto factible. | Sólo se sabe que $\nabla g_i^\top d\le0$. Si es cero la curva puede salir. En $x^2\le0$ toda $d$ cumple la condición y ninguna es factible.
M 7 | Los multiplicadores son únicos bajo MFCQ. | Bajo MFCQ forman un conjunto acotado, que puede tener más de un elemento. La unicidad requiere LICQ.
`,
lagrange: String.raw`
H a | $x^*$ es mínimo o máximo local de $f$ sujeto a $h(x)=0$ | mínimo local
H b | $\nabla h_1(x^*),\dots,\nabla h_p(x^*)$ son independientes | regularidad
H c | $f,h_j$ son de clase $C^1$ | diferenciabilidad
C | Existen únicos $\nu_j$ con $\nabla f(x^*)+\sum\nu_j\nabla h_j(x^*)=0$ | condición necesaria
E aplicación directa
I En el óptimo el gradiente es perpendicular a la superficie de restricciones.
1 < a,b,c | Para un mínimo es KKT sin desigualdades. | @kkt
2 < 1 | Un máximo de $f$ es un mínimo de $-f$, y se cambia el signo de los multiplicadores. | Los $\nu_j$ no tienen signo.
X b | Minimizar $x$ sujeto a $y^2-x^3=0$. El mínimo es el origen, donde $\nabla h=0$ y $\nabla f=(1,0)$.
X a | Un punto que cumple la ecuación puede no ser mínimo ni máximo, como $f=x^3$ sin restricciones.
X c | Sin derivadas no hay ecuación que plantear.
ALT Con la función implícita | Por la independencia, cerca de $x^*$ el conjunto $h=0$ es el gráfico $y=\varphi(z)$ de una función de $n-p$ variables. La función $z\mapsto f(z,\varphi(z))$ tiene un extremo local sin restricciones y su gradiente es cero. La regla de la cadena entrega la ecuación con $\nu^\top=-\nabla_yf^\top(\nabla_yh^\top)^{-1}$. | No usa Farkas ni desigualdades. Es la demostración habitual de cálculo.
M 2 | En un máximo los multiplicadores son negativos. | Los multiplicadores de igualdades pueden tener cualquier signo en ambos casos.
`,
kktconv: String.raw`
H a | El problema es convexo, con $f,g_i$ convexas y $h_j$ afines | convexidad
H b | Las funciones son diferenciables | diferenciabilidad
H c | $(x^*,\lambda,\nu)$ cumple las condiciones KKT | punto KKT
C | $x^*$ es mínimo global | condición suficiente
E cota por el lagrangiano
I Con multiplicadores correctos el lagrangiano es una función convexa que pasa por debajo del costo y lo toca en $x^*$.
1! < a,c | $L(\cdot,\lambda,\nu)$ es convexa. | Suma de convexas con $\lambda\ge0$, más términos afines. !! Se usan el signo de $\lambda$ y que $h$ sea afín.
2 < 1,b,c | $x^*$ minimiza $L(\cdot,\lambda,\nu)$ en $\mathbb R^n$. | Gradiente nulo, @optconvexa.
3* < 2,c | Si $x$ es factible, $f(x)\ge L(x,\lambda,\nu)\ge L(x^*,\lambda,\nu)=f(x^*)$. | $\lambda_ig_i(x)\le0$, $h(x)=0$ y holgura complementaria.
X a | Minimizar $-x^2$ en $[-1,2]$. En $x=0$ se cumple KKT con multiplicadores nulos y no es mínimo.
X b | Sin derivadas la estacionariedad se reemplaza por subgradientes, y el resultado sigue siendo cierto.
X c | Un punto factible cualquiera no es óptimo.
M 1 | $L$ es convexa porque $f$, $g_i$ y $h_j$ lo son. | Si $h_j$ es convexa y no afín, $\nu_jh_j$ no es convexa cuando $\nu_j<0$.
M 3 | Este teorema requiere la condición de Slater. | La suficiencia no necesita ninguna condición de regularidad. Slater interviene en la necesidad.
`,
debilag: String.raw`
H a | $\lambda\ge0$ | factibilidad dual
H b | $x$ es factible | factibilidad
C | $\theta$ es cóncava y $\theta(\lambda,\nu)\le f(x)$, luego $d^*\le p^*$ | cota
E ínfimo de afines
I El ínfimo sobre todo el espacio no puede superar al valor en un punto factible, donde las penalizaciones sólo restan.
1 < | $\theta$ es ínfimo de funciones afines de $(\lambda,\nu)$, luego es cóncava. | @reglas aplicada a $-\theta$.
2* < a,b | $L(x,\lambda,\nu)\le f(x)$. | $\lambda_ig_i(x)\le0$ y $h(x)=0$.
3 < 2 | $\theta(\lambda,\nu)\le f(x)$ y $d^*\le p^*$. | Ínfimo en $x$ y supremo en $(\lambda,\nu)$.
X a | Minimizar $x^2$ sujeto a $x-1\le0$, con $p^*=0$. Con $\lambda=-1$ resulta $\theta(-1)=\inf_x\{x^2-x+1\}=\frac34>p^*$.
X b | Fuera del conjunto factible $f(x)$ puede ser menor que $\theta$.
M 1 | $\theta$ es cóncava si el problema es convexo. | Es cóncava siempre, incluso en problemas no convexos o enteros.
`,
slater: String.raw`
H a | El problema es convexo | convexidad
H b | $p^*$ es finito | acotado
H c | Se cumple la condición de Slater, existe $\bar x$ factible con $g_i(\bar x)<0$ en las no afines | regularidad
C | $d^*=p^*$ y el dual se alcanza | dualidad fuerte
E separación
I El multiplicador es la pendiente de un hiperplano que separa los valores posibles de los valores imposibles. Slater impide que ese hiperplano sea vertical.
1 < a | $\mathcal A=\{(u,s):\exists x,\ g(x)\le u,\ f(x)\le s\}$ es convexo. | Convexidad de $f$ y $g_i$.
2 < 1,b | $\mathcal A$ no contiene puntos $(0,s')$ con $s'<p^*$. | Definición de $p^*$.
3* < 1,2 | Existe $(\mu,\gamma)\ne0$ con $\mu^\top u+\gamma s\ge\gamma s'$ para $(u,s)\in\mathcal A$, $s'<p^*$. | @soporte
4 < 3 | $\mu\ge0$ y $\gamma\ge0$. | $u$ y $s$ pueden crecer sin límite en $\mathcal A$.
5 < 3,4 | $\mu^\top g(x)+\gamma f(x)\ge\gamma p^*$ para todo $x$. | Se toma $u=g(x)$, $s=f(x)$, $s'\to p^*$.
6! < 5,c,3 | $\gamma>0$. | Si $\gamma=0$, con $x=\bar x$ se obtiene $\mu=0$, lo que es imposible. !! Es el único lugar donde se usa Slater.
7 < 5,6 | Con $\lambda=\mu/\gamma$, $\theta(\lambda)\ge p^*$. | Se divide por $\gamma$.
8 < 7 | $d^*=p^*$ y se alcanza en $\lambda$. | @debilag
X c | Minimizar $x$ sujeto a $x^2\le0$. $p^*=0$ y $d^*=\sup_{\lambda>0}-\frac1{4\lambda}=0$, pero no se alcanza. En dos variables, $\min e^{-x}$ sujeto a $\frac{x^2}y\le0$, $y>0$, tiene $p^*=1$ y $d^*=0$.
X a | Minimizar $-x^2$ sujeto a $x-1\le0$, $-x\le0$. $p^*=-1$ y el lagrangiano no está acotado inferiormente, luego $d^*=-\infty$.
V b | Si $p^*=-\infty$, la dualidad débil da $d^*=-\infty$ y se cumple la igualdad, pero no hay dual óptimo finito.
M 6 | $\gamma>0$ porque $(\mu,\gamma)\ne0$. | Podría ser $\gamma=0$ con $\mu\ne0$, que es un hiperplano vertical. Eso ocurre en $\min\{x:x^2\le0\}$.
M 3 | La separación es estricta porque los conjuntos son disjuntos. | Dos convexos disjuntos admiten en general sólo una separación no estricta, y basta para el argumento.
`,
kktequiv: String.raw`
H a | El problema es convexo y diferenciable | convexidad
H b | Se cumple la condición de Slater | regularidad
C | $x^*$ es óptimo si y sólo si existen $(\lambda,\nu)$ que cumplen KKT, y son solución del dual | caracterización
E doble implicación
I Con brecha cero, la cadena de desigualdades de la dualidad débil se convierte en igualdades, y cada igualdad es una condición KKT.
1 < a | KKT implica óptimo. | @kktconv
2 < a,b | Si $x^*$ es óptimo, hay $(\lambda,\nu)$ óptimo dual con $f(x^*)=\theta(\lambda,\nu)$. | @slater
3* < 2 | $f(x^*)=\theta(\lambda,\nu)\le L(x^*,\lambda,\nu)\le f(x^*)$, luego todas son igualdades. | Definición de $\theta$ y @debilag.
4 < 3 | La primera entrega la estacionariedad. | $x^*$ minimiza $L(\cdot,\lambda,\nu)$ y es diferenciable, @necesarias.
5 < 3 | La segunda entrega la holgura complementaria. | $\sum\lambda_ig_i(x^*)=0$ con términos del mismo signo.
X b | Minimizar $x$ sujeto a $x^2\le0$. $x^*=0$ es óptimo y no hay multiplicadores.
X a | Minimizar $-x^2$ en $[-1,2]$. $x=0$ cumple KKT y no es óptimo.
M 5 | $\lambda_ig_i(x^*)=0$ para cada $i$ porque la suma es cero. | Sólo se concluye porque todos los términos son $\le0$. Una suma nula con signos distintos no lo permite.
`,
sensible: String.raw`
H a | Hay dualidad fuerte con solución dual $\lambda^*$ | dualidad fuerte
H b | $p^*(u)$ es diferenciable en $0$, sólo para la segunda parte | diferenciabilidad
C | $p^*(u)\ge p^*(0)-\lambda^{*\top}u$, y $\lambda_i^*=-\partial p^*/\partial u_i(0)$ | sensibilidad
E cota por el lagrangiano
I El multiplicador es el precio de relajar una restricción. La cota es global y el precio exacto es local.
1* < a | Si $g(x)\le u$, $p^*(0)=\theta(\lambda^*)\le f(x)+\lambda^{*\top}g(x)\le f(x)+\lambda^{*\top}u$. | Definición de $\theta$ y $\lambda^*\ge0$.
2 < 1 | $p^*(0)\le p^*(u)+\lambda^{*\top}u$. | Ínfimo en $x$.
3 < 2,b | $u\mapsto p^*(u)+\lambda^{*\top}u$ tiene un mínimo en $0$ y su gradiente se anula. | @necesarias
X a | Con brecha de dualidad la cota puede fallar en $u=0$ mismo.
X b | En el problema lineal $\min\{-x:x\le u,\ x\le1\}$, $p^*(u)=-\min\{u,1\}$ no es diferenciable en $u=1$ y hay varios multiplicadores.
M 2 | $p^*(u)=p^*(0)-\lambda^{*\top}u$. | Es una cota inferior. La igualdad vale a primer orden, y no para cambios grandes.
`,
segundoorden: String.raw`
H a | $f,g_i,h_j$ son de clase $C^2$ | clase C2
H b | $(x^*,\lambda,\nu)$ cumple KKT | punto KKT
H c | $d^\top\nabla^2_{xx}L\,d>0$ para todo $d\ne0$ del cono crítico | curvatura positiva
C | $x^*$ es mínimo local estricto | mínimo local
E contradicción con sucesiones
I En las direcciones donde el primer orden decide no hace falta curvatura. En las demás la curvatura del lagrangiano debe ser positiva.
1 < | Si es falso, hay factibles $x^k\to x^*$ con $f(x^k)\le f(x^*)$ y direcciones unitarias $d^k\to d$. | Compacidad de la esfera.
2 < 1,a | $\nabla h_j^\top d=0$, $\nabla g_i^\top d\le0$ si $i\in I$ y $\nabla f^\top d\le0$. | Se divide por $\|x^k-x^*\|$ y se pasa al límite.
3* < 2,b | $\nabla g_i^\top d=0$ si $\lambda_i>0$, es decir, $d$ está en el cono crítico. | Estacionariedad. Una suma de términos no positivos es cero.
4! < 1,b | $L(x^k,\lambda,\nu)\le f(x^k)\le f(x^*)=L(x^*,\lambda,\nu)$. | $\lambda_ig_i(x^k)\le0$ y holgura complementaria.
5 < 4,a | $d^\top\nabla^2_{xx}L\,d\le0$. | Taylor con $\nabla_xL(x^*)=0$, en el límite.
6 < 5,3,c | Contradicción. | $d\ne0$ está en el cono crítico.
X c | Minimizar $-x^2$ sujeto a $x\ge0$. En $x=0$ se cumple KKT con $\lambda=0$, la curvatura es negativa y no es mínimo.
X b | Sin estacionariedad no hay cono crítico que examinar.
X a | Se necesita el desarrollo de segundo orden.
M 6 | Basta que $\nabla^2f(x^*)\succ0$. | La curvatura relevante es la del lagrangiano. Con $f=(x-\frac12)^2+y^2$ y $g=1-x^2-y^2\le0$, el punto $(-1,0)$ cumple KKT con $\lambda=\frac32$ y $\nabla^2f=2I\succ0$, pero $\nabla^2_{xx}L=-I$ y el punto no es mínimo local.
`,
penaliza: String.raw`
H a | $f,g,h$ son continuas | continuidad
H b | $\rho_k\uparrow\infty$ y $x^k$ es minimizador *global* de $\phi_{\rho_k}$ | minimizador global
H c | Hay puntos factibles | factibilidad
C | Todo punto de acumulación de $(x^k)$ es solución del problema | convergencia
E comparación con un punto factible
I Un punto factible paga sólo su costo. Si $x^k$ se mantiene infactible, su penalización lo haría peor.
1 < b,c | Si $x$ es factible, $f(x^k)+\frac{\rho_k}2r(x^k)\le f(x)$. | $r(x)=0$ y $x^k$ minimiza.
2* < 1,a | Si $x^k\to\bar x$ por una subsucesión, $r(x^k)\le\frac2{\rho_k}(f(x)-f(x^k))\to0$. | $f(x^k)$ converge y $\rho_k\to\infty$.
3 < 2,a | $\bar x$ es factible. | $r$ es continua y $r(\bar x)=0$.
4 < 1,3,a | $f(\bar x)\le f(x)$ para todo $x$ factible. | $f(x^k)\le f(x)$ y se pasa al límite.
X b | Con minimizadores locales la sucesión puede acumularse en un punto infactible, donde la penalización tiene un mínimo local.
X c | Si no hay puntos factibles la sucesión se acerca a puntos de menor violación.
X a | Sin continuidad el límite puede no ser factible ni óptimo.
M 4 | La sucesión $(x^k)$ converge a una solución. | Sólo se habla de los puntos de acumulación. La sucesión puede no ser acotada.
`,
exacta: String.raw`
H a | El problema es convexo con dualidad fuerte y solución dual $\lambda^*$ | dualidad fuerte
H b | $c>\max_i\lambda_i^*$ | parámetro grande
C | Los minimizadores de $f(x)+c\sum\max\{0,g_i(x)\}$ son exactamente las soluciones | equivalencia
E cadena de desigualdades
I Si violar una restricción cuesta más que su precio sombra, no conviene violarla.
1 < a | $p^*=\theta(\lambda^*)\le f(x)+\sum\lambda_i^*g_i(x)$ para todo $x$. | Definición de $\theta$.
2 < 1 | $\le f(x)+\sum\lambda_i^*\max\{0,g_i(x)\}$. | $\lambda^*\ge0$.
3* < 2,b | $\le f(x)+c\sum\max\{0,g_i(x)\}$, con desigualdad estricta si alguna restricción se viola. | $c>\lambda_i^*$.
4 < 3 | El valor mínimo es $p^*$ y sólo lo alcanzan los factibles con $f(x)=p^*$. | En las soluciones hay igualdad.
X b | $\min\{-x:x\le0\}$ con $\lambda^*=1$. Si $c<1$ la función penalizada $-x+cx$ no está acotada, y si $c=1$ todo $x\ge0$ la minimiza.
X a | $\min\{x:x^2\le0\}$. Para todo $c>0$ el mínimo de $x+cx^2$ se alcanza en $-\frac1{2c}\ne0$.
M 3 | También funciona con la penalización cuadrática si $c$ es grande. | $c\,g^2$ tiene derivada nula en el borde y siempre conviene violar un poco. La cuadrática es exacta sólo en el límite.
`,
central: String.raw`
H a | $f$ y $g_i$ son convexas y diferenciables | convexidad
H b | $x(t)$ existe y es estrictamente factible | punto central
C | $\lambda_i(t)=\frac1{-t\,g_i(x(t))}$ es factible para el dual y $f(x(t))-p^*\le\frac mt$ | cota de error
E construcción de un certificado
I La condición de primer orden de la barrera ya contiene unos multiplicadores, y su brecha se calcula sin conocer el óptimo.
1 < b | $t\nabla f+\sum\frac1{-g_i}\nabla g_i=0$ en $x(t)$. | Condición de primer orden, @necesarias.
2* < 1 | $\nabla_xL(x(t),\lambda(t))=0$ con $\lambda(t)>0$. | Se divide por $t$.
3 < 2,a | $\theta(\lambda(t))=L(x(t),\lambda(t))$. | $L$ es convexa en $x$, @optconvexa.
4 < 3 | $=f(x(t))-\frac mt$. | $\lambda_i(t)g_i(x(t))=-\frac1t$.
5 < 4 | $f(x(t))-p^*\le\frac mt$. | @debilag
X a | Sin convexidad un punto crítico de $L$ puede no minimizarla y $\theta(\lambda(t))$ puede ser $-\infty$.
X b | Si no hay puntos estrictamente factibles la barrera no está definida.
M 4 | $\lambda_i(t)g_i(x(t))=0$ por holgura complementaria. | En el camino central vale $-\frac1t$. La holgura exacta aparece sólo en el límite.
`,
noexp: String.raw`
H a | $X$ es convexo, cerrado y no vacío | convexidad
C | $\|P_X(u)-P_X(v)\|\le\|u-v\|$, y $x^*$ es óptimo si y sólo si $x^*=P_X(x^*-\alpha\nabla f(x^*))$ | no expansiva
E suma de desigualdades variacionales
I Cada proyección forma un ángulo obtuso con el resto del conjunto. Dos ángulos obtusos acercan los puntos.
1 < a | Con $p=P_X(u)$ y $r=P_X(v)$, $(u-p)^\top(r-p)\le0$ y $(v-r)^\top(p-r)\le0$. | Condición de optimalidad de la distancia, @optconvexa.
2* < 1 | $\|p-r\|^2\le(u-v)^\top(p-r)$. | Se suman ambas.
3 < 2 | $\|p-r\|\le\|u-v\|$. | Cauchy–Schwarz.
4 < a | $x^*=P_X(x^*-\alpha\nabla f(x^*))$ si y sólo si $\nabla f(x^*)^\top(y-x^*)\ge0$ para todo $y\in X$. | La misma condición con $u=x^*-\alpha\nabla f(x^*)$.
5 < 4 | Equivale a que $x^*$ sea óptimo. | @optconvexa, con $f$ convexa.
X a | Si $X$ no es convexo la proyección puede ser múltiple. En $X=\{-1,1\}$, los puntos $\pm0{,}01$ se proyectan a distancia $2$.
M 3 | La proyección es una contracción estricta. | Si $u,v\in X$, $P_X$ es la identidad y la distancia no cambia.
`,
gradproy: String.raw`
H a | $mI\preceq\nabla^2f\preceq MI$ con $m>0$ | convexidad fuerte
H b | $0<\alpha<\frac2M$ | paso
H c | $X$ es convexo, cerrado y no vacío | convexidad del conjunto
C | $\|x^{k+1}-x^*\|\le q\|x^k-x^*\|$ con $q=\max\{|1-\alpha m|,|1-\alpha M|\}<1$ | convergencia lineal
E contracción
I El paso del gradiente contrae y la proyección no estropea.
1 < c,a | $x^*=P_X(x^*-\alpha\nabla f(x^*))$. | @noexp
2 < 1,c | $\|x^{k+1}-x^*\|\le\|x^k-x^*-\alpha(\nabla f(x^k)-\nabla f(x^*))\|$. | @noexp
3* < a | $\nabla f(x^k)-\nabla f(x^*)=B(x^k-x^*)$ con $B=\int_0^1\nabla^2f\,dt$ de valores propios en $[m,M]$. | Teorema fundamental del cálculo.
4 < 3,b | $\|I-\alpha B\|\le q<1$. | Valores propios $1-\alpha\mu$ con $\mu\in[m,M]$.
5 < 2,3,4 | Vale la cota. | Se combinan.
X b | Con $f(x)=\frac M2x^2$ en $X=\mathbb R$ y $\alpha=\frac2M$, $x^{k+1}=-x^k$.
X a | Con $f(x)=x^4$ no hay contracción uniforme y la convergencia es más lenta.
X c | Con $X$ no convexo la proyección puede separar los puntos.
M 4 | $q<1$ para todo $\alpha>0$, porque $f$ es fuertemente convexa. | Si $\alpha M\ge2$, $|1-\alpha M|\ge1$. El paso debe ser menor que $\frac2M$.
`,
newtonkkt: String.raw`
H a | $H=\nabla^2f(x)\succ0$ en $\ker A$ | definida positiva
H b | $A$ tiene filas independientes | rango completo
C | El sistema de Newton con igualdades tiene solución única, y $d\ne0$ es de descenso | invertible
E núcleo trivial
I Lo único que importa es la curvatura en las direcciones que conservan las igualdades.
1 < | Si $Hd+A^\top w=0$ y $Ad=0$, entonces $d^\top Hd=-(Ad)^\top w=0$. | Se multiplica por $d^\top$.
2* < 1,a | $d=0$. | $d\in\ker A$ y $H\succ0$ ahí.
3 < 2,b | $A^\top w=0$, luego $w=0$. | Filas independientes.
4 < 2,3 | La matriz es invertible. | Núcleo trivial de una matriz cuadrada.
5 < 4,a | $\nabla f(x)^\top d=-d^\top Hd<0$ si $d\ne0$. | Primera ecuación por $d^\top$.
6~ < | Si $d=0$, $\nabla f(x)+A^\top w=0$, que es la condición de optimalidad si $f$ es convexa. | @kktconv
X a | $f=-x_1^2$ con $A=(0\ 1)$. $d^\top Hd<0$ en el núcleo y el paso es de ascenso.
X b | Con filas repetidas en $A$ el multiplicador no es único.
M 2 | $d=0$ porque $H$ es invertible. | $H$ puede ser singular. Se usa que es definida positiva en $\ker A$.
`,
newtonproy: String.raw`
H a | $\bar H\succ0$ es diagonal respecto de $I^+(x)=\{i:x_i=0,\ g_i>0\}$ | estructura diagonal
H b | $x\ge0$ no cumple KKT | no óptimo
H c | $f$ es de clase $C^1$ con resto controlado | diferenciabilidad
C | $f(x(\alpha))<f(x)$ para $\alpha>0$ pequeño | descenso
E verificación
I Las variables pegadas a la cota que quieren seguir ahí no deben mezclarse con las demás. En las otras el paso es un Newton ordinario.
1 < a | Si $i\in I^+$, $x_i(\alpha)=0=x_i$. | $v_i=g_i/\bar H_{ii}>0$.
2 < a | En el resto $F$, $v_F=\bar H_F^{-1}g_F$ con $\bar H_F\succ0$. | Estructura diagonal.
3* < 2 | Si $i\in F$, $x_i=0$ y $v_i>0$, entonces $g_i\le0$ y $g_iv_i\le0$. | $i\notin I^+$.
4 < 1,2,3 | $g^\top(x(\alpha)-x)\le-\alpha\,g_F^\top\bar H_F^{-1}g_F$. | Los términos truncados sólo ayudan.
5 < b | $g_F\ne0$. | Si $g_F=0$ el punto cumple KKT.
6 < 4,5,c | $f(x(\alpha))<f(x)$. | El término lineal domina al resto de Taylor.
X a | Con una matriz definida positiva cualquiera el paso proyectado puede aumentar el costo para todo $\alpha>0$.
X b | Si $x$ cumple KKT el método no se mueve.
M 2 | $v_F=\bar H_F^{-1}g_F$ para cualquier $\bar H\succ0$. | La inversa mezcla las variables de $I^+$ con las demás. Es justo lo que evita la estructura diagonal.
`,
};
