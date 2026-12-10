// =============================================================================
// Реляционная модель данных «Предприниматели и компании» ТДК Удмуртии (M:N + CMS)
// - По умолчанию содержит 1 демонстрационную карточку-образец со всеми блоками,
//   чтобы сразу увидеть визуал каталога и индивидуального профиля,
//   и легко начать заполнять реальных участников с нуля через CMS.
// - Один предприниматель может представлять несколько компаний (companyIds[])
// - Одна компания может иметь нескольких представителей
// - Все 19 блоков профиля опциональны: если данных нет — блок НЕ отображается
// =============================================================================

import { CLUB_LINKS, VK_PHOTOS } from './content.js';

export const ENTREPRENEURS_KEY = 'tatklyb18_cms_entrepreneurs_v3';
export const COMPANIES_KEY = 'tatklyb18_cms_companies_v3';
export const DRAFT_PREVIEW_KEY = 'tatklyb18_entrepreneur_preview_draft';

export const INDUSTRY_OPTIONS = [
  { id: 'auto', label: 'Авто и промышленность', tt: 'Авто һәм сәнәгать' },
  { id: 'furniture', label: 'Мебель и производство', tt: 'Җиһаз һәм җитештерү' },
  { id: 'agro', label: 'Фермерство и сельхозпродукция', tt: 'Фермерлык һәм авыл хуҗалыгы' },
  { id: 'services', label: 'Кооперация и деловые услуги', tt: 'Хезмәттәшлек һәм хезмәтләр' },
  { id: 'public', label: 'Управление, культура и спорт', tt: 'Идарә, мәдәният һәм спорт' },
];

export const DEFAULT_BLOCK_ORDER = [
  'intro',
  'companies',
  'offerings',
  'storyTimeline',
  'philosophy',
  'gallery',
  'videoCard',
  'projects',
  'awards',
  'geography',
  'b2bCooperation',
  'b2cOffers',
  'clubBenefits',
  'clubParticipation',
  'charity',
  'linkedEvents',
  'customBlocks',
  'contacts',
  'relatedEntrepreneurs',
];

export const BLOCK_LABELS = {
  intro: 'Знакомство с предпринимателем',
  companies: 'О компании',
  offerings: 'Товары и услуги',
  storyTimeline: 'Предпринимательский путь',
  philosophy: 'Философия бизнеса',
  gallery: 'Фотогалерея',
  videoCard: 'Видеовизитка',
  projects: 'Реализованные проекты',
  awards: 'Достижения и награды',
  geography: 'География деятельности',
  b2bCooperation: 'Деловое сотрудничество (B2B)',
  b2cOffers: 'Предложения для покупателей (B2C)',
  clubBenefits: 'Условия для участников клуба',
  clubParticipation: 'Участие в жизни клуба',
  charity: 'Благотворительность и общество',
  linkedEvents: 'Связанные события клуба',
  customBlocks: 'Дополнительные блоки',
  contacts: 'Контакты и каналы связи',
  relatedEntrepreneurs: 'Смежные отрасли и участники',
};

// =============================================================================
// ДЕМОНСТРАЦИОННАЯ КОМПАНИЯ-ОБРАЗЕЦ (удаляется / заменяется в CMS за 1 клик)
// =============================================================================
export const DEFAULT_COMPANIES = [
  {
    id: 'comp-sample-tdk',
    name: 'Название компании участника (образец)',
    industryId: 'furniture',
    industryLabel: 'Мебель и производство',
    city: 'Ижевск',
    logo: 'assets/logo.png',
    description: 'Здесь размещается краткий рассказ о компании: с какого года работает, основная специализация, собственное производство или сервис, ключевые преимущества для клиентов и партнёров.',
    website: '',
    vkUrl: CLUB_LINKS.vk,
  },
];

