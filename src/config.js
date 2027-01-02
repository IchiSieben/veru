// Configuración de contacto, pagos y envío de VERÚ.
// IMPORTANTE: reemplazar los números/cuentas de ejemplo por los reales antes de producción.
export const SITE = {
  brand: 'VERÚ',
  // true = tienda de muestra: no muestra números de pago ni escribe a ningún número real.
  demo: true,
  // Número de WhatsApp del negocio en formato internacional sin "+" (Perú = 51).
  // Vacío a propósito: un número de ejemplo podría pertenecer a otra persona.
  whatsapp: '',
  // Direcciones completas de los perfiles. En demo los botones explican qué abrirían.
  social: { instagram: '', tiktok: '' },
  yape: { number: '', name: 'VERÚ Moda' },
  plin: { number: '', name: 'VERÚ Moda' },
  bank: {
    name: 'BCP',
    account: '',
    cci: '',
    holder: 'VERÚ S.A.C.',
  },
  // Envío gratis desde este monto (S/); por debajo se cobra tarifa plana.
  freeShippingFrom: 199,
  flatShipping: 15,
};

// Nombres legibles para los hex de producto (filtro por color y chips activos).
export const COLOR_NAMES = {
  '#F4F1EC': 'Blanco', '#A9BFD3': 'Celeste', '#C8102E': 'Rojo', '#3B2A7A': 'Violeta',
  '#B5654A': 'Terracota', '#B98B57': 'Camel', '#F2C20C': 'Amarillo', '#C99BA3': 'Rosa',
  '#1D2E40': 'Azul noche', '#E8DFCF': 'Crudo', '#26242B': 'Negro', '#0E7C6B': 'Verde',
};

// Sin número configurado (modo demo) el enlace abre WhatsApp y deja elegir el contacto.
export const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
