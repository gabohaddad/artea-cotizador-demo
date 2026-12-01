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

const guideDialog = document.createElement('dialog');
guideDialog.className = 'artea-guide';
guideDialog.setAttribute('aria-labelledby', 'artea-guide-title');
guideDialog.innerHTML = `
  <header>
    <h1 id="artea-guide-title">Cotizador ARTEA · Guía de uso</h1>
    <button type="button" autofocus>Cerrar</button>
  </header>
  <article>
<p>El Cotizador ARTEA ayuda a preparar propuestas para proyectos de acabados decorativos. Puedes cotizar productos por presentación, calcular un trabajo llave en mano por superficie o fijar un precio global para un diseño. Después puedes descargar la propuesta en PDF, consultar su historial y probar el seguimiento de cobros.</p>
<p>La demo abre sin cuenta. El catálogo conserva <strong>542 presentaciones de Spiver y Novacolor</strong> con sus nombres y rendimientos disponibles. Los precios y costos son ficticios. Usa nombres de prueba. Los borradores, las propuestas y los abonos quedan en el navegador donde los registraste. La descarga de PDF está disponible y el envío directo por correo y WhatsApp está desactivado.</p>
<h2>Qué encontrarás en el cotizador</h2>
<div class="artea-guide-table"><table><thead><tr><th scope="col">Módulo</th><th scope="col">Para qué sirve</th></tr></thead><tbody><tr><td><strong>Nueva cotización</strong></td><td>Registra el cliente y el proyecto, elige cómo se calcula cada partida y prepara la propuesta.</td></tr><tr><td><strong>Condiciones comerciales</strong></td><td>Revisa los términos de la propuesta y completa las condiciones aplicables al trabajo antes de generar el PDF.</td></tr><tr><td><strong>Catálogo</strong></td><td>Consulta las presentaciones de Spiver y Novacolor, su unidad, rendimiento disponible e importes de ejemplo.</td></tr><tr><td><strong>Asesor técnico</strong></td><td>Abre la sección reservada para la orientación técnica. El recorrido de esta guía utiliza los rendimientos del catálogo y las herramientas del cotizador.</td></tr><tr><td><strong>Historial</strong></td><td>Consulta las propuestas guardadas, vuelve a revisar sus datos y crea una revisión cuando cambie el alcance o el precio.</td></tr><tr><td><strong>Pagos y recibos</strong></td><td>Registra abonos de prueba sobre propuestas finalizadas, consulta el saldo y genera recibos.</td></tr><tr><td><strong>Reporte de ventas</strong></td><td>Consulta las ventas concretadas por fecha de cierre y descarga los resultados en CSV.</td></tr></tbody></table></div>
<h2>Tu primera cotización en cinco minutos</h2>
<ol><li>Abre <strong>Nueva cotización</strong> y, en <strong>Cliente y proyecto</strong>, escribe <strong>Cliente de prueba</strong> y <strong>Remodelación de sala</strong>.</li><li>En <strong>Alcance de la partida</strong>, elige <strong>Venta de productos</strong>. Selecciona un producto, revisa su presentación e indica cuántos envases quieres cotizar.</li><li>Pulsa <strong>Añadir productos</strong>. Comprueba que la partida aparezca en la lista y que el resumen muestre el subtotal, el ITBMS y el total. Si aplicas un descuento, revisa el nuevo total.</li><li>Entra en <strong>Condiciones comerciales</strong> y revisa los términos. Vuelve a la cotización y abre la salida de PDF desde el resumen. Pulsa <strong>Descargar PDF</strong> para guardar una copia de prueba.</li><li>Si quieres probar los cobros, completa el cierre de la propuesta en pantalla y verifica que aparezca en <strong>Historial</strong>. Después, ábrela en <strong>Pagos y recibos</strong>.</li></ol>
<h2>Cómo elegir el tipo de partida</h2>
<div class="artea-guide-table"><table><thead><tr><th scope="col">Tipo</th><th scope="col">Cuándo usarlo</th><th scope="col">Datos que debes preparar</th></tr></thead><tbody><tr><td><strong>Venta de productos</strong></td><td>El cliente compra envases o materiales.</td><td>Producto, presentación y cantidad de envases. Revisa el precio de la partida antes de añadirla.</td></tr><tr><td><strong>Llave en mano por m²</strong></td><td>La propuesta incluye materiales y aplicación sobre una superficie.</td><td>Área, merma, acabado, materiales del sistema, mano de obra y precio de venta por m².</td></tr><tr><td><strong>Signature Wall</strong></td><td>Quieres cotizar una pared decorativa o un diseño por un importe acordado.</td><td>Superficie, alcance del diseño y precio global. Revisa los costos cuando uses el modo avanzado.</td></tr></tbody></table></div>
<h3>Cómo cotizar un trabajo llave en mano</h3>
<ol><li>Elige <strong>Llave en mano por m²</strong> y define el ambiente y la superficie.</li><li>Usa <strong>Por medidas</strong> si tienes el ancho, el alto y la cantidad de superficies. Descuenta las aberturas aplicables. Usa <strong>Área directa</strong> si ya conoces el metraje. Como ejercicio, una pared de 5 m por 4 m tiene 20 m² y, sin aberturas, una merma del 10 % da 22 m² cotizables. Comprueba el resultado en pantalla.</li><li>Selecciona y fija el acabado. Revisa su rendimiento si el catálogo lo indica. Añade los materiales que forman el sistema, como imprimación, base, acabado o sellador, según corresponda.</li><li>Introduce la mano de obra y el precio de venta. Cuando se muestre el análisis, revisa los costos y la rentabilidad antes de añadir la partida. Si tienes costos comunes de obra, revísalos en el análisis general para evitar cobrarlos dos veces.</li><li>Añade la partida y revisa el impacto de las demás partidas, los descuentos y el ITBMS en el total de la propuesta.</li></ol>
<h3>Cuándo usar Sencillo o Avanzado</h3>
<p><strong>Sencillo</strong> sirve para armar y revisar una propuesta rápida. Empieza aquí si quieres probar el recorrido del cliente al PDF.</p>
<p><strong>Avanzado</strong> permite revisar el cálculo comercial con más detalle. Úsalo cuando necesites analizar materiales, mano de obra por m² o por día, comisiones y rentabilidad. Comprueba por separado cuánto cuesta ejecutar el trabajo y qué importe se está ofreciendo al cliente.</p>
<h2>Del PDF al cobro</h2>
<h3>Propuestas guardadas e historial</h3>
<p>Un <strong>borrador</strong> es una cotización que todavía puedes completar. Una <strong>propuesta finalizada</strong> aparece en el historial y se puede consultar por su número. Si el cliente te pide un cambio después de finalizar, abre la propuesta desde el historial y usa la opción de crear una revisión para conservar la referencia de la versión anterior.</p>
<p>El PDF presenta el alcance y el importe para el cliente. Revísalo antes de usarlo como ejemplo. La propuesta o el recibo de la demo no sustituye una factura fiscal.</p>
<h3>Pagos y recibos</h3>
<ol><li>Abre <strong>Pagos y recibos</strong> y selecciona una propuesta finalizada. Si la lista está vacía, primero finaliza una propuesta de prueba.</li><li>Revisa <strong>Monto contratado</strong>, <strong>Pagado acumulado</strong> y <strong>Saldo pendiente</strong>.</li><li>Introduce la fecha, un monto que no supere el saldo, el método de pago y, si quieres, una referencia ficticia.</li><li>Pulsa <strong>Guardar abono y crear recibo</strong>. Comprueba que disminuya el saldo y consulta el recibo en <strong>Historial de pagos</strong>.</li><li>El estado pasa de <strong>Pendiente</strong> a <strong>Abonado</strong> tras un pago parcial, y a <strong>Pagado</strong> cuando el saldo llega a cero. Si anulas un recibo de prueba, revisa cómo se recalcula el saldo.</li></ol>
<h3>Reporte de ventas</h3>
<p>Abre <strong>Reporte de ventas</strong>, introduce las fechas <strong>Desde</strong> y <strong>Hasta</strong>, y pulsa <strong>Aplicar filtro</strong>. El período selecciona las ventas por su <strong>fecha de cierre comercial</strong>. En una propuesta con abonos válidos, esa fecha corresponde al primer abono. El reporte muestra la base, el ITBMS, el total, lo cobrado hasta el fin del período y lo pendiente a esa fecha. Los recibos anulados quedan excluidos.</p>
<p>Para probarlo, registra un abono ficticio y elige un período que incluya su fecha. Confirma que aparezca la propuesta y usa <strong>Descargar CSV</strong> si quieres revisar los importes en Excel o Google Sheets.</p>
<h2>Si no ves el resultado esperado</h2>
<ul><li><strong>Una partida sigue sin poder añadirse.</strong> Revisa la cantidad o el área, el producto y los campos de precio que correspondan al tipo de cotización.</li><li><strong>El resumen sigue en cero.</strong> Comprueba que hayas añadido la partida. Seleccionar un producto o escribir sus medidas solo prepara el cálculo.</li><li><strong>Una propuesta no aparece en Pagos.</strong> Confirma que se haya finalizado y que siga activa.</li><li><strong>El reporte aparece vacío.</strong> Comprueba que la venta esté concretada y que su fecha de cierre esté dentro del filtro.</li><li><strong>Abriste el enlace en otro dispositivo.</strong> Los datos de prueba se guardan en tu navegador y cada perfil tiene su propio historial.</li></ul>
<h2>English overview</h2>
<p><strong>ARTEA Quoting Tool</strong> is an interactive demo for decorative finishes. Create product quotes, price turnkey work by square meter, or set a fixed price for a custom design. The demo includes a product catalog, PDF proposals, quote revisions, payment tracking, receipts, and CSV sales reports. Prices are fictional and demo records stay in your browser.</p>
<p></p>
  </article>
`;
document.body.append(guideDialog);
guideDialog.querySelector('header button').addEventListener('click', () => guideDialog.close());

