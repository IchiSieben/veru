// Utilidades de "escenario": tinta legible sobre cada color de fondo y anclaje de recortes.
// Se calculan en build (Astro) para no adivinar nada en el cliente.
import sharp from 'sharp';
import path from 'node:path';

const INK = '#141312';
const PAPER = '#FFFFFF';

// Luminancia relativa WCAG de un hex #RRGGBB.
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/** Tinta (negro o blanco) con mayor contraste sobre el color de escenario. */
export function inkFor(stage) {
  const dark = contrast(stage, INK);
  const light = contrast(stage, PAPER);
  const ink = dark >= light ? INK : PAPER;
  if (Math.max(dark, light) < 4.5) {
    throw new Error(`[veru] El color ${stage} no alcanza contraste 4.5:1 con ninguna tinta`);
  }
  return ink;
}

/** Variables CSS de un escenario: fondo + tinta. */
export const stageVars = (stage) => `--stage:${stage};--ink-s:${inkFor(stage)}`;

// Bordes donde el recorte termina "en seco" (la foto se acababa ahí): se pegan al borde del escenario.
const cache = new Map();
export async function cutEdges(file) {
  if (cache.has(file)) return cache.get(file);
  const abs = path.join(process.cwd(), 'src/assets/cut', file);
  const { data, info } = await sharp(abs).ensureAlpha().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const at = (x, y) => data[y * w + x] > 40;
  const row = (y) => { let n = 0; for (let x = 0; x < w; x++) n += at(x, y); return n / w; };
  const col = (x) => { let n = 0; for (let y = 0; y < h; y++) n += at(x, y); return n / h; };
  const T = 0.08;
  const e = { t: row(1) > T, b: row(h - 2) > T, l: col(1) > T, r: col(w - 2) > T };
  cache.set(file, e);
  return e;
}

/** Clases de anclaje para <img class="cut …">. */
export async function cutClass(file) {
  const e = await cutEdges(file);
  const c = ['cut'];
  if (e.t && e.b) c.push('cut--tb');
  else if (e.b) c.push('cut--b');
  else if (e.t) c.push('cut--t');
  if (e.r && !e.l) c.push('cut--r');
  else if (e.l && !e.r) c.push('cut--l');
  return c.join(' ');
}
