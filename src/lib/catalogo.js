// Lectura del catálogo en build: búsquedas, variantes de color, relacionados e imágenes.
import { categories, products, looks } from '../data/catalogo.js';
import { SIZE_TYPES } from '../config.js';

export { categories, products, looks };

const modules = import.meta.glob('../assets/img/*.{jpg,jpeg,png,webp}', { eager: true });
const map = {};
for (const path in modules) map[path.split('/').pop()] = modules[path].default;

/** ImageMetadata de un archivo de src/assets/img, para <Image> / getImage de Astro. */
export function img(file) {
  if (!map[file]) throw new Error(`[hualca] Falta la foto src/assets/img/${file}`);
  return map[file];
}

export const money = (n) => 'S/' + n;
export const pct = (p) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
export const byId = (id) => products.find((p) => p.id === id);
export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const catOf = (p) => categories.find((c) => c.slug === p.cat);
export const urlOf = (p) => `/producto/${p.slug}/`;
export const sizesOf = (p) => SIZE_TYPES[p.sizeType].sizes;
export const fullName = (p) => (p.group ? `${p.name} ${p.color.name.toLowerCase()}` : p.name);

/** La misma prenda en otros colores (incluye la propia). */
export const variants = (p) => (p.group ? products.filter((x) => x.group === p.group) : [p]);

/** Looks donde aparece la prenda. */
export const looksOf = (p) => looks.filter((l) => l.items.some((i) => i.id === p.id));

/** Relacionadas: misma categoría primero, sin la propia ni sus colores. */
export function related(p, limit = 4) {
  const own = new Set(variants(p));
  const rest = products.filter((x) => !own.has(x));
  return [...rest.filter((x) => x.cat === p.cat), ...rest.filter((x) => x.cat !== p.cat)].slice(0, limit);
}
