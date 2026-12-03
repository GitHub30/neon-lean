import './styles/main.css';
import { WORLDS, LEVELS, buildLeanExport } from './data/levels.js';
import { createI18n } from './i18n/index.js';
import {
  loadProgress,
  saveProgress,
  loadTheme,
  saveTheme,
  loadSoundPref,
  saveSoundPref,
} from './utils/storage.js';

/* ===================== LAZY LOADERS (ZERO POISONING ON ERROR) ===================== */

let _engineBundle = null;
let _arcadeMod = null;
let _confettiMod = null;
let _audioMod = null;
let _codexData = null;
let soundOn = loadSoundPref();

function loadCodexData() {
  if (!_codexData) {
    _codexData = import('./data/codex.js')
      .then((m) => m.TACTIC_CODEX)
      .catch((err) => {
        _codexData = null;
        throw err;
      });
  }
  return _codexData;
}

function loadEngine() {
  if (!_engineBundle) {
    _engineBundle = Promise.all([import('./engine/expr.js'), import('./engine/tactics.js')])
      .then(([expr, tactics]) => ({ ...expr, ...tactics }))
      .catch((err) => {
        _engineBundle = null;
        throw err;
      });
  }
  return _engineBundle;
}

function loadArcadeGen() {
  if (!_arcadeMod) {
    _arcadeMod = import('./data/arcade.js').catch((err) => {
      _arcadeMod = null;
      throw err;
    });
  }
  return _arcadeMod;
}

function loadConfetti() {
  if (!_confettiMod) {
    _confettiMod = import('./utils/confetti.js').catch((err) => {
      _confettiMod = null;
      throw err;
    });
  }
  return _confettiMod;
}

function playSfx(kind) {
  if (!soundOn) return;
  if (!_audioMod) {
    _audioMod = import('./utils/audio.js')
      .then((mod) => {
        mod.setSoundEnabled(soundOn);
        return mod;
      })
      .catch(() => {
        _audioMod = null;
        return null;
      });
  }
  _audioMod.then((mod) => {
    if (!mod || !soundOn) return;
    if (kind === 'step') mod.playStepSound();
    else if (kind === 'error') mod.playErrorSound();
    else if (kind === 'victory') mod.playVictorySound();
    else mod.playClickSound();
  });
}

/**
 * Lightweight zero-parser initial proof state for instant 0ms boot without bundling expr.js.
 * Upgraded seamlessly to AST proof state when the first tactic executes.
 */
function createLightweightState(level) {
  return {
    isLightweight: true,
    levelRef: level,
    goals: [
      {
        id: 'g0',
        label: null,
        hypotheses: (level.hypotheses || []).map((h) => ({
          name: h.name,
          typeStr: h.type,
          isTypeParam: Boolean(h.isTypeParam),
        })),
        targetStr: level.target,
      },
    ],
    history: [],
    completed: false,
    allowedTactics: level.allowedTactics || null,
  };
}

let _cachedFormatExpr = null;

function displayGoalType(exprOrObj) {
  if (typeof exprOrObj === 'string') return exprOrObj;
  if (_cachedFormatExpr) return _cachedFormatExpr(exprOrObj);
  return String(exprOrObj ?? '');
}

/* ===================== SAFE ESCAPING & HIGHLIGHTING ===================== */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripBackticks(text) {
  return String(text ?? '').replace(/`/g, '');
}

function renderInlineCode(text) {
  const safe = escapeHtml(text);
  return safe.replace(/`([^`]+)`/g, '<code>$1</code>');
}

// Longest-first alternation so &&& and ||| highlight cleanly!
const OP_REGEX = /(&amp;&amp;&amp;|&amp;&amp;|\|\|\||\|\||\^\^\^|:=|→|↔|←|∧|∨|¬|≤|≥|≠|∀|∃)/g;

function highlightLeanHeader(header) {
  const safe = escapeHtml(header);
  return safe
    .replace(/\b(theorem|by|def|import|let|have|with)\b/g, '<span class="tok-kw">$1</span>')
    .replace(/\b(Prop|Nat|Int|String|Bool|BitVec)\b/g, '<span class="tok-type">$1</span>')
    .replace(OP_REGEX, '<span class="tok-op">$1</span>');
}

function highlightLeanExpr(exprStr) {
  const safe = escapeHtml(exprStr);
  return safe
    .replace(/\b(Prop|Nat|Int|String|Bool|BitVec|True|False)\b/g, '<span class="tok-type">$1</span>')
    .replace(OP_REGEX, '<span class="tok-op">$1</span>');
}

/* ===================== APP STATE ===================== */

const i18n = createI18n();
const progress = loadProgress();
let currentTheme = loadTheme();

let activeMode = 'campaign'; // 'campaign' | 'arcade' | 'codex'
let currentLevelId = LEVELS.some((l) => l.id === progress.lastLevelId) ? progress.lastLevelId : LEVELS[0].id;
let selectedMapWorldId = (LEVELS.find((l) => l.id === currentLevelId) || LEVELS[0]).worldId;
let proofState = createLightweightState(LEVELS.find((l) => l.id === currentLevelId) || LEVELS[0]);
let undoStack = [];
let hintStage = 0;
let feedback = null; // { kind: 'error' | 'hint' | 'info', text: string }
let lastMorphSeq = 0;
let campaignEpoch = 0;
let campaignRenderGen = 0;
let isRunningCampaignTactic = false;
let codexQuery = '';
let codexMounted = false;
let deferredInstallPrompt = null;
let aboutRenderedLang = 'ja'; // index.html pre-renders all 4 Japanese FAQs!

const arcade = {
  status: 'idle', // 'idle' | 'playing' | 'over'
  sessionId: 0,
  isRunningTactic: false,
  zen: false,
  timeLeft: 60,
  timerId: null,
  score: 0,
  combo: 0,
  maxCombo: 0,
  solved: 0,
  puzzle: null,
  proofState: null,
  feedback: null,
  morphSeq: 0,
};

/* ===================== DOM REFERENCES ===================== */

const els = {
  confetti: document.getElementById('confetti-canvas'),
  skipLink: document.getElementById('skip-link'),
  brandTitle: document.getElementById('brand-title'),
  brandSub: document.getElementById('brand-sub'),
  modeTabs: document.getElementById('mode-tabs'),
  tabCampaign: document.getElementById('tab-campaign'),
  tabArcade: document.getElementById('tab-arcade'),
  tabCodex: document.getElementById('tab-codex'),
  langTrigger: document.getElementById('lang-trigger'),
  langCurrentLabel: document.getElementById('lang-current-label'),
  langMenu: document.getElementById('lang-menu'),
  soundToggle: document.getElementById('sound-toggle'),
  themeToggle: document.getElementById('theme-toggle'),
  fullscreenToggle: document.getElementById('fullscreen-toggle'),
  installBtn: document.getElementById('install-pwa-btn'),
  installBtnText: document.getElementById('install-pwa-text'),
  viewCampaign: document.getElementById('view-campaign'),
  viewArcade: document.getElementById('view-arcade'),
  viewCodex: document.getElementById('view-codex'),
  aboutSection: document.getElementById('about-section'),
  footerNote: document.getElementById('footer-note'),
  footerLlmsLink: document.getElementById('footer-llms-link'),
  liveRegion: document.getElementById('a11y-live-region'),
};

function announce(message) {
  if (!els.liveRegion) return;
  const clean = stripBackticks(message);
  els.liveRegion.textContent = '';
  window.setTimeout(() => {
    els.liveRegion.textContent = clean;
  }, 20);
}

/* ===================== THEME & FULLSCREEN ===================== */

function applyTheme(theme, persist = true) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  if (document.documentElement.getAttribute('data-theme') !== currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
  if (persist) saveTheme(currentTheme);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const color = currentTheme === 'light' ? '#ffffff' : '#121a23';
    if (metaTheme.getAttribute('content') !== color) metaTheme.setAttribute('content', color);
  }
  const statusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (statusBar) {
    const style = currentTheme === 'light' ? 'default' : 'black-translucent';
    if (statusBar.getAttribute('content') !== style) statusBar.setAttribute('content', style);
  }
  updateHeaderButtonLabels();
}

function supportsFullscreen() {
  const isStandaloneFs =
    window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches;
  if (isStandaloneFs) return false;
  return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
}

function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

async function toggleFullscreen() {
  if (!supportsFullscreen()) return;
  try {
    if (isFullscreen()) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    } else {
      const root = document.documentElement;
      if (root.requestFullscreen) await root.requestFullscreen();
      else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
    }
  } catch {
    // Fullscreen blocked or unsupported
  }
  updateHeaderButtonLabels();
}

