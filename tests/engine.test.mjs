import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExpr, formatExpr, defEq, collectVars } from '../src/engine/expr.js';
import { createProofState, applyTactic } from '../src/engine/tactics.js';
import { LEVELS, WORLDS, TACTIC_CODEX, buildLeanExport } from '../src/data/levels.js';
import { generateArcadePuzzle } from '../src/data/arcade.js';
import { LANGUAGES, TRANSLATIONS } from '../src/i18n/translations.js';

test('Lean 4 parser handles Unicode and ASCII operators equivalently', () => {
  const pairs = [
    ['P -> Q -> R', 'P → Q → R'],
    ['P /\\ Q \\/ ~R', 'P ∧ Q ∨ ¬R'],
    ['a <= b', 'a ≤ b'],
    ['a != b', 'a ≠ b'],
    ['forall n : Nat, n < n + 1', '∀ n : Nat, n < n + 1'],
    ['exists m : Nat, n < m', '∃ m : Nat, n < m'],
  ];
  for (const [ascii, unicode] of pairs) {
    assert.equal(formatExpr(parseExpr(ascii)), formatExpr(parseExpr(unicode)));
  }
});

test('Definitional equality distinguishes Nat n + 0 = n vs 0 + n = n and rejects non-Nat defEq', () => {
  const natTypes = new Map([['n', 'Nat']]);
  const intTypes = new Map([['a', 'Int']]);
  assert.equal(defEq(parseExpr('n + 0'), parseExpr('n'), natTypes), true);
  assert.equal(defEq(parseExpr('0 + n'), parseExpr('n'), natTypes), false);
  assert.equal(defEq(parseExpr('a + 0'), parseExpr('a'), intTypes), false);
  assert.equal(defEq(parseExpr('2 + 2'), parseExpr('4')), true);
  assert.equal(defEq(parseExpr('2 + 2'), parseExpr('5')), false);
});

test('All 24 Campaign levels are solvable and export standalone Lean 4 Playground code', () => {
  assert.equal(LEVELS.length, 24);
  for (const level of LEVELS) {
    let state = createProofState(level);
    for (const step of level.solution) {
      const res = applyTactic(state, step);
      assert.equal(res.ok, true, `Level ${level.id} failed step "${step}": ${res.errorCode || 'unknown'}`);
      state = res.state;
    }
    assert.equal(state.completed, true, `Level ${level.id} did not complete!`);
    assert.equal(state.goals.length, 0);

    const exported = buildLeanExport(level, state.history);
    assert.ok(exported.includes('theorem '), `Export missing theorem in ${level.id}`);
    if (level.id === 'w3-2') {
      assert.ok(exported.includes('and_comm_proof'));
      assert.ok(exported.includes('cases h with | intro h_1 h_2 =>'));
    }
    if (level.id === 'w3-3') {
      assert.ok(exported.includes('or_comm_proof'));
      assert.ok(exported.includes('| inl h =>'));
      assert.ok(exported.includes('| inr h =>'));
    }
    if (level.id === 'w5-1') {
      assert.ok(exported.includes('induction n with'));
      assert.ok(exported.includes('| zero =>'));
      assert.ok(exported.includes('| succ n ih =>'));
    }
    if (level.id === 'w5-4') {
      assert.ok(exported.includes('exists n + 1'));
      assert.ok(!exported.includes('\n  use '));
    }
    if (level.id === 'w6-2') {
      assert.ok(exported.startsWith('import Std.Tactic.BVDecide'));
    }
  }
});

test('Alternative valid proof paths work (exact ⟨hp, hq⟩, simp, Mathlib use alias, manual cases)', () => {
  const lvl31 = LEVELS.find((l) => l.id === 'w3-1');
  let s = createProofState(lvl31);
  let r = applyTactic(s, 'exact ⟨hp, hq⟩');
  assert.equal(r.ok, true);
  assert.equal(r.state.completed, true);

  const lvl51 = LEVELS.find((l) => l.id === 'w5-1');
  s = createProofState(lvl51);
  for (const step of ['induction n', 'rfl', 'simp [Nat.add_succ, ih]']) {
    r = applyTactic(s, step);
    assert.equal(r.ok, true);
    s = r.state;
  }
  assert.equal(s.completed, true);

  // Mathlib `use` alias on w5-4 still works and exports core `exists`
  const lvl54 = LEVELS.find((l) => l.id === 'w5-4');
  s = createProofState(lvl54);
  r = applyTactic(s, 'use n + 1');
  assert.equal(r.ok, true);
  assert.equal(r.scriptLine, 'exists n + 1');
  r = applyTactic(r.state, 'omega');
  assert.equal(r.ok, true);
  assert.equal(r.state.completed, true);

  const lvl64 = LEVELS.find((l) => l.id === 'w6-4');
  s = createProofState(lvl64);
  for (const step of ['cases h', 'right', 'exact h', 'left', 'exact h']) {
    r = applyTactic(s, step);
    assert.equal(r.ok, true);
    s = r.state;
  }
  assert.equal(s.completed, true);
});

