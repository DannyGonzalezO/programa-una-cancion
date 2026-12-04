# Programa una canción

Programa utilizado para el curso "Programa una canción". Plataforma web tipo TunePad para aprender programación haciendo música. Python corre en el navegador (Pyodide), sin servidor.

## Estado: fase 2, entrega 1 (multicelda)
- Python → eventos de nota (`playNote`, `rest`) con línea de origen y nombre de variable.
- Secuenciador (Tone.js) con línea activa resaltada.
- Multicelda: pestañas Melodía / Armonía / Ritmo, celdas con título editable, reproducir una celda o todo en paralelo, loop y tempo. Los sonidos de batería se sintetizan (sin archivos). El proyecto se guarda en el navegador (localStorage).
- Piano roll con cuadrícula de tiempos (compás / tiempo / medio tiempo), nombres de variables y octavas extra.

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
2. ✔ Multicelda y grupos · pendiente: vista Arreglo (inicio y repeticiones por celda; el modelo ya los soporta) y caché offline (PWA).
3. Laboratorio: instrumentos tocables y visualizador programable.
4. Grabación y transcripción a código.
5. Actividades (JSON de lecciones y validadores).
6. Canción final, exportar audio, guitarra y bajo.