// =============================================================================
// ОДНА ДЕМОНСТРАЦИОННАЯ КАРТОЧКА-ОБРАЗЕЦ ПРОФИЛЯ
// Показывает все возможности каталога и индивидуальной страницы предпринимателя.
// Участники смогут удалить образец и заполнить свои профили с нуля через CMS.
// =============================================================================
export const DEFAULT_ENTREPRENEUR_PROFILES = [
  {
    id: 'sample-entrepreneur',
    slug: 'primer-profilya',
    isTemplate: true,
    status: 'published',
    name: 'Имя Фамилия (образец профиля)',
    companyIds: ['comp-sample-tdk'],
    companyFallback: 'Название компании участника',
    clubRole: 'Участник клуба · Пример оформления',
    city: 'Ижевск',
    industryId: 'furniture',
    industryLabel: 'Мебель и производство',
    photo: VK_PHOTOS.forum2026,
    short: 'Краткое описание деятельности компании в 1–2 предложения: чем предприниматель занимается и чем может быть полезен клиентам и партнёрам.',
    intro: 'Здесь располагается тёплое знакомство с предпринимателем: его опыт, подход к качеству и команде. Все разделы ниже опциональны — если участник оставит какие-то поля пустыми в CMS, эти блоки автоматически скроются.',
    philosophy: 'Здесь можно разместить главный принцип работы или личную цитату предпринимателя — например, о качестве, доверии и силе сообщества.',
    offerings: [
      { title: 'Основной товар или услуга для клиентов', audience: 'B2C', desc: 'Короткое понятное описание предложения для частных покупателей.' },
      { title: 'Корпоративные поставки / подряд', audience: 'B2B', desc: 'Описание направления для деловых партнёров и компаний клуба.' },
      { title: 'Индивидуальные проекты под ключ', audience: 'B2B/B2C', desc: 'Решения под конкретную задачу заказчика в Удмуртии.' },
    ],
    timeline: [
      { year: '2019', title: 'Запуск собственного дела', text: 'Краткое описание старта компании, первого цеха, офиса или первых клиентов.' },
      { year: '2023', title: 'Вступление в Татарский деловой клуб', text: 'Участие во встречах «Бизнес-танышу», обмен опытом и первые совместные проекты.' },
      { year: '2026', title: 'Расширение и новые направления', text: 'Текущий этап развития компании, ключевые результаты и планы.' },
    ],
    gallery: [
      { ...VK_PHOTOS.votkinskVisit, caption: 'Фотография производства / площадки (пример)' },
      { ...VK_PHOTOS.shundyPark, caption: 'Команда и участие в проектах города (пример)' },
      { ...VK_PHOTOS.iftar2026, caption: 'Встречи и события клуба (пример)' },
    ],
    videoUrl: '',
    projects: [
      { title: 'Пример реализованного проекта №1', desc: 'Короткий рассказ о задаче, решении и результате для клиента или города.' },
      { title: 'Пример реализованного проекта №2', desc: 'Совместная работа с партнёрами или крупный кейс компании.' },
    ],
    awards: [
      { title: 'Пример награды, премии или сертификата', desc: 'Опциональный блок — отображается только если заполнено в CMS.' },
    ],
    geography: 'Ижевск, города и районы Удмуртской Республики (настраивается индивидуально).',
    b2bCooperation: 'Здесь предприниматель указывает, каких поставщиков, подрядчиков или партнёров ищет и чем может быть полезен другим участникам клуба.',
    b2cOffers: 'Здесь можно описать, как частным покупателям удобно ознакомиться с продукцией, задать вопрос или оформить заказ напрямую.',
    clubBenefits: 'Опциональный блок: специальные условия или формат сопровождения для участников клуба (если предусмотрены).',
    clubParticipation: 'Участие во встречах «Бизнес-танышу», форумах и деловых инициативах сообщества.',
    charity: 'Участие в благотворительных и общественных проектах клуба (отображается при заполнении).',
    eventIds: ['ev-forum-2026', 'ev-iftar-2026'],
    contacts: {
      vk: CLUB_LINKS.vk,
      phone: '',
      address: 'г. Ижевск (указывается по желанию)',
      website: '',
      telegram: '',
    },
    customBlocks: [
      { type: 'metric', items: [{ val: '7+ лет', lbl: 'Пример факта / опыта' }, { val: 'Удмуртия', lbl: 'География работы' }] },
    ],
    blockOrder: [...DEFAULT_BLOCK_ORDER],
    tt: {
      name: 'Исем Фамилия (профиль үрнәге)',
      clubRole: 'Клуб катнашучысы · Үрнәк',
      short: 'Компания эшчәнлеге турында 1–2 җөмләдә кыскача мәгълүмат: эшкуар нәрсә белән шөгыльләнә һәм ничек файдалы була ала.',
      philosophy: 'Биредә эшкуарның төп эш принцибы яки цитатасы урнаштырыла.',
    },
  },
];

