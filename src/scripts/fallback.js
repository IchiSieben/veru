// Imagen de respaldo si una foto no carga: bloque de color con el nombre de la prenda.
// Se expone en window.fb porque los onerror en línea (checkout, carrito) la llaman.
export function fb(el, label, cols) {
  const [a] = cols || ['#DDDBD4'];
  const bg = /^#(36202F|17121B)$/i.test(a) ? '#DDDBD4' : a;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='750'>
    <rect width='600' height='750' fill='${bg}'/>
    <text x='50%' y='51%' fill='#141312' font-family='Arial, sans-serif' font-weight='700'
      font-size='40' text-anchor='middle'>${label || 'verú'}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
