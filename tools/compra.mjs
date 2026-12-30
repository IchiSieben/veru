// Prueba de punta a punta: hero → catálogo → carrito → pago → confirmación, en móvil y computadora.
// Uso: npm run build && npx astro preview --port 4501 & node tools/compra.mjs [url] [carpeta-capturas]
import { chromium } from 'playwright';
const [, , B = 'http://localhost:4501', OUT] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FALLA', m); };
for (const [n, w, h] of [['movil', 390, 844], ['escritorio', 1440, 900]]) {
  console.log(n);
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: n === 'movil', hasTouch: n === 'movil', reducedMotion: 'reduce' })).newPage();
  const errs = []; const popups = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  p.on('popup', (x) => popups.push(x.url()));
  const shot = (k) => OUT && p.screenshot({ path: `${OUT}/${n}_${k}.png` });
  await p.goto(B + '/', { waitUntil: 'load' }); await p.waitForTimeout(500); await shot('hero');
  await p.locator('#heroPicker .hpick').nth(1).click(); await p.waitForTimeout(300);
  ok((await p.locator('#heroPicker .hpick').nth(1).getAttribute('aria-selected')) === 'true', 'cambia la prenda de la portada');
  // La portada mueve todas las figuras la misma distancia.
  const boxes = await p.evaluate(() => [...document.querySelectorAll('.hslide')].map((h) => { h.classList.add('is-on'); const r = h.querySelector('.cut').getBoundingClientRect(); return [r.width, r.top].map(Math.round).join(); }));
  ok(new Set(boxes).size === 1, 'todas las figuras de la portada tienen el mismo marco');
  if (n === 'movil') await p.click('#menuBtn');
  await p.locator((n === 'movil' ? '#menuDrawer' : '.nav__menu') + ' a[href="/ropa/vestidos/"]').click(); await p.waitForURL(/ropa\/vestidos/); await p.waitForTimeout(400);
  const shown = () => p.locator('#grid .card:not([hidden])').count();
  ok((await shown()) === 9, 'menú → vestidos en un clic: 9 prendas'); await shot('catalogo');
  await p.locator('#filterForm input[name=color][value=Blanco]').check(); await p.waitForTimeout(200);
  ok((await shown()) === 3 && p.url().includes('color=Blanco'), 'filtro de color a la vista, queda en el enlace');
  await p.locator('#activeChips [data-rm]').click(); ok((await shown()) === 9, 'quitar el filtro');
  await p.selectOption('#sort', 'menor'); await p.waitForTimeout(200);
  ok((await p.locator('#grid .card').first().getAttribute('data-price')) === '149', 'ordena por menor precio');
  await p.click('[data-view=chica]'); ok(await p.locator('.grid--dense').count(), 'cambia el tamaño de las fotos'); await p.click('[data-view=grande]');
  await p.goto(B + '/ropa/?oferta=1'); await p.waitForTimeout(300); ok((await shown()) === 12, 'ofertas por enlace');
  await p.goto(B + '/ropa/?q=jean'); await p.waitForTimeout(300); ok((await shown()) === 5, 'búsqueda por enlace');
  await p.goto(B + '/producto/cargo-lila/'); await p.waitForTimeout(300);
  await p.click('#pdpAdd'); ok(await p.isVisible('#pdpSizeErr'), 'pide la talla antes de agregar');
  await p.click('.swatches a:not([aria-current])'); await p.waitForURL(/cargo-rosa/); ok(true, 'cambia de color desde la ficha'); await shot('ficha');
  await p.locator('[data-zoom]').first().click(); await p.waitForTimeout(300); ok(await p.isVisible('#quickImg'), 'amplía la foto'); await p.keyboard.press('Escape');
  await p.goto(B + '/ropa/vestidos/'); await p.waitForTimeout(300);
  const card = p.locator('.card[data-id="101"]');
  if (n === 'movil') await card.locator('.card__plus').click(); else await card.locator('.card__stage').hover();
  await p.waitForTimeout(200); await card.locator('[data-size=M]').click(); await p.waitForTimeout(600);
  ok((await p.textContent('#cartBadge')).trim() === '1', 'agrega desde la grilla');
  await p.click('#cartBtn'); await p.waitForTimeout(400); await shot('carrito');
  await p.click('#cartCheckout'); await p.waitForURL(/\/checkout/); await p.waitForTimeout(400);
  await p.click('#coSubmit');
  ok((await p.locator('.field.invalid').count()) === 4, 'avisa los 4 datos que faltan');
  await p.fill('#co-name', 'Prueba <b>Demo</b>'); await p.fill('#co-phone', '123'); await p.fill('#co-district', 'Miraflores<i>'); await p.fill('#co-address', 'Calle de prueba 123');
  await p.click('#coSubmit'); ok(await p.locator('.field.invalid #co-phone').count(), 'rechaza un celular inválido');
  await p.fill('#co-phone', '+51 987 654 321'); await shot('pago');
  await p.click('#coSubmit'); await p.waitForURL(/\/pedido-confirmado/); await p.waitForTimeout(400);
  const t = await p.textContent('#okBubble');
  ok(t.includes('Vestido Retama') && t.includes('Total: S/204'), 'mensaje del pedido con total correcto');
  ok((await p.locator('#okBox i').count()) === 0, 'los datos escritos no se interpretan como HTML');
  ok(popups.length === 0, 'la demo no abre WhatsApp a nadie'); await shot('confirmado');
  ok((await p.evaluate(() => JSON.parse(localStorage['veru.cart']).length)) === 0, 'carrito vacío al terminar');
  // La verificación antibots de Hostinger responde 403 a navegadores automáticos: no es un error de la tienda.
  const own = errs.filter((e) => !/status of 403/.test(e));
  ok(!own.length, 'sin errores de consola ' + own.join(' | '));
}
await b.close(); process.exit(fails ? 1 : 0);
