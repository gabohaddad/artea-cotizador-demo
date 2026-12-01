/* ARTEA V109 · módulo visual de abonos y recibos. */
(() => {
  'use strict';
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const datePA = value => {
    try { return new Intl.DateTimeFormat('es-PA', { dateStyle: 'medium', timeZone: 'America/Panama' }).format(new Date(`${value}T12:00:00`)); }
    catch { return value || '—'; }
  };
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c]));
  const quoteTotal = quote => {
    const s = quote?.snapshot || {};
    const net = Number(s.netSale ?? quote?.netSale ?? 0);
    return Number((net + (s.applyItbms === false ? 0 : net * 0.07)).toFixed(2));
  };
  const activePaid = (payments, quoteId) => payments.filter(p => p.quoteId === quoteId && p.status !== 'void').reduce((sum, p) => sum + Number(p.amount || 0), 0);
  let state = { history: [], payments: [], selectedQuoteId: '', loading: false, view: 'payments', from: new Date().toISOString().slice(0,7) + '-01', to: new Date().toISOString().slice(0,10) };
  try { const saved=JSON.parse(sessionStorage.getItem('artea-sales-filter-v146')); if(saved && /^\d{4}-\d{2}-\d{2}$/.test(saved.from) && /^\d{4}-\d{2}-\d{2}$/.test(saved.to) && saved.from<=saved.to) Object.assign(state,saved); } catch {}
  let modal;

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'class') node.className = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
      else if (value != null) node.setAttribute(key, value);
    });
    (Array.isArray(children) ? children : [children]).forEach(child => node.append(child?.nodeType ? child : document.createTextNode(String(child ?? ''))));
    return node;
  }
  async function api(options = {}) {
    const response = await fetch('/api/payments', options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'No fue posible completar la operación.');
    return data;
  }
  async function load() {
    state.loading = true; render();
    try {
      const data = await api({ cache: 'no-store' });
      state.history = (data.history || []).filter(q => q.commercialStatus !== 'lost');
      state.payments = data.payments || [];
      if (!state.selectedQuoteId || !state.history.some(q => q.id === state.selectedQuoteId)) state.selectedQuoteId = state.history[0]?.id || '';
    } catch (error) { alert(error.message); }
    state.loading = false; render();
  }
  function paymentStatus(quote) {
    const total = quoteTotal(quote), paid = activePaid(state.payments, quote.id);
    if (paid <= 0.005) return ['Pendiente', 'pending'];
    if (paid + 0.005 >= total) return ['Pagado', 'paid'];
    return ['Abonado', 'partial'];
  }
  function selectedQuote() { return state.history.find(q => q.id === state.selectedQuoteId); }
  function open() {
    state.view = 'payments';
    if (!modal) buildModal();
    modal.classList.add('open'); document.body.classList.add('artea-payments-open'); load();
  }
  function openReport() {
    state.view = 'report';
    if (!modal) buildModal();
    modal.classList.add('open'); document.body.classList.add('artea-payments-open'); load();
  }
  function close() { modal?.classList.remove('open'); document.body.classList.remove('artea-payments-open'); }
  function buildModal() {
    modal = el('div', { class: 'artea-payments-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Pagos y recibos' });
    modal.innerHTML = `<div class="payments-shell"><header class="payments-header"><div><small>ARTÉA STUDIO · V109</small><h1>Pagos y recibos</h1><p>Abonos asociados a cotizaciones finalizadas</p></div><div class="payments-header-actions"><span class="cloud-badge"></span><button class="payments-close" type="button">Cerrar</button></div></header><main class="payments-body"></main></div>`;
    modal.querySelector('.payments-close').addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    document.body.append(modal);
  }
  function render() {
    if (!modal) return;
    const body = modal.querySelector('.payments-body');
    modal.querySelector('.cloud-badge').textContent = window.ARTEA_CLOUD?.enabled ? '● Sincronización en línea' : '● Modo local de prueba';
    if (state.loading) { body.innerHTML = '<div class="payments-loading">Cargando proyectos y abonos…</div>'; return; }
    if (state.view === 'report') { renderReport(body); return; }
    if (!state.history.length) {
      body.innerHTML = '<section class="payments-empty"><h2>No hay cotizaciones activas para pagos</h2><p>Las cotizaciones canceladas se conservan en Historial y no generan saldo por cobrar.</p></section>';
      return;
    }
    const quote = selectedQuote();
    const total = quoteTotal(quote), paid = activePaid(state.payments, quote.id), balance = Math.max(total - paid, 0);
    const [label, statusClass] = paymentStatus(quote);
    const quotePayments = state.payments.filter(p => p.quoteId === quote.id);
    body.innerHTML = `
      <section class="payments-project-list">
        <div class="payments-section-title"><div><h2>Proyectos</h2><p>Selecciona una cotización finalizada</p></div><button class="payments-refresh" type="button">Actualizar</button></div>
        <div class="project-cards">${state.history.map(q => {
          const qt = quoteTotal(q), qp = activePaid(state.payments, q.id), [sl, sc] = paymentStatus(q);
          return `<button type="button" class="project-card ${q.id === state.selectedQuoteId ? 'active' : ''}" data-quote-id="${esc(q.id)}"><span>Propuesta #${esc(q.quoteNumber)}</span><strong>${esc(q.client || 'Cliente')}</strong><small>${esc(q.project || 'Proyecto')}</small><div><b>${money.format(Math.max(qt - qp, 0))} pendiente</b><em class="${sc}">${sl}</em></div></button>`;
        }).join('')}</div>
      </section>
      <section class="payments-workspace">
        <article class="payment-summary-card">
          <div class="payment-project-heading"><div><small>PROPUESTA #${esc(quote.quoteNumber)}</small><h2>${esc(quote.client || 'Cliente')}</h2><p>${esc(quote.project || 'Proyecto sin nombre')}</p></div><span class="payment-status ${statusClass}">${label}</span></div>
          <div class="payment-numbers"><div><small>Monto contratado</small><strong>${money.format(total)}</strong></div><div><small>Pagado acumulado</small><strong>${money.format(paid)}</strong></div><div class="balance"><small>Saldo pendiente</small><strong>${money.format(balance)}</strong></div></div>
        </article>
        ${balance > 0.005 ? paymentForm(quote, balance) : '<article class="paid-message"><strong>Proyecto pagado en su totalidad</strong><p>No se pueden registrar abonos adicionales mientras el saldo sea cero.</p></article>'}
        <article class="payment-history"><div class="payments-section-title"><div><h2>Historial de pagos</h2><p>${quotePayments.length} recibo(s) registrado(s)</p></div></div>${paymentHistory(quotePayments)}</article>
      </section>`;
    bindRenderedEvents();
  }
  const cents = value => Math.round((Number(value) || 0) * 100);
  const isoDay = value => String(value || '').slice(0, 10);
  function reportRows() {
    return state.history.filter(q => q.commercialStatus !== 'lost').map(q => {
      const valid = state.payments.filter(p => p.quoteId === q.id && p.status !== 'void' && Number(p.amount) > 0);
      const date = valid.map(p => isoDay(p.paymentDate)).filter(Boolean).sort()[0]
        || (state.payments.some(p => p.quoteId === q.id) ? '' : q.commercialStatus === 'won' ? isoDay(q.commercialStatusAt || q.finalizedAt) : '');
      if (!date || date < state.from || date > state.to) return null;
      const net = cents(q.snapshot?.netSale ?? q.netSale);
      const total = cents(quoteTotal(q)), tax = total - net;
      const paid = Math.min(total, valid.filter(p => isoDay(p.paymentDate) <= state.to).reduce((sum,p) => sum + cents(p.amount),0));
      return { q, date, net, tax, total, paid, due: Math.max(0,total-paid) };
    }).filter(Boolean).sort((a,b) => b.date.localeCompare(a.date));
  }
  function renderReport(body) {
    const rows = reportRows(), sum = key => rows.reduce((n,r) => n + r[key], 0), fmt = n => money.format(n / 100);
    body.innerHTML = `<section class="sales-report"><div class="payments-section-title"><div><h2>Ventas concretadas</h2><p>Fecha de cierre comercial · cobros acumulados hasta el fin del período</p></div><button type="button" class="payments-refresh">Actualizar</button></div>
      <form class="sales-report-filters"><label>Desde<input type="date" name="from" required value="${esc(state.from)}"></label><label>Hasta<input type="date" name="to" required value="${esc(state.to)}"></label><button type="submit">Aplicar filtro</button><button type="button" class="sales-report-csv">Descargar CSV</button></form>
      <div class="sales-report-totals"><div><small>Ventas</small><strong>${rows.length}</strong></div><div><small>Base facturada</small><strong>${fmt(sum('net'))}</strong></div><div><small>ITBMS</small><strong>${fmt(sum('tax'))}</strong></div><div><small>Total facturado</small><strong>${fmt(sum('total'))}</strong></div><div><small>Cobrado</small><strong>${fmt(sum('paid'))}</strong></div><div><small>Pendiente</small><strong>${fmt(sum('due'))}</strong></div></div>
      <div class="sales-report-scroll"><table><thead><tr><th>Cierre</th><th>Propuesta</th><th>Cliente / proyecto</th><th>Base</th><th>ITBMS</th><th>Total</th><th>Cobrado</th><th>Pendiente</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.date)}</td><td>#${esc(r.q.quoteNumber)}${r.q.revisionNumber ? ` R${esc(r.q.revisionNumber)}` : ''}</td><td>${esc(r.q.client || 'Cliente')}<br><small>${esc(r.q.project || '')}</small></td><td>${fmt(r.net)}</td><td>${fmt(r.tax)}</td><td>${fmt(r.total)}</td><td>${fmt(r.paid)}</td><td>${fmt(r.due)}</td></tr>`).join('') || '<tr><td colspan="8">No hay ventas concretadas en estas fechas.</td></tr>'}</tbody></table></div>
      <p class="sales-report-note">Incluye solo propuestas marcadas «Venta concretada». Excluye recibos anulados. Los cobros posteriores al período no se suman; el saldo refleja el cierre del período. La propuesta no sustituye una factura fiscal.</p></section>`;
    body.querySelector('.payments-refresh').addEventListener('click', () => { const form=body.querySelector('.sales-report-filters'); const data=new FormData(form); if(data.get('from')>data.get('to')) return alert('La fecha inicial debe ser anterior a la final.'); state.from=String(data.get('from')); state.to=String(data.get('to')); sessionStorage.setItem('artea-sales-filter-v146',JSON.stringify({from:state.from,to:state.to})); load(); });
    body.querySelector('.sales-report-filters').addEventListener('submit', event => { event.preventDefault(); const data = new FormData(event.currentTarget); if (data.get('from') > data.get('to')) return alert('La fecha inicial debe ser anterior a la final.'); state.from = String(data.get('from')); state.to = String(data.get('to')); sessionStorage.setItem('artea-sales-filter-v146',JSON.stringify({from:state.from,to:state.to})); render(); });
    body.querySelector('.sales-report-csv').addEventListener('click', () => {
      const lines = [['Cierre','Propuesta','Cliente','Proyecto','Base USD','ITBMS USD','Total USD','Cobrado USD','Pendiente USD'], ...rows.map(r => [r.date, `${r.q.quoteNumber}${r.q.revisionNumber ? '-R'+r.q.revisionNumber : ''}`, r.q.client, r.q.project, ...['net','tax','total','paid','due'].map(k => (r[k]/100).toFixed(2))])];
      const csv = '\uFEFF' + lines.map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `ARTEA_ventas_${state.from}_${state.to}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  function paymentForm(quote, balance) {
    return `<article class="payment-form-card"><h2>Registrar nuevo abono</h2><form id="artea-payment-form">
      <div class="payment-form-grid">
        <label>Fecha del pago<input name="paymentDate" type="date" required value="${new Date().toISOString().slice(0,10)}"></label>
        <label>Monto del abono (USD)<input name="amount" type="number" min="0.01" max="${balance.toFixed(2)}" step="0.01" required placeholder="0.00"></label>
        <label>Método de pago<select name="method"><option>Transferencia</option><option>ACH</option><option>Yappy</option><option>Efectivo</option><option>Tarjeta</option><option>Cheque</option><option>Otro</option></select></label>
        <label>Referencia o comprobante<input name="reference" maxlength="80" placeholder="Número de operación"></label>
        <label class="wide">Observaciones<textarea name="notes" rows="2" maxlength="240" placeholder="Detalle opcional del pago"></textarea></label>
      </div>
      <div class="payment-form-footer"><span>Saldo máximo disponible: <strong>${money.format(balance)}</strong></span><button type="submit">Guardar abono y crear recibo</button></div>
    </form></article>`;
  }
  function paymentHistory(payments) {
    if (!payments.length) return '<div class="payments-empty-inline">Aún no hay abonos registrados para este proyecto.</div>';
    return `<div class="receipt-list">${payments.map(p => `<article class="receipt-row ${p.status === 'void' ? 'void' : ''}">
      <div><span>${esc(p.receiptCode)}</span><strong>${money.format(Number(p.amount || 0))}</strong><small>${datePA(p.paymentDate)} · ${esc(p.method)}${p.reference ? ` · Ref. ${esc(p.reference)}` : ''}</small>${p.status === 'void' ? `<em>ANULADO · ${esc(p.voidReason)}</em>` : ''}</div>
      <div class="receipt-actions"><button type="button" data-receipt-action="pdf" data-payment-id="${esc(p.id)}">PDF</button><button type="button" data-receipt-action="whatsapp" data-payment-id="${esc(p.id)}">WhatsApp</button><button type="button" data-receipt-action="email" data-payment-id="${esc(p.id)}">Correo</button>${p.status !== 'void' ? `<button class="void-button" type="button" data-receipt-action="void" data-payment-id="${esc(p.id)}">Anular pago</button>` : ''}</div>
    </article>`).join('')}</div>`;
  }
  function bindRenderedEvents() {
    modal.querySelector('.payments-refresh')?.addEventListener('click', load);
    modal.querySelectorAll('[data-quote-id]').forEach(button => button.addEventListener('click', () => { state.selectedQuoteId = button.dataset.quoteId; render(); }));
    modal.querySelector('#artea-payment-form')?.addEventListener('submit', submitPayment);
    modal.querySelectorAll('[data-receipt-action]').forEach(button => button.addEventListener('click', () => receiptAction(button.dataset.receiptAction, button.dataset.paymentId)));
  }
  async function submitPayment(event) {
    event.preventDefault();
    const form = event.currentTarget, submit = form.querySelector('button[type="submit"]');
    const values = Object.fromEntries(new FormData(form));
    submit.disabled = true; submit.textContent = 'Guardando…';
    try {
      const data = await api({ method: 'POST', headers: { 'content-type':'application/json' }, body: JSON.stringify({ ...values, quoteId: state.selectedQuoteId, currency: 'USD' }) });
      await load();
      alert(`Abono guardado. Se creó el recibo ${data.payment.receiptCode}.`);
      printReceipt(data.payment);
    } catch (error) { alert(error.message); submit.disabled = false; submit.textContent = 'Guardar abono y crear recibo'; }
  }
  function receiptAction(action, paymentId) {
    const payment = state.payments.find(p => p.id === paymentId);
    if (!payment) return;
    if (action === 'pdf') printReceipt(payment);
    if (action === 'whatsapp') shareWhatsApp(payment);
    if (action === 'email') shareEmail(payment);
    if (action === 'void') voidPayment(payment);
  }
  function receiptTotals(payment) {
    const paid = state.payments.filter(p => p.quoteId === payment.quoteId && p.status !== 'void' && new Date(p.createdAt) <= new Date(payment.createdAt)).reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return { paid, balance: Math.max(Number(payment.quoteTotal || 0) - paid, 0) };
  }
  function receiptHtml(payment) {
    const totals = receiptTotals(payment);
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(payment.receiptCode)}</title><style>
      @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#1e293b;margin:0}.receipt{border:1px solid #d9c9a5;padding:32px;max-width:760px;margin:auto}.head{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #a67c35;padding-bottom:20px}.head h1{margin:0;color:#8a6428;font-size:28px}.head p,.head small{margin:5px 0;color:#64748b}.code{text-align:right}.code strong{display:block;font-size:20px}.client{padding:24px 0;border-bottom:1px solid #e2e8f0}.client h2{margin:5px 0}.amount{background:#f8f3e8;padding:24px;margin:24px 0;text-align:center}.amount small{display:block;color:#64748b}.amount strong{font-size:34px;color:#8a6428}.details{display:grid;grid-template-columns:1fr 1fr;gap:14px}.details div{border-bottom:1px solid #e2e8f0;padding:10px 0}.details small{display:block;color:#64748b}.totals{margin-top:24px;border-top:2px solid #a67c35;padding-top:16px}.totals div{display:flex;justify-content:space-between;padding:6px 0}.balance{font-size:18px;font-weight:bold}.note{margin-top:28px;color:#64748b;font-size:12px}.void{color:#b91c1c;border:2px solid #b91c1c;padding:10px;text-align:center;margin:20px 0}@media print{button{display:none}.receipt{border:0;padding:0}}</style></head><body><div class="receipt">
      <div class="head"><div><h1>ARTÉA STUDIO</h1><p>Recibo de abono</p><small>Superficies con carácter</small></div><div class="code"><small>RECIBO</small><strong>${esc(payment.receiptCode)}</strong><p>${datePA(payment.paymentDate)}</p></div></div>
      ${payment.status === 'void' ? `<div class="void"><strong>RECIBO ANULADO</strong><br>${esc(payment.voidReason)}</div>` : ''}
      <div class="client"><small>RECIBIMOS DE</small><h2>${esc(payment.client)}</h2><p>Proyecto: ${esc(payment.project || 'Sin nombre')} · Propuesta #${esc(payment.quoteNumber)}</p></div>
      <div class="amount"><small>MONTO RECIBIDO</small><strong>${money.format(Number(payment.amount || 0))}</strong><small>${esc(payment.currency || 'USD')}</small></div>
      <div class="details"><div><small>Método de pago</small><strong>${esc(payment.method)}</strong></div><div><small>Referencia</small><strong>${esc(payment.reference || 'No indicada')}</strong></div><div><small>Registrado por</small><strong>${esc(payment.createdBy || 'ARTÉA')}</strong></div><div><small>Fecha de registro</small><strong>${datePA(String(payment.createdAt || '').slice(0,10))}</strong></div></div>
      ${payment.notes ? `<p><strong>Observaciones:</strong> ${esc(payment.notes)}</p>` : ''}
      <div class="totals"><div><span>Monto total del proyecto</span><strong>${money.format(Number(payment.quoteTotal || 0))}</strong></div><div><span>Pagado acumulado a este recibo</span><strong>${money.format(totals.paid)}</strong></div><div class="balance"><span>Saldo pendiente</span><strong>${money.format(totals.balance)}</strong></div></div>
      <p class="note">Este recibo constituye soporte del pago indicado y queda registrado en el historial de la propuesta. Los recibos anulados permanecen visibles para preservar la trazabilidad.</p>
    </div><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`;
  }
  function printReceipt(payment) {
    const popup = window.open('', '_blank');
    if (!popup) { alert('El navegador bloqueó la ventana del recibo. Permite ventanas emergentes e inténtalo otra vez.'); return; }
    popup.document.open(); popup.document.write(receiptHtml(payment)); popup.document.close();
  }
  function shareText(payment) {
    const totals = receiptTotals(payment);
    return `Hola ${payment.client || ''}, te compartimos el recibo ${payment.receiptCode} por ${money.format(Number(payment.amount || 0))}, correspondiente al proyecto ${payment.project || ''}. Saldo pendiente: ${money.format(totals.balance)}.\n\nARTÉA STUDIO`;
  }
  function receiptFileName(payment, extension = 'png') {
    const safeCode = String(payment.receiptCode || 'recibo').replace(/[^a-z0-9_-]+/gi, '-');
    return `ARTEA-${safeCode}.${extension}`;
  }
  function loadReceiptLogo() {
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = './artea-logo-client.png';
    });
  }
  function canvasText(ctx, text, x, y, options = {}) {
    const { font = '32px Arial', color = '#1f2937', align = 'left', maxWidth } = options;
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'top';
    ctx.fillText(String(text ?? ''), x, y, maxWidth);
  }
  function wrappedCanvasText(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
    ctx.font = options.font || '28px Arial'; ctx.fillStyle = options.color || '#475569'; ctx.textAlign = options.align || 'left'; ctx.textBaseline = 'top';
    const words = String(text || '').split(/\s+/); let line = '', lineY = y;
    words.forEach(word => {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) { ctx.fillText(line, x, lineY); line = word; lineY += lineHeight; }
      else line = test;
    });
    if (line) ctx.fillText(line, x, lineY);
    return lineY + lineHeight;
  }
  function roundedRect(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath(); ctx.roundRect(x, y, width, height, radius);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  async function receiptImageBlob(payment) {
    const totals = receiptTotals(payment), canvas = document.createElement('canvas');
    canvas.width = 1240; canvas.height = 1754;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f4f0e8'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    roundedRect(ctx, 55, 55, 1130, 1644, 22, '#ffffff', '#d5bd89');
    const logo = await loadReceiptLogo();
    if (logo) {
      const maxW = 310, maxH = 130, scale = Math.min(maxW / logo.width, maxH / logo.height);
      ctx.drawImage(logo, 105, 105, logo.width * scale, logo.height * scale);
    } else canvasText(ctx, 'ARTÉA STUDIO', 105, 115, { font:'bold 46px Arial', color:'#8a6428' });
    canvasText(ctx, 'RECIBO DE ABONO', 1135, 115, { font:'bold 25px Arial', color:'#8a6428', align:'right' });
    canvasText(ctx, payment.receiptCode, 1135, 155, { font:'bold 38px Arial', align:'right' });
    canvasText(ctx, datePA(payment.paymentDate), 1135, 205, { font:'25px Arial', color:'#64748b', align:'right' });
    ctx.fillStyle = '#a67c35'; ctx.fillRect(105, 280, 1030, 5);
    canvasText(ctx, 'RECIBIMOS DE', 105, 335, { font:'bold 21px Arial', color:'#8a6428' });
    canvasText(ctx, payment.client || 'Cliente', 105, 375, { font:'bold 42px Arial', maxWidth:1030 });
    wrappedCanvasText(ctx, `Proyecto: ${payment.project || 'Sin nombre'} · Propuesta #${payment.quoteNumber || '—'}`, 105, 435, 1030, 38, { font:'27px Arial', color:'#475569' });
    roundedRect(ctx, 105, 540, 1030, 190, 18, '#f8f3e8');
    canvasText(ctx, 'MONTO RECIBIDO', 620, 580, { font:'bold 22px Arial', color:'#8a6428', align:'center' });
    canvasText(ctx, money.format(Number(payment.amount || 0)), 620, 625, { font:'bold 58px Arial', color:'#8a6428', align:'center' });
    canvasText(ctx, payment.currency || 'USD', 620, 690, { font:'22px Arial', color:'#64748b', align:'center' });
    const details = [
      ['Método de pago', payment.method || '—'], ['Referencia', payment.reference || 'No indicada'],
      ['Fecha del pago', datePA(payment.paymentDate)], ['Registrado por', payment.createdBy || 'ARTÉA']
    ];
    details.forEach((item, index) => {
      const col = index % 2, row = Math.floor(index / 2), x = 105 + col * 530, y = 790 + row * 125;
      canvasText(ctx, item[0].toUpperCase(), x, y, { font:'bold 19px Arial', color:'#8a6428' });
      canvasText(ctx, item[1], x, y + 37, { font:'bold 28px Arial', maxWidth:485 });
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x, y + 83, 485, 2);
    });
    let nextY = 1045;
    if (payment.notes) {
      canvasText(ctx, 'OBSERVACIONES', 105, nextY, { font:'bold 19px Arial', color:'#8a6428' });
      nextY = wrappedCanvasText(ctx, payment.notes, 105, nextY + 35, 1030, 34, { font:'25px Arial' }) + 30;
    }
    ctx.fillStyle = '#a67c35'; ctx.fillRect(105, nextY, 1030, 4); nextY += 40;
    const summary = [
      ['Monto total del proyecto', money.format(Number(payment.quoteTotal || 0))],
      ['Pagado acumulado', money.format(totals.paid)],
      ['Saldo pendiente', money.format(totals.balance)]
    ];
    summary.forEach((item, index) => {
      const y = nextY + index * 58;
      canvasText(ctx, item[0], 105, y, { font: index === 2 ? 'bold 30px Arial' : '27px Arial', color:index === 2 ? '#8a6428' : '#334155' });
      canvasText(ctx, item[1], 1135, y, { font:index === 2 ? 'bold 32px Arial' : 'bold 28px Arial', color:index === 2 ? '#8a6428' : '#1f2937', align:'right' });
    });
    if (payment.status === 'void') {
      roundedRect(ctx, 105, 1450, 1030, 85, 12, '#fff1f2', '#b91c1c');
      canvasText(ctx, `RECIBO ANULADO · ${payment.voidReason || ''}`, 620, 1475, { font:'bold 25px Arial', color:'#b91c1c', align:'center', maxWidth:980 });
    }
    canvasText(ctx, 'Este recibo constituye soporte del pago indicado y queda registrado en el historial de la propuesta.', 620, 1585, { font:'21px Arial', color:'#64748b', align:'center', maxWidth:1000 });
    canvasText(ctx, 'ARTÉA STUDIO · Superficies con carácter', 620, 1640, { font:'bold 23px Arial', color:'#8a6428', align:'center' });
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No fue posible crear la imagen del recibo.')), 'image/png', 1));
  }
  function downloadReceiptFile(blob, payment) {
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = receiptFileName(payment); document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
  async function shareWhatsApp(payment) {
    const phone = String(payment.phone || '').replace(/\D/g, '');
    try {
      const blob = await receiptImageBlob(payment);
      const file = new File([blob], receiptFileName(payment), { type:'image/png' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files:[file] }))) {
        await navigator.share({ title:`Recibo ${payment.receiptCode} · ARTÉA STUDIO`, text:shareText(payment), files:[file] });
        return;
      }
      downloadReceiptFile(blob, payment);
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(shareText(payment) + '\n\nEl recibo fue descargado. Adjúntalo a este mensaje.')}`, '_blank', 'noopener');
      alert('El recibo se descargó como imagen. WhatsApp se abrirá con el mensaje preparado; adjunta la imagen descargada antes de enviarlo.');
    } catch (error) {
      if (error?.name === 'AbortError') return;
      alert(`No fue posible compartir el recibo: ${error.message}`);
    }
  }
  function shareEmail(payment) {
    window.ARTEA_GMAIL.send({
      to: (payment.email || '').trim(),
      subject: `Recibo ${payment.receiptCode} · ARTÉA STUDIO`,
      body: shareText(payment) + '\n\nAdjuntamos el recibo en PDF.',
      filename: receiptFileName(payment, 'pdf'),
      makeAttachment: async () => window.ARTEA_GMAIL.receiptPdf(await receiptImageBlob(payment))
    }).catch(error => alert(error.message));
  }
  async function voidPayment(payment) {
    const reason = prompt(`Motivo para anular ${payment.receiptCode} (por ejemplo: pago no realizado):`);
    if (!reason?.trim()) return;
    const lastPayment = !state.payments.some(p => p.quoteId === payment.quoteId && p.id !== payment.id && p.status !== 'void');
    const cancelled = lastPayment && confirm('¿Se canceló también el trabajo? Aceptar: No concretada. Cancelar: Pendiente.');
    if (!confirm('El pago dejará de contar como cobrado. El recibo quedará ANULADO para conservar el registro. ¿Continuar?')) return;
    try {
      await api({ method: 'PATCH', headers: { 'content-type':'application/json' }, body: JSON.stringify({ action:'void', paymentId: payment.id, reason, outcome:cancelled ? 'cancelled' : 'not-paid' }) });
      await load();
    } catch (error) { alert(error.message); }
  }
  function installNavButton() {
    const nav = document.querySelector('.sidebar nav');
    if (!nav || nav.querySelector('.payments-nav-button')) return;
    const button = el('button', { type:'button', class:'payments-nav-button', onClick:open });
    button.innerHTML = '<span aria-hidden="true">＄</span> Pagos y recibos';
    nav.append(button);
    const report = el('button', { type:'button', class:'payments-nav-button', onClick:openReport });
    report.innerHTML = '<span aria-hidden="true">▤</span> Reporte de ventas';
    nav.append(report);
  }
  function showLogin() {
    if (!window.ARTEA_CLOUD?.enabled || window.ARTEA_CLOUD.currentUser()) return;
    if (document.querySelector('.artea-login-overlay')) return;
    const overlay = el('div', { class:'artea-login-overlay' });
    overlay.innerHTML = `<form class="artea-login-card"><img src="./artea-logo-client.png" alt="ARTÉA"><small>COTIZADOR V109 EN LÍNEA</small><h1>Acceso privado</h1><p>Ingresa con tu correo y contraseña de ARTÉA.</p><label>Correo<input name="email" type="email" autocomplete="username" required></label><label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><label class="show-password"><input name="showPassword" type="checkbox"> Mostrar contraseña</label><button type="submit">Entrar</button><div class="login-error"></div></form>`;
    overlay.querySelector('[name="showPassword"]').addEventListener('change', event => {
      overlay.querySelector('[name="password"]').type = event.currentTarget.checked ? 'text' : 'password';
    });
    overlay.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault(); const form = event.currentTarget, button = form.querySelector('button'), error = form.querySelector('.login-error');
      button.disabled = true; button.textContent = 'Entrando…'; error.textContent = '';
      try { await window.ARTEA_CLOUD.signIn(form.email.value, form.password.value); location.reload(); }
      catch (e) { error.textContent = e.message; button.disabled = false; button.textContent = 'Entrar'; }
    });
    document.body.append(overlay);
  }
  function installUserChip() {
    const user = window.ARTEA_CLOUD?.currentUser();
    if (!user || document.querySelector('.artea-user-chip')) return;
    const host = document.querySelector('.sidebar-summary') || document.querySelector('.sidebar');
    const chip = el('div', { class:'artea-user-chip' });
    chip.innerHTML = `<small>Sesión en línea</small><strong>${esc(user.email || 'Usuario')}</strong><button type="button" data-cloud-action="migrate">Importar datos locales</button><button type="button" data-cloud-action="logout">Salir</button>`;
    chip.querySelector('[data-cloud-action="logout"]').addEventListener('click', window.ARTEA_CLOUD.signOut);
    chip.querySelector('[data-cloud-action="migrate"]').addEventListener('click', async () => {
      if (!confirm('Esta operación copiará a la nube las cotizaciones y abonos guardados en este navegador. Solo debe hacerse una vez y cuando la nube esté vacía. ¿Continuar?')) return;
      try { await window.ARTEA_CLOUD.migrateLocal(); alert('Datos locales importados correctamente. La aplicación se actualizará.'); location.reload(); }
      catch (error) { alert(error.message); }
    });
    host.append(chip);
  }
  document.addEventListener('DOMContentLoaded', () => {
    installNavButton(); showLogin(); installUserChip();
    new MutationObserver(() => { installNavButton(); showLogin(); installUserChip(); }).observe(document.body, { childList:true, subtree:true });
  });
})();
