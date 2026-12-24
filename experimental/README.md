# Laboratorio Matemático

Aplicación experimental para razonar sobre el curso de Optimización. Vive completa en esta carpeta y no comparte archivos con los otros talleres del repositorio.

Se abre en <https://tomasferrada639.github.io/estudio/experimental/>. La primera visita necesita conexión. Después funciona sin ella.

## Instrumentos

| Instrumento | Qué hace |
| --- | --- |
| Gemelo | Mapa del curso con 418 elementos y sus relaciones, consultas en español y material propio |
| Universo contrafactual | Quita, niega o cambia hipótesis, y responde con una demostración o un contraejemplo |
| Compilador | Convierte una demostración escrita en un grafo, revisa sus pasos y permite cambiar hipótesis |
| Autopsia | Pasos delicados, hipótesis indispensables, redundancias, saltos, versión breve y comparación |
| Máquina del tiempo | Lo que un resultado necesita y lo que se construye con él |
| Desafíos | Once tipos de problemas nuevos, resueltos antes de mostrarse |
| Cuaderno | Experimentos con conjeturas, intentos, contraejemplos e historial al que se puede volver |
| Mesa de cálculo | Convexidad, programación lineal exacta, desigualdades, redes e iteraciones |
| Modelo local | Conexión opcional con un modelo de lenguaje que corre en el propio equipo |

## Instalarla

- **iPhone y iPad.** Abrir la dirección en Safari, tocar Compartir y luego Agregar a inicio.
- **Android.** Abrirla en Chrome y elegir Instalar aplicación en el menú.
- **Computador.** Abrirla en Chrome o Edge y usar el icono de instalar de la barra de direcciones. En Safari para Mac, Archivo y luego Agregar al Dock.

El punto de la esquina superior derecha queda verde cuando todos los archivos están guardados y ya se puede usar sin conexión.

## Ejecutarla en el computador

No hay compilación ni paquetes que instalar. Basta un servidor de archivos, porque los navegadores no permiten módulos abiertos directamente desde el disco.

```
node herramientas/servir.mjs
```

También sirve `python3 -m http.server 8123` dentro de esta carpeta. Luego se abre `http://localhost:8123/`.

## Modelo de lenguaje, opcional

Ningún otro instrumento lo necesita. Hay dos maneras de usarlo y ambas ocurren en el propio equipo.

1. **Un archivo GGUF.** Se descarga aparte y se elige desde la sección Modelo local. Se ejecuta en el navegador con llama.cpp compilado a WebAssembly.
2. **Un servidor en el computador**, como Ollama, llama.cpp o LM Studio. Con Ollama hay que permitir esta página antes de iniciarlo.

```
OLLAMA_ORIGINS=https://tomasferrada639.github.io ollama serve
```

## Dependencias

Todas están incluidas en `recursos/` y se cargan desde ahí.

| Recurso | Uso | Licencia |
| --- | --- | --- |
| KaTeX | Fórmulas | MIT |
| Hanken Grotesk | Letra de la interfaz | OFL |
| wllama 4.1.0 | Modelos GGUF en el navegador. Pesa 27 MB y sólo se descarga si se activa un modelo | MIT |

Para las pruebas en navegador se necesita Playwright para Python y Chrome. No forman parte de la aplicación.

## Mantenerla

```
node herramientas/extraer.mjs      # vuelve a leer el taller de Optimización y escribe saber/curso.json
node herramientas/completar.mjs    # recalcula la biblioteca de ejemplos y revisa que ninguno viole una regla
node herramientas/cobertura.mjs kkt 3   # qué parte de las preguntas de un universo queda decidida
node herramientas/lista.mjs        # actualiza la lista de archivos sin conexión, después de cualquier cambio
node pruebas/motor.mjs             # pruebas del núcleo
node pruebas/ejecuta.mjs           # ejecuta los métodos numéricos y los compara con sus fichas
python3 pruebas/navegador.py       # pruebas en cinco tamaños de pantalla y sin conexión
```

`extraer.mjs` sólo lee el taller original. Si el taller cambia, la copia del laboratorio no se altera hasta que se ejecute.

Más detalle en [documentacion/ARQUITECTURA.md](documentacion/ARQUITECTURA.md) y [documentacion/LIMITACIONES.md](documentacion/LIMITACIONES.md).
