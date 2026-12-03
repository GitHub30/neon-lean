import ja from './locales/ja.js';
import en from './locales/en.js';

export const LANGUAGES = [
  { code: 'ja', bcp47: 'ja', ogLocale: 'ja_JP', label: '日本語', short: 'JA' },
  { code: 'en', bcp47: 'en', ogLocale: 'en_US', label: 'English', short: 'EN' },
  { code: 'zh', bcp47: 'zh-Hans', ogLocale: 'zh_CN', label: '中文', short: 'ZH' },
  { code: 'ko', bcp47: 'ko', ogLocale: 'ko_KR', label: '한국어', short: 'KO' },
  { code: 'vi', bcp47: 'vi', ogLocale: 'vi_VN', label: 'Tiếng Việt', short: 'VI' },
];

const LOADED = { ja, en };
const LOADERS = {
  zh: () => import('./locales/zh.js').then((m) => m.default),
  ko: () => import('./locales/ko.js').then((m) => m.default),
  vi: () => import('./locales/vi.js').then((m) => m.default),
};

const STORAGE_KEY = 'neon-lean-lang';
const SUPPORTED = new Set(LANGUAGES.map((l) => l.code));

export function detectInitialLang() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('lang') || '').toLowerCase().slice(0, 2);
    if (SUPPORTED.has(q)) return q;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.has(saved)) return saved;
    } catch {
      // ignore storage errors
    }

    const navLang = (navigator.language || 'ja').toLowerCase().slice(0, 2);
    if (SUPPORTED.has(navLang)) return navLang;
  }
  return 'ja';
}

export function createI18n(initialLang = detectInitialLang()) {
  let current = SUPPORTED.has(initialLang) ? initialLang : 'ja';
  let switchSeq = 0;

  async function ensureLoaded(code) {
    if (LOADED[code]) return LOADED[code];
    if (LOADERS[code]) {
      const mod = await LOADERS[code]();
      LOADED[code] = mod;
      return mod;
    }
    return LOADED.ja;
  }

  function get(path) {
    const parts = path.split('.');
    let node = LOADED[current] || LOADED.en;
    for (const p of parts) {
      if (node && Object.prototype.hasOwnProperty.call(node, p)) {
        node = node[p];
      } else {
        node = undefined;
        break;
      }
    }
    if (node !== undefined) return node;
    let fb = LOADED.en;
    for (const p of parts) {
      if (fb && Object.prototype.hasOwnProperty.call(fb, p)) fb = fb[p];
      else return path;
    }
    return fb;
  }

  function t(path, vars = null) {
    const val = get(path);
    if (typeof val !== 'string') return val;
    if (!vars) return val;
    return val.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );
  }

  function applyDocumentMeta() {
    if (typeof document === 'undefined') return;
    const meta = LANGUAGES.find((l) => l.code === current) || LANGUAGES[0];
    const title = t('meta.title');
    const desc = t('meta.description');
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const urlLang = params ? (params.get('lang') || '').toLowerCase().slice(0, 2) : '';
    const canonicalUrl =
      urlLang && SUPPORTED.has(urlLang) && urlLang !== 'ja'
        ? `https://github30.github.io/neon-lean/?lang=${urlLang}`
        : 'https://github30.github.io/neon-lean/';

    document.documentElement.lang = meta.bcp47;
    document.title = title;

    const setMeta = (selector, attr, val) => {
      const el = document.querySelector(selector);
      if (el && el.getAttribute(attr) !== val) el.setAttribute(attr, val);
    };

    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:locale"]', 'content', meta.ogLocale);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', desc);
    setMeta('link[rel="canonical"]', 'href', canonicalUrl);
  }

  async function setLang(code) {
    if (!SUPPORTED.has(code)) return false;
    const seq = ++switchSeq;
    try {
      await ensureLoaded(code);
    } catch {
      return false;
    }
    // Discard stale out-of-order resolution
    if (seq !== switchSeq) return false;
    current = code;
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', code);
      window.history.replaceState({}, '', url.toString());
    }
    applyDocumentMeta();
    return true;
  }

  return {
    get lang() {
      return current;
    },
    languages: LANGUAGES,
    t,
    get,
    ensureLoaded,
    setLang,
    applyDocumentMeta,
  };
}