// =============================================================================
// УТИЛИТЫ, ГИДРАЦИЯ, SLUG, STORAGE
// =============================================================================
const CYR_MAP = {
  а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',
  н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',
  ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ә:'a',ө:'o',ү:'u',җ:'zh',ң:'n',һ:'h',
};

export function slugifyText(input = '') {
  const mapped = String(input)
    .toLowerCase()
    .split('')
    .map((ch) => (CYR_MAP[ch] !== undefined ? CYR_MAP[ch] : ch))
    .join('');
  return mapped.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `member-${Date.now()}`;
}

let uidCounter = 0;
function nextUid(prefix) {
  uidCounter += 1;
  return `${prefix}-${Date.now()}-${uidCounter}`;
}

export function hydrateCompany(raw = {}) {
  return {
    id: raw.id || nextUid('comp'),
    name: String(raw.name || '').trim(),
    industryId: raw.industryId || 'services',
    industryLabel:
      raw.industryLabel ||
      INDUSTRY_OPTIONS.find((x) => x.id === raw.industryId)?.label ||
      'Деловые услуги',
    city: String(raw.city || '').trim(),
    logo: raw.logo || '',
    description: String(raw.description || '').trim(),
    website: String(raw.website || '').trim(),
    vkUrl: String(raw.vkUrl || '').trim(),
  };
}

