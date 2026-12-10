// =============================================================================
// Татарский деловой клуб Удмуртии — Главный оркестратор главной страницы (v3)
// =============================================================================

import { CLUB_LINKS, DEFAULT_EVENTS, I18N, VK_PHOTOS } from '../data/content.js';
import { DEFAULT_MERCH, hydrateProduct } from '../data/merchData.js';
import { loadCmsItems } from './cmsStore.js';
import { initTreeCinema } from './treeCinema.js';
import { showCartToast, syncAllCartBadges } from './cart.js';
import { VK_COMMUNITY_CHAT_URL } from './cartStore.js';
import { initUnityGraph, playTatarChime, speakTatarWord } from './unityGraph.js';
import { initOrnamentScene } from './ornamentScene.js';
import { initLiquidStage } from './liquidStage.js';
import { openLightbox } from './lightbox.js';
import { initFeatherHoverFX, spawnFeatherBurst } from './featherFx.js';
import { initAmbientBirds } from './ambientBirds.js';
import { initPageTransitions, navigateWithSharedPortrait } from './pageTransition.js';
import {
  pickPriorityHomeCountdown,
  renderCountdownBannerHtml,
  startCountdownTicker,
} from './eventCountdown.js';
import { mountAdminFloatingRibbon } from './adminAuth.js';
import { initMobileNavigation } from './mobileNavigation.js';

const state = {
  lang: localStorage.getItem('tatklyb18_lang') || 'ru',
  unityMode: 'club',
  activeValueIdx: 0,
  speakingValueIdx: -1,
  activeCityId: 'kazan',
  mapFocused: false,
  activeFilter: 'all',
  activePillarIdx: 0,
  activePerkIdx: 0,
  openFaqIdx: 0,
  navGoalIdx: 0,
  navCityIdx: 0,
  drawerPersonId: null,
};

const phoneLayout = matchMedia('(max-width: 960px)');

let treeCinema = null;
let unityGraph = null;
let map3D = null;
let ornamentScene = null;
let liquidStage = null;

function escAttr(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// Automatically converts any URL (vk.com/..., https://...) and club phone into clickable <a> links!
function linkifyText(str = '') {
  let out = String(str);
  out = out.replace(
    /(https?:\/\/[^\s<)]+|(?:^|[\s(])((?:vk\.com|tatklyb18\.orgs\.biz)\/[^\s<),.;]*))/g,
    (match, full, bare) => {
      if (bare) {
        const prefix = match.slice(0, match.indexOf(bare));
        return `${prefix}<a href="https://${bare}" target="_blank" rel="noopener" class="inline-link">${bare} ↗</a>`;
      }
      return `<a href="${full}" target="_blank" rel="noopener" class="inline-link">${full.replace(/^https?:\/\//, '')} ↗</a>`;
    }
  );
  out = out.replace(
    /(\+7\s*\(\d{3}\)\s*\d{3}-\d{2}-\d{2})/g,
    (phone) => `<a href="tel:${phone.replace(/[^\d+]/g, '')}" class="inline-link">${phone}</a>`
  );
  return out;
}

function imgMarkup(photo, alt = '', cls = '') {
  const src = photo?.src || 'assets/logo.png';
  const fallback = photo?.fallback || src;
  return `<img src="${src}" data-fallback="${fallback}" alt="${escAttr(alt)}" class="${cls}" loading="lazy" decoding="async" onerror="if(this.dataset.fallback && this.src !== this.dataset.fallback){this.src=this.dataset.fallback;}else{this.style.opacity='0';}" />`;
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}

