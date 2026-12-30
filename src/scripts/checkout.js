// Checkout: resumen del pedido, validación junto a cada campo y cierre por WhatsApp.
import { $, $$, byId, money, esc, DISTRICTS } from './data.js';
import { state, save, cartCount, ORDERS_KEY, LAST_ORDER_KEY } from './store.js';
import { quote } from './ship.js';
import { totals } from './cart.js';
import { reduced } from './ui.js';
import { SITE, waLink } from '../config.js';

const OTHER = 'Otra ciudad';
const sizeText = (s) => (s === 'Única' ? 'Talla única' : `Talla ${s}`);
let finished = false; // al confirmar se vacía el carrito: evita mostrar "carrito vacío" antes de cambiar de página

/* ---------- Resumen ---------- */
function renderSummary() {
  const empty = !state.cart.length;
  $('#coEmpty').hidden = !empty;
  $('#coForm').hidden = empty;
  if (empty) return;

  const box = $('#coLines');
  const active = box.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  box.innerHTML = state.cart.map((i) => {
    const p = byId(i.id);
    const name = esc(p.full);
    // Los botones usan data-qty / data-key: cart.js ya los atiende en toda la tienda.
    return `<div class="co-line">
      <img src="${p.thumb}" alt="" width="64" height="84" style="object-position:${p.pos}">
      <div>
        <p class="co-line__name">${name}</p>
        <p class="co-line__meta">${esc(sizeText(i.size))}</p>
        <div class="qty"><button type="button" data-qty="-1" data-key="${esc(i.key)}" aria-label="${i.q === 1 ? 'Quitar' : 'Una menos de'} ${name}">−</button><span aria-label="Cantidad">${i.q}</span><button type="button" data-qty="1" data-key="${esc(i.key)}" aria-label="Una más de ${name}">+</button></div>
      </div>
      <b>${money(p.price * i.q)}</b>
    </div>`;
  }).join('');
  // Al redibujar no se pierde el lugar de quien usa teclado.
  if (active) {
    const btns = $$('[data-qty]', box);
    (btns.find((b) => b.dataset.key === active.key && b.dataset.qty === active.qty) || btns[0])?.focus({ preventScroll: true });
  }

  const { sub, ship, total } = totals();
  const n = cartCount();
  $('#coCount').textContent = `(${n} ${n === 1 ? 'prenda' : 'prendas'})`;
  $('#coSubtotal').textContent = money(sub);
  $('#coShip').textContent = ship === null ? 'Elige tu distrito' : ship === 0 ? 'Gratis' : money(ship);
  $$('[data-co-total]').forEach((el) => (el.textContent = money(total)));
  $$('[data-co-total-label]').forEach((el) => (el.textContent = ship === null ? 'Total sin envío' : 'Total'));
}

/* ---------- Entrega y pago según el distrito ---------- */
function renderDelivery() {
  $('#coCityField').hidden = state.district !== OTHER;

  const cod = $('#coPays input[value="Contra entrega"]');
  const note = $('#coPayNote');
  const away = DISTRICTS[state.district] === 'c';
  const switched = away && cod.checked;
  cod.disabled = away;
  if (switched) $('#coPays input[value="Yape"]').checked = true;
  if (!away) note.textContent = '';
  else if (switched) note.textContent = 'Contra entrega solo funciona en Lima y Callao, porque a provincias enviamos por agencia. Cambiamos tu pago a Yape: puedes elegir otro.';
  else if (!note.textContent) note.textContent = 'Contra entrega solo funciona en Lima y Callao: a provincias enviamos por agencia.';
  renderPayDetail();
}

function renderPayDetail() {
  const pay = $('#coPays input:checked')?.value;
  $$('.co-paydetail').forEach((d) => (d.hidden = d.dataset.pay !== pay));
}

function render() {
  if (finished) return;
  renderSummary();
  renderDelivery();
}

/* ---------- Validación ---------- */
const phoneDigits = (v) => v.replace(/\D/g, '').replace(/^51(?=9\d{8}$)/, '');

