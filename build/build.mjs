// Static site generator for symmetrica.ua redesign.
// Usage: BASE=/ node build/build.mjs   (BASE=/symmetrica/ for GitHub Pages project site)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, BASE, SITE, esc, attr, tidy, fmtPrice, u, asset, abs, pic, imgUrl, isIconish, ic, sprite, LOGO, rings, stars, btnBook, btnCall, sectionHead, leadForm, videoCard, ytId, leadBlock } from './ui.mjs';
import { CATS, ALL_SERVICES, byKey, BOOK_OPTIONS, SKIP_SECTIONS, ABOUT_NAV, TILE } from './catalog.mjs';

const DIST = path.join(ROOT, 'dist');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', p), 'utf8'));
const HOME = J('home.json');
const FAQ = J('faq.json');
const DOCTORS = J('doctors.json');
const PAGE = (k) => J(`pages/${k}.json`);
const pages = []; // for sitemap

/* ======================================================================
   LAYOUT
   ====================================================================== */
function head({ title, description, path: p, image, jsonld = [], noindex = false }) {
  const canonical = abs(p);
  const ogImg = image ? imgUrl(image, 1600) : abs('/assets/og.jpg');
  const org = {
    '@context': 'https://schema.org', '@type': 'Dentist', '@id': SITE.domain + '/#clinic', name: 'Symmetrica — центр стоматологічного відновлення', url: SITE.domain + '/',
    logo: abs('/assets/logo.svg'), image: abs('/assets/og.jpg'), telephone: SITE.phone, email: SITE.email, priceRange: '₴₴',
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Щирецька, 36', addressLocality: 'Львів', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '20:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '19:00' },
    ],
    sameAs: SITE.social.map((s) => s.url),
  };
  const ld = [org, ...jsonld];
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#21132b">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Symmetrica">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('assets/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('assets/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${asset('assets/apple-touch-icon.png')}">
<link rel="preload" href="${asset('assets/fonts/nunito-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/main.css')}?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, '\\u003c')}</script>
<script>window.SYM=${JSON.stringify({ formEndpoint: SITE.integrations.formEndpoint, integrations: { productionHost: SITE.integrations.productionHost, gtm: SITE.integrations.gtm, fbPixel: SITE.integrations.fbPixel, binotel: SITE.integrations.binotel } })};</script>
</head>`;
}

function megaServices() {
  const cols = CATS.map((c) => `<div class="mega__col"><h3>${esc(c.title)}</h3>${c.services.map((s) => `<a href="${u(s.path)}">${esc(s.title)}</a>`).join('')}</div>`).join('');
  return `<div class="mega" id="mega-services"><div class="container mega__inner"><div class="mega__cols">${cols}</div>
    <div class="mega__promo dark">${rings()}<span class="eyebrow">Перший крок</span><h3 class="h4">Повна цифрова діагностика за один візит</h3><p>КТ, інтраоральне сканування, T-Scan, міографія та функціональні тести — і детальний план лікування за 72 години.</p>${btnBook('Записатися', { service: 'Повна цифрова діагностика', src: 'mega', cls: 'btn--light btn--sm' })}<a class="link-arrow" href="${u('/services')}">Усі послуги ${ic('arrow')}</a></div>
  </div></div>`;
}
function megaAbout() {
  return `<div class="mega" id="mega-about"><div class="container mega__inner"><div class="mega__cols" style="grid-template-columns:repeat(2,1fr)">
    <div class="mega__col"><h3>Symmetrica</h3>${ABOUT_NAV.slice(0, 4).map((a) => `<a href="${u(a.path)}">${esc(a.title)}</a>`).join('')}</div>
    <div class="mega__col"><h3>Для фахівців</h3>${ABOUT_NAV.slice(4).map((a) => `<a href="${u(a.path)}">${esc(a.title)}</a>`).join('')}</div></div>
    <div class="mega__promo dark">${rings()}<span class="eyebrow">Пацієнтам з-за кордону</span><h3 class="h4">Лікування у Львові з персональним супроводом</h3><p>Онлайн-консультація, трансфер, проживання та комунікація різними мовами.</p><a class="btn btn--light btn--sm" href="${u('/medical-tourism')}">Детальніше ${ic('arrow', 'i--arrow')}</a></div>
  </div></div>`;
}

function header(current) {
  const cur = (p) => (current === p ? ' aria-current="page"' : '');
  return `<a class="skip-link" href="#main">Перейти до змісту</a>
<header class="header" id="top">
  <div class="header__inner">
    <a class="logo" href="${u('/')}" aria-label="Symmetrica — на головну">${LOGO}</a>
    <nav class="nav" aria-label="Головне меню">
      <button class="nav__btn" type="button" data-mega aria-expanded="false" aria-controls="mega-services">Послуги ${ic('chevron')}</button>
      <a class="nav__link" href="${u('/prices')}"${cur('/prices')}>Ціни</a>
      <a class="nav__link" href="${u('/our-doctors')}"${cur('/our-doctors')}>Лікарі</a>
      <a class="nav__link" href="${u('/testimonials')}"${cur('/testimonials')}>Відгуки</a>
      <button class="nav__btn" type="button" data-mega aria-expanded="false" aria-controls="mega-about">Про центр ${ic('chevron')}</button>
      <a class="nav__link" href="${u('/contacts')}"${cur('/contacts')}>Контакти</a>
    </nav>
    <div class="header__actions">
      <a class="header__phone" href="tel:${SITE.phone}"><strong>${SITE.phoneDisplay}</strong><span>Пн–Пт 9–20, Сб 9–19</span></a>
      ${btnBook('Записатися', { src: 'header', cls: 'btn--sm' })}
      <a class="header__call-mobile" href="tel:${SITE.phone}" aria-label="Зателефонувати ${SITE.phoneDisplay}">${ic('phone')}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Відкрити меню"><span></span></button>
    </div>
  </div>
  ${megaServices()}${megaAbout()}
</header>
<div class="drawer" id="drawer">
  <details class="drawer__group"><summary>Послуги ${ic('chevron')}</summary><div class="drawer__sub">${CATS.map((c) => `<h4>${esc(c.title)}</h4>${c.services.map((s) => `<a href="${u(s.path)}">${esc(s.title)}</a>`).join('')}`).join('')}<a href="${u('/services')}" style="color:var(--violet);font-weight:800">Усі послуги →</a></div></details>
  <a class="drawer__link" href="${u('/prices')}">Ціни ${ic('arrow')}</a>
  <a class="drawer__link" href="${u('/paketni-propoziciyi')}">Пакетні пропозиції ${ic('arrow')}</a>
  <a class="drawer__link" href="${u('/our-doctors')}">Лікарі ${ic('arrow')}</a>
  <a class="drawer__link" href="${u('/testimonials')}">Відгуки ${ic('arrow')}</a>
  <details class="drawer__group"><summary>Про центр ${ic('chevron')}</summary><div class="drawer__sub">${ABOUT_NAV.map((a) => `<a href="${u(a.path)}">${esc(a.title)}</a>`).join('')}</div></details>
  <a class="drawer__link" href="${u('/contacts')}">Контакти ${ic('arrow')}</a>
  <div class="drawer__contacts">
    ${btnBook('Записатися на консультацію', { src: 'drawer', cls: 'btn--lg btn--block' })}
    <a class="btn btn--ghost btn--lg btn--block" href="tel:${SITE.phone}">${ic('phone')} ${SITE.phoneDisplay}</a>
    <p class="note center">${esc(SITE.address)} · Пн–Пт 09:00–20:00, Сб 09:00–19:00</p>
  </div>
</div>`;
}

function footer() {
  const col = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([t, p]) => `<li><a href="${u(p)}">${esc(t)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="footer dark">${rings()}
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="logo" href="${u('/')}" aria-label="Symmetrica — на головну">${LOGO}</a>
        <p class="footer__slogan">${SITE.slogan.join('<br>')}</p>
        <div class="footer__contact">
          <a class="footer__phone" href="tel:${SITE.phone}">${SITE.phoneDisplay}</a>
          <a href="mailto:${SITE.email}">${ic('mail')} ${SITE.email}</a>
          <a href="${SITE.mapUrl}" target="_blank" rel="noopener">${ic('pin')} ${esc(SITE.address)}</a>
          <span>${ic('clock')} Пн–Пт 09:00–20:00, Сб 09:00–19:00</span>
        </div>
        <div class="socials" style="margin-top:22px">${SITE.social.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}">${ic(s.name.toLowerCase())}</a>`).join('')}</div>
      </div>
      ${col('Послуги', [['Імплантація «під ключ»', '/services/dental-implantation'], ['All-on-4 / All-on-6', '/services/all-teeth-on-four-implants'], ['Брекети та елайнери', '/services/braces'], ['Лікування зубів', '/services/dentistry-teeth'], ['Вініри', '/services/veneers'], ['Коронки', '/services/dental-crowns'], ['Професійна гігієна', '/services/brushing-teeth'], ['Діагностика', '/diagnosis'], ['Усі послуги', '/services']])}
      ${col('Пацієнтам', [['Ціни', '/prices'], ['Пакетні пропозиції', '/paketni-propoziciyi'], ['Лікарі', '/our-doctors'], ['Відгуки', '/testimonials'], ['Медичний туризм', '/medical-tourism'], ['Блог', '/blog'], ['Контакти', '/contacts']])}
      ${col('Symmetrica', [['Про центр', '/about'], ['Навчання', '/education'], ['Партнерство', '/partneram'], ['Вакансії', '/positions'], ['Політика конфіденційності', '/privacy-policy']])}
    </div>
    <div class="footer__bottom"><span>© ${new Date().getFullYear()} ${esc(SITE.legalName)}. Всі права захищено.</span><span>Symmetrica Medical Group · Symmetrica · «Акварель» · Symmetrica Tech</span></div>
    <div class="footer__wordmark" aria-hidden="true">${LOGO}</div>
  </div>
</footer>`;
}

function modal() {
  return `<dialog class="modal" id="book" aria-labelledby="book-t">
  <div class="modal__head"><h2 id="book-t">Запис на консультацію</h2><p>Залиште свої дані — ми зв’яжемося з вами протягом 5 хвилин у робочий час.</p><button class="modal__close" type="button" data-close aria-label="Закрити">${ic('close')}</button></div>
  <div class="modal__body">${leadForm({ id: 'modal', services: BOOK_OPTIONS, button: 'Записатися' })}
    <div class="modal__alt"><span>Або зателефонуйте:</span><a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></div>
  </div>
</dialog>
<div class="mbar"><a class="btn btn--ghost" href="tel:${SITE.phone}">${ic('phone')} Подзвонити</a>${btnBook('Записатися', { src: 'mobile-bar' })}</div>`;
}

function page({ path: p, title, description, image, body, jsonld, current, noindex }) {
  const html = `${head({ title, description, path: p, image, jsonld, noindex })}
<body>
<div class="progress" aria-hidden="true"></div>
${sprite()}
${header(current || p)}
<main id="main">
${body}
</main>
${footer()}
${modal()}
<script src="${asset('js/main.js')}?v=${VERSION}" defer></script>
</body>
</html>`;
  const file = p === '/' ? 'index.html' : p === '/404' ? '404.html' : p.replace(/^\//, '') + '.html';
  const out = path.join(DIST, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html.replace(/\n\s*\n/g, '\n'));
  if (!noindex) pages.push(p);
}

const crumbsLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const crumbs = (items) => `<nav aria-label="Навігаційний ланцюжок"><ol class="crumbs">${items.map(([t, p], i) => `<li>${i < items.length - 1 ? `<a href="${u(p)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join('')}</ol></nav>`;
const faqLd = (list) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.map((x) => x.replace(/^- /, '')).join(' ') } })) });

/* ======================================================================
   CONTENT RENDERERS
   ====================================================================== */
