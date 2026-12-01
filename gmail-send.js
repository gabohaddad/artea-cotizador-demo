(() => {
  'use strict';
  const ACCOUNT = 'demo@example.com';
  const SCOPE = 'https://www.googleapis.com/auth/gmail.send email';
  let token;
  let expires = 0;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const base64 = bytes => {
    let result = '';
    for (let offset = 0; offset < bytes.length; offset += 8192)
      result += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
    return btoa(result);
  };
  const utf8 = value => new TextEncoder().encode(String(value));
  const header = value => `=?UTF-8?B?${base64(utf8(value))}?=`;
  const isEmail = value => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
  async function authorize() {
    const clientId = window.ARTEA_GMAIL_CLIENT_ID;
    if (!clientId) throw new Error('Falta configurar el ID de cliente de Google para ARTEA. No se ha enviado ningún correo.');
    if (token && Date.now() < expires - 60000) return token;
    if (!window.google?.accounts?.oauth2) throw new Error('No se pudo cargar la autorización de Google. Comprueba la conexión e inténtalo de nuevo.');
    const result = await new Promise((resolve, reject) => {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: clientId, scope: SCOPE,
        callback: response => response.error ? reject(new Error(response.error_description || response.error)) : resolve(response),
        error_callback: response => reject(new Error(response.message || 'Se cerró o bloqueó la autorización de Google.'))
      });
      client.requestAccessToken({ prompt: localStorage.getItem('artea.gmail.send.granted') === '1' ? 'select_account' : 'consent select_account' });
    });
    if (!String(result.scope || '').split(/\s+/).includes('https://www.googleapis.com/auth/gmail.send')) {
      localStorage.removeItem('artea.gmail.send.granted');
      throw new Error('Google no concedió el permiso «Enviar correos en tu nombre». Vuelve a autorizar y marca ese permiso; no se envió ningún correo.');
    }
    const user = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${result.access_token}` }
    });
    const profile = await user.json();
    if (!user.ok || profile.email?.toLowerCase() !== ACCOUNT) {
      google.accounts.oauth2.revoke(result.access_token, () => {});
      throw new Error(`Selecciona ${ACCOUNT} en Google. No se ha enviado ningún correo.`);
    }
    token = result.access_token;
    localStorage.setItem('artea.gmail.send.granted', '1');
    expires = Date.now() + Number(result.expires_in || 3500) * 1000;
    return token;
  }
  async function mimeMessage({to, subject, body, blob, filename}) {
    const boundary = `artea_${crypto.randomUUID().replace(/-/g, '')}`;
    const attachment = base64(new Uint8Array(await blob.arrayBuffer())).match(/.{1,76}/g)?.join('\r\n') || '';
    const encodedBody = base64(utf8(body)).match(/.{1,76}/g)?.join('\r\n') || '';
    const safeFilename = filename.replace(/[\r\n"\\]/g, '_');
    const raw = [
      `From: ARTEA Studio <${ACCOUNT}>`, `To: ${to}`, `Subject: ${header(subject)}`,
      'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${boundary}"`, '',
      `--${boundary}`, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', encodedBody,
      `--${boundary}`, `Content-Type: ${blob.type || 'application/pdf'}; name="${safeFilename}"`,
      `Content-Disposition: attachment; filename="${safeFilename}"`, 'Content-Transfer-Encoding: base64', '', attachment,
      `--${boundary}--`, ''
    ].join('\r\n');
    return base64(utf8(raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function send({to, subject, body, makeAttachment, filename}) {
    const dialog = document.createElement('div');
    dialog.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0009;display:grid;place-items:center;padding:16px';
    dialog.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Revisar envío" style="background:white;color:#18222e;max-width:570px;width:100%;padding:26px;border-radius:12px;font:16px Arial;box-shadow:0 20px 60px #0005"><h2>Revisar correo de ARTEA</h2><p><b>De:</b> ${ACCOUNT}</p><label><b>Para:</b> <input type="email" required value="${escape(to)}" style="width:100%;padding:9px;margin-top:6px"></label><p><b>Asunto:</b> ${escape(subject)}</p><p><b>Adjunto:</b> ${escape(filename)}</p><p style="white-space:pre-wrap">${escape(body)}</p><p class="artea-mail-status" role="status"></p><div style="display:flex;gap:12px;justify-content:flex-end"><button type="button" data-cancel>Cancelar</button><button type="button" data-preview>Ver PDF</button><button type="button" data-send>Autorizar Gmail y enviar</button></div></section>`;
    document.body.append(dialog);
    const status = dialog.querySelector('.artea-mail-status');
    const button = dialog.querySelector('[data-send]');
    let attachment;
    const getAttachment = async () => attachment ||= await makeAttachment();
    dialog.querySelector('[data-cancel]').onclick = () => dialog.remove();
    dialog.querySelector('[data-preview]').onclick = async () => {
      const popup = window.open('', '_blank');
      try {
        status.textContent = 'Preparando el PDF…';
        const blob = await getAttachment();
        if (!(blob instanceof Blob) || !blob.size) throw new Error('El PDF está vacío.');
        const url = URL.createObjectURL(blob);
        if (popup) { popup.location.href = url; setTimeout(() => URL.revokeObjectURL(url), 60000); }
        else { const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
        status.textContent = 'PDF listo para revisar.';
      } catch (error) { popup?.close(); status.textContent = `No se pudo crear el PDF: ${error.message}`; }
    };
    button.onclick = async () => {
      const address = dialog.querySelector('input').value.trim();
      if (!isEmail(address)) { status.textContent = 'Escribe un correo válido.'; return; }
      button.disabled = true;
      try {
        status.textContent = 'Autorizando la cuenta de ARTEA…';
        // Google debe abrir su ventana a partir del clic del usuario.
        const accessToken = await authorize();
        status.textContent = 'Preparando el PDF adjunto…';
        const blob = await getAttachment();
        if (!(blob instanceof Blob) || !blob.size) throw new Error('No se pudo generar el archivo adjunto.');
        const raw = await mimeMessage({to:address, subject, body, blob, filename});
        status.textContent = 'Enviando…';
        const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
          method:'POST', headers:{Authorization:`Bearer ${accessToken}`,'Content-Type':'application/json'}, body:JSON.stringify({raw})
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.id) throw new Error(result.error?.message || 'Gmail no confirmó el envío.');
        status.textContent = `Enviado a ${address} con ${filename}.`;
        button.remove();
      } catch (error) { status.textContent = `No se envió: ${error.message}`; button.disabled = false; }
    };
  }
  async function htmlToPdf(node) {
    if (!window.html2pdf) throw new Error('Falta el generador de PDF.');
    return html2pdf().set({margin:8, filename:'ARTEA.pdf', image:{type:'jpeg',quality:0.96},
      html2canvas:{scale:1.5,useCORS:true,backgroundColor:'#ffffff',scrollY:0},
      jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(node).outputPdf('blob');
  }
  async function receiptPdf(imageBlob) {
    const url = URL.createObjectURL(imageBlob);
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'width:760px;background:white;padding:0;margin:0';
    wrapper.innerHTML = `<img alt="Recibo" style="display:block;width:100%">`;
    wrapper.querySelector('img').src = url;
    try { await wrapper.querySelector('img').decode(); return await htmlToPdf(wrapper); }
    finally { URL.revokeObjectURL(url); }
  }
  // Measure the actual printed layout instead of reserving space by character counts.
  async function paginateQuoteV145(wrapper) {
    const container = wrapper.querySelector('.pdf-pages');
    const pages = container ? Array.from(container.querySelectorAll('.pdf-page')) : [];
    if (!pages.length) return;
    const items = pages.flatMap(page => Array.from(page.querySelectorAll('.pdf-page-item')));
    const finalBlock = container.querySelector('.pdf-final-block');
    const template = pages[0].cloneNode(true);
    template.querySelector('.pdf-page-items').replaceChildren();
    template.querySelector('.pdf-final-block')?.remove();
    container.replaceChildren();
    const mount = document.createElement('div');
    mount.style.cssText = 'position:absolute;left:-10000px;top:0;width:194mm;pointer-events:none';
    document.body.append(mount);
    mount.append(wrapper);
    try {
      if (document.fonts) await document.fonts.ready;
      await Promise.all(Array.from(wrapper.querySelectorAll('img'), img => img.decode().catch(() => {})));
      const newPage = () => {
        const page = template.cloneNode(true);
        container.append(page);
        return page;
      };
      const fits = page => {
        const list = page.querySelector('.pdf-page-items');
        const last = page.querySelector('.pdf-final-block') || list.lastElementChild;
        const footer = page.querySelector('footer');
        // Fixed printable page height, independent of flex expansion from long content.
        const limit = page.getBoundingClientRect().top + parseFloat(getComputedStyle(page).minHeight)
          - (footer ? footer.getBoundingClientRect().height : 0) - 8;
        return !last || last.getBoundingClientRect().bottom <= limit;
      };
      let page = newPage();
      for (const item of items) {
        let list = page.querySelector('.pdf-page-items');
        list.append(item);
        if (!fits(page) && list.children.length > 1) {
          item.remove();
          page = newPage();
          page.querySelector('.pdf-page-items').append(item);
        }
      }
      if (finalBlock) {
        finalBlock.style.marginTop = '0';
        page.insertBefore(finalBlock, page.querySelector('footer'));
        if (!fits(page)) {
          finalBlock.remove();
          page = newPage();
          page.insertBefore(finalBlock, page.querySelector('footer'));
        }
        finalBlock.style.marginTop = 'auto';
      }
      const result = Array.from(container.querySelectorAll('.pdf-page'));
      result.forEach((page, index) => {
        const label = page.querySelector('.pdf-repeated-header small');
        if (label) label.textContent = `Página ${index + 1} de ${result.length}`;
      });
    } finally {
      wrapper.remove();
      mount.remove();
    }
  }
  async function quotePdf() {
    const parts = ['.pdf-pages','.pdf-render-pages'];
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'width:194mm;max-width:194mm;box-sizing:border-box;background:white;color:#1e293b;padding:0;margin:0;font:14px Arial;overflow-wrap:anywhere';
    for (const selector of parts) {
      const element = document.querySelector(selector);
      if (element) {
        const clone = element.cloneNode(true);
        clone.querySelectorAll(`.global-labor-v142`).forEach(node => node.remove());
        wrapper.append(clone);
      }
    }
    if (!wrapper.children.length) throw new Error('La cotización no está lista para crear su PDF.');
    wrapper.querySelectorAll('img').forEach(img => { img.src = new URL(img.getAttribute('src'), location.href).href; });
    const printRules = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.type === CSSRule.MEDIA_RULE && rule.conditionText.trim() === 'print')
            printRules.push(...Array.from(rule.cssRules, child => child.cssText));
        }
      } catch { /* Una hoja externa puede impedir leer sus reglas. */ }
    }
    const style = document.createElement('style');
    style.textContent = printRules.join('\n');
    document.head.append(style);
    try {
      await paginateQuoteV145(wrapper);
      // Explicit proportional sizes: html2canvas does not reliably preserve object-fit.
      for (const img of wrapper.querySelectorAll('.pdf-render-card img')) {
        if (!img.complete) await img.decode().catch(() => {});
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        if (!width || !height) continue;
        const maxWidthMm = 185;
        const maxHeightMm = 91;
        const scale = Math.min(maxWidthMm / width, maxHeightMm / height);
        img.style.width = `${width * scale}mm`;
        img.style.height = `${height * scale}mm`;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '91mm';
        img.style.justifySelf = 'center';
        img.style.alignSelf = 'center';
      }
      return await htmlToPdf(wrapper);
    }
    finally { style.remove(); }
  }
  // V141: generador maestro de cotizaciones. Gmail, descarga/historial y WhatsApp reutilizan este mismo PDF.
  window.ARTEA_PDF = {quotePdf};
  window.ARTEA_GMAIL = {send, receiptPdf, quotePdf};
})();
