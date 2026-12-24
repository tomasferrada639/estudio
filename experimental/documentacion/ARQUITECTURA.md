# Arquitectura

La aplicación separa tres capas que no se mezclan.

| Carpeta | Contenido |
| --- | --- |
| `saber/` | El conocimiento. Curso extraído, 89 demostraciones anotadas paso a paso, conceptos, métodos, léxico y diez universos |
| `nucleo/` | La lógica. No conoce la interfaz, salvo `almacen.js` y `modelo.js`, que usan funciones del navegador |
| `vista/` | La interfaz. Cada instrumento es un módulo que se carga al abrirlo |

## Una representación común

`nucleo/gemelo.js` construye un único grafo al iniciar. Todos los instrumentos leen y escriben sobre él, de modo que una demostración agregada en el compilador aparece en la máquina del tiempo, en las consultas y en la autopsia.

Las relaciones tienen tipo. Una demostración cita un resultado, un enunciado usa una definición, un resultado requiere un concepto, una demostración usa un concepto sin nombrarlo, un contraejemplo muestra un límite, un problema practica un resultado. Los enlaces de los problemas y de los contraejemplos se obtienen por semejanza de texto, y la aplicación lo indica.

## El motor lógico

Cada universo de `saber/universos/` tiene propiedades, reglas y modelos. Una regla es un resultado demostrado, con la cita del curso que la respalda. Un modelo es un objeto concreto con sus propiedades conocidas.

Ante la pregunta de si unas hipótesis implican una conclusión, el motor responde de una de cuatro maneras.

- **Demostrado.** Existe una cadena de reglas, directa, por contradicción o por casos. Se muestra completa.
- **Refutado.** Un modelo cumple las hipótesis y no la conclusión. Se muestra.
- **Sin decidir.** No hay una cosa ni la otra. Nunca se completa con una suposición.
- **Incompatible.** Las hipótesis se contradicen entre sí.

En cinco universos las propiedades de los modelos se calculan. Las funciones por trozos se deciden con sus coeficientes, los problemas lineales con fracciones exactas, las redes comparando con todos los caminos simples, los polinomios con sus coeficientes y el simplex ejecutándolo. En esos universos también hay búsqueda automática de contraejemplos. En los otros cinco los modelos se verificaron a mano, y los del gradiente y de Newton además se ejecutan en las pruebas.

## El compilador

Trabaja con reglas del lenguaje. Separa oraciones, reconoce conectores, sigue los símbolos desde donde se presentan, asocia los nombres de los teoremas con el grafo y traduce las propiedades mencionadas a los átomos de un universo. Con eso el motor revisa cada paso y distingue entre un paso válido, uno válido que usa algo sin decirlo y uno que no se sigue. Las igualdades y desigualdades algebraicas se comprueban aparte con cálculo simbólico.

La lectura se puede corregir a mano y el grafo se reconstruye.

## Cálculo

- `exacto.js` tiene fracciones con enteros de tamaño arbitrario, simplex de dos fases con tres reglas de pivote y dualidad.
- `expresion.js` lee, deriva y simplifica expresiones, compara polinomios de manera exacta, decide convexidad por reglas de construcción y acota con aritmética de intervalos.
- `redes.js` tiene flujo máximo, Dijkstra, Bellman–Ford y ciclos.

## Persistencia

Los experimentos, los desafíos y el material propio se guardan en IndexedDB, en el equipo. Cada cambio de un experimento guarda una copia del estado anterior, hasta ochenta. Se puede exportar todo a un archivo y volver a importarlo en otro equipo.

## Sin conexión

`sw.js` guarda los 80 archivos de la aplicación y responde siempre desde esa copia. Su alcance es sólo esta carpeta. Además agrega las cabeceras que permiten usar varios hilos, porque GitHub Pages no las envía.

## Modelo de lenguaje

`modelo.js` pide primero estrategias, después un borrador, lo compila, entrega al modelo las fallas que encontró el motor y pide un nuevo intento, hasta dos veces. El resultado se guarda como conjetura. Sólo el motor puede marcar algo como verificado.
