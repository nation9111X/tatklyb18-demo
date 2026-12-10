// =============================================================================
// Единый кабинет администратора (admin.html)
// - Вход по логину/паролю (SHA-256 + готовность к серверной авторизации РФ)
// - Сводка по всем 4 разделам CMS + быстрый переход в редактор или создание
// - Единый бэкап / восстановление всей базы сайта + смена доступа
// =============================================================================

import { DEFAULT_EVENTS } from '../data/content.js';
import { DEFAULT_MERCH } from '../data/merchData.js';
import { loadCompanies, loadEntrepreneurs, saveCompanies, saveEntrepreneurs } from '../data/entrepreneursModel.js';
import {
  getEffectiveOppStatus,
  loadOppCategories,
  loadOpportunities,
  saveOppCategories,
  saveOpportunities,
} from '../data/opportunitiesModel.js';
import { loadCmsItems, saveCmsItems, exportCmsJson } from './cmsStore.js';
import { getCountdownSnapshot } from './eventCountdown.js';
import {
  ADMIN_API_BASE,
  getAdminLoginName,
  getAdminSessionInfo,
  isAdminAuthenticated,
  loginAdmin,
  logoutAdmin,
  updateAdminCredentials,
} from './adminAuth.js';

function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function renderDashboard() {
  const loginView = document.getElementById('adminLoginView');
  const dashView = document.getElementById('adminDashView');
  const authed = isAdminAuthenticated();

  if (loginView) loginView.style.display = authed ? 'none' : '';
  if (dashView) dashView.style.display = authed ? '' : 'none';
  if (!authed) return;

  const sess = getAdminSessionInfo();
  const badge = document.getElementById('adminUserBadge');
  if (badge) badge.textContent = `👤 ${sess?.login || getAdminLoginName()}`;
  const modeLbl = document.getElementById('adminSessionModeLabel');
  if (modeLbl) {
    modeLbl.textContent = ADMIN_API_BASE
      ? 'Серверная сессия активна · кнопки CMS видны только вам'
      : 'Сессия активна · кнопки CMS видны только в этом браузере';
  }
  const newLoginInp = document.getElementById('adminNewLoginInput');
  if (newLoginInp) newLoginInp.value = getAdminLoginName();

  // Gather live statistics across all 4 CMS sections
  const people = loadEntrepreneurs({ includeAllStatuses: true });
  const companies = loadCompanies();
  const opps = loadOpportunities();
  const events = loadCmsItems('events', DEFAULT_EVENTS);
  const merch = loadCmsItems('merch', DEFAULT_MERCH);

  const publishedPeople = people.filter((p) => (p.status || 'published') === 'published').length;
  const hiddenPeople = people.length - publishedPeople;
  const activeOpps = opps.filter((o) => getEffectiveOppStatus(o) === 'published').length;
  const expiredOpps = opps.filter((o) => getEffectiveOppStatus(o) === 'expired').length;
  const draftOpps = opps.filter((o) => getEffectiveOppStatus(o) === 'draft').length;
  const activeCountdowns = events.filter((e) => getCountdownSnapshot(e).state !== 'hidden').length;

  const modules = [
    {
      icon: '👤',
      title: 'Предприниматели и компании',
      stats: `${publishedPeople} опубл.${hiddenPeople ? ` · ${hiddenPeople} скрытых` : ''} · ${companies.length} комп.`,
      hint: 'Каталог участников, личные страницы и справочник компаний',
      manageUrl: 'entrepreneurs.html?cms=1',
      newUrl: 'entrepreneurs.html?cms=new',
      newLabel: '+ Предприниматель',
      accent: '#1E7685',
    },
    {
      icon: '🤝',
      title: 'Бизнес-возможности',
      stats: `${activeOpps} активных${draftOpps ? ` · ${draftOpps} черновиков` : ''}${expiredOpps ? ` · ${expiredOpps} истекло` : ''}`,
      hint: 'Запросы, предложения, статусы, категории и закрепления',
      manageUrl: 'opportunities.html?cms=1',
      newUrl: 'opportunities.html?cms=new',
      newLabel: '+ Объявление',
      accent: '#AE4A84',
    },
    {
      icon: '📅',
      title: 'События, календарь и таймеры',
      stats: `${events.length} публикаций · ${activeCountdowns} с таймером`,
      hint: 'Афиша, точки на Яндекс.Картах и обратный отсчёт',
      manageUrl: 'events.html?cms=1',
      newUrl: 'events.html?cms=new',
      newLabel: '+ Событие',
      accent: '#2B8E9D',
    },
    {
      icon: '👕',
      title: 'Мерч клуба',
      stats: `${merch.length} моделей в каталоге`,
      hint: 'Цены, цвета, размеры, наличие и новые дропы',
      manageUrl: 'merch.html?cms=1',
      newUrl: 'merch.html?cms=new',
      newLabel: '+ Модель',
      accent: '#C95B95',
    },
  ];

  const grid = document.getElementById('adminModulesGrid');
  if (grid) {
    grid.innerHTML = modules
      .map(
        (m) => `
        <article class="admin-mod-card" style="--mod-accent:${m.accent}">
          <div class="admin-mod-card__head">
            <span class="admin-mod-card__ico">${m.icon}</span>
            <span class="admin-mod-card__stats">${esc(m.stats)}</span>
          </div>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.hint)}</p>
          <div class="admin-mod-card__actions">
            <a href="${m.manageUrl}" class="btn btn--ghost btn--sm">Управлять →</a>
            <a href="${m.newUrl}" class="btn btn--primary btn--sm">${esc(m.newLabel)}</a>
          </div>
        </article>`
      )
      .join('');
  }
}

