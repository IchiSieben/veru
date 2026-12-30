import data from '../data/products.json';

export const products = data.products;
export const categories = data.categories;

export const getBySlug = (slug) => products.find((p) => p.slug === slug);
export const getByCut = (file) => products.find((p) => p.cut === file);
export const catSlug = (name) => categories.find((c) => c.name === name).slug;

/** La misma prenda en otros colores (incluye la propia). Vacío si solo hay uno. */
export const variants = (p) => (p.group ? products.filter((x) => x.cat === p.cat && x.group === p.group) : []);

/** Prendas relacionadas: misma categoría, sin repetir la propia ni sus otros colores. */
export function related(slug, limit = 4) {
  const p = getBySlug(slug);
  const own = new Set([p, ...variants(p)]);
  const rest = products.filter((x) => !own.has(x));
  return [...rest.filter((x) => x.cat === p.cat), ...rest.filter((x) => x.cat !== p.cat)].slice(0, limit);
}