// =============================================================================
// 1. РЕНДЕР ВСЕГО ДВУЯЗЫЧНОГО КОНТЕНТА (RU / TAT)
// =============================================================================
function renderAll() {
  const t = I18N[state.lang] || I18N.ru;
  document.documentElement.lang = state.lang === 'tt' ? 'tt' : 'ru';
  localStorage.setItem('tatklyb18_lang', state.lang);

  // Header & Nav
  setText('[data-i18n="brandShort"]', t.brandShort);
  setText('[data-i18n="brandSub"]', t.brandSub);
  setText('[data-i18n="nav.home"]', t.nav.home);
  setText('[data-i18n="nav.philosophy"]', t.nav.philosophy);
  setText('[data-i18n="nav.map"]', t.nav.map);
  setText('[data-i18n="nav.entrepreneurs"]', t.nav.entrepreneurs);
  setText('[data-i18n="nav.opportunities"]', t.nav.opportunities || 'Возможности');
  setText('[data-i18n="nav.events"]', t.nav.events);
  setText('[data-i18n="nav.merch"]', t.nav.merch || 'Мерч');
  setText('[data-i18n="nav.faq"]', t.nav.faq);
  setText('[data-i18n="nav.join"]', t.nav.join);

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const isAct = btn.dataset.langBtn === state.lang;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });

  // Feather-Spine Rail labels
  document.querySelectorAll('[data-rail-label]').forEach((el, idx) => {
    if (t.rail[idx]) el.textContent = t.rail[idx];
  });

  // ACT 0: Hero
  setText('[data-i18n="hero.eyebrow"]', t.hero.eyebrow);
  setText('[data-i18n="hero.titleLine1"]', t.hero.titleLine1);
  setText('[data-i18n="hero.titleItalic"]', t.hero.titleItalic);
  setText('[data-i18n="hero.titleLine2"]', t.hero.titleLine2);
  setText('[data-i18n="hero.lead"]', t.hero.lead);
  setText('[data-i18n="hero.ctaPrimary"]', t.hero.ctaPrimary);
  setText('[data-i18n="hero.ctaSecondary"]', t.hero.ctaSecondary);
  setText('[data-i18n="hero.wingBtn"]', t.hero.wingBtn);

  const heroFactsEl = document.getElementById('heroFacts');
  if (heroFactsEl) {
    heroFactsEl.innerHTML = t.hero.facts
      .map(
        (f) => `
        <div class="hero-fact" data-perch>
          <span class="hero-fact__label">${f.label}</span>
          <strong class="hero-fact__value">${f.value}</strong>
        </div>`
      )
      .join('');
  }

  // Tree chapter translations
  setText('[data-i18n="genesis.title"]', t.genesis.title);
  setText('[data-i18n="genesis.cue"]', t.genesis.cue);
  renderGenesisStages();

  // ACT 1: Unity & Values
  setText('[data-i18n="unity.index"]', t.unity.index);
  setText('[data-i18n="unity.title"]', t.unity.title);
  setText('[data-i18n="unity.lead"]', t.unity.lead);
  setText('[data-i18n="unity.modeSolo"]', t.unity.modeSolo);
  setText('[data-i18n="unity.modeClub"]', t.unity.modeClub);
  setText('[data-i18n="unity.graphBadge"]', t.unity.graphBadge);
  setText('[data-i18n="unity.opennessTitle"]', t.unity.opennessTitle);
  setText('[data-i18n="unity.opennessText"]', t.unity.opennessText);
  setText('[data-i18n="unity.valuesHint"]', t.unity.valuesHint);
  renderUnityCaption();
  renderValues();
  if (unityGraph) unityGraph.setLang(state.lang);

  // ACT 2: Map
  setText('[data-i18n="map.index"]', t.map.index);
  setText('[data-i18n="map.title"]', t.map.title);
  setText('[data-i18n="map.lead"]', t.map.lead);
  setText('[data-i18n="map.mobileLead"]', t.map.mobileLead);
  setText('[data-i18n="map.hint"]', t.map.hint);
  setText('[data-i18n="map.resetCam"]', t.map.resetCam || '← Обзор всей карты');
  renderMapCities();

  // ACT 3: Business Ecosystem Showcase (no individual cards on Home -> visitors explore full directory)
  setText('[data-i18n="people.index"]', t.people.index);
  setText('[data-i18n="people.title"]', t.people.title);
  setText('[data-i18n="people.lead"]', t.people.lead);
  setText('[data-i18n="people.allBizBtn"]', t.people.allBizBtn);
  renderBizPortalShowcase();

  // ACT 4: Pillars (WebGL Liquid Distortion Stage + Kinetic Typography)
  setText('[data-i18n="pillars.index"]', t.pillars.index);
  setText('[data-i18n="pillars.title"]', t.pillars.title);
  setText('[data-i18n="pillars.lead"]', t.pillars.lead);
  setText('[data-i18n="pillars.deckNext"]', t.pillars.deckNext);
  renderPillars();

  // ACT 5: VK Agitation Portal + Merch Teaser
  setText('[data-i18n="vkPortal.index"]', t.vkPortal.index);
  setText('[data-i18n="vkPortal.badge"]', t.vkPortal.badge);
  setText('[data-i18n="vkPortal.title"]', t.vkPortal.title);
  setText('[data-i18n="vkPortal.lead"]', t.vkPortal.lead);
  setText('[data-i18n="vkPortal.ctaPrimary"]', t.vkPortal.ctaPrimary);
  setText('[data-i18n="vkPortal.futureNote"]', t.vkPortal.futureNote);
  renderVkPortal();
  renderMerchTeaser();
  renderHomeCountdown();
  window.addEventListener('pageshow', renderHomeCountdown);
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === 'tatklyb18_cms_events_v1') renderHomeCountdown();
  });

  // ACT 6: FAQ ("Спроси у своих")
  setText('[data-i18n="faq.index"]', t.faq.index);
  setText('[data-i18n="faq.title"]', t.faq.title);
  setText('[data-i18n="faq.lead"]', t.faq.lead);
  renderFaq();

  // ACT 7: Useful First-Step Navigator + Live Pulse (Synced with CMS Events!)
  setText('[data-i18n="navigator.index"]', t.navigator.index);
  setText('[data-i18n="navigator.title"]', t.navigator.title);
  setText('[data-i18n="navigator.lead"]', t.navigator.lead);
  setText('[data-i18n="navigator.step1"]', t.navigator.step1);
  setText('[data-i18n="navigator.step2"]', t.navigator.step2);
  setText('[data-i18n="navigator.previewLabel"]', t.navigator.previewLabel);
  setText('[data-i18n="navigator.openVkBtn"]', t.navigator.openVkBtn);
  setText('[data-i18n="navigator.exploreBizBtn"]', t.navigator.exploreBizBtn);
  setText('[data-i18n="navigator.exploreEvBtn"]', t.navigator.exploreEvBtn);
  setText('[data-i18n="navigator.pulseTitle"]', t.navigator.pulseTitle);
  setText('[data-i18n="navigator.pulseAll"]', t.navigator.pulseAll);
  renderNavigator();
  renderPulseFeed();

  // Footer
  setText('[data-i18n="footer.motto"]', t.footer.motto);
  setText('[data-i18n="footer.official"]', t.footer.official);
  setText('[data-i18n="footer.contactsTitle"]', t.footer.contactsTitle);
  setText('[data-i18n="footer.navTitle"]', t.footer.navTitle);
  setText('[data-i18n="footer.address"]', state.lang === 'tt' ? CLUB_LINKS.addressTt : CLUB_LINKS.addressRu);
  setText('[data-i18n="footer.founded"]', state.lang === 'tt' ? CLUB_LINKS.foundedTt : CLUB_LINKS.foundedRu);
}

