// Pedir por WhatsApp a una persona, sin carrito, y enlaces a redes.
// La lógica común está en directo.js; aquí solo va lo que dice verú.
import './directo.js';
import { SITE } from '../config.js';

export function initContacto() {
  window.Directo.iniciar({
    nombre: 'verú',
    demo: SITE.demo,
    whatsapp: SITE.whatsapp,
    redes: SITE.social,
    mensaje(tipo, ref) {
      if (tipo !== 'prenda') return 'Hola, verú. Busco algo para ___ y soy talla ___. ¿Qué me recomiendan?';
      const talla = document.querySelector('#pdpForm input[name=size]:checked')?.value;
      const unica = document.querySelectorAll('#pdpForm input[name=size]').length === 1;
      return `Hola, verú. Quiero ${ref}${talla && !unica ? `, talla ${talla}` : ''}.\n${talla ? '¿Lo tienen? ¿Cuándo llega a ___?' : 'No sé mi talla: mido ___ y suelo usar ___. ¿Cuál me queda?'}`;
    },
  });
}
