// "Arma tu look": una prenda por lugar (arriba, abajo, vestido, capa, extra) que se
// componen como stickers en el escenario. El look vive en la URL para poder compartirlo.
import { PRODUCTS, byId, money, $ } from './data.js';
import { addToCart } from './cart.js';
import { openQuick } from './quickview.js';
import { openDialog, toast } from './ui.js';

const SLOTS = ['capa', 'vestido', 'arriba', 'abajo', 'extra'];
const ZONE_SLOT = { top: 'arriba', bottom: 'abajo', dress: 'vestido', layer: 'capa', accessory: 'extra' };
const SLOT_CLASS = { arriba: 'top', abajo: 'bottom', vestido: 'dress', capa: 'layer', extra: 'acc' };
const LOOK = { arriba: null, abajo: null, vestido: null, capa: null, extra: null };
const SIZE = {}; // talla elegida por prenda

const picked = () => SLOTS.map((s) => LOOK[s]).filter(Boolean).map(byId);

function setPiece(slot, id) {
  LOOK[slot] = LOOK[slot] === id ? null : id;
  // Un vestido o conjunto reemplaza arriba y abajo, y al revés.
  if (LOOK[slot] && slot === 'vestido') LOOK.arriba = LOOK.abajo = null;
  if (LOOK[slot] && (slot === 'arriba' || slot === 'abajo')) LOOK.vestido = null;
}

/* ---------- Escenario ---------- */
function renderStage() {
  const box = $('#lookCollage');
  const want = new Map(SLOTS.filter((s) => LOOK[s]).map((s) => [String(LOOK[s]), s]));
  // Solo se agregan o quitan las piezas que cambiaron (las demás no vuelven a animarse).
  box.querySelectorAll('.cpiece').forEach((el) => {
    if (want.has(el.dataset.id)) want.delete(el.dataset.id);
    else el.remove();
  });
  want.forEach((slot, id) => {
    const p = byId(+id);
    const el = document.createElement('div');
    el.className = `cpiece cpiece--${SLOT_CLASS[slot]}`;
    el.dataset.id = id;
    const img = new Image();
    img.src = p.lookCut;
    img.alt = p.name;
    el.append(img);
    box.append(el);
  });

  // El escenario toma el color de la prenda principal.
  const main = byId(LOOK.vestido || LOOK.arriba || LOOK.abajo || LOOK.capa || LOOK.extra);
  const stage = $('#lookStage');
  if (main) {
    stage.style.setProperty('--stage', main.stage);
    stage.style.setProperty('--ink-s', main.ink);
  } else {
    stage.style.removeProperty('--stage');
    stage.style.removeProperty('--ink-s');
  }
  $('#lookEmpty').hidden = !!main;
  $('#lookShare').hidden = !main;
}

/* ---------- Lista, total y selector ---------- */
function renderList() {
  const items = picked();
  $('#lookNone').hidden = items.length > 0;
  $('#lookList').innerHTML = items
    .map((p) => {
      const one = p.sizes.length === 1;
      if (one) SIZE[p.id] = p.sizes[0];
      const size = one
        ? `<span class="lrow__one">Talla única</span>`
        : `<select data-size-for="${p.id}" aria-label="Talla de ${p.name}">
            <option value="">Talla</option>
            ${p.sizes.map((s) => `<option${SIZE[p.id] === s ? ' selected' : ''}>${s}</option>`).join('')}
          </select>`;
      return `<li class="lrow">
        <button type="button" class="lrow__name" data-quick="${p.id}">${p.name}</button>
        ${size}
        <span class="lrow__price">${money(p.price)}</span>
        <button type="button" class="iconbtn" data-unpick="${p.id}" aria-label="Quitar ${p.name} del look">
          <svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </li>`;
    })
    .join('');
  const total = items.reduce((s, p) => s + p.price, 0);
  $('#lookTotal').textContent = money(total);
  $('#lookCount').textContent = `${items.length} ${items.length === 1 ? 'prenda' : 'prendas'}`;
  $('#lookAdd').disabled = items.length === 0;

  document.querySelectorAll('.piece').forEach((b) => b.setAttribute('aria-pressed', LOOK[b.dataset.slot] === +b.dataset.id));
}

function writeURL() {
  const q = new URLSearchParams();
  SLOTS.forEach((s) => LOOK[s] && q.set(s, byId(LOOK[s]).slug));
  const qs = q.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

function render() {
  renderStage();
  renderList();
  writeURL();
}

function readURL() {
  const q = new URLSearchParams(location.search);
  SLOTS.forEach((s) => {
    const p = PRODUCTS.find((x) => x.slug === q.get(s) && ZONE_SLOT[x.zone] === s);
    if (p) setPiece(s, p.id);
  });
}

/* ---------- Sorpréndeme ---------- */
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const inSlot = (s) => PRODUCTS.filter((p) => ZONE_SLOT[p.zone] === s);
function surprise() {
  SLOTS.forEach((s) => (LOOK[s] = null));
  if (Math.random() < 0.3) LOOK.vestido = rand(inSlot('vestido')).id;
  else {
    LOOK.arriba = rand(inSlot('arriba')).id;
    LOOK.abajo = rand(inSlot('abajo')).id;
  }
  if (Math.random() < 0.65) LOOK.capa = rand(inSlot('capa')).id;
  if (Math.random() < 0.4 && inSlot('extra').length) LOOK.extra = rand(inSlot('extra')).id;
  $('#lookCollage').textContent = ''; // todo entra de nuevo
  render();
}

async function share() {
  const url = location.href;
  try {
    if (navigator.share) await navigator.share({ title: 'Mi look en verú', url });
    else {
      await navigator.clipboard.writeText(url);
      toast('Enlace del look copiado.');
    }
  } catch (e) {
    if (e.name !== 'AbortError') toast('No se pudo copiar. El enlace está en la barra de direcciones.');
  }
}

function addLook() {
  const items = picked();
  const missing = items.find((p) => !SIZE[p.id]);
  if (missing) {
    toast(`Elige la talla de ${missing.name}.`);
    const sel = document.querySelector(`[data-size-for="${missing.id}"]`);
    sel?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    sel?.focus({ preventScroll: true });
    return;
  }
  items.forEach((p) => addToCart(p.id, SIZE[p.id], { silent: true }));
  toast(`Look agregado: ${items.length} ${items.length === 1 ? 'prenda' : 'prendas'}.`, {
    label: 'Ver carrito',
    run: () => openDialog('#cartDrawer'),
  });
}

export function initLook() {
  const root = $('#look');
  if (!root) return;
  readURL();
  render();

  root.addEventListener('click', (e) => {
    const piece = e.target.closest('.piece');
    if (piece) {
      setPiece(piece.dataset.slot, +piece.dataset.id);
      return render();
    }
    const un = e.target.closest('[data-unpick]');
    if (un) {
      const slot = SLOTS.find((s) => LOOK[s] === +un.dataset.unpick);
      if (slot) LOOK[slot] = null;
      render();
      return $('#lookSurprise').focus({ preventScroll: true });
    }
    const q = e.target.closest('[data-quick]');
    if (q) openQuick(+q.dataset.quick);
  });
  root.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-size-for]');
    if (sel) SIZE[+sel.dataset.sizeFor] = sel.value;
  });
  $('#lookSurprise').addEventListener('click', surprise);
  $('#lookShare').addEventListener('click', share);
  $('#lookAdd').addEventListener('click', addLook);
}