// =============================================================================
// GENESIS CINEMA STAGES
// =============================================================================
function renderGenesisStages() {
  const stages = I18N[state.lang].genesis.stages;
  const host = document.getElementById('genesisStages');
  if (!host) return;
  const active = Number(host.closest('section').dataset.treeStage || 0);
  host.innerHTML = stages.map((stage, index) => `
    <div class="tree-story__chapter ${index === active ? 'is-visible' : ''}"
         data-genesis-stage="${index}" aria-hidden="${index !== active}">
      <span class="tree-story__step" aria-hidden="true">${stage.step}</span>
      <h3 class="tree-story__title">${stage.title}</h3>
      <p class="tree-story__text">${stage.text}</p>
    </div>`).join('');
}

// =============================================================================
// ACT 1: UNITY + VALUES SPOTLIGHT
// =============================================================================
function renderUnityCaption() {
  const t = I18N[state.lang].unity;
  const el = document.getElementById('unityCaption');
  if (el) el.textContent = state.unityMode === 'club' ? t.clubCaption : t.soloCaption;

  document.querySelectorAll('[data-unity-mode]').forEach((btn) => {
    const isAct = btn.dataset.unityMode === state.unityMode;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });
}

function renderValues() {
  const t = I18N[state.lang].unity;
  const values = t.values;
  const grid = document.getElementById('valuesGrid');
  const spotlight = document.getElementById('valueSpotlight');
  if (!grid || !spotlight) return;

  grid.innerHTML = values
    .map(
      (v, idx) => `
      <button type="button" class="value-card ${idx === state.activeValueIdx ? 'is-active' : ''} ${idx === state.speakingValueIdx ? 'is-speaking' : ''}" data-value-idx="${idx}">
        <div class="value-card__top">
          <div>
            <div class="value-card__tt">${v.tt}</div>
            <div class="value-card__ru">${v.ru}</div>
          </div>
          <span class="value-card__sound" aria-hidden="true">
            <span class="eq-bars"><i></i><i></i><i></i></span>
          </span>
        </div>
        <div class="value-card__phonetic">${v.syllables}</div>
      </button>`
    )
    .join('');

  grid.querySelectorAll('[data-value-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.valueIdx);
      state.activeValueIdx = idx;
      const val = values[idx];
      if (unityGraph && val.highlightIndices) unityGraph.setHighlightCluster(val.highlightIndices);
      speakTatarWord(
        val.id,
        () => { state.speakingValueIdx = idx; renderValues(); },
        () => { state.speakingValueIdx = -1; renderValues(); }
      );
      renderValues();
    });
  });

  const active = values[state.activeValueIdx] || values[0];
  spotlight.innerHTML = `
    <div class="val-spot__inner">
      <div class="val-spot__head">
        <div>
          <span class="val-spot__syllables">${active.syllables} · ${active.phonetic}</span>
          <h4 class="val-spot__title">${active.tt} <span>— ${active.ru}</span></h4>
        </div>
        <button type="button" class="val-spot__speak ${state.speakingValueIdx === state.activeValueIdx ? 'is-speaking' : ''}" id="spotSpeakBtn">
          <span class="eq-bars"><i></i><i></i><i></i></span>
          <span>${t.speakBtn}</span>
        </button>
      </div>
      <p class="val-spot__etymology">${active.etymology}</p>
      <p class="val-spot__desc">${active.desc}</p>
      <div class="val-spot__proof" id="spotProofBtn" role="button" tabindex="0" title="${escAttr(t.photoZoomHint)}">
        ${imgMarkup(active.photo, active.photoCaption)}
        <div class="val-spot__proof-cap">
          <span>${active.photoCaption}</span>
          <span class="zoom-badge" aria-hidden="true">⤢</span>
        </div>
      </div>
    </div>
  `;

  document.getElementById('spotSpeakBtn')?.addEventListener('click', () => {
    speakTatarWord(
      active.id,
      () => { state.speakingValueIdx = state.activeValueIdx; renderValues(); },
      () => { state.speakingValueIdx = -1; renderValues(); }
    );
  });
  document.getElementById('spotProofBtn')?.addEventListener('click', () => {
    openLightbox([{ ...active.photo, caption: active.photoCaption }], 0);
  });
}

// =============================================================================
// ACT 2: 3D UDMURTIA MAP CITIES & DOSSIER
// =============================================================================
function renderMapCities(restoreFocus = false) {
  const t = I18N[state.lang].map;
  const pillsEl = document.getElementById('cityPills');
  const dossierEl = document.getElementById('cityDossier');
  if (!pillsEl || !dossierEl) return;

  pillsEl.innerHTML = t.cities
    .map(
      (c) => `
      <button type="button" class="city-pill ${c.id === state.activeCityId ? 'is-active' : ''} ${c.isBridge ? 'is-bridge' : ''}" data-city-id="${c.id}" aria-pressed="${c.id === state.activeCityId}">
        <span class="city-pill__dot"></span>
        <span>${c.name}</span>
      </button>`
    )
    .join('');

  pillsEl.querySelectorAll('[data-city-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCityId = btn.dataset.cityId;
      state.mapFocused = true;
      document.getElementById('mapResetCamBtn')?.classList.add('is-visible');
      if (map3D) map3D.focusCity(state.activeCityId);
      renderMapCities(document.activeElement === btn);
    });
  });

  if (restoreFocus) pillsEl.querySelector('.city-pill.is-active')?.focus({ preventScroll: true });

  const active = t.cities.find((c) => c.id === state.activeCityId) || t.cities[0];
  dossierEl.innerHTML = `
    <div class="city-dossier__media photo-zoomable" id="cityPhotoZoom" role="button" tabindex="0">
      ${imgMarkup(active.photo, active.name)}
      <div class="city-dossier__coords">${active.coords}</div>
      <div class="city-dossier__badge">${t.verifiedTag}</div>
      <span class="photo-zoom-pill" aria-hidden="true">⤢</span>
    </div>
    <div class="city-dossier__body">
      <div class="city-dossier__sub">${active.subtitle}</div>
      <h3 class="city-dossier__title">${active.name}</h3>
      <div class="city-dossier__landmark">
        <span class="city-dossier__lm-lbl map-desktop-copy">${t.landmarkLabel}</span>
        <span class="city-dossier__lm-lbl map-mobile-copy">${t.mobileLandmark}</span>
        <strong>${active.landmark}</strong>
      </div>
      <ul class="city-dossier__list">
        ${active.highlights.map((h) => `<li>${h}</li>`).join('')}
      </ul>
      <a href="${CLUB_LINKS.vk}" target="_blank" rel="noopener" class="text-link">
        ${t.vkLink} <span>↗</span>
      </a>
    </div>
  `;

  document.getElementById('cityPhotoZoom')?.addEventListener('click', () => {
    const gallery = t.cities.map((c) => ({ ...c.photo, caption: `${c.name} — ${c.landmark}` }));
    const idx = t.cities.findIndex((c) => c.id === active.id);
    openLightbox(gallery, Math.max(0, idx));
  });
}