const guideButton = document.createElement('button');
guideButton.type = 'button';
guideButton.className = 'artea-guide-trigger';
guideButton.textContent = 'Guía de uso';
guideButton.setAttribute('aria-haspopup', 'dialog');
guideButton.addEventListener('click', () => {
  guideDialog.querySelector('article').scrollTop = 0;
  guideDialog.showModal();
});

const guideStyles = document.createElement('style');
guideStyles.textContent = `
  button.artea-guide-trigger {
    background: #e5ecf5;
    color: #17202b;
    border: 1px solid #a8b8ca;
    border-radius: 7px;
    padding: 7px 12px;
    margin-inline-start: 10px;
    font: inherit;
    cursor: pointer;
  }
  .artea-guide {
    position: fixed;
    inset: 0;
    margin: auto;
    width: min(860px, calc(100% - 24px));
    max-height: min(800px, calc(100dvh - 24px));
    border: 1px solid #a8b8ca;
    border-radius: 12px;
    padding: 0;
    background: #fff;
    color: #17202b;
    font: 400 16px/1.55 system-ui, sans-serif;
  }
  .artea-guide[open] { display: flex; flex-direction: column; }
  .artea-guide::backdrop { background: rgb(15 23 42 / .68); }
  .artea-guide header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 18px;
    border-bottom: 1px solid #d4deeb;
    background: #eef3f8;
  }
  .artea-guide h1 { font-size: clamp(1rem, 4vw, 1.45rem); margin: 0; font-weight: 700; }
  .artea-guide header button {
    background: #17202b;
    color: #fff;
    padding: 8px 14px;
    border-radius: 6px;
    cursor: pointer;
  }
  .artea-guide article { overflow: auto; padding: 12px clamp(14px, 4vw, 32px) 24px; }
  .artea-guide h2 { margin: 1.4em 0 .45em; font-size: 1.25rem; font-weight: 700; }
  .artea-guide h3 { margin: 1.2em 0 .4em; font-size: 1.08rem; font-weight: 650; }
  .artea-guide p, .artea-guide ul, .artea-guide ol { margin: 0 0 .9em; }
  .artea-guide ul, .artea-guide ol { padding-inline-start: 1.5em; }
  .artea-guide ul { list-style: disc; }
  .artea-guide ol { list-style: decimal; }
  .artea-guide li + li { margin-top: .4em; }
  .artea-guide-table { overflow-x: auto; margin-bottom: 1em; }
  .artea-guide table { width: 100%; border-collapse: collapse; }
  .artea-guide th, .artea-guide td { padding: 8px 10px; border: 1px solid #d4deeb; text-align: start; vertical-align: top; }
  .artea-guide th { background: #eef3f8; }
`;
document.head.append(guideStyles);
notice.append(guideButton);

function mountDemoGuide() {
  if (!guideStyles.isConnected) document.head.append(guideStyles);
  if (!notice.isConnected) document.body.prepend(notice);
  if (!guideDialog.isConnected) document.body.append(guideDialog);
}

// The quote workspace can replace the pre-rendered document during hydration.
new MutationObserver(mountDemoGuide).observe(document.documentElement, { childList: true, subtree: true });
mountDemoGuide();
