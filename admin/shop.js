// Shop admin: orders list and shop settings (WhatsApp number, prices, stock, delivery).
// Talks to /api/admin/shop and /api/admin/orders (shop.js on the server).
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rm = (n) => (n === null || n === undefined ? '—' : `RM ${Number(n).toFixed(2)}`);
  const num = (v) => (String(v).trim() === '' ? null : Number(v));
  const STATUS_STYLE = {
    new: 'bg-red-100 text-red-800', confirmed: 'bg-amber-100 text-amber-900', paid: 'bg-sky-100 text-sky-900',
    delivered: 'bg-emerald-100 text-emerald-900', cancelled: 'bg-slate-200 text-slate-600',
  };
  let data = null; // { shop, products, states }
  let orders = [];
  let statuses = [];

  function toast(msg, ok = true) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = `mb-5 rounded-xl px-4 py-3 font-semibold ${ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.add('hidden'), ok ? 4000 : 9000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function api(path, opts) {
    opts = opts || {};
    const res = await fetch(`/api/admin${path}`, {
      method: opts.method || 'GET',
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      headers: Object.assign({ 'X-Requested-With': 'abp-admin' }, opts.body ? { 'Content-Type': 'application/json' } : {}),
    });
    const out = await res.json().catch(() => ({}));
    if (res.status === 401) { $('#app').classList.add('hidden'); $('#need-login').classList.remove('hidden'); }
    if (!res.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
    return out;
  }

  // ---------- Tabs ----------
  function showTab(name) {
    $$('[data-tab]').forEach((b) => {
      const on = b.dataset.tab === name;
      b.className = `btn ${on ? 'btn-primary' : 'btn-ghost'}`;
      b.setAttribute('aria-selected', String(on));
    });
    $('#tab-orders').classList.toggle('hidden', name !== 'orders');
    $('#tab-settings').classList.toggle('hidden', name !== 'settings');
    history.replaceState(null, '', `#${name}`);
  }
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

  // ---------- Orders ----------
  function waTo(phone, text) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.charAt(0) === '0') d = `6${d}`;
    return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
  }
  function renderOrders() {
    const f = $('#filter').value;
    const list = orders.filter((o) => !f || o.status === f);
    const nNew = orders.filter((o) => o.status === 'new').length;
    const badge = $('#new-count');
    badge.textContent = String(nNew);
    badge.classList.toggle('hidden', !nNew);
    if (!list.length) {
      $('#orders').innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-slate-500">${orders.length ? 'No orders with this status.' : 'No orders yet. They appear here as soon as a customer checks out on the website.'}</div>`;
      return;
    }
    $('#orders').innerHTML = list.map((o) => {
      const c = o.customer || {};
      const when = new Date(o.date).toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' });
      const addr = [c.address, [c.postcode, c.city].filter(Boolean).join(' '), c.state].filter(Boolean).join(', ');
      return `
      <details class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <summary class="p-4 sm:p-5 cursor-pointer flex flex-wrap items-center gap-x-4 gap-y-2">
          <span class="font-display font-bold text-navy-950">${esc(o.id)}</span>
          <span class="rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[o.status] || ''}">${esc(o.status)}</span>
          ${o.wholesale ? '<span class="rounded-full px-3 py-1 text-xs font-bold bg-violet-100 text-violet-900">wholesale</span>' : ''}
          <span class="font-semibold">${esc(c.name)}${c.business ? ` · ${esc(c.business)}` : ''}</span>
          <span class="text-slate-500 text-sm">${esc(when)}</span>
          <span class="ml-auto font-bold">${o.total === null ? 'Quote' : rm(o.total)}${o.deliveryFee === null && o.total !== null ? ' + delivery' : ''}</span>
        </summary>
        <div class="border-t border-slate-100 p-4 sm:p-5 grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <table class="w-full">${(o.items || []).map((it) => `<tr class="border-b border-slate-100"><td class="py-2 pr-2">${esc(it.name)}<div class="text-slate-500">${esc(it.pack)}</div></td><td class="px-2 whitespace-nowrap">× ${it.qty}</td><td class="py-2 text-right whitespace-nowrap">${rm(it.total)}</td></tr>`).join('')}
              <tr><td class="pt-2" colspan="2">Delivery</td><td class="pt-2 text-right">${o.deliveryFee === null ? 'To quote' : rm(o.deliveryFee)}</td></tr>
              <tr class="font-bold"><td colspan="2">Total</td><td class="text-right">${o.total === null ? 'Quote' : rm(o.total)}</td></tr>
            </table>
          </div>
          <div class="space-y-1">
            <p><b>Phone:</b> <a class="underline" href="tel:${esc(c.phone)}">${esc(c.phone)}</a></p>
            <p><b>${esc(o.delivery && o.delivery.label)}</b></p>
            ${addr ? `<p>${esc(addr)}</p>` : ''}
            ${c.note ? `<p><b>Note:</b> ${esc(c.note)}</p>` : ''}
            <div class="flex flex-wrap gap-2 pt-3 items-center">
              <label class="sr-only" for="st-${esc(o.id)}">Status</label>
              <select id="st-${esc(o.id)}" class="field !w-auto" data-status="${esc(o.id)}">${statuses.map((s) => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
              <a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(waTo(c.phone, `Hi ${c.name}, thank you for your Big Power order ${o.id}. `))}">WhatsApp customer</a>
              <button type="button" class="btn btn-ghost" data-copy="${esc(o.id)}">Copy order</button>
            </div>
          </div>
        </div>
      </details>`;
    }).join('');
  }
  async function loadOrders() {
    const r = await api('/orders');
    orders = r.orders;
    statuses = r.statuses;
    const f = $('#filter');
    if (f.options.length === 1) statuses.forEach((s) => f.insertAdjacentHTML('beforeend', `<option value="${s}">${s[0].toUpperCase()}${s.slice(1)}</option>`));
    renderOrders();
  }
  $('#filter').addEventListener('change', renderOrders);
  $('#reload').addEventListener('click', () => loadOrders().then(() => toast('Orders refreshed.')).catch((e) => toast(e.message, false)));
  document.addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-status]');
    if (!sel) return;
    try {
      await api(`/orders/${encodeURIComponent(sel.dataset.status)}`, { method: 'POST', body: { status: sel.value } });
      const o = orders.find((x) => x.id === sel.dataset.status);
      if (o) o.status = sel.value;
      const open = sel.closest('details').open;
      renderOrders();
      if (open) { const d = $(`[data-status="${CSS.escape(sel.dataset.status)}"]`); if (d) d.closest('details').open = true; }
      toast(`Order ${sel.dataset.status} marked ${sel.value}.`);
    } catch (err) { toast(err.message, false); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const o = orders.find((x) => x.id === b.dataset.copy);
    if (o && navigator.clipboard) navigator.clipboard.writeText(o.text).then(() => { b.textContent = 'Copied'; }, () => {});
  });

  // ---------- Settings ----------
  function deliveryCard(d, i) {
    return `
      <fieldset class="rounded-xl border border-slate-200 p-4 grid sm:grid-cols-6 gap-3" data-delivery="${i}">
        <legend class="sr-only">Delivery option ${i + 1}</legend>
        <input type="hidden" data-k="id" value="${esc(d.id)}" />
        <div class="sm:col-span-3"><label class="label">Name</label><input class="field" data-k="label" value="${esc(d.label)}" maxlength="80" /></div>
        <div class="sm:col-span-3"><label class="label">Short note</label><input class="field" data-k="note" value="${esc(d.note)}" maxlength="160" /></div>
        <div class="sm:col-span-2"><label class="label">Fee (RM)</label><input class="field" data-k="fee" type="number" step="0.01" min="0" value="${d.fee}" /></div>
        <div class="sm:col-span-2"><label class="label">Free over (RM)</label><input class="field" data-k="freeOver" type="number" step="0.01" min="0" value="${d.freeOver === null ? '' : d.freeOver}" placeholder="never" /></div>
        <div class="sm:col-span-2"><label class="label">Minimum order (RM)</label><input class="field" data-k="minOrder" type="number" step="0.01" min="0" value="${d.minOrder || ''}" placeholder="none" /></div>
        <div class="sm:col-span-6"><label class="flex items-center gap-3 font-semibold"><input type="checkbox" class="chk" data-k="needsAddress" ${d.needsAddress ? 'checked' : ''} /> Needs a delivery address (untick for pickup)</label></div>
        <div class="sm:col-span-6 ${d.needsAddress ? '' : 'hidden'}" data-states>
          <span class="label">States covered <span class="font-normal text-slate-500">(none ticked = all of Malaysia)</span></span>
          <div class="flex flex-wrap gap-2">${data.states.map((s) => `<label class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm"><input type="checkbox" class="chk !w-4 !h-4" data-state value="${esc(s)}" ${d.states.indexOf(s) >= 0 ? 'checked' : ''} />${esc(s)}</label>`).join('')}</div>
        </div>
        <div class="sm:col-span-6 flex justify-end"><button type="button" class="btn btn-danger" data-remove-delivery="${i}">Remove option</button></div>
      </fieldset>`;
  }
  function readDelivery() {
    return $$('[data-delivery]').map((fs) => ({
      id: $('[data-k=id]', fs).value,
      label: $('[data-k=label]', fs).value.trim(),
      note: $('[data-k=note]', fs).value.trim(),
      fee: num($('[data-k=fee]', fs).value) || 0,
      freeOver: num($('[data-k=freeOver]', fs).value),
      minOrder: num($('[data-k=minOrder]', fs).value) || 0,
      needsAddress: $('[data-k=needsAddress]', fs).checked,
      states: $$('[data-state]:checked', fs).map((c) => c.value),
    }));
  }
  function renderDelivery(list) { $('#delivery').innerHTML = list.map(deliveryCard).join(''); }

  function fillSettings() {
    const s = data.shop;
    $('#whatsapp').value = s.whatsapp;
    $('#orderNote').value = s.orderNote;
    $('#cartonSize').value = s.cartonSize;
    $('#wholesaleMin').value = s.wholesaleMin;
    $('#showPrices').checked = s.showPrices;
    $('#pricesConfirmed').checked = s.pricesConfirmed;
    $('#placeholder-warn').classList.toggle('hidden', s.pricesConfirmed);
    $('#wa-warn').classList.toggle('hidden', !!s.whatsapp);
    const byslug = {};
    s.products.forEach((p) => { byslug[p.slug] = p; });
    $('#price-rows').innerHTML = data.products.map((p) => {
      const v = byslug[p.slug] || {};
      const price = (k) => `<td class="px-2 py-2"><input class="field" type="number" step="0.01" min="0" data-price="${k}" value="${v[k] === null || v[k] === undefined ? '' : v[k]}" aria-label="${esc(p.name)} ${k} price" /></td>`;
      return `<tr class="border-t border-slate-100" data-slug="${esc(p.slug)}">
        <td class="py-2 pr-3"><div class="flex items-center gap-3"><img src="/${esc(p.image)}" alt="" class="h-10 w-auto" /><span class="font-semibold">${esc(p.name)}</span></div></td>
        <td class="px-2 text-center"><input type="checkbox" class="chk" data-flag="available" ${v.available !== false ? 'checked' : ''} aria-label="${esc(p.name)} sold online" /></td>
        <td class="px-2 text-center"><input type="checkbox" class="chk" data-flag="inStock" ${v.inStock !== false ? 'checked' : ''} aria-label="${esc(p.name)} in stock" /></td>
        ${price('can')}${price('carton')}${price('wholesale')}
      </tr>`;
    }).join('');
    renderDelivery(s.delivery);
  }

  $('#add-delivery').addEventListener('click', () => {
    const list = readDelivery();
    list.push({ id: `opt${Date.now().toString(36)}`, label: '', note: '', fee: 0, freeOver: null, minOrder: 0, needsAddress: true, states: [] });
    renderDelivery(list);
    const last = $$('[data-delivery]').pop();
    $('[data-k=label]', last).focus();
  });
  $('#delivery').addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove-delivery]');
    if (!b) return;
    const list = readDelivery();
    list.splice(+b.dataset.removeDelivery, 1);
    renderDelivery(list);
  });
  $('#delivery').addEventListener('change', (e) => {
    if (e.target.dataset.k !== 'needsAddress') return;
    $('[data-states]', e.target.closest('[data-delivery]')).classList.toggle('hidden', !e.target.checked);
  });

  $('#tab-settings').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      whatsapp: $('#whatsapp').value,
      orderNote: $('#orderNote').value,
      cartonSize: +$('#cartonSize').value,
      wholesaleMin: +$('#wholesaleMin').value,
      showPrices: $('#showPrices').checked,
      pricesConfirmed: $('#pricesConfirmed').checked,
      delivery: readDelivery(),
      products: $$('#price-rows tr').map((tr) => ({
        slug: tr.dataset.slug,
        available: $('[data-flag=available]', tr).checked,
        inStock: $('[data-flag=inStock]', tr).checked,
        can: num($('[data-price=can]', tr).value),
        carton: num($('[data-price=carton]', tr).value),
        wholesale: num($('[data-price=wholesale]', tr).value),
      })),
    };
    const btns = $$('#tab-settings [type=submit]');
    btns.forEach((b) => { b.disabled = true; });
    try {
      const r = await api('/shop', { method: 'POST', body });
      data.shop = r.shop;
      fillSettings();
      toast('Saved. The website now uses these settings.');
    } catch (err) { toast(err.message, false); }
    btns.forEach((b) => { b.disabled = false; });
  });

  // ---------- Start ----------
  (async () => {
    try {
      data = await api('/shop');
      await loadOrders();
      fillSettings();
      $('#app').classList.remove('hidden');
      showTab(location.hash === '#settings' || !data.shop.whatsapp ? 'settings' : 'orders');
    } catch (err) {
      if ($('#need-login').classList.contains('hidden')) toast(err.message, false);
    }
  })();
})();