/** Mensaje de error de un campo, o '' si está bien. */
function problem(input) {
  const v = input.value.trim();
  if (!v) {
    if (!input.required) return '';
    return {
      name: 'Escribe tu nombre',
      phone: 'Escribe tu celular',
      district: 'Elige tu distrito o ciudad',
      city: 'Escribe tu ciudad',
      address: 'Escribe tu dirección',
    }[input.name] || 'Completa este dato';
  }
  // Celular peruano: 9 dígitos que empiezan en 9, con o sin +51.
  if (input.name === 'phone' && !/^9\d{8}$/.test(phoneDigits(v))) return 'Escribe un celular de 9 dígitos, como 987 654 321';
  if (input.name === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return 'Revisa el correo: falta algo como @gmail.com';
  return '';
}

function setError(input, text) {
  const field = input.closest('.co-field');
  const err = $('.co-err', field);
  if (!err) return;
  field.classList.toggle('is-bad', !!text);
  if (text) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  err.textContent = text;
}

const fields = (form) => $$('.co-field:not([hidden]) :is(input, select)', form);

function validate(form) {
  let first = null;
  fields(form).forEach((input) => {
    const text = problem(input);
    setError(input, text);
    if (text && !first) first = input;
  });
  if (!first) return true;
  first.focus({ preventScroll: true });
  first.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
  return false;
}

/* ---------- Pedido ---------- */
/** "Miraflores, Lima" en Lima; solo la ciudad en provincias, Callao y Cercado de Lima. */
export const placeOf = ({ district, dep }) => (!dep || district === dep || ['Callao', 'Cercado de Lima'].includes(district) ? district : `${district}, ${dep}`);

/** Texto del pedido para WhatsApp (los asteriscos son negrita). */
export function buildMessage(order) {
  const c = order.customer;
  const rule = '—'.repeat(12);
  return [
    `*Nuevo pedido ${SITE.brand}* · ${order.code}`,
    rule,
    ...order.items.map((it) => `• ${it.name} (${sizeText(it.size)}) x${it.q}: ${money(it.price * it.q)}`),
    rule,
    `Subtotal: ${money(order.subtotal)}`,
    `Envío: ${order.shipping === 0 ? 'Gratis' : money(order.shipping)}`,
    `*Total: ${money(order.total)}*`,
    rule,
    `*Cliente:* ${c.name}`,
    `*Celular:* ${c.phone}`,
    c.email && `*Correo:* ${c.email}`,
    `*Entrega:* ${c.address}, ${placeOf(c)}`,
    c.ref && `*Referencia:* ${c.ref}`,
    order.eta && `*Llega:* ${order.eta}`,
    `*Pago:* ${order.method}`,
  ].filter(Boolean).join('\n');
}

function buildOrder(form) {
  const val = (name) => form.elements[name].value.trim();
  const { sub, ship, total } = totals();
  const district = state.district;
  const city = district === OTHER ? val('city') : district;
  return {
    code: 'HUA-' + Date.now().toString().slice(-6),
    date: new Date().toISOString(),
    items: state.cart.map((i) => {
      const p = byId(i.id);
      return { id: p.id, name: p.full, size: i.size, q: i.q, price: p.price };
    }),
    subtotal: sub,
    shipping: ship,
    total,
    eta: quote(sub).label,
    district,
    method: form.elements.pay.value,
    customer: {
      name: val('name'),
      phone: phoneDigits(val('phone')),
      email: val('email'),
      district: city,
      dep: DISTRICTS[district] === 'c' ? city : 'Lima',
      address: val('address'),
      ref: val('ref'),
    },
  };
}

function submit(form) {
  if (finished || !state.cart.length || !validate(form)) return;
  const order = buildOrder(form);

  try {
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem(ORDERS_KEY)); } catch (e) { /* historial dañado: se empieza de nuevo */ }
    localStorage.setItem(ORDERS_KEY, JSON.stringify([...(Array.isArray(orders) ? orders : []), order]));
  } catch (e) { /* sin almacenamiento: en la tienda real el pedido igual va por WhatsApp */ }

  // En la tienda real se abre WhatsApp con el detalle; en la demo solo se muestra el mensaje.
  if (!SITE.demo) window.open(waLink(buildMessage(order)), '_blank');
  finished = true;
  state.cart = [];
  save('cart');
  window.location.href = '/pedido-confirmado/';
}

export function initCheckout() {
  const form = $('#coForm');
  if (!form) return;

  // El resumen se pliega solo en celular.
  const wide = window.matchMedia('(min-width: 900px)');
  const fold = () => ($('#coSummary').open = wide.matches);
  wide.addEventListener('change', fold);
  fold();

  render();
  document.addEventListener('hualca:change', render);
  // Al volver con "Atrás" el navegador puede mostrar la página tal como quedó tras confirmar.
  window.addEventListener('pageshow', (e) => { if (e.persisted) { finished = false; render(); } });
  $('#coPays').addEventListener('change', renderPayDetail);

  // Al corregir un dato, su aviso desaparece.
  form.addEventListener('input', (e) => { if (e.target.closest('.co-field.is-bad')) setError(e.target, ''); });

  // Enter pasa al siguiente campo, como anuncia el teclado del celular; no envía a medias.
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || !e.target.matches('.co-field input')) return;
    e.preventDefault();
    const list = fields(form);
    const next = list[list.indexOf(e.target) + 1];
    if (next) next.focus();
    else e.target.blur();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit(form);
  });
}
