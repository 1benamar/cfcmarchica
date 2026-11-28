# C.F.C.P Marchica · v2 «Le disque»

Web de C.F.C.P Marchica (Centre de Formation des Conducteurs Professionnels,
Nador), publicada en https://cfcmarchica.com desde GitHub Pages. Versión
«Le disque» (28-11-2026). El proyecto de trabajo (herramientas, fuentes de las
fotos, DESIGN.md) está en `../cfcmarchica-v2`; aquí solo va lo publicable.

Idiomas: **francés** (el original, en `index.html`) y **árabe** (RTL, en
`lib/ar.js`). Enlace directo a la versión árabe: `?lang=ar`.

## Idea

La web es el registro de la jornada de un conductor profesional: un disco de
tacógrafo. En la portada, el disco marca la hora real de Nador, la franja de
apertura (lunes a sábado, de 9 a 17) y dice si el centro está abierto o
cerrado ahora. El mismo lenguaje de instrumento (escala de 24 h, trazo ámbar,
aguja) aparece en el disco del programa y en el eje de la inscripción.

Colores del logo: verde laguna (`#0E3F3B` como campo, `#348F82` el del logo),
ámbar `#E7963F` solo para lo que está vivo o es la acción principal, y gris
carretera para las escalas. Tipografías: Barlow (latín) y Noto Kufi Arabic /
Noto Sans Arabic (árabe, solo se cargan en árabe). Sistema completo en
`DESIGN.md`.

## Ver la web

Con el servidor local `cfcmarchica-v2` del panel de vista previa (puerto 8911)
o con cualquier servidor estático:

    npx serve .

## Secciones

1. Portada: vídeo de carretera, titular, WhatsApp, llamada y el disco en vivo.
2. Formations: los cuatro vehículos dibujados a la misma escala (taxi,
   minibus, autocar, poids lourd); «Choisir cette formation» rellena el
   mensaje de WhatsApp.
3. Programme: disco de cuatro sectores sincronizado con los cuatro capítulos.
4. Le centre: mosaico con las fotos reales (aula, enseña, despacho).
5. Inscription: eje con los cuatro pasos y la lista del expediente (indicativa).
6. Les 5 règles d'or: las que el centro publicó en su Instagram.
7. Contact: edificio junto a Diamanda, dirección, horario con el día de hoy,
   teléfonos, mapa bajo demanda y el compositor de mensaje de WhatsApp.

## Dónde cambiar los datos

- `index.html`: textos en francés, teléfonos, dirección, horario de la tabla.
- `lib/ar.js`: los mismos textos en árabe (cada clave es un `data-i18n`),
  más los textos que pinta el JavaScript y el mensaje de WhatsApp en árabe.
- `main.js`: número de WhatsApp (`WA`), horario del disco (`HOURS`) y los
  textos del JavaScript en francés (`FR`, `MSG_FR`).
- `styles.css`: colores y medidas (variables al principio).

Al cambiar CSS o JS, actualiza el `?v=…` de `index.html` para evitar la caché.

## Fotos y vídeo (origen)

- Aula, entrada: fotos del propietario en la ficha de Google, heredadas de la v1.
- Enseña luminosa, edificio y despacho: ficha de Google Business del centro,
  descargadas el 28-11-2026; originales en `_fuentes/google/` (no se publica),
  recortes con `node tools/imagenes.mjs`.
- Vídeo de portada: Mixkit 1945 (licencia gratuita), `clip-bus-480.mp4` es la
  versión ligera para móvil (854×480).
- Cada imagen lleva su origen incrustado en los metadatos.

## Herramientas (solo desarrollo, carpeta `tools/`)

- `captura.mjs`: capturas con Chrome (`node tools/captura.mjs URL salida 1440,390 [--vista]`).
- `a11y.mjs`: auditoría axe-core. `imagenes.mjs`, `hoja.mjs`, `trozos.mjs`.
- Usan `sharp`, `puppeteer-core` y `axe-core` del `node_modules` de
  `../la-pelu/tools`; si no está, `npm i sharp puppeteer-core axe-core` en `tools/`.

## Publicar

Editar en `../cfcmarchica-v2`, copiar aquí los archivos de la web y hacer
push a `main`. No borrar `CNAME` ni `googledb9d5afee9c70e9a.html`
(verificación de Search Console).

## Pendiente de confirmar con el centro

- Dirección: Google dice «Appt 5, Lot Alsaada Imm» (la que se usa) y el
  Instagram dice «Immeuble Benamar, RDC n° 2»; conviene unificarlas.
- Instagram nombra «Véhicules utilitaires»; la web sigue la lista de Google
  (taxi, autocar, poids lourd, minibus).
- Lista de documentos del expediente: es indicativa, confirmar la oficial.
- No hay precios, fechas de sesión ni duraciones publicadas: la web los
  pregunta por WhatsApp y no los inventa.
- Las reseñas de Google no se muestran: son pocas, casi sin texto y varias
  de personas cercanas a la agencia.