function boot() {
  renderDashboard();
  window.addEventListener('pageshow', renderDashboard);
  window.addEventListener('storage', renderDashboard);

  // Password visibility toggle
  document.getElementById('adminPassEye')?.addEventListener('click', () => {
    const inp = document.getElementById('adminPassInput');
    if (!inp) return;
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  // Login submit
  document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget.elements;
    const errEl = document.getElementById('adminLoginError');
    if (errEl) errEl.textContent = '';

    const res = await loginAdmin(f.login.value, f.password.value);
    if (!res.ok) {
      if (errEl) errEl.textContent = res.error || 'Ошибка входа';
      return;
    }
    e.currentTarget.reset();
    renderDashboard();
  });

  // Logout
  document.getElementById('adminLogoutBtn')?.addEventListener('click', () => {
    logoutAdmin();
    renderDashboard();
  });

  // Disclosure toggle
  document.querySelectorAll('[data-disclosure-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.disclosureToggle)?.classList.toggle('is-open');
    });
  });

  // Full backup export
  document.getElementById('adminBackupAllBtn')?.addEventListener('click', () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      version: 1,
      entrepreneurs: loadEntrepreneurs({ includeAllStatuses: true }),
      companies: loadCompanies(),
      opportunities: loadOpportunities(),
      opportunityCategories: loadOppCategories(),
      events: loadCmsItems('events', DEFAULT_EVENTS),
      merch: loadCmsItems('merch', DEFAULT_MERCH),
    };
    exportCmsJson(`tatklyb18-full-backup-${new Date().toISOString().slice(0, 10)}.json`, bundle);
    const st = document.getElementById('adminBackupStatus');
    if (st) st.textContent = '✓ Полная резервная копия скачана.';
  });

  // Full backup restore
  document.getElementById('adminRestoreAllInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const st = document.getElementById('adminBackupStatus');
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed.entrepreneurs)) saveEntrepreneurs(parsed.entrepreneurs);
      if (Array.isArray(parsed.companies)) saveCompanies(parsed.companies);
      if (Array.isArray(parsed.opportunities)) saveOpportunities(parsed.opportunities);
      if (Array.isArray(parsed.opportunityCategories)) saveOppCategories(parsed.opportunityCategories);
      if (Array.isArray(parsed.events)) saveCmsItems('events', parsed.events);
      if (Array.isArray(parsed.merch)) saveCmsItems('merch', parsed.merch);
      if (st) st.textContent = '✓ База успешно восстановлена из файла.';
      renderDashboard();
    } catch {
      if (st) st.textContent = 'Ошибка: некорректный файл резервной копии.';
    }
    e.target.value = '';
  });

  // Update credentials
  document.getElementById('adminChangePassForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget.elements;
    const msg = document.getElementById('adminPassChangeMsg');
    const res = await updateAdminCredentials(f.currentPassword.value, f.newLogin.value, f.newPassword.value);
    if (!res.ok) {
      if (msg) {
        msg.textContent = res.error;
        msg.dataset.tone = 'err';
      }
      return;
    }
    e.currentTarget.reset();
    if (msg) {
      msg.textContent = '✓ Логин и пароль обновлены.';
      msg.dataset.tone = 'ok';
    }
    renderDashboard();
  });
}

boot();
