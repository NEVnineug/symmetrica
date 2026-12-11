// Shared helpers, icons and UI components for the static site generator.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const BASE = (process.env.BASE || '/').replace(/\/?$/, '/');
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const SITE = readJSON('content/site.json');
export const IMAGES = readJSON('content/images.json');

/* ---------- text ---------- */
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const attr = esc;
// sentence-case for headings that came in ALL CAPS
export const tidy = (s) => {
  if (!s) return '';
  s = String(s).replace(/\s+/g, ' ').trim();
  const letters = s.replace(/[^A-Za-zА-Яа-яІіЇїЄєҐґ]/g, '');
  const upper = letters.replace(/[^A-ZА-ЯІЇЄҐ]/g, '');
  if (letters.length > 4 && upper.length / letters.length > 0.7) {
    s = s.toLowerCase().replace(/^([^A-Za-zА-Яа-яІіЇїЄєҐґ]*)(.)/, (m, a, b) => a + b.toUpperCase());
    s = s.replace(/\b(symmetrica|straumann|osstem|cortex|invisalign|ortho-tricks|beyond|air flow|all-on-4|all-on-6|t-scan|e\.max|emax|empress|upcera|dentograf|biosleeper|кт|прф|prf|srp|usa|3d|2d)\b/gi, (m) => {
      const map = { 'symmetrica': 'Symmetrica', 'straumann': 'Straumann', 'osstem': 'Osstem', 'cortex': 'Cortex', 'invisalign': 'Invisalign', 'ortho-tricks': 'Ortho-Tricks', 'beyond': 'Beyond', 'air flow': 'Air Flow', 'all-on-4': 'All-on-4', 'all-on-6': 'All-on-6', 't-scan': 'T-Scan', 'e.max': 'E.max', 'emax': 'Emax', 'empress': 'Empress', 'upcera': 'Upcera', 'dentograf': 'Dentograf', 'biosleeper': 'BioSleeper', 'кт': 'КТ', 'прф': 'PRF', 'prf': 'PRF', 'srp': 'SRP', 'usa': 'USA', '3d': '3D', '2d': '2D' };
      return map[m.toLowerCase()] || m;
    });
  }
  return s.replace(/\s+([,.:;!?])/g, '$1').replace(/"([^"]+)"/g, '«$1»');
};
export const fmtPrice = (p) => {
  if (p == null) return '';
  let s = String(p).trim();
  s = s.replace(/(\d)\.00\b/g, '$1');
  s = s.replace(/\d{4,}/g, (n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  s = s.replace(/(\d) (\d{3})/g, '$1 $2');
  return s.replace(/^ВІД/i, 'від');
};

/* ---------- URLs ---------- */
export const u = (p = '/') => {
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  return BASE + String(p).replace(/^\//, '');
};
export const asset = (p) => BASE + p.replace(/^\//, '');
export const abs = (p) => SITE.domain + (p === '/' ? '/' : p);

/* ---------- images ---------- */
export function pic(src0, { alt = '', sizes = '100vw', cls = '', eager = false, max = 1600, w: wantW, style = '' } = {}) {
  const src = src0 && typeof src0 === 'object' ? (src0.image || src0.src || src0.url) : src0;
  if (!src) return '';
  const m = IMAGES[src];
  if (src.endsWith('.svg')) {
    const local = localSvg(src);
    return `<img src="${local || src}" alt="${attr(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
  }
  if (!m || m.error) {
    return `<img src="${attr(src)}" alt="${attr(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
  }
  const widths = m.widths.filter((x) => x <= Math.max(max, m.widths[0]));
  const best = widths[widths.length - 1];
  const fallback = wantW ? (m.widths.find((x) => x >= wantW) || best) : (widths.find((x) => x >= 960) || best);
  const srcset = widths.map((x) => `${asset(`img/${m.id}-${x}.webp`)} ${x}w`).join(', ');
  const h = Math.round((m.h * fallback) / m.w);
  return `<img src="${asset(`img/${m.id}-${fallback}.webp`)}" srcset="${srcset}" sizes="${sizes}" width="${fallback}" height="${h}" alt="${attr(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}>`;
}
/** line icons / transparent illustrations: render contained, never cropped */
export function isIconish(src0) {
  const src = src0 && typeof src0 === 'object' ? (src0.image || src0.src || src0.url) : src0;
  if (!src) return false;
  if (/\.svg$/i.test(src)) return true;
  const m = IMAGES[src];
  return !!(m && m.alpha && m.w <= 600);
}
export const imgUrl = (src, w = 1600) => {
  const m = IMAGES[src];
  if (!m || m.error) return src;
  const x = m.widths.find((v) => v >= w) || m.widths[m.widths.length - 1];
  return abs('/img/' + `${m.id}-${x}.webp`).replace(SITE.domain + '/', SITE.domain + '/');
};
function localSvg(src) {
  const name = decodeURIComponent(src.split('/').pop()).replace(/^[0-9a-f]{24}_/, '').toLowerCase();
  if (fs.existsSync(path.join(ROOT, 'src/img', name))) return asset('img/' + name);
  return null;
}

/* ---------- icons ---------- */
const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-ur': '<path d="M7 17 17 7M8 7h9v9"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  'chev-l': '<path d="m15 18-6-6 6-6"/>',
  'chev-r': '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path fill="currentColor" stroke="none" d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  device: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16.5 13.5h.01"/>',
  tooth: '<path d="M12 5.5C10.2 4 8.6 3.5 7 3.5 4.4 3.5 3 5.6 3 8.3c0 2.2.9 3.6 1.6 5.4.8 2 .8 6.8 2.9 6.8 1.9 0 1.7-4.6 4.5-4.6s2.6 4.6 4.5 4.6c2.1 0 2.1-4.8 2.9-6.8.7-1.8 1.6-3.2 1.6-5.4 0-2.7-1.4-4.8-4-4.8-1.6 0-3.2.5-5 2z"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  lab: '<path d="M9 3h6M10 3v6L4.8 18.2A1.9 1.9 0 0 0 6.4 21h11.2a1.9 1.9 0 0 0 1.6-2.8L14 9V3"/><path d="M7.5 15h9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r=".5"/><circle cx="16.5" cy="13" r=".5"/>',
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20.5l1.3-4.8A8 8 0 1 1 21 12z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 7 5-2.5 5 2.5-1.5-7"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  plane: '<path d="M10.5 13.5 3 11l1.5-1.5 7.5 1L16.5 6c1.2-1.2 3-1.5 3.5-1s.2 2.3-1 3.5L14.5 13l1 7.5L14 22l-2.5-7.5L8 18v3l-1.5 1-1-3.5L2 17.5 3 16h3z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  facebook: '<path d="M14 8.5V7a1.5 1.5 0 0 1 1.5-1.5H17V2.5h-2.5A4.5 4.5 0 0 0 10 7v1.5H7.5v3H10V21.5h4V11.5h2.6l.4-3z"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path fill="currentColor" stroke="none" d="M10 9v6l5-3z"/>',
  google: '<path d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.5z" fill="#4285F4" stroke="none"/><path d="M12 21c2.4 0 4.5-.8 5.9-2.2L15 16.5c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.3A9 9 0 0 0 12 21z" fill="#34A853" stroke="none"/><path d="M7 13.7a5.4 5.4 0 0 1 0-3.4V8H4a9 9 0 0 0 0 8z" fill="#FBBC05" stroke="none"/><path d="M12 6.6c1.3 0 2.5.5 3.4 1.3L18 5.4A9 9 0 0 0 4 8l3 2.3c.7-2.1 2.7-3.7 5-3.7z" fill="#EA4335" stroke="none"/>',
  baby: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0"/>',
  syringe: '<path d="m18 2 4 4M17 7l-9.5 9.5M14 4l6 6M9 9l6 6M5.5 18.5 3 21M7.5 16.5l-2 2"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  parking: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.5 16.5v-9h3.2a2.8 2.8 0 0 1 0 5.6H9.5"/>',
};
export const ic = (name, cls = '') => `<svg class="i i--${name}${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
const MARK_PATH = (fs.readFileSync(path.join(ROOT, 'src/assets/mark.svg'), 'utf8').match(/ d="([^"]+)"/) || [])[1];
export const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="mark" viewBox="0 0 698 697"><path fill="currentColor" fill-rule="evenodd" d="${MARK_PATH}"/></symbol>${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</defs></svg>`;

export const LOGO = fs.readFileSync(path.join(ROOT, 'src/assets/logo.svg'), 'utf8').replace('<svg ', '<svg aria-hidden="true" focusable="false" ').replace(/ role="img" aria-label="Symmetrica"/, '');
export const rings = (cls = '') => `<svg class="rings ${cls}" viewBox="0 0 800 800" aria-hidden="true"><g stroke-width="1.2">${[390, 330, 270, 210, 150, 90].map((r, i) => `<circle cx="400" cy="400" r="${r}" ${i % 2 ? 'stroke-dasharray="2 10"' : ''}/>`).join('')}</g></svg>`;
export const stars = (n = 5) => `<span class="stars" aria-hidden="true">${ic('star').repeat(n)}</span>`;

/* ---------- small components ---------- */
export const btnBook = (label = 'Записатися на консультацію', { service = '', src = '', cls = '' } = {}) =>
  `<a class="btn ${cls}" href="${u('/contacts')}#form" data-book="${attr(service)}" data-src="${attr(src)}">${label} ${ic('arrow', 'i--arrow')}</a>`;
export const btnCall = (cls = 'btn--ghost') => `<a class="btn ${cls}" href="tel:${SITE.phone}">${ic('phone')} ${SITE.phoneDisplay}</a>`;

export function sectionHead({ eyebrow, title, lead, action, center = false, h = 'h2', id }) {
  return `<div class="section-head${center ? ' section-head--center' : ''} reveal"><div class="section-head__text">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}<${h} class="h2"${id ? ` id="${id}"` : ''}>${title}</${h}>${lead ? `<p class="lead">${lead}</p>` : ''}</div>${action || ''}</div>`;
}

export function leadForm({ id = 'lead', service = '', dark = false, inline = false, compact = false, button = 'Записатися', message = false, services = [] } = {}) {
  const sid = `${id}-${Math.random().toString(36).slice(2, 7)}`;
  return `<form class="form${inline ? ' form--inline' : ''}" data-lead="${attr(id)}" novalidate>
    <div class="field"><label for="${sid}-n">Ваше ім’я</label><input class="input" id="${sid}-n" name="name" autocomplete="name" placeholder="Як до вас звертатися" data-validate="name" required><span class="field__error">Вкажіть ім’я</span></div>
    <div class="field"><label for="${sid}-p">Телефон</label><input class="input" id="${sid}-p" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" data-validate="phone" required><span class="field__error">Перевірте номер телефону</span></div>
    ${services.length ? `<div class="field"><label for="${sid}-s">Що вас цікавить</label><select class="input" id="${sid}-s" name="service"><option value="">Консультація лікаря</option>${services.map((s) => `<option${s === service ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div>` : `<input type="hidden" name="service" value="${attr(service)}">`}
    ${message ? `<div class="field"><label for="${sid}-m">Питання</label><textarea class="input" id="${sid}-m" name="message" placeholder="Опишіть коротко вашу ситуацію (необов’язково)"></textarea></div>` : ''}
    <div class="hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
    <input type="hidden" name="source" value="${attr(id)}">
    <div class="field"${inline ? ' style="align-self:end"' : ''}>${inline ? '<label aria-hidden="true">&nbsp;</label>' : ''}<button class="btn ${dark ? 'btn--light' : ''} btn--lg btn--block" type="submit">${button} ${ic('arrow', 'i--arrow')}</button></div>
    ${compact ? '' : `<p class="form__consent">Натискаючи кнопку, ви погоджуєтеся з <a href="${u('/privacy-policy')}">політикою конфіденційності</a>. Ми зателефонуємо протягом 5 хвилин у робочий час.</p>`}
    <p class="form__fail" hidden>Не вдалося надіслати заявку. Зателефонуйте нам: <a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></p>
    <div class="form__success" role="status" aria-live="polite"><div class="check">${ic('check')}</div><h3 class="h4">Дякуємо! Заявку отримано</h3><p class="muted" style="margin-top:8px">Фахівець Центру зателефонує вам найближчим часом, щоб підібрати зручний час візиту.</p></div>
  </form>`;
}

export function videoCard({ yt, poster, title, sub = '', cls = '', sizes = '(max-width: 760px) 100vw, 33vw' }) {
  return `<button type="button" class="video ${cls}" data-yt="${attr(yt)}" aria-label="Переглянути відео: ${attr(title)}">${poster ? pic(poster, { alt: '', sizes }) : ''}<span class="video__play">${ic('play')}</span><span class="video__cap">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
}
export const ytId = (url) => (String(url || '').match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];

export function leadBlock({ title = 'Запрошуємо вас <em>на консультацію</em>', text = 'Залиште заявку — за 10 хвилин центр стоматологічного відновлення подбає про все інше.', service = '', id = 'lead-bottom', services = [], managerPhoto } = {}) {
  return `<section class="section" id="form" aria-labelledby="${id}-t"><div class="container"><div class="lead-block dark reveal">${rings('spin-slow')}
    <div class="lead-block__content">
      <span class="eyebrow">Запис на консультацію</span>
      <h2 class="h2" id="${id}-t">${title}</h2>
      <p class="lead">${text}</p>
      <ol class="numlist">
        <li>З вами зв'яжеться фахівець Центру та надасть усю необхідну інформацію</li>
        <li>Надішлемо посилання на електронну анкету пацієнта, яку можна заповнити дистанційно</li>
        <li>Консультація лікаря триває від 20 до 40 хв. і дає відповіді на всі ваші питання стосовно стоматологічного здоров’я</li>
      </ol>
      <div class="lead-block__manager">${managerPhoto ? pic(managerPhoto, { alt: 'Сервіс-менеджер Symmetrica', sizes: '64px', w: 480 }) : ''}<p><strong>Або зателефонуйте: <a href="tel:${SITE.phone}" style="color:#fff">${SITE.phoneDisplay}</a></strong>Пн–Пт 09:00–20:00, Сб 09:00–19:00</p></div>
    </div>
    <div class="lead-block__form">${leadForm({ id, service, dark: true, services, button: 'Записатися на консультацію' })}</div>
  </div></div></section>`;
}
