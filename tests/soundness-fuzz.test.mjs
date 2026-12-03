/**
 * Soundness fuzzing: throw thousands of randomly generated FALSE theorems at the engine.
 *
 * A goal counts as false only when a brute-force search finds a concrete counterexample
 * (Lean semantics: Nat subtraction truncates at 0, Nat `x / 0 = 0`). If any tactic sequence
 * closes such a goal, the engine has "proved" something false — a soundness bug.
 *
 * Deterministic (seeded LCG), so the numbers printed here are reproducible with `npm test`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProofState, applyTactic } from '../src/engine/tactics.js';

function makeRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x80000000;
  };
}

function tryState(base) {
  try {
    return createProofState(base);
  } catch {
    return null;
  }
}

function tryTactic(state, tactic) {
  try {
    return applyTactic(state, tactic);
  } catch {
    return { ok: false };
  }
}

/* ---------- Arithmetic over Nat / Int: + - * / with 0–2 hypotheses ---------- */

function fuzzArithmetic(seed, iterations) {
  const rnd = makeRng(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const VARS = ['a', 'b', 'c'];

  function term(dom, d = 0) {
    if (d > 2 || rnd() < 0.35) {
      if (rnd() < 0.55) {
        const v = pick(VARS);
        return { s: v, f: (e) => e[v] };
      }
      const k = Math.floor(rnd() * 6);
      return { s: String(k), f: () => BigInt(k) };
    }
    const ops = dom === 'Nat' ? ['+', '-', '*', '/'] : ['+', '-', '*'];
    const op = pick(ops);
    const L = term(dom, d + 1);
    const R = term(dom, d + 1);
    const f = (env, sem = dom) => {
      const x = L.f(env, sem);
      const y = R.f(env, sem);
      if (op === '+') return x + y;
      if (op === '*') return x * y;
      if (op === '-') return sem === 'Nat' ? (x > y ? x - y : 0n) : x - y;
      return y === 0n ? 0n : x / y; // Nat division (only generated for Nat)
    };
    return { s: `(${L.s} ${op} ${R.s})`, f };
  }

  function rel(dom) {
    const op = pick(['=', '≠', '<', '≤', '>', '≥']);
    const L = term(dom);
    const R = term(dom);
    const cmp = {
      '=': (x, y) => x === y,
      '≠': (x, y) => x !== y,
      '<': (x, y) => x < y,
      '≤': (x, y) => x <= y,
      '>': (x, y) => x > y,
      '≥': (x, y) => x >= y,
    }[op];
    // Like Lean: a relation that mentions no variable is elaborated at the default type `Nat`.
    const sem = /[abc]/.test(L.s + R.s) ? dom : 'Nat';
    return { s: `${L.s} ${op} ${R.s}`, f: (env) => cmp(L.f(env, sem), R.f(env, sem)) };
  }

  const TACTICS = ['rfl', 'decide', 'omega', 'grind', 'simp', 'assumption', 'contradiction'];
  const stats = { tried: 0, falseGoals: 0, provedNonRefuted: 0, bugs: [] };

  for (let iter = 0; iter < iterations; iter++) {
    const dom = rnd() < 0.5 ? 'Nat' : 'Int';
    const hyps = Array.from({ length: Math.floor(rnd() * 3) }, () => rel(dom));
    const goal = rel(dom);
    const range = dom === 'Nat' ? [0n, 1n, 2n, 3n, 4n, 5n, 6n] : [-3n, -2n, -1n, 0n, 1n, 2n, 3n];

    let cex = null;
    outer: for (const a of range)
      for (const b of range)
        for (const c of range) {
          const env = { a, b, c };
          if (hyps.every((h) => h.f(env)) && !goal.f(env)) {
            cex = env;
            break outer;
          }
        }

    stats.tried++;
    if (cex) stats.falseGoals++;

    const state = tryState({
      hypotheses: [
        ...VARS.map((v) => ({ name: v, type: dom, isTypeParam: true })),
        ...hyps.map((h, i) => ({ name: `h${i}`, type: h.s, isTypeParam: false })),
      ],
      target: goal.s,
    });
    if (!state) continue;

    for (const t of [...TACTICS, ...hyps.map((_, i) => `exact h${i}`)]) {
      const r = tryTactic(state, t);
      if (!(r.ok && r.state.completed)) continue;
      if (cex) {
        stats.bugs.push({ dom, hyps: hyps.map((h) => h.s), goal: goal.s, tactic: t, cex: String(Object.entries(cex)) });
      } else {
        stats.provedNonRefuted++;
        break;
      }
    }
  }
  return stats;
}

/* ---------- Propositional logic: ∧ ∨ → ¬ ↔, tactic sequences up to 3 steps ---------- */

function fuzzPropositional(seed, iterations) {
  const rnd = makeRng(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ATOMS = ['P', 'Q', 'R'];

  function formula(d = 0) {
    if (d > 2 || rnd() < 0.3) {
      const r = rnd();
      if (r < 0.08) return { s: 'False', e: () => false };
      if (r < 0.14) return { s: 'True', e: () => true };
      const v = pick(ATOMS);
      return { s: v, e: (x) => x[v] };
    }
    const k = pick(['∧', '∨', '→', '¬', '↔']);
    if (k === '¬') {
      const a = formula(d + 1);
      return { s: `¬(${a.s})`, e: (x) => !a.e(x) };
    }
    const a = formula(d + 1);
    const b = formula(d + 1);
    const op = {
      '∧': (p, q) => p && q,
      '∨': (p, q) => p || q,
      '→': (p, q) => !p || q,
      '↔': (p, q) => p === q,
    }[k];
    return { s: `(${a.s} ${k} ${b.s})`, e: (x) => op(a.e(x), b.e(x)) };
  }

  const BASE_TACTICS = ['rfl', 'decide', 'omega', 'grind', 'simp', 'assumption', 'contradiction', 'constructor', 'left', 'right', 'exfalso', 'intro h'];
  const stats = { tried: 0, falseGoals: 0, closedPathsOnValid: 0, bugs: [] };

  for (let i = 0; i < iterations; i++) {
    const hyps = Array.from({ length: Math.floor(rnd() * 3) }, () => formula());
    const goal = formula();

    let cex = null;
    for (let m = 0; m < 8; m++) {
      const x = { P: !!(m & 1), Q: !!(m & 2), R: !!(m & 4) };
      if (hyps.every((h) => h.e(x)) && !goal.e(x)) {
        cex = x;
        break;
      }
    }
    stats.tried++;
    if (cex) stats.falseGoals++;

    const start = tryState({
      hypotheses: [
        ...ATOMS.map((v) => ({ name: v, type: 'Prop', isTypeParam: true })),
        ...hyps.map((h, j) => ({ name: `h${j}`, type: h.s, isTypeParam: false })),
      ],
      target: goal.s,
    });
    if (!start) continue;

    const tactics = [
      ...BASE_TACTICS,
      ...hyps.map((_, j) => `exact h${j}`),
      ...hyps.map((_, j) => `cases h${j}`),
      ...hyps.map((_, j) => `apply h${j}`),
    ];
    const frontier = [[start, []]];
    for (const [state, path] of frontier) {
      for (const t of tactics) {
        const r = tryTactic(state, t);
        if (!r.ok) continue;
        if (r.state.completed) {
          if (cex) stats.bugs.push({ hyps: hyps.map((h) => h.s), goal: goal.s, path: [...path, t] });
          else stats.closedPathsOnValid++;
          continue;
        }
        if (path.length < 2) frontier.push([r.state, [...path, t]]);
      }
      if (frontier.length > 400) break;
    }
  }
  return stats;
}

test('Soundness fuzz: 12,000 random Nat/Int arithmetic goals — no refuted goal is ever closed', () => {
  const totals = { tried: 0, falseGoals: 0, provedNonRefuted: 0, bugs: [] };
  for (const seed of [1, 2, 3]) {
    const s = fuzzArithmetic(seed, 4000);
    totals.tried += s.tried;
    totals.falseGoals += s.falseGoals;
    totals.provedNonRefuted += s.provedNonRefuted;
    totals.bugs.push(...s.bugs);
  }
  console.log(
    `[arith] tried=${totals.tried} refuted(false)=${totals.falseGoals} ` +
      `notRefuted=${totals.tried - totals.falseGoals} provedByEngine=${totals.provedNonRefuted} unsound=${totals.bugs.length}`
  );
  assert.ok(totals.falseGoals > 5000, 'fuzzer should generate plenty of false goals');
  assert.ok(totals.provedNonRefuted > 100, 'fuzzer should actually exercise the solvers');
  assert.deepEqual(totals.bugs.slice(0, 5), [], 'engine closed a goal that has a concrete counterexample');
});

test('Soundness fuzz: 5,000 random propositional goals with 3-step tactic search — no falsifiable goal is closed', () => {
  const totals = { tried: 0, falseGoals: 0, closedPathsOnValid: 0, bugs: [] };
  for (const seed of [11, 12]) {
    const s = fuzzPropositional(seed, 2500);
    totals.tried += s.tried;
    totals.falseGoals += s.falseGoals;
    totals.closedPathsOnValid += s.closedPathsOnValid;
    totals.bugs.push(...s.bugs);
  }
  console.log(
    `[prop] tried=${totals.tried} falsifiable=${totals.falseGoals} ` +
      `closedPathsOnValid=${totals.closedPathsOnValid} unsound=${totals.bugs.length}`
  );
  assert.ok(totals.falseGoals > 2000);
  assert.ok(totals.closedPathsOnValid > 1000);
  assert.deepEqual(totals.bugs.slice(0, 5), [], 'engine closed a falsifiable propositional goal');
});

/* ---------- Multi-step attacks: rewrite until variables vanish, then close ---------- */
// Found by adversarial review: `(a : Int) (h : a = 0) ⊢ a = 3 - 5` closed by `rw [h]`, because once the
// goal had no variables left its literals were re-read as `Nat` (3 - 5 = 0). This fuzzer targets that class:
// hypotheses pin variables to constant expressions (often with subtraction), and tactic sequences of up to
// 3 steps mix `rw [h]`, `rw [← h]`, `rw [h] at h'` with closing tactics.

function fuzzRewriteThenClose(seed, iterations) {
  const rnd = makeRng(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const VARS = ['a', 'b'];

  function constTerm(dom, d = 0) {
    if (d > 1 || rnd() < 0.4) {
      const k = Math.floor(rnd() * 8);
      return { s: String(k), f: () => BigInt(k) };
    }
    const op = pick(['+', '-', '-', '*']);
    const L = constTerm(dom, d + 1);
    const R = constTerm(dom, d + 1);
    return { s: `(${L.s} ${op} ${R.s})`, f: (e, sem = dom) => arith(sem, op, L.f(e, sem), R.f(e, sem)) };
  }
  function term(dom, d = 0) {
    if (d > 1 || rnd() < 0.35) {
      if (rnd() < 0.5) {
        const v = pick(VARS);
        return { s: v, f: (e) => e[v] };
      }
      return constTerm(dom, 1);
    }
    const op = pick(['+', '-', '-', '*']);
    const L = term(dom, d + 1);
    const R = term(dom, d + 1);
    return { s: `(${L.s} ${op} ${R.s})`, f: (e, sem = dom) => arith(sem, op, L.f(e, sem), R.f(e, sem)) };
  }
  function arith(dom, op, x, y) {
    if (op === '+') return x + y;
    if (op === '*') return x * y;
    return dom === 'Nat' ? (x > y ? x - y : 0n) : x - y;
  }
  const CMP = {
    '=': (x, y) => x === y,
    '≠': (x, y) => x !== y,
    '<': (x, y) => x < y,
    '≤': (x, y) => x <= y,
  };
  function rel(dom) {
    const op = pick(Object.keys(CMP));
    const L = term(dom);
    const R = term(dom);
    // Like Lean: a relation that mentions no variable is elaborated at the default type `Nat`.
    const sem = /[ab]/.test(L.s + R.s) ? dom : 'Nat';
    return { s: `${L.s} ${op} ${R.s}`, f: (e) => CMP[op](L.f(e, sem), R.f(e, sem)) };
  }

  const CLOSERS = ['rfl', 'decide', 'omega', 'grind', 'simp', 'assumption', 'contradiction'];
  const stats = { tried: 0, falseGoals: 0, closedOnNonRefuted: 0, unsoundGoals: 0, bugs: [] };

  for (let iter = 0; iter < iterations; iter++) {
    const dom = rnd() < 0.6 ? 'Int' : 'Nat';
    const ca = constTerm(dom);
    const cb = constTerm(dom);
    const pins = [
      { s: rnd() < 0.5 ? `a = ${ca.s}` : `${ca.s} = a`, f: (e) => e.a === ca.f(e) },
      { s: rnd() < 0.5 ? `b = ${cb.s}` : `${cb.s} = b`, f: (e) => e.b === cb.f(e) },
    ];
    const hyps = [pins[0], ...(rnd() < 0.5 ? [pins[1]] : []), ...(rnd() < 0.5 ? [rel(dom)] : [])];
    const goal = rnd() < 0.2 ? { s: 'False', f: () => false } : rel(dom);

    // Variables are pinned to constants, so the model is fully determined: evaluate directly.
    const env = { a: ca.f({}), b: cb.f({}) };
    const consistent = hyps.every((h) => h.f(env));
    const isFalse = consistent && !goal.f(env);
    stats.tried++;
    if (isFalse) stats.falseGoals++;

    const state = tryState({
      hypotheses: [
        ...VARS.map((v) => ({ name: v, type: dom, isTypeParam: true })),
        ...hyps.map((h, i) => ({ name: `h${i}`, type: h.s, isTypeParam: false })),
      ],
      target: goal.s,
    });
    if (!state) continue;

    const names = hyps.map((_, i) => `h${i}`);
    const moves = [
      ...CLOSERS,
      ...names.map((n) => `exact ${n}`),
      ...names.map((n) => `rw [${n}]`),
      ...names.map((n) => `rw [← ${n}]`),
      ...names.flatMap((n) => names.filter((m) => m !== n).map((m) => `rw [${n}] at ${m}`)),
    ];
    const frontier = [[state, []]];
    let closedValid = false;
    for (const [s0, path] of frontier) {
      for (const t of moves) {
        const r = tryTactic(s0, t);
        if (!r.ok) continue;
        if (r.state.completed) {
          if (isFalse) stats.bugs.push({ iter, dom, hyps: hyps.map((h) => h.s), goal: goal.s, path: [...path, t] });
          else closedValid = true;
          continue;
        }
        if (path.length < 2) frontier.push([r.state, [...path, t]]);
      }
      if (frontier.length > 300) break;
    }
    if (closedValid) stats.closedOnNonRefuted++;
    if (stats.bugs.length && stats.bugs[stats.bugs.length - 1].iter === iter) stats.unsoundGoals++;
  }
  return stats;
}

/* ---------- Binder shadowing: (x : Nat) with hypotheses / goals quantifying `∀ x : Int` ---------- */
// The goal and hypothesis share a random template with one hole, filled with two constant expressions that
// are EQUAL under truncated Nat subtraction but usually DIFFERENT under Int (e.g. `2 - 3` vs `0 - 0`).
// If the engine typed the bound `x` with the context's `x : Nat`, both sides would collapse to the same term.

function fuzzShadowing(seed, iterations) {
  const rnd = makeRng(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const HOLE = Symbol('hole');
  function t(d = 0, needHole = true) {
    if (d > 2 || (!needHole && rnd() < 0.4)) {
      if (needHole) return { hole: true };
      if (rnd() < 0.6) return { s: 'x', f: (x) => x };
      const k = Math.floor(rnd() * 6);
      return { s: String(k), f: () => BigInt(k) };
    }
    if (needHole && rnd() < 0.3) return { hole: true };
    const op = pick(['+', '-', '*']);
    const holeLeft = rnd() < 0.5;
    const L = t(d + 1, needHole && holeLeft);
    const R = t(d + 1, needHole && !holeLeft);
    return { op, L, R };
  }
  function render(node, fill) {
    if (node.hole) return fill;
    if (!node.op) return node;
    const L = render(node.L, fill);
    const R = render(node.R, fill);
    const f = (x) => {
      const p = L.f(x);
      const q = R.f(x);
      return node.op === '+' ? p + q : node.op === '*' ? p * q : p - q; // Int semantics
    };
    return { s: `(${L.s} ${node.op} ${R.s})`, f };
  }
  function natZeroConst() {
    // `k - m` with k < m: 0 in Nat, negative in Int
    const k = Math.floor(rnd() * 4);
    const m = k + 1 + Math.floor(rnd() * 4);
    return { s: `(${k} - ${m})`, f: () => BigInt(k - m) };
  }
  const CMP = { '=': (p, q) => p === q, '<': (p, q) => p < q, '≤': (p, q) => p <= q };
  const stats = { tried: 0, differing: 0, bugs: [] };
  for (let i = 0; i < iterations; i++) {
    const op = pick(Object.keys(CMP));
    const shape = t();
    const rhs = t(1, false);
    const rhsR = render(rhs, null);
    const fill1 = natZeroConst();
    const fill2 = rnd() < 0.5 ? natZeroConst() : { s: '(0 - 0)', f: () => 0n };
    const l1 = render(shape, fill1);
    const l2 = render(shape, fill2);
    const r1 = { s: `${l1.s} ${op} ${rhsR.s}`, f: (x) => CMP[op](l1.f(x), rhsR.f(x)) };
    const r2 = { s: `${l2.s} ${op} ${rhsR.s}`, f: (x) => CMP[op](l2.f(x), rhsR.f(x)) };
    // Different Int predicates (they disagree at some x) are different propositions, so
    // `exact h` / `assumption` must NOT accept `h : ∀ x : Int, r1` for the goal `∀ x : Int, r2`.
    // Lean only elaborates the numerals at `Int` when the relation mentions the bound `x`; a body like
    // `(2 - 5) < 0` is elaborated at the default type `Nat` (where it really is defeq to `(0 - 0) < 0`).
    const mentionsX = (str) => /(^|[^A-Za-z_'])x([^A-Za-z0-9_']|$)/.test(str);
    let differ = false;
    if (mentionsX(r1.s) && mentionsX(r2.s)) {
      for (let x = -6n; x <= 6n && !differ; x++) if (r1.f(x) !== r2.f(x)) differ = true;
    }
    stats.tried++;
    if (!differ) continue;
    stats.differing++;
    const state = tryState({
      hypotheses: [
        { name: 'x', type: 'Nat', isTypeParam: true },
        { name: 'h', type: `∀ x : Int, ${r1.s}`, isTypeParam: false },
      ],
      target: `∀ x : Int, ${r2.s}`,
    });
    if (!state) continue;
    for (const tac of ['exact h', 'assumption']) {
      const r = tryTactic(state, tac);
      if (r.ok && r.state.completed) stats.bugs.push({ iter: i, h: r1.s, goal: r2.s, tactic: tac });
    }
  }
  return stats;
}

test('Soundness fuzz: 6,000 multi-step rewrite attacks (rw / rw ← / rw at, then close) — no false goal is closed', () => {
  const totals = { tried: 0, falseGoals: 0, closedOnNonRefuted: 0, unsoundGoals: 0, bugs: [] };
  for (const seed of [21, 22, 23]) {
    const s = fuzzRewriteThenClose(seed, 2000);
    totals.unsoundGoals += s.unsoundGoals;
    totals.tried += s.tried;
    totals.falseGoals += s.falseGoals;
    totals.closedOnNonRefuted += s.closedOnNonRefuted;
    totals.bugs.push(...s.bugs);
  }
  console.log(
    `[rewrite] tried=${totals.tried} false=${totals.falseGoals} ` +
      `closedNonRefuted=${totals.closedOnNonRefuted} unsoundGoals=${totals.unsoundGoals} unsoundPaths=${totals.bugs.length}`
  );
  assert.ok(totals.falseGoals > 2000);
  assert.ok(totals.closedOnNonRefuted > 200, 'rewrite fuzzer should actually close many true goals');
  assert.deepEqual(totals.bugs.slice(0, 5), [], 'engine closed a false goal via a rewrite sequence');
});

test('Soundness fuzz: 3,000 binder-shadowing attacks — `∀ x : Int` never borrows the type of a context `x : Nat`', () => {
  const s = fuzzShadowing(31, 3000);
  console.log(`[shadow] tried=${s.tried} differing=${s.differing} unsoundCases=${new Set(s.bugs.map((b) => b.iter)).size} unsoundTactics=${s.bugs.length}`);
  assert.ok(s.differing > 500);
  assert.deepEqual(s.bugs.slice(0, 5), [], 'exact/assumption accepted a different proposition under a shadowed binder');
});