export function hydrateEntrepreneur(raw = {}) {
  const offerings = Array.isArray(raw.offerings)
    ? raw.offerings
        .map((o) =>
          typeof o === 'string'
            ? { title: o.trim(), audience: 'B2B', desc: '' }
            : {
                title: String(o?.title || '').trim(),
                audience: o?.audience === 'B2C' || o?.audience === 'B2B/B2C' ? o.audience : 'B2B',
                desc: String(o?.desc || '').trim(),
              }
        )
        .filter((o) => o.title)
    : Array.isArray(raw.services)
    ? raw.services.map((s) => ({ title: String(s).trim(), audience: 'B2B', desc: '' })).filter((o) => o.title)
    : [];

  const order =
    Array.isArray(raw.blockOrder) && raw.blockOrder.length
      ? Array.from(new Set([...raw.blockOrder, ...DEFAULT_BLOCK_ORDER]))
      : [...DEFAULT_BLOCK_ORDER];

  const id = raw.id || nextUid('biz');
  const slug = raw.slug || slugifyText(raw.name || id);

  return {
    id,
    slug,
    isTemplate: Boolean(raw.isTemplate),
    status: raw.status === 'draft' || raw.status === 'hidden' ? raw.status : 'published',
    name: String(raw.name || '').trim(),
    companyIds: Array.isArray(raw.companyIds) ? raw.companyIds.filter(Boolean) : [],
    companyFallback: String(raw.companyFallback || raw.company || '').trim(),
    clubRole: String(raw.clubRole || raw.role || '').trim(),
    city: String(raw.city || '').trim(),
    industryId: raw.industryId || raw.category || 'services',
    industryLabel:
      raw.industryLabel ||
      raw.categoryLabel ||
      INDUSTRY_OPTIONS.find((x) => x.id === (raw.industryId || raw.category))?.label ||
      'Бизнес и кооперация',
    photo: raw.photo?.src
      ? raw.photo
      : { src: 'assets/logo.png', full: 'assets/logo.png', fallback: 'assets/logo.png' },
    short: String(raw.short || '').trim(),
    intro: String(raw.intro || raw.story || '').trim(),
    philosophy: String(raw.philosophy || '').trim(),
    offerings,
    timeline: Array.isArray(raw.timeline)
      ? raw.timeline.filter((t) => t && (t.year || t.title || t.text))
      : [],
    gallery: Array.isArray(raw.gallery) ? raw.gallery.filter((g) => g && g.src) : [],
    videoUrl: String(raw.videoUrl || '').trim(),
    projects: Array.isArray(raw.projects) ? raw.projects.filter((p) => p && (p.title || p.desc)) : [],
    awards: Array.isArray(raw.awards) ? raw.awards.filter((a) => a && a.title) : [],
    geography: String(raw.geography || '').trim(),
    b2bCooperation: String(raw.b2bCooperation || '').trim(),
    b2cOffers: String(raw.b2cOffers || '').trim(),
    clubBenefits: String(raw.clubBenefits || '').trim(),
    clubParticipation: String(raw.clubParticipation || '').trim(),
    charity: String(raw.charity || '').trim(),
    eventIds: Array.isArray(raw.eventIds) ? raw.eventIds.filter(Boolean) : [],
    contacts: {
      vk: String(raw.contacts?.vk || raw.vkUrl || CLUB_LINKS.vk).trim(),
      website: String(raw.contacts?.website || '').trim(),
      telegram: String(raw.contacts?.telegram || '').trim(),
      phone: String(raw.contacts?.phone || '').trim(),
      email: String(raw.contacts?.email || '').trim(),
      address: String(raw.contacts?.address || '').trim(),
    },
    customBlocks: Array.isArray(raw.customBlocks || raw.blocks)
      ? (raw.customBlocks || raw.blocks).filter(Boolean)
      : [],
    blockOrder: order,
    tt: raw.tt && typeof raw.tt === 'object' ? { ...raw.tt } : {},
  };
}

export function loadCompanies() {
  if (typeof localStorage === 'undefined') return DEFAULT_COMPANIES.map(hydrateCompany);
  try {
    const raw = localStorage.getItem(COMPANIES_KEY);
    if (raw === null) return DEFAULT_COMPANIES.map(hydrateCompany);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_COMPANIES.map(hydrateCompany);
    return parsed.map(hydrateCompany);
  } catch {
    return DEFAULT_COMPANIES.map(hydrateCompany);
  }
}

export function saveCompanies(list) {
  const clean = list.map(hydrateCompany);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(clean));
    } catch (err) {
      console.error('CMS saveCompanies failed:', err);
      if (typeof alert === 'function') {
        alert('Не удалось сохранить компании: переполнена память браузера. Уменьшите размер фото или очистите лишние записи.');
      }
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tdk:entrepreneurs-updated'));
  }
  return clean;
}

export function loadEntrepreneurs({ includeAllStatuses = false } = {}) {
  let list = DEFAULT_ENTREPRENEUR_PROFILES.map(hydrateEntrepreneur);
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(ENTREPRENEURS_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          list = parsed.map(hydrateEntrepreneur);
        }
      }
    } catch {
      /* fallback */
    }
  }
  return includeAllStatuses ? list : list.filter((p) => p.status === 'published');
}

export function saveEntrepreneurs(list) {
  const clean = list.map(hydrateEntrepreneur);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(ENTREPRENEURS_KEY, JSON.stringify(clean));
    } catch (err) {
      console.error('CMS saveEntrepreneurs failed:', err);
      if (typeof alert === 'function') {
        alert('Не удалось сохранить профили: переполнена память браузера. Уменьшите размер фото или сделайте резервную копию.');
      }
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tdk:entrepreneurs-updated'));
  }
  return clean;
}

