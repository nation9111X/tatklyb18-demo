// =============================================================================
// Универсальное хранилище CMS для «Предприниматели», «События» и «Мерч»
// Поддерживает localStorage, экспорт и импорт JSON, сжатие фото.
// =============================================================================

const KEYS = {
  events: 'tatklyb18_cms_events_v1',
  entrepreneurs: 'tatklyb18_cms_entrepreneurs_v1',
  merch: 'tatklyb18_cms_merch_v1',
};

export function loadCmsItems(type, defaultItems) {
  try {
    const key = KEYS[type] || `tatklyb18_cms_${type}_v1`;
    const raw = localStorage.getItem(key);
    if (!raw) return [...defaultItems];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultItems];
    return parsed;
  } catch {
    return [...defaultItems];
  }
}

export function saveCmsItems(type, items) {
  try {
    const key = KEYS[type] || `tatklyb18_cms_${type}_v1`;
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch (err) {
    console.error('CMS save failed:', err);
    if (typeof alert === 'function') {
      alert('Не удалось сохранить изменения: память браузера переполнена. Уменьшите размер загружаемых фото.');
    }
    return false;
  }
}

export function resetCmsItems(type, defaultItems) {
  const key = KEYS[type] || `tatklyb18_cms_${type}_v1`;
  localStorage.removeItem(key);
  return [...defaultItems];
}

export function exportCmsJson(typeOrFilename, items) {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = typeOrFilename.endsWith('.json')
    ? typeOrFilename
    : `tatklyb18-${typeOrFilename}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importCmsJson(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error('JSON-файл должен содержать массив записей.');
  }
  return parsed;
}

// Сжатие загруженного с диска изображения до чёткого 1200px JPEG для хранения в CMS
export function compressImageFile(file, maxDim = 1200, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Некорректный формат изображения'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = c.toDataURL('image/jpeg', quality);
        resolve({ src: dataUrl, full: dataUrl, fallback: dataUrl });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
