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
    const f = (env) => {
      const x = L.f(env);
      const y = R.f(env);
      if (op === '+') return x + y;
      if (op === '*') return x * y;
      if (op === '-') return dom === 'Nat' ? (x > y ? x - y : 0n) : x - y;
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
    return { s: `${L.s} ${op} ${R.s}`, f: (env) => cmp(L.f(env), R.f(env)) };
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
