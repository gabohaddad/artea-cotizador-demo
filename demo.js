const notice = document.createElement('div');
notice.textContent = 'Demo pública · Precios ficticios · Tus pruebas se guardan solo en este navegador.';
notice.setAttribute('role', 'note');
notice.style.cssText = 'padding:10px 16px;text-align:center;background:#e5ecf5;color:#17202b;font:600 14px system-ui';
document.body.prepend(notice);

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const sharesExternally = /whatsapp|correo del cliente|enviar.*correo|customer email|send.*email/i.test(button.textContent)
    || ['whatsapp', 'email', 'gmail'].includes(button.dataset.receiptAction);
  if (!sharesExternally) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  alert(document.documentElement.lang === 'en'
    ? 'You can download the PDF. External delivery is disabled in this demo.'
    : 'Esta demo permite descargar el PDF. El envío externo está desactivado.');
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

const englishGuide = "<p>ARTEA helps you prepare quotes for decorative finishes. Quote products by package, price turnkey installation by square meter, or set a fixed price for a custom design. You can download a PDF proposal, review previous quotes, and track sample payments.</p>\n<p>The demo requires no account. The catalog includes 542 Spiver and Novacolor product presentations, with coverage rates where available. Prices and costs are fictional. Use sample customer details. Drafts, quotes, and payments stay in your browser. You can download PDFs. Direct email and WhatsApp delivery are disabled.</p>\n<h2>Modules</h2>\n<div class=\"artea-guide-table\"><table><thead><tr><th scope=\"col\">Module</th><th scope=\"col\">What you can do</th></tr></thead><tbody><tr><td>New Quote</td><td>Enter the customer and project, add line items, and check the total.</td></tr><tr><td>Commercial Terms</td><td>Review the terms that apply to the proposal before generating the PDF.</td></tr><tr><td>Catalog</td><td>Browse Spiver and Novacolor products, packaging, coverage rates, and sample prices.</td></tr><tr><td>Technical Advisor</td><td>Open the area reserved for technical guidance. Use catalog coverage and the quoting tools for the examples in this guide.</td></tr><tr><td>History</td><td>Review finalized proposals and create a revision when prices or the scope of work change.</td></tr><tr><td>Payments and Receipts</td><td>Record sample payments against a finalized quote, check the outstanding balance, and create receipts.</td></tr><tr><td>Sales Report</td><td>Filter won sales by closing date and export the results as CSV.</td></tr></tbody></table></div>\n<h2>Your first quote in five minutes</h2>\n<ol><li>Open <strong>New Quote</strong>. Under <strong>Customer and Project</strong>, enter <strong>Sample Customer</strong> and <strong>Living Room Renovation</strong>.</li><li>Select <strong>Product Sales</strong>. Choose a product, confirm its package size, and enter the quantity.</li><li>Select <strong>Add Products</strong>. Check the line item, subtotal, ITBMS (Panama sales tax), and total. If you add a discount, review the updated total.</li><li>Review <strong>Commercial Terms</strong>, return to the quote, and select <strong>Continue · Review PDF Output</strong>. Select <strong>Download PDF</strong>.</li><li>To test collections, complete the finalization steps on screen, check that the proposal appears in <strong>History</strong>, and open it in <strong>Payments and Receipts</strong>.</li></ol>\n<h2>Choose how to price each line item</h2>\n<div class=\"artea-guide-table\"><table><thead><tr><th scope=\"col\">Quote type</th><th scope=\"col\">When to use it</th><th scope=\"col\">What to enter</th></tr></thead><tbody><tr><td>Product Sales</td><td>The customer buys packaged materials.</td><td>Product, package size, and quantity.</td></tr><tr><td>Turnkey per m²</td><td>The quote includes materials and installation.</td><td>Area, waste allowance, finish, system materials, labor, and selling price per m².</td></tr><tr><td>Signature Wall</td><td>The customer agrees to a fixed price for a decorative wall or custom design.</td><td>Surface, scope, and fixed price. Review costs in Advanced mode if needed.</td></tr></tbody></table></div>\n<h3>Price turnkey work by area</h3>\n<ol><li>Choose <strong>Turnkey per m²</strong> and identify the room and surface.</li><li>Choose <strong>By Dimensions</strong> to enter width, height, and quantity, and deduct openings where applicable. Choose <strong>Direct Area</strong> if you already know the area. A 5 m × 4 m wall without openings has 20 m² of surface area. With a 10% waste allowance, the billable area is 22 m².</li><li>Select and confirm a finish. Review its coverage and add the appropriate primer, base coat, finish, or sealer.</li><li>Enter labor and the selling price. Review the cost and profitability calculation. Enter shared job costs once, in the overall analysis, when applicable.</li><li>Add the line item and check the effect of other items, discounts, and tax on the proposal total.</li></ol>\n<h3>Basic and Advanced modes</h3>\n<p>Use <strong>Basic</strong> for a quick quote and PDF. Use <strong>Advanced</strong> to review materials, labor per m² or per day, commission, and profitability. Check the cost of doing the job and the customer-facing price separately.</p>\n<h2>From proposal to payment</h2>\n<h3>Drafts, history, and revisions</h3>\n<p>A draft is a quote you can keep editing. A finalized proposal appears in History under its proposal number. If the customer requests changes, open the original proposal and create a revision so you can refer back to the previous version.</p>\n<p>Review the scope and total in the exported PDF. Proposals and receipts in the demo do not replace tax invoices.</p>\n<h3>Payments and receipts</h3>\n<ol><li>Open <strong>Payments and Receipts</strong> and choose a finalized proposal that is still active.</li><li>Review the contract amount, total paid, and outstanding balance.</li><li>Enter a payment date, a sample amount up to the outstanding balance, a payment method, and an optional reference.</li><li>Save the payment and check the new balance and receipt in payment history.</li><li>A partial payment changes the status to <strong>Partially Paid</strong>. A zero balance changes it to <strong>Paid</strong>. If you void a sample receipt, check the recalculated balance.</li></ol>\n<h3>Sales report</h3>\n<p>Open <strong>Sales Report</strong>, enter a <strong>From</strong> and <strong>To</strong> date, and select <strong>Apply Filter</strong>. The report includes won sales by closing date. For proposals with valid payments, the first payment determines the closing date. The table shows the pretax amount, ITBMS, invoice total, collected amount, and balance as of the end date. Voided receipts are excluded.</p>\n<p>To try it, record a sample payment and select a period that includes its date. Use <strong>Download CSV</strong> to review the results in Excel or Google Sheets.</p>\n<h2>Troubleshooting</h2>\n<ul><li><strong>You cannot add a line item.</strong> Check the product, quantity or area, and required pricing fields.</li><li><strong>The total still shows zero.</strong> Add the line item after entering its details.</li><li><strong>A proposal is missing from Payments.</strong> Make sure it was finalized and remains active.</li><li><strong>The report is empty.</strong> Check the proposal's sales status and closing date.</li><li><strong>You opened the demo on another device.</strong> Each browser profile has its own local records.</li></ul>";
const guideArticle = guideDialog.querySelector('article');
const spanishGuide = guideArticle.innerHTML;
const languageNames = { es: 'Español', en: 'English' };
const languagePicker = document.createElement('select');
languagePicker.className = 'artea-guide-trigger';
for (const [value, label] of Object.entries(languageNames)) {
  languagePicker.add(new Option(label, value));
}
notice.append(languagePicker);

