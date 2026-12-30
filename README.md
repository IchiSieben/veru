# verú — static storefront

`verú` is a complete clothing store — catalogue, product pages, look builder, cart and
checkout — built as static files. No backend, no database, no per-sale cost.

`verú` is an invented brand used as a demo. It is not a real shop and takes no real payments.

## Status

Live at **https://veru.ichisieben.dev** in demo mode (`SITE.demo` in `src/config.js`): the
whole purchase works, but nothing is charged and no real number is messaged.

## Stack

| Layer | Tool |
|---|---|
| Site | Astro 4 (SSG) |
| Behaviour | Vanilla JS, ES modules — no framework |
| Images | `sharp` via Astro's `<Image>` |
| SEO | `@astrojs/sitemap`, per-product meta |

No Tailwind and no application TypeScript: the CSS is hand-written and the logic is plain
modules.

## What is in it

- Interactive cover: switch garments by swipe, arrows, keyboard or colour strip
- 22 products, each on its own colour, with real routes (`/producto/<slug>/`)
- Live search, filters shareable by URL (`/?cat=Vestidos`), one-tap add by size
- "Build your look" composer with a shareable link
- Cart and favourites in `localStorage`; checkout ends in the WhatsApp order message

## How to run it

Verified on this machine (Node via npm, Astro 4.16.18):

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/ (27 pages, ~30 s)
npm run preview
```

`npm install` and `npm run build` both completed cleanly.

## Deploying

`npm run build`, then upload `dist/` (including `.htaccess`) to the subdomain's `public_html`,
for example with the Hostinger CLI: `hostinger up dist --domain veru.ichisieben.dev`.

To turn it into a real shop: fill in WhatsApp, Yape, Plin and bank data in `src/config.js`, set
`demo: false`, and change `site` in `astro.config.mjs` and the URL in `public/robots.txt`.

Trade-offs and the seams where a real backend plugs in are documented in
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Data sources and licences

No external data source: catalogue, copy and pricing are original content written for this
demo. Product photography is placeholder material (see Licence below).

## Author

Yoichi Palacios Tanaka (IchiSieben) · [ichisieben.dev](https://ichisieben.dev)

## Licence

Code licensed under [Apache License 2.0](LICENSE). Product photography is placeholder
material and is not covered by that licence.

---

# Español

`verú` es una tienda de ropa completa — catálogo, fichas de producto, armador de looks,
carrito y checkout — construida como archivos estáticos. Sin backend, sin base de datos, sin
costo por venta.

`verú` es una marca inventada para esta demo. No es una tienda real y no procesa pagos reales.

## Estado

En vivo en **https://veru.ichisieben.dev** en modo demostración (`SITE.demo` en `src/config.js`):
la compra funciona completa, pero no se cobra nada ni se escribe a ningún número real.

## Continuar en otra computadora

```bash
git clone https://github.com/IchiSieben/veru && cd veru
npm install
npm run dev        # http://localhost:4321
```

| Quiero cambiar… | Está en… |
|---|---|
| Prendas, precios, textos y color de fondo | `src/data/products.json` |
| WhatsApp, Yape, Plin, envío, modo demo | `src/config.js` |
| Portada, tarjetas, menú, pie | `src/components/` |
| Colores generales y tipografías | `src/styles/tokens.css` |
| Quitarle el fondo a una foto nueva | `python tools/recortar.py foto.jpg nombre` |

Antes de publicar, prueba la compra completa: `npm run build`, `npx astro preview --port 4501` y,
en otra terminal, `node tools/compra.mjs` (la primera vez: `npx playwright install chromium`).
Los demás archivos de `tools/` son del diseño anterior.

## Stack

| Capa | Herramienta |
|---|---|
| Sitio | Astro 4 (SSG) |
| Comportamiento | JavaScript vanilla, módulos ES — sin framework |
| Imágenes | `sharp` vía `<Image>` de Astro |
| SEO | `@astrojs/sitemap`, meta por producto |

Sin Tailwind ni TypeScript de aplicación: el CSS está escrito a mano y la lógica son módulos
planos.

## Qué incluye

- Portada interactiva: cambia de prenda deslizando, con flechas, teclado o la tira de colores
- 22 prendas, cada una sobre su color y con ruta propia (`/producto/<slug>/`)
- Buscador en vivo, filtros que se comparten por enlace (`/?cat=Vestidos`) y compra por talla en un toque
- "Arma tu look" con enlace para compartir
- Carrito y favoritos en `localStorage`; el pago termina en el mensaje de pedido por WhatsApp

## Cómo correrlo

Verificado en esta máquina (Node vía npm, Astro 4.16.18):

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/ (27 páginas, ~30 s)
npm run preview
```

`npm install` y `npm run build` terminaron sin errores.

## Despliegue

`npm run build` y subir `dist/` (con su `.htaccess`) al `public_html` del subdominio, por ejemplo
con la CLI de Hostinger: `hostinger up dist --domain veru.ichisieben.dev`.

Para volverla una tienda real: completar WhatsApp, Yape, Plin y banco en `src/config.js`, poner
`demo: false`, y cambiar `site` en `astro.config.mjs` y la dirección en `public/robots.txt`.

Los trade-offs y los puntos donde engancha un backend real están documentados en
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Fuentes de datos y licencias

Sin fuente de datos externa: catálogo, textos y precios son contenido original escrito para
esta demo. Las fotos de producto son material de referencia (ver Licencia abajo).

## Autor

Yoichi Palacios Tanaka (IchiSieben) · [ichisieben.dev](https://ichisieben.dev)

## Licencia

Código bajo [Apache License 2.0](LICENSE). Las fotos de producto son material de referencia y
no están cubiertas por esa licencia.
