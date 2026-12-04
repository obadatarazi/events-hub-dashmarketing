/* EVENTS HUB admin: reads the editor form back into JSON, repeaters, image picker, rich-text buttons, meters.
   No inline scripts anywhere (CSP script-src 'self'). */
(function () {
  'use strict';
  var body = document.body;
  var T = {};
  try { T = JSON.parse(body.getAttribute('data-i18n') || '{}'); } catch (e) { /* defaults */ }
  var CSRF = body.getAttribute('data-csrf') || '';
  var ADMIN = body.getAttribute('data-admin') || './';
  var BASE = body.getAttribute('data-base') || '';
  var dirty = false;
  var submitting = false;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) { n.setAttribute(k === 'title' ? 'data-tip' : k, attrs[k]); }
    if (text != null) { n.textContent = text; }
    return n;
  }
  function kids(node, sel) { return Array.prototype.filter.call(node.children, function (c) { return c.matches(sel); }); }

  /* ------------------------------------------------------------------ reading the form back into JSON */

  function readLeaf(f, lang) {
    var type = f.getAttribute('data-type');
    if (type === 'bool') { return !!$('input[type=checkbox]', f).checked; }
    if (type === 'num') { var n = Number($('input', f).value); return isNaN(n) ? 0 : n; }
    if (type === 'layoutset') {
      return $$('input[type=checkbox]', f).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
    }
    var shared = $('[data-shared]', f);
    if (shared) { return shared.value; }
    var inp = $('[data-lang="' + lang + '"]', f);
    return inp ? inp.value : '';
  }

  function readNode(node, lang) {
    if (node.classList.contains('hid')) { return parseInt(node.value, 10) || 0; }
    if (node.classList.contains('f')) { return readLeaf(node, lang); }
    var type = node.getAttribute('data-type');
    if (type === 'obj') {
      var o = {};
      kids(node, '*').forEach(function (c) {
        if (c.classList.contains('hid')) { o[c.getAttribute('data-key')] = readNode(c, lang); return; }
        var key = c.getAttribute('data-key');
        if (key === null) { return; }
        if (c.tagName === 'FIELDSET') {
          var inner = kids(c, ':not(legend)')[0];
          o[key] = inner ? readNode(inner, lang) : {};
        } else {
          o[key] = readLeaf(c, lang);
        }
      });
      return o;
    }
    if (type === 'list') {
      var rows = kids($('.rows', node), '.row');
      return rows.map(function (r) {
        var inner = r.classList.contains('row-obj') ? kids($('.row-b', r), '*')[0] : $('.row-line > .f', r);
        return inner ? readNode(inner, lang) : '';
      });
    }
    return '';
  }

  function buildPayload(form) {
    var out = {};
    $$('.tree', form).forEach(function (t) {
      var root = t.firstElementChild;
      var name = t.getAttribute('data-name');
      out[name] = t.getAttribute('data-mode') === 'paired'
        ? { en: readNode(root, 'en'), ar: readNode(root, 'ar') }
        : readNode(root, 'en');
    });
    return out;
  }

  /* ------------------------------------------------------------------ state */

  function setState(txt, cls) {
    var s = $('[data-state]');
    if (!s) { return; }
    s.textContent = txt;
    s.className = 'state' + (cls ? ' ' + cls : '');
  }
  function markDirty() {
    if (window.__pvLater) { window.__pvLater(); }
    if (!dirty && $('[data-editor]')) { dirty = true; setState(T.unsaved || 'Unsaved', 'dirty'); }
  }

  /* ------------------------------------------------------------------ meters (SEO title / description length) */

  function updateMeter(inp) {
    var max = parseInt(inp.getAttribute('data-meter'), 10);
    if (!max) { return; }
    var m = inp.nextElementSibling;
    if (!m || !m.classList.contains('meter')) {
      m = el('div', { 'class': 'meter' });
      inp.parentNode.insertBefore(m, inp.nextSibling);
    }
    var n = inp.value.length;
    m.textContent = n + ' / ' + max + ' ' + (T.chars || '');
    m.className = 'meter ' + (n > max ? 'over' : (n >= max * 0.6 ? 'ok' : ''));
  }

  function updateSummary(row) {
    var b = $('[data-summary]', row);
    if (!b) { return; }
    var keys = ['title', 'q', 'label', 'name', 'tag', 'src'];
    for (var i = 0; i < keys.length; i++) {
      var f = $$('.f[data-key="' + keys[i] + '"]', row).filter(function (x) { return x.closest('.row') === row; })[0];
      if (f) {
        var inp = $('[data-shared],[data-lang="en"]', f);
        var v = inp ? inp.value.replace(/<[^>]*>/g, '').trim() : '';
        if (v) { b.textContent = v.slice(0, 70); return; }
      }
    }
  }

  function initRegion(root) {
    enhance(root);
    $$('[data-meter]', root).forEach(updateMeter);
    $$('.l', root).forEach(function (l) {
      var rows = kids($('.rows', l), '.row');
      if (rows.length > 3) { rows.forEach(function (r) { if (r.classList.contains('row-obj')) { r.classList.add('closed'); } }); }
    });
  }

  /* ------------------------------------------------------------------ repeaters */

  function addRow(btn) {
    var l = btn.closest('.l');
    var tpl = kids(l, 'template').filter(function (t) { return t.getAttribute('data-tpl') === btn.getAttribute('data-tpl'); })[0];
    if (!tpl) { return; }
    var frag = tpl.content.cloneNode(true);
    var row = frag.firstElementChild;
    $('.rows', l).appendChild(frag);
    initRegion(row);
    updateSummary(row);
    var first = $('input[type=text],textarea', row);
    if (first) { first.focus(); }
    markDirty();
  }

  function moveRow(row, dir) {
    var p = row.parentNode;
    if (dir < 0 && row.previousElementSibling) { p.insertBefore(row, row.previousElementSibling); }
    if (dir > 0 && row.nextElementSibling) { p.insertBefore(row.nextElementSibling, row); }
    markDirty();
  }

  /* ------------------------------------------------------------------ rich-text buttons */

  function wrap(inp, open, close, ask) {
    var s = inp.selectionStart, e = inp.selectionEnd, v = inp.value;
    var sel = v.slice(s, e);
    var ins = open + sel + close;
    if (ask) { ins = open.replace('%', ask) + sel + close; }
    inp.value = v.slice(0, s) + ins + v.slice(e);
    inp.focus();
    var pos = s + ins.length;
    inp.setSelectionRange(pos, pos);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function richClick(btn) {
    var col = btn.closest('.f-col') || btn.closest('.f');
    var inp = $('textarea,input[type=text]', col);
    if (!inp) { return; }
    var tag = btn.getAttribute('data-tag');
    if (tag === 'b') { wrap(inp, '<b>', '</b>'); }
    else if (tag === 'em') { wrap(inp, '<em>', '</em>'); }
    else if (tag === 'br') { wrap(inp, '<br>', ''); }
    else if (tag === 'script') { wrap(inp, '<span class="script">', '</span>'); }
    else if (tag === 'a') {
      askText(T.link_title || 'Link', T.link_prompt || 'https://', 'https://', T.link_ok).then(function (url) {
        if (url === null || url === '' || url === 'https://') { return; }
        if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) { wrap(inp, '<a href="' + url.replace(/"/g, '') + '">', '</a>'); markDirty(); }
        else { toast(T.link_bad || 'Invalid address', 'err'); }
      });
    }
  }

  /* ------------------------------------------------------------------ image picker */

  var library = null;

  function post(url, fd) {
    return fetch(url, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF': CSRF } }).then(function (r) { return r.json(); });
  }

  function loadLibrary() {
    if (library) { return Promise.resolve(library); }
    return fetch(ADMIN + (ADMIN.indexOf('?') < 0 ? '?' : '&') + 'p=media-api', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); }).then(function (j) { library = j; return j; });
  }

  function pickImage(field) {
    var input = $('input[data-shared]', field);
    var thumb = $('img', field);
    var tab = 'uploads';
    var modal = el('div', { 'class': 'modal', role: 'dialog', 'aria-modal': 'true' });
    var box = el('div', { 'class': 'box' });
    var head = el('header');
    var tabs = el('div', { 'class': 'tabs' });
    var tUp = el('a', { href: '#' }, T.library || 'Uploads');
    var tPh = el('a', { href: '#' }, T.photos || 'Photos');
    tabs.appendChild(tUp); tabs.appendChild(tPh);
    var close = el('button', { type: 'button', 'class': 'btn sm' }, T.close || 'Close');
    head.appendChild(tabs); head.appendChild(close);
    var grid = el('div', { 'class': 'grid' });
    var foot = el('footer');
    var file = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp' });
    var msg = el('span', { 'class': 'muted' });
    foot.appendChild(file); foot.appendChild(msg);
    box.appendChild(head); box.appendChild(grid); box.appendChild(foot);
    modal.appendChild(box);
    document.body.appendChild(modal);
    enhance(modal);

    function shut() { modal.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') { shut(); } }
    document.addEventListener('keydown', onKey);
    close.addEventListener('click', shut);
    modal.addEventListener('click', function (e) { if (e.target === modal) { shut(); } });

    function choose(path) {
      input.value = path;
      thumb.src = BASE + '/assets/' + path;
      thumb.hidden = false;
      shut();
      markDirty();
      var row = field.closest('.row');
      if (row) { updateSummary(row); }
    }
    function draw() {
      tUp.className = tab === 'uploads' ? 'on' : '';
      tPh.className = tab === 'photos' ? 'on' : '';
      grid.textContent = '';
      var list = (library && library[tab]) || [];
      if (!list.length) { grid.appendChild(el('p', { 'class': 'muted' }, T.nothing || '')); }
      list.forEach(function (m) {
        var b = el('button', { type: 'button', title: m.path });
        var im = el('img', { src: BASE + '/assets/' + m.path, loading: 'lazy', alt: '' });
        b.appendChild(im);
        b.addEventListener('click', function () { choose(m.path); });
        grid.appendChild(b);
      });
    }
    tUp.addEventListener('click', function (e) { e.preventDefault(); tab = 'uploads'; draw(); });
    tPh.addEventListener('click', function (e) { e.preventDefault(); tab = 'photos'; draw(); });
    file.addEventListener('change', function () {
      if (!file.files[0]) { return; }
      msg.textContent = T.uploading || '…';
      var fd = new FormData();
      fd.append('file', file.files[0]);
      fd.append('_csrf', CSRF);
      post(ADMIN + (ADMIN.indexOf('?') < 0 ? '?' : '&') + 'p=media-api', fd).then(function (j) {
        if (j.ok) { library = null; choose(j.path); } else { msg.textContent = j.error || T.err; }
      }).catch(function () { msg.textContent = T.err || 'Error'; });
    });
    msg.textContent = '…';
    loadLibrary().then(function () { msg.textContent = ''; draw(); }).catch(function () { msg.textContent = T.err || 'Error'; });
  }

  /* ------------------------------------------------------------------ confirmation dialog */

  function ask(message, okText, danger, cancelText, title) {
    return new Promise(function (resolve) {
      var modal = el('div', { 'class': 'modal', role: 'alertdialog', 'aria-modal': 'true' });
      var box = el('div', { 'class': 'box confirm' });
      box.appendChild(el('h3', {}, title || T.confirm_title || 'Please confirm'));
      box.appendChild(el('p', {}, message));
      var row = el('div', { 'class': 'confirm-actions' });
      var no = el('button', { type: 'button', 'class': 'btn' }, cancelText || T.cancel || 'Cancel');
      var yes = el('button', { type: 'button', 'class': 'btn ' + (danger === false ? 'primary' : 'danger-solid') }, okText || T['delete'] || 'OK');
      row.appendChild(no); row.appendChild(yes); box.appendChild(row); modal.appendChild(box);
      document.body.appendChild(modal);
      no.focus();
      function done(v) { modal.parentNode.removeChild(modal); document.removeEventListener('keydown', key); resolve(v); }
      function key(e) { if (e.key === 'Escape') { done(false); } }
      document.addEventListener('keydown', key);
      no.addEventListener('click', function () { done(false); });
      yes.addEventListener('click', function () { done(true); });
      modal.addEventListener('click', function (e) { if (e.target === modal) { done(false); } });
    });
  }

  /* ------------------------------------------------------------------ drag to reorder (editor rows and the pages / projects tables) */

  var TOAST_ICON = {
    '': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    err: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.5v.01"/>'
  };
  function toast(msg, kind, ms) {
    kind = kind === 'err' || kind === 'warn' ? kind : '';
    var box = $('#toasts');
    if (!box) { box = el('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.appendChild(box); }
    var t = el('div', { 'class': 'tst ' + kind, role: kind === 'err' ? 'alert' : 'status' });
    var ic = el('span', { 'class': 'tst-i' });
    ic.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + TOAST_ICON[kind] + '</svg>';
    var x = el('button', { type: 'button', 'class': 'tst-x', 'aria-label': T.dismiss || 'Dismiss' }, '×');
    t.appendChild(ic); t.appendChild(el('span', { 'class': 'tst-m' }, msg)); t.appendChild(x);
    box.appendChild(t);
    var gone = false;
    function bye() { if (gone) { return; } gone = true; t.classList.add('out'); setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 220); }
    x.addEventListener('click', bye);
    setTimeout(bye, ms || (kind === 'err' ? 9000 : kind === 'warn' ? 7000 : 3800));
  }
  // messages the server put at the top of the page become toasts too
  function flashToToasts() {
    $$('main.main > .flash[role=status], body > .flash.toast').forEach(function (f) {
      toast(f.textContent.trim(), f.classList.contains('err') ? 'err' : f.classList.contains('warn') ? 'warn' : '');
      f.parentNode.removeChild(f);
    });
  }

  // a themed one-line question (replaces window.prompt)
  function askText(title, label, value, okText) {
    return new Promise(function (resolve) {
      var modal = el('div', { 'class': 'modal', role: 'dialog', 'aria-modal': 'true' });
      var box = el('form', { 'class': 'box confirm', novalidate: '' });
      box.appendChild(el('h3', {}, title));
      var lab = el('label', {}, label);
      var inp = el('input', { type: 'text', dir: 'ltr' });
      inp.value = value || '';
      lab.appendChild(inp); box.appendChild(lab);
      var row = el('div', { 'class': 'confirm-actions' });
      var no = el('button', { type: 'button', 'class': 'btn' }, T.cancel || 'Cancel');
      var yes = el('button', { type: 'submit', 'class': 'btn primary' }, okText || 'OK');
      row.appendChild(no); row.appendChild(yes); box.appendChild(row); modal.appendChild(box);
      document.body.appendChild(modal);
      inp.focus(); inp.select();
      function done(v) { modal.parentNode.removeChild(modal); document.removeEventListener('keydown', key); resolve(v); }
      function key(e) { if (e.key === 'Escape') { done(null); } }
      document.addEventListener('keydown', key);
      no.addEventListener('click', function () { done(null); });
      box.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); done(inp.value.trim()); });
      modal.addEventListener('click', function (e) { if (e.target === modal) { done(null); } });
    });
  }

  function saveOrder(table) {
    var ids = $$('tr[data-id]', table).map(function (r) { return r.getAttribute('data-id'); });
    var fd = new FormData();
    fd.append('_csrf', CSRF);
    fd.append('act', 'order');
    ids.forEach(function (i) { fd.append('ids[]', i); });
    fetch(table.getAttribute('data-order-url'), { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF': CSRF } })
      .then(function (r) { toast(r.ok ? (T.order_saved || 'Order saved') : (T.err || 'Error'), r.ok ? '' : 'err'); })
      .catch(function () { toast(T.err || 'Error', 'err'); });
  }

  document.addEventListener('pointerdown', function (e) {
    var g = e.target.closest ? e.target.closest('[data-grip]') : null;
    if (!g || (e.button !== undefined && e.button > 0)) { return; }
    var item = g.closest('tr[data-id], .row');
    if (!item) { return; }
    e.preventDefault();
    var parent = item.parentNode;
    var sel = item.matches('tr') ? 'tr[data-id]' : '.row';
    var moved = false;
    item.classList.add('dragging');
    document.body.classList.add('is-dragging');
    function move(ev) {
      moved = true;
      var before = null;
      var sibs = Array.prototype.filter.call(parent.children, function (c) { return c !== item && c.matches(sel); });
      for (var i = 0; i < sibs.length; i++) {
        var r = sibs[i].getBoundingClientRect();
        if (ev.clientY < r.top + r.height / 2) { before = sibs[i]; break; }
      }
      if (before !== item.nextElementSibling) { parent.insertBefore(item, before); }
      if (ev.clientY < 90) { window.scrollBy(0, -16); } else if (window.innerHeight - ev.clientY < 90) { window.scrollBy(0, 16); }
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      item.classList.remove('dragging');
      document.body.classList.remove('is-dragging');
      if (!moved) { return; }
      var table = item.closest('table[data-sortable]');
      if (table) { saveOrder(table); } else { markDirty(); }
    }
    // listen on the document: moving the row in the DOM drops pointer capture on the handle
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });

  /* ------------------------------------------------------------------ events */

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act],[data-tag],.row-h') : null;
    if (!t) { return; }
    var act = t.getAttribute('data-act');
    if (act === 'add') { addRow(t); }
    else if (act === 'del') {
      var row = t.closest('.row');
      if (row) {
        var label = ($('[data-summary]', row) || {}).textContent || '';
        ask((T.confirm_delete || 'Delete?') + (label ? '\n\n“' + label + '”' : ''), T['delete']).then(function (ok) {
          if (ok) { row.parentNode.removeChild(row); markDirty(); }
        });
      }
    }
    else if (act === 'pick') { pickImage(t.closest('.f')); }
    else if (t.hasAttribute('data-tag')) { richClick(t); }
    else if (t.classList.contains('row-h') && !e.target.closest('button')) { t.parentNode.classList.toggle('closed'); }
  });

  document.addEventListener('input', function (e) {
    var f = e.target;
    if (!f.closest || !f.closest('[data-editor]')) { return; }
    markDirty();
    if (f.hasAttribute('data-meter')) { updateMeter(f); }
    var row = f.closest('.row');
    if (row) { updateSummary(row); }
  });
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('[data-editor]')) { markDirty(); } });

  document.addEventListener('change', function (e) {
    var c = e.target;
    if (c && c.hasAttribute && c.hasAttribute('data-confirm-check') && c.checked) {
      c.checked = false;
      ask(c.getAttribute('data-confirm-check'), T['delete']).then(function (ok) { if (ok) { c.checked = true; } });
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.hasAttribute('target')) { return; }
    var sb = e.submitter;
    if (!(sb && sb.hasAttribute('formnovalidate')) && !validate(form)) { e.preventDefault(); return; }
    if (dirty && !submitting && !form.hasAttribute('data-editor') && !form.__ok && !form.hasAttribute('data-confirm')) {
      e.preventDefault();
      ask(T.leave_msg, T.leave_ok, true, T.leave_stay, T.leave_title).then(function (ok) {
        if (!ok) { return; }
        dirty = false; form.__ok = true;
        if (form.requestSubmit) { form.requestSubmit(sb || undefined); } else { form.submit(); }
      });
      return;
    }
    var msg = form.getAttribute('data-confirm');
    if (msg && !form.__ok) {
      e.preventDefault();
      var sub = e.submitter;
      var okLabel = sub && sub.textContent ? sub.textContent.trim() : '';
      ask(msg, okLabel).then(function (ok) {
        if (!ok) { return; }
        form.__ok = true;
        if (form.requestSubmit) { form.requestSubmit(sub || undefined); } else { form.submit(); }
      });
      return;
    }
    if (form.hasAttribute('data-editor')) {
      var field = $('input[name=payload]', form);
      field.value = JSON.stringify(buildPayload(form));
      submitting = true;
      setState(T.saving || 'Saving…');
    }
  });

  document.addEventListener('focusin', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-select')) { e.target.select(); } });

  window.addEventListener('beforeunload', function (e) {
    if (dirty && !submitting) { e.preventDefault(); e.returnValue = ''; }
  });


  /* ------------------------------------------------------------------ small UI helpers */
  document.addEventListener('click', function (e) {
    var eye = e.target.closest ? e.target.closest('[data-eye]') : null;
    if (eye) {
      var inp = eye.parentNode.querySelector('input');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    }
    if (e.target.closest && e.target.closest('[data-menu]')) { document.body.classList.toggle('menu-open'); }
  });

  /* ------------------------------------------------------------------ SEO panel: live Google preview, share preview, score (same rules as SeoCheck.php) */

  function initSeo() {
    var panel = $('[data-seo]');
    if (!panel) { return; }
    var MSG = {};
    try { MSG = JSON.parse(panel.getAttribute('data-msg') || '{}'); } catch (e) { /* none */ }
    var slug = panel.getAttribute('data-slug') || '';
    var seoRoot = $('.tree[data-name=seo] > *', panel);
    var langRoot = $('.tree[data-name=lang] > *');
    var SKIP = ['seo', 'cta', 'card', 'crumbs', 'src', 'alt', 'slug', 'id', 'type', 'layout', 'lang', 'dir'];
    var timer = null;

    function norm(s) {
      var t = new DOMParser().parseFromString('<body>' + String(s || '') + '</body>', 'text/html').body.textContent || '';
      return t.replace(/\s+/g, ' ').trim().toLowerCase();
    }
    function words(v) {
      var n = 0;
      if (Array.isArray(v)) { v.forEach(function (x) { n += words(x); }); }
      else if (v && typeof v === 'object') { Object.keys(v).forEach(function (k) { if (SKIP.indexOf(k) < 0) { n += words(v[k]); } }); }
      else if (typeof v === 'string') { var t = norm(v); if (t) { n += t.split(/\s+/).length; } }
      return n;
    }
    function field(root, key, lang) {
      var f = $$('.f[data-key="' + key + '"]', root)[0];
      if (!f) { return ''; }
      return readLeaf(f, lang);
    }
    function msg(k, n) { return String(MSG[k] || k).replace('{n}', n == null ? '' : n); }
    function mark(node, text, kw) {
      node.textContent = '';
      var i = kw ? text.toLowerCase().indexOf(kw) : -1;
      if (i < 0) { node.textContent = text; return; }
      node.appendChild(document.createTextNode(text.slice(0, i)));
      var m = document.createElement('mark');
      m.textContent = text.slice(i, i + kw.length);
      node.appendChild(m);
      node.appendChild(document.createTextNode(text.slice(i + kw.length)));
    }

    function run(lang) {
      var title = String(field(seoRoot, 'title', lang));
      var desc = String(field(seoRoot, 'description', lang));
      var kwRaw = String(field(seoRoot, 'focusKeyword', lang));
      var kw = norm(kwRaw);
      var img = field(seoRoot, 'shareImage', lang) || field(seoRoot, 'src', lang);
      var alt = field(seoRoot, 'shareAlt', lang) || field(seoRoot, 'alt', lang);
      var tree = langRoot ? readNode(langRoot, lang) : {};
      var lede = String(((tree.hero || {}).lede) || '');
      var tl = title.length, dl = desc.length;
      var c = [];
      c.push({ k: 'c_title', n: tl, s: (tl >= 30 && tl <= 60) ? 'ok' : ((tl >= 15 && tl <= 70) ? 'warn' : 'bad') });
      c.push({ k: 'c_desc', n: dl, s: (dl >= 80 && dl <= 160) ? 'ok' : ((dl >= 50 && dl <= 180) ? 'warn' : 'bad') });
      c.push({ k: kw ? 'c_kw_ok' : 'c_kw_warn', s: kw ? 'ok' : 'warn' });
      if (kw) {
        c.push({ k: 'c_kw_title', s: norm(title).indexOf(kw) >= 0 ? 'ok' : 'bad' });
        c.push({ k: 'c_kw_desc', s: norm(desc).indexOf(kw) >= 0 ? 'ok' : 'bad' });
        if (lang === 'en' && slug) {
          var sk = kw.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
          var inUrl = !!sk && slug.indexOf(sk) >= 0;
          if (!inUrl) { inUrl = true; sk.split('-').filter(Boolean).forEach(function (w) { inUrl = inUrl && slug.indexOf(w) >= 0; }); }
          c.push({ k: 'c_kw_url', s: inUrl ? 'ok' : 'warn' });
        }
        c.push({ k: 'c_kw_lede', s: norm(lede).indexOf(kw) >= 0 ? 'ok' : 'warn' });
      }
      c.push({ k: 'c_img', s: (img && alt) ? 'ok' : 'warn' });
      var w = words(tree);
      c.push({ k: 'c_words', n: w, s: w >= 300 ? 'ok' : (w >= 150 ? 'warn' : 'bad') });
      var pts = 0;
      c.forEach(function (x) { pts += x.s === 'ok' ? 1 : (x.s === 'warn' ? 0.5 : 0); });
      return { score: Math.round(pts / c.length * 100), checks: c, title: title, desc: desc, kw: kw, img: img, alt: alt };
    }

    function paint() {
      $$('.seo-col', panel).forEach(function (col) {
        var lang = col.getAttribute('data-l');
        var r = run(lang);
        var cls = r.score >= 80 ? 'good' : (r.score >= 50 ? 'mid' : 'bad');
        var ring = $('[data-ring]', col);
        ring.className = 'ring ' + cls;
        ring.style.setProperty('--v', r.score);
        $('[data-score]', col).textContent = r.score;
        $('[data-verdict]', col).textContent = MSG['seo_' + cls] || '';
        $('[data-url]', col).textContent = panel.getAttribute('data-url-' + lang) || '';
        var t = r.title.length > 60 ? r.title.slice(0, 58).replace(/\s+\S*$/, '') + '…' : r.title;
        var d = r.desc.length > 160 ? r.desc.slice(0, 157).replace(/\s+\S*$/, '') + '…' : r.desc;
        mark($('[data-serp-title]', col), t, r.kw);
        mark($('[data-serp-desc]', col), d, r.kw);
        $('[data-share-title]', col).textContent = r.title;
        $('[data-share-desc]', col).textContent = r.desc;
        var im = $('[data-share-img]', col);
        if (r.img) { im.src = BASE + '/assets/' + r.img; im.alt = r.alt || ''; im.hidden = false; } else { im.hidden = true; }
        var ul = $('[data-checks]', col);
        ul.textContent = '';
        r.checks.forEach(function (x) { ul.appendChild(el('li', { 'class': x.s }, msg(x.k, x.n))); });
      });
    }
    function later() { clearTimeout(timer); timer = setTimeout(paint, 250); }

    document.addEventListener('input', later);
    document.addEventListener('change', later);
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-serp-mode]') : null;
      if (b) {
        var m = b.getAttribute('data-serp-mode') === 'm';
        $$('.serp', panel).forEach(function (s) { s.classList.toggle('m', m); });
        $$('[data-serp-mode]', panel).forEach(function (x) { x.classList.toggle('on', x === b); });
        return;
      }
      later();
    });
    paint();
  }

  /* ------------------------------------------------------------------ live preview beside the form */

  function plainText(s) {
    var t = new DOMParser().parseFromString('<body>' + String(s || '') + '</body>', 'text/html').body.textContent || '';
    return t.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function initPreview() {
    var pv = $('[data-preview]');
    var toggle = $('[data-pv-toggle]');
    var form = $('form[data-editor]');
    if (!pv || !toggle || !form) { return; }
    var stage = $('[data-pv-stage]', pv);
    var stateEl = $('[data-pv-state]', pv);
    var lang = 'ar', dev = 'd', cur = 0, busy = false, again = false, timer = null, started = false, lastY = 0;
    try { lang = localStorage.getItem('eh-pv-lang') || 'ar'; dev = localStorage.getItem('eh-pv-dev') || 'd'; } catch (e) { /* private mode */ }

    var frames = ['pvA', 'pvB'].map(function (n, i) {
      var f = el('iframe', { name: n, title: 'Live preview', 'class': 'pv-frame' });
      f.style.zIndex = i === 0 ? '2' : '1';
      stage.appendChild(f);
      return f;
    });
    var post = el('form', { method: 'post', action: pv.getAttribute('data-url'), hidden: '' });
    var fields = {};
    [['_csrf', CSRF], ['kind', pv.getAttribute('data-kind')], ['id', pv.getAttribute('data-id')], ['s', pv.getAttribute('data-s')], ['lang', lang], ['payload', '']].forEach(function (kv) {
      var i = el('input', { type: 'hidden', name: kv[0] });
      i.value = kv[1] || '';
      post.appendChild(i);
      fields[kv[0]] = i;
    });
    document.body.appendChild(post);

    function fit() {
      var W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) { return; }
      var vw = dev === 'm' ? 390 : 1280;
      var k = Math.min(1, W / vw);
      frames.forEach(function (f) {
        f.style.width = vw + 'px';
        f.style.height = (H / k) + 'px';
        f.style.transform = 'scale(' + k + ')';
        f.style.left = Math.max(0, (W - vw * k) / 2) + 'px';
      });
    }

    function send() {
      if (!body.classList.contains('pv-on')) { return; }
      if (busy) { again = true; return; }
      busy = true;
      var prev = frames[cur], next = frames[1 - cur];
      try { lastY = prev.contentWindow.scrollY || 0; } catch (e) { /* first load */ }
      fields.payload.value = JSON.stringify(buildPayload(form));
      fields.lang.value = lang;
      post.target = next.name;
      stateEl.textContent = T.pv_updating || '';
      var guard = setTimeout(done, 12000);
      function done() {
        clearTimeout(guard);
        next.onload = null;
        busy = false;
        stateEl.textContent = '';
        if (again) { again = false; send(); }
      }
      next.onload = function () {
        try { next.contentWindow.scrollTo(0, lastY); setTimeout(function () { next.contentWindow.scrollTo(0, lastY); }, 350); } catch (e) { /* cross-origin */ }
        next.style.zIndex = '2';
        prev.style.zIndex = '1';
        cur = 1 - cur;
        done();
      };
      post.submit();
    }
    function later() {
      if (!body.classList.contains('pv-on')) { return; }
      clearTimeout(timer);
      timer = setTimeout(send, 700);
    }
    window.__pvLater = later;

    function setOn(on, remember) {
      body.classList.toggle('pv-on', on);
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (remember) { try { localStorage.setItem('eh-pv', on ? '1' : '0'); } catch (e) { /* ignore */ } }
      if (on) { fit(); if (!started) { started = true; } send(); }
    }
    var saved = null;
    try { saved = localStorage.getItem('eh-pv'); } catch (e) { /* ignore */ }
    var narrow = window.matchMedia('(max-width: 1199px)');
    function mark() {
      $$('[data-pv-lang]', pv).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-pv-lang') === lang); });
      $$('[data-pv-dev]', pv).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-pv-dev') === dev); });
    }
    mark();

    toggle.addEventListener('click', function () { setOn(!body.classList.contains('pv-on'), true); });
    pv.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) { return; }
      if (b.hasAttribute('data-pv-lang')) { lang = b.getAttribute('data-pv-lang'); try { localStorage.setItem('eh-pv-lang', lang); } catch (x) { /* ignore */ } mark(); lastY = 0; send(); }
      else if (b.hasAttribute('data-pv-dev')) { dev = b.getAttribute('data-pv-dev'); try { localStorage.setItem('eh-pv-dev', dev); } catch (x) { /* ignore */ } mark(); fit(); }
      else if (b.hasAttribute('data-pv-reload')) { send(); }
    });
    window.addEventListener('resize', function () { fit(); });
    narrow.addEventListener && narrow.addEventListener('change', function () { if (!narrow.matches && body.classList.contains('pv-on')) { fit(); send(); } });

    // click a text in the preview: jump to the field that holds it
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data || !e.data.eh) { return; }
      if (e.data.eh === 'ready') {
        var w = $('[data-pv-warn]', pv);
        if (!w) { w = el('p', { 'class': 'flash err pv-warn', 'data-pv-warn': '' }); pv.insertBefore(w, stage); }
        w.textContent = e.data.warn ? (pv.getAttribute('data-warn') + e.data.warn) : '';
        w.hidden = !e.data.warn;
        return;
      }
      if (e.data.eh !== 'click') { return; }
      var want = plainText(e.data.text), best = null, bestScore = 0, bestLen = 1e9;
      $$('input[type=text],textarea', form).forEach(function (f) {
        if (f.readOnly || f.hasAttribute('hidden')) { return; }
        var l = f.getAttribute('data-lang');
        if (!f.hasAttribute('data-shared') && l && l !== lang) { return; }
        var v = plainText(f.value);
        if (v.length < 3) { return; }
        var sc = v === want ? 3 : (v.indexOf(want) >= 0 ? 2 : (v.length >= 6 && want.indexOf(v) >= 0 ? 1 : 0));
        if (sc > bestScore || (sc === bestScore && sc > 0 && v.length < bestLen)) { best = f; bestScore = sc; bestLen = v.length; }
      });
      if (!best) { return; }
      if (window.__ehReveal) { window.__ehReveal(best); }
      best.scrollIntoView({ block: 'center', behavior: 'smooth' });
      best.focus({ preventScroll: true });
      best.classList.add('pv-flash');
      setTimeout(function () { best.classList.remove('pv-flash'); }, 1400);
    });

    setOn(saved === null ? !narrow.matches && window.innerWidth >= 1280 : saved === '1');
    if (narrow.matches) { body.classList.remove('pv-on'); }
  }

  /* ------------------------------------------------------------------ collapsible sections + keyboard save */

  // siblings after a form-level heading, up to the next heading, SEO card or the save bar
  function sectionOf(h) {
    var out = [];
    for (var n = h.nextElementSibling; n && n.tagName !== 'H2' && !n.classList.contains('seo') && !n.classList.contains('savebar'); n = n.nextElementSibling) { out.push(n); }
    return out;
  }
  function fold(node, closed) {
    if (node.tagName === 'FIELDSET' || node.classList.contains('seo')) { node.classList.toggle('closed', closed); return; }
    if (node.tagName === 'H2') {
      node.classList.toggle('closed', closed);
      sectionOf(node).forEach(function (x) { x.classList.toggle('sec-hid', closed); });
    }
  }
  function foldTargets() {
    var fs = $$('fieldset.grp').filter(function (f) { return !f.closest('.seo'); });
    return fs.concat($$('.editor > h2'), $$('.seo'));
  }
  // open everything around a field so it is visible (used when jumping from the preview)
  function revealField(f) {
    for (var n = f; n && n !== document.body; n = n.parentNode) {
      if (n.nodeType === 1 && n.matches('fieldset.grp.closed, .seo.closed, .row.closed')) { n.classList.toggle('closed', false); }
    }
    var top = f;
    while (top && top.parentNode && !(top.parentNode.matches && top.parentNode.matches('form.editor'))) { top = top.parentNode; }
    if (top) {
      for (var p = top.previousElementSibling; p; p = p.previousElementSibling) {
        if (p.tagName === 'H2') { if (p.classList.contains('closed')) { fold(p, false); } break; }
      }
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) { return; }
    var all = t.closest('[data-fold]');
    if (all) {
      var closed = all.getAttribute('data-fold') === 'all';
      foldTargets().forEach(function (n) { fold(n, closed); });
      $$('.row-obj').forEach(function (r) { r.classList.toggle('closed', closed); });
      return;
    }
    var lg = t.closest('fieldset.grp > legend');
    if (lg && !lg.closest('.seo')) { var fs = lg.parentNode; fold(fs, !fs.classList.contains('closed')); return; }
    var h2 = t.closest('.editor > h2');
    if (h2) { fold(h2, !h2.classList.contains('closed')); return; }
    var sh = t.closest('.seo-head h2');
    if (sh) { var sec = sh.closest('.seo'); fold(sec, !sec.classList.contains('closed')); }
  });

  // Cmd+S / Ctrl+S saves the screen you are on
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  $$('[data-kbd]').forEach(function (k) { k.textContent = isMac ? '⌘S' : 'Ctrl+S'; });
  function saveNow() {
    var form = $('form[data-editor]') || $('main form.id-form');
    var btn = form ? ($('[type=submit].primary', form) || $('[type=submit]', form)) : null;
    if (!form || !btn) { return false; }
    if (form.requestSubmit) { form.requestSubmit(btn); } else { btn.click(); }
    return true;
  }
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 's' || e.key === 'S')) {
      if ($('.modal')) { return; }
      if (saveNow()) { e.preventDefault(); }
    }
  });
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.eh === 'save') { saveNow(); } });
  window.__ehReveal = revealField;

  /* ------------------------------------------------------------------ themed controls: nothing here is drawn by the browser */

  var rtl = document.documentElement.dir === 'rtl';
  var SVG_CHEV = '<svg viewBox="0 0 12 8" width="12" height="8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1.5l5 5 5-5"/></svg>';
  function fire(n, type) { n.dispatchEvent(new Event(type, { bubbles: true })); }
  function wrapIn(node, tag, cls) {
    var w = el(tag, { 'class': cls });
    node.parentNode.insertBefore(w, node);
    w.appendChild(node);
    return w;
  }

  // one popover at a time (dropdown list, colour picker, calendar)
  var pop = null;
  function popClose() {
    if (!pop) { return; }
    var p = pop; pop = null;
    if (p.node.parentNode) { p.node.parentNode.removeChild(p.node); }
    p.anchor.setAttribute('aria-expanded', 'false');
    if (p.onClose) { p.onClose(); }
  }
  function popPlace(anchor, node) {
    var r = anchor.getBoundingClientRect();
    var w = node.offsetWidth, h = node.offsetHeight;
    var left = rtl ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    var below = window.innerHeight - r.bottom;
    var top = (below >= h + 10 || below >= r.top) ? r.bottom + 6 : r.top - h - 6;
    node.style.left = left + 'px';
    node.style.top = Math.max(8, top) + 'px';
  }
  function popOpen(anchor, node, onClose) {
    popClose();
    node.classList.add('pop');
    node.style.visibility = 'hidden';
    document.body.appendChild(node);
    popPlace(anchor, node);
    node.style.visibility = '';
    anchor.setAttribute('aria-expanded', 'true');
    pop = { node: node, anchor: anchor, onClose: onClose };
  }
  document.addEventListener('pointerdown', function (e) {
    if (pop && !pop.node.contains(e.target) && !pop.anchor.contains(e.target)) { popClose(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pop) { var a = pop.anchor; popClose(); a.focus(); e.stopPropagation(); }
  }, true);
  window.addEventListener('scroll', function (e) { if (pop && !(e.target.nodeType === 1 && pop.node.contains(e.target))) { popClose(); } }, true);
  window.addEventListener('resize', popClose);

  /* dropdown (wraps the real <select>, which stays in the page and keeps the value) */
  function enhanceSelect(sel) {
    if (sel.closest('.dd')) { return; }
    var wrap = wrapIn(sel, 'div', 'dd');
    sel.classList.add('dd-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    var btn = el('button', { type: 'button', 'class': 'dd-btn', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' });
    var lab = el('span', { 'class': 'dd-l' });
    var chev = el('i', { 'class': 'dd-c', 'aria-hidden': 'true' });
    chev.innerHTML = SVG_CHEV;
    btn.appendChild(lab); btn.appendChild(chev);
    wrap.appendChild(btn);
    function sync() {
      var o = sel.options[sel.selectedIndex];
      lab.textContent = o ? o.textContent : '';
      btn.disabled = sel.disabled;
    }
    sync();
    sel.addEventListener('change', sync);
    sel.addEventListener('focus', function () { btn.focus(); });

    var cur = -1, typed = '', typedAt = 0, list = null;
    function items() { return list ? $$('.dd-o', list) : []; }
    function hl(i) {
      var li = items();
      if (!li.length) { return; }
      cur = Math.max(0, Math.min(li.length - 1, i));
      li.forEach(function (n, k) { n.classList.toggle('hl', k === cur); });
      li[cur].scrollIntoView({ block: 'nearest' });
    }
    function choose(i) {
      var o = sel.options[i];
      if (!o || o.disabled) { return; }
      var changed = sel.selectedIndex !== i;
      sel.selectedIndex = i;
      sync();
      popClose();
      if (changed) { fire(sel, 'input'); fire(sel, 'change'); }
      btn.focus();
    }
    function open() {
      if (btn.disabled) { return; }
      list = el('ul', { 'class': 'dd-list', role: 'listbox' });
      $$('option', sel).forEach(function (o, i) {
        var li = el('li', { 'class': 'dd-o' + (i === sel.selectedIndex ? ' on' : '') + (o.disabled ? ' off' : ''), role: 'option', 'data-i': String(i) }, o.textContent);
        if (i === sel.selectedIndex) { li.setAttribute('aria-selected', 'true'); }
        list.appendChild(li);
      });
      list.style.minWidth = btn.offsetWidth + 'px';
      list.addEventListener('mousedown', function (e) { e.preventDefault(); });
      list.addEventListener('click', function (e) { var li = e.target.closest('.dd-o'); if (li) { choose(parseInt(li.getAttribute('data-i'), 10)); } });
      list.addEventListener('mousemove', function (e) { var li = e.target.closest('.dd-o'); if (li) { hl(items().indexOf(li)); } });
      popOpen(btn, list, function () { list = null; });
      hl(sel.selectedIndex);
    }
    btn.addEventListener('click', function () { if (list) { popClose(); } else { open(); } });
    btn.addEventListener('keydown', function (e) {
      var k = e.key;
      if (!list) {
        if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); open(); }
        return;
      }
      if (k === 'ArrowDown') { e.preventDefault(); hl(cur + 1); }
      else if (k === 'ArrowUp') { e.preventDefault(); hl(cur - 1); }
      else if (k === 'Home') { e.preventDefault(); hl(0); }
      else if (k === 'End') { e.preventDefault(); hl(9999); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(cur); }
      else if (k === 'Tab') { popClose(); }
      else if (k.length === 1) {
        var now = Date.now();
        typed = (now - typedAt > 700 ? '' : typed) + k.toLowerCase(); typedAt = now;
        var o = $$('option', sel);
        for (var i = 0; i < o.length; i++) { if (o[i].textContent.trim().toLowerCase().indexOf(typed) === 0) { hl(i); break; } }
      }
    });
  }

  /* file picker (the real input stays, hidden; names show in the page language) */
  function enhanceFile(inp) {
    if (inp.closest('.file')) { return; }
    var wrap = wrapIn(inp, 'div', 'file');
    inp.classList.add('file-native');
    var btn = el('span', { 'class': 'file-btn' });
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>';
    btn.appendChild(document.createTextNode(' ' + (inp.multiple ? T.choose_files : T.choose_file)));
    var nm = el('span', { 'class': 'file-n' }, T.no_file || '');
    wrap.appendChild(btn); wrap.appendChild(nm);
    inp.addEventListener('change', function () {
      var n = inp.files ? inp.files.length : 0;
      nm.textContent = n === 0 ? (T.no_file || '') : n === 1 ? inp.files[0].name : (T.n_files || '{n}').replace('{n}', n);
      wrap.classList.toggle('has', n > 0);
      wrap.classList.remove('invalid');
    });
    if (!inp.closest('label')) { wrap.addEventListener('click', function (e) { if (e.target !== inp) { inp.click(); } }); }
    ['dragenter', 'dragover'].forEach(function (t) { wrap.addEventListener(t, function (e) { e.preventDefault(); wrap.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (t) { wrap.addEventListener(t, function () { wrap.classList.remove('drag'); }); });
    wrap.addEventListener('drop', function (e) {
      e.preventDefault();
      var fl = e.dataTransfer && e.dataTransfer.files;
      if (fl && fl.length) { try { inp.files = fl; fire(inp, 'change'); } catch (x) { /* older browser: use the button */ } }
    });
  }

  /* number with our own up / down buttons */
  function enhanceNumber(inp) {
    if (inp.closest('.num')) { return; }
    var w = wrapIn(inp, 'div', 'num');
    var col = el('span', { 'class': 'num-s' });
    function mk(dir) {
      var b = el('button', { type: 'button', 'class': 'num-b', tabindex: '-1', 'aria-label': dir > 0 ? T.num_up : T.num_down });
      b.innerHTML = '<svg viewBox="0 0 12 8" width="10" height="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir > 0 ? 'M1 6.5l5-5 5 5' : 'M1 1.5l5 5 5-5') + '"/></svg>';
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () {
        try { if (dir > 0) { inp.stepUp(); } else { inp.stepDown(); } } catch (x) { /* out of range */ }
        fire(inp, 'input'); fire(inp, 'change');
      });
      return b;
    }
    col.appendChild(mk(1)); col.appendChild(mk(-1));
    w.appendChild(col);
  }

  /* colour picker */
  function hex2hsv(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) { return null; }
    var n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, hh = 0;
    if (d) { hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; if (hh < 0) { hh += 360; } }
    return { h: hh, s: mx ? d / mx : 0, v: mx };
  }
  function hsv2hex(h, s, v) {
    var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    function p(t) { var s2 = Math.round((t + m) * 255).toString(16); return s2.length < 2 ? '0' + s2 : s2; }
    return '#' + p(r) + p(g) + p(b);
  }
  var SWATCHES = ['#c8f169', '#0b0d10', '#ffffff', '#2563eb', '#7c3aed', '#db2777', '#d33a2c', '#ea8a00', '#14803d', '#0d9488'];
  function enhanceColor(inp) {
    if (inp.closest('.clr')) { return; }
    var start = inp.value || '#888888';
    inp.type = 'hidden';
    var w = wrapIn(inp, 'span', 'clr');
    var btn = el('button', { type: 'button', 'class': 'clr-sw', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': T.pick_color || 'Colour' });
    btn.style.background = start;
    w.insertBefore(btn, inp);
    var lbl = inp.parentNode.parentNode ? $('[data-clr-label]', inp.closest('label,.f,.card') || w.parentNode) : null;
    function paint(v) {
      inp.value = v; btn.style.background = v;
      if (lbl) { lbl.textContent = '\u00a0 ' + v; }
    }
    btn.addEventListener('click', function () {
      if (pop && pop.anchor === btn) { popClose(); return; }
      var st = hex2hsv(inp.value) || { h: 0, s: 0, v: 0.5 };
      var card = el('div', { 'class': 'clr-pop', role: 'dialog' });
      var sv = el('div', { 'class': 'clr-sv' }); var svk = el('i', { 'class': 'clr-k' }); sv.appendChild(svk);
      var hue = el('div', { 'class': 'clr-h' }); var huek = el('i', { 'class': 'clr-k' }); hue.appendChild(huek);
      var sws = el('div', { 'class': 'clr-sws' });
      var hexIn = el('input', { type: 'text', 'class': 'clr-hex', maxlength: '7', dir: 'ltr', spellcheck: 'false' });
      function draw(commit) {
        sv.style.background = 'linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,' + hsv2hex(st.h, 1, 1) + ')';
        svk.style.left = (st.s * 100) + '%'; svk.style.top = ((1 - st.v) * 100) + '%';
        huek.style.left = (st.h / 360 * 100) + '%';
        var v = hsv2hex(st.h, st.s, st.v);
        if (commit) { paint(v); fire(inp, 'input'); fire(inp, 'change'); }
        if (document.activeElement !== hexIn) { hexIn.value = v; }
      }
      function drag(node, fn) {
        node.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          var r = node.getBoundingClientRect();
          function mv(ev) { fn(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); draw(true); }
          function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); }
          document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
          mv(e);
        });
      }
      drag(sv, function (x, y) { st.s = x; st.v = 1 - y; });
      drag(hue, function (x) { st.h = x * 360; });
      SWATCHES.forEach(function (c) {
        var b = el('button', { type: 'button', 'class': 'clr-s', 'aria-label': c });
        b.style.background = c;
        b.addEventListener('click', function () { st = hex2hsv(c); draw(true); });
        sws.appendChild(b);
      });
      hexIn.addEventListener('input', function () {
        var v = hexIn.value.trim(); if (v.charAt(0) !== '#') { v = '#' + v; }
        var n = hex2hsv(v);
        if (n && v.length === 7) { st = n; draw(true); }
      });
      hexIn.addEventListener('blur', function () { draw(false); });
      card.appendChild(sv); card.appendChild(hue); card.appendChild(sws); card.appendChild(hexIn);
      popOpen(btn, card);
      draw(false);
    });
  }

  /* date picker: turns type=date into a text field plus our own calendar */
  function enhanceDate(inp) {
    if (inp.closest('.dt')) { return; }
    inp.type = 'text'; inp.placeholder = 'YYYY-MM-DD'; inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('dir', 'ltr');
    var w = wrapIn(inp, 'div', 'dt');
    var btn = el('button', { type: 'button', 'class': 'dt-b', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': T.pick_date || 'Date' });
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    w.appendChild(btn);
    function iso(d) { function z(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
    function parse(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
    inp.addEventListener('blur', function () { if (inp.value && !parse(inp.value)) { inp.value = ''; fire(inp, 'input'); } });
    btn.addEventListener('click', function () {
      if (pop && pop.anchor === btn) { popClose(); return; }
      var sel = parse(inp.value), view = sel || new Date();
      view = new Date(view.getFullYear(), view.getMonth(), 1);
      var card = el('div', { 'class': 'cal', role: 'dialog' });
      var lang = document.documentElement.lang || 'en';
      function draw() {
        card.textContent = '';
        var head = el('div', { 'class': 'cal-h' });
        var prev = el('button', { type: 'button', 'class': 'cal-n', 'aria-label': '‹' }, rtl ? '›' : '‹');
        var next = el('button', { type: 'button', 'class': 'cal-n', 'aria-label': '›' }, rtl ? '‹' : '›');
        var ttl = el('b', {}, new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(view));
        prev.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); draw(); });
        next.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); draw(); });
        head.appendChild(prev); head.appendChild(ttl); head.appendChild(next); card.appendChild(head);
        var g = el('div', { 'class': 'cal-g' });
        var wd = new Intl.DateTimeFormat(lang, { weekday: 'narrow' });
        for (var i = 0; i < 7; i++) { g.appendChild(el('span', { 'class': 'cal-w' }, wd.format(new Date(2023, 0, 1 + i)))); }
        var first = new Date(view.getFullYear(), view.getMonth(), 1).getDay();
        var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
        for (var b = 0; b < first; b++) { g.appendChild(el('span')); }
        var today = iso(new Date());
        for (var d = 1; d <= days; d++) {
          var dt = new Date(view.getFullYear(), view.getMonth(), d), s = iso(dt);
          var cell = el('button', { type: 'button', 'class': 'cal-d' + (s === inp.value ? ' on' : '') + (s === today ? ' now' : '') }, String(d));
          cell.addEventListener('click', function (v) { return function () { inp.value = v; fire(inp, 'input'); fire(inp, 'change'); popClose(); inp.focus(); }; }(s));
          g.appendChild(cell);
        }
        card.appendChild(g);
        var foot = el('div', { 'class': 'cal-f' });
        var tb = el('button', { type: 'button', 'class': 'btn sm' }, T.today || 'Today');
        var cb = el('button', { type: 'button', 'class': 'btn sm' }, T.clear || 'Clear');
        tb.addEventListener('click', function () { inp.value = today; fire(inp, 'input'); fire(inp, 'change'); popClose(); });
        cb.addEventListener('click', function () { inp.value = ''; fire(inp, 'input'); fire(inp, 'change'); popClose(); });
        foot.appendChild(tb); foot.appendChild(cb); card.appendChild(foot);
      }
      draw();
      popOpen(btn, card);
    });
  }

  /* tooltips: every title="" becomes our own bubble */
  var tipEl = null, tipFor = null;
  function moveTitles(root) {
    $$('[title]', root).forEach(function (n) {
      var t = n.getAttribute('title');
      n.removeAttribute('title');
      if (!t) { return; }
      n.setAttribute('data-tip', t);
      if (!n.getAttribute('aria-label') && !(n.textContent || '').trim()) { n.setAttribute('aria-label', t); }
    });
  }
  function tipShow(n) {
    var side = body.classList.contains('side-min') && n.hasAttribute('data-tip-min') && n.closest('.side');
    var t = n.getAttribute('data-tip') || (side ? n.getAttribute('data-tip-min') : '');
    if (!t) { return; }
    if (!tipEl) { tipEl = el('div', { 'class': 'tip', role: 'tooltip' }); document.body.appendChild(tipEl); }
    tipEl.textContent = t;
    tipEl.style.display = 'block';
    tipFor = n;
    var r = n.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight, left, top;
    if (n.closest('.side')) {
      left = rtl ? r.left - w - 10 : r.right + 10;
      top = r.top + r.height / 2 - h / 2;
    } else {
      left = r.left + r.width / 2 - w / 2;
      top = r.bottom + 8;
      if (top + h > window.innerHeight - 6) { top = r.top - h - 8; }
    }
    tipEl.style.left = Math.max(6, Math.min(left, window.innerWidth - w - 6)) + 'px';
    tipEl.style.top = Math.max(6, top) + 'px';
  }
  function tipHide() { if (tipEl) { tipEl.style.display = 'none'; } tipFor = null; }
  document.addEventListener('mouseover', function (e) {
    var n = e.target.closest ? e.target.closest('[data-tip],[data-tip-min]') : null;
    if (n) { if (n !== tipFor) { tipShow(n); } } else { tipHide(); }
  });
  document.addEventListener('focusin', function (e) { var n = e.target.closest ? e.target.closest('[data-tip],[data-tip-min]') : null; if (n) { tipShow(n); } });
  document.addEventListener('focusout', tipHide);
  document.addEventListener('pointerdown', tipHide, true);
  window.addEventListener('scroll', tipHide, true);

  /* forms: our own required / invalid messages instead of the browser bubble */
  function clearErr(f) {
    var host = f.closest('.dd,.file,.num,.dt,.clr') || f;
    host.classList.remove('invalid');
    var nx = host.nextElementSibling;
    if (nx && nx.classList.contains('fld-err')) { nx.parentNode.removeChild(nx); }
  }
  function validate(form) {
    if (!form.checkValidity) { return true; }
    $$('.fld-err', form).forEach(function (n) { n.parentNode.removeChild(n); });
    $$('.invalid', form).forEach(function (n) { n.classList.remove('invalid'); });
    var bad = $$('input,select,textarea', form).filter(function (f) { return f.willValidate && !f.checkValidity(); });
    if (!bad.length) { return true; }
    bad.forEach(function (f) {
      var host = f.closest('.dd,.file,.num,.dt,.clr') || f;
      host.classList.add('invalid');
      host.parentNode.insertBefore(el('small', { 'class': 'fld-err', role: 'alert' }, f.validity.valueMissing ? T.field_required : T.field_invalid), host.nextSibling);
    });
    var f0 = bad[0];
    revealField(f0);
    var host0 = f0.closest('.dd,.file,.num,.dt,.clr') || f0;
    host0.scrollIntoView({ block: 'center', behavior: 'smooth' });
    var fo = f0.type === 'hidden' || f0.classList.contains('dd-native') || f0.classList.contains('file-native') ? $('button,input', host0) : f0;
    if (fo && fo.focus) { fo.focus({ preventScroll: true }); }
    toast(T.fix_fields || 'Please fix the highlighted fields', 'err');
    return false;
  }
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.invalid,.fld-err') !== null || (e.target.classList && e.target.classList.contains('invalid'))) { clearErr(e.target); } });
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('.invalid')) { clearErr(e.target); } });

  function enhance(root) {
    moveTitles(root);
    $$('form', root).forEach(function (f) { f.setAttribute('novalidate', ''); });
    $$('select', root).forEach(enhanceSelect);
    $$('input[type=file]', root).forEach(enhanceFile);
    $$('input[type=number]', root).forEach(enhanceNumber);
    $$('input[type=color]', root).forEach(enhanceColor);
    $$('input[type=date]', root).forEach(enhanceDate);
    $$('.side nav .mg-h, .side .plain', root).forEach(function (n) {
      var s = $('span', n);
      if (s && !n.hasAttribute('data-tip-min')) { n.setAttribute('data-tip-min', s.textContent.trim()); }
    });
  }

  /* leaving the page with unsaved changes: our own question first, the browser's only as a last resort (closing the tab) */
  document.addEventListener('click', function (e) {
    if (!dirty || submitting || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) { return; }
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(href)) { return; }
    e.preventDefault();
    ask(T.leave_msg, T.leave_ok, true, T.leave_stay, T.leave_title).then(function (ok) { if (ok) { dirty = false; location.href = a.href; } });
  }, true);

  /* left menu: collapse to icons so the editor and the live preview get the room */
  function applySide(min, remember) {
    body.classList.toggle('side-min', min);
    var b = $('[data-side-toggle]');
    if (b) {
      var txt = min ? T.side_expand : T.side_collapse;
      b.setAttribute('data-tip', txt); b.setAttribute('aria-label', txt); b.setAttribute('aria-pressed', min ? 'true' : 'false');
    }
    tipHide();
    if (remember) { try { localStorage.setItem('eh-side', min ? '1' : '0'); } catch (x) { /* private mode */ } }
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 260);
  }
  var sideSaved = null;
  try { sideSaved = localStorage.getItem('eh-side'); } catch (x) { /* none */ }
  applySide(sideSaved === '1', false);
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-side-toggle]')) { applySide(!body.classList.contains('side-min'), true); }
  });

  /* main sections start closed; what is inside them opens with them. Long lists keep their items folded. */
  function foldDefault() {
    var form = $('form[data-editor]');
    if (!form) { return; }
    function underHeading(n) {
      var top = n;
      while (top && top.parentNode && top.parentNode !== form) { top = top.parentNode; }
      for (var p = top ? top.previousElementSibling : null; p; p = p.previousElementSibling) { if (p.tagName === 'H2') { return true; } }
      return false;
    }
    var tops = foldTargets().filter(function (n) {
      if (n.tagName === 'FIELDSET') { return !n.parentNode.closest('fieldset.grp') && !underHeading(n); }
      return true;
    });
    if (tops.length > 1) { tops.forEach(function (n) { fold(n, true); }); }
  }

  /* ------------------------------------------------------------------ delete popover in the lists: fixed on screen so the table card can never clip it */
  function placeDel(d) {
    var f = d.querySelector('form');
    if (!f) { return; }
    var r = d.getBoundingClientRect();
    var w = Math.min(340, window.innerWidth * 0.8);
    var rtl = document.documentElement.dir === 'rtl';
    f.style.width = w + 'px';
    var left = rtl ? r.left : r.right - w;
    f.style.left = Math.max(8, Math.min(left, window.innerWidth - w - 8)) + 'px';
    var h = f.offsetHeight;
    var top = r.bottom + 8;
    if (top + h > window.innerHeight - 8) { top = Math.max(8, r.top - h - 8); } // no room below: open upwards
    f.style.top = top + 'px';
  }
  function closeDel(except) {
    $$('details.del[open]').forEach(function (d) { if (d !== except) { d.open = false; } });
  }
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.matches && d.matches('details.del') && d.open) { closeDel(d); placeDel(d); }
  }, true);
  document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('details.del'))) { closeDel(null); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDel(null); } });
  window.addEventListener('resize', function () { closeDel(null); });
  window.addEventListener('scroll', function () { closeDel(null); }, true);

  /* ------------------------------------------------------------------ login screen: the mascot covers its eyes while a password is typed, peeks when it is shown, shakes the card on a wrong password */
  function initAuth() {
    var auth = $('.auth');
    if (!auth) { return; }
    function row(t) { var r = t && t.closest ? t.closest('.inp') : null; return r && r.querySelector('input[name=password]') ? r : null; }
    document.addEventListener('focusin', function (e) { if (row(e.target)) { auth.classList.add('cover'); } });
    document.addEventListener('focusout', function (e) {
      var r = row(e.target);
      if (r && !(e.relatedTarget && r.contains(e.relatedTarget))) { auth.classList.remove('cover', 'peek'); } // moving to the eye button keeps the paws up
    });
    document.addEventListener('click', function (e) {
      if (!(e.target.closest && e.target.closest('[data-eye]'))) { return; }
      var inp = $('.auth-card input[name=password]');
      if (inp) { inp.focus(); } // keeps the paws up in every browser, even where a button does not take focus on click
      auth.classList.add('cover');
      auth.classList.toggle('peek', !!inp && inp.type === 'text');
    });
    if ($('.auth-card .flash.err')) { auth.classList.add('oops'); }

    /* the sleepy mascot on the card: eyes follow the typed email and the mouse, wide awake while you type */
    var pl = $('.pal .pl'), pr = $('.pal .pr'), pal = $('.pal'), email = $('.auth-card input[name=email]');
    if (!pl || !pr || !pal) { return; }
    function look(x, y) {
      var t = 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')';
      pl.setAttribute('transform', t);
      pr.setAttribute('transform', t);
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function followText() {
      auth.classList.add('awake');
      look(-5 + 10 * Math.min(email.value.length, 26) / 26, 3.5);
    }
    if (email) {
      ['focus', 'input', 'keyup', 'click'].forEach(function (ev) { email.addEventListener(ev, followText); });
      email.addEventListener('blur', function () { if (!email.value) { auth.classList.remove('awake'); } });
    }
    document.addEventListener('mousemove', function (e) {
      if (auth.classList.contains('cover') || document.activeElement === email) { return; }
      var r = pal.getBoundingClientRect();
      look(clamp((e.clientX - (r.left + r.width / 2)) / 70, -5, 5), clamp((e.clientY - (r.top + r.height * 0.6)) / 70, -3, 4));
    });
  }

  initRegion(document);
  initAuth();
  flashToToasts();
  foldDefault();
  initSeo();
  initPreview();
  window.EH = { build: buildPayload, enhance: enhance }; // used by the automated round-trip test
})();
