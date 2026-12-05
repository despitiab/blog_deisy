# Blog de Deisy

Blog personal con diseño editorial, publicado en GitHub Pages y editable desde un panel visual (tipo CMS), sin tocar código.

- **Astro** genera el sitio estático.
- **Pages CMS** es el panel donde se crean y editan las entradas. Guarda cada cambio como un commit en este repo.
- **GitHub Actions** compila y publica el sitio en cada push a `main`.

## Estructura

```
.pages.yml                 Configuración del panel (campos de una entrada)
.github/workflows/         Despliegue automático a GitHub Pages
public/images/             Imágenes subidas desde el panel
src/config.ts              Nombre, lema, descripción y enlaces del blog
src/content/posts/         Entradas en Markdown
src/content.config.ts      Esquema de los campos de cada entrada
src/layouts/Base.astro     Estructura común (cabecera, pie, metadatos)
src/components/            Tarjeta de entrada
src/pages/                 Portada, entrada, "Sobre mí" y RSS
src/styles/global.css      Todo el diseño (colores, tipografía, modo oscuro)
```

## Publicar por primera vez

1. Crea un repositorio vacío en GitHub y sube este código:
   ```bash
   git remote add origin https://github.com/<usuario>/<repo>.git
   git push -u origin main
   ```
2. En el repo, ve a **Settings → Pages** y elige **Source: GitHub Actions**.
3. Espera a que termine el workflow (pestaña **Actions**). El sitio queda en `https://<usuario>.github.io/<repo>/`.

Si el repo se llama `<usuario>.github.io`, el sitio queda en la raíz `https://<usuario>.github.io/`. El workflow detecta ambos casos y calcula la URL y la subcarpeta solo.

## Escribir entradas desde el panel

1. Entra a [app.pagescms.org](https://app.pagescms.org) con tu cuenta de GitHub y autoriza el repo.
2. Abre **Entradas** y pulsa el botón de añadir.
3. Rellena título, descripción, fecha, categoría, etiquetas y portada, y escribe el contenido.
4. Guarda. El panel crea un commit y el sitio se republica en aproximadamente 30 segundos.

Para guardar sin publicar, activa **Borrador**. Las entradas en borrador no aparecen en el sitio ni en el RSS.

## Escribir entradas a mano

Crea un archivo `.md` en `src/content/posts/`. El nombre del archivo define la URL (`mi-entrada.md` queda en `/blog/mi-entrada/`).

```markdown
---
title: Título de la entrada
description: Resumen corto para tarjetas y buscadores.
date: 2026-12-10
category: Notas
tags:
  - viajes
  - ideas
cover: /images/portada.jpg
draft: false
---

Texto de la entrada en Markdown.
```

| Campo | Obligatorio | Notas |
| --- | --- | --- |
| `title` | Sí | Texto |
| `description` | Sí | Texto corto |
| `date` | Sí | Formato `AAAA-MM-DD` |
| `category` | No | Una sola categoría |
| `tags` | No | Lista de etiquetas |
| `cover` | No | Ruta de una imagen en `public/images/`, como `/images/portada.jpg` |
| `draft` | No | `true` oculta la entrada. Por defecto `false` |

Si falta un campo obligatorio, el build falla y avisa cuál es.

## Trabajar en local

Requiere Node 22 o superior.

```bash
npm install        # una sola vez
npm run dev        # servidor en http://localhost:4321
npm run build      # genera el sitio en dist/
npm run preview    # sirve dist/ para revisarlo
```

Para probar la ruta de subcarpeta que usa GitHub Pages:

```bash
SITE=https://<usuario>.github.io BASE=/<repo> npm run build
```

## Personalizar

- **Nombre, lema y enlaces:** `src/config.ts`.
- **Texto de "Sobre mí":** `src/pages/about.astro`.
- **Colores y tipografía:** variables al inicio de `src/styles/global.css`. El acento es `--accent`, y el bloque `prefers-color-scheme: dark` define la paleta oscura.
- **Campos del panel:** `.pages.yml`. Si añades o cambias un campo, actualiza también `src/content.config.ts`.

## Notas

- El modo claro u oscuro sigue la configuración del sistema de quien lee el blog.
- Cada guardado en el panel dispara un build, así que los cambios tardan unos 30 segundos en verse.
- El RSS está en `/rss.xml` y el sitemap en `/sitemap-index.xml`.
