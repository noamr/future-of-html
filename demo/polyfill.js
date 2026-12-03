/**
 * Lightweight polyfill for the "Future of HTML" demo.
 * Uses native Chrome Canary features (Command Invokers, <dialog closedby>,
 * Interest Invokers `interestfor`) when present, and polyfills the
 * incubating primitives:
 *   1. <template src="..."> (Declarative Fragment Includes)
 *   2. <form partial> + <input autosubmit> (Declarative Partial Navigations)
 *   3. command="toggle-overscroll" + <button activate-on-snap>
 *   4. <error for="..."> (Mozilla's validation error element)
 *   5. <link rel="messages"> + msg / msg-* (WHATWG DOM Localization / MF2)
 */
(function () {
  // 1. Declarative Fragment Includes: <template src="...">
  async function loadIncludes(root = document) {
    const templates = Array.from(root.querySelectorAll('template[src]'));
    await Promise.all(templates.map(async (tpl) => {
      const src = tpl.getAttribute('src');
      const res = await fetch(src);
      const html = await res.text();
      const range = document.createRange();
      const frag = range.createContextualFragment(html);
      const parent = tpl.parentNode;
      tpl.replaceWith(frag);
      wireSnapButtons(parent);
      wireInterestFallback(parent);
      applyLocale(currentLocale, parent);
    }));
  }

  // 2. Overscroll drawer toggle (extends Command Invokers)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[command="toggle-overscroll"]');
    if (!btn) return;
    const target = document.getElementById(btn.getAttribute('commandfor'));
    if (!target) return;
    const open = target.classList.toggle('open');
    target.inert = !open;
  });

  // 3. Snap-to-Activate: <button activate-on-snap> triggers when row snaps open
  function wireSnapButtons(root = document) {
    root.querySelectorAll('article.row').forEach((row) => {
      if (row.dataset.snapWired) return;
      row.dataset.snapWired = '1';
      let timer;
      row.addEventListener('scroll', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const maxScroll = row.scrollWidth - row.clientWidth;
          if (maxScroll > 20 && Math.abs(row.scrollLeft) > maxScroll * 0.7) {
            const btn = row.querySelector('button[activate-on-snap]');
            if (btn) btn.click();
          }
        }, 120);
      }, { passive: true });
    });
  }

  // 4. Interest Invokers fallback (only if browser doesn't support `interestfor`)
  const hasNativeInterest = 'interestForElement' in HTMLAnchorElement.prototype;
  function wireInterestFallback(root = document) {
    if (hasNativeInterest) return;
    root.querySelectorAll('[interestfor]').forEach((el) => {
      if (el.dataset.interestWired) return;
      el.dataset.interestWired = '1';
      const pop = document.getElementById(el.getAttribute('interestfor'));
      if (!pop) return;
      let timer;
      const show = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const r = el.getBoundingClientRect();
          pop.style.top = `${r.bottom + 6}px`;
          pop.style.left = `${r.left}px`;
          pop.showPopover?.();
        }, 250);
      };
      const hide = () => {
        clearTimeout(timer);
        timer = setTimeout(() => pop.hidePopover?.(), 150);
      };
      el.addEventListener('mouseenter', show);
      el.addEventListener('focus', show);
      el.addEventListener('mouseleave', hide);
      el.addEventListener('blur', hide);
    });
  }

  // 5. <form partial> + <input autosubmit> (in-memory mock server for GitHub Pages)
  function updateUnreadCounts() {
    const unread = document.querySelectorAll('#messages article.row[data-unread="true"]:not([hidden])').length;
    const badge = document.getElementById('unread-badge');
    if (badge) badge.textContent = unread;
    const label = document.getElementById('unread-label');
    if (label) {
      label.setAttribute('msg-count', String(unread));
      applyLocale(currentLocale, label.parentNode);
    }
  }

  function handlePartialForm(form) {
    const action = form.getAttribute('action') || '';
    const data = new FormData(form);

    if (action === '/inbox') {
      const q = (data.get('q') || '').toString().toLowerCase().trim();
      const unreadOnly = data.get('unread') === 'on';
      document.querySelectorAll('#messages article.row').forEach((row) => {
        const text = row.textContent.toLowerCase();
        const isUnread = row.dataset.unread === 'true';
        row.hidden = (q && !text.includes(q)) || (unreadOnly && !isUnread);
      });
      updateUnreadCounts();
    } else if (action.startsWith('/archive/')) {
      const row = form.closest('article.row');
      if (row) {
        row.style.transition = 'opacity 0.2s, transform 0.2s';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-40px)';
        setTimeout(() => { row.remove(); updateUnreadCounts(); }, 200);
      }
    } else if (action === '/send') {
      const dialog = form.closest('dialog');
      const to = data.get('to');
      const subject = data.get('subject');
      const row = document.createElement('article');
      row.className = 'row';
      row.dataset.unread = 'true';
      row.innerHTML = `
        <div class="row-main">
          <div class="row-top">
            <div><span class="unread-dot"></span><span class="sender-link">To: ${escapeHtml(to)}</span></div>
            <span style="color:var(--muted); font-size:0.78rem;">now</span>
          </div>
          <span class="thread-link">${escapeHtml(subject)}</span>
        </div>
        <form class="row-archive" action="/archive/new" method="post" partial overscrollarea>
          <button activate-on-snap msg="archive">Archive</button>
        </form>`;
      document.getElementById('messages').prepend(row);
      wireSnapButtons(row.parentNode);
      applyLocale(currentLocale, row);
      updateUnreadCounts();
      form.reset();
      dialog?.close();
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form.matches('form[partial]')) return;
    e.preventDefault();
    if (!form.checkValidity()) return;
    handlePartialForm(form);
  });

  // Partial link navigations: <a href="..." partial>
  document.addEventListener('click', async (e) => {
    const link = e.target.closest('a[partial]');
    if (!link) return;
    e.preventDefault();
    const href = link.getAttribute('href');
    const pane = document.getElementById('thread-pane');
    if (!pane || !href) return;
    document.querySelectorAll('#messages article.row.selected').forEach((r) => r.classList.remove('selected'));
    const row = link.closest('article.row');
    if (row) {
      row.classList.add('selected');
      row.dataset.unread = 'false';
      row.querySelector('.unread-dot')?.remove();
      updateUnreadCounts();
    }
    const res = await fetch(href);
    pane.innerHTML = await res.text();
  });

  // Auto-submitting inputs: <input autosubmit>
  let debounce;
  function onAutoSubmit(e) {
    const input = e.target;
    if (!input.hasAttribute('autosubmit') || !input.form) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => input.form.requestSubmit(), input.type === 'checkbox' ? 0 : 120);
  }
  document.addEventListener('input', onAutoSubmit);
  document.addEventListener('change', onAutoSubmit);

  // 6. <error for="..."> polyfill (Mozilla / Keith Cirkel)
  function syncError(input) {
    const err = document.querySelector(`error[for="${CSS.escape(input.id)}"]`);
    if (!err) return;
    let msgSpan = err.querySelector('.validation-message');
    if (!msgSpan) {
      msgSpan = document.createElement('span');
      msgSpan.className = 'validation-message';
      err.prepend(msgSpan);
    }
    const invalid = !input.validity.valid;
    msgSpan.textContent = invalid ? input.validationMessage : '';
    err.classList.toggle('visible', invalid);
    input.classList.toggle('is-invalid', invalid);
  }

  document.addEventListener('invalid', (e) => {
    const input = e.target;
    if (!document.querySelector(`error[for="${CSS.escape(input.id)}"]`)) return;
    e.preventDefault(); // suppress native bubble in favor of <error>
    syncError(input);
  }, true);

  document.addEventListener('input', (e) => {
    if (e.target.id) syncError(e.target);
  });

  // 7. DOM Localization polyfill (<link rel="messages"> + msg / msg-count)
  const bundles = {};
  let currentLocale = 'en';

  function parseMsgFile(text) {
    const map = {};
    const lines = text.split('\n');
    let key = null;
    let plurals = null;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      if (raw.startsWith('  ') && key) {
        plurals = plurals || {};
        const m = line.match(/^(one|\*)\s+\{\{(.*)\}\}$/);
        if (m) plurals[m[1]] = m[2];
        map[key] = plurals;
      } else {
        const idx = line.indexOf('=');
        if (idx === -1) continue;
        key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        plurals = null;
        if (val) map[key] = val;
      }
    }
    return map;
  }

  async function loadMessages() {
    const links = Array.from(document.querySelectorAll('link[rel="messages"]'));
    await Promise.all(links.map(async (link) => {
      const locale = link.dataset.locale || 'en';
      const res = await fetch(link.getAttribute('href'));
      bundles[locale] = parseMsgFile(await res.text());
    }));
  }

  function applyLocale(locale, root = document) {
    currentLocale = locale;
    const bundle = bundles[locale];
    if (!bundle) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'he' ? 'rtl' : 'ltr';

    root.querySelectorAll('[msg]').forEach((el) => {
      const key = el.getAttribute('msg');
      const entry = bundle[key];
      if (!entry) return;
      if (typeof entry === 'string') {
        el.textContent = entry;
      } else {
        const count = Number(el.getAttribute('msg-count') ?? 0);
        const tpl = (count === 1 && entry.one) ? entry.one : (entry['*'] || '');
        el.textContent = tpl.replace('{$count}', String(count));
      }
    });
  }

  document.getElementById('localePicker')?.addEventListener('change', (e) => {
    applyLocale(e.target.value);
  });

  // Boot
  (async function init() {
    await loadMessages();
    await loadIncludes();
    applyLocale(currentLocale);
  })();
})();