// =============================================================================
// ACT 3: SIMPLE CLEAN BUSINESS CATALOG INTRO (NO PERSONAL CARDS ON HOME)
// =============================================================================
function renderBizPortalShowcase() {
  const host = document.getElementById('bizPortalShowcase');
  if (!host) return;
  const isTt = state.lang === 'tt';

  host.innerHTML = `
    <article class="biz-simple-card" data-perch>
      <img src="assets/ornaments/floral-medallion.svg" alt="" class="biz-simple-card__orn" aria-hidden="true" />
      <div class="biz-simple-card__media">
        ${imgMarkup(VK_PHOTOS.forum2026, isTt ? 'Татар эшлекле клубы форумы' : 'Деловые встречи «Бизнес-танышу»')}
        <span class="biz-simple-card__tag">${isTt ? 'БИЗНЕС-ТАНЫШУ' : 'БИЗНЕС-ТАНЫШУ'}</span>
      </div>
      <div class="biz-simple-card__body">
        <h3>${isTt ? 'Эшкуарлар һәм компанияләр каталогы' : 'Знакомство с предпринимателями — внутри каталога'}</h3>
        <p>${
          isTt
            ? 'Удмуртия эшкуарларының компанияләре, товарлары, хезмәтләре һәм эшлекле тәкъдимнәре аерым бүлектә тупланган. Катнашучылар белән танышу өчен каталогка күчегез.'
            : 'Компании, товары, услуги и деловые предложения участников клуба собраны в отдельном разделе. Переходите в каталог, чтобы познакомиться с предпринимателями и найти партнёров.'
        }</p>
        <div class="biz-simple-card__actions">
          <a href="entrepreneurs.html" class="btn btn--primary">${isTt ? 'Эшкуарлар каталогына күчү →' : 'Перейти в раздел предпринимателей →'}</a>
          <a href="opportunities.html" class="btn btn--ghost-light">${isTt ? 'Бизнес-мөмкинлекләр' : 'Бизнес-возможности'}</a>
        </div>
      </div>
    </article>
  `;
}

function closePersonDrawer() {
  const drawer = document.getElementById('personDrawer');
  if (!drawer) return;
  state.drawerPersonId = null;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// =============================================================================
// ACT 4: THREE PILLARS + CODROPS WEBGL LIQUID DISTORTION STAGE + KINETIC TYPE
// =============================================================================
function renderPillars() {
  const t = I18N[state.lang].pillars;
  const tabsEl = document.getElementById('pillarTabs');
  const detailEl = document.getElementById('pillarDetail');
  if (!tabsEl || !detailEl) return;

  const active = t.items[state.activePillarIdx] || t.items[0];
  if (ornamentScene) ornamentScene.setPillar(active.id);

  tabsEl.innerHTML = t.items
    .map(
      (item, idx) => `
      <button type="button" class="pillar-tab ${idx === state.activePillarIdx ? 'is-active' : ''}" data-pillar-idx="${idx}">
        <span class="pillar-tab__num">${item.num}</span>
        <span class="pillar-tab__txt">
          <strong>${item.name}</strong>
          <small>${item.sub}</small>
        </span>
      </button>`
    )
    .join('');

  tabsEl.querySelectorAll('[data-pillar-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activePillarIdx = Number(btn.dataset.pillarIdx);
      renderPillars();
    });
  });

  // Kinetic Typography staggered word reveal
  const kineticTitle = active.caseTitle
    .split(' ')
    .map((w, i) => `<span class="k-word" style="--wi:${i}">${w}</span>`)
    .join(' ');

  detailEl.innerHTML = `
    <p class="pillar-detail__desc k-reveal">${active.desc}</p>
    <div class="pillar-tags">${active.tags.map((tg, i) => `<span class="pillar-tag k-reveal" style="--wi:${i}">${tg}</span>`).join('')}</div>
    <div class="pillar-case k-reveal">
      <div class="pillar-case__badge">${active.caseBadge}</div>
      <h4 class="pillar-case__title">${kineticTitle}</h4>
      <div class="pillar-metrics">
        ${active.caseMetrics.map((m) => `<div class="pillar-metric"><span class="pillar-metric__val">${m.val}</span><span class="pillar-metric__lbl">${m.lbl}</span></div>`).join('')}
      </div>
    </div>
  `;

  if (liquidStage) liquidStage.setPhotos(active.photos);
}

