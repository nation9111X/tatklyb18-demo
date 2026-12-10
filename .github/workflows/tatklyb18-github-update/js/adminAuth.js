// =============================================================================
// Единый модуль доступа администратора ТДК Удмуртии (adminAuth.js)
// - Скрывает все элементы CMS от обычных посетителей сайта
// - Доступ открывается только после входа в закрытый кабинет /admin.html
// - Пароль хранится только в виде SHA-256 хеша (без открытого пароля в коде)
// - Готов к переключению на серверную авторизацию РФ (Timeweb / Selectel / Beget)
// =============================================================================

const SESSION_KEY = 'tatklyb18_admin_session_v1';
const CREDS_KEY = 'tatklyb18_admin_creds_v1';
const LOCK_KEY = 'tatklyb18_admin_lock_v1';
const SALT = 'tdk18';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 часов

// Хеш стартового доступа (SHA-256 от "tdk18::<login>::<password>"), меняется в admin.html
const DEFAULT_CREDS = {
  login: 'admin',
  hash: 'd0bff676aaf10113139569ed782d363e580c792aa9410dc7985bef78dce1cc09',
};

// При подключении российского бэкенда укажите базовый URL (например, '/api')
export const ADMIN_API_BASE = '';

// Чистый SHA-256 (работает и на HTTPS, и на http://localhost без WebCrypto)
function sha256Fallback(ascii) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  const result = [];
  const words = [];
  const asciiBitLength = ascii.length * 8;
  let hash = [];
  const k = [];
  let primeCounter = 0;

  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result.push((b < 16 ? '0' : '') + b.toString(16));
    }
  }
  return result.join('');
}

export async function hashAdminCredentials(login, password) {
  const payload = `${SALT}::${String(login || '').trim().toLowerCase()}::${String(password || '')}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch { /* fallback below */ }
  // UTF-8 safe byte string for fallback
  const utf8 = unescape(encodeURIComponent(payload));
  return sha256Fallback(utf8);
}

function getStoredCreds() {
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    if (!raw) return { ...DEFAULT_CREDS };
    const parsed = JSON.parse(raw);
    if (parsed?.login && parsed?.hash) return parsed;
  } catch { /* ignore */ }
  return { ...DEFAULT_CREDS };
}

export function getAdminLoginName() {
  return getStoredCreds().login;
}

export function isAdminAuthenticated() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const sess = JSON.parse(raw);
    if (!sess?.active || !sess?.expiresAt) return false;
    if (Date.now() > Number(sess.expiresAt)) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getAdminSessionInfo() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sess = JSON.parse(raw);
    if (!sess?.active || Date.now() > Number(sess.expiresAt)) return null;
    return sess;
  } catch {
    return null;
  }
}

function getLockState() {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY) || '{"fails":0,"until":0}');
  } catch {
    return { fails: 0, until: 0 };
  }
}

function saveLockState(st) {
  try {
    localStorage.setItem(LOCK_KEY, JSON.stringify(st));
  } catch { /* ignore */ }
}

export async function loginAdmin(login, password) {
  const lock = getLockState();
  if (lock.until && Date.now() < lock.until) {
    const sec = Math.ceil((lock.until - Date.now()) / 1000);
    return { ok: false, error: `Слишком много попыток. Повторите через ${sec} сек.` };
  }

  const cleanLogin = String(login || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  // Future Russian server backend hook (HttpOnly cookie + server session)
  if (ADMIN_API_BASE) {
    try {
      const res = await fetch(`${ADMIN_API_BASE}/admin/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: cleanLogin, password: cleanPass }),
      });
      if (!res.ok) return { ok: false, error: 'Неверный логин или пароль' };
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ active: true, login: cleanLogin, expiresAt: Date.now() + SESSION_TTL_MS, mode: 'server' })
      );
      return { ok: true };
    } catch {
      return { ok: false, error: 'Сервер авторизации недоступен' };
    }
  }

  const stored = getStoredCreds();
  const digest = await hashAdminCredentials(cleanLogin, cleanPass);
  if (cleanLogin === stored.login.toLowerCase() && digest === stored.hash) {
    saveLockState({ fails: 0, until: 0 });
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        active: true,
        login: stored.login,
        loggedInAt: Date.now(),
        expiresAt: Date.now() + SESSION_TTL_MS,
        mode: 'local',
      })
    );
    return { ok: true };
  }

  const fails = (lock.fails || 0) + 1;
  const until = fails >= 5 ? Date.now() + 30 * 1000 : 0;
  saveLockState({ fails: fails >= 5 ? 0 : fails, until });
  return {
    ok: false,
    error: until ? 'Слишком много неверных попыток. Пауза 30 секунд.' : 'Неверный логин или пароль',
  };
}