export function resetEntrepreneursAndCompanies() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(ENTREPRENEURS_KEY);
    localStorage.removeItem(COMPANIES_KEY);
  }
  return {
    entrepreneurs: DEFAULT_ENTREPRENEUR_PROFILES.map(hydrateEntrepreneur),
    companies: DEFAULT_COMPANIES.map(hydrateCompany),
  };
}

export function clearEntrepreneursAndCompanies() {
  return {
    entrepreneurs: saveEntrepreneurs([]),
    companies: saveCompanies([]),
  };
}

export function savePreviewDraft(profile) {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.setItem(DRAFT_PREVIEW_KEY, JSON.stringify(hydrateEntrepreneur(profile)));
}

export function loadPreviewDraft() {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(DRAFT_PREVIEW_KEY);
    return raw ? hydrateEntrepreneur(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function pickLoc(profile, field, lang = 'ru') {
  if (lang === 'tt' && profile?.tt && profile.tt[field]) {
    return profile.tt[field];
  }
  return profile?.[field] || '';
}

export function getEntrepreneurCompanies(profile, companies = []) {
  return (profile.companyIds || [])
    .map((cid) => companies.find((c) => c.id === cid))
    .filter(Boolean);
}

export function getCompanyRepresentatives(companyId, allProfiles = []) {
  return allProfiles.filter(
    (p) => p.status === 'published' && (p.companyIds || []).includes(companyId)
  );
}

export function getCardSummary(profile, companies = [], lang = 'ru') {
  const linkedCompanies = getEntrepreneurCompanies(profile, companies);
  const primaryCompany = linkedCompanies[0] || null;
  const companyLabel = linkedCompanies.length
    ? linkedCompanies.map((c) => c.name).join(' · ')
    : profile.companyFallback;
  const hasB2C =
    Boolean(profile.b2cOffers) ||
    profile.offerings.some((o) => o.audience === 'B2C' || o.audience === 'B2B/B2C');
  const hasB2B =
    Boolean(profile.b2bCooperation) ||
    profile.offerings.some((o) => o.audience === 'B2B' || o.audience === 'B2B/B2C');

  return {
    id: profile.id,
    slug: profile.slug,
    isTemplate: Boolean(profile.isTemplate),
    url: `entrepreneur.html?slug=${encodeURIComponent(profile.slug)}`,
    status: profile.status,
    name: pickLoc(profile, 'name', lang) || profile.name,
    companyName: companyLabel,
    companyLogo: primaryCompany?.logo || '',
    companies: linkedCompanies,
    city: profile.city,
    industryId: profile.industryId,
    industryLabel:
      lang === 'tt'
        ? INDUSTRY_OPTIONS.find((x) => x.id === profile.industryId)?.tt || profile.industryLabel
        : profile.industryLabel,
    clubRole: pickLoc(profile, 'clubRole', lang),
    short: pickLoc(profile, 'short', lang),
    offerings: profile.offerings,
    photo: profile.photo,
    vkUrl: profile.contacts?.vk || CLUB_LINKS.vk,
    hasB2C,
    hasB2B,
  };
}

export function findRelatedEntrepreneurs(target, allProfiles = [], limit = 3) {
  const pool = allProfiles.filter((p) => p.status === 'published' && p.id !== target.id);
  const scored = pool.map((p) => {
    let score = 0;
    if (p.industryId === target.industryId) score += 5;
    if (p.city && target.city && p.city.toLowerCase() === target.city.toLowerCase()) score += 2;
    const sharedEvent = (p.eventIds || []).some((eid) => (target.eventIds || []).includes(eid));
    if (sharedEvent) score += 2;
    return { p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.p);
}
