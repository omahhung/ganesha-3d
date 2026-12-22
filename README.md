# Modelos 3D

Sitio Astro con modelos 3D hechos en three.js. Cada modelo tiene su propia página y la portada los lista.

Requiere [Bun](https://bun.sh).

```sh
bun install
bun run dev      # http://localhost:4321
bun run build    # sitio estático en dist/
bun run check    # chequeo de tipos
```

## Estructura

```
src/
  lib/viewer.ts               visor compartido: renderer, cámara, controles, botones, clic, animación
  lib/toon.ts                 kit de modelado cel-shading: part, limb, bangle, taperTube…
  lib/sculpt.ts               superficies continuas: mezcla suave de conos y elipsoides
  lib/types.ts                contrato que cumple cada modelo (ModelDefinition)
  layouts/ViewerLayout.astro  panel, botones y diálogo de información
  models/<slug>/
    model.ts                  la escena (export default: ModelDefinition)
    info.md                   metadatos (frontmatter) + texto del diálogo de información
  pages/index.astro           galería
  pages/[model].astro         página de cada modelo
```

## Agregar un modelo

1. Crea `src/models/<slug>/info.md` con el frontmatter (`title`, `heading`, `summary`, `infoTitle` y, opcionalmente, `infoButton`, `emoji`, `accent`, `order`) y el texto en Markdown.
2. Crea `src/models/<slug>/model.ts`. Debe exportar por defecto un `ModelDefinition` con el color de fondo, la cámara inicial y una función `build(ctx)`. Esa función arma la escena, luces incluidas, y devuelve `{ pickables, onPick, update }`.
   Para el mantra que aparece al hacer clic, define `mantra: { text, audio? }` en el `ModelDefinition` y llama a `ctx.chant()` desde `onPick`. Si hay grabación, guárdala en la carpeta del modelo e impórtala con `import audio from './archivo.wav?url'`. Usa solo audio con licencia libre y cita la fuente en `info.md` y en los créditos.
3. Con eso el modelo aparece en la portada y en `/<slug>/`. Si falta `model.ts`, el build falla con un aviso.

## Créditos

- Audio del mantra de Shiva: «[Om Namah Shivaya audio](https://commons.wikimedia.org/wiki/File:Om_Namah_Shivaya_audio.wav)», de शिव साहिल, vía Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