/* ===================== CAMPAIGN LOGIC ===================== */

function getCurrentLevel() {
  return LEVELS.find((l) => l.id === currentLevelId) || LEVELS[0];
}

function loadLevel(levelId, silent = false) {
  campaignEpoch += 1;
  isRunningCampaignTactic = false;
  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  currentLevelId = level.id;
  selectedMapWorldId = level.worldId;
  progress.lastLevelId = level.id;
  saveProgress(progress);

  proofState = createLightweightState(level);
  undoStack = [];
  hintStage = 0;
  feedback = null;
  lastMorphSeq = 0;

  if (!silent) playSfx('click');
  renderCampaign();
}

function formatError(res) {
  return i18n.t(`errors.${res.errorCode}`, res.errorArgs || {});
}

async function runCampaignTactic(rawInput, { fromInput = false } = {}) {
  if (isRunningCampaignTactic || !proofState || proofState.completed) return;
  isRunningCampaignTactic = true;
  const epoch = campaignEpoch;
  const level = getCurrentLevel();

  try {
    const engine = await loadEngine();
    _cachedFormatExpr = engine.formatExpr;
    if (epoch !== campaignEpoch || activeMode !== 'campaign') return;

    const currentAstState = proofState.isLightweight ? engine.createProofState(level) : proofState;
    const res = engine.applyTactic(currentAstState, rawInput);
    if (epoch !== campaignEpoch) return;

    if (!res.ok) {
      playSfx('error');
      feedback = { kind: 'error', text: formatError(res) };
      announce(feedback.text);
      renderCampaign({ preserveInputValue: fromInput ? rawInput : '', refocusInput: fromInput });
      return;
    }

    undoStack.push(currentAstState);
    proofState = res.state;
    feedback = null;
    lastMorphSeq += 1;

    if (proofState.completed) {
      const steps = proofState.history.length;
      const stars = steps <= level.par && hintStage === 0 ? 3 : steps <= level.par + 2 && hintStage <= 1 ? 2 : 1;
      const prev = progress.completed[level.id];
      progress.completed[level.id] = {
        stars: Math.max(stars, prev ? prev.stars : 0),
        bestSteps: prev ? Math.min(steps, prev.bestSteps) : steps,
      };
      saveProgress(progress);
      playSfx('victory');
      loadConfetti()
        .then(({ launchCelebration }) => launchCelebration(els.confetti))
        .catch(() => {});
      announce(i18n.t('workbench.allGoalsDone'));
      renderCampaign({ focusVictoryBtn: true });
    } else {
      playSfx('step');
      announce(res.scriptLine);
      renderCampaign({ refocusInput: fromInput });
    }
  } catch {
    if (epoch !== campaignEpoch) return;
    playSfx('error');
    feedback = { kind: 'error', text: i18n.t('errors.load_failed') };
    announce(feedback.text);
    renderCampaign({ preserveInputValue: fromInput ? rawInput : '', refocusInput: fromInput });
  } finally {
    if (epoch === campaignEpoch) isRunningCampaignTactic = false;
  }
}

function undoCampaignStep() {
  if (undoStack.length === 0 || isRunningCampaignTactic) return;
  proofState = undoStack.pop();
  feedback = null;
  lastMorphSeq += 1;
  playSfx('click');
  renderCampaign({ focusId: 'btn-undo' });
}

function showCampaignHint() {
  const level = getCurrentLevel();
  hintStage = Math.min(hintStage + 1, 2);
  if (hintStage === 1) {
    feedback = {
      kind: 'hint',
      text: `${i18n.t('workbench.hintPrefix')} ${i18n.t(`levels.${level.id}.hint`)}`,
    };
  } else {
    // Only suggest canonical solution step if player's history matches canonical prefix!
    const matchesCanonical = proofState.history.every(
      (h, idx) => level.solution[idx] && h.scriptLine === level.solution[idx]
    );
    if (matchesCanonical && proofState.history.length < level.solution.length) {
      const nextTactic = level.solution[proofState.history.length];
      feedback = {
        kind: 'hint',
        text: `${i18n.t('workbench.exactHintPrefix')} \`${nextTactic}\``,
      };
    } else {
      feedback = {
        kind: 'hint',
        text: `${i18n.t('workbench.hintPrefix')} ${i18n.t('workbench.divergedHint')}`,
      };
    }
  }
  playSfx('click');
  announce(feedback.text);
  renderCampaign({ focusId: 'btn-hint' });
}

/* ===================== ARCADE LOGIC ===================== */

function stopArcadeTimer() {
  if (arcade.timerId !== null) {
    window.clearInterval(arcade.timerId);
    arcade.timerId = null;
  }
}

async function loadNextArcadePuzzle(sessionId) {
  const { generateArcadePuzzle } = await loadArcadeGen();
  if (sessionId !== arcade.sessionId) return false;
  arcade.puzzle = generateArcadePuzzle(arcade.combo);
  arcade.proofState = createLightweightState(arcade.puzzle);
  arcade.feedback = null;
  arcade.morphSeq += 1;
  return true;
}

async function startArcade(zen = false) {
  stopArcadeTimer();
  const sessionId = ++arcade.sessionId;
  arcade.isRunningTactic = false;
  arcade.status = 'playing';
  arcade.zen = zen;
  arcade.timeLeft = 60;
  arcade.score = 0;
  arcade.combo = 0;
  arcade.maxCombo = 0;
  arcade.solved = 0;
  arcade.morphSeq = 0;

  try {
    const ok = await loadNextArcadePuzzle(sessionId);
    if (!ok || sessionId !== arcade.sessionId || activeMode !== 'arcade' || arcade.status !== 'playing') {
      return;
    }
    playSfx('click');

    if (!zen) {
      stopArcadeTimer(); // Guarantee single active timer
      arcade.timerId = window.setInterval(() => {
        if (sessionId !== arcade.sessionId || arcade.status !== 'playing') {
          stopArcadeTimer();
          return;
        }
        arcade.timeLeft -= 1;
        if (arcade.timeLeft <= 0) {
          arcade.timeLeft = 0;
          finishArcadeRun();
        } else {
          const timerEl = document.getElementById('arcade-timer-val');
          if (timerEl) {
            timerEl.textContent = i18n.t('arcade.secUnit', { n: arcade.timeLeft });
            timerEl.classList.toggle('timer-low', arcade.timeLeft <= 10);
          }
        }
      }, 1000);
    }
    renderArcade();
  } catch {
    if (sessionId !== arcade.sessionId) return;
    arcade.status = 'idle';
    arcade.feedback = { kind: 'error', text: i18n.t('errors.load_failed') };
    renderArcade();
  }
}