const dictionary = new Map([
  [
    "demo pública · precios ficticios · tus pruebas se guardan solo en este navegador.",
    "Public demo · Sample prices · Your changes stay in this browser."
  ],
  [
    "guía de uso",
    "User Guide"
  ],
  [
    "cotizador profesional",
    "Professional Quoting Tool"
  ],
  [
    "nivel de trabajo",
    "Workspace Mode"
  ],
  [
    "sencillo",
    "Basic"
  ],
  [
    "crear y enviar",
    "Create and Send"
  ],
  [
    "avanzado",
    "Advanced"
  ],
  [
    "analizar y revisar",
    "Analyze and Review"
  ],
  [
    "navegación principal",
    "Main Navigation"
  ],
  [
    "nueva cotización",
    "New Quote"
  ],
  [
    "condiciones comerciales",
    "Commercial Terms"
  ],
  [
    "catálogo activo",
    "Active Catalog"
  ],
  [
    "catálogo",
    "Catalog"
  ],
  [
    "asesor técnico",
    "Technical Advisor"
  ],
  [
    "pagos y recibos",
    "Payments and Receipts"
  ],
  [
    "reporte de ventas",
    "Sales Report"
  ],
  [
    "presentaciones",
    "product presentations"
  ],
  [
    "propuesta comercial",
    "commercial proposal"
  ],
  [
    "propuesta",
    "Proposal"
  ],
  [
    "fecha de elaboración",
    "Date Prepared"
  ],
  [
    "descartar borrador",
    "Discard Draft"
  ],
  [
    "cargando datos locales…",
    "Loading local data…"
  ],
  [
    "cliente y proyecto",
    "Customer and Project"
  ],
  [
    "identificación de la propuesta",
    "Proposal Details"
  ],
  [
    "cliente pendiente",
    "Customer not entered"
  ],
  [
    "cliente",
    "Customer"
  ],
  [
    "proyecto sin nombre",
    "Untitled Project"
  ],
  [
    "proyecto",
    "Project"
  ],
  [
    "ubicación de la superficie",
    "Surface Location"
  ],
  [
    "ubicación",
    "Location"
  ],
  [
    "teléfono",
    "Phone"
  ],
  [
    "correo electrónico",
    "Email"
  ],
  [
    "correo del cliente",
    "Customer Email"
  ],
  [
    "alcance de la partida",
    "Line Item Scope"
  ],
  [
    "elige cómo se calculará este trabajo",
    "Choose how to price this work"
  ],
  [
    "tipo de cotización",
    "Quote Type"
  ],
  [
    "venta de productos",
    "Product Sales"
  ],
  [
    "envases y materiales · precio comercial por presentación",
    "Packaged materials · price per package"
  ],
  [
    "envases y materiales · factor de venta editable",
    "Packaged materials · editable price multiplier"
  ],
  [
    "llave en mano por m²",
    "Turnkey per m²"
  ],
  [
    "aplicación y materiales incluidos",
    "Installation and materials included"
  ],
  [
    "precio global por diseño",
    "Fixed Price per Design"
  ],
  [
    "ambiente",
    "Room or Area"
  ],
  [
    "superficie",
    "Surface"
  ],
  [
    "pared principal",
    "Main Wall"
  ],
  [
    "sala",
    "Living Room"
  ],
  [
    "comedor",
    "Dining Room"
  ],
  [
    "dormitorio principal",
    "Primary Bedroom"
  ],
  [
    "dormitorio secundario",
    "Secondary Bedroom"
  ],
  [
    "cuarto de tv",
    "TV Room"
  ],
  [
    "cocina",
    "Kitchen"
  ],
  [
    "baño",
    "Bathroom"
  ],
  [
    "recibidor",
    "Entryway"
  ],
  [
    "pasillo",
    "Hallway"
  ],
  [
    "escalera",
    "Staircase"
  ],
  [
    "oficina",
    "Office"
  ],
  [
    "local comercial",
    "Retail Space"
  ],
  [
    "restaurante",
    "Restaurant"
  ],
  [
    "terraza",
    "Terrace"
  ],
  [
    "balcón",
    "Balcony"
  ],
  [
    "fachada",
    "Facade"
  ],
  [
    "sótano",
    "Basement"
  ],
  [
    "área exterior",
    "Outdoor Area"
  ],
  [
    "otro",
    "Other"
  ],
  [
    "cubierta",
    "Roof"
  ],
  [
    "piso",
    "Floor"
  ],
  [
    "sitio de aplicación",
    "Application Area"
  ],
  [
    "medición",
    "Measurements"
  ],
  [
    "por medidas",
    "By Dimensions"
  ],
  [
    "área directa",
    "Direct Area"
  ],
  [
    "calcula el área o introduce el total directamente",
    "Calculate the area or enter it directly"
  ],
  [
    "añadir abertura",
    "Add Opening"
  ],
  [
    "ancho",
    "Width"
  ],
  [
    "alto",
    "Height"
  ],
  [
    "cantidad",
    "Quantity"
  ],
  [
    "merma de esta partida (%)",
    "Waste Allowance (%)"
  ],
  [
    "metros cotizables con merma",
    "Billable Area Including Waste"
  ],
  [
    "acabado final · componente de venta",
    "Final Finish · Sales Component"
  ],
  [
    "fijar acabado",
    "Confirm Finish"
  ],
  [
    "editar acabado",
    "Edit Finish"
  ],
  [
    "rendimiento",
    "Coverage"
  ],
  [
    "referencia del acabado",
    "Finish Reference"
  ],
  [
    "completa primero la medición de la superficie",
    "Enter the surface measurements first"
  ],
  [
    "ancho, alto y cantidad son obligatorios. si usas área directa, introduce un valor mayor que cero.",
    "Width, height and quantity are required. For direct area, enter a value greater than zero."
  ],
  [
    "proceso y sistema incluido",
    "Included Process and System"
  ],
  [
    "actualizar resumen del sistema",
    "Update System Summary"
  ],
  [
    "análisis de costo y rentabilidad",
    "Cost and Profitability Analysis"
  ],
  [
    "materiales del sistema · solo costos",
    "System Materials · Costs Only"
  ],
  [
    "añade imprimaciones, bases, ceras, acabados y complementos.",
    "Add primers, base coats, waxes, finishes and accessories."
  ],
  [
    "sus valores provienen del catálogo maestro y no pueden editarse desde la cotización.",
    "Values come from the master catalog and are read-only in the quote."
  ],
  [
    "material o producto calculable por m²",
    "Material or Product Priced per m²"
  ],
  [
    "área neta aplicada",
    "Net Application Area"
  ],
  [
    "añadir material",
    "Add Material"
  ],
  [
    "añade al menos un material para completar el sistema.",
    "Add at least one material to complete the system."
  ],
  [
    "material(es) · costo conjunto",
    "Materials · Combined Cost"
  ],
  [
    "mano de obra y preparación /m²",
    "Labor and Preparation per m²"
  ],
  [
    "mano de obra",
    "Labor"
  ],
  [
    "completa el costo de ejecución propio de esta partida.",
    "Enter the labor cost for this line item."
  ],
  [
    "los costos comunes de la obra se registran una sola vez en el análisis general.",
    "Enter shared job costs once in the overall analysis."
  ],
  [
    "modalidad de mano de obra",
    "Labor Pricing Method"
  ],
  [
    "selecciona cómo se pagará el trabajo",
    "Choose how labor will be paid"
  ],
  [
    "por día",
    "Per Day"
  ],
  [
    "por m²",
    "Per m²"
  ],
  [
    "materiales del sistema /m²",
    "System Materials per m²"
  ],
  [
    "comisión de venta de esta partida %",
    "Line Item Sales Commission (%)"
  ],
  [
    "precio de venta propuesto /m²",
    "Proposed Selling Price per m²"
  ],
  [
    "introduce el precio",
    "Enter a Price"
  ],
  [
    "añadir partida con estos costos",
    "Add Line Item with These Costs"
  ],
  [
    "producto",
    "Product"
  ],
  [
    "presentación",
    "Package Size"
  ],
  [
    "marca",
    "Brand"
  ],
  [
    "unidad",
    "Unit"
  ],
  [
    "añadir productos",
    "Add Products"
  ],
  [
    "precio final de esta partida",
    "Final Line Item Price"
  ],
  [
    "precio comercial calculado según la cantidad requerida.",
    "Selling price based on the required quantity."
  ],
  [
    "precio aprox. por m²",
    "Approximate Price per m²"
  ],
  [
    "partida registrada",
    "Line Item Added"
  ],
  [
    "productos añadidos. puedes cargar otra partida inmediatamente.",
    "Products added. You can add another line item now."
  ],
  [
    "partidas",
    "Line Items"
  ],
  [
    "partida",
    "Line Item"
  ],
  [
    "la cotización aún no tiene partidas",
    "The quote has no line items yet"
  ],
  [
    "selecciona un producto para comenzar.",
    "Select a product to get started."
  ],
  [
    "resumen",
    "Summary"
  ],
  [
    "tipo de descuento",
    "Discount Type"
  ],
  [
    "porcentaje de la venta",
    "Percentage of Sale"
  ],
  [
    "valor fijo en usd",
    "Fixed Amount in USD"
  ],
  [
    "descuento al cliente (%)",
    "Customer Discount (%)"
  ],
  [
    "descuento aplicado",
    "Discount Applied"
  ],
  [
    "descuento",
    "Discount"
  ],
  [
    "subtotal",
    "Subtotal"
  ],
  [
    "total final / m²",
    "Final Total per m²"
  ],
  [
    "total",
    "Total"
  ],
  [
    "revisar antes de enviar",
    "Review Before Sending"
  ],
  [
    "continuar · revisar salida pdf",
    "Continue · Review PDF Output"
  ],
  [
    "finalizar · guardar o compartir pdf",
    "Finalize · Save or Share PDF"
  ],
  [
    "descargar pdf",
    "Download PDF"
  ],
  [
    "cotización lista para revisar y generar pdf",
    "Quote Ready for Review and PDF Export"
  ],
  [
    "abre primero el pdf para revisarlo, guardarlo o imprimirlo. puedes regresar a la cotización en cualquier momento.",
    "Open the PDF to review, save or print it. You can return to the quote at any time."
  ],
  [
    "pdf estándar generado · listo para correo o whatsapp",
    "Standard PDF generated"
  ],
  [
    "volver a la cotización",
    "Back to Quote"
  ],
  [
    "historial de pagos",
    "Payment History"
  ],
  [
    "historial",
    "History"
  ],
  [
    "borradores",
    "Drafts"
  ],
  [
    "borrador",
    "Draft"
  ],
  [
    "guardado local",
    "Saved Locally"
  ],
  [
    "generar revisión",
    "Create Revision"
  ],
  [
    "venta concretada",
    "Won Sale"
  ],
  [
    "cerrar",
    "Close"
  ],
  [
    "cancelar",
    "Cancel"
  ],
  [
    "guardar",
    "Save"
  ],
  [
    "editar",
    "Edit"
  ],
  [
    "eliminar",
    "Remove"
  ],
  [
    "actualizar",
    "Refresh"
  ],
  [
    "fecha del pago",
    "Payment Date"
  ],
  [
    "abonos asociados a cotizaciones finalizadas",
    "Payments against finalized quotes"
  ],
  [
    "modo local de prueba",
    "Local Demo Mode"
  ],
  [
    "cargando proyectos y abonos…",
    "Loading projects and payments…"
  ],
  [
    "no hay cotizaciones activas para pagos",
    "No active quotes for payments"
  ],
  [
    "las cotizaciones canceladas se conservan en historial y no generan saldo por cobrar.",
    "Canceled quotes remain in History and do not have an outstanding balance."
  ],
  [
    "selecciona una cotización finalizada",
    "Select a finalized quote"
  ],
  [
    "proyectos",
    "Projects"
  ],
  [
    "monto contratado",
    "Contract Amount"
  ],
  [
    "pagado acumulado",
    "Total Paid"
  ],
  [
    "saldo pendiente",
    "Outstanding Balance"
  ],
  [
    "pendiente",
    "Pending"
  ],
  [
    "abonado",
    "Partially Paid"
  ],
  [
    "pagado",
    "Paid"
  ],
  [
    "proyecto pagado en su totalidad",
    "Project Paid in Full"
  ],
  [
    "no se pueden registrar abonos adicionales mientras el saldo sea cero.",
    "Additional payments cannot be recorded when the balance is zero."
  ],
  [
    "registrar nuevo abono",
    "Record a Payment"
  ],
  [
    "monto del abono (usd)",
    "Payment Amount (USD)"
  ],
  [
    "método de pago",
    "Payment Method"
  ],
  [
    "transferencia",
    "Bank Transfer"
  ],
  [
    "efectivo",
    "Cash"
  ],
  [
    "tarjeta",
    "Card"
  ],
  [
    "cheque",
    "Check"
  ],
  [
    "referencia o comprobante",
    "Reference or Receipt"
  ],
  [
    "número de operación",
    "Transaction Number"
  ],
  [
    "observaciones",
    "Notes"
  ],
  [
    "detalle opcional del pago",
    "Optional Payment Details"
  ],
  [
    "saldo máximo disponible",
    "Maximum Payment"
  ],
  [
    "guardar abono y crear recibo",
    "Save Payment and Create Receipt"
  ],
  [
    "recibo",
    "Receipt"
  ],
  [
    "anular",
    "Void"
  ],
  [
    "ventas concretadas",
    "Won Sales"
  ],
  [
    "fecha de cierre comercial · cobros acumulados hasta el fin del período",
    "Sales closing date · payments collected through the period end"
  ],
  [
    "desde",
    "From"
  ],
  [
    "hasta",
    "To"
  ],
  [
    "aplicar filtro",
    "Apply Filter"
  ],
  [
    "descargar csv",
    "Download CSV"
  ],
  [
    "ventas",
    "Sales"
  ],
  [
    "base facturada",
    "Pretax Amount"
  ],
  [
    "total facturado",
    "Invoice Total"
  ],
  [
    "cobrado",
    "Collected"
  ],
  [
    "cierre",
    "Closing Date"
  ],
  [
    "base",
    "Pretax"
  ],
  [
    "no hay ventas concretadas en estas fechas.",
    "No won sales in this date range."
  ],
  [
    "incluye solo propuestas marcadas «venta concretada». excluye recibos anulados. los cobros posteriores al período no se suman; el saldo refleja el cierre del período. la propuesta no sustituye una factura fiscal.",
    "Includes won quotes only. Voided receipts and payments after the end date are excluded. The balance is shown at the end of the period. A quote does not replace a tax invoice."
  ],
  [
    "lista de precios",
    "Price List"
  ],
  [
    "familia",
    "Product Family"
  ],
  [
    "buscar",
    "Search"
  ],
  [
    "buscar producto",
    "Search Products"
  ],
  [
    "costo",
    "Cost"
  ],
  [
    "costo por m²",
    "Cost per m²"
  ],
  [
    "precio",
    "Price"
  ],
  [
    "notas",
    "Notes"
  ],
  [
    "validez",
    "Validity"
  ],
  [
    "vigencia",
    "Validity"
  ],
  [
    "forma de pago",
    "Payment Terms"
  ],
  [
    "tiempo de entrega",
    "Lead Time"
  ],
  [
    "alcance",
    "Scope"
  ],
  [
    "acuerdo",
    "Agreement"
  ],
  [
    "sin impuestos",
    "Before Tax"
  ],
  [
    "margen",
    "Margin"
  ],
  [
    "rentabilidad",
    "Profitability"
  ],
  [
    "no aplica",
    "Not Applicable"
  ],
  [
    "sí",
    "Yes"
  ]
]);
const translatedNodes = new WeakMap();
const translatedAttributes = new WeakMap();
const localizableAttributes = ['aria-label', 'title', 'placeholder'];
const languageKey = 'artea-demo-language';
let language = localStorage.getItem(languageKey) === 'en' ? 'en' : 'es';

