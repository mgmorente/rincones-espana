# Rincones de España

Proyecto personal (no es de PACC), hermano de `cartelera-cordoba`. Guía de **sitios para visitar**, **bares/restaurantes para comer** y **alojamientos** por toda España, que se alimenta a mano sobre la marcha desde el móvil. Responder en español.

- Publicación prevista: GitHub Pages (`https://mgmorente.github.io/rincones-espana/`, aún sin crear el repo). Página con `noindex`.
- Repositorio público: no subir datos personales, correos ni tokens. Los commits usan el correo `noreply` de GitHub (copiar el `user.email` de `cartelera-cordoba`).
- Vista previa local: `.claude/launch.json` → `python -m http.server 8098 --bind 127.0.0.1`.

## Cómo funciona

Web estática sin compilación (no hay generador como en la cartelera):

- `index.html`: la guía. Lee `datos/sitios.json` en el navegador; filtros (tipo, categoría, comunidad, provincia, «abierto ahora», búsqueda), orden «cerca de mí», vista lista/mapa (Leaflet + teselas de OpenStreetMap) y ficha con «Cómo llegar», «Llamar» y «Editar».
- `anadir.html`: formulario para el móvil (instalable en la pantalla de inicio con `anadir.webmanifest`). «Estoy aquí» coge el GPS, rellena la dirección con Nominatim y propone los sitios con nombre de alrededor (Overpass), trayendo teléfono, web y horario de OpenStreetMap si los hay. Reduce la foto a 1600 px y **guarda con la API de contenidos de GitHub** (un commit para la foto en `fotos/` y otro para `datos/sitios.json`). GitHub Pages publica el cambio en 1–2 minutos. Sin cobertura, la ficha queda en una cola en `localStorage` y se envía al volver la conexión.
  - Necesita un token *fine-grained* de GitHub solo para este repo, permiso **Contents: Read and write**. Se guarda solo en el navegador del móvil; **nunca** en el repo.
- `comun.js`: categorías, días, cálculo de «abierto ahora», distancias. `estilo.css`: tokens de color (claro/oscuro) compartidos.

## Datos: `datos/sitios.json`

Lista de objetos. Campos:

| Campo | Notas |
|---|---|
| `id` | slug de nombre + municipio, único |
| `tipo` | `comer`, `visitar` o `dormir` (alojamientos: apartamento rural, casa rural, hotel…) |
| `categoria` | de `R.CATEGORIAS` en `comun.js` |
| `comunidad`, `provincia`, `zona`, `municipio`, `direccion`, `cp` | `zona` = comarca o zona turística (La Alpujarra…) |
| `lat`, `lng` | números; de OpenStreetMap o del GPS |
| `telefono`, `web` | texto; `web` con `https://` |
| `horario` | `{ "lun": ["13:00-16:30", "20:00-00:00"], … }` con claves `lun mar mie jue vie sab dom`; `[]` = cerrado; día ausente = sin dato. Un tramo que acaba antes de empezar cruza la medianoche |
| `horario_nota` | texto libre (vacaciones, temporada…) |
| `precio` | 1–3 (€ a €€€), solo `comer` y `dormir`; `null` si no se sabe |
| `valoracion` | 1–5 o `null` |
| `pedir` | «Qué pedir» (comer) / «No te pierdas» (visitar) / «Lo mejor» (dormir) |
| `notas`, `etiquetas` | opinión propia; etiquetas en minúscula |
| `foto` | ruta en `fotos/` o vacío |
| `foto_encuadre` | opcional, `"50% 85%"`: qué parte de la foto queda a la vista al recortarla en la tarjeta y la ficha |
| `foto_credito` | solo si la foto no es de Manuel: `{titulo, autor, licencia, licencia_url, fuente, nota}`. La ficha muestra la atribución. Se borra al subir una foto propia |
| `confirmar` | datos sin comprobar: `dirección`, `teléfono`, `horario`, `web`. La guía avisa |
| `actualizado` | `AAAA-MM-DD` |

**`datos/ciudades.json`**: foto genérica de cada ciudad o pueblo, con clave `"Provincia/Municipio"` (igual que en `sitios.json`) y los campos `foto`, `foto_encuadre`, `foto_credito`. Los sitios de **comer** y **dormir** sin foto propia la usan automáticamente (la tarjeta pone «Foto de Córdoba» y la ficha el crédito con «no del sitio»). Los sitios para visitar no la usan.

## Tareas habituales

- «Añade X en Y» desde el chat: buscar dirección y coordenadas en Nominatim (`nominatim.openstreetmap.org/search`, con un User-Agent genérico) y teléfono/horario/web en fuentes públicas; lo que no esté claro o venga de una sola fuente antigua va en `confirmar`. **No inventar** valoración, precio, «qué pedir» ni notas: son opinión de Manuel; dejarlos vacíos.
- Notas y descripciones con palabras propias. Las fotos son las que haga Manuel: no copiar fotos de webs ajenas (bares, Google Maps, TripAdvisor…). Única excepción: fotos de Wikimedia Commons con licencia libre (CC BY, CC BY-SA, CC0), descargadas en un tamaño estándar (p. ej. `1920px-…`) y con `foto_credito` completo. Si la foto no es del sitio sino del pueblo, decirlo en `nota`.
- **Al añadir un bar en un municipio que no está en `datos/ciudades.json`**, buscar en Commons una foto libre y reconocible de esa ciudad o pueblo (su monumento o vista más conocida, p. ej. la Mezquita en Córdoba) y añadirla allí. No poner la foto genérica en el propio sitio.
- Tras editar el JSON a mano, validar que se parsea (`python -c "import json;json.load(open('datos/sitios.json',encoding='utf-8'))"`).

## Decisiones tomadas

- 2026-12-03: web estática + escritura vía API de GitHub desde el móvil, sin backend ni servicios de pago. Mapas y geocodificación con OpenStreetMap (gratis, con atribución; uso bajo).
- Las coordenadas del GPS se envían a Nominatim/Overpass (servidores de OpenStreetMap) solo al pulsar «Estoy aquí».
- No se guarda la fecha de la visita, solo `actualizado`, para no publicar por dónde se anda cada día.
- Primeros sitios (2026-12-03): El Corral del Castaño (Capileira, La Alpujarra) y La Montillana (Córdoba).
- 2026-12-03 (Manuel): los sitios de comer sin foto propia llevan **una foto genérica de su ciudad o pueblo**, no una de la calle o de lo que haya al lado. Capileira: el pueblo con Sierra Nevada (Mark Chinnick, CC BY 2.0). Córdoba: la Mezquita con el Puente Romano al atardecer (Martin Furtschegger, CC BY 3.0). Se descartó una foto de la iglesia de San Miguel, junto a La Montillana.
- 2026-12-03 (Manuel): tercer tipo `dormir` («Para dormir») para alojamientos. Usa la foto de la ciudad como los de comer; en la ficha el horario sale como «Horario de recepción». Primero: Apartamentos Rurales Rosendo (Capileira), con datos de su web.