function finishArcadeRun() {
  arcade.sessionId += 1;
  stopArcadeTimer();
  arcade.isRunningTactic = false;
  arcade.status = 'over';
  if (arcade.score > progress.arcadeBestScore) {
    progress.arcadeBestScore = arcade.score;
  }
  if (arcade.maxCombo > progress.arcadeBestStreak) {
    progress.arcadeBestStreak = arcade.maxCombo;
  }
  saveProgress(progress);
  playSfx('victory');
  announce(`${i18n.t('arcade.runOverTitle')} ${i18n.t('arcade.score')}: ${arcade.score}`);
  renderArcade();
}

async function runArcadeTactic(rawInput, { fromInput = false } = {}) {
  if (arcade.status !== 'playing' || !arcade.proofState || arcade.isRunningTactic) return;
  arcade.isRunningTactic = true;
  const sessionId = arcade.sessionId;
  const puzzleId = arcade.puzzle?.id;

  try {
    const engine = await loadEngine();
    _cachedFormatExpr = engine.formatExpr;
    if (sessionId !== arcade.sessionId || arcade.status !== 'playing' || arcade.puzzle?.id !== puzzleId) {
      return;
    }

    const currentAstState = arcade.proofState.isLightweight
      ? engine.createProofState(arcade.puzzle)
      : arcade.proofState;
    const res = engine.applyTactic(currentAstState, rawInput);
    if (sessionId !== arcade.sessionId || arcade.status !== 'playing') return;

    if (!res.ok) {
      arcade.combo = 0;
      arcade.feedback = { kind: 'error', text: formatError(res) };
      playSfx('error');
      announce(arcade.feedback.text);
      renderArcade({ preserveInputValue: fromInput ? rawInput : '', refocusInput: fromInput });
      return;
    }

    arcade.proofState = res.state;
    arcade.feedback = null;
    arcade.morphSeq += 1;

    if (arcade.proofState.completed) {
      arcade.combo += 1;
      arcade.maxCombo = Math.max(arcade.maxCombo, arcade.combo);
      arcade.solved += 1;
      const mult = Math.min(arcade.combo, 10);
      arcade.score += 100 * mult * arcade.puzzle.tier;
      if (!arcade.zen) {
        arcade.timeLeft = Math.min(arcade.timeLeft + 3, 99);
      }
      if (arcade.score > progress.arcadeBestScore) {
        progress.arcadeBestScore = arcade.score;
        saveProgress(progress);
      }
      playSfx('victory');
      announce(i18n.t('workbench.allGoalsDone'));
      const ok = await loadNextArcadePuzzle(sessionId);
      if (!ok || sessionId !== arcade.sessionId || arcade.status !== 'playing') return;
      renderArcade({ refocusInput: fromInput });
    } else {
      playSfx('step');
      announce(res.scriptLine);
      renderArcade({ refocusInput: fromInput });
    }
  } catch {
    if (sessionId !== arcade.sessionId) return;
    arcade.feedback = { kind: 'error', text: i18n.t('errors.load_failed') };
    announce(arcade.feedback.text);
    renderArcade({ preserveInputValue: fromInput ? rawInput : '', refocusInput: fromInput });
  } finally {
    if (sessionId === arcade.sessionId) arcade.isRunningTactic = false;
  }
}

function computeArcadeRank(score) {
  if (score >= 4500) return 'S';
  if (score >= 2500) return 'A';
  if (score >= 1000) return 'B';
  return 'C';
}

/* ===================== RENDERING ===================== */

let langMenuRenderedLang = null;

function renderLangMenu() {
  if (langMenuRenderedLang === i18n.lang) return;
  langMenuRenderedLang = i18n.lang;
  els.langMenu.innerHTML = i18n.languages
    .map(
      (l) => `
      <li role="presentation">
        <button
          type="button"
          class="lang-option"
          role="option"
          data-lang="${l.code}"
          aria-selected="${l.code === i18n.lang ? 'true' : 'false'}"
        >
          <span>${escapeHtml(l.label)}</span>
          <span class="lang-code-tag">${escapeHtml(l.short)}</span>
        </button>
      </li>`
    )
    .join('');
}

function renderHeader() {
  if (els.skipLink) els.skipLink.textContent = i18n.t('nav.skipToMain');
  els.brandTitle.textContent = i18n.t('hero.appTitle');
  els.brandSub.textContent = i18n.t('hero.subtitle');

  if (els.modeTabs) els.modeTabs.setAttribute('aria-label', i18n.t('nav.modesLabel'));
  els.tabCampaign.textContent = i18n.t('nav.campaign');
  els.tabArcade.textContent = i18n.t('nav.arcade');
  els.tabCodex.textContent = i18n.t('nav.codex');

  const tabs = [
    [els.tabCampaign, 'campaign'],
    [els.tabArcade, 'arcade'],
    [els.tabCodex, 'codex'],
  ];
  for (const [el, mode] of tabs) {
    const selected = activeMode === mode;
    el.setAttribute('aria-selected', String(selected));
    el.setAttribute('tabindex', selected ? '0' : '-1');
  }

  els.viewCampaign.hidden = activeMode !== 'campaign';
  els.viewArcade.hidden = activeMode !== 'arcade';
  els.viewCodex.hidden = activeMode !== 'codex';

  const curLangObj = i18n.languages.find((l) => l.code === i18n.lang) || i18n.languages[0];
  els.langCurrentLabel.textContent = curLangObj.label;
  els.langTrigger.setAttribute('aria-label', `${i18n.t('nav.language')}: ${curLangObj.label}`);
  els.langMenu.setAttribute('aria-label', i18n.t('nav.language'));
  if (!els.langMenu.hidden) renderLangMenu();

  els.installBtnText.textContent = i18n.t('nav.installPwa');
  updateHeaderButtonLabels();
}

let lastIconTheme = 'dark';
let lastIconSound = true;
let lastIconFs = false;

