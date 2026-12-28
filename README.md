# Vuelo sobre el Chicamocha

**[Ver el proyecto en línea → vuelo-chicamocha.vercel.app](https://vuelo-chicamocha.vercel.app/)**

[![El Cañón del Chicamocha al amanecer, con niebla sobre el río](public/compartir.jpg)](https://vuelo-chicamocha.vercel.app/)

Una invitación a conocer Santander, Colombia: un vuelo interactivo en 3D sobre el Cañón del Chicamocha, guiado por el scroll y del amanecer al atardecer. Se puede mirar en primera persona desde una cabina del teleférico, un parapente, el mirador 360° del Parque Nacional del Chicamocha, el puente de Pescadero y un balcón de Cepitá. Incluye un modo para explorar, cambiar la hora y ver las capas de la escena. Al final, un descenso por las capas del cañón cuenta datos curiosos de la región, con ilustraciones propias, y presenta su cocina.

Diseño y desarrollo: [Frank Jaimes](https://github.com/Fsjaimes). Hecho con Vue 3, TypeScript, Vite, Three.js, GLSL, GSAP y Lenis.

## Correr el proyecto

```bash
npm install
npm run dev
npm run build     # deja el sitio estático en dist/
```

`dist/` se puede subir a cualquier hosting estático. Antes de compilar para publicar, copia `.env.example` como `.env` y pon la dirección final en `SITIO`: sin ella, las redes no muestran la imagen al compartir. Necesita Node 20.19 o superior.

### Publicar

En **Vercel**, donde está publicado, basta con conectar el repositorio: compila con cada push a `main` y la dirección para compartir se pone sola. En **Netlify** también funciona:

- **A mano:** arrastra `dist/` a <https://app.netlify.com/drop>. Con la dirección definitiva en `SITIO`, compila otra vez y arrastra de nuevo la carpeta en la sección Deploys del proyecto.
- **Desde un repositorio:** Netlify lee `netlify.toml` y pone la dirección solo; no hace falta `.env`.

## Cómo está organizado

| Carpeta | Qué hay |
| --- | --- |
| `herramientas/` | Descarga la elevación real, la recorta y afina (Python y C) y la convierte en texturas |
| `public/terreno/` | Relieve de 1536 × 1152 en 16 bits, horizontes, oclusión, grano de roca y trazado del río y las vías (`meta.json`) |
| `src/escena/` | La escena: un módulo por elemento (terreno, agua, cielo, vegetación, pueblo, teleférico…) |
| `src/componentes/` | Interfaz en Vue |
| `src/useVuelo.ts` | Une el scroll, la interfaz y la escena |
| `src/contenido.ts` | Textos de las paradas, datos curiosos, platos y fuentes |
| `src/imagenes/` | Ilustraciones de la sección final, con fondo transparente |
| `herramientas/ilustraciones/` | Taller donde se modelan en 3D y se convierten en dibujos de tinta y color: con `npm run dev`, abre `/herramientas/ilustraciones/` y haz clic en una para descargarla. Con `?estilo=roca` salen en una sola tinta, al estilo del arte guane |

## Qué tocar para cambiar algo

- **Ruta de la cámara y hora de cada parada:** `PUNTOS` y `HORAS` en `src/escena/camara.ts`.
- **Vistas en primera persona:** posición y ruta del parapente en `src/escena/miradores.ts`; interior de la cabina y brazos del piloto en `src/escena/primera.ts`; textos y límites de giro en `src/contenido.ts`.
- **Datos y platos de la sección final:** `CAPAS` y `SABORES` en `src/contenido.ts`. Si cambias un dato, actualiza también `FUENTES`.
- **Parque Nacional del Chicamocha:** monumento, plaza, acuaparque y mirador en `src/escena/parque.ts`.
- **Color de la luz a lo largo del día:** tabla `DIA` en `src/escena/luz.ts`.
- **Cantidad y tamaño de las plantas:** `especies` en `src/escena/vegetacion.ts`.
- **Ubicación de los lugares:** coordenadas en `src/escena/lugares.ts`.
- **Terreno:** `npm run terreno` lo vuelve a generar. La zona y la escala están al inicio de `herramientas/real.py`; el detalle fino, en `detalle()` de `herramientas/terreno.c`. Pide gcc y Python 3, y la primera vez descarga unos 88 MB.

## Ideas técnicas

- **Sombras del relieve:** cada punto guarda la altura de su horizonte en nueve direcciones. Comparar ese ángulo con el del sol da la sombra a cualquier hora.
- **Sombras cercanas:** un mapa de sombras que sigue a la cámara, solo para árboles, casas y cabinas.
- **Terreno por baldosas:** cada una lleva más o menos detalle según lo cerca que le pase la cámara, y solo se dibujan las que se ven.
- **Rendimiento:** en celulares usa menos geometría, y si la fluidez baja reduce la resolución.

## Sobre los datos

- **Datos turísticos y curiosos:** cada uno tiene su fuente en `FUENTES`, visible al final de la página. Investigados en diciembre de 2026; precios y horarios no se incluyen porque cambian.
- **Relieve:** Copernicus DEM GLO-30, 24 × 18 km entre Jordán, Panachi, Pescadero y Cepitá. Una unidad de la escena son 90,9 m en planta y 75 m en altura (exageración de 1,21). La erosión fina cambia la altura unos 13 m en promedio.
- **Alturas:** se miden desde el río más cercano, para que el agua quede siempre en `y = 0`. `metros()` en `relieve.ts` las devuelve a metros sobre el nivel del mar.
- **Río, vías, teleférico y lugares:** OpenStreetMap, copia en `herramientas/lugares-osm.json`.
- **Interpretación:** detalle menor de 30 m, colores, vegetación, estaciones, torres, puente, casas y el Parque Nacional del Chicamocha. El parque está en su sitio real, con sus partes más juntas y grandes; en general, algunas cosas son más grandes que en la realidad. El río se ensanchó para que se vea.

Créditos obligatorios (también están al final de la página):

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

© colaboradores de OpenStreetMap, licencia ODbL.
