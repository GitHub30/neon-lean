# NEON LEAN — Lean 4 Theorem Proving Game & Tactic Studio

Play online: **https://github30.github.io/neon-lean/**

An interactive, fullscreen Progressive Web App (PWA) game for learning the [Lean 4](https://lean-lang.org/) programming language and proof assistant through a live symbolic InfoView, 24 handcrafted theorem-proving stages, a 60-second Speed Proof Arcade, and a 15-tactic Codex.

## Features

- **Lean-like Proof Engine in Plain JavaScript (not real Lean)**: Parses Unicode & ASCII Lean 4 expressions, maintains multi-goal InfoView states, follows Lean 4 definitional reduction (`n + 0 ≡ n` vs `0 + n ≢ n`), types numerals at elaboration time, and reimplements 19 tactics (`rfl`, `exact`, `assumption`, `intro`, `apply`, `constructor`, `left`, `right`, `cases`/`rcases`, `exfalso`, `contradiction`, `rw`, `induction`, `exists`/`use`, `simp`, `decide`, `omega`, `grind`, `bv_decide`). It is designed to be sound first and is incomplete: a proof that real Lean accepts may be rejected, and behavior can differ in details, so re-check exported proofs in real Lean ([Lean 4 Web](https://live.lean-lang.org/)). Soundness is fuzz-tested with thousands of random false theorems in `tests/soundness-fuzz.test.mjs`.
- **6 Worlds · 24 Campaign Stages**: Progress from `2 + 2 = 4` (`rfl`) through Curry-Howard implications, propositional logic gates, equational rewriting, Peano induction, linear arithmetic (`omega`), and modern Lean 4 verification (`grind`, `bv_decide`, binary search bounds safety, HTTP route closure).
- **Speed Proof Arcade**: 60-second timed proof blitz with combo multipliers (`+3s` per clear, S/A/B/C ranking) and Endless Zen mode.
- **Tactic Codex & `.lean` Export**: Searchable 15-tactic reference and one-click `.lean` code export to paste into [Lean 4 Web](https://live.lean-lang.org/).
- **5 Languages**: Japanese (`日本語`), English, Simplified Chinese (`中文`), Korean (`한국어`), and Vietnamese (`Tiếng Việt`).
- **Fullscreen Offline PWA & Dual Themes**: Fullscreen Web App Manifest, Service Worker offline caching, Light & Dark modes with WCAG AA/AAA contrast, and SEO/OGP/AIO/AEO/GEO/LLMO support (`llms.txt`, `llms-full.txt`, JSON-LD).

## Development

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run engine, soundness fuzz & i18n test suite
npm run build    # Production build into dist/
npm run preview  # Preview production bundle
```