function updateHeaderButtonLabels() {
  const themeLabel = currentTheme === 'dark' ? i18n.t('nav.themeLight') : i18n.t('nav.themeDark');
  els.themeToggle.setAttribute('aria-label', themeLabel);
  els.themeToggle.setAttribute('title', themeLabel);
  els.themeToggle.setAttribute('aria-pressed', String(currentTheme === 'light'));
  if (lastIconTheme !== currentTheme) {
    lastIconTheme = currentTheme;
    els.themeToggle.innerHTML =
      currentTheme === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  const soundLabel = i18n.t('nav.soundLabel');
  els.soundToggle.setAttribute('aria-label', soundLabel);
  els.soundToggle.setAttribute('title', soundLabel);
  els.soundToggle.setAttribute('aria-pressed', String(soundOn));
  if (lastIconSound !== soundOn) {
    lastIconSound = soundOn;
    els.soundToggle.innerHTML = soundOn
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  const fsSupported = supportsFullscreen();
  els.fullscreenToggle.hidden = !fsSupported;
  if (fsSupported) {
    const fs = isFullscreen();
    const fsLabel = fs ? i18n.t('nav.fullscreenExit') : i18n.t('nav.fullscreenEnter');
    els.fullscreenToggle.setAttribute('aria-label', fsLabel);
    els.fullscreenToggle.setAttribute('title', fsLabel);
    els.fullscreenToggle.setAttribute('aria-pressed', String(fs));
    if (lastIconFs !== fs) {
      lastIconFs = fs;
      els.fullscreenToggle.innerHTML = fs
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    }
  }
}

function renderGoalInfoView(state, { isCampaign = true, level = null, animateMorph = false } = {}) {
  const goalCount = state.goals.length;
  const badgeText = state.completed
    ? i18n.t('workbench.allGoalsDone')
    : goalCount === 1
      ? i18n.t('workbench.oneGoal')
      : i18n.t('workbench.goalsCount', { n: goalCount });

  if (state.completed && isCampaign && level) {
    const rec = progress.completed[level.id] || { stars: 3 };
    const safeStars = Math.max(1, Math.min(3, Math.trunc(Number(rec.stars) || 3)));
    const starsStr = '★'.repeat(safeStars) + '☆'.repeat(3 - safeStars);
    const nextIdx = LEVELS.findIndex((l) => l.id === level.id) + 1;
    const hasNext = nextIdx < LEVELS.length;
    const allSolved = Object.keys(progress.completed).length === LEVELS.length;

    return `
      <div class="victory-banner">
        <div class="victory-top">
          <p class="victory-title">${escapeHtml(i18n.t('workbench.allGoalsDone'))}</p>
          <div class="victory-stars" aria-label="${escapeHtml(i18n.t('hero.starsLabel'))}: ${safeStars} / 3">${starsStr}</div>
        </div>
        ${
          allSolved && !hasNext
            ? `<p class="stage-desc"><strong>${escapeHtml(i18n.t('workbench.campaignClearTitle'))}</strong> ${escapeHtml(
                i18n.t('workbench.campaignClearBody')
              )}</p>`
            : ''
        }
        <div class="victory-actions">
          ${
            hasNext
              ? `<button type="button" class="btn-success" id="btn-next-level">${escapeHtml(i18n.t('workbench.nextLevel'))}</button>`
              : `<button type="button" class="btn-success" id="btn-go-arcade">${escapeHtml(i18n.t('workbench.tryArcade'))}</button>`
          }
          <button type="button" class="btn-secondary" id="btn-copy-lean-win">${escapeHtml(i18n.t('workbench.copyLean'))}</button>
          <button type="button" class="btn-secondary" id="btn-replay-level">${escapeHtml(i18n.t('workbench.replayLevel'))}</button>
        </div>
      </div>`;
  }

  const activeGoal = state.goals[0];
  if (!activeGoal) return '';

  const goalTabsHtml =
    state.goals.length > 1
      ? `<div class="goal-tabs" aria-label="${escapeHtml(badgeText)}">
          ${state.goals
            .map((g, idx) => {
              const label = g.label ? `${i18n.t('workbench.caseLabel')} ${g.label}` : `#${idx + 1}`;
              return `<span class="goal-tab-chip ${idx === 0 ? 'active' : ''}">${escapeHtml(label)}</span>`;
            })
            .join('')}
        </div>`
      : '';

  const hypsHtml =
    activeGoal.hypotheses.length > 0
      ? `<div class="hyp-list">
          ${activeGoal.hypotheses
            .map((h) => {
              const typeText = h.typeStr ?? displayGoalType(h.type);
              return `
              <button
                type="button"
                class="hyp-chip ${h.isTypeParam ? 'type-param' : ''}"
                data-insert-ident="${escapeHtml(h.name)}"
                data-type-param="${h.isTypeParam ? '1' : '0'}"
                title="${escapeHtml(h.name)} : ${escapeHtml(typeText)}"
              >
                <span class="hyp-name">${escapeHtml(h.name)}</span>
                <span class="hyp-colon">:</span>
                <span class="hyp-type">${highlightLeanExpr(typeText)}</span>
              </button>`;
            })
            .join('')}
        </div>`
      : `<p class="empty-hyp">${escapeHtml(i18n.t('workbench.noContext'))}</p>`;

  const targetFormatted = activeGoal.targetStr ?? displayGoalType(activeGoal.target);

  return `
    ${goalTabsHtml}
    <div class="context-section">
      <span class="section-micro-label">${escapeHtml(i18n.t('workbench.contextLabel'))}</span>
      ${hypsHtml}
    </div>
    <div class="context-section">
      <span class="section-micro-label">${escapeHtml(i18n.t('workbench.targetLabel'))}</span>
      <div class="turnstile-box${animateMorph ? ' anim-morph' : ''}">
        <span class="turnstile-symbol" aria-hidden="true">⊢</span>
        <span>${highlightLeanExpr(targetFormatted)}</span>
      </div>
    </div>`;
}

function renderCampaign(opts = {}) {
  const level = getCurrentLevel();
  const world = WORLDS.find((w) => w.id === level.worldId) || WORLDS[0];
  const worldLevelNum = LEVELS.filter((l) => l.worldId === world.id).findIndex((l) => l.id === level.id) + 1;
  const totalSolved = Object.keys(progress.completed).length;
  const totalStars = Object.values(progress.completed).reduce((acc, v) => acc + Math.trunc(Number(v?.stars) || 0), 0);

  const badgeText = proofState.completed
    ? i18n.t('workbench.allGoalsDone')
    : proofState.goals.length === 1
      ? i18n.t('workbench.oneGoal')
      : i18n.t('workbench.goalsCount', { n: proofState.goals.length });

  const buildAsideHtml = () => {
    const stepCount = proofState.history.length;
    const stepsLabel =
      stepCount === 1
        ? i18n.t('workbench.stepSingular', { n: 1 })
        : i18n.t('workbench.stepsUsed', { n: stepCount });

    const scriptLines = [
      `<div class="script-line"><span class="line-num">1</span><span>${highlightLeanHeader(level.leanHeader)}</span></div>`,
      ...proofState.history.map(
        (step, idx) =>
          `<div class="script-line"><span class="line-num">${idx + 2}</span><span>  <span class="tok-kw">${escapeHtml(
            step.scriptLine
          )}</span></span></div>`
      ),
      ...(proofState.completed
        ? [
            `<div class="script-line"><span class="line-num">${proofState.history.length + 2}</span><span class="tok-type">  -- ${escapeHtml(
              i18n.t('workbench.allGoalsDone')
            )}</span></div>`,
          ]
        : []),
    ].join('');

    const mapWorld = WORLDS.find((w) => w.id === selectedMapWorldId) || world;
    const mapLevels = LEVELS.filter((l) => l.worldId === mapWorld.id);
    const worldMapHtml = `
    <div class="world-tabs-row" role="group" aria-label="${escapeHtml(i18n.t('nav.levelsDrawer'))}">
      ${WORLDS.map(
        (w) => `
        <button
          type="button"
          class="world-tab-btn"
          data-map-world="${w.id}"
          aria-pressed="${w.id === mapWorld.id ? 'true' : 'false'}"
          aria-label="W${w.num} ${escapeHtml(i18n.t(`worlds.${w.id}.title`))}"
        >
          <span>W${w.num}</span>
        </button>`
      ).join('')}
    </div>
    <div class="world-active-info">
      <div class="world-active-title">${escapeHtml(mapWorld.icon)} ${escapeHtml(
      i18n.t('codex.worldTag', { w: mapWorld.num })
    )} · ${escapeHtml(i18n.t(`worlds.${mapWorld.id}.title`))}</div>
      <div class="world-active-desc">${escapeHtml(i18n.t(`worlds.${mapWorld.id}.desc`))}</div>
    </div>
    <div class="world-levels-row">
      ${mapLevels
        .map((l, idx) => {
          const rec = progress.completed[l.id];
          const isAct = l.id === level.id;
          const safeStars = rec ? Math.max(1, Math.min(3, Math.trunc(Number(rec.stars) || 1))) : 0;
          const stars = safeStars ? '★'.repeat(safeStars) : '···';
          const lvlTitle = i18n.t(`levels.${l.id}.title`);
          return `
            <button
              type="button"
              class="level-tile ${isAct ? 'active' : ''} ${rec ? 'solved' : ''}"
              data-level-id="${l.id}"
              aria-current="${isAct ? 'page' : 'false'}"
            >
              <span class="level-tile-top">
                <span>${mapWorld.num}-${idx + 1}</span>
                <span class="tile-stars" aria-hidden="true">${stars}</span>
              </span>
              <span class="level-tile-name">${escapeHtml(lvlTitle)}</span>
            </button>`;
        })
        .join('')}
    </div>`;

    return `
        <section class="panel" aria-labelledby="script-heading">
          <div class="panel-header">
            <h3 class="panel-title" id="script-heading">${escapeHtml(i18n.t('workbench.scriptTitle'))}</h3>
            <span class="panel-badge">${escapeHtml(stepsLabel)} · ${escapeHtml(
      i18n.t('workbench.parSteps', { par: level.par })
    )}</span>
          </div>
          <div class="script-code" role="region" aria-label="${escapeHtml(i18n.t('workbench.scriptTitle'))}">
            ${scriptLines}
          </div>
          <div class="script-toolbar">
            <button type="button" class="btn-secondary" id="btn-undo" ${undoStack.length === 0 ? 'disabled' : ''}>
              ${escapeHtml(i18n.t('workbench.undo'))}
            </button>
            <button type="button" class="btn-secondary" id="btn-reset" ${proofState.history.length === 0 ? 'disabled' : ''}>
              ${escapeHtml(i18n.t('workbench.reset'))}
            </button>
            <button type="button" class="btn-secondary" id="btn-hint" ${proofState.completed ? 'disabled' : ''}>
              ${escapeHtml(i18n.t('workbench.hint'))}
            </button>
            <button type="button" class="btn-secondary" id="btn-copy-lean">
              ${escapeHtml(i18n.t('workbench.copyLean'))}
            </button>
          </div>
        </section>

        <section class="panel" aria-labelledby="world-map-heading">
          <div class="panel-header">
            <h3 class="panel-title" id="world-map-heading">${escapeHtml(i18n.t('nav.levelsDrawer'))}</h3>
            <span class="panel-badge">${totalSolved}/${LEVELS.length}</span>
          </div>
          <div class="world-nav-body">
            ${worldMapHtml}
          </div>
        </section>`;
  };

  const buildControlsHtml = () => `
          <span class="section-micro-label">${escapeHtml(i18n.t('workbench.deckTitle'))}</span>
          <div class="tactic-deck">
            ${level.deck
              .map(
                (tactic, idx) => `
                <button
                  type="button"
                  class="tactic-card"
                  data-campaign-tactic="${escapeHtml(tactic)}"
                  ${proofState.completed ? 'disabled' : ''}
                >
                  <span class="tactic-key" aria-hidden="true">${idx + 1}</span>
                  <span>${escapeHtml(tactic)}</span>
                </button>`
              )
              .join('')}
          </div>

          <form class="terminal-form" id="campaign-terminal-form" autocomplete="off">
            <label class="sr-only" for="campaign-tactic-input">${escapeHtml(i18n.t('workbench.terminalPlaceholder'))}</label>
            <div class="terminal-input-wrap">
              <span class="terminal-prompt" aria-hidden="true">›</span>
              <input
                type="text"
                id="campaign-tactic-input"
                class="terminal-input"
                value="${escapeHtml(opts.preserveInputValue || '')}"
                placeholder="${escapeHtml(i18n.t('workbench.terminalPlaceholder'))}"
                spellcheck="false"
                autocapitalize="off"
                ${proofState.completed ? 'disabled' : ''}
              />
            </div>
            <button type="submit" class="btn-primary" ${proofState.completed ? 'disabled' : ''}>
              ${escapeHtml(i18n.t('workbench.runTactic'))}
            </button>
          </form>`;

  const renderGen = ++campaignRenderGen;

  els.viewCampaign.innerHTML = `
    <div class="stage-bar">
      <div class="stage-meta">
        <div class="stage-kicker">
          <span>${escapeHtml(i18n.t('workbench.worldBadge', { w: world.num, l: worldLevelNum }))}</span>
          <span>·</span>
          <span>${escapeHtml(i18n.t(`worlds.${world.id}.title`))}</span>
        </div>
        <h2 class="stage-heading">${escapeHtml(i18n.t(`levels.${level.id}.title`))}</h2>
        <p class="stage-desc">${renderInlineCode(i18n.t(`levels.${level.id}.desc`))}</p>
      </div>
      <div class="stage-actions">
        <span class="progress-pill">
          <span>${escapeHtml(i18n.t('hero.progress', { done: totalSolved, total: LEVELS.length }))}</span>
        </span>
        <span class="progress-pill" aria-label="${escapeHtml(i18n.t('hero.starsLabel'))}: ${escapeHtml(totalStars)} / ${LEVELS.length * 3}">
          <span class="star-accent" aria-hidden="true">★</span>
          <span>${escapeHtml(totalStars)} / ${LEVELS.length * 3}</span>
        </span>
      </div>
    </div>

    <div class="workbench-grid">
      <section class="panel" aria-labelledby="infoview-heading">
        <div class="panel-header">
          <h3 class="panel-title" id="infoview-heading">${escapeHtml(i18n.t('workbench.infoviewTitle'))}</h3>
          <span class="panel-badge ${proofState.completed ? 'done' : ''}">${escapeHtml(badgeText)}</span>
        </div>

        <div class="theorem-block" aria-label="${escapeHtml(i18n.t('workbench.theoremLabel'))}">
          ${highlightLeanHeader(level.leanHeader)}
        </div>

        <div class="infoview-body">
          ${renderGoalInfoView(proofState, { isCampaign: true, level, animateMorph: lastMorphSeq > 0 })}
          <div class="feedback-strip ${feedback ? feedback.kind : ''}" ${feedback ? '' : 'hidden'}>
            ${feedback ? renderInlineCode(feedback.text) : ''}
          </div>
        </div>

        <div class="controls-section" id="campaign-controls">
          ${buildControlsHtml()}
        </div>
      </section>

      <aside class="right-stack" id="campaign-aside">
        ${opts.deferAside ? '' : buildAsideHtml()}
      </aside>
    </div>
  `;

  if (opts.deferAside) {
    window.setTimeout(() => {
      if (renderGen !== campaignRenderGen) return;
      const asideEl = document.getElementById('campaign-aside');
      if (asideEl && asideEl.childElementCount === 0) {
        asideEl.innerHTML = buildAsideHtml();
      }
    }, 0);
  }

  // Restore focus cleanly after DOM update
  if (opts.focusVictoryBtn) {
    (document.getElementById('btn-next-level') || document.getElementById('btn-go-arcade'))?.focus();
  } else if (opts.refocusInput) {
    const inp = document.getElementById('campaign-tactic-input');
    if (inp && !inp.disabled) {
      inp.focus();
      const len = inp.value.length;
      inp.setSelectionRange(len, len);
    }
  } else if (opts.focusSelector) {
    els.viewCampaign.querySelector(opts.focusSelector)?.focus();
  } else if (opts.focusId) {
    const el = document.getElementById(opts.focusId);
    if (el && !el.disabled) el.focus();
  }
}

function handleCopyLean(btn) {
  const level = getCurrentLevel();
  const code = buildLeanExport(level, proofState.history);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(code)
      .then(() => {
        if (btn._copyTimer) window.clearTimeout(btn._copyTimer);
        btn.textContent = i18n.t('workbench.copied');
        playSfx('click');
        btn._copyTimer = window.setTimeout(() => {
          btn.textContent = i18n.t('workbench.copyLean');
          btn._copyTimer = null;
        }, 1500);
      })
      .catch(() => {
        feedback = { kind: 'info', text: code };
        renderCampaign();
      });
  } else {
    feedback = { kind: 'info', text: code };
    renderCampaign();
  }
}

function renderArcade(opts = {}) {
  const rank = computeArcadeRank(arcade.score);

  let bodyHtml = '';
  if (arcade.status === 'idle') {
    bodyHtml = `
      <div class="arcade-idle-box">
        <h2 class="stage-heading">${escapeHtml(i18n.t('arcade.title'))}</h2>
        <p class="stage-desc">${escapeHtml(i18n.t('arcade.subtitle'))}</p>
        <div class="feedback-strip ${arcade.feedback ? arcade.feedback.kind : ''}" ${arcade.feedback ? '' : 'hidden'}>
          ${arcade.feedback ? renderInlineCode(arcade.feedback.text) : ''}
        </div>
        <div class="victory-actions">
          <button type="button" class="btn-primary" id="btn-start-blitz">${escapeHtml(i18n.t('arcade.startBtn'))}</button>
          <button type="button" class="btn-secondary" id="btn-start-zen">${escapeHtml(i18n.t('arcade.zenBtn'))}</button>
        </div>
      </div>`;
  } else if (arcade.status === 'over') {
    bodyHtml = `
      <div class="arcade-idle-box">
        <div class="rank-badge" aria-label="${escapeHtml(i18n.t('arcade.rankLabel'))}: ${rank}">${rank}</div>
        <h2 class="stage-heading">${escapeHtml(i18n.t('arcade.runOverTitle'))}</h2>
        <p class="stage-desc">${escapeHtml(i18n.t('arcade.score'))}: <strong>${arcade.score}</strong> · ${escapeHtml(
      i18n.t('arcade.solved')
    )}: <strong>${arcade.solved}</strong> · ${escapeHtml(i18n.t('arcade.combo'))}: <strong>x${arcade.maxCombo}</strong></p>
        <div class="victory-actions">
          <button type="button" class="btn-primary" id="btn-play-again">${escapeHtml(i18n.t('arcade.playAgain'))}</button>
          <button type="button" class="btn-secondary" id="btn-start-zen">${escapeHtml(i18n.t('arcade.zenBtn'))}</button>
        </div>
      </div>`;
  } else {
    const p = arcade.puzzle;
    bodyHtml = `
      <section class="panel arcade-stage" aria-labelledby="arcade-goal-heading">
        <div class="panel-header">
          <h3 class="panel-title" id="arcade-goal-heading">${escapeHtml(i18n.t('workbench.infoviewTitle'))}</h3>
          <span class="panel-badge">${escapeHtml(i18n.t('arcade.tierLabel', { t: p.tier }))}</span>
        </div>
        <div class="theorem-block">${highlightLeanHeader(p.leanHeader)}</div>
        <div class="infoview-body">
          ${renderGoalInfoView(arcade.proofState, { isCampaign: false, animateMorph: arcade.morphSeq > 0 })}
          <div class="feedback-strip ${arcade.feedback ? arcade.feedback.kind : ''}" ${arcade.feedback ? '' : 'hidden'}>
            ${arcade.feedback ? renderInlineCode(arcade.feedback.text) : ''}
          </div>
        </div>
        <div class="controls-section">
          <div class="tactic-deck">
            ${p.deck
              .map(
                (tactic, idx) => `
                <button type="button" class="tactic-card" data-arcade-tactic="${escapeHtml(tactic)}">
                  <span class="tactic-key" aria-hidden="true">${idx + 1}</span>
                  <span>${escapeHtml(tactic)}</span>
                </button>`
              )
              .join('')}
          </div>
          <form class="terminal-form" id="arcade-terminal-form" autocomplete="off">
            <label class="sr-only" for="arcade-tactic-input">${escapeHtml(i18n.t('workbench.terminalPlaceholder'))}</label>
            <div class="terminal-input-wrap">
              <span class="terminal-prompt" aria-hidden="true">›</span>
              <input
                type="text"
                id="arcade-tactic-input"
                class="terminal-input"
                value="${escapeHtml(opts.preserveInputValue || '')}"
                placeholder="${escapeHtml(i18n.t('workbench.terminalPlaceholder'))}"
                spellcheck="false"
                autocapitalize="off"
              />
            </div>
            <button type="submit" class="btn-primary">${escapeHtml(i18n.t('workbench.runTactic'))}</button>
            <button type="button" class="btn-secondary" id="btn-stop-arcade">${escapeHtml(i18n.t('arcade.stopBtn'))}</button>
          </form>
        </div>
      </section>`;
  }

  els.viewArcade.innerHTML = `
    <div class="arcade-stats-bar">
      <div class="stat-card">
        <div class="stat-label">${escapeHtml(i18n.t('arcade.timeLeft'))}</div>
        <div class="stat-value ${!arcade.zen && arcade.timeLeft <= 10 && arcade.status === 'playing' ? 'timer-low' : ''}" id="arcade-timer-val">
          ${arcade.zen ? escapeHtml(i18n.t('arcade.infinite')) : escapeHtml(i18n.t('arcade.secUnit', { n: arcade.timeLeft }))}
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${escapeHtml(i18n.t('arcade.score'))}</div>
        <div class="stat-value">${arcade.score}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${escapeHtml(i18n.t('arcade.combo'))}</div>
        <div class="stat-value ${arcade.combo >= 3 ? 'combo-hot' : ''}">x${arcade.combo}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${escapeHtml(i18n.t('arcade.bestScore'))}</div>
        <div class="stat-value">${progress.arcadeBestScore}</div>
      </div>
    </div>
    ${bodyHtml}
  `;

  if (opts.refocusInput) {
    const inp = document.getElementById('arcade-tactic-input');
    if (inp) {
      inp.focus();
      const len = inp.value.length;
      inp.setSelectionRange(len, len);
    }
  }
}

async function renderCodexGridOnly() {
  const grid = document.getElementById('codex-grid');
  if (!grid) return;
  let items;
  try {
    items = await loadCodexData();
  } catch {
    return;
  }
  const q = codexQuery.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!q) return true;
    const desc = i18n.t(`codexItems.${item.id}`).toLowerCase();
    return item.syntax.toLowerCase().includes(q) || item.id.includes(q) || desc.includes(q);
  });

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="codex-card">
        <div class="codex-card-head">
          <span class="codex-syntax">${escapeHtml(item.syntax)}</span>
          <span class="panel-badge">${escapeHtml(i18n.t('codex.worldTag', { w: item.world }))}</span>
        </div>
        <p class="codex-desc">${renderInlineCode(i18n.t(`codexItems.${item.id}`))}</p>
        <pre class="codex-example"><code>${highlightLeanHeader(item.example)}</code></pre>
      </article>`
    )
    .join('');
}