export function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY);
  if (ADMIN_API_BASE) {
    fetch(`${ADMIN_API_BASE}/admin/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
  }
}

export async function updateAdminCredentials(currentPassword, newLogin, newPassword) {
  const stored = getStoredCreds();
  const curHash = await hashAdminCredentials(stored.login, currentPassword);
  if (curHash !== stored.hash) {
    return { ok: false, error: 'Текущий пароль указан неверно' };
  }
  const cleanLogin = String(newLogin || stored.login).trim().toLowerCase();
  if (cleanLogin.length < 3) return { ok: false, error: 'Логин должен быть не короче 3 символов' };
  if (String(newPassword || '').length < 6) {
    return { ok: false, error: 'Новый пароль должен быть не короче 6 символов' };
  }
  const nextHash = await hashAdminCredentials(cleanLogin, newPassword);
  localStorage.setItem(CREDS_KEY, JSON.stringify({ login: cleanLogin, hash: nextHash }));
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      active: true,
      login: cleanLogin,
      loggedInAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS,
      mode: 'local',
    })
  );
  return { ok: true };
}

/**
 * Защищает публичные страницы сайта от показа кнопок CMS обычным посетителям.
 * - Гость не видит ни кнопки CMS, ни админ-панели.
 * - Авторизованный администратор видит кнопку CMS и удобную плашку возврата в /admin.html.
 */
export function guardPublicCms({
  toggleBtnId = 'toggleCmsBtn',
  adminBarId = 'cmsAdminBar',
  onAutoOpenCms = null,
  onAutoNew = null,
} = {}) {
  const toggleBtn = document.getElementById(toggleBtnId);
  const adminBar = document.getElementById(adminBarId);
  const authed = isAdminAuthenticated();

  if (!authed) {
    if (toggleBtn) toggleBtn.remove();
    if (adminBar) adminBar.remove();
    return false;
  }

  // Show CMS toggle button for authorized admin & mount floating admin ribbon
  if (toggleBtn) toggleBtn.style.display = '';
  mountAdminFloatingRibbon();

  // Keep public page locked if admin logs out in another tab or returns via Back/bfcache
  const enforceAuth = () => {
    if (!isAdminAuthenticated()) {
      document.getElementById(toggleBtnId)?.remove();
      document.getElementById(adminBarId)?.remove();
      document.getElementById('tdkAdminRibbon')?.remove();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', enforceAuth);
    window.addEventListener('storage', enforceAuth);
  }

  const params = new URLSearchParams(window.location.search);
  const cmsParam = params.get('cms');
  if (cmsParam === '1' || cmsParam === 'new') {
    setTimeout(() => {
      onAutoOpenCms?.();
      if (cmsParam === 'new') {
        setTimeout(() => onAutoNew?.(), 80);
      }
    }, 60);
  }

  return true;
}

export function mountAdminFloatingRibbon() {
  if (typeof document === 'undefined' || !isAdminAuthenticated()) return;
  if (document.getElementById('tdkAdminRibbon')) return;

  const ribbon = document.createElement('div');
  ribbon.id = 'tdkAdminRibbon';
  ribbon.className = 'admin-ribbon';
  ribbon.innerHTML = `
    <span class="admin-ribbon__dot"></span>
    <span class="admin-ribbon__label">Режим администратора</span>
    <a href="admin.html" class="admin-ribbon__link">Кабинет</a>
    <button type="button" class="admin-ribbon__exit" id="tdkAdminRibbonExit">Выйти</button>
  `;
  document.body.appendChild(ribbon);

  ribbon.querySelector('#tdkAdminRibbonExit')?.addEventListener('click', () => {
    logoutAdmin();
    const url = new URL(window.location.href);
    url.searchParams.delete('cms');
    window.location.href = url.toString();
  });
}
