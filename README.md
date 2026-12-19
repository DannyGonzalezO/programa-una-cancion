# Programa una canción

Programa utilizado para el curso "Programa una canción". Plataforma web tipo TunePad para aprender programación haciendo música. Python corre en el navegador (Pyodide), sin servidor.

## Estado: fase 4 completa (Grabación) + instrumentos
- Configuración: fuente del texto (11 opciones) y del código (6), incluidas en la app (funcionan sin internet), y latencia estimada del audio del equipo. Las notas en vivo (teclado, mástil y pads) se programan para sonar en el instante en que se tocan, sin el margen de 0,1 s que Tone.js agrega a la reproducción programada.
- Menú de inicio: seis clases (1 a 6, la última es la canción final) y **Modo Libre**, que abre el taller completo; el botón «← Menú» vuelve al inicio y guarda el proyecto.
- Python → eventos de nota (`play`, `rest`; `playNote` sigue funcionando como nombre antiguo) con línea de origen y nombre de variable.
- Secuenciador (Tone.js) con línea activa resaltada.
- Multicelda: pestañas Melodía / Armonía / Ritmo, celdas con título editable, reproducir una celda o todo en paralelo, loop y tempo. La batería tiene 12 sonidos (bombo 0, caja 2, aro 3, hi-hat 4, hi-hat abierto 5, tom medio 7, tom agudo 8, crash 9, ride 10, tom grave 11, splash 12, china 13) y 4 kits a elegir por celda: el sintetizado y tres con muestras reales (rock, abierta y potente; CC0, Karoryfer). El proyecto se guarda en el navegador (localStorage).
- Laboratorio (vista alternativa de cada celda): piano o pads con **visualizador programable** (`resaltar(nota, color)` con `"rosa"`, `"amarillo"`, `"verde"`; ayudas `escala_mayor/menor(raiz)` y `acorde_mayor/menor(raiz)`). Sin script, no se destaca nada. El piano roll del Laboratorio lleva las mismas marcas. En Configuración, el código de acceso desbloquea el visualizador de apoyo (escala, modos y círculo de quintas).
- Grabación (en el Laboratorio): cuenta previa de 4 tiempos con metrónomo, graba lo que se toca en el piano o los pads (clic o teclado), opcionalmente acompañado por las otras celdas en loop. La toma se cuantiza a corcheas y se muestra como código `play` / `rest` (acordes en lista, sugerencia de `for` si hay repeticiones); **Agregar al final del código** la añade al final de la celda. Pruebas: `node --experimental-strip-types scripts/test-transcribe.mjs`.
- Más instrumentos: cada celda de Melodía/Armonía tiene un **Sonido** (14 sonidos: Piano, Piano clásico, Synth, bajos —synth, synth 2, eléctrico, con púa, slap— y guitarras —acústica de acero y de nylon, eléctrica, apagada, overdrive, distorsión—; casi todos usan muestras reales de `public/samples/`, con créditos en `CREDITOS.txt` y en Configuración, y suenan sintetizados mientras cargan). El sonido también se elige desde el instrumento virtual y en el Laboratorio se elige el instrumento visible: **Teclado**, **Guitarra** (6 cuerdas) o **Bajo** (4 cuerdas), con mástil de 12 trastes, número de nota en cada casilla, tocable con clic, con las marcas del visualizador, la nota que suena resaltada y compatible con la grabación. También se toca con el teclado del computador: una **posición** (ventana de trastes, que se mueve con ◀ ▶ o con las flechas del teclado) con 5 teclas por cuerda en la guitarra y 10 en el bajo; cada casilla muestra su tecla. En modo Editor, el instrumento de abajo sigue el sonido y el instrumento de la última celda en que se trabajó.
- Piano roll con cuadrícula de tiempos (compás / tiempo / medio tiempo), nombres de variables y octavas extra.

## Uso sin internet (PWA)
Al abrir la web por primera vez, un service worker descarga todo el sitio (≈14 MB, casi todo Python/Pyodide) y la barra superior muestra el progreso: Cuando termina, el aviso desaparece: si no se muestra ningún aviso, el equipo ya puede trabajar sin conexión. Las versiones nuevas se descargan en segundo plano y se activan al cerrar todas las pestañas de la aplicación.
Solo funciona en la versión compilada (`npm run build`) y servida por HTTPS o `localhost`.

## Publicación (GitHub Pages)
El flujo `.github/workflows/deploy.yml` compila y publica en cada push a `main`. Requiere activar una vez en el repositorio **Settings → Pages → Source: GitHub Actions**. La web queda en `https://<usuario>.github.io/programa-una-cancion/`. Para otro hosting estático con HTTPS: `BASE_PATH=/mi-ruta/ npm run build` y subir `dist/`.

## Comandos
```
npm install
npm run dev          # servidor local
npm run build        # compilación de producción
node scripts/test-engine.mjs   # prueba del preludio de Python en Node
```

## Estructura
- `src/engine/prelude.py`: API que ven los estudiantes y generación de eventos.
- `src/engine/python.worker.ts`: Pyodide en un Web Worker.
- `src/engine/sequencer.ts`: reproducción con Tone.js.
- `src/ui/PianoRoll.tsx`: piano roll.

## Hoja de ruta
2. ✔ Multicelda y grupos · caché offline ✔ · vista Arreglo ✔ (clips con compás de inicio y repeticiones por celda).
3. ✔ Laboratorio: instrumentos tocables y visualizador programable.
4. ✔ Grabación y transcripción a código.
5. Actividades (JSON de lecciones y validadores).
6. Canción final, exportar audio, guitarra y bajo.

## Clases

Cada clase está en `src/course/clases/` (la 1 en `src/course/lessons.ts`). Un paso puede desbloquear partes de la interfaz, agregar celdas, mostrar una pestaña, prestar funciones (`extras`) y traer una actividad que se revisa mirando las celdas (`check`) o probando las funciones del estudiante con entradas conocidas (`tests`). `npx tsx scripts/export-guion.ts` exporta todo el guion a texto.
