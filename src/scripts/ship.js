// Envíos: costo y día de entrega según el distrito elegido. El distrito se recuerda en toda la tienda.
import { $$, ZONES, DISTRICTS, FREE_FROM, money } from './data.js';
import { state, save, subtotal } from './store.js';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

// Feriados fijos sin reparto (mes-día).
const HOLIDAYS = ['1-1', '5-1', '7-28', '7-29', '12-25'];

/** Fecha de entrega: días hábiles (lunes a sábado) desde hoy; después de las 4 p. m. cuenta desde mañana. */
function arrival(days) {
  const d = new Date();
  if (d.getHours() >= 16) d.setDate(d.getDate() + 1);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && !HOLIDAYS.includes(`${d.getMonth() + 1}-${d.getDate()}`)) left--;
  }
  return d;
}

/** { zone, price, date, label } para el distrito guardado y un monto de compra. */
export function quote(amount = subtotal()) {
  const zone = ZONES[DISTRICTS[state.district]];
  if (!zone) return null;
  const date = arrival(zone.days);
  const free = amount >= FREE_FROM;
  return { zone, free, price: free ? 0 : zone.price, date, label: `${DAYS[date.getDay()]} ${date.getDate()} de ${MONTHS[date.getMonth()]}` };
}

export function renderShip() {
  $$('select[data-district]').forEach((s) => { if (s.value !== state.district) s.value = state.district; });
  $$('[data-ship-out]').forEach((out) => {
    const amount = out.dataset.shipPrice ? Math.max(+out.dataset.shipPrice, subtotal()) : subtotal();
    const q = quote(amount);
    if (!q) {
      out.textContent = out.dataset.shipLong !== undefined ? 'Elige tu distrito y te decimos qué día llega.' : '';
      return;
    }
    const cost = q.free ? 'envío gratis' : `envío ${money(q.price)}`;
    out.innerHTML = `Llega el <b>${q.label}</b> · ${cost}` +
      (out.dataset.shipLong !== undefined && !q.free ? `<small>Gratis si tu compra pasa de ${money(FREE_FROM)}.</small>` : '');
  });
}

export function initShip() {
  document.addEventListener('change', (e) => {
    const s = e.target.closest('select[data-district]');
    if (!s) return;
    state.district = s.value;
    save('district');
  });
  renderShip();
}
