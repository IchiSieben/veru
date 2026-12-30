// "Mi talla": se guarda una vez y desde ahí cada prenda se agrega con un toque.
// Incluye una calculadora orientativa con estatura, peso y gusto de calce.
import { $, $$, SIZE_TYPES } from './data.js';
import { state, save } from './store.js';
import { closeDialog, toast } from './ui.js';

let draft = {};

/** Talla sugerida. Es una orientación simple, no un sistema de medidas. */
export function suggest(h, w, fit) {
  const idx = (limits) => limits.filter((l) => w > l).length;
  let top = idx([62, 74, 86]);
  if (h >= 186) top++;
  if (h <= 163) top--;
  top = Math.max(0, Math.min(3, top + fit));
  const pant = Math.max(0, Math.min(4, idx([61, 69, 78, 88]) + (fit > 0 ? 1 : 0)));
  return { top: SIZE_TYPES.top.sizes[top], pant: SIZE_TYPES.pant.sizes[pant] };
}

function paint() {
  $$('[data-mysize]').forEach((g) => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', draft[g.dataset.mysize] === b.dataset.size)));
}

export function renderSizes() {
  const s = state.size;
  const parts = [s.top, s.pant, s.shoe].filter(Boolean);
  $$('[data-mysize-label]').forEach((el) => (el.textContent = parts.length ? parts.join(' · ') : 'Mi talla'));
  $$('.sizechip').forEach((el) => el.classList.toggle('is-set', parts.length > 0));
}

export function initSizes() {
  const dlg = $('#sizeDialog');
  if (!dlg) return;
  // Al abrir, el borrador parte de lo guardado.
  new MutationObserver(() => { if (dlg.open) { draft = { ...state.size }; paint(); } }).observe(dlg, { attributes: true, attributeFilter: ['open'] });

  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mysize] button');
    if (!b) return;
    const k = b.closest('[data-mysize]').dataset.mysize;
    draft[k] = draft[k] === b.dataset.size ? undefined : b.dataset.size;
    paint();
  });

  $('#calcForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const r = suggest(+f.get('h'), +f.get('w'), +f.get('fit'));
    draft = { ...draft, ...r };
    paint();
    $('#calcOut').innerHTML = `Te sugerimos <b>${r.top}</b> arriba y <b>${r.pant}</b> en pantalón. Ya las marcamos: puedes cambiarlas antes de guardar.`;
  });

  $('#sizeSave').addEventListener('click', () => {
    state.size = Object.fromEntries(Object.entries(draft).filter(([, v]) => v));
    save('size');
    closeDialog(dlg);
    const n = Object.keys(state.size).length;
    toast(n ? 'Talla guardada: ahora agregas con un toque' : 'No marcaste ninguna talla');
  });
  $('#sizeClear').addEventListener('click', () => {
    draft = {};
    state.size = {};
    save('size');
    paint();
    $('#calcOut').textContent = '';
  });
}
