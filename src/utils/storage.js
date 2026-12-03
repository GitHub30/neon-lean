import { LEVEL_IDS } from '../data/levels.js';

const PROGRESS_KEY = 'neon-lean-progress-v1';
const THEME_KEY = 'neon-lean-theme';
const SOUND_KEY = 'neon-lean-sound';

const DEFAULT_PROGRESS = {
  completed: {},
  lastLevelId: 'w1-1',
  arcadeBestScore: 0,
  arcadeBestStreak: 0,
};

function clampInt(val, min, max) {
  const n = Math.trunc(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, completed: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_PROGRESS, completed: {} };
    }

    const sanitizedCompleted = {};
    if (parsed.completed && typeof parsed.completed === 'object' && !Array.isArray(parsed.completed)) {
      for (const id of LEVEL_IDS) {
        if (!Object.prototype.hasOwnProperty.call(parsed.completed, id)) continue;
        const entry = parsed.completed[id];
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
        const stars = clampInt(entry.stars, 1, 3);
        const bestSteps = clampInt(entry.bestSteps, 1, 999);
        sanitizedCompleted[id] = { stars, bestSteps };
      }
    }

    const lastLevelId =
      typeof parsed.lastLevelId === 'string' && LEVEL_IDS.has(parsed.lastLevelId)
        ? parsed.lastLevelId
        : 'w1-1';

    return {
      completed: sanitizedCompleted,
      lastLevelId,
      arcadeBestScore: clampInt(parsed.arcadeBestScore, 0, 9999999),
      arcadeBestStreak: clampInt(parsed.arcadeBestStreak, 0, 9999),
    };
  } catch {
    return { ...DEFAULT_PROGRESS, completed: {} };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadSoundPref() {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === 'off') return false;
  } catch {
    // ignore
  }
  return true;
}

export function saveSoundPref(on) {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // ignore
  }
}
