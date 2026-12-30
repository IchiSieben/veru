// Configuración de la tienda HUALCA: contacto, pagos, envíos y tallas.
// IMPORTANTE: antes de vender de verdad, llenar los datos de contacto y pago y poner demo: false.
export const SITE = {
  brand: 'HUALCA',
  // true = tienda de muestra: no muestra números de pago ni escribe a ningún número real.
  demo: true,
  // WhatsApp del negocio en formato internacional sin "+" (Perú = 51).
  // Vacío a propósito: un número de ejemplo podría pertenecer a otra persona.
  whatsapp: '',
  yape: { number: '', name: 'HUALCA' },
  plin: { number: '', name: 'HUALCA' },
  bank: { name: 'BCP', account: '', cci: '', holder: 'HUALCA S.A.C.' },
  // Envío gratis desde este monto (S/).
  freeShippingFrom: 249,
  // Días para cambios.
  exchangeDays: 30,
};

// Zonas de envío: precio y días hábiles de entrega (lunes a sábado).
export const ZONES = {
  a: { name: 'Lima centro y moderna', price: 8, days: 1 },
  b: { name: 'Resto de Lima y Callao', price: 12, days: 2 },
  c: { name: 'Provincias (agencia)', price: 18, days: 4 },
};

// Distrito -> zona. Se usa en la ficha, el carrito y el checkout.
export const DISTRICTS = {
  Barranco: 'a', 'Jesús María': 'a', 'La Molina': 'a', Lince: 'a', 'Magdalena del Mar': 'a', Miraflores: 'a',
  'Pueblo Libre': 'a', 'San Borja': 'a', 'San Isidro': 'a', 'San Miguel': 'a', 'Santiago de Surco': 'a', Surquillo: 'a',
  Ate: 'b', Breña: 'b', Callao: 'b', Chorrillos: 'b', Comas: 'b', 'El Agustino': 'b', Independencia: 'b',
  'La Victoria': 'b', 'Cercado de Lima': 'b', 'Los Olivos': 'b', Rímac: 'b', 'San Juan de Lurigancho': 'b',
  'San Juan de Miraflores': 'b', 'San Luis': 'b', 'San Martín de Porres': 'b', 'Santa Anita': 'b',
  'Villa El Salvador': 'b', 'Villa María del Triunfo': 'b',
  Arequipa: 'c', Cusco: 'c', Trujillo: 'c', Piura: 'c', Chiclayo: 'c', Huancayo: 'c', Ica: 'c', 'Otra ciudad': 'c',
};

// Tipos de talla. Cada prenda dice cuál usa ("sizeType").
export const SIZE_TYPES = {
  top: { label: 'Polos, camisas y casacas', sizes: ['S', 'M', 'L', 'XL'] },
  pant: { label: 'Pantalones y shorts', sizes: ['28', '30', '32', '34', '36'] },
  shoe: { label: 'Calzado', sizes: ['39', '40', '41', '42', '43', '44'] },
  one: { label: 'Talla única', sizes: ['Única'] },
};

// Sin número configurado (modo demo) el enlace abre WhatsApp y deja elegir el contacto.
export const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// Familia de color de cada nombre de color (para el filtro de la tienda).
export const COLOR_FAMILY = {
  Blanco: 'Claros', Crudo: 'Claros', Olivo: 'Verde', Cacao: 'Marrón', Ladrillo: 'Marrón', 'Cuero marrón': 'Marrón',
  Negro: 'Negro', 'Azul noche': 'Azul', 'Azul medio': 'Azul', Arena: 'Arena', Camel: 'Arena', Beige: 'Arena', Gris: 'Gris',
};
