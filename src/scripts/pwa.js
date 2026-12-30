// La tienda se puede instalar como app (PWA): sin tienda de aplicaciones, desde el navegador.
import { $, $$ } from './data.js';
import { toast } from './ui.js';

let deferred = null;

export function initPWA() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  const btn = $('#installBtn');
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    if (btn) btn.hidden = false;
  });
  const install = async () => {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice;
      deferred = null;
      if (btn) btn.hidden = true;
    } else if (standalone) {
      toast('Ya la estás usando como app');
    } else if (/iphone|ipad/i.test(navigator.userAgent)) {
      toast('En iPhone: toca Compartir y luego “Agregar a inicio”');
    } else {
      toast('Abre el menú del navegador y elige “Instalar app” o “Agregar a pantalla de inicio”');
    }
  };
  btn?.addEventListener('click', install);
  $$('[data-install]').forEach((b) => b.addEventListener('click', install));
}
