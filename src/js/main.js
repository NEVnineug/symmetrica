/* Symmetrica — site interactions (vanilla, no dependencies) */
(() => {
  'use strict';
  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const CFG = window.SYM || {};
  d.documentElement.classList.add('js');

  /* ---------- header state ---------- */
  const header = $('.header');
  const mbar = $('.mbar');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    if (mbar) mbar.classList.toggle('is-visible', y > 420);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mega menu ---------- */
  $$('[data-mega]').forEach((btn) => {
    const panel = d.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    let t;
    const open = () => { clearTimeout(t); closeAllMega(btn); btn.setAttribute('aria-expanded', 'true'); panel.classList.add('is-open'); };
    const close = () => { btn.setAttribute('aria-expanded', 'false'); panel.classList.remove('is-open'); };
    const later = () => { t = setTimeout(close, 180); };
    btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
    if (matchMedia('(hover: hover)').matches) {
      btn.addEventListener('mouseenter', open);
      btn.addEventListener('mouseleave', later);
      panel.addEventListener('mouseenter', () => clearTimeout(t));
      panel.addEventListener('mouseleave', later);
    }
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.focus(); } });
    btn._close = close;
  });
  function closeAllMega(except) { $$('[data-mega]').forEach((b) => b !== except && b._close && b._close()); }
  d.addEventListener('click', (e) => { if (!e.target.closest('.mega, [data-mega]')) closeAllMega(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllMega(); });

  /* ---------- mobile drawer ---------- */
  const burger = $('.burger');
  const drawer = $('#drawer');
  if (burger && drawer) {
    const set = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
      drawer.classList.toggle('is-open', open);
      d.body.classList.toggle('no-scroll', open);
      drawer.inert = !open;
    };
    drawer.inert = true;
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) { set(false); burger.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 1080) set(false); });
  }

  /* ---------- booking modal ---------- */
  const modal = $('#book');
  const openModal = (service, source) => {
    if (!modal) return;
    const sel = $('select[name="service"]', modal);
    if (sel && service) {
      const opt = [...sel.options].find((o) => o.value === service);
      if (!opt) sel.add(new Option(service, service, true, true));
      sel.value = service;
    }
    const src = $('input[name="source"]', modal);
    if (src) src.value = source || 'modal';
    const form = $('form', modal);
    form && form.classList.remove('is-sent');
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    setTimeout(() => { const f = $('input[name="name"]', modal); f && f.focus(); }, 60);
    push('booking_open', { service: service || '', source: source || '' });
  };
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (!b) return;
    e.preventDefault();
    openModal(b.getAttribute('data-book') || '', b.getAttribute('data-src') || '');
  });
  if (modal) {
    $$('[data-close]', modal).forEach((b) => b.addEventListener('click', () => modal.close()));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  }

  /* ---------- forms ---------- */
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  try {
    const qs = new URLSearchParams(location.search);
    const found = {};
    utmKeys.forEach((k) => { if (qs.get(k)) found[k] = qs.get(k); });
    if (Object.keys(found).length) sessionStorage.setItem('sym_utm', JSON.stringify(found));
  } catch (e) {}
  const getUtm = () => { try { return JSON.parse(sessionStorage.getItem('sym_utm') || '{}'); } catch (e) { return {}; } };

  const formatPhone = (v) => {
    let digits = v.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) digits = '38' + digits;
    // "+38 (0" is pre-filled on focus: a user who then types the full 0XX… number must not get a doubled 0
    while (digits.startsWith('3800')) digits = '380' + digits.slice(4);
    if (digits.startsWith('380') || digits.startsWith('38')) {
      digits = digits.slice(0, 12);
      const p = digits.padEnd(12, ' ');
      let out = '+' + p.slice(0, 2) + ' (' + p.slice(2, 5) + ') ' + p.slice(5, 8) + '-' + p.slice(8, 10) + '-' + p.slice(10, 12);
      return out.replace(/[\s)(-]+$/g, '').trimEnd();
    }
    return '+' + digits.slice(0, 15);
  };
  $$('input[type="tel"]').forEach((inp) => {
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 3) inp.value = ''; });
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart === inp.value.length;
      inp.value = formatPhone(inp.value);
      if (pos) inp.setSelectionRange(inp.value.length, inp.value.length);
    });
  });

  const validate = (form) => {
    let ok = true;
    $$('[data-validate]', form).forEach((inp) => {
      const field = inp.closest('.field');
      let valid = true;
      const type = inp.getAttribute('data-validate');
      const val = inp.value.trim();
      if (type === 'name') valid = val.length >= 2;
      if (type === 'phone') { const n = val.replace(/\D/g, ''); valid = n.length >= 10 && n.length <= 15; }
      if (type === 'required') valid = val.length > 0;
      field && field.classList.toggle('is-invalid', !valid);
      inp.setAttribute('aria-invalid', String(!valid));
      if (!valid && ok) { inp.focus(); ok = false; }
    });
    return ok;
  };

  function push(event, data) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, data || {})); } catch (e) {} }

  $$('form[data-lead]').forEach((form) => {
    $$('[data-validate]', form).forEach((inp) => inp.addEventListener('input', () => {
      const f = inp.closest('.field');
      if (f && f.classList.contains('is-invalid')) f.classList.remove('is-invalid');
    }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('.hp input', form) && $('.hp input', form).value) return; // bot
      if (!validate(form)) return;
      const btn = $('button[type="submit"]', form);
      const label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Надсилаємо…'; }
      const data = Object.fromEntries(new FormData(form).entries());
      delete data.website;
      Object.assign(data, getUtm(), { page: location.pathname, page_title: d.title, form: form.getAttribute('data-lead') || 'lead', ts: new Date().toISOString() });
      let sent = false;
      const endpoint = CFG.formEndpoint;
      if (endpoint) {
        try {
          const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
          sent = res.ok;
        } catch (err) { sent = false; }
      } else if (CFG.integrations && CFG.integrations.productionHost && location.hostname.replace(/^www\./, '') === CFG.integrations.productionHost) {
        // Production without a configured endpoint: never pretend the lead was sent — ask to call instead.
        sent = false;
        console.error('[Symmetrica] formEndpoint не налаштовано: заявки не надсилаються. Див. README → «Підключення заявок».');
      } else {
        // No endpoint configured (preview build): keep the lead locally for QA.
        try { const q = JSON.parse(localStorage.getItem('sym_leads') || '[]'); q.push(data); localStorage.setItem('sym_leads', JSON.stringify(q.slice(-20))); } catch (err) {}
        console.info('[Symmetrica] formEndpoint не налаштовано — заявку збережено лише локально:', data);
        sent = true;
      }
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
      if (sent) {
        form.classList.add('is-sent');
        push('generate_lead', { form_name: data.form, service: data.service || '' });
        if (window.fbq) try { window.fbq('track', 'Lead'); } catch (err) {}
        form.reset();
      } else {
        const err = $('.form__fail', form);
        if (err) err.hidden = false;
      }
    });
  });

  /* ---------- decorative muted videos: load & play only when visible, respect reduced motion ---------- */
  const lazyVideos = $$('video[data-lazy-video]');
  if (lazyVideos.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vio = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.getAttribute('src')) v.src = v.getAttribute('data-lazy-video');
        v.play().catch(() => {});
      } else if (v.getAttribute('src')) v.pause();
    }), { rootMargin: '200px 0px' });
    lazyVideos.forEach((v) => vio.observe(v));
  }

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = d.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          select(n, true);
        }
      });
    });
  });

  /* ---------- lite YouTube ---------- */
  d.addEventListener('click', (e) => {
    const v = e.target.closest('[data-yt]');
    if (!v || v.querySelector('iframe')) return;
    e.preventDefault();
    const id = v.getAttribute('data-yt');
    const f = d.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    f.title = v.getAttribute('aria-label') || 'Відео';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    v.appendChild(f);
    push('video_play', { video_id: id });
  });

  /* ---------- carousels ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel__track', root);
    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    if (!track) return;
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 18 : 300; };
    const upd = () => {
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });

  /* ---------- review expand ---------- */
  $$('.review').forEach((r) => {
    const t = $('.review__text', r);
    const b = $('.review__more', r);
    if (!t || !b) return;
    requestAnimationFrame(() => {
      if (t.scrollHeight <= t.clientHeight + 8) { t.classList.remove('is-clamped'); b.remove(); return; }
    });
    b.addEventListener('click', () => {
      const open = t.classList.toggle('is-clamped');
      b.textContent = open ? 'Читати повністю' : 'Згорнути';
      b.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- doctor filter ---------- */
  const filter = $('[data-filter]');
  if (filter) {
    const cards = $$('[data-cat]');
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-f]');
      if (!b) return;
      $$('button', filter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.getAttribute('data-f');
      cards.forEach((c) => { c.hidden = f !== 'all' && !c.getAttribute('data-cat').split(' ').includes(f); });
    });
  }

  /* ---------- scrollspy (in-page nav) ---------- */
  const spyLinks = $$('[data-spy] a[href^="#"]');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    spyLinks.forEach((a) => { const s = d.getElementById(decodeURIComponent(a.hash.slice(1))); if (s) map.set(s, a); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          spyLinks.forEach((a) => a.classList.remove('is-active'));
          const a = map.get(en.target);
          if (a) { a.classList.add('is-active'); const list = a.closest('.pnav__list, .price-nav'); if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' }); }
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    map.forEach((_, s) => io.observe(s));
  }

  /* ---------- reveal on scroll ---------- */
  const rev = $$('.reveal');
  if (rev.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add('is-in'));

  /* ---------- count-up ---------- */
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.getAttribute('data-count'));
    const fmt = (n) => (el.getAttribute('data-dec') ? n.toFixed(1) : Math.round(n).toLocaleString('uk-UA').replace(/ /g, ' '));
    const suffix = el.getAttribute('data-suffix') || '';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(end * e) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
  });

  /* ---------- click-to-load map ---------- */
  $$('[data-map]').forEach((m) => {
    const btn = $('button', m);
    btn && btn.addEventListener('click', () => {
      const f = d.createElement('iframe');
      f.src = m.getAttribute('data-map');
      f.title = 'Карта: Symmetrica, Львів, вул. Щирецька, 36';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f);
      btn.remove();
    });
  });

  /* ---------- analytics: clicks on phone / messengers ---------- */
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (a) push(a.href.startsWith('tel:') ? 'phone_click' : 'email_click', { link: a.href });
  });

  /* ---------- third-party integrations (production domain only) ---------- */
  const integ = CFG.integrations || {};
  if (integ.productionHost && location.hostname.replace(/^www\./, '') === integ.productionHost) {
    const load = () => {
      if (integ.gtm) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        const s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + integ.gtm; d.head.appendChild(s);
      }
      if (integ.fbPixel) {
        /* eslint-disable */
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,d,'script','https://connect.facebook.net/en_US/fbevents.js');
        /* eslint-enable */
        window.fbq('init', integ.fbPixel); window.fbq('track', 'PageView');
      }
      const bt = integ.binotel || {};
      [['chat', bt.chat], ['getcall', bt.getcall]].forEach(([kind, hash]) => {
        if (!hash) return;
        const s = d.createElement('script'); s.async = true;
        s.src = 'https://widgets.binotel.com/' + kind + '/widgets/' + hash + '.js';
        d.body.appendChild(s);
      });
    };
    if (d.readyState === 'complete') setTimeout(load, 1200); else window.addEventListener('load', () => setTimeout(load, 1200));
  }
})();