const VERSION = Date.now().toString(36);
const slugify = (s) => String(s || '').toLowerCase().replace(/[«»"'’`.,:;!?()/]+/g, '').trim().replace(/\s+/g, '-').slice(0, 48) || 's';
const paras = (arr) => (arr || []).filter(Boolean).map((t) => mdLine(t)).join('');
function mdLine(t) {
  t = String(t);
  if (/^\s*[-•·]\s+/.test(t)) return `<ul><li>${inline(t.replace(/^\s*[-•·]\s+/, ''))}</li></ul>`;
  return `<p>${inline(t)}</p>`;
}
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
// merge adjacent single-item <ul>s
const mergeLists = (html) => html.replace(/<\/ul><ul>/g, '');
const textOf = (x) => (Array.isArray(x) ? x : x ? [x] : []);
const listHtml = (list, cls = 'checklist') => (list && list.length ? `<ul class="${cls}">${list.map((l) => `<li>${inline(String(l).replace(/^\s*[-•·]\s*/, '').replace(/[;.]$/, ''))}</li>`).join('')}</ul>` : '');

function linkFor(url) {
  if (!url) return null;
  url = String(url).replace(/^https?:\/\/(www\.)?symmetrica\.ua/, '');
  if (url === '#' || url === '') return null;
  if (/^https?:/.test(url)) return url;
  return u(url);
}

function renderSection(s, ctx) {
  const heading = tidy(s.heading || '');
  const id = slugify(heading);
  const lead = s.lead ? `<p class="lead">${inline(s.lead)}</p>` : '';
  const items = (s.items || []).filter((it) => it && (typeof it === 'string' || it.title || it.text || it.image || (it.list && it.list.length)));
  const pr = paras(s.paragraphs);
  const head = (eyebrow) => heading ? sectionHead({ eyebrow, title: esc(heading), lead: s.lead ? inline(s.lead) : '', id }) : (lead ? `<div class="section-head reveal"><div class="section-head__text">${lead}</div></div>` : '');
  const bg = ctx.bg();
  const wrap = (inner, extra = '') => `<section class="section ${bg}"${heading ? ` aria-labelledby="${id}"` : ''} data-anchor="${attr(heading)}"${extra}><div class="container">${inner}</div></section>`;

  switch (s.type) {
    case 'text': {
      const imgs = [...items.filter((i) => i.image).map((i) => ({ src: i.image, alt: i.alt })), ...(s.images || []).map((x) => (typeof x === 'string' ? { src: x } : { src: x.image || x.src, alt: x.alt }))].filter((x) => x.src);
      const img = s.image ? { src: s.image, alt: s.alt } : imgs[0];
      const itemText = items.filter((i) => i.title || i.text || (i.list && i.list.length)).map((i) => `${i.title ? `<h3 class="h4">${esc(tidy(i.title))}</h3>` : ''}${paras(textOf(i.text))}${listHtml(i.list)}`).join('');
      const body = mergeLists(`${pr}${itemText}`);
      if (!body && !img) return '';
      const isQuote = /цитата|порада|думка лікаря/i.test(heading) && s.author;
      if (img) {
        return wrap(`<div class="split">${`<div class="stack reveal" style="--stack:1.1rem">${heading ? `<h2 class="h2" id="${id}">${esc(heading)}</h2>` : ''}${lead}<div class="prose">${body}</div>${ctx.cta ? `<div class="actions" style="margin-top:28px">${ctx.cta}</div>` : ''}</div>`}<div class="media-frame reveal" style="--d:.1s;aspect-ratio:4/3">${pic(img.src, { alt: img.alt || heading, sizes: '(max-width: 900px) 100vw, 50vw' })}</div></div>`);
      }
      if (isQuote) return wrap(`<div class="quote dark reveal"><span class="quote__mark">“</span><div></div><blockquote>${body}<cite>${esc(s.author)}</cite></blockquote></div>`);
      return wrap(`<div class="container--narrow" style="margin-inline:0">${heading ? `<h2 class="h2 reveal" id="${id}">${esc(heading)}</h2>` : ''}${lead ? `<div class="mt-s">${lead}</div>` : ''}<div class="prose mt-m reveal">${body}</div></div>`);
    }
    case 'list': {
      const all = items.flatMap((i) => (i.list && i.list.length ? i.list : [])).concat(items.filter((i) => !(i.list && i.list.length) && (i.title || i.text)).map((i) => [i.title, i.text].filter(Boolean).join(' — ')));
      const img = s.image || (items.find((i) => i.image) || {}).image || (s.images && s.images[0] && (s.images[0].image || s.images[0].src || s.images[0]));
      const isNeg = /не ставлять|протипоказ/i.test(heading);
      const listBlock = `<ul class="checklist${isNeg ? ' checklist--x' : ''}" style="gap:14px">${all.map((l) => `<li>${inline(String(l).replace(/^\s*[-•·]\s*/, '').replace(/[;.]$/, ''))}</li>`).join('')}</ul>`;
      if (img) return wrap(`<div class="split"><div class="reveal">${heading ? `<h2 class="h2" id="${id}">${esc(heading)}</h2>` : ''}${lead ? `<div class="mt-s">${lead}</div>` : ''}${pr ? `<div class="prose mt-s">${pr}</div>` : ''}<div class="mt-m">${listBlock}</div></div><div class="media-frame reveal" style="--d:.1s;aspect-ratio:4/3">${pic(img, { alt: heading, sizes: '(max-width: 900px) 100vw, 50vw' })}</div></div>`);
      return wrap(`${head()}${pr ? `<div class="prose reveal" style="max-width:760px;margin-bottom:28px">${pr}</div>` : ''}<div class="card card--tint reveal" style="padding:clamp(24px,3vw,40px)">${all.length > 6 ? listBlock.replace('style="gap:14px"', 'style="gap:14px 40px;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))"') : listBlock}</div>`);
    }
    case 'benefits':
    case 'cards': {
      const withImg = items.filter((i) => i.image).length;
      const cols = items.length === 4 ? 'grid-4' : items.length === 2 ? 'grid-2' : 'grid-3';
      const icons = ['shield', 'sparkle', 'heart', 'award', 'timer', 'users', 'layers', 'check'];
      const body = items.map((it, i) => {
        const link = linkFor(it.url);
        const tag = link ? 'a' : 'div';
        const media = it.image && isIconish(it.image) ? `<div class="card__icon card__icon--img">${pic(it.image, { alt: '', max: 480 })}</div>` : it.image && withImg >= Math.ceil(items.length / 2) ? `<div class="card__media">${pic(it.image, { alt: it.alt || it.title || '', sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw' })}</div>` : (s.type === 'benefits' ? `<div class="card__icon">${ic(icons[i % icons.length])}</div>` : `<span class="card__num">${String(i + 1).padStart(2, '0')}</span>`);
        return `<${tag} class="card${link ? ' card--hover' : ''} reveal"${link ? ` href="${link}" style="text-decoration:none"` : ''} style="--d:${(i % 4) * 0.06}s">${media}${it.title ? `<h3>${esc(tidy(it.title))}</h3>` : ''}${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ''}${paras(textOf(it.text))}${listHtml(it.list)}${link ? `<span class="link-arrow">Детальніше ${ic('arrow')}</span>` : ''}</${tag}>`;
      }).join('');
      if (!body) return '';
      return wrap(`${head()}${pr ? `<div class="prose reveal" style="max-width:760px;margin-bottom:28px">${pr}</div>` : ''}<div class="grid ${cols}">${body}</div>`);
    }
    case 'steps': {
      const hasImg = items.some((i) => i.image);
      const body = items.map((it, i) => `<li class="step reveal" style="--d:${(i % 4) * 0.06}s"><h3>${esc(tidy(it.title || it.label || `Етап ${i + 1}`))}</h3>${it.title && it.label && !/етап/i.test(it.label) ? `<span class="tag">${esc(it.label)}</span>` : ''}${paras(textOf(it.text))}${listHtml(it.list)}${it.image ? (isIconish(it.image) ? `<div class="step__ill">${pic(it.image, { alt: '', max: 480 })}</div>` : pic(it.image, { alt: it.alt || it.title || '', sizes: '(max-width: 640px) 100vw, 420px' })) : ''}</li>`).join('');
      const line = items.length > 6 || (!hasImg && items.some((i) => String(i.text || '').length > 260));
      return wrap(`${head()}${pr ? `<div class="prose reveal" style="max-width:760px;margin-bottom:28px">${pr}</div>` : ''}<ol class="steps${line ? ' steps--line' : ''}">${body}</ol>${ctx.cta ? `<div class="actions mt-l reveal">${ctx.cta}</div>` : ''}`);
    }
    case 'tabs': {
      const tid = `t-${id}-${ctx.n}`;
      const tabs = items.map((it, i) => `<button class="tabs__tab" role="tab" id="${tid}-${i}" aria-controls="${tid}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(tidy(it.title || `Варіант ${i + 1}`))}</button>`).join('');
      const panels = items.map((it, i) => {
        const link = linkFor(it.url);
        const body = mergeLists(paras(textOf(it.text)) + listHtml(it.list));
        return `<div class="tabs__panel${it.image ? '' : ' tabs__panel--noimg'}" role="tabpanel" id="${tid}-p${i}" aria-labelledby="${tid}-${i}"${i ? ' hidden' : ''}><div class="stack" style="--stack:1rem"><h3>${esc(tidy(it.title || ''))}</h3><div class="prose">${body || '<p class="muted">Детальніше — на консультації лікаря.</p>'}</div>${link ? `<a class="link-arrow" href="${link}">Детальніше ${ic('arrow')}</a>` : ''}</div>${it.image ? pic(it.image, { alt: it.alt || it.title || '', sizes: '(max-width: 800px) 100vw, 50vw' }) : ''}</div>`;
      }).join('');
      return wrap(`${head()}${pr ? `<div class="prose reveal" style="max-width:760px;margin-bottom:28px">${pr}</div>` : ''}<div class="tabs reveal" data-tabs><div class="tabs__list" role="tablist" aria-label="${attr(heading)}">${tabs}</div>${panels}</div>`);
    }
    case 'before_after': {
      const imgs = items.filter((i) => i.image);
      const pairs = [];
      for (let i = 0; i + 1 < imgs.length; i += 2) pairs.push([imgs[i], imgs[i + 1]]);
      if (!pairs.length) return '';
      const body = pairs.map(([a, b], i) => {
        const txt = [a.text, b.text].filter(Boolean).join(' ');
        return `<figure class="ba reveal" style="margin:0;--d:${(i % 3) * 0.06}s"><div class="ba__pair"><figure>${pic(a.image, { alt: `${heading}: до лікування`, sizes: '(max-width: 760px) 50vw, 25vw', max: 960 })}<figcaption>До</figcaption></figure><figure>${pic(b.image, { alt: `${heading}: після лікування`, sizes: '(max-width: 760px) 50vw, 25vw', max: 960 })}<figcaption>Після</figcaption></figure></div>${txt ? `<figcaption class="ba__text">${esc(txt)}</figcaption>` : ''}</figure>`;
      }).join('');
      return wrap(`${head('Результати')}<div class="ba-grid">${body}</div>${ctx.cta ? `<div class="actions mt-l reveal">${ctx.cta}</div>` : ''}`);
    }
    case 'prices': {
      const rows = items.filter((i) => i.title || i.price);
      if (!rows.length) return '';
      return wrap(`${head('Вартість')}<div class="ptable reveal" style="max-width:980px">${rows.map((r) => priceRow(r.title, r.price, r.text)).join('')}<div class="ptable__foot"><span>${pr ? esc((s.paragraphs || []).join(' ')) : 'Точну вартість лікар визначить після консультації та діагностики.'}</span>${btnBook('Отримати план і вартість', { service: ctx.service, src: 'prices' , cls: 'btn--sm' })}</div></div>`, ' id="price"');
    }
    case 'packages':
      return wrap(`${head('Пакети')}${packagesHtml(items, ctx.service)}${ctx.packagesLink ? `<div class="actions mt-m reveal"><a class="link-arrow" href="${u('/paketni-propoziciyi')}">Детальніше про пакетні пропозиції ${ic('arrow')}</a></div>` : ''}`);
    case 'compare': {
      const body = items.map((it, i) => {
        const plus = (it.list || []).filter((l) => /^\s*\+/.test(l)).map((l) => l.replace(/^\s*\+\s*/, ''));
        const minus = (it.list || []).filter((l) => /^\s*[-–−]/.test(l)).map((l) => l.replace(/^\s*[-–−]\s*/, ''));
        const other = (it.list || []).filter((l) => !/^\s*[+\-–−]/.test(l));
        return `<div class="card reveal" style="--d:${i * 0.06}s"><h3>${esc(tidy(it.title || ''))}</h3>${paras(textOf(it.text))}${plus.length ? `<p style="font-weight:800;color:var(--ink)">Переваги</p>${listHtml(plus)}` : ''}${minus.length ? `<p style="font-weight:800;color:var(--ink)">Обмеження</p>${listHtml(minus, 'checklist checklist--x')}` : ''}${listHtml(other)}</div>`;
      }).join('');
      return wrap(`${head()}${pr ? `<div class="prose reveal" style="max-width:760px;margin-bottom:28px">${pr}</div>` : ''}<div class="grid grid-2">${body}</div>`);
    }
    case 'faq': {
      const list = items.length ? items.map((i) => ({ q: i.title, a: textOf(i.text).concat((i.list || []).map((l) => '- ' + l)) })) : ctx.faq;
      if (!list || !list.length) return '';
      ctx.faqUsed = true;
      ctx.faqList = list;
      return faqSection(list, heading || 'Часті запитання', bg, id);
    }
    case 'video': {
      const vids = items.map((i) => ytId(i.url)).filter(Boolean);
      if (!vids.length) return '';
      return wrap(`${head('Відео')}<div style="max-width:980px">${videoCard({ yt: vids[0], poster: HOME.comfort.image, title: heading || 'Відеотур центру', sizes: '(max-width: 980px) 100vw, 980px' })}</div>`);
    }
    case 'doctors': {
      const docs = items.map((i) => DOCTORS.find((d) => i.url && i.url.endsWith(d.slug)) || null).filter(Boolean);
      const quoteText = items.map((i) => i.text).filter(Boolean);
      if (docs.length === 1 && (pr || items[0].list)) {
        const d = docs[0];
        return wrap(`<div class="quote dark reveal"><span class="quote__mark">“</span><div class="quote__img">${pic(d.photo, { alt: d.name, sizes: '120px', w: 480 })}</div><blockquote>${pr || paras(items[0].list)}<cite>${heading ? esc(heading) + ' · ' : ''}<a href="${u('/our-doctors/' + d.slug)}" style="color:inherit">${esc(d.name)}</a>, ${esc(d.role.toLowerCase())}</cite></blockquote></div>`);
      }
      if (!docs.length) return '';
      return wrap(`${head()}<div class="doctors-grid">${docs.map(docCard).join('')}</div>`);
    }
    case 'reviews':
      return wrap(`${head()}<div class="reviews">${items.map(reviewCard).join('')}</div>`);
    default:
      return '';
  }
}

function priceRow(name, price, note) {
  const p = fmtPrice(price);
  const m = p.match(/^від\s+(.*)$/i);
  return `<div class="ptable__row"><div class="ptable__name">${esc(tidy(name))}${note ? `<small>${esc(note)}</small>` : ''}</div><div class="ptable__price">${m ? `<span class="from">від</span>${esc(m[1])}` : esc(p)}</div></div>`;
}

function packagesHtml(items, service) {
  return `<div class="packs">${items.map((it, i) => {
    let price = fmtPrice(it.price || '');
    if (/\d/.test(price) && !/грн|€/.test(price)) price += it.currency ? ` ${it.currency}` : ' €';
    return `<article class="pack${i === 0 ? ' pack--featured dark' : ''} reveal" style="--d:${(i % 4) * 0.06}s">
      ${it.implant_brand ? `<span class="badge pack__tag">${esc(it.implant_brand)}</span>` : ''}
      <h3>${esc(tidy(it.title || ''))}</h3>
      ${it.text ? `<p>${esc(it.text)}</p>` : ''}
      <div class="pack__price">${it.old_price ? `<s class="pack__old">${esc(fmtPrice(it.old_price))}</s>` : ''}${esc(price)}</div>
      ${it.list && it.list.length > 0 && it.list.length <= 2 ? listHtml(it.list) : it.list && it.list.length ? `<details><summary>Що входить (${it.list.length}) ${ic('chevron')}</summary>${listHtml(it.list)}</details>` : ''}
      ${btnBook('Записатися на консультацію', { service: tidy(it.title || service || ''), src: 'package', cls: i === 0 ? 'btn--light btn--block' : 'btn--block' })}
    </article>`;
  }).join('')}</div>`;
}

function faqSection(list, title = 'Часті запитання', bg = '', id = 'faq') {
  return `<section class="section ${bg}" id="faq" aria-labelledby="${id}-h" data-anchor="FAQ"><div class="container"><div class="split split--faq">
    <div class="reveal split--faq__aside"><span class="eyebrow">FAQ</span><h2 class="h2 mt-s" id="${id}-h">${esc(tidy(title))}</h2><p class="lead mt-s">Не знайшли відповіді? Запитайте лікаря на консультації.</p><div class="actions mt-m">${btnBook('Поставити питання', { src: 'faq', cls: 'btn--ghost' })}</div></div>
    <div class="acc acc--faq reveal">${list.map((f) => `<details class="acc__item"><summary>${esc(tidy(f.q))}<span class="acc__plus" aria-hidden="true"></span></summary><div class="acc__body">${mergeLists(paras(f.a))}</div></details>`).join('')}</div>
  </div></div></section>`;
}

function docCard(d, i = 0) {
  return `<a class="doc reveal" href="${u('/our-doctors/' + d.slug)}" style="--d:${(i % 4) * 0.05}s"><div class="doc__photo">${d.photo ? pic(d.photo, { alt: `${d.name}, ${d.role}`, sizes: '(max-width: 520px) 78vw, (max-width: 800px) 50vw, 25vw', max: 960 }) : `<img class="mark-ph" src="${asset('assets/mark.svg')}" alt="" style="opacity:.25">`}${d.experience ? `<span class="doc__exp">Досвід ${esc(d.experience)}</span>` : ''}</div><div class="doc__body"><div class="doc__name">${esc(d.name)}</div><div class="doc__role">${esc(d.role)}</div></div></a>`;
}

function reviewCard(r, i = 0) {
  const name = r.title || r.name;
  const text = textOf(r.text);
  const vid = ytId(r.video);
  return `<article class="review reveal" style="--d:${(i % 2) * 0.06}s">
    <div class="review__head"><div class="review__who"><span class="avatar">${r.image ? pic(r.image, { alt: '', sizes: '44px', w: 120, max: 480 }) : esc((name || '?')[0])}</span><div><div class="review__name">${esc(name)}</div><div class="review__meta">${esc(r.tag || r.date || '')}</div></div></div>${r.source === 'google' ? `<span class="review__src">${ic('google')} Google</span>` : stars()}</div>
    <div class="review__text is-clamped">${text.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    <button class="review__more" type="button" aria-expanded="false">Читати повністю</button>
    ${vid ? `<button class="link-arrow" type="button" data-yt="${vid}" style="background:none;border:0;padding:0;cursor:pointer" aria-label="Відеовідгук: ${attr(name)}">${ic('play')} Дивитись відеовідгук</button>` : ''}
  </article>`;
}

function doctorsFor(roles) {
  if (!roles || !roles.length) return [];
  return DOCTORS.filter((d) => roles.some((r) => d.role.toLowerCase().includes(r)) && d.photo);
}
function doctorsCarousel(list, { title = 'Команда лікарів', lead = '', id = 'team', bg = '' } = {}) {
  if (!list.length) return '';
  return `<section class="section ${bg}" id="${id}" aria-labelledby="${id}-h" data-anchor="Лікарі"><div class="container carousel" data-carousel>
    ${sectionHead({ eyebrow: 'Лікарі', title, lead, id: id + '-h', action: `<div class="actions"><div class="carousel__nav"><button class="icon-btn" type="button" data-prev aria-label="Попередні">${ic('chev-l')}</button><button class="icon-btn" type="button" data-next aria-label="Наступні">${ic('chev-r')}</button></div><a class="link-arrow" href="${u('/our-doctors')}">Усі лікарі ${ic('arrow')}</a></div>` })}
    <div class="carousel__track">${list.map(docCard).join('')}</div>
  </div></section>`;
}

const ASSURANCES = [['doc', 'Офіційний договір на реалізацію плану лікування'], ['shield', 'Визначені гарантії на кожен вид послуг'], ['wallet', 'Покриття вартості лікування страховими компаніями'], ['device', 'Електронний кабінет пацієнта']];
const assuranceStrip = (bg = '') => `<section class="section section--tight ${bg}"><div class="container"><div class="grid grid-4">${ASSURANCES.map(([i, t], n) => `<div class="assure__item reveal" style="--d:${n * 0.05}s;background:#fff;border:1px solid var(--line)"><span class="card__icon" style="background:var(--lavender)">${ic(i)}</span><span>${t}</span></div>`).join('')}</div></div></section>`;

const relatedHtml = (svc) => {
  const sib = svc.cat.services.filter((s) => s.key !== svc.key);
  const extra = svc.cat.id === 'diag' ? [] : [byKey['diagnosis']];
  const list = [...sib, ...extra].slice(0, 6);
  return `<section class="section section--tight section--mist" aria-labelledby="rel-h"><div class="container"><h2 class="h3 reveal" id="rel-h" style="margin-bottom:24px">Також у напрямку «${esc(svc.cat.title)}»</h2><div class="related">${list.map((s) => `<a class="rel reveal" href="${u(s.path)}"><span>${esc(s.title)}${s.price ? `<small>${esc(s.price)}</small>` : ''}</span>${ic('arrow')}</a>`).join('')}<a class="rel reveal" href="${u('/services')}"><span>Усі послуги<small>каталог центру</small></span>${ic('arrow')}</a></div></div></section>`;
};

/* ======================================================================
   SERVICE PAGE (generic, data-driven)
   ====================================================================== */
function servicePage(svc) {
  const d = PAGE(svc.key);
  const h1 = tidy(d.h1 || svc.title);
  const skip = SKIP_SECTIONS[svc.key] || [];
  let bgi = 0;
  const ctx = {
    n: 0, service: svc.title, faq: (d.faq || []).map((f) => ({ q: f.q, a: textOf(f.a) })), faqUsed: false,
    bg: () => (bgi++ % 2 ? 'section--mist' : ''), packagesLink: svc.key !== 'paketni-propoziciyi',
    cta: btnBook('Записатися на консультацію', { service: svc.title, src: 'section' }),
  };
  const sections = (d.sections || []).filter((s) => !skip.includes(s.heading));
  // a "text" section with no heading at the top becomes the intro
  let intro = d.summary || '';
  const html = [];
  let anchors = [];
  let midCtaDone = false;
  sections.forEach((s, i) => {
    ctx.n = i;
    const out = renderSection(s, ctx);
    if (!out) return;
    html.push(out);
    const h = tidy(s.heading || '');
    if (h && ['prices', 'faq', 'steps', 'before_after', 'packages', 'tabs'].includes(s.type)) {
      const label = { prices: 'Ціни', faq: 'FAQ', steps: 'Етапи', before_after: 'Результати', packages: 'Пакети', tabs: h.length < 26 ? h : 'Методи' }[s.type];
      if (!anchors.find((a) => a[0] === label)) anchors.push([label, s.type === 'prices' ? 'price' : s.type === 'faq' ? 'faq' : slugify(h)]);
    }
    if (!midCtaDone && html.length === 3) {
      midCtaDone = true;
      const strip = `<div class="cta-strip dark reveal mt-l"><h3>${['diag', 'other'].includes(svc.cat.id) ? 'Маєте запитання? Залиште заявку — фахівець Центру зв’яжеться з вами та надасть усю необхідну інформацію.' : 'Не впевнені, який метод підійде саме вам? Лікар підбере рішення після діагностики.'}</h3>${btnBook('Записатися на консультацію', { service: svc.title, src: 'mid-cta', cls: 'btn--light btn--lg' })}</div>`;
      const last = html.length - 1;
      html[last] = html[last].replace(/<\/div><\/section>\s*$/, `${strip}</div></section>`);
    }
  });
  if (!ctx.faqUsed && ctx.faq.length) { html.push(faqSection(ctx.faq, 'Часті запитання', ctx.bg())); anchors.push(['FAQ', 'faq']); ctx.faqList = ctx.faq; }

  // fix anchor ids: sections use slugify(heading) as id on h2; link to those
  const priceObj = (d.prices || [])[0];
  const fromPrice = svc.price;
  const heroImg = d.hero_image || (svc.path === '/medical-tourism' ? HOME.online_consult_image : null);
  const heroPoints = (d.hero_points || []).filter(Boolean);
  const sub = d.hero_sub ? tidy(d.hero_sub) : '';
  const docs = doctorsFor(svc.roles);
  if (docs.length) anchors.push(['Лікарі', 'team']);
  const isDiag = svc.cat.id === 'diag';
  const crumbList = [['Головна', '/'], ['Послуги', '/services'], [svc.cat.title, `/services#${svc.cat.id}`], [svc.title, svc.path]];

  const hero = `<section class="phero">${rings()}<div class="container">${crumbs(crumbList)}
    <div class="phero__inner">
      <div>
        <span class="eyebrow">${esc(svc.cat.title)}</span>
        <h1>${esc(h1)}</h1>
        ${sub ? `<p class="phero__lead">${esc(sub)}</p>` : intro ? `<p class="phero__lead">${esc(intro)}</p>` : ''}
        ${heroPoints.length ? `<div class="phero__points">${listHtml(heroPoints)}</div>` : ''}
        <div class="phero__cta">${btnBook(isDiag ? 'Записатися на діагностику' : 'Записатися на консультацію', { service: svc.title, src: 'hero', cls: 'btn--lg' })}${fromPrice ? (html.some((x) => x.includes('id="price"')) ? `<a class="phero__price" href="#price"><small>Вартість</small><b>${esc(fromPrice)}</b></a>` : `<span class="phero__price"><small>Вартість</small><b>${esc(fromPrice)}</b></span>`) : btnCall()}</div>
        <div class="phero__trust"><span>${ic('shield')} Гарантії на кожен вид послуг</span><span>${ic('doc')} Офіційний договір</span><span>${ic('moon')} Лікування уві сні</span></div>
      </div>
      <div class="phero__media${heroImg ? '' : ' phero__media--contain'} reveal">${pic(heroImg || svc.tile, { alt: h1, sizes: '(max-width: 900px) 100vw, 45vw', eager: true })}</div>
    </div></div></section>`;
  const pnav = anchors.length >= 2 ? `<nav class="pnav" aria-label="Розділи сторінки"><div class="container"><ul class="pnav__list" data-spy>${anchors.map(([t, id]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul><span class="pnav__cta">${btnBook('Записатися', { service: svc.title, src: 'pnav', cls: 'btn--sm' })}</span></div></nav>` : '';

  const body = `${hero}${pnav}${html.join('\n')}
    ${doctorsCarousel(docs, { title: 'Лікарі напрямку', lead: 'Фахівці, які проводять лікування у цьому напрямку.', bg: 'section--lavender' })}
    ${assuranceStrip()}
    ${relatedHtml(svc)}
    ${leadBlock({ service: svc.title, id: 'lead-' + slugify(svc.title), services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo, title: isDiag ? 'Запишіться на діагностику' : 'Запрошуємо вас на консультацію' })}`;

  const ld = [crumbsLd(crumbList)];
  if (ctx.faqList && ctx.faqList.length) ld.push(faqLd(ctx.faqList));
  ld.push({ '@context': 'https://schema.org', '@type': 'MedicalProcedure', name: h1, url: abs(svc.path), procedureType: 'https://schema.org/TherapeuticProcedure', ...(priceObj ? { offers: { '@type': 'Offer', price: String(priceObj.price).replace(/[^\d]/g, '').slice(0, 7) || undefined, priceCurrency: /€/.test(priceObj.currency || '') ? 'EUR' : 'UAH' } } : {}) });
  page({ path: svc.path, title: d.meta_title || `${h1} | Symmetrica`, description: d.meta_description || intro, image: heroImg || svc.tile, body, jsonld: ld, current: '/services' });
}

/* ======================================================================
   HOME
   ====================================================================== */
function homePage() {
  const H = HOME;
  const tilePrice = { '/services/dental-implantation': 'від 25 700 грн', '/services/dental-crowns': 'від 16 800 грн', '/services/braces': 'від 112 750 грн', '/services/veneers': 'від 15 600 грн', '/services/dentistry-teeth': 'від 3 100 грн', '/diagnosis': 'від 7 900 грн', '/services/tooth-extraction': 'від 1 500 грн', '/services/brushing-teeth': 'від 2 350 грн', '/prices': 'від 850 грн' };
  const tiles = H.service_tiles.map((t, i, a) => {
    const feature = i === 0, dark = i === a.length - 1;
    const price = tilePrice[t.url] ? `<span class="tile__price">${tilePrice[t.url].replace(/^від /, 'від <b>').replace(/$/, '</b>')}</span>` : '';
    return `<a class="tile${feature ? ' tile--feature' : ''}${dark ? ' tile--dark' : ''} reveal" href="${u(t.url)}" style="--d:${(i % 4) * 0.05}s"><span class="tile__media">${pic(t.image, { alt: '', sizes: feature ? '(max-width: 1024px) 92vw, 640px' : '(max-width: 600px) 46vw, (max-width: 1024px) 46vw, 320px', max: feature ? 1600 : 960, eager: feature })}</span><span class="tile__body"><span><span class="tile__title">${esc(t.title)}</span>${price}</span><span class="tile__go">${ic('arrow')}</span></span></a>`;
  }).join('');
  const kinetic = (() => {
    const words = H.service_tiles.map((t) => esc(t.title));
    const mark = '<svg viewBox="0 0 698 697" aria-hidden="true"><use href="#mark"/></svg>';
    const row = words.map((w) => `<span>${w}</span>${mark}`).join('');
    return `<div class="kinetic" aria-hidden="true"><div class="kinetic__track">${row}${row}</div></div>`;
  })();

  const pk = PAGE('paketni-propoziciyi');
  const packs = (pk.sections.find((s) => s.type === 'packages') || { items: [] }).items.slice(0, 4);

  const body = `
<section class="hero dark" aria-labelledby="hero-h">${rings('spin-slow')}
  <div class="container hero__inner">
    <div>
      <h1 class="hero__title" id="hero-h"><svg class="i" viewBox="0 0 698 697" aria-hidden="true" style="width:22px;height:22px"><use href="#mark"/></svg>${esc(H.hero.h1)}</h1>
      <p class="hero__slogan"><span class="w" style="--i:0">Здоров'я</span> <span class="w" style="--i:1">зсередини.</span><br><span class="w grad" style="--i:2">Здоров'я</span> <span class="w grad" style="--i:3">зовні.</span></p>
      <ul class="hero__points">${H.hero.points.map((p) => `<li>${ic('check')}${esc(p)}</li>`).join('')}</ul>
      <div class="hero__cta">${btnBook('Записатися на діагностику', { service: 'Повна цифрова діагностика', src: 'hero', cls: 'btn--light btn--lg' })}<a class="btn btn--ghost btn--lg" href="tel:${SITE.phone}">${ic('phone')} ${SITE.phoneDisplay}</a></div>
      <p class="hero__note"><span class="dot"></span>Без перерв 6 днів на тиждень · Передзвонимо протягом 5 хвилин</p>
    </div>
    <div class="hero__media">
      <div class="hero__frame">${pic(H.group.images[0].src, { alt: 'Команда лікарів Symmetrica у центрі на вул. Щирецькій, 36', sizes: '(max-width: 1024px) 90vw, 560px', eager: true })}</div>
      <a class="float-card float-card--rating" href="${SITE.google.url}" target="_blank" rel="noopener"><span class="float-card__icon float-card__icon--g">${ic('google')}</span><span><strong>${SITE.google.rating} ${stars()}</strong><small>${SITE.google.count} відгуків у Google</small></span></a>
      <div class="float-card float-card--plan"><span class="float-card__icon">${ic('calendar')}</span><span><strong>72 год</strong><small>на детальний план лікування після діагностики</small></span></div>
    </div>
  </div>
  <div class="container hero__bento">
    <div class="hstat hstat--accent" style="--i:0"><div class="stat__value">2013</div><div class="stat__label">працюємо з 2013 року</div></div>
    <div class="hstat" style="--i:1"><div class="stat__value"><span data-count="63000" data-suffix="+">63 000+</span></div><div class="stat__label">пацієнтів вже отримали допомогу</div></div>
    <div class="hstat" style="--i:2"><div class="stat__value">${SITE.google.rating}<span style="font-size:.5em;color:var(--star)"> ★</span></div><div class="stat__label">рейтинг Google, ${SITE.google.count} відгуків</div></div>
    <div class="hstat" style="--i:3"><div class="stat__value"><span data-count="14">14</span></div><div class="stat__label">країн, звідки до нас приїжджають пацієнти</div></div>
  </div>
</section>

<section class="quick" aria-labelledby="quick-h"><div class="container"><div class="quick__card reveal">
  <div class="quick__intro"><span class="quick__icon">${ic('calendar')}</span><div><h2 id="quick-h">Запишіться на консультацію</h2><p>Залиште номер — ми зв’яжемося з вами протягом 5 хвилин та підберемо зручний час.</p></div></div>
  ${leadForm({ id: 'quick', inline: true, compact: true, button: 'Записатися' })}
</div></div></section>

<section class="section" aria-labelledby="svc-h"><div class="container">
  ${sectionHead({ eyebrow: 'Послуги', title: 'Усі стоматологічні послуги <em>в одному центрі</em>', lead: 'Без перерв 6 днів на тиждень: від діагностики та гігієни до імплантації і протезування.', id: 'svc-h', action: `<a class="btn btn--ghost" href="${u('/services')}">Усі послуги ${ic('arrow', 'i--arrow')}</a>` })}
  <div class="services-grid">${tiles}</div>
</div></section>
${kinetic}

<section class="section section--dark dark" aria-labelledby="res-h">${''}<div class="container">
  ${sectionHead({ eyebrow: 'Діагностика', title: 'Всі необхідні дослідження <em>в одному центрі</em>', lead: 'Повна цифрова діагностика Dental Check-Up з 9 етапів: КТ обох щелеп, інтраоральне сканування, сканування обличчя, T-Scan, міографія, функціональні тести.', id: 'res-h', action: `<a class="btn btn--ghost" href="${u('/diagnosis')}">Про діагностику ${ic('arrow', 'i--arrow')}</a>` })}
  <div class="research">${H.research.map((r, i) => `<a class="rcard reveal" href="${u(r.url)}" style="--d:${i * 0.06}s"><div class="rcard__img">${pic(r.image, { alt: r.title, sizes: '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 25vw', max: 960 })}</div><div class="rcard__body"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div></a>`).join('')}</div>
  <div class="cta-strip reveal"><h3>Пройдіть діагностику усієї зубощелепної системи за один візит</h3>${btnBook('Записатися на діагностику', { service: 'Повна цифрова діагностика', src: 'diag-strip', cls: 'btn--light btn--lg' })}</div>
</div></section>

<section class="section" aria-labelledby="grp-h"><div class="container split split--wide-media">
  <div class="mosaic reveal">
    <div class="media-frame">${pic(H.group.images[1].src, { alt: H.group.images[1].alt, sizes: '(max-width: 900px) 55vw, 34vw' })}</div>
    <div class="media-frame" style="aspect-ratio:4/3"><video class="hero-video" data-lazy-video="${asset('media/hero.mp4')}" muted loop playsinline preload="none" poster="${asset('assets/video-poster.webp')}" aria-label="Відео з центру Symmetrica"></video></div>
    <div class="media-frame" style="aspect-ratio:4/3">${pic(H.comfort.image, { alt: 'Нагорода «Вибір країни. Експертна оцінка»', sizes: '(max-width: 900px) 45vw, 25vw' })}</div>
  </div>
  <div class="reveal" style="--d:.1s">
    <span class="eyebrow">Про нас</span>
    <h2 class="h2 mt-s" id="grp-h">Symmetrica Medical Group</h2>
    <p class="lead mt-s">${esc(H.group.sub)}. ${esc(H.comfort.mission.split('. ').slice(1).join('. '))}</p>
    <ul class="flist flist--grid mt-m">${[['syringe', 0], ['lab', 1], ['baby', 2], ['plane', 3], ['user', 4], ['users', 5]].map(([icn, i]) => `<li><span class="card__icon">${ic(icn)}</span><p>${esc(H.group.points[i])}</p></li>`).join('')}</ul>
    <div class="actions mt-m"><a class="btn btn--ghost" href="${u('/about')}">Більше про центр ${ic('arrow', 'i--arrow')}</a></div>
  </div>
</div></section>

${doctorsCarousel(DOCTORS.filter((d) => d.photo), { title: 'Команда лікарів <em>№1</em>', lead: 'У провідному центрі стоматологічного відновлення Львова. Лікарі пройшли стажування за кордоном та використовують європейське обладнання.', bg: 'section--lavender' })}

<section class="section" aria-labelledby="pk-h"><div class="container">
  ${sectionHead({ eyebrow: 'Пакетні пропозиції', title: 'Усі зуби на імплантах — <em>фіксована вартість</em> пакета', lead: 'Протоколи All-on-4 / All-on-6 на імплантах Osstem, Cortex або Straumann. Повна цифрова діагностика, операція, протезування — в одному пакеті.', id: 'pk-h', action: `<a class="btn btn--ghost" href="${u('/paketni-propoziciyi')}">Усі пакети ${ic('arrow', 'i--arrow')}</a>` })}
  ${packagesHtml(packs, 'All-on-4 / All-on-6')}
</div></section>

<section class="section section--mist" aria-labelledby="st-h"><div class="container">
  ${sectionHead({ eyebrow: 'Як ми працюємо', title: 'Етапи <em>комплексного</em> лікування', lead: 'Детальний план лікування — за 72 години після діагностики. Ми гарантуємо, що пацієнт отримає лікування в обрані ним терміни.', id: 'st-h' })}
  <div class="stages">
    <div class="acc reveal">${H.stages.map((s, i) => `<details class="acc__item"${i === 0 ? ' open' : ''}><summary><span class="acc__num">${String(i + 1).padStart(2, '0')}</span>${esc(s.title)}<span class="acc__plus" aria-hidden="true"></span></summary><div class="acc__body">${s.text.map((t) => `<p>${esc(t)}</p>`).join('')}</div></details>`).join('')}</div>
    <aside class="assure reveal" style="--d:.1s" aria-label="Гарантії">${ASSURANCES.map(([i, t]) => `<div class="assure__item">${`<span class="card__icon">${ic(i)}</span>`}<span>${t}</span></div>`).join('')}
      <div class="assure__cta dark"><strong class="h4">Почніть з консультації</strong><p>Консультація лікаря триває від 20 до 40 хв. і дає відповіді на всі ваші питання.</p>${btnBook('Записатися на консультацію', { src: 'stages', cls: 'btn--light btn--block' })}</div>
    </aside>
  </div>
</div></section>

<section class="section" aria-labelledby="rv-h"><div class="container">
  ${sectionHead({ eyebrow: 'Відгуки', title: 'Багаторічна репутація та довіра пацієнтів — для нас <em>найвища цінність</em>', id: 'rv-h', action: `<div class="rating-card reveal"><span class="rating-card__score">${SITE.google.rating}</span><span>${stars()}<br><span class="muted" style="font-size:.875rem">${SITE.google.count} відгуків · незалежна оцінка Google</span></span><a class="link-arrow" href="${SITE.google.url}" target="_blank" rel="noopener">Читати в Google ${ic('arrow')}</a></div>` })}
  <div class="grid grid-4 grid--m2" style="margin-bottom:28px">${H.video_reviews.map((v, i) => `<div class="reveal" style="--d:${i * 0.06}s">${videoCard({ yt: v.yt, poster: v.poster, title: v.name, sub: 'Відеовідгук пацієнта', cls: 'video--tall', sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div>`).join('')}</div>
  <div class="reviews">${H.google_reviews.map((r, i) => reviewCard({ ...r, source: 'google' }, i)).join('')}</div>
  <div class="actions mt-m center" style="justify-content:center"><a class="btn btn--ghost" href="${u('/testimonials')}">Усі відгуки ${ic('arrow', 'i--arrow')}</a></div>
</div></section>

<section class="section section--dark dark tour" aria-labelledby="tr-h">${rings()}<div class="container split">
  <div class="reveal">
    <span class="eyebrow">Медичний туризм</span>
    <h2 class="h2 mt-s" id="tr-h">Центр сучасної імплантації для пацієнтів з усього світу</h2>
    <p class="lead mt-s">До нас звертаються з усього світу — вирішуємо найскладніші випадки. Комплексні пропозиції лікування для іноземних пацієнтів.</p>
    <ul class="flist mt-m">${[['car', 0], ['bed', 1], ['chat', 2]].map(([icn, i]) => `<li><span class="card__icon" style="background:rgba(204,174,229,.14);color:var(--lilac)">${ic(icn)}</span><p>${esc(H.tourism.points[i])}</p></li>`).join('')}</ul>
    <div class="actions mt-m"><a class="btn btn--light btn--lg" href="${u('/medical-tourism')}">Детальніше ${ic('arrow', 'i--arrow')}</a>${btnBook('Онлайн-консультація', { service: 'Онлайн-консультація', src: 'tourism', cls: 'btn--ghost btn--lg' })}</div>
  </div>
  <div class="reveal" style="--d:.1s">
    <div class="stat" style="padding:0 0 28px"><div class="stat__value" style="font-size:clamp(3rem,2rem+4vw,5.5rem)"><span data-count="14">14</span></div><div class="stat__label">країн, звідки до нас приїжджають пацієнти</div></div>
    <div class="marquee" aria-label="Країни пацієнтів"><div class="marquee__track">${[...H.tourism.countries, ...H.tourism.countries].map((c, i) => `<span class="chip"${i >= H.tourism.countries.length ? ' aria-hidden="true"' : ''}>${ic('globe')} ${esc(c)}</span>`).join('')}</div></div>
    <div class="media-frame mt-m" style="aspect-ratio:16/9">${pic(H.online_consult_image, { alt: 'Онлайн-консультація з лікарями Symmetrica', sizes: '(max-width: 900px) 100vw, 50vw' })}</div>
  </div>
</div></section>

<section class="section" aria-labelledby="cm-h"><div class="container">
  ${sectionHead({ eyebrow: 'Комфорт', title: 'Ми цінуємо час кожного пацієнта та дбаємо про ваше комфортне лікування', id: 'cm-h' })}
  <div class="time">${H.time.map((t, i) => `<div class="time__item reveal" style="--d:${i * 0.06}s"><div class="time__img">${pic(t.image, { alt: t.title, sizes: '(max-width: 860px) 140px, 33vw', max: 960 })}</div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join('')}</div>
  <div class="comfort mt-l">${H.comfort.items.map((c, i) => `<div class="comfort__item reveal" style="--d:${i * 0.05}s">${pic(c.image, { alt: '', sizes: '(max-width: 900px) 50vw, 25vw', max: 960 })}<h3>${esc(c.title)}</h3></div>`).join('')}</div>
</div></section>

<section class="section section--mist" aria-labelledby="tv-h"><div class="container">
  ${sectionHead({ eyebrow: 'Знайомство', title: 'Познайомтесь з командою Symmetrica', lead: 'Лікарі розповідають про свій підхід до лікування.', id: 'tv-h' })}
  <div class="grid grid-4">${H.team_videos.map((v, i) => `<div class="reveal" style="--d:${i * 0.06}s">${videoCard({ yt: v.yt, poster: v.poster, title: v.name, sub: v.role, sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div>`).join('')}</div>
</div></section>

${faqSection(FAQ, 'Symmetrica FAQ')}

<section class="section section--mist" aria-labelledby="loc-h"><div class="container">
  ${sectionHead({ eyebrow: 'Локації', title: 'Локації Symmetrica Medical Group', lead: 'Ознайомтесь з умовами лікування, технічним обладнанням та затишною атмосферою, переглянувши відеотур центру Symmetrica.', id: 'loc-h' })}
  ${locations()}
</div></section>

<section class="section section--tight" aria-labelledby="pt-h"><div class="container">
  <h2 class="h4 reveal" id="pt-h" style="margin-bottom:20px;color:var(--muted)">Партнери Symmetrica Medical Group</h2>
  <div class="logos">${H.partners.map((p) => `<div class="logos__item reveal">${pic(p.logo, { alt: p.name, sizes: '200px', max: 480 })}</div>`).join('')}</div>
</div></section>

${leadBlock({ id: 'lead-home', services: BOOK_OPTIONS, managerPhoto: H.manager_photo })}
`;
  page({ path: '/', title: H.meta_title, description: H.meta_description, image: H.group.images[0].src, body, jsonld: [faqLd(FAQ)] });
}

function locations() {
  return `<div class="locs">${SITE.locations.map((l, i) => `<article class="loc${l.main ? ' loc--main dark' : ''} reveal" style="--d:${i * 0.06}s">
    <span class="eyebrow">${l.main ? 'Головний центр' : 'Дитяча та сімейна стоматологія'}</span>
    <div class="loc__brand">${esc(l.brand)}</div><div class="loc__title">${esc(l.title)}</div>
    <div class="loc__addr">${ic('pin', '')} ${esc(l.address)}</div>
    ${l.main ? `<div class="muted" style="color:rgba(255,255,255,.7);font-size:.9375rem">Пн–Пт 09:00–20:00 · Сб 09:00–19:00<br>Паркінг на 20+ автомісць</div>` : ''}
    <div class="loc__links"><a class="link-arrow" href="${l.map}" target="_blank" rel="noopener">Маршрут у Google Maps ${ic('arrow')}</a>${l.tour ? `<button class="link-arrow" type="button" data-yt="${ytId(l.tour)}" style="background:none;border:0;padding:0;cursor:pointer">${ic('play')} 3D-тур</button>` : ''}</div>
  </article>`).join('')}</div>`;
}

/* ======================================================================
   OTHER PAGES
   ====================================================================== */
function simpleHero({ eyebrow, title, lead, crumbsList, cta = true, media = '', service = '' }) {
  return `<section class="phero">${rings()}<div class="container">${crumbs(crumbsList)}<div class="phero__inner${media ? '' : ' phero__inner--solo'}"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1>${lead ? `<p class="phero__lead">${lead}</p>` : ''}${cta ? `<div class="phero__cta">${btnBook('Записатися на консультацію', { service, src: 'hero', cls: 'btn--lg' })}${btnCall()}</div>` : ''}</div>${media}</div></div></section>`;
}

function servicesIndex() {
  const body = `${simpleHero({ eyebrow: 'Послуги', title: 'Послуги центру стоматологічного відновлення', lead: 'Холістичний підхід до лікування: діагностика, терапія, хірургія, імплантація, ортодонтія та естетична стоматологія — в одному центрі, без перерв 6 днів на тиждень.', crumbsList: [['Головна', '/'], ['Послуги', '/services']] })}
  <section class="section"><div class="container">${CATS.map((c) => `<div class="svc-cat" id="${c.id}"><div class="svc-cat__head reveal"><h2 class="h3">${esc(c.title)}</h2><p class="muted">${esc(c.lead)}</p></div><div class="svc-list">${c.services.map((s, i) => {
    let img = s.tile;
    try { const d = PAGE(s.key); if (d.hero_image) img = d.hero_image; var sum = d.summary; } catch (e) {}
    return `<a class="svc reveal" href="${u(s.path)}" style="--d:${(i % 2) * 0.05}s"><span class="svc__img">${pic(img, { alt: '', sizes: '96px', max: 480 })}</span><span><h3>${esc(s.title)}</h3>${sum ? `<p>${esc(sum)}</p>` : ''}${s.price ? `<div class="svc__price">${esc(s.price)}</div>` : ''}</span></a>`;
  }).join('')}</div></div>`).join('')}</div></section>
  ${assuranceStrip('section--mist')}
  ${leadBlock({ id: 'lead-services', services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo })}`;
  page({ path: '/services', title: 'Стоматологічні послуги у Львові — каталог | Symmetrica', description: 'Усі послуги центру стоматологічного відновлення Symmetrica у Львові: імплантація, All-on-4, брекети та елайнери, лікування зубів і ясен, вініри, коронки, відбілювання, повна цифрова діагностика.', body, jsonld: [crumbsLd([['Головна', '/'], ['Послуги', '/services']])] });
}

function pricesPage() {
  const g = (title, id, rows, link) => ({ title, id, rows, link });
  const P = (k) => (PAGE(k).prices || []);
  const groups = [
    g('Загальні позиції', 'general', [['Консультація головного лікаря', '1200'], ['Консультація лікаря', '850'], ['Консультація двох лікарів', '1200'], ['Консультація онлайн', '850'], ['Професійна гігієна', 'від 2350']], '/services/brushing-teeth'),
    g('Діагностика', 'diag', [['Комп\'ютерна томографія', '990'], ['Ортопантомограма (Sirona Orthophos)', '590'], ['Інтраоральне сканування', 'від 800'], ['Електроміографія', 'від 800'], ['Повна цифрова діагностика', 'від 7900']], '/diagnosis'),
    g('Імплантація', 'implant', [['Вартість імплантологічного лікування', 'від 25 700'], ['Протезування All-on-4', 'від 251 000']], '/services/dental-implantation'),
    g('Хірургічне лікування', 'surgery', [['Видалення зуба', 'від 1 500'], ['Видалення 8 зуба або зуба мудрості', 'від 2450'], ['Видалення атипове', '2 900 – 4 600'], ['Видалення ретинованого', '3 900 – 6 100'], ['Нарощення кістки (аугментація)', 'від 9500'], ['PRF-технології (регенерація твердих та м\'яких тканин за допомогою концентрованої плазми крові)', 'від 2450']], '/services/tooth-extraction'),
    g('Ортопедія', 'ortho-p', [['Коронка цирконієва', 'від 16 800'], ...P('services__veneers').map((p) => [p.name, p.price])], '/services/veneers'),
    g('Ендодонтичне лікування', 'endo', [['Первинне ендодонтичне лікування', 'від 3100'], ['Вторинне ендодонтичне лікування', 'від 3800'], ['Лікування під мікроскопом', 'від 3500']], '/services/dentistry-teeth'),
    g('Пародонтологія', 'gum', P('services__dentistry-gum').map((p) => [p.name, p.price]), '/services/dentistry-gum'),
    g('Художня реставрація', 'resto', [['Реставрація зубів', 'від 1950'], ['Художня реставрація фронтальних зубів', 'від 3050'], ['Художня реставрація жувальних зубів', 'від 2900']], '/services/artistic-tooth-restoration'),
    g('Відбілювання', 'white', P('services__teeth-whitening').map((p) => [p.name, p.price]), '/services/teeth-whitening'),
    g('Ортодонтія', 'orthodont', [['Ортодонтичне лікування брекет-системою (USA), 2 щелепи', 'від 112 750'], ['Елайнери Invisalign', '4 500 €'], ['Елайнери Ortho-Tricks', 'від 1 500 €']], '/services/braces'),
  ];
  const cur = (p) => (/€/.test(p) ? fmtPrice(p) : fmtPrice(p) + ' грн');
  const pk = PAGE('paketni-propoziciyi');
  const body = `${simpleHero({ eyebrow: 'Ціни', title: 'Ціни на стоматологічні послуги у Львові', lead: 'Актуальна вартість основних послуг центру. Ціна, зафіксована в плані лікування, залишається незмінною під час лікування за договором.', crumbsList: [['Головна', '/'], ['Ціни', '/prices']] })}
  <section class="section"><div class="container price-layout">
    <nav class="price-nav" aria-label="Категорії цін" data-spy>${groups.map((x) => `<a href="#${x.id}">${esc(x.title)}</a>`).join('')}<a href="#packages">Пакетні пропозиції</a></nav>
    <div>${groups.filter((x) => x.rows.length).map((x) => `<div class="price-group" id="${x.id}"><div class="price-group__head"><h2 class="h3">${esc(x.title)}</h2>${x.link ? `<a class="link-arrow" href="${u(x.link)}">Про послугу ${ic('arrow')}</a>` : ''}</div><div class="ptable reveal">${x.rows.map(([n, p]) => priceRow(n, cur(p))).join('')}</div></div>`).join('')}
      <div class="price-group" id="packages"><div class="price-group__head"><h2 class="h3">Пакетні пропозиції</h2><a class="link-arrow" href="${u('/paketni-propoziciyi')}">Детальніше ${ic('arrow')}</a></div>${packagesHtml(pk.sections[0].items, '')}</div>
      <div class="cta-strip dark mt-l reveal"><h3>Хочете знати точну вартість свого лікування? Лікар складе план після діагностики.</h3>${btnBook('Отримати план лікування', { src: 'prices-strip', cls: 'btn--light btn--lg' })}</div>
    </div>
  </div></section>
  ${assuranceStrip('section--mist')}
  ${leadBlock({ id: 'lead-prices', services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo })}`;
  page({ path: '/prices', title: 'Ціни на стоматологічні послуги у Львові | Symmetrica', description: 'Ціни на стоматологічні послуги у Львові в Symmetrica: консультація, діагностика, імплантація, All-on-4, коронки, вініри, лікування зубів і ясен, видалення, відбілювання, брекети та елайнери.', body, jsonld: [crumbsLd([['Головна', '/'], ['Ціни', '/prices']])] });
}

function doctorsPage() {
  const meta = PAGE('our-doctors');
  const cats = [['all', 'Усі'], ['хірург', 'Хірурги та імплантологи'], ['ортопед', 'Ортопеди'], ['ортодонт', 'Ортодонти'], ['терапевт', 'Терапевти'], ['гігієніст', 'Гігієна та пародонтологія'], ['анестезіолог', 'Анестезіологи'], ['діагност', 'Діагностика'], ['косметолог', 'Косметологія']];
  const catOf = (d) => {
    const r = d.role.toLowerCase();
    const out = [];
    if (/хірург|імплантолог/.test(r)) out.push('хірург');
    if (/ортопед/.test(r)) out.push('ортопед');
    if (/ортодонт/.test(r)) out.push('ортодонт');
    if (/терапевт/.test(r)) out.push('терапевт');
    if (/гігієніст|пародонтолог/.test(r)) out.push('гігієніст');
    if (/анестезіолог/.test(r)) out.push('анестезіолог');
    if (/діагност/.test(r)) out.push('діагност');
    if (/косметолог/.test(r)) out.push('косметолог');
    return out.join(' ');
  };
  const body = `${simpleHero({ eyebrow: 'Лікарі', title: esc(meta.h1 || 'Наша команда лікарів'), lead: 'Лікарі європейського рівня з багаторічним стажем, які регулярно підвищують кваліфікацію. Стоматологічні послуги в «Симетриці» надаються лише досвідченими лікарями, які пройшли стажування за кордоном.', crumbsList: [['Головна', '/'], ['Лікарі', '/our-doctors']] })}
  <section class="section"><div class="container">
    <div class="filter" data-filter role="group" aria-label="Фільтр за спеціалізацією">${cats.map(([k, t], i) => `<button class="tabs__tab" type="button" data-f="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
    <div class="doctors-grid">${DOCTORS.map((d, i) => docCard(d, i).replace('<a class="doc', `<a data-cat="${catOf(d)}" class="doc`)).join('')}</div>
  </div></section>
  <section class="section section--mist"><div class="container">${sectionHead({ eyebrow: 'Відео', title: 'Познайомтесь з командою Symmetrica', id: 'tv2' })}<div class="grid grid-4">${HOME.team_videos.map((v) => videoCard({ yt: v.yt, poster: v.poster, title: v.name, sub: v.role, sizes: '(max-width: 640px) 100vw, 25vw' })).join('')}</div></div></section>
  ${leadBlock({ id: 'lead-doctors', services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo, title: 'Запишіться до лікаря Symmetrica' })}`;
  page({ path: '/our-doctors', title: meta.meta_title || 'Наша команда лікарів | Symmetrica', description: meta.meta_description, body, jsonld: [crumbsLd([['Головна', '/'], ['Лікарі', '/our-doctors']])] });
  // add CSS hook for filter buttons
}

function doctorPage(d) {
  const p = `/our-doctors/${d.slug}`;
  const vid = ytId(d.video);
  const blocks = [];
  if (d.bio && d.bio.length) blocks.push(['Про лікаря', mergeLists(paras(d.bio))]);
  if (d.specializations && d.specializations.length) blocks.push(['Спеціалізація', listHtml(d.specializations)]);
  if (d.education && d.education.length) blocks.push(['Освіта', mergeLists(paras(d.education))]);
  (d.other_sections || []).forEach((s) => blocks.push([tidy(s.heading), mergeLists(paras(s.items || s.paragraphs || []))]));
  if (d.certificates_or_courses && d.certificates_or_courses.length) blocks.push(['Курси та сертифікати', `<ul class="checklist">${d.certificates_or_courses.map((c) => `<li>${esc(String(c).replace(/^\s*[-•·]\s*/, ''))}</li>`).join('')}</ul>`]);
  const others = DOCTORS.filter((x) => x.slug !== d.slug && x.photo).slice(0, 12);
  const svcLinks = ALL_SERVICES.filter((s) => s.roles.some((r) => d.role.toLowerCase().includes(r))).slice(0, 6);
  const body = `<section class="phero">${rings()}<div class="container">${crumbs([['Головна', '/'], ['Лікарі', '/our-doctors'], [d.name, p]])}
    <div class="profile" style="padding-block:clamp(28px,4vw,48px) clamp(48px,6vw,88px)">
      <aside class="profile__aside">
        <div class="profile__photo">${d.photo ? pic(d.photo, { alt: `${d.name} — ${d.role}`, sizes: '(max-width: 900px) 90vw, 40vw', eager: true }) : `<img src="${asset('assets/mark.svg')}" alt="" style="width:40%;margin:30% auto;opacity:.25">`}</div>
        <div class="profile__facts">${d.experience ? `<div class="fact"><b>${esc(d.experience)}</b><span>досвіду</span></div>` : ''}<div class="fact"><b style="font-size:1rem;line-height:1.3">${esc(d.role)}</b><span>спеціалізація</span></div></div>
        ${btnBook('Записатися до лікаря', { service: `Запис до лікаря: ${d.name}`, src: 'doctor', cls: 'btn--lg btn--block' })}
        ${btnCall('btn--ghost btn--block')}
      </aside>
      <div>
        <span class="eyebrow">${esc(d.role)}</span>
        <h1 class="h1 mt-s">${esc(d.full_name && d.full_name.split(' ').length === 3 ? d.full_name : d.name)}</h1>
        ${d.quote ? `<blockquote class="lead mt-m" style="margin-inline:0;padding-left:20px;border-left:3px solid var(--violet);font-style:italic">«${esc(d.quote.replace(/^[«"]|[»"]$/g, ''))}»</blockquote>` : ''}
        ${vid ? `<div class="mt-l" style="max-width:640px">${videoCard({ yt: vid, poster: (HOME.team_videos.find((v) => v.yt === vid) || {}).poster || d.photo, title: `Знайомство: ${d.name}`, sizes: '640px' })}</div>` : ''}
        <div class="mt-l profile__blocks">${blocks.map(([h, html]) => `<div class="profile__block reveal"><h2>${esc(h)}</h2><div class="prose">${html}</div></div>`).join('') || `<p class="muted">Детальну інформацію про досвід лікаря ви можете отримати у сервіс-менеджера центру.</p>`}</div>
        ${svcLinks.length ? `<div class="profile__block"><h2>Напрямки лікування</h2><div class="related">${svcLinks.map((s) => `<a class="rel" href="${u(s.path)}"><span>${esc(s.title)}</span>${ic('arrow')}</a>`).join('')}</div></div>` : ''}
      </div>
    </div></div></section>
    ${doctorsCarousel(others, { title: 'Інші лікарі центру', id: 'team-other' })}
    ${leadBlock({ id: 'lead-doc', service: `Запис до лікаря: ${d.name}`, managerPhoto: HOME.manager_photo, title: `Запишіться на консультацію`, text: esc(`Лікар — ${d.name}, ${String(d.role || '').toLowerCase()}. Залиште заявку, і фахівець Центру зв’яжеться з вами та надасть усю необхідну інформацію.`) })}`;
  const ld = [crumbsLd([['Головна', '/'], ['Лікарі', '/our-doctors'], [d.name, p]]), { '@context': 'https://schema.org', '@type': 'Person', name: d.full_name || d.name, jobTitle: d.role, worksFor: { '@id': SITE.domain + '/#clinic' }, image: d.photo ? imgUrl(d.photo, 960) : undefined, url: abs(p) }];
  page({ path: p, title: d.meta_title || `${d.name} — ${d.role} | Symmetrica`, description: d.meta_description || `${d.name} — ${d.role} у центрі стоматологічного відновлення Symmetrica, Львів.`, image: d.photo, body, jsonld: ld, current: '/our-doctors' });
}

function testimonialsPage() {
  const t = PAGE('testimonials');
  const items = (t.sections.find((s) => s.type === 'reviews') || { items: [] }).items;
  const videos = items.map((r) => ({ yt: ytId(r.video), poster: r.image, title: r.title, sub: r.tag })).filter((v) => v.yt);
  const body = `${simpleHero({ eyebrow: 'Відгуки', title: 'Відгуки наших пацієнтів', lead: `Оцінка ${SITE.google.rating} на незалежному порталі Google — понад ${SITE.google.count.replace('+', '')} відгуків. Багаторічна репутація та довіра пацієнтів — для нас найвища цінність.`, crumbsList: [['Головна', '/'], ['Відгуки', '/testimonials']] })}
  <section class="section"><div class="container">
    <div class="rating-card reveal" style="margin-bottom:40px;justify-content:space-between"><div style="display:flex;align-items:center;gap:18px">${ic('google', 'i--lg')}<span class="rating-card__score">${SITE.google.rating}</span><span>${stars()}<br><span class="muted" style="font-size:.875rem">${SITE.google.count} відгуків у Google</span></span></div><a class="btn btn--ghost" href="${SITE.google.url}" target="_blank" rel="noopener">Читати всі відгуки в Google ${ic('arrow', 'i--arrow')}</a></div>
    ${sectionHead({ eyebrow: 'Відеовідгуки', title: 'Пацієнти розповідають про лікування', id: 'vv' })}
    <div class="grid grid-4 grid--m2">${[...videos, ...HOME.video_reviews.map((v) => ({ yt: v.yt, poster: v.poster, title: v.name, sub: 'Відеовідгук пацієнта' }))].map((v, i) => `<div class="reveal" style="--d:${(i % 4) * 0.05}s">${videoCard({ ...v, cls: 'video--tall', sizes: '(max-width: 640px) 100vw, 25vw' })}</div>`).join('')}</div>
  </div></section>
  <section class="section section--mist"><div class="container">${sectionHead({ eyebrow: 'Google', title: 'Відгуки з Google', id: 'gr' })}<div class="reviews">${[...HOME.google_reviews.map((r) => ({ ...r, source: 'google' })), ...items.map((r) => ({ title: r.title, tag: r.tag, text: r.text, image: r.image }))].map(reviewCard).join('')}</div></div></section>
  ${leadBlock({ id: 'lead-reviews', services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo })}`;
  page({ path: '/testimonials', title: t.meta_title || 'Відгуки | Symmetrica', description: t.meta_description, body, jsonld: [crumbsLd([['Головна', '/'], ['Відгуки', '/testimonials']])] });
}

function aboutPage() {
  const H = HOME;
  const body = `${simpleHero({ eyebrow: 'Про центр', title: 'Центр стоматологічного відновлення Symmetrica', lead: esc(H.comfort.mission), crumbsList: [['Головна', '/'], ['Про центр', '/about']], media: `<div class="phero__media reveal">${pic(H.group.images[0].src, { alt: 'Команда Symmetrica', sizes: '(max-width: 900px) 100vw, 45vw', eager: true })}</div>` })}
  <section class="section"><div class="container split">
    <div class="reveal"><span class="eyebrow">Symmetrica Medical Group</span><h2 class="h2 mt-s">${esc(H.group.sub)}</h2><p class="lead mt-s">${esc(H.comfort.text)}</p>
      <ul class="flist mt-m">${[['syringe', 0], ['lab', 1], ['baby', 2], ['plane', 3], ['user', 4], ['users', 5]].map(([icn, i]) => `<li><span class="card__icon">${ic(icn)}</span><p>${esc(H.group.points[i])}</p></li>`).join('')}</ul></div>
    <div class="mosaic reveal" style="--d:.1s"><div class="media-frame">${pic(H.group.images[1].src, { alt: H.group.images[1].alt, sizes: '(max-width: 900px) 55vw, 30vw' })}</div><div class="media-frame" style="aspect-ratio:4/3">${pic(H.comfort.image, { alt: 'Нагорода «Вибір країни. Експертна оцінка»', sizes: '(max-width: 900px) 45vw, 22vw' })}</div><div class="media-frame" style="aspect-ratio:4/3">${pic(H.time[2].image, { alt: 'Засновник центру', sizes: '(max-width: 900px) 45vw, 22vw' })}</div></div>
  </div></section>
  <section class="section section--dark dark"><div class="container">
    ${sectionHead({ eyebrow: 'Цифри', title: 'Symmetrica у цифрах', id: 'num' })}
    <div class="grid grid-4">${[['2013', 'рік, з якого працює центр'], ['63 000+', 'пацієнтів отримали допомогу'], [SITE.google.rating + ' ★', `рейтинг Google, ${SITE.google.count} відгуків`], ['14', 'країн, звідки приїжджають пацієнти']].map(([v, l]) => `<div class="stat reveal" style="padding:0"><div class="stat__value">${v}</div><div class="stat__label">${l}</div></div>`).join('')}</div>
  </div></section>
  <section class="section"><div class="container">${sectionHead({ eyebrow: 'Комфорт', title: 'Умови лікування', lead: 'Ми цінуємо час кожного пацієнта та дбаємо про ваше комфортне лікування.', id: 'cm' })}
    <div class="comfort">${H.comfort.items.map((c) => `<div class="comfort__item reveal">${pic(c.image, { alt: '', sizes: '(max-width: 900px) 50vw, 25vw', max: 960 })}<h3>${esc(c.title)}</h3></div>`).join('')}</div>
    <div class="grid grid-3 mt-l">${[['device', 'Електронна анкета, яку можна заповнити дистанційно'], ['coffee', 'Зона очікування з бізнес-літературою та запашною кавою'], ['parking', 'Паркінг на 20+ автомісць']].map(([i, t]) => `<div class="assure__item reveal"><span class="card__icon">${ic(i)}</span><span>${t}</span></div>`).join('')}</div>
  </div></section>
  ${faqSection(FAQ.filter((f) => /анестезіолог|лаборатор|стерилізац|дитяч/i.test(f.q)), 'Безпека та якість', 'section--mist')}
  ${doctorsCarousel(DOCTORS.filter((d) => d.photo), { title: 'Команда лікарів', bg: '' })}
  <section class="section section--mist"><div class="container">${sectionHead({ eyebrow: 'Локації', title: 'Локації Symmetrica Medical Group', id: 'loc2' })}${locations()}</div></section>
  <section class="section section--tight"><div class="container"><h2 class="h4" style="margin-bottom:20px;color:var(--muted)">Партнери Symmetrica Medical Group</h2><div class="logos">${H.partners.map((p) => `<div class="logos__item">${pic(p.logo, { alt: p.name, sizes: '200px', max: 480 })}</div>`).join('')}</div></div></section>
  ${leadBlock({ id: 'lead-about', services: BOOK_OPTIONS, managerPhoto: H.manager_photo })}`;
  page({ path: '/about', title: 'Про центр стоматологічного відновлення Symmetrica, Львів', description: 'Symmetrica Medical Group: центр стоматологічного відновлення у Львові з 2013 року, власна анестезіологічна служба, цифрова лабораторія Symmetrica Tech, дитячі стоматології «Акварель».', image: H.group.images[0].src, body, jsonld: [crumbsLd([['Головна', '/'], ['Про центр', '/about']])] });
}

function contactsPage() {
  const mapSrc = `https://www.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}&z=16&output=embed`;
  const body = `${simpleHero({ eyebrow: 'Контакти', title: 'Контакти стоматологічної клініки Symmetrica', lead: 'Зателефонуйте, напишіть або залиште заявку — фахівець Центру зв’яжеться з вами та надасть усю необхідну інформацію.', crumbsList: [['Головна', '/'], ['Контакти', '/contacts']], cta: false })}
  <section class="section" style="padding-top:clamp(40px,5vw,64px)"><div class="container">
    <div class="contact-grid">
      <div class="grid" style="gap:18px">
        <div class="contact-card reveal"><h2>Зв’язатися з нами</h2><a class="big" href="tel:${SITE.phone}">${SITE.phoneDisplay}</a><a class="big" style="font-size:1.25rem" href="tel:${SITE.phone2}">${SITE.phone2Display}</a><a class="link-arrow" href="mailto:${SITE.email}">${ic('mail')} ${SITE.email}</a></div>
        <div class="contact-card reveal"><h2>Зайти до нас</h2><a class="big" style="font-size:1.375rem" href="${SITE.mapUrl}" target="_blank" rel="noopener">${esc(SITE.address)}</a><dl class="hours">${SITE.hours.map(([d, h]) => `<dt>${d}</dt><dd>${h}</dd>`).join('')}</dl><div class="actions"><a class="link-arrow" href="${SITE.mapUrl}" target="_blank" rel="noopener">Прокласти маршрут ${ic('arrow')}</a><button class="link-arrow" type="button" data-yt="${ytId(SITE.tourUrl)}" style="background:none;border:0;padding:0;cursor:pointer">${ic('play')} Відеотур по Symmetrica</button></div></div>
        <div class="contact-card reveal"><h2>Стежте за нами</h2><div class="socials">${SITE.social.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}">${ic(s.name.toLowerCase())}</a>`).join('')}</div></div>
      </div>
      <div class="contact-card reveal" id="form" style="background:var(--lavender-50);border-color:transparent"><h2>Задати питання або записатися</h2><p class="lead" style="font-size:1rem">Залиште свої дані — ми зв'яжемося з вами протягом 5 хвилин.</p>${leadForm({ id: 'contacts', services: BOOK_OPTIONS, message: true, button: 'Надіслати' })}</div>
    </div>
    <div class="map mt-l reveal" data-map="${attr(mapSrc)}"><div class="center" style="padding:24px"><p class="h4">${esc(SITE.address)}</p><p class="muted mt-s">Карта Google завантажиться після натискання.</p><button class="btn mt-m" type="button">${ic('pin')} Показати карту</button></div></div>
  </div></section>
  <section class="section section--mist"><div class="container">${sectionHead({ eyebrow: 'Для кожного пацієнта', title: 'Для кожного нашого пацієнта', id: 'ep' })}<div class="grid grid-3">${[['device', 'Електронна анкета, яку можна заповнити дистанційно'], ['coffee', 'Зона очікування з бізнес-літературою та запашною кавою'], ['parking', 'Паркінг на 20+ автомісць']].map(([i, t]) => `<div class="assure__item reveal" style="background:#fff"><span class="card__icon" style="background:var(--lavender)">${ic(i)}</span><span>${t}</span></div>`).join('')}</div></div></section>
  <section class="section"><div class="container">${sectionHead({ eyebrow: 'Локації', title: 'Локації Symmetrica Medical Group', id: 'loc3' })}${locations()}</div></section>`;
  page({ path: '/contacts', title: 'Контакти | Symmetrica — стоматологія у Львові', description: 'Контакти стоматологічної клініки Symmetrica: ☎ +38 (097) 290-43-33, +38 (032) 290-43-33. Львів, вул. Щирецька, 36, 2-й поверх. Пн–Пт 09:00–20:00, Сб 09:00–19:00.', body, jsonld: [crumbsLd([['Головна', '/'], ['Контакти', '/contacts']])] });
}

function packagesPage() {
  const svc = byKey['paketni-propoziciyi'];
  const d = PAGE('paketni-propoziciyi');
  const items = d.sections[0].items;
  const body = `${simpleHero({ eyebrow: 'Пакетні пропозиції', title: 'Пакетні пропозиції лікування', lead: 'Комплексне відновлення зубів з фіксованою вартістю пакета. Повна цифрова діагностика Dental Check-Up з 9 етапів: КТ обох щелеп, інтраоральне сканування, сканування обличчя, T-Scan, міографія, функціональні тести.', crumbsList: [['Головна', '/'], ['Ціни', '/prices'], ['Пакетні пропозиції', '/paketni-propoziciyi']], service: 'Пакетна пропозиція' })}
  <section class="section"><div class="container">${packagesHtml(items, '')}</div></section>
  ${assuranceStrip('section--mist')}
  <section class="section"><div class="container"><div class="cta-strip dark reveal"><h3>Не знаєте, який пакет підходить саме вам? Лікар визначить протокол після діагностики.</h3>${btnBook('Записатися на консультацію', { service: 'Пакетна пропозиція', src: 'pk-strip', cls: 'btn--light btn--lg' })}</div></div></section>
  ${relatedHtml(svc)}
  ${leadBlock({ id: 'lead-pk', services: BOOK_OPTIONS, service: 'All-on-4 / All-on-6', managerPhoto: HOME.manager_photo })}`;
  page({ path: '/paketni-propoziciyi', title: d.meta_title && d.meta_title !== 'Пакетні пропозиції' ? d.meta_title : 'Пакетні пропозиції: All-on-4 / All-on-6 у Львові | Symmetrica', description: d.meta_description, body, jsonld: [crumbsLd([['Головна', '/'], ['Ціни', '/prices'], ['Пакетні пропозиції', '/paketni-propoziciyi']])], current: '/prices' });
}

function genericPage(key, { path: p, eyebrow, crumbName, extra = '', leadForm: lf = true }) {
  const d = PAGE(key);
  let bgi = 1;
  const ctx = { n: 0, service: '', faq: (d.faq || []).map((f) => ({ q: f.q, a: textOf(f.a) })), bg: () => (bgi++ % 2 ? 'section--mist' : ''), cta: '' };
  const html = d.sections.map((s, i) => { ctx.n = i; return renderSection(s, ctx); }).join('');
  const faq = !ctx.faqUsed && ctx.faq.length ? faqSection(ctx.faq, 'Часті запитання', ctx.bg()) : '';
  const cl = [['Головна', '/'], [crumbName, p]];
  const body = `${simpleHero({ eyebrow, title: esc(tidy(d.h1)), lead: d.hero_sub ? esc(d.hero_sub) : d.summary ? esc(d.summary) : '', crumbsList: cl, cta: lf })}${html}${faq}${extra}${lf ? leadBlock({ id: 'lead-' + key, services: BOOK_OPTIONS, managerPhoto: HOME.manager_photo }) : ''}`;
  page({ path: p, title: d.meta_title || tidy(d.h1), description: d.meta_description || d.summary || '', body, jsonld: [crumbsLd(cl)] });
}

function blogPages() {
  const list = PAGE('blog');
  const local = ['blog__navishcho-vidalyati-zubi-mudrosti', 'blog__pulpit-zuba-shcho-ce-take-simptomi-ta-likuvannya', 'blog__son-i-zubi-shcho-bachit-stomatolog-ranishe-za-somnologa'];
  const cards = (list.sections.find((s) => s.items && s.items.length) || { items: [] }).items;
  const localPaths = local.map((k) => '/' + k.replace('__', '/'));
  const body = `${simpleHero({ eyebrow: 'Блог', title: 'Блог Symmetrica — поради лікарів', lead: 'Корисні статті та поради стоматологів центру.', crumbsList: [['Головна', '/'], ['Блог', '/blog']], cta: false })}
  <section class="section"><div class="container"><div class="posts">${cards.map((c, i) => {
    const href = c.url ? String(c.url).replace(/^https?:\/\/(www\.)?symmetrica\.ua/, '') : '';
    const isLocal = localPaths.includes(href);
    const link = isLocal ? u(href) : href ? 'https://symmetrica.ua' + href : '#';
    return `<a class="post reveal" href="${link}"${isLocal ? '' : ' rel="noopener"'} style="--d:${(i % 3) * 0.05}s"><div class="post__img">${c.image ? pic(c.image, { alt: '', sizes: '(max-width: 600px) 100vw, 33vw', max: 960 }) : ''}</div>${c.tag ? `<span class="tag" style="align-self:flex-start">${esc(c.tag)}</span>` : ''}<h3>${esc(tidy(c.title))}</h3>${c.text ? `<p class="post__meta">${esc(c.text)}</p>` : ''}</a>`;
  }).join('')}</div></div></section>`;
  page({ path: '/blog', title: list.meta_title || 'Блог | Symmetrica', description: list.meta_description, body, jsonld: [crumbsLd([['Головна', '/'], ['Блог', '/blog']])] });

  local.forEach((k) => {
    const d = PAGE(k);
    const p = '/' + k.replace('__', '/');
    if (d.cover_image && typeof d.cover_image === 'object') d.cover_image = d.cover_image.src || d.cover_image.image;
    const sections = d.sections.map((s) => {
      if (s.type === 'doctors') {
        const it = s.items[0]; const doc = DOCTORS.find((x) => it && it.url && it.url.endsWith(x.slug));
        return doc ? `<a class="author-box" href="${u('/our-doctors/' + doc.slug)}">${pic(doc.photo, { alt: doc.name, sizes: '72px', w: 480 })}<span><span class="eyebrow">${esc(tidy(s.heading))}</span><strong style="display:block;margin-top:6px">${esc(doc.name)}</strong><span class="muted" style="font-size:.875rem">${esc(doc.role)}. ${esc((s.paragraphs || [])[0] || '')}</span></span></a>` : '';
      }
      const imgs = (s.images || []).map((x) => (typeof x === 'string' ? x : x.image || x.src)).filter((x) => x && x !== d.cover_image);
      return `${s.heading ? `<h2>${esc(tidy(s.heading))}</h2>` : ''}${mergeLists(paras(s.paragraphs))}${(s.items || []).map((i) => `${i.title ? `<h3>${esc(i.title)}</h3>` : ''}${paras(textOf(i.text))}${listHtml(i.list, '')}`).join('')}${imgs.map((src) => `<figure style="margin:1.5em 0">${pic(src, { alt: s.heading || '', sizes: '760px' })}</figure>`).join('')}`;
    }).join('');
    const body = `<section class="phero">${rings()}<div class="container">${crumbs([['Головна', '/'], ['Блог', '/blog'], [tidy(d.h1), p]])}<div class="phero__inner phero__inner--solo" style="max-width:860px"><div><span class="eyebrow">Блог${d.date ? ' · ' + esc(d.date) : ''}</span><h1>${esc(tidy(d.h1))}</h1></div></div></div></section>
    <section class="section" style="padding-top:clamp(32px,4vw,56px)"><div class="container"><article class="article">${d.cover_image ? `<div class="article__cover">${pic(d.cover_image, { alt: tidy(d.h1), sizes: '(max-width: 800px) 100vw, 760px', eager: true })}</div>` : ''}<div class="prose">${mergeLists(sections)}</div>
      <div class="cta-strip dark mt-l"><h3>Потрібна консультація стоматолога?</h3>${btnBook('Записатися на консультацію', { src: 'blog', cls: 'btn--light' })}</div></article></div></section>`;
    page({ path: p, title: d.meta_title || tidy(d.h1), description: d.meta_description || '', image: d.cover_image, body, jsonld: [crumbsLd([['Головна', '/'], ['Блог', '/blog'], [tidy(d.h1), p]]), { '@context': 'https://schema.org', '@type': 'Article', headline: tidy(d.h1), image: d.cover_image ? imgUrl(d.cover_image) : undefined, publisher: { '@id': SITE.domain + '/#clinic' } }], current: '/blog' });
  });
}

function notFound() {
  const body = `<section class="phero" style="min-height:60vh;display:grid;align-items:center">${rings()}<div class="container"><div class="phero__inner phero__inner--solo"><div><span class="eyebrow">Помилка 404</span><h1>Сторінку не знайдено</h1><p class="phero__lead">Можливо, її було перенесено. Почніть з головної або оберіть послугу.</p><div class="phero__cta"><a class="btn btn--lg" href="${u('/')}">На головну ${ic('arrow', 'i--arrow')}</a><a class="btn btn--ghost btn--lg" href="${u('/services')}">Усі послуги</a></div></div></div></div></section>`;
  page({ path: '/404', title: 'Сторінку не знайдено | Symmetrica', description: 'Сторінку не знайдено. Перейдіть на головну Symmetrica або запишіться на консультацію: +38 (097) 290-43-33.', body, noindex: true });
}

/* ======================================================================
   ASSETS, SITEMAP
   ====================================================================== */
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), t = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, t); else fs.copyFileSync(s, t);
  }
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  copyDir(path.join(ROOT, 'src'), DIST);
  // inline mark symbol into sprite consumers (hero uses #mark)
  homePage();
  servicesIndex();
  ALL_SERVICES.forEach((s) => { if (!['paketni-propoziciyi'].includes(s.key)) servicePage(s); });
  packagesPage();
  pricesPage();
  doctorsPage();
  DOCTORS.forEach(doctorPage);
  testimonialsPage();
  aboutPage();
  contactsPage();
  genericPage('education', { path: '/education', eyebrow: 'Symmetrica Education', crumbName: 'Навчання', leadForm: false, extra: `<section class="section"><div class="container"><div class="cta-strip dark"><h3>Запис на курси та стажування Symmetrica Education</h3><a class="btn btn--light btn--lg" href="tel:${SITE.phone}">${ic('phone')} ${SITE.phoneDisplay}</a></div></div></section>` });
  genericPage('partneram', { path: '/partneram', eyebrow: 'Партнерство', crumbName: 'Партнерство', leadForm: false, extra: `<section class="section" id="partner-form"><div class="container"><div class="lead-block dark">${rings()}<div class="lead-block__content"><span class="eyebrow">Symmetrica Expert Club</span><h2 class="h2">Обговорімо партнерство</h2><p class="lead">Залиште контакти — ми зв’яжемося з вами.</p></div><div class="lead-block__form">${leadForm({ id: 'partner', dark: true, message: true, service: 'Партнерство', button: 'Надіслати' })}</div></div></div></section>` });
  genericPage('positions', { path: '/positions', eyebrow: 'Кар’єра', crumbName: 'Вакансії', leadForm: false, extra: `<section class="section"><div class="container"><div class="lead-block dark">${rings()}<div class="lead-block__content"><span class="eyebrow">Кар’єра в Symmetrica</span><h2 class="h2">Хочете в команду?</h2><p class="lead">Залиште контакти — ми зв’яжемося з вами.</p></div><div class="lead-block__form">${leadForm({ id: 'job', dark: true, message: true, service: 'Вакансія', button: 'Надіслати' })}</div></div></div></section>` });
  genericPage('privacy-policy', { path: '/privacy-policy', eyebrow: 'Документи', crumbName: 'Політика конфіденційності', leadForm: false });
  blogPages();
  notFound();

  // sitemap & robots
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${p === '/' ? '1.0' : p.split('/').length > 2 ? '0.7' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`);
  // internal links to pages of the original site that are not part of this build (courses, cosmetology sub-pages…) → original site
  const htmlFiles = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? htmlFiles(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
  const exists = (p) => { const f = path.join(DIST, p); return fs.existsSync(f + '.html') || fs.existsSync(path.join(f, 'index.html')) || (fs.existsSync(f) && fs.statSync(f).isFile()); };
  let external = 0;
  for (const f of htmlFiles(DIST)) {
    const src = fs.readFileSync(f, 'utf8');
    const out = src.replace(/href="([^"#?]+)([#?][^"]*)?"/g, (m, p, rest = '') => {
      if (!p.startsWith(BASE) || /^(https?:|mailto:|tel:)/.test(p)) return m;
      const local = '/' + p.slice(BASE.length);
      if (local === '/' || exists(local.replace(/^\//, ''))) return m;
      external++;
      return `href="${SITE.domain}${local}${rest}" rel="noopener"`;
    });
    if (out !== src) fs.writeFileSync(f, out);
  }
  if (external) console.log(`  ${external} links point to pages kept on ${SITE.domain}`);
  // a section page (/blog) that also has child pages (/blog/x): mirror it as /blog/index.html so /blog/ works on any static host
  for (const p of pages) {
    if (p === '/') continue;
    const dir = path.join(DIST, p.replace(/^\//, ''));
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) fs.copyFileSync(dir + '.html', path.join(dir, 'index.html'));
  }
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
  if (process.env.GH_PAGES) fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
  console.log(`built ${pages.length} pages → dist/ (BASE=${BASE})`);
}
build();