function renderCodex() {
  codexMounted = true;
  els.viewCodex.innerHTML = `
    <div class="codex-top">
      <div>
        <h2 class="stage-heading">${escapeHtml(i18n.t('codex.title'))}</h2>
        <p class="stage-desc">${escapeHtml(i18n.t('codex.subtitle'))}</p>
      </div>
      <label class="sr-only" for="codex-search-input">${escapeHtml(i18n.t('codex.searchPlaceholder'))}</label>
      <input
        type="search"
        id="codex-search-input"
        class="codex-search"
        value="${escapeHtml(codexQuery)}"
        placeholder="${escapeHtml(i18n.t('codex.searchPlaceholder'))}"
      />
    </div>
    <div id="codex-grid" class="codex-grid"></div>
    <div class="codex-links">
      <a class="ext-link" href="https://lean-lang.org/" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(i18n.t('codex.officialLink'))} ↗
      </a>
      <a class="ext-link" href="https://live.lean-lang.org/" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(i18n.t('codex.playgroundLink'))} ↗
      </a>
    </div>
  `;
  renderCodexGridOnly();

  // Bind input directly on persistent search input so CJK/Vietnamese IME composition is never broken!
  const searchInput = document.getElementById('codex-search-input');
  searchInput?.addEventListener('input', (e) => {
    codexQuery = e.target.value;
    renderCodexGridOnly();
  });
}