// =============================================================================
// ACT 5: VK PORTAL + 3D CLUB IDENTITY CARD + BRANDBOOK MERCH TEASER
// =============================================================================
function renderVkPortal() {
  const t = I18N[state.lang].vkPortal;
  const perksEl = document.getElementById('vkPerksGrid');
  const passEl = document.getElementById('vkPassCard');
  if (!perksEl || !passEl) return;

  perksEl.innerHTML = t.perks
    .map(
      (p, idx) => `
      <button type="button" class="perk-card ${idx === state.activePerkIdx ? 'is-active' : ''}" data-perk-idx="${idx}">
        <span class="perk-card__icon">${p.icon}</span>
        <div>
          <strong class="perk-card__title">${p.title}</strong>
          <p class="perk-card__short">${p.short}</p>
        </div>
      </button>`
    )
    .join('');

  perksEl.querySelectorAll('[data-perk-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activePerkIdx = Number(btn.dataset.perkIdx);
      renderVkPortal();
    });
  });

  const activePerk = t.perks[state.activePerkIdx] || t.perks[0];

  passEl.innerHTML = `
    <svg class="vk-pass__decor-wave" viewBox="0 0 220 180" fill="none" aria-hidden="true">
      <path d="M220 0C185 88 110 148 0 180H220V0Z" fill="#57A7B3" fill-opacity="0.30"/>
      <path d="M220 48C188 112 128 158 48 180H220V48Z" fill="#346376" fill-opacity="0.22"/>
    </svg>
    <svg class="vk-pass__decor-feathers" viewBox="0 0 160 130" fill="none" aria-hidden="true">
      <path d="M18 124C34 78 62 38 112 16C98 62 66 102 18 124Z" fill="#F5B2B6"/>
      <path d="M36 126C54 70 86 28 134 10C114 66 84 106 36 126Z" fill="#EE789A"/>
      <path d="M62 126C78 88 102 58 136 42C122 82 96 112 62 126Z" fill="#AE4A84"/>
      <path d="M98 106C106 94 114 82 110 74C106 68 98 72 100 78C102 82 108 82 108 77" stroke="#346376" stroke-width="4.5" stroke-linecap="round"/>
    </svg>
    <div class="vk-pass__glare" id="vkPassGlare"></div>
    <div class="vk-pass__top">
      <img src="assets/logo.png" alt="Логотип клуба" class="vk-pass__logo" />
      <span class="vk-pass__eyebrow">${t.passEyebrow}</span>
    </div>
    <div class="vk-pass__heritage">
      <div class="vk-pass__word-berry">${t.passTopBrand}</div>
      <div class="vk-pass__word-petrol">${t.passSubBrand}</div>
    </div>
    <div class="vk-pass__guest-box">
      <span class="vk-pass__badge">${activePerk.icon} ${activePerk.badge}</span>
      <div class="vk-pass__guest-name">${activePerk.title}</div>
      <p class="vk-pass__guest-sub">${activePerk.short}</p>
    </div>
    <div class="vk-pass__bottom">
      <span>${t.passFooter}</span>
      <a href="${CLUB_LINKS.vk}" target="_blank" rel="noopener" class="vk-pass__go">VK ↗</a>
    </div>
  `;
}

function renderMerchTeaser() {
  const host = document.getElementById('merchTeaserGrid');
  if (!host) return;
  const catalog = loadCmsItems('merch', DEFAULT_MERCH).map(hydrateProduct);
  const preferredArticles = ['К01', 'Ф01', 'С03', 'Г01'];
  let featured = preferredArticles
    .map((art) => catalog.find((m) => m.article === art))
    .filter(Boolean);
  if (featured.length < 4) {
    featured = catalog.slice(0, 4);
  }

  host.innerHTML = featured
    .map(
      (m) => `
      <a href="merch.html?open=${encodeURIComponent(m.id)}" class="merch-mini-card">
        <div class="merch-mini-card__img">
          <img src="${m.image}" alt="${escAttr(m.name)}" loading="lazy" decoding="async" />
        </div>
        <div class="merch-mini-card__body">
          <span class="merch-mini-card__type">${escAttr(m.type)}</span>
          <strong>${escAttr(m.name)}</strong>
          <span class="merch-mini-card__go">${state.lang === 'tt' ? 'Модельне карау' : 'Смотреть модель'} →</span>
        </div>
      </a>`
    )
    .join('');
}

function initPassTilt() {
  const stage = document.getElementById('vkPassStage');
  const card = document.getElementById('vkPassCard');
  if (!stage || !card) return;

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    card.style.transform = `rotateY(${(nx - 0.5) * 18}deg) rotateX(${-(ny - 0.5) * 14}deg)`;
    const glare = document.getElementById('vkPassGlare');
    if (glare) glare.style.background = `radial-gradient(circle at ${nx * 100}% ${ny * 100}%, rgba(255,255,255,0.52), transparent 56%)`;
  });
  stage.addEventListener('pointerleave', () => {
    card.style.transform = 'rotateY(-6deg) rotateX(4deg)';
  });
}

// =============================================================================
// ACT 6: FAQ — "СПРОСИ У СВОИХ"
// =============================================================================
function renderFaq() {
  const items = I18N[state.lang].faq.items;
  const host = document.getElementById('faqList');
  if (!host) return;

  host.innerHTML = items
    .map(
      (item, idx) => `
      <div class="faq-item ${idx === state.openFaqIdx ? 'is-open' : ''}" data-perch>
        <button type="button" class="faq-item__q" data-faq-idx="${idx}" aria-expanded="${idx === state.openFaqIdx}">
          <span class="faq-item__num">0${idx + 1}</span>
          <span class="faq-item__title">${item.q}</span>
          <span class="faq-item__icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-item__body">
          <div class="faq-item__a">${linkifyText(item.a)}</div>
        </div>
      </div>`
    )
    .join('');

  host.querySelectorAll('[data-faq-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.faqIdx);
      state.openFaqIdx = state.openFaqIdx === idx ? -1 : idx;
      renderFaq();
    });
  });
}

