// Buscador instantáneo: filtra el catálogo en memoria mientras escribes.
import { PRODUCTS, money, $ } from './data.js';
import { openDialog, closeDialog } from './ui.js';

// Sin tildes ni mayúsculas: "jacaranda" encuentra "Jacarandá".
export const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const INDEX = PRODUCTS.map((p) => ({
  p,
  name: norm(p.name),
  hay: norm([p.name, p.cat, p.colorName, ...(p.tags || []), p.desc].join(' ')),
}));

// "vestidos" y "vestido" deben dar lo mismo.
const stem = (t) => (t.length > 4 ? t.replace(/(es|s)$/, '') : t);

/** Prendas que contienen todas las palabras buscadas; primero las que coinciden en el nombre. */
export function matchProducts(q) {
  const terms = norm(q).split(/\s+/).filter(Boolean).map(stem);
  if (!terms.length) return [];
  return INDEX.filter((r) => terms.every((t) => r.hay.includes(t)))
    .sort((a, b) => terms.some((t) => b.name.includes(t)) - terms.some((t) => a.name.includes(t)))
    .map((r) => r.p);
}

// Subraya la coincidencia dentro del nombre.
function mark(name, q) {
  const terms = norm(q).split(/\s+/).filter(Boolean).map(stem);
  const plain = norm(name);
  for (const t of terms) {
    const at = plain.indexOf(t);
    if (at >= 0) return esc(name.slice(0, at)) + '<mark>' + esc(name.slice(at, at + t.length)) + '</mark>' + esc(name.slice(at + t.length));
  }
  return esc(name);
}

export function initSearch() {
  const dialog = $('#searchDialog');
  const input = $('#searchInput');
  if (!dialog || !input) return;
  const list = $('#searchResults');
  const count = $('#searchCount');
  const hints = $('#searchHints');

  function render() {
    const q = input.value.trim();
    if (!q) {
      list.innerHTML = '';
      count.textContent = '';
      hints.hidden = false;
      return;
    }
    const found = matchProducts(q);
    hints.hidden = found.length > 0;
    count.textContent = found.length
      ? `${found.length} ${found.length === 1 ? 'prenda' : 'prendas'} para “${q}”`
      : `Nada con “${q}”. Prueba con otra palabra.`;
    list.innerHTML = found
      .slice(0, 8)
      .map(
        (p, k) => `<li><a class="sres" href="${p.url}" style="--stage:${p.stage};animation-delay:${k * 25}ms">
          <span class="sres__img"><img class="${p.cutCls}" src="${p.cut}" alt=""></span>
          <span class="sres__name">${mark(p.name, q)}<span class="sres__meta">${p.cat} · ${p.colorName}</span></span>
          <span class="sres__price">${money(p.price)}</span></a></li>`
      )
      .join('');
    if (found.length)
      list.insertAdjacentHTML(
        'beforeend',
        `<li class="searchbox__all"><a class="arrow-link" href="/?q=${encodeURIComponent(q)}#prendas">Ver ${found.length === 1 ? 'la prenda' : 'las ' + found.length} en el catálogo <span aria-hidden="true">→</span></a></li>`
      );
  }

  input.addEventListener('input', render);

  // Enter: lleva los resultados al catálogo (el enlace "/?q=" lo resuelve catalog.js en la home).
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    const all = list.querySelector('.searchbox__all a');
    if (all) all.click();
  });

  // Flechas arriba/abajo recorren los resultados.
  dialog.addEventListener('keydown', (e) => {
    // El campo de búsqueda usa el primer Escape para vaciarse: aquí cierra directo.
    if (e.key === 'Escape') {
      e.preventDefault();
      dialog.close();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...list.querySelectorAll('a')];
    if (!links.length) return;
    e.preventDefault();
    const at = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') (links[at + 1] || links[0]).focus();
    else if (at <= 0) input.focus();
    else links[at - 1].focus();
  });

  hints.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hint]');
    if (!b) return;
    input.value = b.dataset.hint;
    render();
    input.focus();
  });

  // Tecla "/" abre el buscador desde cualquier parte.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    openDialog(dialog);
  });

  // Al abrir: foco en el campo y texto seleccionado.
  new MutationObserver(() => {
    if (dialog.open) {
      input.focus();
      input.select();
      render();
    }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

  // Al elegir un resultado se cierra (sirve cuando el destino es la misma página).
  list.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeDialog(dialog);
  });
}