function renderAboutAndFooter(force = false) {
  if (!force && aboutRenderedLang === i18n.lang) return;
  aboutRenderedLang = i18n.lang;

  els.aboutSection.setAttribute('aria-label', i18n.t('about.sectionAria'));
  const faqs = i18n.get('about.faqs') || [];
  els.aboutSection.innerHTML = `
    <h2 class="about-heading">${escapeHtml(i18n.t('about.heading'))}</h2>
    <p class="about-lead">${escapeHtml(i18n.t('about.lead'))}</p>
    <div class="faq-list">
      ${faqs
        .map(
          (f, idx) => `
          <details class="faq-item" ${idx === 0 ? 'open' : ''}>
            <summary>${escapeHtml(f.q)}</summary>
            <p class="faq-answer">${escapeHtml(f.a)}</p>
          </details>`
        )
        .join('')}
    </div>
  `;
  els.footerNote.textContent = i18n.t('about.footerNote');
  els.footerLlmsLink.textContent = i18n.t('about.llmsLink');
}

function renderAll() {
  i18n.applyDocumentMeta();
  renderHeader();
  if (activeMode === 'campaign') renderCampaign();
  else if (activeMode === 'arcade') renderArcade();
  else renderCodex();
  renderAboutAndFooter();
}

function switchMode(mode) {
  if (activeMode === mode) return;
  if (activeMode === 'arcade') {
    arcade.sessionId += 1;
    stopArcadeTimer();
    if (arcade.status === 'playing') arcade.status = 'idle';
  }
  activeMode = mode;
  playSfx('click');
  renderHeader();
  if (activeMode === 'campaign') renderCampaign();
  else if (activeMode === 'arcade') renderArcade();
  else if (!codexMounted) renderCodex();
  else renderCodex();
}

