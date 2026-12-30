// Prueba de compra de punta a punta en celular y computadora.
// Uso: node tools/prueba.mjs [carpeta de capturas]   (con `npm run preview -- --port 4331` corriendo)
import { chromium, devices } from 'playwright';
const out = process.argv[2] || '/tmp/shots';
const base = process.env.BASE || 'http://localhost:4331';
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let fails = 0;
const ok = (cond, msg) => { console.log(cond ? '  ✓' : '  ✗', msg); if (!cond) fails++; };

for (const [kind, opts] of [['cel', { ...devices['iPhone 13'] }], ['pc', { viewport: { width: 1440, height: 900 } }]]) {
  console.log(kind === 'cel' ? 'CELULAR' : 'COMPUTADORA');
  const ctx = await b.newContext({ ...opts, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  const shot = (n) => p.screenshot({ path: `${out}/${kind}-${n}.png` });
  const count = () => p.evaluate(() => JSON.parse(localStorage.getItem('hualca.cart') || '[]').reduce((s, i) => s + i.q, 0));
  const tap = (sel) => (kind === 'cel' ? p.locator(sel).first().tap() : p.locator(sel).first().click());

  // 1. Portada: tocar una prenda de la foto y agregarla.
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await tap('#hero [data-spot="301"]');
  await p.waitForSelector('#quickSheet[open]');
  await p.waitForTimeout(400);
  await shot('1-hoja-rapida');
  await tap('#quickSizes [data-size="M"]');
  await p.waitForTimeout(900);
  ok((await count()) === 1, 'punto de la portada → talla → carrito (1 prenda)');
  await shot('2-agregado');

  // 2. Guardar mi talla con la calculadora.
  await p.evaluate(() => document.querySelector('[data-open="#sizeDialog"]').click());
  await p.waitForSelector('#sizeDialog[open]');
  await p.locator('.calc summary').click();
  await p.fill('#calcForm [name=h]', '174');
  await p.fill('#calcForm [name=w]', '76');
  await p.locator('#calcForm button[type=submit]').click();
  await p.waitForTimeout(300);
  await shot('3-mi-talla');
  await p.locator('#sizeSave').click();
  await p.waitForTimeout(500);
  const size = await p.evaluate(() => JSON.parse(localStorage.getItem('hualca.size')));
  ok(size.top === 'L' && size.pant === '32', `talla calculada y guardada (${JSON.stringify(size)})`);

  // 3. Tienda: filtro de color y un toque para agregar.
  await p.goto(base + '/tienda/polos/', { waitUntil: 'networkidle' });
  const before = await p.locator('[data-grid] [data-card]:not([hidden])').count();
  await p.evaluate(() => document.querySelector('[data-f-color="Verde"]').click());
  const after = await p.locator('[data-grid] [data-card]:not([hidden])').count();
  const shownId = await p.locator('[data-grid] [data-card]:not([hidden])').first().getAttribute('data-id');
  ok(after === 1 && shownId === '102' && before > 1, `filtro verde: ${before} → ${after} tarjeta, cambiada al polo olivo`);
  ok(new URL(p.url()).search.includes('color=Verde'), 'el filtro queda en la URL');
  await shot('4-filtro');
  if (kind === 'cel') await tap('[data-grid] [data-card]:not([hidden]) [data-quick]');
  else { await p.locator('[data-grid] [data-card]:not([hidden]) .card__media').first().hover(); await p.waitForTimeout(350); await shot('4b-tallas-hover'); await p.locator('[data-grid] [data-card]:not([hidden]) [data-add][data-size="L"]').click(); }
  await p.waitForTimeout(900);
  ok((await count()) === 2, 'un toque agrega en mi talla (2 prendas)');

  // 4. Ficha: talla ya marcada, distrito y agregar.
  await p.goto(base + '/producto/chino-olivo/', { waitUntil: 'networkidle' });
  ok((await p.locator('#pdpSizes [aria-pressed=true]').getAttribute('data-size')) === '32', 'la ficha trae marcada mi talla (32)');
  await p.selectOption('.pdp__ship select[data-district]', 'Miraflores');
  const eta = await p.locator('.pdp__ship [data-ship-out]').innerText();
  ok(/Llega el/.test(eta), `día de llegada: ${eta.replace(/\n/g, ' ')}`);
  await p.locator('#pdpAdd').scrollIntoViewIfNeeded();
  await shot('5-ficha');
  await p.locator('#pdpAdd').click();
  await p.waitForTimeout(900);
  ok((await count()) === 3, 'agregar desde la ficha (3 prendas)');

  // 5. Look completo desde la ficha.
  await p.locator('[data-look-add]').first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await shot('6-look');
  await p.locator('[data-look-add]').first().click();
  await p.waitForTimeout(600);
  ok((await count()) >= 5, `look completo agregado (${await count()} prendas)`);

  // 6. Carrito y checkout.
  await p.evaluate(() => [...document.querySelectorAll('[data-open="#cartDrawer"]')].find((x) => x.offsetParent)?.click());
  await p.waitForSelector('#cartDrawer[open]');
  await p.waitForTimeout(450);
  await shot('7-carrito');
  await p.locator('#cartDrawer a[href="/checkout/"]').click();
  await p.waitForURL('**/checkout/');
  await p.waitForLoadState('networkidle');
  await shot('8-checkout');
  await p.fill('[name=name]', 'Cliente de Prueba');
  await p.fill('[name=phone]', '987654321');
  await p.fill('[name=address]', 'Av. Ejemplo 123');
  await p.locator('#coForm [type=submit]:visible').first().click();
  await p.waitForURL('**/pedido-confirmado/', { timeout: 8000 }).catch(() => {});
  ok(p.url().includes('pedido-confirmado'), 'pedido confirmado');
  await p.waitForTimeout(400);
  await shot('9-confirmado');
  ok((await count()) === 0, 'el carrito queda vacío');
  ok(errs.length === 0, 'sin errores de JavaScript ' + errs.join(' | '));
  await ctx.close();
}
await b.close();
console.log(fails ? `\n${fails} fallas` : '\nTodo pasó');
process.exit(fails ? 1 : 0);
