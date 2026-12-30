// Buscador: resultados mientras se escribe, sin acentos ni plurales, con agregar directo.
import { PRODUCTS, $, $$, priceHTML, esc } from './data.js';

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function find(q) {
  const words = norm(q).split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/e?s$/, '') : w));
  if (!words.length) return [];
  return PRODUCTS.filter((p) => {
    const hay = norm([p.full, p.catName, p.color.name, p.fam, ...p.tags].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

export function initSearch() {
  const dlg = $('#searchDialog');
  if (!dlg) return;
  const input = $('#searchInput');
  const list = $('#searchResults');
  const count = $('#searchCount');

  const run = () => {
    const q = input.value.trim();
    const res = find(q);
    $('#searchHints').hidden = q.length > 0 && res.length > 0;
    count.textContent = !q ? '' : res.length ? `${res.length} ${res.length === 1 ? 'prenda' : 'prendas'}` : `Nada con “${q}”. Prueba con una de las sugerencias.`;
    list.innerHTML = res.slice(0, 8).map((p) => `<li><a class="sres" href="${p.url}">
        <img src="${p.thumb}" alt="" style="object-position:${p.pos}">
        <span><b>${esc(p.full)}</b><small>${esc(p.catName)}</small></span>
        <span class="sres__price">${priceHTML(p)}</span></a></li>`).join('') +
      (res.length > 8 ? `<li><a class="sres sres--all" href="/tienda/?q=${encodeURIComponent(q)}">Ver las ${res.length} prendas</a></li>` : '');
  };
  input.addEventListener('input', run);
  dlg.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hint]');
    if (h) { input.value = h.dataset.hint; run(); input.focus(); }
  });
  new MutationObserver(() => { if (dlg.open) { input.select(); run(); } }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  // "/" abre el buscador desde cualquier parte.
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$('dialog[open]')) {
      e.preventDefault();
      $('[data-open="#searchDialog"]')?.click();
    }
  });
}