test('Adversarial Soundness: Blocks variable capture in intro, exists/use, and cases/rcases', () => {
  // 1. ∀ x y : Nat, x = y with intro y -> intro z -> rfl MUST FAIL
  let s = createProofState({ hypotheses: [], target: '∀ x : Nat, ∀ y : Nat, x = y' });
  let r = applyTactic(s, 'intro y');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'intro z');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'rfl');
  assert.equal(r.ok, false, 'Variable capture exploit in intro!');

  // 2. (n : Nat) ⊢ ∃ m : Nat, ∀ n : Nat, m = n with exists n -> intro k -> rfl MUST FAIL
  s = createProofState({ hypotheses: [{ name: 'n', type: 'Nat', isTypeParam: true }], target: '∃ m : Nat, ∀ n : Nat, m = n' });
  r = applyTactic(s, 'exists n');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'intro k');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'rfl');
  assert.equal(r.ok, false, 'Variable capture exploit in exists!');

  // 3. h : ∃ x : Nat, ∃ y : Nat, x ≠ y ⊢ False with rcases -> cases -> contradiction MUST FAIL
  s = createProofState({ hypotheses: [{ name: 'h', type: '∃ x : Nat, ∃ y : Nat, x ≠ y', isTypeParam: false }], target: 'False' });
  r = applyTactic(s, 'rcases h with ⟨y, hy⟩');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'cases hy');
  assert.equal(r.ok, true);
  r = applyTactic(r.state, 'contradiction');
  assert.equal(r.ok, false, 'Variable capture exploit in rcases!');
});

