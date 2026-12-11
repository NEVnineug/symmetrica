// Information architecture: service catalogue, navigation, cross-links.
const C = 'https://cdn.prod.website-files.com/65b22ee2a70bd488c02e918e/';
export const TILE = {
  implant: C + '6659cb6805d7fc2915dd42de_%D1%96%D0%BC%D0%BF%D0%BB%D0%B0%D0%BD%D1%82%D0%B0%D1%86%D1%96%D1%8F.webp',
  prosth: C + '6659cb690ceef6564c820ced_%D0%BF%D1%80%D0%BE%D1%82%D0%B5%D0%B7%D1%83%D0%B2%D0%B0%D0%BD%D0%BD%D1%8F.webp',
  ortho: C + '6659cb6c7835fbe0a951ce18_%D0%BE%D1%80%D1%82%D0%BE%D0%B4%D0%BE%D0%BD%D1%82%D1%96%D1%8F.webp',
  aesth: C + '6659cb6915ff48667fa2f231_%D0%B5%D1%81%D1%82%D0%B5%D1%82%D0%B8%D1%87%D0%BD%D0%B0%20%D1%81%D1%82%D0%BE%D0%BC%D0%B0%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D1%96%D1%8F.webp',
  endo: C + '6659cb6be7ee653f285c8152_%D0%B5%D0%BD%D0%B4%D0%BE%D0%B4%D0%BE%D0%BD%D1%82%D1%96%D1%8F.webp',
  diag: C + '6659cb698daa77bd61c272b0_%D0%B4%D1%96%D0%B0%D0%B3%D0%BD%D0%BE%D1%81%D1%82%D0%B8%D0%BA%D0%B0.webp',
  surg: C + '6659cb6cd200ad24a6a5cf15_%D1%85%D1%96%D1%80%D1%83%D1%80%D0%B3%D1%96%D1%87%D0%BD%D0%B0%20%D1%81%D1%82%D0%BE%D0%BC%D0%B0%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D1%96%D1%8F.webp',
  hyg: C + '6659cb6bed5ffd3d789c1d7d_%D0%BF%D1%80%D0%BE%D1%84%D0%B5%D1%81%D1%96%D0%B9%D0%BD%D0%B0%20%D0%B3%D1%96%D0%B3%D1%96%D1%94%D0%BD%D0%B0.webp',
  consult: C + '6659cb6bffa9f16ed93d0416_%D0%BA%D0%BE%D0%BD%D1%81%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%86%D1%96%D1%8F.webp',
};

