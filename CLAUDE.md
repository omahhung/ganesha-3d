# CLAUDE.md

Sitio Astro con modelos 3D (three.js) de deidades hindúes. Estructura y pasos para agregar un modelo: ver README.md.

## Idioma y contenido
- Todo el texto visible va en español. Los mantras van en devanagari con transliteración.
- La iconografía debe ser fiel a la tradición y respetuosa. Cada modelo explica sus elementos en `info.md`; si la escena cambia (se agrega o quita un elemento), actualizar también `info.md` y el `summary` de la tarjeta.
- Audio: solo grabaciones con licencia libre verificada (Wikimedia Commons ha sido la fuente útil). Citar autor y licencia en el `info.md` del modelo y en «Créditos» del README. Nada de voz sintética: el usuario la descartó.

## Código
- El proyecto usa Bun como gestor de paquetes y como runtime (los scripts llevan `bun --bun`, sin eso Astro correría en Node). No usar npm: un `package-lock.json` haría que el workflow de Pages volviera a npm.
- Los modelos se construyen con el kit de `src/lib/toon.ts` (material toon + contorno por casco invertido). Las coordenadas son tuplas `Vec3`; los arrays literales asignados a variables necesitan anotación `Vec3[]` o `as const` para pasar el chequeo estricto.
- Para formas orgánicas sin uniones visibles usar `sculpt()` de `src/lib/sculpt.ts` (así está hecho Ganesha, repartido en `head.ts`, `body.ts` y `scenery.ts`). La resolución (`cell`) afecta el tiempo de carga.
- Convención de escena: y hacia arriba, la figura mira a +z, cámara por defecto delante y a la derecha.
- three.js está en 0.188; `Clock` y `PCFSoftShadowMap` están obsoletos (usar `Timer` y `PCFShadowMap`).
- TypeScript se queda en 6.x hasta que `@astrojs/check` acepte la 7 (su peerDependency llega a `^6.0.0`).
- `bun audit` avisa de `svgo`/`css-what` dentro de Astro: solo se usa al compilar y no llega al sitio publicado. No bajar Astro a la 5 para silenciarlo (es lo que proponía npm).

## Verificar
- `bun run check` (tipos) y `bun run build` antes de dar algo por terminado.
- Para ver la escena hace falta WebGL. Firefox headless (snap) no lo dibuja. Lo que funciona: Playwright con Chromium headless instalado en el scratchpad, lanzado con `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, contra `bun run preview`.
- `astro preview` queda corriendo como demonio: detenerlo con `bun run preview stop` (no con `pkill -f`, que mata la propia shell). Si la configuración cambió y el preview viejo sigue vivo, sirve la versión anterior.
- Con `base: '/ganesha-3d'` las páginas están en `http://localhost:4321/ganesha-3d/…`, no en la raíz.

## Publicación
- Repo `omahhung/ganesha-3d`. Cada push a `main` despliega en GitHub Pages (https://omahhung.github.io/ganesha-3d/) mediante `.github/workflows/deploy.yml`.
- Si cambia el nombre del repo, actualizar `base` en `astro.config.mjs`.
- El usuario trabaja directamente sobre `main` y pide los commits y push de forma explícita.
