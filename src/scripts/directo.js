/* Pedir por WhatsApp y redes, sin carrito. Común a todas las tiendas: aquí solo va lo que hace, no cómo se ve.
   Con demo:true enseña el mensaje y no escribe a nadie. Para usarlo de verdad: demo:false, whatsapp '51' + número y las direcciones en redes. */
(function (raiz) {
  'use strict';
  var C = {}, caja, D = {
    whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'
  }, N = { whatsapp: 'WhatsApp', instagram: 'Instagram', tiktok: 'TikTok' };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Logos oficiales: la forma no se toca. En un color van solo en negro o en blanco (--d-logo en el CSS, negro si falta).
     tono 'color': el verde de WhatsApp, el degradado de Instagram y el TikTok de tres tintas; solo sobre fondo blanco o negro. */
  var TK = ['M189.72 104.421c18.678 13.345 41.56 21.197 66.273 21.197v-47.53a67 67 0 0 1-13.918-1.456v37.413c-24.711 0-47.59-7.851-66.272-21.195v96.996c0 48.523-39.356 87.855-87.9 87.855c-18.113 0-34.949-5.473-48.934-14.86c15.962 16.313 38.222 26.432 62.848 26.432c48.548 0 87.905-39.332 87.905-87.857v-96.995zm17.17-47.952c-9.546-10.423-15.814-23.893-17.17-38.785v-6.113h-13.189c3.32 18.927 14.644 35.097 30.358 44.898M69.673 225.607a40 40 0 0 1-8.203-24.33c0-22.192 18.001-40.186 40.21-40.186a40.3 40.3 0 0 1 12.197 1.883v-48.593c-4.61-.631-9.262-.9-13.912-.801v37.822a40.3 40.3 0 0 0-12.203-1.882c-22.208 0-40.208 17.992-40.208 40.187c0 15.694 8.997 29.281 22.119 35.9','M175.803 92.849c18.683 13.344 41.56 21.195 66.272 21.195V76.631c-13.794-2.937-26.005-10.141-35.186-20.162c-15.715-9.802-27.038-25.972-30.358-44.898h-34.643v189.843c-.079 22.132-18.049 40.052-40.21 40.052c-13.058 0-24.66-6.221-32.007-15.86c-13.12-6.618-22.118-20.206-22.118-35.898c0-22.193 18-40.187 40.208-40.187c4.255 0 8.356.662 12.203 1.882v-37.822c-47.692.985-86.047 39.933-86.047 87.834c0 23.912 9.551 45.589 25.053 61.428c13.985 9.385 30.82 14.86 48.934 14.86c48.545 0 87.9-39.335 87.9-87.857z','M242.075 76.63V66.516a66.3 66.3 0 0 1-35.186-10.047a66.47 66.47 0 0 0 35.186 20.163M176.53 11.57a68 68 0 0 1-.728-5.457V0h-47.834v189.845c-.076 22.13-18.046 40.05-40.208 40.05a40.06 40.06 0 0 1-18.09-4.287c7.347 9.637 18.949 15.857 32.007 15.857c22.16 0 40.132-17.918 40.21-40.05V11.571zM99.966 113.58v-10.769a89 89 0 0 0-12.061-.818C39.355 101.993 0 141.327 0 189.845c0 30.419 15.467 57.227 38.971 72.996c-15.502-15.838-25.053-37.516-25.053-61.427c0-47.9 38.354-86.848 86.048-87.833'], nIco = 0;
  function icono(r, tono) {
    var d = '<path class="d-t" d="' + D[r] + '"/>', c = tono === 'color', k = 'd-ig' + (c ? ++nIco : '');
    if (c && r === 'whatsapp') d = '<path fill="#25D366" d="' + D[r] + '"/>';
    if (c && r === 'tiktok') d = '<g transform="translate(1.4 0) scale(.0828)"><path fill="#FE2C55" d="' + TK[0] + '"/><path class="d-t" d="' + TK[1] + '"/><path fill="#25F4EE" d="' + TK[2] + '"/></g>';
    if (c && r === 'instagram') d = '<defs><radialGradient id="' + k + 'a" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(.09375) matrix(0 -253.715 235.975 0 68 275.717)"><stop offset=".1" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></radialGradient><radialGradient id="' + k + 'b" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(.09375) rotate(78.68 -32.69 -16.937) scale(113.412 467.488)"><stop offset=".128" stop-color="#3771c8"/><stop offset="1" stop-color="#60f" stop-opacity="0"/></radialGradient></defs><path fill="url(#' + k + 'a)" d="' + D[r] + '"/><path fill="url(#' + k + 'b)" d="' + D[r] + '"/>';
    return '<svg class="d-ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' + d + '</svg>';
  }
  function hay(r) { return C.demo || !!(r === 'whatsapp' ? C.whatsapp : (C.redes || {})[r]); }

  /* Botón de pedido. o: { clase, icono (sí por defecto), tono ('color' u omitido), ref (qué producto), nota (texto chico debajo del principal),
     numero (solo mercados: el de cada vendedor; si falta, se usa el de la tienda) } */
  function wa(texto, tipo, o) {
    o = o || {}; if (!hay('whatsapp')) return '';
    return '<button type="button" class="d-wa ' + (o.clase || '') + '" data-wa="' + esc(tipo || 'general') + '"' + (o.ref ? ' data-ref="' + esc(o.ref) + '"' : '') + (o.numero ? ' data-num="' + esc(o.numero) + '"' : '') + '>' + (o.icono === false ? '' : icono('whatsapp', o.tono)) + '<span>' + esc(texto) + (o.nota ? '<small>' + esc(o.nota) + '</small>' : '') + '</span></button>';
  }
  /* Enlaces a redes. modo: 'ambos' (logo y nombre) o 'iconos'. tono: 'color' u omitido */
  function redes(modo, lista, tono) {
    return (lista || ['instagram', 'tiktok', 'whatsapp']).filter(hay).map(function (r) {
      var dentro = icono(r, tono) + (modo === 'iconos' ? '' : '<span>' + N[r] + '</span>'), rot = modo === 'iconos' ? ' aria-label="' + N[r] + '"' : '';
      if (r === 'whatsapp') return '<button type="button" class="d-red" data-wa="general"' + rot + '>' + dentro + '</button>';
      return C.demo ? '<button type="button" class="d-red" data-red="' + r + '"' + rot + '>' + dentro + '</button>' : '<a class="d-red" href="' + esc(C.redes[r]) + '" target="_blank" rel="noopener" data-red="' + r + '"' + rot + '>' + dentro + '</a>';
    }).join('');
  }
  /* Aviso para enlazar después un CRM o una medición: document.addEventListener('directo', ...) */
  function avisa(canal, tipo, ref) { document.dispatchEvent(new CustomEvent('directo', { detail: { canal: canal, tipo: tipo, ref: ref || null } })); }

  function muestra(html) {
    if (!caja) {
      caja = document.createElement('dialog'); caja.className = 'directo'; caja.setAttribute('aria-labelledby', 'directoT'); document.body.appendChild(caja);
      caja.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target === caja || e.target.closest('[data-d-cierra]')) return caja.close();
        var b = e.target.closest('[data-d-copia]'); if (b) copia(b);
      });
    }
    caja.innerHTML = html; if (!caja.open) caja.showModal(); caja.scrollTop = 0;
  }
  function copia(b) {
    var t = caja.querySelector('textarea'), ok = function () { b.textContent = 'Copiado'; };
    var viejo = function () { t.select(); if (document.execCommand('copy')) ok(); else b.textContent = 'Selecciónalo y cópialo'; };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(t.value).then(ok, viejo); else viejo();
  }
  function escribe(msg, tipo, ref, num) {
    avisa('whatsapp', tipo, ref);
    if (!C.demo) { window.open('https://wa.me/' + (num || C.whatsapp) + '?text=' + encodeURIComponent(msg), '_blank', 'noopener'); return; }
    muestra('<h2 id="directoT">' + esc((C.titulo && C.titulo(tipo, ref)) || 'Así le llega tu mensaje a ' + C.nombre) + '</h2><textarea aria-label="Mensaje" spellcheck="false">' + esc(msg) + '</textarea><p class="d-nota">' + esc(C.nota || 'Tienda de muestra: no tiene número y no se envía nada. En una tienda real, este botón abre WhatsApp con el mensaje escrito y te responde una persona.') + '</p><div class="d-acc"><button type="button" class="d-copia" data-d-copia>Copiar mensaje</button><button type="button" class="d-cierra" data-d-cierra>Cerrar</button></div>');
    var t = caja.querySelector('textarea'); t.style.height = t.scrollHeight + 2 + 'px';
  }
  function red(r) {
    muestra('<h2 id="directoT">Aquí va el ' + N[r] + ' del negocio</h2><p class="d-nota">' + esc(C.nombre) + ' es una marca inventada y no tiene cuenta. En una tienda real, este enlace abre su perfil de ' + N[r] + '.</p><div class="d-acc"><button type="button" class="d-cierra" data-d-cierra>Cerrar</button></div>');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-wa],[data-red]'); if (!b) return;
    if (b.dataset.red) { avisa(b.dataset.red, 'perfil'); if (C.demo) { e.preventDefault(); red(b.dataset.red); } return; }
    e.preventDefault(); var m = C.mensaje ? C.mensaje(b.dataset.wa, b.dataset.ref, b) : ''; if (m) escribe(m, b.dataset.wa, b.dataset.ref, b.dataset.num);
  });
  raiz.Directo = {
    /* c: { nombre, demo, whatsapp, redes: { instagram, tiktok }, mensaje: function (tipo, ref, boton) { return 'texto' } } */
    iniciar: function (c) {
      C = c;
      /* En el HTML fijo: <div data-redes="ambos" data-tono="color"></div>, <span data-logo="whatsapp"></span> y <span data-directo="general" data-texto="Escríbenos"></span> */
      document.querySelectorAll('[data-redes]').forEach(function (n) { n.innerHTML = redes(n.dataset.redes, null, n.dataset.tono); });
      document.querySelectorAll('[data-logo]').forEach(function (n) { n.innerHTML = icono(n.dataset.logo, n.dataset.tono); });
      document.querySelectorAll('[data-directo]').forEach(function (n) { n.innerHTML = wa(n.dataset.texto, n.dataset.directo, { clase: n.dataset.clase, icono: n.dataset.icono !== 'no', nota: n.dataset.nota, tono: n.dataset.tono }); });
    },
    wa: wa, redes: redes, icono: icono, escribe: escribe
  };
})(window);