/* ===================== DELEGATED VIEW LISTENERS ===================== */

function wireDelegatedViews() {
  // Campaign delegated clicks
  els.viewCampaign.addEventListener('click', (e) => {
    const tacticBtn = e.target.closest('[data-campaign-tactic]');
    if (tacticBtn) {
      runCampaignTactic(tacticBtn.dataset.campaignTactic);
      return;
    }
    const worldBtn = e.target.closest('[data-map-world]');
    if (worldBtn) {
      selectedMapWorldId = worldBtn.dataset.mapWorld;
      playSfx('click');
      renderCampaign({ focusSelector: `[data-map-world="${selectedMapWorldId}"]` });
      return;
    }
    const levelBtn = e.target.closest('[data-level-id]');
    if (levelBtn) {
      loadLevel(levelBtn.dataset.levelId);
      return;
    }
    const hypBtn = e.target.closest('[data-insert-ident]');
    if (hypBtn) {
      const inp = document.getElementById('campaign-tactic-input');
      if (!inp || inp.disabled) return;
      const ident = hypBtn.dataset.insertIdent;
      const isTypeParam = hypBtn.dataset.typeParam === '1';
      inp.value = inp.value.trim()
        ? `${inp.value.trim()} ${ident}`
        : isTypeParam
          ? ident
          : `exact ${ident}`;
      inp.focus();
      return;
    }
    const id = e.target.closest('button')?.id;
    if (id === 'btn-undo') undoCampaignStep();
    else if (id === 'btn-reset') loadLevel(getCurrentLevel().id);
    else if (id === 'btn-hint') showCampaignHint();
    else if (id === 'btn-copy-lean' || id === 'btn-copy-lean-win') handleCopyLean(e.target.closest('button'));
    else if (id === 'btn-replay-level') loadLevel(getCurrentLevel().id);
    else if (id === 'btn-next-level') {
      const idx = LEVELS.findIndex((l) => l.id === getCurrentLevel().id);
      if (idx >= 0 && idx + 1 < LEVELS.length) loadLevel(LEVELS[idx + 1].id);
    } else if (id === 'btn-go-arcade') {
      switchMode('arcade');
    }
  });

  // Campaign delegated submit + accessible Tab autocomplete (NEVER traps empty Tab or Shift+Tab!)
  els.viewCampaign.addEventListener('submit', (e) => {
    if (e.target.id !== 'campaign-terminal-form') return;
    e.preventDefault();
    const inp = document.getElementById('campaign-tactic-input');
    const val = inp ? inp.value.trim() : '';
    if (val) runCampaignTactic(val, { fromInput: true });
  });

  els.viewCampaign.addEventListener('keydown', (e) => {
    if (e.target.id !== 'campaign-tactic-input') return;
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const prefix = e.target.value.trim();
      if (!prefix) return; // Never hijack Tab on empty input (WCAG 2.1.2!)
      const level = getCurrentLevel();
      const match = level.deck.find((t) => t.startsWith(prefix) && t !== prefix);
      if (match) {
        e.preventDefault();
        e.target.value = match;
      }
    }
  });

  // Arcade delegated clicks & submit + hypothesis insertion + Tab autocomplete
  els.viewArcade.addEventListener('click', (e) => {
    const tacticBtn = e.target.closest('[data-arcade-tactic]');
    if (tacticBtn) {
      runArcadeTactic(tacticBtn.dataset.arcadeTactic);
      return;
    }
    const hypBtn = e.target.closest('[data-insert-ident]');
    if (hypBtn) {
      const inp = document.getElementById('arcade-tactic-input');
      if (!inp) return;
      const ident = hypBtn.dataset.insertIdent;
      const isTypeParam = hypBtn.dataset.typeParam === '1';
      inp.value = inp.value.trim()
        ? `${inp.value.trim()} ${ident}`
        : isTypeParam
          ? ident
          : `exact ${ident}`;
      inp.focus();
      return;
    }
    const id = e.target.closest('button')?.id;
    if (id === 'btn-start-blitz' || id === 'btn-play-again') startArcade(false);
    else if (id === 'btn-start-zen') startArcade(true);
    else if (id === 'btn-stop-arcade') finishArcadeRun();
  });

  els.viewArcade.addEventListener('submit', (e) => {
    if (e.target.id !== 'arcade-terminal-form') return;
    e.preventDefault();
    const inp = document.getElementById('arcade-tactic-input');
    const val = inp ? inp.value.trim() : '';
    if (val) runArcadeTactic(val, { fromInput: true });
  });

  els.viewArcade.addEventListener('keydown', (e) => {
    if (e.target.id !== 'arcade-tactic-input') return;
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const prefix = e.target.value.trim();
      if (!prefix || !arcade.puzzle) return;
      const match = arcade.puzzle.deck.find((t) => t.startsWith(prefix) && t !== prefix);
      if (match) {
        e.preventDefault();
        e.target.value = match;
      }
    }
  });
}

