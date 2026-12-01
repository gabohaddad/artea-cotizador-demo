const notice = document.createElement('div');
notice.textContent = 'Demo pública · Precios ficticios · Tus pruebas se guardan solo en este navegador.';
notice.setAttribute('role', 'note');
notice.style.cssText = 'padding:10px 16px;text-align:center;background:#e5ecf5;color:#17202b;font:600 14px system-ui';
document.body.prepend(notice);

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const sharesExternally = /whatsapp|correo del cliente|enviar.*correo/i.test(button.textContent)
    || ['whatsapp', 'email', 'gmail'].includes(button.dataset.receiptAction);
  if (!sharesExternally) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  alert('Esta demo permite descargar el PDF. El envío externo está desactivado.');
}, true);