// =============================================================================
// ACT 7: USEFUL FINAL INTERACTIVE BLOCK — "ТЁПЛЫЙ МАРШРУТ В СООБЩЕСТВО"
// =============================================================================
function renderNavigator() {
  const t = I18N[state.lang].navigator;
  const goalsEl = document.getElementById('navGoals');
  const citiesEl = document.getElementById('navCities');
  const msgEl = document.getElementById('navPreviewMsg');
  const copyBtn = document.getElementById('navCopyBtn');
  if (!goalsEl || !citiesEl || !msgEl) return;

  goalsEl.innerHTML = t.goals
    .map(
      (g, i) => `<button type="button" class="nav-chip ${i === state.navGoalIdx ? 'is-active' : ''}" data-nav-goal="${i}">${g.label}</button>`
    )
    .join('');

  citiesEl.innerHTML = t.cities
    .map(
      (c, i) => `<button type="button" class="nav-chip nav-chip--sm ${i === state.navCityIdx ? 'is-active' : ''}" data-nav-city="${i}">${c}</button>`
    )
    .join('');

  const goal = t.goals[state.navGoalIdx] || t.goals[0];
  const city = t.cities[state.navCityIdx] || t.cities[0];
  const composed = goal.msg.replace('{city}', city);
  msgEl.textContent = composed;
  if (copyBtn) copyBtn.textContent = t.copyBtn;
  const vkHint = document.getElementById('navVkHint');
  if (vkHint) {
    vkHint.textContent =
      state.lang === 'tt'
        ? 'Хәбәр үзе күчерелә. Ачылган ВК чатында «Кую» (Ctrl+V / ⌘V) басыгыз һәм җибәрегез'
        : 'Сообщение скопируется автоматически. В открывшемся чате ВК нажмите «Вставить» (Ctrl+V / ⌘V) и отправьте';
  }

  goalsEl.querySelectorAll('[data-nav-goal]').forEach((b) => {
    b.addEventListener('click', () => {
      state.navGoalIdx = Number(b.dataset.navGoal);
      renderNavigator();
    });
  });
  citiesEl.querySelectorAll('[data-nav-city]').forEach((b) => {
    b.addEventListener('click', () => {
      state.navCityIdx = Number(b.dataset.navCity);
      renderNavigator();
    });
  });
}

function renderPulseFeed() {
  const posts = loadCmsItems('events', DEFAULT_EVENTS).slice(0, 4);
  const grid = document.getElementById('pulseGrid');
  if (!grid) return;

  grid.innerHTML = posts
    .map(
      (p, idx) => `
      <article class="pulse-card" data-perch>
        <div class="pulse-card__img photo-zoomable" data-pulse-zoom="${idx}" role="button" tabindex="0">
          ${imgMarkup(p.photo, p.title)}
          <span class="pulse-card__tag">${p.tag}</span>
          <span class="photo-zoom-pill" aria-hidden="true">⤢</span>
        </div>
        <a href="events.html#${p.id}" class="pulse-card__body">
          <div class="pulse-card__date">${p.date} · ${p.city || 'Удмуртия'}</div>
          <h4 class="pulse-card__title">${p.title}</h4>
          <p class="pulse-card__excerpt">${p.excerpt}</p>
        </a>
      </article>`
    )
    .join('');

  grid.querySelectorAll('[data-pulse-zoom]').forEach((imgBox) => {
    imgBox.addEventListener('click', () => {
      const idx = Number(imgBox.dataset.pulseZoom);
      const gallery = posts.map((p) => ({ ...p.photo, caption: `${p.date} · ${p.title}` }));
      openLightbox(gallery, idx);
    });
  });
}

// =============================================================================
// APPLE / IGLOO GSAP SCROLLTRIGGER + FEATHER-SPINE RAIL CHOREOGRAPHY
// =============================================================================
function initScrollChoreography() {
  const revealIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          revealIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealIO.observe(el));

  const sections = Array.from(document.querySelectorAll('section[data-act]'));
  const railNodes = Array.from(document.querySelectorAll('.wavy-rail__node'));
  const wavyFill = document.getElementById('wavyRailFill');
  const header = document.getElementById('siteHeader');

  let pathLen = 0;
  if (wavyFill && typeof wavyFill.getTotalLength === 'function') {
    pathLen = wavyFill.getTotalLength();
    wavyFill.style.strokeDasharray = `${pathLen}`;
    wavyFill.style.strokeDashoffset = `${pathLen}`;
  }

  function updateRail() {
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, sy / maxScroll));
    if (header) header.classList.toggle('is-scrolled', sy > 36);
    if (wavyFill && pathLen > 0) {
      wavyFill.style.strokeDashoffset = `${pathLen * (1 - ratio)}`;
    }

    let currentIdx = 0;
    sections.forEach((sec, idx) => {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.42) currentIdx = idx;
    });
    railNodes.forEach((node, idx) => {
      node.classList.toggle('is-active', idx === currentIdx);
      node.classList.toggle('is-passed', idx < currentIdx);
    });
  }
  window.addEventListener('scroll', updateRail, { passive: true });
  updateRail();

  initTreeScroll();
}