test('Adversarial Soundness: Blocks dependent induction, binder rw, BigInt/BitVec/Nat-sub/omega/grind exploits', () => {
  // Dependent induction exploits
  let s = createProofState({
    hypotheses: [
      { name: 'n', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'n = 0 → False', isTypeParam: false },
    ],
    target: 'n = 0',
  });
  assert.equal(applyTactic(s, 'induction n').ok, false);

  // Binder rewrite exploits
  s = createProofState({
    hypotheses: [
      { name: 'x', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'x = 0', isTypeParam: false },
    ],
    target: '∀ x : Nat, x = 0',
  });
  assert.equal(applyTactic(s, 'rw [h]').ok, false);

  const falseCases = [
    // Core false arithmetic/logic
    { target: '2 + 2 = 5', hyps: [], tactic: 'rfl' },
    { target: '2 + 2 = 5', hyps: [], tactic: 'decide' },
    { target: '0 + n = n', hyps: [{ name: 'n', type: 'Nat', isTypeParam: true }], tactic: 'rfl' },
    // BigInt precision & 32-bit bitwise exploits
    { target: '9007199254740992 + 1 = 9007199254740992', hyps: [], tactic: 'rfl' },
    { target: '9007199254740992 + 1 = 9007199254740992', hyps: [], tactic: 'decide' },
    { target: '(4294967296 ^^^ 0) = 0', hyps: [], tactic: 'rfl' },
    { target: '(4294967296 ^^^ 0) = 0', hyps: [], tactic: 'decide' },
    { target: '(4294967296 ^^^ 0) = 0', hyps: [], tactic: 'bv_decide' },
    // Truncated subtraction across Int/BitVec/Nat
    { target: 'a + (0 - 1) = a', hyps: [{ name: 'a', type: 'Int', isTypeParam: true }], tactic: 'rfl' },
    { target: '(0 - 1) = 0', hyps: [{ name: 'x', type: 'BitVec 64', isTypeParam: true }], tactic: 'bv_decide' },
    { target: '(0 - 1) + 1 = 0', hyps: [], tactic: 'grind' },
    {
      target: '(a - b) + b = a',
      hyps: [
        { name: 'a', type: 'Nat', isTypeParam: true },
        { name: 'b', type: 'Nat', isTypeParam: true },
      ],
      tactic: 'grind',
    },
    {
      target: 'a + b = b + a',
      hyps: [
        { name: 'a', type: 'String', isTypeParam: true },
        { name: 'b', type: 'String', isTypeParam: true },
      ],
      tactic: 'grind',
    },
    // omega sentinel __0, ground 0-1, and BitVec wrap-around exploits
    { target: '__0 = 0', hyps: [{ name: '__0', type: 'Nat', isTypeParam: true }], tactic: 'omega' },
    { target: '0 - 1 < 0', hyps: [], tactic: 'omega' },
    { target: 'n + (0 - 1) < n', hyps: [{ name: 'n', type: 'Nat', isTypeParam: true }], tactic: 'omega' },
    { target: 'x < x + 1', hyps: [{ name: 'x', type: 'BitVec 64', isTypeParam: true }], tactic: 'omega' },
    { target: 'n + 1 < n', hyps: [{ name: 'n', type: 'Nat', isTypeParam: true }], tactic: 'omega' },
    {
      target: 'a < b',
      hyps: [
        { name: 'a', type: 'Nat', isTypeParam: true },
        { name: 'b', type: 'Nat', isTypeParam: true },
        { name: 'h', type: 'a ≤ b', isTypeParam: false },
      ],
      tactic: 'omega',
    },
    {
      target: 'lo + (hi - lo) / 2 < hi',
      hyps: [
        { name: 'lo', type: 'Nat', isTypeParam: true },
        { name: 'hi', type: 'Nat', isTypeParam: true },
      ],
      tactic: 'omega',
    },
    // Witness type checking exploits
    { target: '∃ x : False, True', hyps: [], tactic: 'exists 0' },
    { target: '∃ m : Nat, m < 0', hyps: [{ name: 'x', type: 'Int', isTypeParam: true }], tactic: 'exists x' },
    // grind / bv_decide false statements
    {
      target: '(a + b) ^ 2 = a ^ 2 + b ^ 2',
      hyps: [
        { name: 'a', type: 'Int', isTypeParam: true },
        { name: 'b', type: 'Int', isTypeParam: true },
      ],
      tactic: 'grind',
    },
    {
      target: 'P → Q',
      hyps: [
        { name: 'P', type: 'Prop', isTypeParam: true },
        { name: 'Q', type: 'Prop', isTypeParam: true },
      ],
      tactic: 'grind',
    },
    {
      target: '(x ^^^ y) = 0',
      hyps: [
        { name: 'x', type: 'BitVec 64', isTypeParam: true },
        { name: 'y', type: 'BitVec 64', isTypeParam: true },
      ],
      tactic: 'bv_decide',
    },
    // Zero-arg trailing junk & invalid tuple brackets
    { target: 'n < n + 1', hyps: [{ name: 'n', type: 'Nat', isTypeParam: true }], tactic: 'omega bogus' },
    {
      target: 'P ∧ Q',
      hyps: [
        { name: 'P', type: 'Prop', isTypeParam: true },
        { name: 'Q', type: 'Prop', isTypeParam: true },
        { name: 'hp', type: 'P', isTypeParam: false },
        { name: 'hq', type: 'Q', isTypeParam: false },
      ],
      tactic: 'exact <hp, hq⟩',
    },
  ];

  for (const tc of falseCases) {
    const state = createProofState({ hypotheses: tc.hyps, target: tc.target });
    const res = applyTactic(state, tc.tactic);
    assert.equal(res.ok, false, `Soundness bug! Accepted "${tc.tactic}" on "${tc.target}"`);
  }

  // collectVars must not erase sibling free vars when binder has same name
  const fv = collectVars(parseExpr('(bogus = 0) ∧ (∀ bogus : Nat, True)'));
  assert.equal(fv.has('bogus'), true);

  // grind must close zero-atom (h : False) ⊢ False
  const falseGoal = createProofState({ hypotheses: [{ name: 'h', type: 'False', isTypeParam: false }], target: 'False' });
  assert.equal(applyTactic(falseGoal, 'grind').ok, true);

  // Exponential AST blowup in simp must stop safely with ast_limit
  const blowup = createProofState({
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'a = a + a', isTypeParam: false },
    ],
    target: 'a = 0',
  });
  const blowRes = applyTactic(blowup, 'simp [h]');
  assert.equal(blowRes.ok, false);
  assert.equal(blowRes.errorCode, 'ast_limit');

  // simp [Nat.add_comm] no-op flip must fail with simp_no_progress
  const noop = createProofState({
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'c', type: 'Nat', isTypeParam: true },
    ],
    target: 'a + b = c',
  });
  const noopRes = applyTactic(noop, 'simp [Nat.add_comm]');
  assert.equal(noopRes.ok, false);
  assert.equal(noopRes.errorCode, 'simp_no_progress');
});

