// Cap promo admin: edits claim.bigpower.asia. Talks to /api/admin/claim (claim.js on the server).
(function () {
  const $ = (s) => document.querySelector(s);
  const form = $('#form');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STATE = {
    soon: ['Live now: Coming soon', 'bg-amber-100 text-amber-900'],
    live: ['Live now: Promo is on', 'bg-emerald-100 text-emerald-900'],
    ended: ['Live now: Promo has ended', 'bg-slate-200 text-slate-700'],
  };

  function toast(msg, ok = true) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = `mb-5 rounded-xl px-4 py-3 font-semibold ${ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.add('hidden'), ok ? 4000 : 9000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function api(path, opts = {}) {
    const res = await fetch(`/api/admin${path}`, {
      ...opts,
      headers: { 'X-Requested-With': 'abp-admin', ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { form.classList.add('hidden'); $('#need-login').classList.remove('hidden'); }
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
    return data;
  }

  // ---------- Text boxes <-> data ----------
  const lines = (v) => v.split('\n').map((l) => l.trim()).filter(Boolean);
  const faqText = (list) => list.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n');
  function faqParse(v) {
    return v.split(/\n\s*\n/).map((b) => {
      const q = (b.match(/^\s*Q:\s*(.+)$/mi) || [])[1];
      const a = (b.match(/^\s*A:\s*([\s\S]+)$/mi) || [])[1];
      return q && a ? { q: q.trim(), a: a.replace(/\s*\n\s*/g, ' ').trim() } : null;
    }).filter(Boolean);
  }
  const OUTLET_KEYS = ['name', 'address', 'town', 'state', 'phone', 'maps'];
  const outletText = (list) => list.map((o) => OUTLET_KEYS.map((k) => o[k] || '').join(' | ').replace(/( \| )+$/, '')).join('\n');
  function outletParse(v) {
    return lines(v).map((l) => {
      const cells = l.split(l.includes('\t') ? '\t' : '|').map((c) => c.trim());
      return Object.fromEntries(OUTLET_KEYS.map((k, i) => [k, cells[i] || '']));
    }).filter((o) => o.name && !/^shop name$/i.test(o.name));
  }

  const field = (n) => form.elements[n];
  function fill(c) {
    form.querySelector(`[name=status][value=${c.status}]`).checked = true;
    ['startDate', 'endDate', 'claimEnd', 'whatsapp', 'bottleImage', 'capImage'].forEach((k) => { field(k).value = c[k] || ''; });
    ['prize', 'product', 'intro', 'retailer'].forEach((k) => ['en', 'ms'].forEach((l) => { field(`${k}.${l}`).value = c[k][l] || ''; }));
    ['bring', 'terms'].forEach((k) => ['en', 'ms'].forEach((l) => { field(`${k}.${l}`).value = (c[k][l] || []).join('\n'); }));
    ['en', 'ms'].forEach((l) => { field(`faq.${l}`).value = faqText(c.faq[l] || []); });
    field('outlets').value = outletText(c.outlets);
    countOutlets();
    preview('bottle'); preview('cap');
  }
  function read() {
    const c = { status: form.querySelector('[name=status]:checked').value, outlets: outletParse(field('outlets').value) };
    ['startDate', 'endDate', 'claimEnd', 'whatsapp', 'bottleImage', 'capImage'].forEach((k) => { c[k] = field(k).value.trim(); });
    ['prize', 'product', 'intro', 'retailer'].forEach((k) => { c[k] = { en: field(`${k}.en`).value, ms: field(`${k}.ms`).value }; });
    ['bring', 'terms'].forEach((k) => { c[k] = { en: lines(field(`${k}.en`).value), ms: lines(field(`${k}.ms`).value) }; });
    c.faq = { en: faqParse(field('faq.en').value), ms: faqParse(field('faq.ms').value) };
    return c;
  }
  function countOutlets() { $('#outlet-count').textContent = `(${outletParse(field('outlets').value).length} shops)`; }
  field('outlets').addEventListener('input', countOutlets);

  function showState(s) { const [txt, cls] = STATE[s]; const el = $('#state'); el.textContent = txt; el.className = `rounded-full px-4 py-2 text-sm font-bold ${cls}`; }

  function showStats(stats) {
    const days = Object.keys(stats).sort().reverse();
    const sum = (k) => days.reduce((n, d) => n + (stats[d][k] || 0), 0);
    const cols = [['qr', 'QR scans'], ['views', 'Page views'], ['directions', 'Directions taps'], ['calls', 'Call taps'], ['whatsapp', 'WhatsApp taps'], ['retailerViews', 'Shop-owner page']];
    if (!days.length) { $('#stats').innerHTML = '<p class="text-slate-500">No visits yet. Counts appear here once people open the page.</p>'; return; }
    $('#stats').innerHTML = `<div class="grid grid-cols-3 sm:grid-cols-6 gap-3">${cols.map(([k, n]) => `<div class="rounded-xl bg-slate-50 p-3"><div class="text-2xl font-display font-extrabold text-navy-950">${sum(k)}</div><div class="text-xs text-slate-500">${n}</div></div>`).join('')}</div>
      <details class="mt-4"><summary class="cursor-pointer font-semibold">By day</summary><div class="overflow-x-auto"><table class="mt-2 w-full text-left"><thead><tr><th class="py-1 pr-4">Day</th>${cols.map(([, n]) => `<th class="py-1 pr-4">${n}</th>`).join('')}</tr></thead>
      <tbody>${days.slice(0, 60).map((d) => `<tr class="border-t border-slate-100"><td class="py-1 pr-4">${esc(d)}</td>${cols.map(([k]) => `<td class="py-1 pr-4">${stats[d][k] || 0}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  }

  // ---------- Photos ----------
  async function shrink(file, max = 1400) {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.86));
      return blob && blob.type === 'image/webp' ? new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' }) : file;
    } catch { return file; }
  }
  function preview(which) {
    const v = field(`${which}Image`).value;
    $(`#${which}-prev`).innerHTML = v ? `<img src="${esc(v)}" alt="" class="max-w-full max-h-full object-contain" />` : (which === 'cap' ? 'Drawn cap shown' : 'Drawn bottle shown');
    $(`#${which}-remove`).classList.toggle('hidden', !v);
  }
  ['bottle', 'cap'].forEach((which) => {
    $(`#${which}-file`).addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      try {
        const fd = new FormData(); fd.append('photos', await shrink(f));
        const { urls } = await api('/upload', { method: 'POST', body: fd });
        field(`${which}Image`).value = urls[0]; preview(which);
        toast('Photo added. Press "Save and publish" to put it on the page.');
      } catch (err) { toast(err.message, false); }
    });
    $(`#${which}-remove`).addEventListener('click', () => { field(`${which}Image`).value = ''; preview(which); });
  });

  // ---------- Load and save ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#save'); btn.disabled = true; btn.textContent = 'Saving…';
    try {
      const { claim, status } = await api('/claim', { method: 'POST', body: JSON.stringify(read()) });
      fill(claim); showState(status);
      toast('Saved. The promo page is updated.');
    } catch (err) { toast(err.message, false); }
    btn.disabled = false; btn.textContent = 'Save and publish';
  });

  api('/claim').then(({ claim, status, stats }) => {
    fill(claim); showState(status); showStats(stats);
    form.classList.remove('hidden');
  }).catch(() => {});
})();
