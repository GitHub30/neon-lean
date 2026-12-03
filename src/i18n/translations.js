import ja from './locales/ja.js';
import en from './locales/en.js';
import zh from './locales/zh.js';
import ko from './locales/ko.js';
import vi from './locales/vi.js';

export const LANGUAGES = [
  { code: 'ja', bcp47: 'ja', label: '日本語', short: 'JA' },
  { code: 'en', bcp47: 'en', label: 'English', short: 'EN' },
  { code: 'zh', bcp47: 'zh-Hans', label: '中文', short: 'ZH' },
  { code: 'ko', bcp47: 'ko', label: '한국어', short: 'KO' },
  { code: 'vi', bcp47: 'vi', label: 'Tiếng Việt', short: 'VI' },
];

export const TRANSLATIONS = { ja, en, zh, ko, vi };
