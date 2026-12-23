// Posts admin for the Asia Big Power website. Talks to /api/admin on server.js.
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const views = ['login', 'list', 'edit'];
  const show = (v) => views.forEach((n) => $(`#${n}-view`).classList.toggle('hidden', n !== v));
  const TYPES = { blog: 'Blog', event: 'Event', exhibition: 'Exhibition' };

  let posts = [];
  let editing = null; // original slug of the post being edited, or null for a new one
  let gallery = [];
  let slugTouched = false;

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
      headers: { 'X-Requested-With': 'abp-admin', ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/login') { show('login'); $('#logout').classList.add('hidden'); }
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
    return data;
  }

  // ---------- Photos: shrink in the browser before uploading ----------
  async function shrink(file, max = 2000) {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.82));
      if (!blob || blob.type !== 'image/webp') return file;
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
    } catch { return file; }
  }
  async function uploadFiles(fileList, button) {
    const files = [...fileList];
    if (!files.length) return [];
    const label = button?.closest('label');
    const original = label?.firstChild?.textContent;
    if (label) label.firstChild.textContent = `Uploading ${files.length}…`;
    try {
      const fd = new FormData();
      for (const f of files) {
        fd.append('photos', await shrink(f));
        fd.append('thumbs', await shrink(f, 960)); // smaller copy for lists and galleries
      }
      const { urls } = await api('/upload', { method: 'POST', body: fd });
      return urls;
    } catch (e) { toast(e.message, false); return []; } finally {
      if (label) label.firstChild.textContent = original;
      if (button) button.value = '';
    }
  }

  // ---------- List ----------
  const fmt = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  function renderList() {
    posts.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('#post-count').textContent = `${posts.length} post${posts.length === 1 ? '' : 's'} on the website`;
    $('#post-list').innerHTML = posts.length ? posts.map((p) => `
      <li class="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
        <div class="w-20 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">${p.image ? `<img src="${esc(p.image)}" alt="" class="w-full h-full ${p.contain ? 'object-contain' : 'object-cover'}" loading="lazy" />` : ''}</div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold uppercase tracking-wider text-gold-700">${TYPES[p.type] || 'Blog'} · ${esc(fmt(p.date))}${p.featured ? ' · ★ Featured' : ''}</p>
          <p class="font-display font-bold text-navy-950 truncate">${esc(p.title)}</p>
        </div>
        <a href="/events/${esc(p.slug)}" target="_blank" rel="noopener" class="btn btn-ghost hidden sm:inline-flex">View</a>
        <button class="btn btn-primary" data-edit="${esc(p.slug)}">Edit</button>
      </li>`).join('') : '<li class="text-slate-500">No posts yet. Click “New post” to add your first one.</li>';
  }
  async function loadList() {
    posts = await api('/posts');
    renderList();
    show('list');
  }

  // ---------- Editor ----------
  const form = $('#post-form');
  const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

  function setCover(src, contain) {
    form.image.value = src || '';
    $('#cover-preview').innerHTML = src ? `<img src="${esc(src)}" alt="" class="w-full h-full ${contain ? 'object-contain' : 'object-cover'}" />` : 'No photo';
    $('#cover-remove').classList.toggle('hidden', !src);
  }
  function setPartnerLogo(src) {
    form.partnerLogo.value = src || '';
    $('#partner-preview').innerHTML = src ? `<img src="${esc(src)}" alt="" class="max-w-full max-h-full object-contain" />` : 'No logo';
    $('#partner-remove').classList.toggle('hidden', !src);
  }
  function renderGallery() {
    $('#gallery-empty').classList.toggle('hidden', gallery.length > 0);
    $('#gallery').innerHTML = gallery.map((g, i) => `
      <li class="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
        <img src="${esc(g.src)}" alt="" class="w-full aspect-[4/3] object-cover" loading="lazy" />
        <div class="p-3 space-y-2">
          <label class="sr-only" for="cap-${i}">Caption for photo ${i + 1}</label>
          <input id="cap-${i}" class="field text-sm" data-caption="${i}" value="${esc(g.caption)}" placeholder="Caption (optional)" maxlength="200" />
          <div class="flex gap-2">
            <button type="button" class="btn btn-ghost text-xs !min-h-[36px] !px-3" data-move="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move earlier">←</button>
            <button type="button" class="btn btn-ghost text-xs !min-h-[36px] !px-3" data-move="${i}" data-dir="1" ${i === gallery.length - 1 ? 'disabled' : ''} aria-label="Move later">→</button>
            <button type="button" class="btn btn-danger text-xs !min-h-[36px] !px-3 ml-auto" data-remove="${i}">Remove</button>
          </div>
        </div>
      </li>`).join('');
  }
  function toggleEventFields() {
    const isEvent = form.type.value !== 'blog';
    document.querySelectorAll('[data-for-events]').forEach((el) => el.classList.toggle('hidden', !isEvent));
  }

  function openEditor(p) {
    editing = p ? p.slug : null;
    slugTouched = !!p;
    form.reset();
    const v = p || { type: 'blog', date: new Date().toISOString().slice(0, 10) };
    form.type.value = v.type || 'blog';
    ['title', 'slug', 'date', 'endDate', 'location', 'venue', 'booth', 'excerpt', 'body', 'partner'].forEach((k) => { form[k].value = v[k] || ''; });
    form.featured.checked = !!v.featured;
    form.contain.checked = !!v.contain;
    setCover(v.image, v.contain);
    setPartnerLogo(v.partnerLogo);
    gallery = (v.gallery || []).map((g) => (typeof g === 'string' ? { src: g, caption: '' } : { src: g.src, caption: g.caption || '' }));
    renderGallery();
    toggleEventFields();
    $('#edit-title').textContent = p ? 'Edit post' : 'New post';
    $('#save').textContent = p ? 'Save changes' : 'Publish';
    $('#delete').classList.toggle('hidden', !p);
    $('#view-link').classList.toggle('hidden', !p);
    if (p) $('#view-link').href = `/events/${p.slug}`;
    show('edit');
    window.scrollTo({ top: 0 });
    form.title.focus();
  }

  form.title.addEventListener('input', () => { if (!slugTouched) form.slug.value = slugify(form.title.value); });
  form.slug.addEventListener('input', () => { slugTouched = true; });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'type') toggleEventFields();
    if (e.target.name === 'contain') setCover(form.image.value, form.contain.checked);
  });

  $('#cover-file').addEventListener('change', async (e) => {
    const [url] = await uploadFiles(e.target.files, e.target);
    if (url) setCover(url, form.contain.checked);
  });
  $('#cover-remove').addEventListener('click', () => setCover(''));
  $('#partner-file').addEventListener('change', async (e) => {
    const [url] = await uploadFiles(e.target.files, e.target);
    if (url) setPartnerLogo(url);
  });
  $('#partner-remove').addEventListener('click', () => setPartnerLogo(''));

  $('#gallery-file').addEventListener('change', async (e) => {
    const urls = await uploadFiles(e.target.files, e.target);
    gallery.push(...urls.map((src) => ({ src, caption: '' })));
    renderGallery();
  });
  $('#gallery').addEventListener('input', (e) => {
    const i = e.target.dataset.caption;
    if (i !== undefined) gallery[i].caption = e.target.value;
  });
  $('#gallery').addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove]');
    const mv = e.target.closest('[data-move]');
    if (rm) gallery.splice(Number(rm.dataset.remove), 1);
    else if (mv) {
      const i = Number(mv.dataset.move); const j = i + Number(mv.dataset.dir);
      [gallery[i], gallery[j]] = [gallery[j], gallery[i]];
    } else return;
    renderGallery();
  });

  $('#inline-file').addEventListener('change', async (e) => {
    const [url] = await uploadFiles(e.target.files, e.target);
    if (!url) return;
    const ta = form.body;
    const at = ta.selectionStart ?? ta.value.length;
    const before = ta.value.slice(0, at).replace(/\s*$/, '');
    const after = ta.value.slice(at).replace(/^\s*/, '');
    const snippet = `![Caption](${url})`;
    ta.value = `${before}${before ? '\n\n' : ''}${snippet}${after ? '\n\n' : ''}${after}`;
    ta.focus();
    const start = (before ? before.length + 2 : 0) + 2;
    ta.setSelectionRange(start, start + 'Caption'.length);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.slug.value) form.slug.value = slugify(form.title.value);
    const isEvent = form.type.value !== 'blog';
    const payload = {
      originalSlug: editing || '',
      type: form.type.value,
      title: form.title.value,
      slug: form.slug.value,
      date: form.date.value,
      endDate: isEvent ? form.endDate.value : '',
      location: form.location.value,
      venue: isEvent ? form.venue.value : '',
      booth: isEvent ? form.booth.value : '',
      excerpt: form.excerpt.value,
      body: form.body.value,
      image: form.image.value,
      partner: form.partner.value,
      partnerLogo: form.partnerLogo.value,
      featured: form.featured.checked,
      contain: form.contain.checked,
      gallery,
    };
    const btn = $('#save');
    btn.disabled = true;
    try {
      const saved = await api('/posts', { method: 'POST', body: JSON.stringify(payload) });
      toast(editing ? 'Changes saved. They are live on the website now.' : 'Published. The post is live on the website now.');
      posts = await api('/posts');
      openEditor(posts.find((p) => p.slug === saved.slug));
    } catch (err) { toast(err.message, false); } finally { btn.disabled = false; }
  });

  $('#delete').addEventListener('click', async () => {
    if (!editing || !confirm('Delete this post from the website? This cannot be undone.')) return;
    try {
      await api(`/posts/${encodeURIComponent(editing)}`, { method: 'DELETE' });
      toast('Post deleted.');
      await loadList();
    } catch (err) { toast(err.message, false); }
  });

  $('#new-post').addEventListener('click', () => openEditor(null));
  $('#back').addEventListener('click', () => loadList());
  $('#post-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-edit]');
    if (b) openEditor(posts.find((p) => p.slug === b.dataset.edit));
  });

  // ---------- Login ----------
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/login', { method: 'POST', body: JSON.stringify({ password: $('#password').value }) });
      $('#password').value = '';
      $('#logout').classList.remove('hidden');
      await loadList();
    } catch (err) { toast(err.message, false); }
  });
  $('#logout').addEventListener('click', async () => {
    await api('/logout', { method: 'POST' }).catch(() => {});
    $('#logout').classList.add('hidden');
    show('login');
  });

  (async () => {
    const me = await fetch('/api/admin/me').then((r) => r.json()).catch(() => ({}));
    if (me.loggedIn) { $('#logout').classList.remove('hidden'); await loadList(); } else {
      show('login');
      if (me.configured === false) toast('The admin password has not been set on the server yet (ADMIN_PASSWORD).', false);
    }
  })();
})();