/* ===================== LANGUAGE DROPDOWN & GLOBAL CONTROLS ===================== */

function setLangMenuOpen(open) {
  if (open) renderLangMenu();
  els.langTrigger.setAttribute('aria-expanded', String(open));
  els.langMenu.hidden = !open;
  if (open) {
    const selected = els.langMenu.querySelector('[aria-selected="true"]') || els.langMenu.querySelector('.lang-option');
    selected?.focus();
  }
}

function wireGlobalControls() {
  const tabOrder = [
    [els.tabCampaign, 'campaign'],
    [els.tabArcade, 'arcade'],
    [els.tabCodex, 'codex'],
  ];

  els.tabCampaign.addEventListener('click', () => switchMode('campaign'));
  els.tabArcade.addEventListener('click', () => switchMode('arcade'));
  els.tabCodex.addEventListener('click', () => switchMode('codex'));

  // WAI-ARIA roving tabindex arrow navigation on tablist
  els.modeTabs?.addEventListener('keydown', (e) => {
    const idx = tabOrder.findIndex(([el]) => el === document.activeElement);
    if (idx === -1) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabOrder.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabOrder.length) % tabOrder.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabOrder.length - 1;
    if (nextIdx !== -1) {
      e.preventDefault();
      const [nextEl, nextMode] = tabOrder[nextIdx];
      switchMode(nextMode);
      nextEl.focus();
    }
  });

  // 5-Language Dropdown (keyboard-accessible WAI-ARIA listbox)
  els.langTrigger.addEventListener('click', () => {
    const isOpen = els.langTrigger.getAttribute('aria-expanded') === 'true';
    setLangMenuOpen(!isOpen);
  });

  els.langTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setLangMenuOpen(true);
    }
  });

  els.langMenu.addEventListener('click', async (e) => {
    const opt = e.target.closest('[data-lang]');
    if (!opt) return;
    const code = opt.dataset.lang;
    setLangMenuOpen(false);
    els.langTrigger.focus();
    const switched = await i18n.setLang(code);
    if (switched) {
      playSfx('click');
      renderAll();
    }
  });

  els.langMenu.addEventListener('keydown', (e) => {
    const options = [...els.langMenu.querySelectorAll('.lang-option')];
    const idx = options.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      setLangMenuOpen(false);
      els.langTrigger.focus();
    } else if (e.key === 'Tab') {
      setLangMenuOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      options[(idx + 1) % options.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      options[(idx - 1 + options.length) % options.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      options[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      options[options.length - 1]?.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-dropdown') && !els.langMenu.hidden) {
      setLangMenuOpen(false);
    }
  });

  els.themeToggle.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    playSfx('click');
  });

  els.soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    saveSoundPref(soundOn);
    if (_audioMod) {
      _audioMod.then((mod) => mod?.setSoundEnabled(soundOn));
    }
    updateHeaderButtonLabels();
    if (soundOn) playSfx('click');
  });

  els.fullscreenToggle.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateHeaderButtonLabels);
  document.addEventListener('webkitfullscreenchange', updateHeaderButtonLabels);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    els.installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
  });

  els.installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      // ignore
    }
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
  });

  // Keyboard 1–9 tactic shortcuts (guarded against open menus, inputs, and null state!)
  document.addEventListener('keydown', (e) => {
    if (!proofState || !els.langMenu.hidden) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (activeMode === 'campaign' && !proofState.completed) {
        const level = getCurrentLevel();
        if (level.deck[idx]) {
          e.preventDefault();
          runCampaignTactic(level.deck[idx]);
        }
      } else if (activeMode === 'arcade' && arcade.status === 'playing' && arcade.puzzle) {
        if (arcade.puzzle.deck[idx]) {
          e.preventDefault();
          runArcadeTactic(arcade.puzzle.deck[idx]);
        }
      }
    }
  });
}

/* ===================== BOOTSTRAP & SERVICE WORKER ===================== */

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const doRegister = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') doRegister();
  else window.addEventListener('load', doRegister, { once: true });
}

async function bootstrap() {
  registerServiceWorker();
  wireDelegatedViews();
  wireGlobalControls();

  // Warm the Lean 4 solver kernel on first user intent (pointerdown / keydown)
  const warmEngine = () => loadEngine().catch(() => {});
  window.addEventListener('pointerdown', warmEngine, { once: true, passive: true });
  window.addEventListener('keydown', warmEngine, { once: true, passive: true });

  // Yield past module evaluation / load so zero layout is forced inside evaluateModule
  await new Promise((r) => window.setTimeout(r, 0));
  await i18n.ensureLoaded(i18n.lang);
  applyTheme(currentTheme, false);
  i18n.applyDocumentMeta();
  renderHeader();
  if (activeMode === 'campaign') {
    renderCampaign({ deferAside: true });
  }

  if (aboutRenderedLang !== i18n.lang) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            renderAboutAndFooter();
          }
        },
        { rootMargin: '250px' }
      );
      io.observe(els.aboutSection);
    } else {
      renderAboutAndFooter();
    }
  }
}

bootstrap();