function initTreeScroll() {
  const section = document.getElementById('act-genesis');
  if (!section) return;
  const wrapper = section.parentElement;
  const fill = document.getElementById('genesisProgressFill');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 869px)');
  const { gsap, ScrollTrigger } = window;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  let timeline;
  let nativeFrame = 0;
  let activeChapter = -1;

  function update(progress) {
    treeCinema?.setProgress(progress);
    fill.style.transform = `scaleX(${progress})`;
    const chapter = progress < 0.25 ? 0 : progress < 0.56 ? 1 : 2;
    if (chapter === activeChapter) return;
    activeChapter = chapter;
    section.dataset.treeStage = chapter;
    section.querySelectorAll('[data-genesis-stage]').forEach((card, index) => {
      card.classList.toggle('is-visible', index === chapter);
      card.setAttribute('aria-hidden', String(index !== chapter));
    });
  }

  const getDistance = () => Math.round(section.offsetHeight * (compact.matches ? 2.15 : 3.20));

  function readNativeScroll() {
    nativeFrame = 0;
    update(Math.max(0, Math.min(1, -wrapper.getBoundingClientRect().top / getDistance())));
  }

  function queueNativeScroll() {
    if (!nativeFrame) nativeFrame = requestAnimationFrame(readNativeScroll);
  }

  function setup() {
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    timeline = undefined;
    window.removeEventListener('scroll', queueNativeScroll);
    window.removeEventListener('resize', queueNativeScroll);
    cancelAnimationFrame(nativeFrame);
    nativeFrame = 0;
    wrapper.classList.remove('is-native');
    section.dataset.treeMode = reduced.matches ? 'still' : 'scroll';
    if (reduced.matches) {
      update(1);
      return;
    }

    if (!gsap || !ScrollTrigger) {
      wrapper.classList.add('is-native');
      window.addEventListener('scroll', queueNativeScroll, { passive: true });
      window.addEventListener('resize', queueNativeScroll, { passive: true });
      readNativeScroll();
      return;
    }

    const playhead = { progress: 0 };
    timeline = gsap.to(playhead, {
      progress: 1,
      ease: 'none',
      onUpdate: () => update(playhead.progress),
      scrollTrigger: {
        id: 'unity-tree-growth',
        trigger: section,
        start: 'top top',
        end: () => `+=${getDistance()}`,
        pin: true,
        scrub: .42,
        anticipatePin: 1,
        onRefresh: () => update(playhead.progress),
      },
    });
    update(playhead.progress);
  }

  setup();
  reduced.addEventListener('change', setup);
}

function initHorizontalDrag(el) {
  if (!el) return;
  let isDown = false, startX = 0, scrollLeft = 0;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    isDown = true; startX = e.pageX - el.offsetLeft; scrollLeft = el.scrollLeft;
    el.classList.add('is-dragging');
  });
  window.addEventListener('pointerup', () => { isDown = false; el.classList.remove('is-dragging'); });
  el.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    el.scrollLeft = scrollLeft - (e.pageX - el.offsetLeft - startX) * 1.3;
  });
}

function initMagneticButtons() {
  document.addEventListener('pointermove', (e) => {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < 105) {
        btn.style.transform = `translate3d(${dx * 0.14}px, ${dy * 0.18}px, 0)`;
      } else if (btn.style.transform) {
        btn.style.transform = '';
      }
    });
  });
}

// =============================================================================
// PRIORITY EVENT COUNTDOWN ON HOME (max 1 priority event from unified CMS store)
// =============================================================================
function renderHomeCountdown() {
  const section = document.getElementById('homeCountdownSection');
  const host = document.getElementById('homeCountdownHost');
  if (!section || !host) return;
  const allEvents = loadCmsItems('events', DEFAULT_EVENTS).filter((e) => !e.isDemo);
  const topEv = pickPriorityHomeCountdown(allEvents);
  if (!topEv) {
    host.innerHTML = '';
    section.style.display = 'none';
    return;
  }
  section.style.display = '';
  host.innerHTML = renderCountdownBannerHtml(topEv, {
    lang: state.lang,
    showHomeBadge: true,
    uid: 'homecd',
  });
  host.querySelector('[data-cd-open-detail]')?.addEventListener('click', () => {
    window.location.href = `events.html#${encodeURIComponent(topEv.id)}`;
  });
}

