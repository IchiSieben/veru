// Capturas de la tienda en computadora y celular.  Uso: node tools/shoot.mjs [carpeta] (con `npm run preview -- --port 4331` corriendo)
import { chromium, devices } from 'playwright';
const out = process.argv[2] || '/tmp/shots';
const base = process.env.BASE || 'http://localhost:4331';
const pages = [['inicio', '/'], ['tienda', '/tienda/'], ['prenda', '/producto/casaca-corduroy-arena/'], ['polo', '/producto/polo-basico-olivo/']];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [kind, opts] of [['pc', { viewport: { width: 1440, height: 900 } }], ['cel', { ...devices['iPhone 13'] }]]) {
  const ctx = await b.newContext({ ...opts, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  for (const [name, url] of pages) {
    await p.goto(base + url, { waitUntil: 'networkidle' });
    await p.screenshot({ path: `${out}/${kind}-${name}.png` });
    await p.screenshot({ path: `${out}/${kind}-${name}-full.jpg`, fullPage: true, quality: 60, type: 'jpeg' });
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(kind, name, 'desborde:', ov, errs.splice(0).join(' | '));
  }
  await ctx.close();
}
await b.close();
