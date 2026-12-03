/**
 * 6 Worlds x 4 Levels = 24 Handcrafted Lean 4 Campaign Levels
 * + Structured Tactic Codex + Standalone Lean 4 Playground Exporter.
 */

export const WORLDS = [
  { id: 'w1', num: 1, icon: '⊢', accent: 'cyan' },
  { id: 'w2', num: 2, icon: '→', accent: 'teal' },
  { id: 'w3', num: 3, icon: '∧', accent: 'emerald' },
  { id: 'w4', num: 4, icon: '⇄', accent: 'amber' },
  { id: 'w5', num: 5, icon: 'ℕ', accent: 'sky' },
  { id: 'w6', num: 6, icon: '⚡', accent: 'emerald' },
];

export const LEVELS = [
  /* ===================== WORLD 1: REFLEXIVITY & FOUNDATIONS ===================== */
  {
    id: 'w1-1',
    worldId: 'w1',
    index: 1,
    theoremName: 'two_add_two',
    leanHeader: 'theorem two_add_two : 2 + 2 = 4 := by',
    hypotheses: [],
    target: '2 + 2 = 4',
    allowedTactics: ['rfl', 'decide'],
    deck: ['rfl', 'decide'],
    par: 1,
    solution: ['rfl'],
    nextHintTactic: 'rfl',
  },
  {
    id: 'w1-2',
    worldId: 'w1',
    index: 2,
    theoremName: 'direct_proof',
    leanHeader: 'theorem direct_proof (P : Prop) (hp : P) : P := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'hp', type: 'P', isTypeParam: false },
    ],
    target: 'P',
    allowedTactics: ['rfl', 'exact', 'assumption'],
    deck: ['exact hp', 'assumption', 'rfl'],
    par: 1,
    solution: ['exact hp'],
    nextHintTactic: 'exact hp',
  },
  {
    id: 'w1-3',
    worldId: 'w1',
    index: 3,
    theoremName: 'bool_gate',
    leanHeader: 'theorem bool_gate : (true && !false) = true := by',
    hypotheses: [],
    target: '(true && !false) = true',
    allowedTactics: ['rfl', 'decide'],
    deck: ['decide', 'rfl'],
    par: 1,
    solution: ['decide'],
    nextHintTactic: 'decide',
  },
  {
    id: 'w1-4',
    worldId: 'w1',
    index: 4,
    theoremName: 'power_check',
    leanHeader: 'theorem power_check : 2 ^ 10 = 1024 := by',
    hypotheses: [],
    target: '2 ^ 10 = 1024',
    allowedTactics: ['rfl', 'decide'],
    deck: ['rfl', 'decide'],
    par: 1,
    solution: ['rfl'],
    nextHintTactic: 'rfl',
  },

  /* ===================== WORLD 2: IMPLICATION PIPELINES ===================== */
  {
    id: 'w2-1',
    worldId: 'w2',
    index: 5,
    theoremName: 'id_prop',
    leanHeader: 'theorem id_prop (P : Prop) : P → P := by',
    hypotheses: [{ name: 'P', type: 'Prop', isTypeParam: true }],
    target: 'P → P',
    allowedTactics: ['intro', 'intros', 'exact', 'assumption'],
    deck: ['intro hp', 'exact hp', 'assumption'],
    par: 2,
    solution: ['intro hp', 'exact hp'],
    nextHintTactic: 'intro hp',
  },
  {
    id: 'w2-2',
    worldId: 'w2',
    index: 6,
    theoremName: 'const_prop',
    leanHeader: 'theorem const_prop (P Q : Prop) : P → Q → P := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
    ],
    target: 'P → Q → P',
    allowedTactics: ['intro', 'intros', 'exact', 'assumption'],
    deck: ['intro hp', 'intro hq', 'intro hp hq', 'exact hp', 'exact hq'],
    par: 2,
    solution: ['intro hp hq', 'exact hp'],
    nextHintTactic: 'intro hp hq',
  },
  {
    id: 'w2-3',
    worldId: 'w2',
    index: 7,
    theoremName: 'modus_ponens',
    leanHeader: 'theorem modus_ponens (P Q : Prop) (hp : P) (f : P → Q) : Q := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
      { name: 'hp', type: 'P', isTypeParam: false },
      { name: 'f', type: 'P → Q', isTypeParam: false },
    ],
    target: 'Q',
    allowedTactics: ['apply', 'exact', 'assumption'],
    deck: ['apply f', 'exact hp', 'exact f hp'],
    par: 2,
    solution: ['apply f', 'exact hp'],
    nextHintTactic: 'apply f',
  },
  {
    id: 'w2-4',
    worldId: 'w2',
    index: 8,
    theoremName: 'compose_proof',
    leanHeader: 'theorem compose_proof (P Q R : Prop) : (P → Q) → (Q → R) → P → R := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
      { name: 'R', type: 'Prop', isTypeParam: true },
    ],
    target: '(P → Q) → (Q → R) → P → R',
    allowedTactics: ['intro', 'intros', 'apply', 'exact', 'assumption'],
    deck: ['intro f g hp', 'apply g', 'apply f', 'exact hp'],
    par: 4,
    solution: ['intro f g hp', 'apply g', 'apply f', 'exact hp'],
    nextHintTactic: 'intro f g hp',
  },

  /* ===================== WORLD 3: LOGIC GATES (∧, ∨, ¬) ===================== */
  {
    id: 'w3-1',
    worldId: 'w3',
    index: 9,
    theoremName: 'and_intro',
    leanHeader: 'theorem and_intro (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
      { name: 'hp', type: 'P', isTypeParam: false },
      { name: 'hq', type: 'Q', isTypeParam: false },
    ],
    target: 'P ∧ Q',
    allowedTactics: ['constructor', 'exact', 'assumption'],
    deck: ['constructor', 'exact hp', 'exact hq', 'exact ⟨hp, hq⟩'],
    par: 3,
    solution: ['constructor', 'exact hp', 'exact hq'],
    nextHintTactic: 'constructor',
  },
  {
    id: 'w3-2',
    worldId: 'w3',
    index: 10,
    theoremName: 'and_comm_proof',
    leanHeader: 'theorem and_comm_proof (P Q : Prop) (h : P ∧ Q) : Q ∧ P := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
      { name: 'h', type: 'P ∧ Q', isTypeParam: false },
    ],
    target: 'Q ∧ P',
    allowedTactics: ['cases', 'rcases', 'constructor', 'exact', 'assumption'],
    deck: ['cases h', 'constructor', 'exact h_2', 'exact h_1', 'assumption'],
    par: 4,
    solution: ['cases h', 'constructor', 'exact h_2', 'exact h_1'],
    nextHintTactic: 'cases h',
  },
  {
    id: 'w3-3',
    worldId: 'w3',
    index: 11,
    theoremName: 'or_comm_proof',
    leanHeader: 'theorem or_comm_proof (P Q : Prop) (h : P ∨ Q) : Q ∨ P := by',
    hypotheses: [
      { name: 'P', type: 'Prop', isTypeParam: true },
      { name: 'Q', type: 'Prop', isTypeParam: true },
      { name: 'h', type: 'P ∨ Q', isTypeParam: false },
    ],
    target: 'Q ∨ P',
    allowedTactics: ['cases', 'rcases', 'left', 'right', 'exact', 'assumption'],
    deck: ['cases h', 'right', 'left', 'exact h'],
    par: 5,
    solution: ['cases h', 'right', 'exact h', 'left', 'exact h'],
    nextHintTactic: 'cases h',
  },
  {
    id: 'w3-4',
    worldId: 'w3',
    index: 12,
    theoremName: 'double_neg',
    leanHeader: 'theorem double_neg (P : Prop) : P → ¬¬P := by',
    hypotheses: [{ name: 'P', type: 'Prop', isTypeParam: true }],
    target: 'P → ¬¬P',
    allowedTactics: ['intro', 'intros', 'apply', 'exact', 'assumption', 'contradiction'],
    deck: ['intro hp hnp', 'apply hnp', 'exact hp', 'contradiction'],
    par: 3,
    solution: ['intro hp hnp', 'apply hnp', 'exact hp'],
    nextHintTactic: 'intro hp hnp',
  },

  /* ===================== WORLD 4: REWRITE FORGE ===================== */
  {
    id: 'w4-1',
    worldId: 'w4',
    index: 13,
    theoremName: 'eq_trans_step',
    leanHeader: 'theorem eq_trans_step (a b c : Nat) (h1 : a = b) (h2 : b = c) : a = c := by',
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'c', type: 'Nat', isTypeParam: true },
      { name: 'h1', type: 'a = b', isTypeParam: false },
      { name: 'h2', type: 'b = c', isTypeParam: false },
    ],
    target: 'a = c',
    allowedTactics: ['rw', 'exact', 'rfl', 'assumption'],
    deck: ['rw [h1]', 'rw [h2]', 'exact h2', 'rfl'],
    par: 2,
    solution: ['rw [h1]', 'exact h2'],
    nextHintTactic: 'rw [h1]',
  },
  {
    id: 'w4-2',
    worldId: 'w4',
    index: 14,
    theoremName: 'eq_symm_forge',
    leanHeader: 'theorem eq_symm_forge (a b : Nat) (h : a = b) : b = a := by',
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'a = b', isTypeParam: false },
    ],
    target: 'b = a',
    allowedTactics: ['rw', 'rfl'],
    deck: ['rw [← h]', 'rw [h]', 'rfl'],
    par: 1,
    solution: ['rw [← h]'],
    nextHintTactic: 'rw [← h]',
  },
  {
    id: 'w4-3',
    worldId: 'w4',
    index: 15,
    theoremName: 'add_zero_swap',
    leanHeader: 'theorem add_zero_swap (a b : Nat) (h : a = b) : a + 0 = b := by',
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'a = b', isTypeParam: false },
    ],
    target: 'a + 0 = b',
    allowedTactics: ['rw', 'exact', 'rfl', 'assumption'],
    deck: ['rw [Nat.add_zero]', 'rw [h]', 'exact h'],
    par: 2,
    solution: ['rw [Nat.add_zero]', 'exact h'],
    nextHintTactic: 'rw [Nat.add_zero]',
  },
  {
    id: 'w4-4',
    worldId: 'w4',
    index: 16,
    theoremName: 'add_comm_chain',
    leanHeader: 'theorem add_comm_chain (a b c : Nat) (h : b + a = c) : a + b = c := by',
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'c', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'b + a = c', isTypeParam: false },
    ],
    target: 'a + b = c',
    allowedTactics: ['rw', 'exact', 'rfl', 'assumption'],
    deck: ['rw [Nat.add_comm]', 'rw [h]', 'exact h'],
    par: 2,
    solution: ['rw [Nat.add_comm]', 'exact h'],
    nextHintTactic: 'rw [Nat.add_comm]',
  },

  /* ===================== WORLD 5: INDUCTION & NATURAL NUMBERS ===================== */
  {
    id: 'w5-1',
    worldId: 'w5',
    index: 17,
    theoremName: 'zero_add_proof',
    leanHeader: 'theorem zero_add_proof (n : Nat) : 0 + n = n := by',
    hypotheses: [{ name: 'n', type: 'Nat', isTypeParam: true }],
    target: '0 + n = n',
    allowedTactics: ['induction', 'rfl', 'rw', 'simp'],
    deck: ['induction n', 'rfl', 'rw [Nat.add_succ]', 'rw [ih]', 'simp [Nat.add_succ, ih]'],
    par: 4,
    solution: ['induction n', 'rfl', 'rw [Nat.add_succ]', 'rw [ih]'],
    nextHintTactic: 'induction n',
  },
  {
    id: 'w5-2',
    worldId: 'w5',
    index: 18,
    theoremName: 'succ_gt',
    leanHeader: 'theorem succ_gt (n : Nat) : n < n + 1 := by',
    hypotheses: [{ name: 'n', type: 'Nat', isTypeParam: true }],
    target: 'n < n + 1',
    allowedTactics: ['omega'],
    deck: ['omega'],
    par: 1,
    solution: ['omega'],
    nextHintTactic: 'omega',
  },
  {
    id: 'w5-3',
    worldId: 'w5',
    index: 19,
    theoremName: 'linear_bound',
    leanHeader: 'theorem linear_bound (a b : Nat) (h1 : a ≤ b) (h2 : b < 10) : a < 10 := by',
    hypotheses: [
      { name: 'a', type: 'Nat', isTypeParam: true },
      { name: 'b', type: 'Nat', isTypeParam: true },
      { name: 'h1', type: 'a ≤ b', isTypeParam: false },
      { name: 'h2', type: 'b < 10', isTypeParam: false },
    ],
    target: 'a < 10',
    allowedTactics: ['omega'],
    deck: ['omega'],
    par: 1,
    solution: ['omega'],
    nextHintTactic: 'omega',
  },
  {
    id: 'w5-4',
    worldId: 'w5',
    index: 20,
    theoremName: 'exists_succ',
    leanHeader: 'theorem exists_succ (n : Nat) : ∃ m : Nat, n < m := by',
    hypotheses: [{ name: 'n', type: 'Nat', isTypeParam: true }],
    target: '∃ m : Nat, n < m',
    allowedTactics: ['exists', 'use', 'omega'],
    deck: ['exists n + 1', 'exists n', 'omega'],
    par: 2,
    solution: ['exists n + 1', 'omega'],
    nextHintTactic: 'exists n + 1',
  },

  /* ===================== WORLD 6: MODERN LEAN 4 AUTOMATION & VERIFICATION ===================== */
  {
    id: 'w6-1',
    worldId: 'w6',
    index: 21,
    theoremName: 'binomial_sq',
    leanHeader: 'theorem binomial_sq (a b : Int) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by',
    hypotheses: [
      { name: 'a', type: 'Int', isTypeParam: true },
      { name: 'b', type: 'Int', isTypeParam: true },
    ],
    target: '(a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2',
    allowedTactics: ['grind'],
    deck: ['grind'],
    par: 1,
    solution: ['grind'],
    nextHintTactic: 'grind',
  },
  {
    id: 'w6-2',
    worldId: 'w6',
    index: 22,
    theoremName: 'bitvec_xor_self',
    leanHeader: 'theorem bitvec_xor_self (x : BitVec 64) : (x ^^^ x) = 0 := by',
    hypotheses: [{ name: 'x', type: 'BitVec 64', isTypeParam: true }],
    target: '(x ^^^ x) = 0',
    allowedTactics: ['bv_decide'],
    deck: ['bv_decide'],
    par: 1,
    solution: ['bv_decide'],
    nextHintTactic: 'bv_decide',
  },
  {
    id: 'w6-3',
    worldId: 'w6',
    index: 23,
    theoremName: 'bsearch_mid_bound',
    leanHeader: 'theorem bsearch_mid_bound (lo hi : Nat) (h : lo < hi) : lo + (hi - lo) / 2 < hi := by',
    hypotheses: [
      { name: 'lo', type: 'Nat', isTypeParam: true },
      { name: 'hi', type: 'Nat', isTypeParam: true },
      { name: 'h', type: 'lo < hi', isTypeParam: false },
    ],
    target: 'lo + (hi - lo) / 2 < hi',
    allowedTactics: ['omega', 'grind'],
    deck: ['omega', 'grind'],
    par: 1,
    solution: ['omega'],
    nextHintTactic: 'omega',
  },
  {
    id: 'w6-4',
    worldId: 'w6',
    index: 24,
    theoremName: 'route_closed',
    leanHeader: 'theorem route_closed (p : String) (h : p = "/" ∨ p = "/health") : p = "/health" ∨ p = "/" := by',
    hypotheses: [
      { name: 'p', type: 'String', isTypeParam: true },
      { name: 'h', type: 'p = "/" ∨ p = "/health"', isTypeParam: false },
    ],
    target: 'p = "/health" ∨ p = "/"',
    allowedTactics: ['grind', 'cases', 'left', 'right', 'exact', 'assumption'],
    deck: ['grind', 'cases h', 'right', 'left', 'exact h'],
    par: 1,
    solution: ['grind'],
    nextHintTactic: 'grind',
  },
];

