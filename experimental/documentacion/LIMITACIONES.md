# Limitaciones

## Del razonamiento

- El motor decide preguntas formuladas con las propiedades de sus diez universos. No demuestra teoremas arbitrarios. De los 89 resultados analizados, 39 tienen traducción al motor. En los otros 50 el análisis contrafactual usa la estructura de la demostración y los contraejemplos anotados.
- Las reglas y las anotaciones se escribieron para este laboratorio a partir del curso. Se contrastaron con miles de ejemplos calculados, y ese contraste detecta errores sin garantizar que no quede ninguno.
- Algunas reglas usan resultados que el curso no demuestra. La aplicación lo indica en la demostración que las usa.
- «Sin decidir» significa que el motor no lo sabe. No significa que la pregunta esté abierta en matemáticas.
- La búsqueda automática sólo prueba objetos pequeños. No encontrar un contraejemplo no demuestra nada.

## Del compilador

- Lee español con frases habituales de una demostración. No comprende el contenido. Una redacción poco común puede quedar mal separada o con dependencias de más.
- Medido contra las 89 demostraciones anotadas a mano, el 89 % de las citas que detecta son correctas, y detecta el 35 % de las que un lector anotaría, porque muchas no están escritas. Reconoce el 34 % de las hipótesis anotadas por concepto, con 66 % de acierto. Por eso los resultados del curso usan la anotación manual y la lectura automática se puede corregir.
- Que no se encuentren fallas no certifica una demostración. Sólo se revisa lo que se pudo traducir.

## De las consultas y las relaciones

- Las consultas reconocen una docena de formas de pregunta. Si no reconocen ninguna, buscan por contenido y lo dicen.
- El uso implícito de un concepto se detecta con señales del texto y con las hipótesis de los resultados citados. Puede haber falsos positivos, y por eso se muestra la señal.
- Las relaciones que el curso no señala son una medida de semejanza de vocabulario y símbolos.

## De los desafíos

- Los problemas de cálculo y los de verdadero o falso se corrigen solos. En los de demostrar, la aplicación revisa lo que puede con el compilador y la comparación final con la solución queda a cargo de quien responde.
- Los errores deliberados provienen de 109 pasos falsos anotados a mano. No se inventan en el momento.

## Del modelo de lenguaje local

- En iPhone el navegador cierra las páginas que usan mucha memoria. En la práctica admite archivos de unos 400 MB, y los modelos de ese tamaño no razonan con fiabilidad en matemáticas. La aplicación no simula lo contrario.
- La ejecución se probó con un modelo diminuto de pesos aleatorios y con un servidor simulado. Eso comprueba que la conexión funciona, y no la calidad de un modelo real.
- Safari no permite conectar una página segura con un servidor `http` del mismo equipo. Para esa vía conviene Chrome o Edge.

## De las pruebas

- Las pruebas se hicieron en Chrome con tamaños de celular, iPad y computador. No se hicieron en un iPhone ni en un iPad físicos, ni en Safari.
- iOS puede borrar los datos de páginas que no se usan durante semanas. Instalar la aplicación en la pantalla de inicio lo evita en la mayoría de los casos. Conviene exportar una copia del cuaderno de vez en cuando.
