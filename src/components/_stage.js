// Utilidades de "escenario": tinta legible sobre cada color de fondo.
// Se calculan en build (Astro) para no adivinar nada en el cliente.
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
