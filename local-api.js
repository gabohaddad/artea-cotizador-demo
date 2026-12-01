/* ARTEA Cotizador v74 recovered edition: local /api/quotes compatibility layer.
   Stores draft, sequence and finalized history in this browser's localStorage.
   No pricing/calculation logic is changed here. */
(() => {
  'use strict';
  const nativeFetch = window.fetch.bind(window);
  const STORAGE_KEY = 'artea-demo-quotes-v1';
  const APP_REVISION = 'artea-reviewed-v82';

  const now = () => new Date().toISOString();
  const clone = (v) => v == null ? v : JSON.parse(JSON.stringify(v));
  const uid = () => 'q-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);

  function blankDB() {
    return { version: 2, nextQuoteNumber: 100, draft: null, drafts: [], history: [] };
  }
  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return blankDB();
      const db = JSON.parse(raw);
      const activeDraft = db.draft || null;
      const drafts = Array.isArray(db.drafts) ? db.drafts : [];
      if (activeDraft && !drafts.some(d => d.id === activeDraft.id)) {
        activeDraft.id = activeDraft.id || uid();
        drafts.unshift(activeDraft);
      }
      return {
        version: 2,
        nextQuoteNumber: Math.max(1, Math.trunc(Number(db.nextQuoteNumber) || 100)),
        draft: activeDraft,
        drafts,
        history: Array.isArray(db.history) ? db.history : []
      };
    } catch (_) { return blankDB(); }
  }
  function saveDB(db) { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
  function json(data, status = 200) {
    return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  async function bodyJSON(init) {
    try { return init && init.body ? JSON.parse(init.body) : {}; } catch (_) { return {}; }
  }
  function summaryFromSnapshot(snapshot, meta = {}) {
    const quoteNumber = Math.max(1, Math.trunc(Number(meta.quoteNumber) || 100));
    const revisionNumber = Math.max(0, Math.trunc(Number(meta.revisionNumber ?? snapshot.revisionNumber) || 0));
    const revisionOfQuoteNumber = revisionNumber > 0
      ? Math.max(1, Math.trunc(Number(meta.revisionOfQuoteNumber ?? snapshot.revisionOfQuoteNumber ?? quoteNumber) || quoteNumber))
      : null;
    const ts = meta.finalizedAt || now();
    return {
      id: meta.id || uid(),
      quoteNumber,
      revisionNumber,
      revisionOfQuoteNumber,
      client: String(snapshot.client || ''),
      project: String(snapshot.project || ''),
      location: String(snapshot.location || ''),
      phone: String(snapshot.phone || ''),
      email: String(snapshot.email || ''),
      subtotal: Number(snapshot.subtotal || 0),
      discount: Number(snapshot.customerDiscount || 0),
      appliedDiscount: Number(snapshot.appliedDiscount || 0),
      netSale: Number(snapshot.netSale || 0),
      totalEstimatedCost: Number(snapshot.totalEstimatedCost || 0),
      totalSalesCommission: Number(snapshot.totalSalesCommission || 0),
      grossProfit: Number(snapshot.grossProfit || 0),
      protectedProfit: Number(snapshot.protectedProfit || 0),
      protectedMargin: Number(snapshot.protectedMargin || 0),
      commercialStatus: meta.commercialStatus || 'pending',
      commercialStatusAt: meta.commercialStatusAt || null,
      lostReason: meta.lostReason || '',
      finalizedAt: ts,
      updatedAt: meta.updatedAt || ts,
      snapshot: clone(snapshot)
    };
  }

  async function localQuotes(url, init = {}) {
    const method = String(init.method || 'GET').toUpperCase();
    const db = loadDB();
    const u = new URL(url, window.location.href);
    const quoteId = u.searchParams.get('quoteId');

    if (method === 'GET') {
      let repaired = false;
      let payments = [];
      try { payments = JSON.parse(localStorage.getItem('artea-demo-payments-v1') || '{}').payments || []; } catch (_) {}
      for (const quote of db.history) {
        const quotePayments = payments.filter(p => p.quoteId === quote.id);
        if (quote.commercialStatus === 'won' && quotePayments.length && !quotePayments.some(p => p.status !== 'void')) {
          quote.commercialStatus = 'pending'; quote.commercialStatusAt = now(); quote.autoWonFromPayment = false; quote.lostReason = ''; quote.updatedAt = now(); repaired = true;
        }
        if (quote.commercialStatus === 'won' || quote.commercialStatus === 'lost') continue;
        const first = payments.filter(p => p.quoteId === quote.id && p.status !== 'void').sort((a,b) => String(a.createdAt || a.paymentDate).localeCompare(String(b.createdAt || b.paymentDate)))[0];
        if (!first) continue;
        quote.commercialStatus = 'won';
        quote.commercialStatusAt = first.createdAt || `${first.paymentDate}T12:00:00Z`;
        quote.autoWonFromPayment = true;
        quote.lostReason = '';
        quote.updatedAt = now();
        repaired = true;
      }
      if (repaired) saveDB(db);
      if (quoteId) {
        const hit = db.history.find(q => q.id === quoteId);
        return hit ? json(clone(hit)) : json({ error: 'Propuesta no encontrada.' }, 404);
      }
      return json({ nextQuoteNumber: db.nextQuoteNumber, draft: clone(db.draft), drafts: clone(db.drafts), history: clone(db.history) });
    }

    if (method === 'PUT') {
      const snapshot = await bodyJSON(init);
      snapshot.appDataRevision = snapshot.appDataRevision || APP_REVISION;
      const draftId = db.draft?.id || snapshot.draftId || uid();
      snapshot.draftId = draftId;
      const savedDraft = { id: draftId, snapshot: clone(snapshot), updatedAt: now() };
      const existingIndex = db.drafts.findIndex(d => d.id === draftId);
      if (existingIndex >= 0) db.drafts[existingIndex] = savedDraft;
      else db.drafts.unshift(savedDraft);
      db.draft = savedDraft;
      saveDB(db);
      return json({ ok: true, draft: clone(savedDraft), drafts: clone(db.drafts), updatedAt: db.draft.updatedAt });
    }

    if (method === 'DELETE') {
      if (db.draft?.id) db.drafts = db.drafts.filter(d => d.id !== db.draft.id);
      db.draft = null;
      saveDB(db);
      return json({ ok: true, drafts: clone(db.drafts) });
    }

    if (method === 'PATCH') {
      const payload = await bodyJSON(init);
      const action = payload.action;

      if (action === 'sequence') {
        db.nextQuoteNumber = Math.max(1, Math.trunc(Number(payload.nextQuoteNumber) || db.nextQuoteNumber));
        saveDB(db);
        return json({ ok: true, nextQuoteNumber: db.nextQuoteNumber });
      }

      if (action === 'finalize') {
        if (!db.draft || !db.draft.snapshot) return json({ error: 'No hay borrador para finalizar.' }, 400);
        const snapshot = clone(db.draft.snapshot);
        const isRevision = Number(snapshot.revisionNumber || 0) > 0;
        const quoteNumber = isRevision
          ? Math.max(1, Math.trunc(Number(snapshot.revisionOfQuoteNumber) || db.nextQuoteNumber))
          : db.nextQuoteNumber;
        const entry = summaryFromSnapshot(snapshot, {
          quoteNumber,
          revisionNumber: Number(snapshot.revisionNumber || 0),
          revisionOfQuoteNumber: snapshot.revisionOfQuoteNumber || null
        });
        db.history.unshift(entry);
        if (!isRevision) db.nextQuoteNumber += 1;
        if (db.draft?.id) db.drafts = db.drafts.filter(d => d.id !== db.draft.id);
        db.draft = null;
        saveDB(db);
        return json({ ok: true, quote: clone(entry), nextQuoteNumber: db.nextQuoteNumber });
      }

      if (action === 'open-draft') {
        const selected = db.drafts.find(d => d.id === payload.draftId);
        if (!selected) return json({ error: 'Borrador no encontrado.' }, 404);
        db.draft = clone(selected);
        saveDB(db);
        return json({ ok: true, draft: clone(db.draft) });
      }

      if (action === 'new-draft') {
        db.draft = null;
        saveDB(db);
        return json({ ok: true, drafts: clone(db.drafts) });
      }

      if (action === 'delete-draft') {
        const before = db.drafts.length;
        db.drafts = db.drafts.filter(d => d.id !== payload.draftId);
        if (db.draft?.id === payload.draftId) db.draft = null;
        if (db.drafts.length === before) return json({ error: 'Borrador no encontrado.' }, 404);
        saveDB(db);
        return json({ ok: true, drafts: clone(db.drafts) });
      }

      if (action === 'commercial-status') {
        const idx = db.history.findIndex(q => q.id === payload.quoteId);
        if (idx < 0) return json({ error: 'Propuesta no encontrada.' }, 404);
        const ts = now();
        db.history[idx].commercialStatus = ['pending','won','lost'].includes(payload.commercialStatus) ? payload.commercialStatus : 'pending';
        db.history[idx].commercialStatusAt = payload.commercialStatus === 'won' && /^\d{4}-\d{2}-\d{2}T/.test(String(payload.commercialStatusAt || '')) ? payload.commercialStatusAt : ts;
        db.history[idx].autoWonFromPayment = payload.autoWonFromPayment === true;
        db.history[idx].updatedAt = ts;
        db.history[idx].lostReason = String(payload.lostReason || '');
        saveDB(db);
        return json({
          commercialStatus: db.history[idx].commercialStatus,
          commercialStatusAt: db.history[idx].commercialStatusAt,
          lostReason: db.history[idx].lostReason
        });
      }

      if (action === 'actual-costs') {
        const quote=db.history.find(q=>q.id===payload.quoteId);
        if (!quote) return json({error:'Propuesta no encontrada.'},404);
        const fields=['materials','labor','other','common','commission'];
        if (!payload.actualCosts || fields.some(key=>!Number.isFinite(Number(payload.actualCosts[key])) || Number(payload.actualCosts[key])<0 || Number(payload.actualCosts[key])>1000000000)) return json({error:'Costos inválidos.'},400);
        quote.actualCosts=Object.fromEntries(fields.map(key=>[key,Math.round(Number(payload.actualCosts[key])*100)/100]));
        quote.actualCostsUpdatedAt=now();
        saveDB(db);
        return json({ok:true,actualCosts:quote.actualCosts,actualCostsUpdatedAt:quote.actualCostsUpdatedAt});
      }

      if (action === 'actual-detail') {
        const quote=db.history.find(q=>q.id===payload.quoteId);
        if (!quote) return json({error:'Propuesta no encontrada.'},404);
        const detail=payload.actualDetail;
        const original=quote.snapshot?.items||[];
        const valid=x=>Number.isFinite(Number(x))&&Number(x)>=0&&Number(x)<=1000000000;
        if (!detail || !Array.isArray(detail.items) || detail.items.length!==original.length || !valid(detail.common)||!valid(detail.commission) || detail.items.some((item,index)=>item.id!==original[index].id || !['turnkey','fixed','product'].includes(item.kind) || item.kind!==original[index].kind || !valid(item.area)||!valid(item.productCost)||!valid(item.fixedMaterial)||!valid(item.laborRate)||!valid(item.laborDays)||!valid(item.laborWorkers)||!valid(item.dailyRate)||!valid(item.fixedLabor)||!valid(item.other)||!['m2','day'].includes(item.laborMode)||!Array.isArray(item.materials)||item.materials.length!==(original[index].kind==='turnkey'?(original[index].materials||[]).length:0)||item.materials.some((m,i)=>m.id!==original[index].materials[i].id||!valid(m.costPerM2)))) return json({error:'Detalle de costos inválido.'},400);
        quote.actualDetail=clone(detail);quote.actualCostsUpdatedAt=now();saveDB(db);
        return json({ok:true,actualDetail:quote.actualDetail,actualCostsUpdatedAt:quote.actualCostsUpdatedAt});
      }

      if (action === 'duplicate-revision') {
        const original = db.history.find(q => q.id === payload.quoteId);
        if (!original) return json({ error: 'Propuesta no encontrada.' }, 404);
        const baseNumber = original.revisionNumber > 0
          ? (original.revisionOfQuoteNumber || original.quoteNumber)
          : original.quoteNumber;
        const maxRevision = db.history
          .filter(q => q.quoteNumber === baseNumber || q.revisionOfQuoteNumber === baseNumber)
          .reduce((m, q) => Math.max(m, Number(q.revisionNumber || 0)), 0);
        const snapshot = clone(original.snapshot || {});
        snapshot.appDataRevision = APP_REVISION;
        snapshot.revisionOfQuoteNumber = baseNumber;
        snapshot.revisionNumber = maxRevision + 1;
        const draftId = uid();
        snapshot.draftId = draftId;
        db.draft = { id: draftId, snapshot, updatedAt: now(), sourceQuoteId: original.id };
        db.drafts.unshift(db.draft);
        saveDB(db);
        return json({ ok: true, revisionNumber: snapshot.revisionNumber, revisionOfQuoteNumber: baseNumber });
      }

      return json({ error: 'Acción no reconocida.' }, 400);
    }

    return json({ error: 'Método no permitido.' }, 405);
  }

  window.fetch = function(input, init) {
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    let path = raw;
    try { path = new URL(raw, window.location.href).pathname + new URL(raw, window.location.href).search; } catch (_) {}
    if (path === '/api/quotes' || path.startsWith('/api/quotes?')) {
      return localQuotes(raw, init || {});
    }
    return nativeFetch(input, init);
  };

  // Small support hook for future backup/export tools; it does not alter the UI.
  window.ARTEA_LOCAL_DB = {
    export: () => clone(loadDB()),
    clear: () => { localStorage.removeItem(STORAGE_KEY); location.reload(); }
  };

  // V109: carga sincronizada antes de que arranque la interfaz principal.
  const paymentStyles = document.createElement('link');
  paymentStyles.rel = 'stylesheet';
  paymentStyles.href = './payments-v109.css?v=109-cloud-8';
  document.head.appendChild(paymentStyles);
  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = './manifest-v109.json';
  document.head.appendChild(manifest);
  const appleIcon = document.createElement('link');
  appleIcon.rel = 'apple-touch-icon';
  appleIcon.sizes = '180x180';
  appleIcon.href = './apple-touch-icon.png';
  document.head.appendChild(appleIcon);
  document.write('<script src="./cloud-api-v109.js?v=109-cloud-8"><\/script>');
  document.write('<script src="./payments-v109.js?v=109-cloud-8"><\/script>');
})();
