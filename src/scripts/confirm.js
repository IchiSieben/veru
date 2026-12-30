// Confirmación: lee el último pedido guardado en el navegador y muestra mensaje, resumen y pago.
import { $, $$, byId, money, esc } from './data.js';
import { LAST_ORDER_KEY } from './store.js';
import { SITE, waLink } from '../config.js';
import { buildMessage, placeOf } from './checkout.js';

function payText(order) {
  const total = `<b>${money(order.total)}</b>`;
  if (SITE.demo) return `En una tienda real, aquí verías cómo pagar ${total} con ${esc(order.method)}. Esta es una demostración: no pagues nada.`;
  switch (order.method) {
    case 'Yape': return `Yapea ${total} al <b>${SITE.yape.number}</b> (${SITE.yape.name}) y envíanos la captura por WhatsApp.`;
    case 'Plin': return `Plinea ${total} al <b>${SITE.plin.number}</b> (${SITE.plin.name}) y envíanos la captura por WhatsApp.`;
    case 'Transferencia': return `Transfiere ${total} a ${SITE.bank.name} · Cuenta <b>${SITE.bank.account}</b> · CCI <b>${SITE.bank.cci}</b> (${SITE.bank.holder}) y envíanos la constancia por WhatsApp.`;
    case 'Contra entrega': return `Pagas ${total} en efectivo o con Yape cuando recibes tu pedido.`;
    default: return '';
  }
}

export function initConfirm() {
  if (!$('#okRoot')) return;

  let order = null;
  try { order = JSON.parse(localStorage.getItem(LAST_ORDER_KEY)); } catch (e) { /* sin pedido legible */ }

  if (!order?.items?.length || !order.customer) {
    $('#okTitle').textContent = 'No hay un pedido reciente';
    $('#okIntro').textContent = 'No encontramos ningún pedido guardado en este navegador.';
    $$('[data-ok-order]').forEach((el) => (el.hidden = true));
    return;
  }

  $('#okIntro').textContent = SITE.demo
    ? 'Así terminaría una compra: la tienda recibe este mensaje y coordina contigo el pago y el envío.'
    : 'Te abrimos WhatsApp con el detalle. Envíanos el mensaje para coordinar el pago y el envío.';
  $('#okCode').textContent = order.code;
  $('#okEta').textContent = order.eta;
  $('#okBubble').textContent = buildMessage(order).replace(/\*/g, '');

  const row = (label, value, cls = '') => `<div class="ok-row ${cls}"><span>${label}</span><b>${value}</b></div>`;
  $('#okBox').innerHTML = order.items.map((it) => {
    const p = byId(it.id);
    return `<div class="co-line">
      ${p ? `<img src="${p.thumb}" alt="" width="64" height="84" style="object-position:${p.pos}">` : '<span></span>'}
      <div><p class="co-line__name">${esc(it.name)}</p><p class="co-line__meta">${it.size === 'Única' ? 'Talla única' : 'Talla ' + esc(it.size)} · ${esc(it.q)} ${it.q === 1 ? 'unidad' : 'unidades'}</p></div>
      <b>${money(it.price * it.q)}</b>
    </div>`;
  }).join('')
    + row('Subtotal', money(order.subtotal))
    + row('Envío', order.shipping === 0 ? 'Gratis' : money(order.shipping))
    + row('Total', money(order.total), 'ok-row--total')
    + row('Pago', esc(order.method))
    + row('Entrega', esc(`${order.customer.address}, ${placeOf(order.customer)}`));
  $('#okPay').innerHTML = payText(order);

  const wa = $('#okWa');
  if (wa) wa.href = waLink(buildMessage(order));
}