export const LEVEL_IDS = new Set(LEVELS.map((l) => l.id));

/**
 * Emits standalone, copy-paste-ready Lean 4 code compatible with live.lean-lang.org.
 * Automatically inserts required `import Std.Tactic.BVDecide` and expands hygienic
 * Lean 4 `cases ... with` and `induction ... with` binders.
 */
export function buildLeanExport(level, history = []) {
  const needsBvImport =
    history.some((h) => h.tactic === 'bv_decide') ||
    (level.deck && level.deck.includes('bv_decide') && history.length === 0);

  const out = [];
  if (needsBvImport) {
    out.push('import Std.Tactic.BVDecide', '');
  }
  out.push(level.leanHeader);

  if (history.length === 0) {
    out.push('  sorry');
    return out.join('\n');
  }

  let i = 0;
  let indent = '  ';
  let activeSplit = null; // { kind: 'induction' | 'or', varName, afterFirstCount }

  while (i < history.length) {
    const step = history[i];
    const line = step.scriptLine;

    // Expand `induction n` into authentic Lean 4 structured binders
    const indMatch = line.match(/^induction\s+([A-Za-z_][A-Za-z0-9_']*)$/);
    if (indMatch) {
      const v = indMatch[1];
      out.push(`${indent}induction ${v} with`);
      out.push(`${indent}| zero =>`);
      activeSplit = { kind: 'induction', varName: v, switched: false, targetRemaining: step.remainingGoals - 1 };
      indent = '    ';
      i += 1;
      continue;
    }

    // Expand `cases h` cleanly for ∧ and ∨ into authentic Lean 4 named binders
    const casesMatch = line.match(/^cases\s+([A-Za-z_][A-Za-z0-9_']*)$/);
    if (casesMatch) {
      const hName = casesMatch[1];
      const prevGoals = i === 0 ? 1 : history[i - 1].remainingGoals;
      if (step.remainingGoals > prevGoals) {
        // Disjunction split (∨)
        out.push(`${indent}cases ${hName} with`);
        out.push(`${indent}| inl ${hName} =>`);
        activeSplit = { kind: 'or', varName: hName, switched: false, targetRemaining: step.remainingGoals - 1 };
        indent = '    ';
      } else {
        // Conjunction destructuring (∧)
        out.push(`${indent}cases ${hName} with | intro ${hName}_1 ${hName}_2 =>`);
      }
      i += 1;
      continue;
    }

    out.push(`${indent}${line}`);

    if (activeSplit && !activeSplit.switched && step.remainingGoals === activeSplit.targetRemaining && i + 1 < history.length) {
      activeSplit.switched = true;
      if (activeSplit.kind === 'induction') {
        out.push(`  | succ ${activeSplit.varName} ih =>`);
      } else {
        out.push(`  | inr ${activeSplit.varName} =>`);
      }
    }

    i += 1;
  }

  return out.join('\n');
}

export const TACTIC_CODEX = [
  { id: 'rfl', syntax: 'rfl', world: 1, example: 'theorem ex : 2 + 2 = 4 := by\n  rfl' },
  { id: 'exact', syntax: 'exact <term>', world: 1, example: 'theorem ex (P : Prop) (hp : P) : P := by\n  exact hp' },
  { id: 'decide', syntax: 'decide', world: 1, example: 'theorem ex : (true && !false) = true := by\n  decide' },
  { id: 'intro', syntax: 'intro <x>', world: 2, example: 'theorem ex (P : Prop) : P → P := by\n  intro hp\n  exact hp' },
  { id: 'apply', syntax: 'apply <f>', world: 2, example: 'theorem ex (P Q : Prop) (f : P → Q) (hp : P) : Q := by\n  apply f\n  exact hp' },
  { id: 'constructor', syntax: 'constructor', world: 3, example: 'theorem ex (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q := by\n  constructor\n  exact hp\n  exact hq' },
  { id: 'cases', syntax: 'cases <h>', world: 3, example: 'theorem ex (P Q : Prop) (h : P ∧ Q) : Q ∧ P := by\n  cases h with | intro h_1 h_2 =>\n  exact ⟨h_2, h_1⟩' },
  { id: 'left_right', syntax: 'left / right', world: 3, example: 'theorem ex (P Q : Prop) (hq : Q) : P ∨ Q := by\n  right\n  exact hq' },
  { id: 'rw', syntax: 'rw [h] / rw [← h]', world: 4, example: 'theorem ex (a b : Nat) (h : a = b) : b = a := by\n  rw [← h]' },
  { id: 'induction', syntax: 'induction <n>', world: 5, example: 'theorem ex (n : Nat) : 0 + n = n := by\n  induction n with\n  | zero => rfl\n  | succ n ih => rw [Nat.add_succ, ih]' },
  { id: 'use', syntax: 'exists <witness>', world: 5, example: 'theorem ex (n : Nat) : ∃ m : Nat, n < m := by\n  exists n + 1\n  omega' },
  { id: 'simp', syntax: 'simp [lemmas]', world: 5, example: 'simp [Nat.add_succ, ih]' },
  { id: 'omega', syntax: 'omega', world: 5, example: 'theorem ex (lo hi : Nat) (h : lo < hi) : lo + (hi - lo) / 2 < hi := by\n  omega' },
  { id: 'grind', syntax: 'grind', world: 6, example: 'theorem ex (a b : Int) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by\n  grind' },
  { id: 'bv_decide', syntax: 'bv_decide', world: 6, example: 'import Std.Tactic.BVDecide\ntheorem ex (x : BitVec 64) : (x ^^^ x) = 0 := by\n  bv_decide' },
];