// =============================================================================
// BOOTSTRAP
// =============================================================================
function boot() {
  const fromTransition = initPageTransitions();
  const preloader = document.getElementById('preloader');
  if (fromTransition) preloader?.remove();
  else setTimeout(() => preloader?.remove(), 900);

  renderAll();
  syncAllCartBadges();
  mountAdminFloatingRibbon();
  startCountdownTicker({
    getEvents: () => loadCmsItems('events', DEFAULT_EVENTS),
    getLang: () => state.lang,
    onStateTransition: () => renderHomeCountdown(),
  });

  const heroStage = document.getElementById('hero3dStage');
  import('./hero3d.js')
    .then(({ initHero3D }) => initHero3D(heroStage))
    .catch(() => {
      if (heroStage && !heroStage.querySelector('img')) {
        const bird = new Image();
        bird.className = 'hero__loading-bird';
        bird.alt = '';
        bird.src = 'assets/logo.png';
        heroStage.replaceChildren(bird);
      }
    });

  treeCinema = initTreeCinema(document.getElementById('genesis3dStage'));
  unityGraph = initUnityGraph(document.getElementById('unityCanvas'), {
    label: document.getElementById('unityNodeLabel'),
    getHint: (lang) => I18N[lang].unity.graphTouch,
  });
  unityGraph.setLang(state.lang);

  let mapLoading = false;
  async function initWideScenes() {
    if (phoneLayout.matches || map3D || mapLoading) return;
    mapLoading = true;
    try {
      const { initUdmurtiaMap3D } = await import('./udmurtiaMap3d.js');
      if (phoneLayout.matches) return;
      map3D = initUdmurtiaMap3D(
        document.getElementById('map3dStage'),
        I18N.ru.map.cities,
        (cityId) => {
          state.activeCityId = cityId;
          state.mapFocused = true;
          document.getElementById('mapResetCamBtn')?.classList.add('is-visible');
          renderMapCities();
        }
      );
    } catch {
      // The city list remains interactive even if the 3D map cannot start.
    } finally {
      mapLoading = false;
    }
    if (!phoneLayout.matches && !ornamentScene) {
      ornamentScene = initOrnamentScene(document.getElementById('ornamentCanvas'));
      ornamentScene.setPillar(I18N[state.lang].pillars.items[state.activePillarIdx].id);
    }
  }
  initWideScenes();
  phoneLayout.addEventListener('change', initWideScenes);
  // Living generative Tatar ornament background behind Act 7 "Тёплый маршрут" too! (Req #8)
  const navOrnCanvas = document.getElementById('navigatorOrnamentCanvas');
  if (navOrnCanvas) {
    const navOrn = initOrnamentScene(navOrnCanvas);
    navOrn?.setPillar?.('culture');
  }
  liquidStage = initLiquidStage(document.getElementById('liquidStage'), {
    onZoom: (photos, idx) => openLightbox(photos, idx),
  });
  // Push initial pillar photos into the WebGL Liquid Stage
  const initialPillar = I18N[state.lang]?.pillars?.items?.[state.activePillarIdx];
  if (initialPillar && liquidStage) liquidStage.setPhotos(initialPillar.photos);

  document.getElementById('mapResetCamBtn')?.addEventListener('click', () => {
    state.mapFocused = false;
    document.getElementById('mapResetCamBtn')?.classList.remove('is-visible');
    if (map3D) map3D.resetView();
  });
  document.getElementById('mapOrbitLeftBtn')?.addEventListener('click', () => map3D?.orbitBy(-Math.PI / 3));
  document.getElementById('mapOrbitRightBtn')?.addEventListener('click', () => map3D?.orbitBy(Math.PI / 3));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.mapFocused) {
      state.mapFocused = false;
      document.getElementById('mapResetCamBtn')?.classList.remove('is-visible');
      map3D?.resetView();
    }
  });

  // Language switcher
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.langBtn;
      if (next === state.lang) return;
      state.lang = next;
      document.body.classList.add('is-lang-switching');
      setTimeout(() => {
        renderAll();
        document.body.classList.remove('is-lang-switching');
      }, 130);
    });
  });

  document.querySelectorAll('[data-unity-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.unityMode = btn.dataset.unityMode;
      if (unityGraph) unityGraph.setMode(state.unityMode);
      renderUnityCaption();
    });
  });

  const peopleTrack = document.getElementById('peopleTrack');
  initHorizontalDrag(peopleTrack);
  document.getElementById('peoplePrev')?.addEventListener('click', () => peopleTrack?.scrollBy({ left: -360, behavior: 'smooth' }));
  document.getElementById('peopleNext')?.addEventListener('click', () => peopleTrack?.scrollBy({ left: 360, behavior: 'smooth' }));

  document.getElementById('deckPrevBtn')?.addEventListener('click', () => {
    if (liquidStage) liquidStage.prev();
  });
  document.getElementById('deckNextBtn')?.addEventListener('click', () => {
    if (liquidStage) liquidStage.next();
  });

  async function copyTextReliable(txt) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(txt);
        return true;
      }
    } catch { /* fallback below */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  // Copy composed VK first-step message
  document.getElementById('navCopyBtn')?.addEventListener('click', async (e) => {
    const txt = document.getElementById('navPreviewMsg')?.textContent || '';
    await copyTextReliable(txt);
    const btn = e.currentTarget;
    btn.textContent = I18N[state.lang].navigator.copiedBtn;
    spawnFeatherBurst(e.clientX, e.clientY, 5);
    showCartToast(
      state.lang === 'tt'
        ? 'Хәбәр күчерелде — ВК чатына куеп җибәрегез'
        : 'Сообщение скопировано — можно вставить в чат ВК'
    );
    setTimeout(() => { btn.textContent = I18N[state.lang].navigator.copyBtn; }, 2200);
  });

  // Same seamless VK-chat flow as Merch: auto-copy message + toast + open direct VK community chat!
  document.getElementById('navOpenVkBtn')?.addEventListener('click', async (e) => {
    e.preventDefault();
    const txt = document.getElementById('navPreviewMsg')?.textContent || '';
    const copied = await copyTextReliable(txt);
    spawnFeatherBurst(e.clientX, e.clientY, 6);
    showCartToast(
      copied
        ? (state.lang === 'tt'
            ? 'Хәбәр күчерелде — ачылган ВК чатына куегыз (Ctrl+V / ⌘V) һәм җибәрегез'
            : 'Сообщение скопировано — вставьте его в открывшемся чате ВК (Ctrl+V / ⌘V) и нажмите «Отправить»')
        : (state.lang === 'tt'
            ? 'ВК чаты ачылды — текстны кулдан күчереп куегыз'
            : 'Чат ВК открыт — скопируйте текст кнопкой слева и вставьте в диалог')
    );
    window.open(VK_COMMUNITY_CHAT_URL, '_blank', 'noopener');
  });

  document.getElementById('drawerClose')?.addEventListener('click', closePersonDrawer);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closePersonDrawer);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePersonDrawer(); });

  initMobileNavigation();

  initPassTilt();
  initScrollChoreography();
  initMagneticButtons();
  initFeatherHoverFX();
  initAmbientBirds();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
