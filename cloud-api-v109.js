/* ARTEA V109 · sincronización opcional con Supabase y API de abonos.
   Si la nube no está configurada, las cotizaciones V108 continúan funcionando
   localmente y el módulo de abonos usa almacenamiento local. */
(() => {
  'use strict';
  const previousFetch = window.fetch.bind(window);
  const cfg = window.ARTEA_CLOUD_CONFIG || {};
  const cloudEnabled = Boolean(cfg.enabled && cfg.supabaseUrl && cfg.anonKey);
  const workspaceId = String(cfg.workspaceId || 'artea-studio');
  const SESSION_KEY = 'artea-demo-unused-cloud-session';
  const LOCAL_PAYMENTS_KEY = 'artea-demo-payments-v1';
  const APP_REVISION = 'artea-reviewed-v82';

  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
  const bodyJSON = async init => {
    try { return init?.body ? JSON.parse(init.body) : {}; } catch { return {}; }
  };
  const blankDB = () => ({
    version: 3,
    nextQuoteNumber: 100,
    nextReceiptNumber: 1,
    draft: null,
    drafts: [],
    history: [],
    payments: []
  });
  const normalizeDB = raw => {
    const base = blankDB();
    const db = raw && typeof raw === 'object' ? raw : {};
    return {
      ...base,
      ...db,
      version: 3,
      nextQuoteNumber: Math.max(1, Math.trunc(Number(db.nextQuoteNumber) || 100)),
      nextReceiptNumber: Math.max(1, Math.trunc(Number(db.nextReceiptNumber) || 1)),
      draft: db.draft || null,
      drafts: Array.isArray(db.drafts) ? db.drafts : [],
      history: Array.isArray(db.history) ? db.history : [],
      payments: Array.isArray(db.payments) ? db.payments : []
    };
  };
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  }
  function saveSession(session) {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }
  function sessionValid(session) {
    return Boolean(session?.access_token && Number(session.expires_at || 0) > Date.now() / 1000 + 30);
  }
  async function authRequest(path, options = {}) {
    return previousFetch(`${String(cfg.supabaseUrl).replace(/\/$/, '')}/auth/v1${path}`, {
      ...options,
      headers: {
        apikey: cfg.anonKey,
        'content-type': 'application/json',
        ...(options.headers || {})
      }
    });
  }
  async function signIn(email, password) {
    if (!cloudEnabled) throw new Error('La nube todavía no está configurada.');
    const response = await authRequest('/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email, password })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error_description || data.msg || 'No fue posible iniciar sesión.');
    const session = { ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) };
    saveSession(session);
    return session;
  }
  async function refreshSession() {
    const current = loadSession();
    if (!current?.refresh_token) return null;
    const response = await authRequest('/token?grant_type=refresh_token', {
      method: 'POST', body: JSON.stringify({ refresh_token: current.refresh_token })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { saveSession(null); return null; }
    const session = { ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) };
    saveSession(session);
    return session;
  }
  async function getSession() {
    const current = loadSession();
    if (sessionValid(current)) return current;
    return refreshSession();
  }
  function signOut() { saveSession(null); location.reload(); }
  async function rest(path, options = {}) {
    const session = await getSession();
    if (!session) return json({ error: 'Debes iniciar sesión.' }, 401);
    return previousFetch(`${String(cfg.supabaseUrl).replace(/\/$/, '')}/rest/v1${path}`, {
      ...options,
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.access_token}`,
        'content-type': 'application/json',
        ...(options.headers || {})
      }
    });
  }
  async function loadCloudDB() {
    const query = `/artea_app_state?workspace_id=eq.${encodeURIComponent(workspaceId)}&select=data`;
    const response = await rest(query, { cache: 'no-store' });
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || 'No se pudo leer la información en línea.');
    const rows = await response.json();
    return normalizeDB(rows?.[0]?.data);
  }
  async function saveCloudDB(db) {
    const session = await getSession();
    if (!session) throw new Error('Debes iniciar sesión.');
    const response = await rest('/artea_app_state?on_conflict=workspace_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        workspace_id: workspaceId,
        data: normalizeDB(db),
        updated_at: now(),
        updated_by: session.user?.id || null
      })
    });
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || 'No se pudo guardar en línea.');
  }
  function loadLocalPayments() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_PAYMENTS_KEY) || '{}');
      return { nextReceiptNumber: Math.max(1, Number(raw.nextReceiptNumber) || 1), payments: Array.isArray(raw.payments) ? raw.payments : [] };
    } catch { return { nextReceiptNumber: 1, payments: [] }; }
  }
  function saveLocalPayments(data) { localStorage.setItem(LOCAL_PAYMENTS_KEY, JSON.stringify(data)); }
  function localQuotes() {
    try { return window.ARTEA_LOCAL_DB?.export?.().history || []; } catch { return []; }
  }
  function quoteTotal(quote) {
    const snapshot = quote?.snapshot || {};
    const net = Number(snapshot.netSale ?? quote?.netSale ?? 0);
    return Number((net + (snapshot.applyItbms === false ? 0 : net * 0.07)).toFixed(2));
  }
  function paidForQuote(payments, quoteId) {
    return payments.filter(p => p.quoteId === quoteId && p.status !== 'void').reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }
  function receiptCode(number) {
    const year = new Date().getFullYear();
    return `REC-${year}-${String(number).padStart(4, '0')}`;
  }
  function summaryFromSnapshot(snapshot, meta = {}) {
    const quoteNumber = Math.max(1, Math.trunc(Number(meta.quoteNumber) || 100));
    const revisionNumber = Math.max(0, Math.trunc(Number(meta.revisionNumber ?? snapshot.revisionNumber) || 0));
    const revisionOfQuoteNumber = revisionNumber > 0 ? Math.max(1, Math.trunc(Number(meta.revisionOfQuoteNumber ?? snapshot.revisionOfQuoteNumber ?? quoteNumber) || quoteNumber)) : null;
    const ts = meta.finalizedAt || now();
    return {
      id: meta.id || uid('q'), quoteNumber, revisionNumber, revisionOfQuoteNumber,
      client: String(snapshot.client || ''), project: String(snapshot.project || ''),
      location: String(snapshot.location || ''), phone: String(snapshot.phone || ''), email: String(snapshot.email || ''),
      subtotal: Number(snapshot.subtotal || 0), discount: Number(snapshot.customerDiscount || 0),
      appliedDiscount: Number(snapshot.appliedDiscount || 0), netSale: Number(snapshot.netSale || 0),
      totalEstimatedCost: Number(snapshot.totalEstimatedCost || 0), totalSalesCommission: Number(snapshot.totalSalesCommission || 0),
      grossProfit: Number(snapshot.grossProfit || 0), protectedProfit: Number(snapshot.protectedProfit || 0),
      protectedMargin: Number(snapshot.protectedMargin || 0), commercialStatus: meta.commercialStatus || 'pending',
      commercialStatusAt: meta.commercialStatusAt || null, lostReason: meta.lostReason || '', finalizedAt: ts,
      updatedAt: meta.updatedAt || ts, snapshot: clone(snapshot)
    };
  }
  async function handleCloudQuotes(url, init = {}) {
    const method = String(init.method || 'GET').toUpperCase();
    const db = await loadCloudDB();
    const u = new URL(url, location.href);
    const quoteId = u.searchParams.get('quoteId');
    if (method === 'GET') {
      let repaired = false;
      for (const quote of db.history) {
        const quotePayments = db.payments.filter(p => p.quoteId === quote.id);
        if (quote.commercialStatus === 'won' && quotePayments.length && !quotePayments.some(p => p.status !== 'void')) {
          quote.commercialStatus = 'pending'; quote.commercialStatusAt = now(); quote.autoWonFromPayment = false; quote.lostReason = ''; quote.updatedAt = now(); repaired = true;
        }
        if (quote.commercialStatus === 'lost') continue;
        const first = db.payments.filter(p => p.quoteId === quote.id && p.status !== 'void').sort((a,b) => String(a.paymentDate || a.createdAt).localeCompare(String(b.paymentDate || b.createdAt)))[0];
        if (!first) continue;
        quote.commercialStatus = 'won';
        quote.commercialStatusAt = first.paymentDate ? `${first.paymentDate}T12:00:00Z` : first.createdAt;
        quote.autoWonFromPayment = true;
        quote.lostReason = '';
        quote.updatedAt = now();
        repaired = true;
      }
      if (repaired) await saveCloudDB(db);
      if (quoteId) {
        const hit = db.history.find(q => q.id === quoteId);
        return hit ? json(clone(hit)) : json({ error: 'Propuesta no encontrada.' }, 404);
      }
      return json({ nextQuoteNumber: db.nextQuoteNumber, draft: clone(db.draft), drafts: clone(db.drafts), history: clone(db.history) });
    }
    if (method === 'PUT') {
      const snapshot = await bodyJSON(init);
      snapshot.appDataRevision = snapshot.appDataRevision || APP_REVISION;
      const draftId = db.draft?.id || snapshot.draftId || uid('q');
      snapshot.draftId = draftId;
      const savedDraft = { id: draftId, snapshot: clone(snapshot), updatedAt: now() };
      const index = db.drafts.findIndex(d => d.id === draftId);
      if (index >= 0) db.drafts[index] = savedDraft; else db.drafts.unshift(savedDraft);
      db.draft = savedDraft;
      await saveCloudDB(db);
      return json({ ok: true, draft: clone(savedDraft), drafts: clone(db.drafts), updatedAt: savedDraft.updatedAt });
    }
    if (method === 'DELETE') {
      if (db.draft?.id) db.drafts = db.drafts.filter(d => d.id !== db.draft.id);
      db.draft = null;
      await saveCloudDB(db);
      return json({ ok: true, drafts: clone(db.drafts) });
    }
    if (method !== 'PATCH') return json({ error: 'Método no permitido.' }, 405);
    const payload = await bodyJSON(init);
    if (payload.action === 'sequence') db.nextQuoteNumber = Math.max(1, Math.trunc(Number(payload.nextQuoteNumber) || db.nextQuoteNumber));
    else if (payload.action === 'finalize') {
      if (!db.draft?.snapshot) return json({ error: 'No hay borrador para finalizar.' }, 400);
      const snapshot = clone(db.draft.snapshot);
      const isRevision = Number(snapshot.revisionNumber || 0) > 0;
      const quoteNumber = isRevision ? Math.max(1, Math.trunc(Number(snapshot.revisionOfQuoteNumber) || db.nextQuoteNumber)) : db.nextQuoteNumber;
      const entry = summaryFromSnapshot(snapshot, { quoteNumber, revisionNumber: Number(snapshot.revisionNumber || 0), revisionOfQuoteNumber: snapshot.revisionOfQuoteNumber || null });
      db.history.unshift(entry);
      if (!isRevision) db.nextQuoteNumber += 1;
      if (db.draft?.id) db.drafts = db.drafts.filter(d => d.id !== db.draft.id);
      db.draft = null;
      await saveCloudDB(db);
      return json({ ok: true, quote: clone(entry), nextQuoteNumber: db.nextQuoteNumber });
    } else if (payload.action === 'open-draft') {
      const selected = db.drafts.find(d => d.id === payload.draftId);
      if (!selected) return json({ error: 'Borrador no encontrado.' }, 404);
      db.draft = clone(selected);
    } else if (payload.action === 'new-draft') db.draft = null;
    else if (payload.action === 'delete-draft') {
      const before = db.drafts.length;
      db.drafts = db.drafts.filter(d => d.id !== payload.draftId);
      if (db.draft?.id === payload.draftId) db.draft = null;
      if (before === db.drafts.length) return json({ error: 'Borrador no encontrado.' }, 404);
    } else if (payload.action === 'commercial-status') {
      const index = db.history.findIndex(q => q.id === payload.quoteId);
      if (index < 0) return json({ error: 'Propuesta no encontrada.' }, 404);
      db.history[index].commercialStatus = ['pending', 'won', 'lost'].includes(payload.commercialStatus) ? payload.commercialStatus : 'pending';
      db.history[index].commercialStatusAt = now();
      db.history[index].autoWonFromPayment = false;
      db.history[index].updatedAt = now();
      db.history[index].lostReason = String(payload.lostReason || '');
    } else if (payload.action === 'actual-costs') {
      const quote=db.history.find(q=>q.id===payload.quoteId);
      if (!quote) return json({error:'Propuesta no encontrada.'},404);
      const fields=['materials','labor','other','common','commission'];
      if (!payload.actualCosts || fields.some(key=>!Number.isFinite(Number(payload.actualCosts[key])) || Number(payload.actualCosts[key])<0 || Number(payload.actualCosts[key])>1000000000)) return json({error:'Costos inválidos.'},400);
      quote.actualCosts=Object.fromEntries(fields.map(key=>[key,Math.round(Number(payload.actualCosts[key])*100)/100]));
      quote.actualCostsUpdatedAt=now();
    } else if (payload.action === 'actual-detail') {
      const quote=db.history.find(q=>q.id===payload.quoteId);
      if (!quote) return json({error:'Propuesta no encontrada.'},404);
      const detail=payload.actualDetail;
      const original=quote.snapshot?.items||[];
      const valid=x=>Number.isFinite(Number(x))&&Number(x)>=0&&Number(x)<=1000000000;
      if (!detail || !Array.isArray(detail.items) || detail.items.length!==original.length || !valid(detail.common)||!valid(detail.commission) || detail.items.some((item,index)=>item.id!==original[index].id || !['turnkey','fixed','product'].includes(item.kind) || item.kind!==original[index].kind || !valid(item.area)||!valid(item.productCost)||!valid(item.fixedMaterial)||!valid(item.laborRate)||!valid(item.laborDays)||!valid(item.laborWorkers)||!valid(item.dailyRate)||!valid(item.fixedLabor)||!valid(item.other)||!['m2','day'].includes(item.laborMode)||!Array.isArray(item.materials)||item.materials.length!==(original[index].kind==='turnkey'?(original[index].materials||[]).length:0)||item.materials.some((m,i)=>m.id!==original[index].materials[i].id||!valid(m.costPerM2)))) return json({error:'Detalle de costos inválido.'},400);
      quote.actualDetail=clone(detail);quote.actualCostsUpdatedAt=now();
    } else if (payload.action === 'duplicate-revision') {
      const original = db.history.find(q => q.id === payload.quoteId);
      if (!original) return json({ error: 'Propuesta no encontrada.' }, 404);
      const baseNumber = original.revisionNumber > 0 ? (original.revisionOfQuoteNumber || original.quoteNumber) : original.quoteNumber;
      const maxRevision = db.history.filter(q => q.quoteNumber === baseNumber || q.revisionOfQuoteNumber === baseNumber).reduce((m, q) => Math.max(m, Number(q.revisionNumber || 0)), 0);
      const snapshot = clone(original.snapshot || {});
      snapshot.appDataRevision = APP_REVISION;
      snapshot.revisionOfQuoteNumber = baseNumber;
      snapshot.revisionNumber = maxRevision + 1;
      const draftId = uid('q');
      snapshot.draftId = draftId;
      db.draft = { id: draftId, snapshot, updatedAt: now(), sourceQuoteId: original.id };
      db.drafts.unshift(db.draft);
    } else return json({ error: 'Acción no reconocida.' }, 400);
    await saveCloudDB(db);
    return json({ ok: true, nextQuoteNumber: db.nextQuoteNumber, draft: clone(db.draft), drafts: clone(db.drafts), history: clone(db.history) });
  }
  async function handlePayments(url, init = {}) {
    const method = String(init.method || 'GET').toUpperCase();
    const cloudDB = cloudEnabled ? await loadCloudDB() : null;
    const local = cloudEnabled ? null : loadLocalPayments();
    const history = cloudEnabled ? cloudDB.history : localQuotes();
    const payments = cloudEnabled ? cloudDB.payments : local.payments;
    // Un abono vigente prueba que la propuesta se concretó. Reparar también registros anteriores.
    async function markWon(quote, closedAt) {
      if (!quote || quote.commercialStatus === 'lost' || (quote.commercialStatus === 'won' && quote.commercialStatusAt === closedAt)) return;
      if (cloudEnabled) {
        quote.commercialStatus = 'won'; quote.commercialStatusAt = closedAt; quote.autoWonFromPayment = true; quote.updatedAt = now(); quote.lostReason = '';
      } else {
        const response = await previousFetch('/api/quotes', { method:'PATCH', headers:{'content-type':'application/json'}, body:JSON.stringify({ action:'commercial-status', quoteId:quote.id, commercialStatus:'won', commercialStatusAt:closedAt, autoWonFromPayment:true }) });
        if (!response.ok) throw new Error('El abono existe, pero no se pudo actualizar el estado comercial.');
        quote.commercialStatus = 'won'; quote.commercialStatusAt = closedAt; quote.autoWonFromPayment = true; quote.lostReason = '';
      }
    }
    if (method === 'GET') {
      let changed = false;
      for (const quote of history) {
        const quotePayments = payments.filter(p => p.quoteId === quote.id);
        if (quote.commercialStatus === 'won' && quotePayments.length && !quotePayments.some(p => p.status !== 'void')) {
          if (cloudEnabled) { quote.commercialStatus = 'pending'; quote.commercialStatusAt = now(); quote.autoWonFromPayment = false; quote.lostReason = ''; quote.updatedAt = now(); }
          else {
            const response = await previousFetch('/api/quotes', { method:'PATCH', headers:{'content-type':'application/json'}, body:JSON.stringify({ action:'commercial-status', quoteId:quote.id, commercialStatus:'pending' }) });
            if (!response.ok) throw new Error('No se pudo corregir el estado comercial.');
            quote.commercialStatus = 'pending';
          }
          changed = true;
        }
        if (quote.commercialStatus === 'lost') continue;
        const first = payments.filter(p => p.quoteId === quote.id && p.status !== 'void').sort((a,b) => String(a.paymentDate || a.createdAt).localeCompare(String(b.paymentDate || b.createdAt)))[0];
        if (first) { await markWon(quote, first.paymentDate ? `${first.paymentDate}T12:00:00Z` : first.createdAt); changed = true; }
      }
      if (changed && cloudEnabled) await saveCloudDB(cloudDB);
      return json({ history: clone(history), payments: clone(payments), nextReceiptNumber: cloudEnabled ? cloudDB.nextReceiptNumber : local.nextReceiptNumber });
    }
    const payload = await bodyJSON(init);
    if (method === 'POST') {
      const quote = history.find(q => q.id === payload.quoteId);
      if (!quote) return json({ error: 'Cotización finalizada no encontrada.' }, 404);
      const amount = Number(payload.amount || 0);
      const total = quoteTotal(quote);
      const paid = paidForQuote(payments, quote.id);
      if (!(amount > 0)) return json({ error: 'El monto debe ser mayor que cero.' }, 400);
      if (amount > total - paid + 0.005) return json({ error: 'El abono supera el saldo pendiente.' }, 400);
      const sequence = cloudEnabled ? cloudDB.nextReceiptNumber : local.nextReceiptNumber;
      const session = loadSession();
      const payment = {
        id: uid('pay'), receiptNumber: sequence, receiptCode: receiptCode(sequence), quoteId: quote.id,
        quoteNumber: quote.quoteNumber, client: quote.client, project: quote.project, phone: quote.phone, email: quote.email,
        quoteTotal: total, amount: Number(amount.toFixed(2)), currency: String(payload.currency || 'USD'),
        paymentDate: String(payload.paymentDate || new Date().toISOString().slice(0, 10)),
        method: String(payload.method || 'Transferencia'), reference: String(payload.reference || ''),
        notes: String(payload.notes || ''), status: 'active', voidReason: '', voidedAt: null,
        createdAt: now(), createdBy: session?.user?.email || String(payload.createdBy || 'Usuario local')
      };
      payments.unshift(payment);
      await markWon(quote, payment.createdAt);
      if (cloudEnabled) { cloudDB.payments = payments; cloudDB.nextReceiptNumber += 1; await saveCloudDB(cloudDB); }
      else { local.payments = payments; local.nextReceiptNumber += 1; saveLocalPayments(local); }
      return json({ ok: true, payment: clone(payment), paid: paid + amount, balance: total - paid - amount });
    }
    if (method === 'PATCH' && payload.action === 'void') {
      const payment = payments.find(p => p.id === payload.paymentId);
      if (!payment) return json({ error: 'Recibo no encontrado.' }, 404);
      if (payment.status === 'void') return json({ error: 'El recibo ya está anulado.' }, 400);
      const reason = String(payload.reason || '').trim();
      if (!reason) return json({ error: 'Debes indicar el motivo de anulación.' }, 400);
      payment.status = 'void'; payment.voidReason = reason; payment.voidedAt = now();
      const quote = history.find(q => q.id === payment.quoteId);
      if (quote && !payments.some(p => p.quoteId === quote.id && p.status !== 'void')) {
        const cancelled = payload.outcome === 'cancelled';
        if (cloudEnabled) {
          quote.commercialStatus = cancelled ? 'lost' : 'pending'; quote.commercialStatusAt = now(); quote.autoWonFromPayment = false; quote.lostReason = cancelled ? reason : ''; quote.updatedAt = now();
        } else {
          const response = await previousFetch('/api/quotes', { method:'PATCH', headers:{'content-type':'application/json'}, body:JSON.stringify({ action:'commercial-status', quoteId:quote.id, commercialStatus:cancelled ? 'lost' : 'pending', lostReason:cancelled ? reason : '', autoWonFromPayment:false }) });
          if (!response.ok) return json({ error:'No se pudo actualizar el estado de la cotización. Inténtalo de nuevo.' }, 500);
        }
      }
      if (cloudEnabled) { cloudDB.payments = payments; await saveCloudDB(cloudDB); }
      else { local.payments = payments; saveLocalPayments(local); }
      return json({ ok: true, payment: clone(payment) });
    }
    return json({ error: 'Operación de abonos no reconocida.' }, 400);
  }

  window.fetch = async function(input, init = {}) {
    const raw = typeof input === 'string' ? input : input?.url || '';
    let path = raw;
    try { const u = new URL(raw, location.href); path = u.pathname + u.search; } catch {}
    try {
      if (path === '/api/payments' || path.startsWith('/api/payments?')) return await handlePayments(raw, init);
      if (cloudEnabled && (path === '/api/quotes' || path.startsWith('/api/quotes?'))) return await handleCloudQuotes(raw, init);
    } catch (error) { return json({ error: error.message || 'Error de sincronización.' }, 500); }
    return previousFetch(input, init);
  };

  window.ARTEA_CLOUD = {
    enabled: cloudEnabled,
    signIn,
    signOut,
    getSession,
    currentUser: () => loadSession()?.user || null,
    migrateLocal: async () => {
      if (!cloudEnabled) throw new Error('La nube no está configurada.');
      const localDB = normalizeDB(window.ARTEA_LOCAL_DB?.export?.() || {});
      const cloudDB = await loadCloudDB();
      if (cloudDB.history.length || cloudDB.drafts.length) throw new Error('La nube ya contiene cotizaciones; no se realizó la importación.');
      localDB.payments = loadLocalPayments().payments;
      localDB.nextReceiptNumber = loadLocalPayments().nextReceiptNumber;
      await saveCloudDB(localDB);
      return true;
    }
  };
})();