test('Locked tactics cannot be used to cheese early Campaign stages', () => {
  const lvl12 = LEVELS.find((l) => l.id === 'w1-2');
  const state = createProofState(lvl12);
  const res = applyTactic(state, 'grind');
  assert.equal(res.ok, false);
  assert.equal(res.errorCode, 'tactic_locked');
});

test('Speed Proof Arcade generates 300 solvable puzzles across all tiers', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  for (let i = 0; i < 300; i += 1) {
    const streak = i % 12;
    const puzzle = generateArcadePuzzle(streak, rng);
    let state = createProofState(puzzle);
    for (const step of puzzle.solution) {
      const res = applyTactic(state, step);
      assert.equal(res.ok, true, `Arcade puzzle ${puzzle.theoremName} failed step "${step}"`);
      state = res.state;
    }
    assert.equal(state.completed, true);
  }
});

test('5-language translations have 100% structural key parity', () => {
  assert.equal(LANGUAGES.length, 5);
  const codes = LANGUAGES.map((l) => l.code);
  assert.deepEqual(codes, ['ja', 'en', 'zh', 'ko', 'vi']);

  function flattenKeys(obj, prefix = '') {
    const keys = [];
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        keys.push(...flattenKeys(v, p));
      } else {
        keys.push(p);
      }
    }
    return keys.sort();
  }

  const baseKeys = flattenKeys(TRANSLATIONS.ja);
  for (const code of codes) {
    const langKeys = flattenKeys(TRANSLATIONS[code]);
    assert.deepEqual(langKeys, baseKeys, `Key mismatch in language "${code}"`);
    for (const w of WORLDS) assert.ok(TRANSLATIONS[code].worlds[w.id]?.title);
    for (const l of LEVELS) {
      assert.ok(TRANSLATIONS[code].levels[l.id]?.title);
      assert.ok(TRANSLATIONS[code].levels[l.id]?.desc);
      assert.ok(TRANSLATIONS[code].levels[l.id]?.hint);
    }
    for (const c of TACTIC_CODEX) assert.ok(TRANSLATIONS[code].codexItems[c.id]);
  }
});

test('Adversarial Soundness: Int literals keep their type after the variables are rewritten away (review findings)', () => {
  const V = (name, type) => ({ name, type, isTypeParam: true });
  const H = (name, type) => ({ name, type, isTypeParam: false });
  const run = (hypotheses, target, steps) => {
    let s = createProofState({ hypotheses, target });
    for (const step of steps) {
      const r = applyTactic(s, step);
      if (!r.ok) return false;
      s = r.state;
    }
    return s.completed;
  };
  // 3 - 5 is -2 in Int; it must never be re-read as truncated Nat (= 0) once `a` disappears.
  assert.equal(run([V('a', 'Int'), H('h', 'a = 0')], 'a = 3 - 5', ['rw [h]']), false);
  assert.equal(run([V('a', 'Int'), H('h', '3 - 5 = a')], 'a = 0', ['rw [← h]']), false);
  assert.equal(run([V('a', 'Int'), H('h', 'a = 5 - 7')], 'a = 0', ['grind']), false);
  assert.equal(run([V('a', 'Int'), H('h', 'a = 0'), H('h2', 'a ≠ 3 - 5')], 'False', ['rw [h] at h2', 'contradiction']), false);
  // A binder `∀ x : Int` that shadows a context `x : Nat` keeps its own type.
  const shadow = [V('x', 'Nat'), H('h', '∀ x : Int, x + (2 - 3) < x')];
  assert.equal(run(shadow, '∀ x : Int, x + (0 - 0) < x', ['exact h']), false);
  assert.equal(run(shadow, '∀ x : Int, x + (0 - 0) < x', ['assumption']), false);
  // ...while the genuinely true versions still go through.
  assert.equal(run([V('a', 'Int'), H('h', 'a = 3 - 5')], 'a = 0 - 2', ['rw [h]']), true);
  assert.equal(run([V('a', 'Nat'), H('h', 'a = 0')], 'a = 3 - 5', ['rw [h]']), true); // Nat: 3 - 5 = 0
  assert.equal(run([V('x', 'Nat'), H('h', '∀ x : Int, x + (2 - 3) < x')], '∀ x : Int, x + (2 - 3) < x', ['exact h']), true);
});
