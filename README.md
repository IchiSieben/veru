# HUALCA — static menswear storefront

A menswear store (catalogue, product pages, cart and checkout) built as static files with
Astro 4 and vanilla JavaScript. No backend and no database.

HUALCA is an invented brand used as a demo. It is not a real shop: it charges nothing and ships
nothing.

## Status

Live at **https://hualca.ichisieben.dev** in demo mode (`SITE.demo` in `src/config.js`): the
purchase can be completed, but no payment numbers are shown and WhatsApp is not opened with the
order; the confirmation page only displays the message.

## What sets it apart

- Shoppable cover photo: a numbered dot on each garment
- 8 complete looks, added to the cart by picking a size for each garment
- "My size", saved in the browser (with a height and weight calculator): adds with one tap and powers the "only my size" filter
- One card per model; the colour changes inside the card
- Sizes over the photo with a mouse, a bottom sheet of sizes on phones
- Filters always in view and kept in the URL
- Shipping cost and delivery day by district, before buying
- App-style bottom bar on phones
- Installable as an app (PWA: manifest and service worker), no app store
- One-page checkout that ends in the WhatsApp order message

## Stack

| Layer | Tool |
|---|---|
| Site | Astro 4 (static output) |
| Behaviour | Vanilla JS, ES modules, no framework |
| Styles | Hand-written CSS |
| Images | `sharp` via Astro's `<Image>` |
| SEO | `@astrojs/sitemap` |
| Tests | Playwright |

## How to run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/
npm run preview
```

The first build takes about a minute and a half because it optimises the photos; later builds
take a few seconds.

## Tests

With a build done, run `npm run preview -- --port 4331`, then in another terminal:

```bash
node tools/prueba.mjs   # end-to-end purchase on phone and desktop
node tools/shoot.mjs    # screenshots
```

If Playwright has no browser: `npx playwright install chromium`.

## Changing the content

| To change | Edit |
|---|---|
| Garments, categories and looks | `src/data/catalogo.js` |
| Contact, payments, shipping zones, districts and sizes | `src/config.js` |
| Photos | `src/assets/img/` (regenerate with `python tools/fotos.py`, needs Pillow) |

Code layout: `src/pages/` (routes), `src/components/`, `src/layouts/`, `src/scripts/` (behaviour,
entry point `main.js`), `src/styles/`, `src/lib/` (catalogue helpers), `public/` (manifest,
service worker, `.htaccess`, icons, fonts) and `tools/`.

## Publishing

Run `npm run build` and upload the whole of `dist/` (including `.htaccess`) to the subdomain's
`public_html`. Pushing to GitHub does not publish the site.

## Turning it into a real shop

1. Fill in WhatsApp, Yape, Plin and bank data in `src/config.js`.
2. Set `demo: false` there.
3. Change `site` in `astro.config.mjs` and the URL in `public/robots.txt`.

## Continuing on another machine

```bash
git clone https://github.com/IchiSieben/hualca.git hualca && cd hualca
npm install
npm run dev
```

You can carry on with a coding assistant (LLM): the content lives in two commented files,
`src/data/catalogo.js` and `src/config.js`.

## Photos and licences

Photos are under the [Unsplash License](https://unsplash.com/license) (free for commercial use).
Photographers: Sage Atlas (@sageatlas), Luiz Rogério Nunes (@luizr_ph) and @prateek_sxn. The id
of each photo is in `tools/fotos.py`.

## Author

Yoichi Palacios Tanaka (IchiSieben) · [ichisieben.dev](https://ichisieben.dev)

## Licence

Code licensed under [Apache License 2.0](LICENSE). The photos are not covered by that licence.

---

# Español

Una tienda de ropa de hombre (catálogo, fichas de producto, carrito y checkout) construida como
archivos estáticos con Astro 4 y JavaScript sin framework. Sin backend ni base de datos.

HUALCA es una marca inventada para esta demostración. No es una tienda real: no cobra ni envía
nada.

## Estado

En vivo en **https://hualca.ichisieben.dev** en modo demo (`SITE.demo` en `src/config.js`): la
compra se puede completar, pero no se muestran números de pago ni se abre WhatsApp con el
pedido; la página de confirmación solo muestra el mensaje.

## Qué la hace distinta

- Portada con foto "comprable": un punto numerado sobre cada prenda
- 8 looks completos que se agregan al carrito eligiendo talla por prenda
- "Mi talla" guardada en el navegador (con calculadora por estatura y peso): permite agregar con un toque y filtra "solo mi talla"
- Una tarjeta por modelo, con cambio de color dentro de la tarjeta
- Tallas sobre la foto con mouse, hoja inferior de tallas en celular
- Filtros a la vista que quedan en la URL
- Costo y día de entrega por distrito antes de comprar
- Barra inferior tipo app en celular
- Instalable como app (PWA: manifest y service worker), sin tienda de aplicaciones
- Checkout de una página que termina en el mensaje de pedido por WhatsApp

## Stack

| Capa | Herramienta |
|---|---|
| Sitio | Astro 4 (salida estática) |
| Comportamiento | JavaScript vanilla, módulos ES, sin framework |
| Estilos | CSS escrito a mano |
| Imágenes | `sharp` vía `<Image>` de Astro |
| SEO | `@astrojs/sitemap` |
| Pruebas | Playwright |

## Cómo correrla

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/
npm run preview
```

El primer build tarda alrededor de minuto y medio porque optimiza las fotos; los siguientes,
pocos segundos.

## Pruebas

Con el build hecho, corre `npm run preview -- --port 4331` y en otra terminal:

```bash
node tools/prueba.mjs   # compra de punta a punta en celular y computadora
node tools/shoot.mjs    # capturas
```

Si Playwright no tiene navegador: `npx playwright install chromium`.

## Cómo cambiar el contenido

| Quiero cambiar | Está en |
|---|---|
| Prendas, categorías y looks | `src/data/catalogo.js` |
| Contacto, pagos, zonas de envío, distritos y tallas | `src/config.js` |
| Fotos | `src/assets/img/` (se regeneran con `python tools/fotos.py`, requiere Pillow) |

Estructura del código: `src/pages/` (rutas), `src/components/`, `src/layouts/`, `src/scripts/`
(comportamiento, punto de entrada `main.js`), `src/styles/`, `src/lib/` (utilidades del
catálogo), `public/` (manifest, service worker, `.htaccess`, íconos, fuentes) y `tools/`.

## Publicar

Corre `npm run build` y sube `dist/` completo (incluido `.htaccess`) al `public_html` del
subdominio. GitHub no publica solo.

## Convertirla en tienda real

1. Llena WhatsApp, Yape, Plin y banco en `src/config.js`.
2. Pon `demo: false` en el mismo archivo.
3. Cambia `site` en `astro.config.mjs` y la URL en `public/robots.txt`.

## Continuar en otra computadora

```bash
git clone https://github.com/IchiSieben/hualca.git hualca && cd hualca
npm install
npm run dev
```

Se puede seguir con un asistente de código (LLM), porque el contenido vive en dos archivos
comentados: `src/data/catalogo.js` y `src/config.js`.

## Fotos y licencias

Las fotos están bajo la [Unsplash License](https://unsplash.com/license) (uso comercial libre).
Fotógrafos: Sage Atlas (@sageatlas), Luiz Rogério Nunes (@luizr_ph) y @prateek_sxn. El id de
cada foto está en `tools/fotos.py`.

## Autor

Yoichi Palacios Tanaka (IchiSieben) · [ichisieben.dev](https://ichisieben.dev)

## Licencia

Código bajo [Apache License 2.0](LICENSE). Las fotos no están cubiertas por esa licencia.