// key = content/pages/<key>.json ; path = original URL (kept for SEO continuity)
export const CATS = [
  { id: 'implant', title: 'Імплантація', lead: 'Відновлення одного зуба або всього зубного ряду — від діагностики до коронки, у власній лабораторії та з лікуванням уві сні.', services: [
    { key: 'services__dental-implantation', path: '/services/dental-implantation', title: 'Імплантація «під ключ»', price: 'від 25 700 грн', tile: TILE.implant, roles: ['хірург', 'імплантолог', 'ортопед', 'анестезіолог'] },
    { key: 'services__all-teeth-on-four-implants', path: '/services/all-teeth-on-four-implants', title: 'Протезування All-on-4 / All-on-6', price: 'від 251 000 грн', tile: TILE.prosth, roles: ['хірург', 'імплантолог', 'ортопед', 'анестезіолог'] },
    { key: 'paketni-propoziciyi', path: '/paketni-propoziciyi', title: 'Пакетні пропозиції', price: 'від 4 649 €', tile: TILE.implant, roles: ['хірург', 'імплантолог', 'ортопед'] },
  ] },
  { id: 'ortho', title: 'Ортодонтія', lead: 'Виправлення прикусу брекетами та елайнерами — з цифровим плануванням лікування.', services: [
    { key: 'services__braces', path: '/services/braces', title: 'Брекети', price: 'від 112 750 грн', tile: TILE.ortho, roles: ['ортодонт'] },
    { key: 'services__aligners', path: '/services/aligners', title: 'Елайнери', price: 'від 1 500 €', tile: TILE.aesth, roles: ['ортодонт'] },
    { key: 'services__invisalign', path: '/services/invisalign', title: 'Елайнери Invisalign', price: '4 500 €', tile: TILE.aesth, roles: ['ортодонт'] },
    { key: 'services__elayneri-ortho-tricks', path: '/services/elayneri-ortho-tricks', title: 'Елайнери Ortho-Tricks', price: 'від 1 500 €', tile: TILE.aesth, roles: ['ортодонт'] },
  ] },
  { id: 'treat', title: 'Лікування та гігієна', lead: 'Терапія, пародонтологія, хірургія та гігієна — під місцевою анестезією або уві сні.', services: [
    { key: 'services__dentistry-teeth', path: '/services/dentistry-teeth', title: 'Лікування зубів', price: 'від 3 100 грн', tile: TILE.endo, roles: ['терапевт'] },
    { key: 'services__dentistry-gum', path: '/services/dentistry-gum', title: 'Лікування ясен', price: 'від 300 грн', tile: TILE.hyg, roles: ['пародонтолог', 'гігієніст'] },
    { key: 'services__tooth-extraction', path: '/services/tooth-extraction', title: 'Видалення зубів', price: 'від 1 500 грн', tile: TILE.surg, roles: ['хірург', 'анестезіолог'] },
    { key: 'services__brushing-teeth', path: '/services/brushing-teeth', title: 'Професійна гігієна', price: 'від 2 350 грн', tile: TILE.hyg, roles: ['гігієніст', 'пародонтолог'] },
  ] },
  { id: 'aesth', title: 'Естетика та протезування', lead: 'Вініри, коронки, художня реставрація та відбілювання — конструкції виготовляє власна цифрова лабораторія Symmetrica Tech.', services: [
    { key: 'services__veneers', path: '/services/veneers', title: 'Вініри', price: 'від 15 600 грн', tile: TILE.aesth, roles: ['ортопед'] },
    { key: 'services__dental-crowns', path: '/services/dental-crowns', title: 'Коронки', price: 'від 16 800 грн', tile: TILE.prosth, roles: ['ортопед'] },
    { key: 'services__artistic-tooth-restoration', path: '/services/artistic-tooth-restoration', title: 'Художня реставрація', price: 'від 1 950 грн', tile: TILE.aesth, roles: ['терапевт', 'ортопед'] },
    { key: 'services__teeth-whitening', path: '/services/teeth-whitening', title: 'Відбілювання зубів', price: 'від 5 600 грн', tile: TILE.hyg, roles: ['гігієніст', 'терапевт'] },
  ] },
  { id: 'diag', title: 'Діагностика', lead: 'Усі необхідні дослідження зубощелепної системи в одному центрі — за один візит.', services: [
    { key: 'diagnosis', path: '/diagnosis', title: 'Повна цифрова діагностика', price: 'від 7 900 грн', tile: TILE.diag, roles: ['цифрової діагностики', 'ортодонт'] },
    { key: 'kt-zubiv-ta-shchelepi', path: '/kt-zubiv-ta-shchelepi', title: 'Комп’ютерна томографія (КТ)', price: '990 грн', tile: TILE.diag, roles: ['цифрової діагностики'] },
    { key: 'intraoralne-skanuvannya', path: '/intraoralne-skanuvannya', title: 'Інтраоральне сканування', price: 'від 800 грн', tile: TILE.diag, roles: ['цифрової діагностики'] },
    { key: 'elektroneyromiografiya-oblichchya', path: '/elektroneyromiografiya-oblichchya', title: 'Електроміографія', price: 'від 800 грн', tile: TILE.diag, roles: ['цифрової діагностики'] },
    { key: 'optichna-aksiografiya', path: '/optichna-aksiografiya', title: 'Оптична аксіографія', price: '', tile: TILE.diag, roles: ['цифрової діагностики'] },
    { key: 't-scan', path: '/t-scan', title: 'Діагностика T-Scan', price: '', tile: TILE.diag, roles: ['цифрової діагностики'] },
    { key: 'baropodometriya-stabilometriya-goniometriya', path: '/baropodometriya-stabilometriya-goniometriya', title: 'Бароподометрія, стабілометрія, гоніометрія', price: '', tile: TILE.diag, roles: ['цифрової діагностики'] },
  ] },
  { id: 'other', title: 'Інші напрямки', lead: 'Комплексний підхід до здоров’я: якість сну, догляд за шкірою та лікування для пацієнтів з-за кордону.', services: [
    { key: 'services__biosleeper', path: '/services/biosleeper', title: 'Лікування сну BioSleeper', price: '', tile: TILE.consult, roles: [] },
    { key: 'kosmetologiya', path: '/kosmetologiya', title: 'Косметологія', price: '', tile: TILE.consult, roles: ['косметолог'] },
    { key: 'medical-tourism', path: '/medical-tourism', title: 'Медичний туризм', price: '', tile: TILE.implant, roles: [] },
  ] },
];

export const ALL_SERVICES = CATS.flatMap((c) => c.services.map((s) => ({ ...s, cat: c })));
export const byKey = Object.fromEntries(ALL_SERVICES.map((s) => [s.key, s]));

// services offered in the booking select
export const BOOK_OPTIONS = ['Повна цифрова діагностика', 'Імплантація', 'All-on-4 / All-on-6', 'Брекети / елайнери', 'Лікування зубів', 'Лікування ясен', 'Видалення зубів', 'Професійна гігієна', 'Вініри / коронки', 'Відбілювання', 'Онлайн-консультація', 'Лікування для іноземних пацієнтів'];

// sections duplicated from global templates on the original site that do not belong to the page topic
export const SKIP_SECTIONS = {
  'services__dental-crowns': ['Коли звертатись до гігієніста?'],
  'services__dentistry-teeth': ['Коли звертатись до гігієніста?'],
  'services__tooth-extraction': ['Коли звертатись до гігієніста?'],
  'services__teeth-whitening': ['Коли звертатись до гігієніста?'],
};

export const ABOUT_NAV = [
  { title: 'Про центр Symmetrica', path: '/about' },
  { title: 'Відгуки пацієнтів', path: '/testimonials' },
  { title: 'Медичний туризм', path: '/medical-tourism' },
  { title: 'Блог', path: '/blog' },
  { title: 'Навчання (Symmetrica Education)', path: '/education' },
  { title: 'Партнерство', path: '/partneram' },
  { title: 'Вакансії', path: '/positions' },
];
