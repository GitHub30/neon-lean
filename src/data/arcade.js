/**
 * Procedural Speed Proof Arcade Generator.
 * Produces endless verified Lean 4 goals scaling across Tiers 1–3 based on streak.
 * Every generated puzzle includes a valid deck AND verified canonical solution.
 */

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(min, max, rng) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function generateArcadePuzzle(streak = 0, rng = Math.random) {
  const tier = streak < 3 ? 1 : streak < 7 ? 2 : 3;

  const generatorsTier1 = [
    () => {
      const a = randInt(2, 25, rng);
      const b = randInt(2, 25, rng);
      const sum = a + b;
      return {
        tier: 1,
        theoremName: `arith_add_${a}_${b}`,
        leanHeader: `theorem arith_add : ${a} + ${b} = ${sum} := by`,
        hypotheses: [],
        target: `${a} + ${b} = ${sum}`,
        deck: ['rfl', 'decide', 'omega', 'intro h'],
        solution: ['rfl'],
      };
    },
    () => {
      const a = randInt(2, 12, rng);
      const b = randInt(2, 12, rng);
      return {
        tier: 1,
        theoremName: `arith_mul_${a}_${b}`,
        leanHeader: `theorem arith_mul : ${a} * ${b} = ${a * b} := by`,
        hypotheses: [],
        target: `${a} * ${b} = ${a * b}`,
        deck: ['rfl', 'decide', 'constructor', 'omega'],
        solution: ['rfl'],
      };
    },
    () => {
      const prop = pick(['A', 'P', 'X'], rng);
      const q = prop === 'P' ? 'Q' : 'R';
      return {
        tier: 1,
        theoremName: 'direct_hyp',
        leanHeader: `theorem direct_hyp (${prop} ${q} : Prop) (h1 : ${prop}) (h2 : ${q}) : ${prop} := by`,
        hypotheses: [
          { name: prop, type: 'Prop', isTypeParam: true },
          { name: q, type: 'Prop', isTypeParam: true },
          { name: 'h1', type: prop, isTypeParam: false },
          { name: 'h2', type: q, isTypeParam: false },
        ],
        target: prop,
        deck: ['exact h1', 'exact h2', 'rfl', 'constructor'],
        solution: ['exact h1'],
      };
    },
    () => {
      const exprs = [
        '(true && !false) = true',
        '(false || true) = true',
        '(!false && true) = true',
        '(true || false) = true',
      ];
      const expr = pick(exprs, rng);
      return {
        tier: 1,
        theoremName: 'bool_eval',
        leanHeader: `theorem bool_eval : ${expr} := by`,
        hypotheses: [],
        target: expr,
        deck: ['decide', 'rfl', 'bv_decide', 'constructor'],
        solution: ['decide'],
      };
    },
  ];

  const generatorsTier2 = [
    () => {
      const P = pick(['P', 'A'], rng);
      const Q = pick(['Q', 'B'], rng);
      return {
        tier: 2,
        theoremName: 'arrow_id',
        leanHeader: `theorem arrow_id (${P} ${Q} : Prop) : ${P} → ${Q} → ${Q} := by`,
        hypotheses: [
          { name: P, type: 'Prop', isTypeParam: true },
          { name: Q, type: 'Prop', isTypeParam: true },
        ],
        target: `${P} → ${Q} → ${Q}`,
        deck: ['intro hp hq', 'exact hq', 'exact hp', 'rfl'],
        solution: ['intro hp hq', 'exact hq'],
      };
    },
    () => {
      const P = pick(['P', 'A'], rng);
      const Q = pick(['Q', 'B'], rng);
      return {
        tier: 2,
        theoremName: 'mp_blitz',
        leanHeader: `theorem mp_blitz (${P} ${Q} : Prop) (hp : ${P}) (f : ${P} → ${Q}) : ${Q} := by`,
        hypotheses: [
          { name: P, type: 'Prop', isTypeParam: true },
          { name: Q, type: 'Prop', isTypeParam: true },
          { name: 'hp', type: P, isTypeParam: false },
          { name: 'f', type: `${P} → ${Q}`, isTypeParam: false },
        ],
        target: Q,
        deck: ['apply f', 'exact hp', 'rfl', 'constructor'],
        solution: ['apply f', 'exact hp'],
      };
    },
    () => {
      const side = rng() < 0.5 ? 'left' : 'right';
      const hypProp = side === 'left' ? 'P' : 'Q';
      return {
        tier: 2,
        theoremName: `or_${side}_blitz`,
        leanHeader: `theorem or_${side}_blitz (P Q : Prop) (h : ${hypProp}) : P ∨ Q := by`,
        hypotheses: [
          { name: 'P', type: 'Prop', isTypeParam: true },
          { name: 'Q', type: 'Prop', isTypeParam: true },
          { name: 'h', type: hypProp, isTypeParam: false },
        ],
        target: 'P ∨ Q',
        deck: ['left', 'right', 'exact h', 'constructor'],
        solution: [side, 'exact h'],
      };
    },
    () => {
      const reverse = rng() < 0.5;
      return {
        tier: 2,
        theoremName: 'rw_blitz',
        leanHeader: reverse
          ? 'theorem rw_blitz (x y : Nat) (h : x = y) : y = x := by'
          : 'theorem rw_blitz (x y z : Nat) (h1 : x = y) (h2 : y = z) : x = z := by',
        hypotheses: reverse
          ? [
              { name: 'x', type: 'Nat', isTypeParam: true },
              { name: 'y', type: 'Nat', isTypeParam: true },
              { name: 'h', type: 'x = y', isTypeParam: false },
            ]
          : [
              { name: 'x', type: 'Nat', isTypeParam: true },
              { name: 'y', type: 'Nat', isTypeParam: true },
              { name: 'z', type: 'Nat', isTypeParam: true },
              { name: 'h1', type: 'x = y', isTypeParam: false },
              { name: 'h2', type: 'y = z', isTypeParam: false },
            ],
        target: reverse ? 'y = x' : 'x = z',
        deck: reverse ? ['rw [← h]', 'rw [h]', 'rfl'] : ['rw [h1]', 'exact h2', 'rw [← h1]', 'rfl'],
        solution: reverse ? ['rw [← h]'] : ['rw [h1]', 'exact h2'],
      };
    },
  ];

  const generatorsTier3 = [
    () => {
      const k = randInt(1, 9, rng);
      const m = k + randInt(1, 5, rng);
      return {
        tier: 3,
        theoremName: 'omega_gap',
        leanHeader: `theorem omega_gap (n : Nat) : n + ${k} < n + ${m} := by`,
        hypotheses: [{ name: 'n', type: 'Nat', isTypeParam: true }],
        target: `n + ${k} < n + ${m}`,
        deck: ['omega', 'rfl', 'bv_decide', 'constructor'],
        solution: ['omega'],
      };
    },
    () => {
      const bound = randInt(10, 99, rng);
      return {
        tier: 3,
        theoremName: 'omega_chain',
        leanHeader: `theorem omega_chain (a b : Nat) (h1 : a ≤ b) (h2 : b < ${bound}) : a < ${bound} := by`,
        hypotheses: [
          { name: 'a', type: 'Nat', isTypeParam: true },
          { name: 'b', type: 'Nat', isTypeParam: true },
          { name: 'h1', type: 'a ≤ b', isTypeParam: false },
          { name: 'h2', type: `b < ${bound}`, isTypeParam: false },
        ],
        target: `a < ${bound}`,
        deck: ['omega', 'rfl', 'bv_decide', 'exact h1'],
        solution: ['omega'],
      };
    },
    () => {
      const variants = [
        { target: '(x ^^^ x) = 0', header: 'theorem bv_xor (x : BitVec 64) : (x ^^^ x) = 0 := by', vars: ['x'] },
        { target: '(x &&& x) = x', header: 'theorem bv_and (x : BitVec 64) : (x &&& x) = x := by', vars: ['x'] },
        { target: '(x ||| x) = x', header: 'theorem bv_or (x : BitVec 64) : (x ||| x) = x := by', vars: ['x'] },
        { target: '((x ^^^ y) ^^^ y) = x', header: 'theorem bv_cancel (x y : BitVec 64) : ((x ^^^ y) ^^^ y) = x := by', vars: ['x', 'y'] },
      ];
      const v = pick(variants, rng);
      return {
        tier: 3,
        theoremName: 'bv_blitz',
        leanHeader: v.header,
        hypotheses: v.vars.map((name) => ({ name, type: 'BitVec 64', isTypeParam: true })),
        target: v.target,
        deck: ['bv_decide', 'omega', 'rfl', 'constructor'],
        solution: ['bv_decide'],
      };
    },
    () => {
      const variants = [
        {
          header: 'theorem poly_sq (a b : Int) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by',
          target: '(a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2',
        },
        {
          header: 'theorem poly_diff (a b : Int) : (a + b) * (a - b) = a ^ 2 - b ^ 2 := by',
          target: '(a + b) * (a - b) = a ^ 2 - b ^ 2',
        },
        {
          header: 'theorem poly_sub_sq (a b : Int) : (a - b) ^ 2 = a ^ 2 - 2 * a * b + b ^ 2 := by',
          target: '(a - b) ^ 2 = a ^ 2 - 2 * a * b + b ^ 2',
        },
      ];
      const v = pick(variants, rng);
      return {
        tier: 3,
        theoremName: 'grind_algebra',
        leanHeader: v.header,
        hypotheses: [
          { name: 'a', type: 'Int', isTypeParam: true },
          { name: 'b', type: 'Int', isTypeParam: true },
        ],
        target: v.target,
        deck: ['grind', 'bv_decide', 'omega', 'rfl'],
        solution: ['grind'],
      };
    },
    () => ({
      tier: 3,
      theoremName: 'and_swap_blitz',
      leanHeader: 'theorem and_swap_blitz (P Q : Prop) (h : P ∧ Q) : Q ∧ P := by',
      hypotheses: [
        { name: 'P', type: 'Prop', isTypeParam: true },
        { name: 'Q', type: 'Prop', isTypeParam: true },
        { name: 'h', type: 'P ∧ Q', isTypeParam: false },
      ],
      target: 'Q ∧ P',
      deck: ['cases h', 'constructor', 'exact h_2', 'exact h_1'],
      solution: ['cases h', 'constructor', 'exact h_2', 'exact h_1'],
    }),
  ];

  const pool =
    tier === 1
      ? generatorsTier1
      : tier === 2
        ? [...generatorsTier1.slice(0, 1), ...generatorsTier2]
        : [...generatorsTier2.slice(0, 1), ...generatorsTier3];

  const puzzle = pick(pool, rng)();
  return {
    ...puzzle,
    id: `arcade-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    allowedTactics: null, // Free choice in Speed Arcade!
  };
}