function translateLabel(value) {
  const trimmed = value.trim();
  const key = trimmed.toLocaleLowerCase('es');
  const exact = dictionary.get(key);
  if (exact) return value.replace(trimmed, exact);

  const dynamicLabels = [
    [/^Propuesta\s*(#.*)$/i, 'Proposal $1'],
    [/^(\d+)\s+presentaciones$/i, '$1 product presentations'],
    [/^(\d+)\s+recibo\(s\) registrado\(s\)$/i, '$1 receipts recorded'],
    [/^(\$[\d,.]+) pendiente$/i, '$1 outstanding'],
    [/^Descuento aplicado: (.*)$/i, 'Discount applied: $1'],
    [/^Precio aprox\. por m²: (.*)$/i, 'Approximate price per m²: $1'],
    [/^● Modo local de prueba$/i, '● Local Demo Mode']
  ];
  for (const [pattern, replacement] of dynamicLabels) {
    if (pattern.test(trimmed)) return value.replace(trimmed, trimmed.replace(pattern, replacement));
  }
  return value;
}

function translatedValue(old, current) {
  const original = old && old.output === current ? old.original : current;
  return { original, output: language === 'en' ? translateLabel(original) : original };
}

function updateInterfaceLanguage() {
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    if (!node.nodeValue.trim() || node.parentElement.closest('script,style,textarea,[contenteditable],.artea-guide,select.artea-guide-trigger')) continue;
    const select = node.parentElement.closest('select');
    if (select && Array.from(select.options).some(option => /^(Spiver|Novacolor)\s+·/i.test(option.text))) continue;

    const result = translatedValue(translatedNodes.get(node), node.nodeValue);
    if (result.output !== result.original) translatedNodes.set(node, result);
    else translatedNodes.delete(node);
    if (node.nodeValue !== result.output) {
      const option = node.parentElement.closest('option');
      if (option && !option.hasAttribute('value')) option.value = option.text;
      node.nodeValue = result.output;
    }
  }
  for (const element of document.body.querySelectorAll('[aria-label],[title],[placeholder]')) {
    if (element.closest('.artea-guide') || element === languagePicker) continue;
    const existing = translatedAttributes.get(element) || {};
    for (const name of localizableAttributes) {
      const current = element.getAttribute(name);
      if (current === null) continue;
      const result = translatedValue(existing[name], current);
      existing[name] = result;
      if (current !== result.output) element.setAttribute(name, result.output);
    }
    translatedAttributes.set(element, existing);
  }
}

function showLanguage() {
  const english = language === 'en';
  document.documentElement.lang = language;
  languagePicker.value = language;
  languagePicker.setAttribute('aria-label', english ? 'Language' : 'Idioma');
  guideDialog.querySelector('h1').textContent = english ? 'ARTEA Quoting Tool · User Guide' : 'Cotizador ARTEA · Guía de uso';
  guideDialog.querySelector('header button').textContent = english ? 'Close' : 'Cerrar';
  guideArticle.innerHTML = english ? englishGuide : spanishGuide;
  updateInterfaceLanguage();
}

languagePicker.addEventListener('change', () => {
  language = languagePicker.value;
  localStorage.setItem(languageKey, language);
  showLanguage();
});

let translationFrame;
const translations = new MutationObserver(() => {
  if (language !== 'en' || translationFrame !== undefined) return;
  translationFrame = requestAnimationFrame(() => {
    translationFrame = undefined;
    updateInterfaceLanguage();
  });
});
translations.observe(document.documentElement, {
  childList: true, subtree: true, characterData: true, attributes: true,
  attributeFilter: localizableAttributes
});
showLanguage();
