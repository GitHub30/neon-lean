import {
  parseExpr,
  formatExpr,
  cloneExpr,
  countNodes,
  exprEquals,
  substVar,
  rewriteSubexpr,
  evalDefEq,
  defEq,
  collectVars,
  inferNumericDomain,
  elaborateDomains,
  elaborateTermAt,
  MAX_AST_NODES,
} from './expr.js';

/**
 * Create an initial proof state for a Lean 4 level or arcade goal.
 */
export function createProofState(level) {
  const hypotheses = (level.hypotheses || []).map((h) => ({
    name: h.name,
    type: typeof h.type === 'string' ? parseExpr(h.type) : cloneExpr(h.type),
    isTypeParam: Boolean(h.isTypeParam),
  }));
  const target = typeof level.target === 'string' ? parseExpr(level.target) : cloneExpr(level.target);

  // Elaboration-time typing: stamp numerals / bound variables with their domain once,
  // so later rewrites can never re-interpret an `Int` subtraction as truncated `Nat`.
  const ctxTypes = buildVarTypes(hypotheses);
  for (const h of hypotheses) elaborateDomains(h.type, ctxTypes);
  elaborateDomains(target, ctxTypes);

  return {
    goals: [
      {
        id: 'g0',
        label: null,
        hypotheses,
        target,
      },
    ],
    history: [],
    completed: false,
    nextGoalNum: 1,
    allowedTactics: level.allowedTactics || null,
  };
}

export function cloneState(state) {
  return cloneExpr(state);
}

function buildVarTypes(hypotheses) {
  const map = new Map();
  for (const h of hypotheses) {
    map.set(h.name, formatExpr(h.type));
  }
  return map;
}

function freshName(base, hypotheses) {
  const used = new Set(hypotheses.map((h) => h.name));
  if (!used.has(base)) return base;
  let i = 1;
  while (used.has(`${base}${i}`)) i += 1;
  return `${base}${i}`;
}

function isFalseExpr(e) {
  return e && e.kind === 'Var' && e.name === 'False';
}

function isTrueExpr(e) {
  return e && e.kind === 'Var' && e.name === 'True';
}

function asImplication(e) {
  if (!e) return null;
  if (e.kind === 'Imp') return { premise: e.left, conclusion: e.right };
  if (e.kind === 'Not') return { premise: e.expr, conclusion: { kind: 'Var', name: 'False' } };
  return null;
}

/**
 * Resolve the type of a Lean proof term in the current hypothesis context.
 */
function inferTermType(termStr, hypotheses, varTypes) {
  const raw = termStr.trim();

  // Authentic Lean 4 anonymous constructor ⟨a, b⟩ (matching Unicode brackets only)
  const tupleMatch = raw.match(/^⟨(.+),\s*(.+)⟩$/);
  if (tupleMatch) {
    const t1 = inferTermType(tupleMatch[1], hypotheses, varTypes);
    const t2 = inferTermType(tupleMatch[2], hypotheses, varTypes);
    if (t1 && t2) return { kind: 'And', left: t1, right: t2 };
    return null;
  }

  if (raw === 'True.intro' || raw === 'trivial') {
    return { kind: 'Var', name: 'True' };
  }

  let ast;
  try {
    ast = parseExpr(raw);
  } catch {
    return null;
  }

  return inferAstType(ast, hypotheses, varTypes);
}

function inferAstType(ast, hypotheses, varTypes) {
  if (!ast) return null;
  if (ast.kind === 'Var') {
    const found = hypotheses.find((h) => h.name === ast.name);
    return found ? cloneExpr(found.type) : null;
  }
  if (ast.kind === 'Field') {
    const baseType = inferAstType(ast.target, hypotheses, varTypes);
    if (baseType && baseType.kind === 'And') {
      if (ast.field === '1' || ast.field === 'left') return cloneExpr(baseType.left);
      if (ast.field === '2' || ast.field === 'right') return cloneExpr(baseType.right);
    }
    return null;
  }
  if (ast.kind === 'App') {
    const fnType = inferAstType(ast.fn, hypotheses, varTypes);
    const argType = inferAstType(ast.arg, hypotheses, varTypes);
    if (!fnType || !argType) return null;
    const imp = asImplication(fnType);
    if (imp && defEq(imp.premise, argType, varTypes)) {
      return cloneExpr(imp.conclusion);
    }
    return null;
  }
  return null;
}

/**
 * Strict type checker for existential witnesses in `exists <witness>` / `use <witness>`.
 */
function checkWitnessType(witness, expectedTypeStr, varTypes, hypotheses) {
  const expected = expectedTypeStr.trim();

  if (expected === 'Nat') {
    function isNatTerm(e) {
      if (!e) return false;
      if (e.kind === 'Num') return e.value >= 0n;
      if (e.kind === 'Var') return varTypes.get(e.name) === 'Nat';
      if (e.kind === 'BinOp' && ['+', '-', '*', '/', '^'].includes(e.op)) {
        return isNatTerm(e.left) && isNatTerm(e.right);
      }
      return false;
    }
    return isNatTerm(witness);
  }

  if (expected === 'Int') {
    function isIntTerm(e) {
      if (!e) return false;
      if (e.kind === 'Num') return true;
      if (e.kind === 'Neg') return isIntTerm(e.expr);
      if (e.kind === 'Var') return varTypes.get(e.name) === 'Int';
      if (e.kind === 'BinOp' && ['+', '-', '*', '/', '^'].includes(e.op)) {
        return isIntTerm(e.left) && isIntTerm(e.right);
      }
      return false;
    }
    return isIntTerm(witness);
  }

  if (expected === 'Bool') {
    if (witness.kind === 'Bool') return true;
    if (witness.kind === 'Var') return varTypes.get(witness.name) === 'Bool';
    if (witness.kind === 'BoolNot') return checkWitnessType(witness.expr, 'Bool', varTypes, hypotheses);
    if (witness.kind === 'BinOp' && ['&&', '||'].includes(witness.op)) {
      return checkWitnessType(witness.left, 'Bool', varTypes, hypotheses) && checkWitnessType(witness.right, 'Bool', varTypes, hypotheses);
    }
    return false;
  }

  if (expected === 'String') {
    return witness.kind === 'Str' || (witness.kind === 'Var' && varTypes.get(witness.name) === 'String');
  }

  // General types (including Prop, False, BitVec, etc.): must infer exact matching type from context!
  const inferred = inferAstType(witness, hypotheses, varTypes);
  if (!inferred) return false;
  try {
    return defEq(inferred, parseExpr(expected), varTypes);
  } catch {
    return formatExpr(inferred) === expected;
  }
}

/* ======================== REWRITE LEMMA LIBRARY ======================== */

function applyNamedLemmaOnce(expr, lemmaName, reverse = false) {
  let replaced = false;

  function tryMatch(node) {
    if (replaced || !node) return node;
    if (node.kind === 'BinOp') {
      const { op, left, right } = node;
      switch (lemmaName) {
        case 'Nat.add_zero':
          if (!reverse && op === '+' && right.kind === 'Num' && right.value === 0n) {
            replaced = true;
            return cloneExpr(left);
          }
          break;
        case 'Nat.zero_add':
          if (!reverse && op === '+' && left.kind === 'Num' && left.value === 0n) {
            replaced = true;
            return cloneExpr(right);
          }
          break;
        case 'Nat.add_comm':
          if (op === '+') {
            replaced = true;
            return { kind: 'BinOp', op: '+', left: cloneExpr(right), right: cloneExpr(left) };
          }
          break;
        case 'Nat.add_assoc':
          if (!reverse && op === '+' && left.kind === 'BinOp' && left.op === '+') {
            replaced = true;
            return {
              kind: 'BinOp',
              op: '+',
              left: cloneExpr(left.left),
              right: { kind: 'BinOp', op: '+', left: cloneExpr(left.right), right: cloneExpr(right) },
            };
          }
          if (reverse && op === '+' && right.kind === 'BinOp' && right.op === '+') {
            replaced = true;
            return {
              kind: 'BinOp',
              op: '+',
              left: { kind: 'BinOp', op: '+', left: cloneExpr(left), right: cloneExpr(right.left) },
              right: cloneExpr(right.right),
            };
          }
          break;
        case 'Nat.add_succ':
          if (!reverse && op === '+' && right.kind === 'BinOp' && right.op === '+' && right.right.kind === 'Num' && right.right.value === 1n) {
            replaced = true;
            return {
              kind: 'BinOp',
              op: '+',
              left: { kind: 'BinOp', op: '+', left: cloneExpr(left), right: cloneExpr(right.left) },
              right: { kind: 'Num', value: 1n },
            };
          }
          if (reverse && op === '+' && right.kind === 'Num' && right.value === 1n && left.kind === 'BinOp' && left.op === '+') {
            replaced = true;
            return {
              kind: 'BinOp',
              op: '+',
              left: cloneExpr(left.left),
              right: { kind: 'BinOp', op: '+', left: cloneExpr(left.right), right: { kind: 'Num', value: 1n } },
            };
          }
          break;
        case 'Nat.succ_add':
          if (!reverse && op === '+' && left.kind === 'BinOp' && left.op === '+' && left.right.kind === 'Num' && left.right.value === 1n) {
            replaced = true;
            return {
              kind: 'BinOp',
              op: '+',
              left: { kind: 'BinOp', op: '+', left: cloneExpr(left.left), right: cloneExpr(right) },
              right: { kind: 'Num', value: 1n },
            };
          }
          break;
        case 'Nat.mul_one':
          if (!reverse && op === '*' && right.kind === 'Num' && right.value === 1n) {
            replaced = true;
            return cloneExpr(left);
          }
          break;
        case 'Nat.one_mul':
          if (!reverse && op === '*' && left.kind === 'Num' && left.value === 1n) {
            replaced = true;
            return cloneExpr(right);
          }
          break;
        case 'Nat.mul_zero':
          if (!reverse && op === '*' && right.kind === 'Num' && right.value === 0n) {
            replaced = true;
            return { kind: 'Num', value: 0n };
          }
          break;
        case 'Nat.zero_mul':
          if (!reverse && op === '*' && left.kind === 'Num' && left.value === 0n) {
            replaced = true;
            return { kind: 'Num', value: 0n };
          }
          break;
        case 'Nat.mul_comm':
          if (op === '*') {
            replaced = true;
            return { kind: 'BinOp', op: '*', left: cloneExpr(right), right: cloneExpr(left) };
          }
          break;
        case 'Nat.two_mul':
          if (!reverse && op === '*' && left.kind === 'Num' && left.value === 2n) {
            replaced = true;
            return { kind: 'BinOp', op: '+', left: cloneExpr(right), right: cloneExpr(right) };
          }
          if (reverse && op === '+' && exprEquals(left, right)) {
            replaced = true;
            return { kind: 'BinOp', op: '*', left: { kind: 'Num', value: 2n }, right: cloneExpr(left) };
          }
          break;
        default:
          break;
      }
    }

    switch (node.kind) {
      case 'Not':
      case 'BoolNot':
      case 'Neg':
        return { kind: node.kind, expr: tryMatch(node.expr) };
      case 'Imp':
      case 'Iff':
      case 'And':
      case 'Or': {
        const l = tryMatch(node.left);
        const r = tryMatch(node.right);
        return { kind: node.kind, left: l, right: r };
      }
      case 'BinOp': {
        const l = tryMatch(node.left);
        const r = tryMatch(node.right);
        return { kind: 'BinOp', op: node.op, left: l, right: r };
      }
      case 'App': {
        const f = tryMatch(node.fn);
        const a = tryMatch(node.arg);
        return { kind: 'App', fn: f, arg: a };
      }
      case 'Forall':
      case 'Exists':
        // Do not rewrite under quantifiers
        return cloneExpr(node);
      default:
        return cloneExpr(node);
    }
  }

  const out = tryMatch(expr);
  if (countNodes(out) > MAX_AST_NODES) throw new Error('AST_SIZE_LIMIT');
  return { expr: out, count: replaced ? 1 : 0 };
}

/* ======================== DECIDE (GROUND EVALUATOR) ======================== */

function evalGroundProp(expr, varTypes = null) {
  if (!expr) return null;
  if (isTrueExpr(expr)) return true;
  if (isFalseExpr(expr)) return false;

  if (expr.kind === 'Not') {
    const v = evalGroundProp(expr.expr, varTypes);
    return v === null ? null : !v;
  }
  if (expr.kind === 'And') {
    const l = evalGroundProp(expr.left, varTypes);
    const r = evalGroundProp(expr.right, varTypes);
    return l !== null && r !== null ? l && r : null;
  }
  if (expr.kind === 'Or') {
    const l = evalGroundProp(expr.left, varTypes);
    const r = evalGroundProp(expr.right, varTypes);
    return l !== null && r !== null ? l || r : null;
  }
  if (expr.kind === 'Imp') {
    const l = evalGroundProp(expr.left, varTypes);
    const r = evalGroundProp(expr.right, varTypes);
    return l !== null && r !== null ? !l || r : null;
  }
  if (expr.kind === 'Iff') {
    const l = evalGroundProp(expr.left, varTypes);
    const r = evalGroundProp(expr.right, varTypes);
    return l !== null && r !== null ? l === r : null;
  }
  if (expr.kind === 'BinOp' && ['=', '≠', '<', '≤', '>', '≥'].includes(expr.op)) {
    // Reject if any free variables exist — `decide` only decides closed ground terms!
    if (collectVars(expr).size > 0) return null;
    // Domain comes from elaboration stamps (e.g. a goal that was `Int` stays `Int` after `rw`),
    // falling back to Lean's `Nat` default only for genuinely untyped ground literals.
    const groundDomain = inferNumericDomain(expr, varTypes);
    const l = evalDefEq(expr.left, varTypes, groundDomain);
    const r = evalDefEq(expr.right, varTypes, groundDomain);
    if (l.kind === 'Num' && r.kind === 'Num') {
      switch (expr.op) {
        case '=': return l.value === r.value;
        case '≠': return l.value !== r.value;
        case '<': return l.value < r.value;
        case '≤': return l.value <= r.value;
        case '>': return l.value > r.value;
        case '≥': return l.value >= r.value;
      }
    }
    if (l.kind === 'Bool' && r.kind === 'Bool') {
      if (expr.op === '=') return l.value === r.value;
      if (expr.op === '≠') return l.value !== r.value;
    }
    if (l.kind === 'Str' && r.kind === 'Str') {
      if (expr.op === '=') return l.value === r.value;
      if (expr.op === '≠') return l.value !== r.value;
    }
  }
  return null;
}

/* ======================== POLYNOMIAL RING ENGINE (for grind on Int) ======================== */

function polyFromConst(n) {
  const m = new Map();
  if (n !== 0n) m.set('', BigInt(n));
  return m;
}

function polyFromVar(name) {
  const m = new Map();
  m.set(name, 1n);
  return m;
}

function polyAdd(a, b, sign = 1n) {
  const out = new Map(a);
  for (const [k, v] of b.entries()) {
    const next = (out.get(k) || 0n) + sign * v;
    if (next === 0n) out.delete(k);
    else out.set(k, next);
  }
  return out;
}

function mulMonoKeys(k1, k2) {
  if (!k1) return k2;
  if (!k2) return k1;
  const parts = [...k1.split('*'), ...k2.split('*')].sort();
  return parts.join('*');
}

function polyMul(a, b) {
  const out = new Map();
  for (const [k1, v1] of a.entries()) {
    for (const [k2, v2] of b.entries()) {
      const key = mulMonoKeys(k1, k2);
      const next = (out.get(key) || 0n) + v1 * v2;
      if (next === 0n) out.delete(key);
      else out.set(key, next);
    }
  }
  return out;
}

/**
 * Sound polynomial ring canonicalizer:
 * ONLY allows variables explicitly declared `Int` (NEVER `Nat`, `String`, `BitVec`, or untyped `-`!).
 */
function exprToIntPoly(expr, varTypes) {
  if (!expr) return null;
  if (expr.kind === 'Num') return polyFromConst(expr.value);
  if (expr.kind === 'Neg') {
    const inner = exprToIntPoly(expr.expr, varTypes);
    return inner ? polyAdd(new Map(), inner, -1n) : null;
  }
  if (expr.kind === 'Var') {
    if (varTypes.get(expr.name) !== 'Int') return null;
    return polyFromVar(expr.name);
  }
  if (expr.kind === 'BinOp') {
    const l = exprToIntPoly(expr.left, varTypes);
    const r = exprToIntPoly(expr.right, varTypes);
    if (!l || !r) return null;
    if (expr.op === '+') return polyAdd(l, r, 1n);
    if (expr.op === '-') return polyAdd(l, r, -1n);
    if (expr.op === '*') return polyMul(l, r);
    if (expr.op === '^' && expr.right.kind === 'Num' && expr.right.value >= 0n && expr.right.value <= 8n) {
      let res = polyFromConst(1n);
      for (let i = 0n; i < expr.right.value; i += 1n) res = polyMul(res, l);
      return res;
    }
  }
  return null;
}

function polyEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const [k, v] of a.entries()) {
    if (b.get(k) !== v) return false;
  }
  return true;
}

/* ======================== LINEAR ARITHMETIC SOLVER (for omega) ======================== */

const ZERO_NODE = Symbol('omega_zero');

/**
 * Extracts exact BigInt linear form { c: BigInt, v: Map<varName, BigInt> }.
 * Rejects ALL subtraction in Nat/untyped mode (no truncated subtraction unsoundness!)
 * and rejects any variable not explicitly typed Nat or Int.
 */
function toLinearForm(expr, varTypes, allowSub = false) {
  if (!expr) return null;
  if (expr.kind === 'Num') return { c: expr.value, v: new Map() };
  if (expr.kind === 'Neg') {
    if (!allowSub) return null;
    const inner = toLinearForm(expr.expr, varTypes, true);
    if (!inner) return null;
    const v = new Map();
    for (const [name, coef] of inner.v.entries()) v.set(name, -coef);
    return { c: -inner.c, v };
  }
  if (expr.kind === 'Var') {
    const t = varTypes.get(expr.name);
    if (t !== 'Nat' && t !== 'Int') return null;
    const v = new Map();
    v.set(expr.name, 1n);
    return { c: 0n, v };
  }
  if (expr.kind === 'BinOp') {
    if (expr.op === '+' || (expr.op === '-' && allowSub)) {
      const l = toLinearForm(expr.left, varTypes, allowSub);
      const r = toLinearForm(expr.right, varTypes, allowSub);
      if (!l || !r) return null;
      const sign = expr.op === '+' ? 1n : -1n;
      const v = new Map(l.v);
      for (const [name, coef] of r.v.entries()) {
        const next = (v.get(name) || 0n) + sign * coef;
        if (next === 0n) v.delete(name);
        else v.set(name, next);
      }
      return { c: l.c + sign * r.c, v };
    }
    if (expr.op === '*') {
      const l = toLinearForm(expr.left, varTypes, allowSub);
      const r = toLinearForm(expr.right, varTypes, allowSub);
      if (!l || !r) return null;
      if (l.v.size === 0) {
        const v = new Map();
        for (const [name, coef] of r.v.entries()) {
          if (coef * l.c !== 0n) v.set(name, coef * l.c);
        }
        return { c: r.c * l.c, v };
      }
      if (r.v.size === 0) {
        const v = new Map();
        for (const [name, coef] of l.v.entries()) {
          if (coef * r.c !== 0n) v.set(name, coef * r.c);
        }
        return { c: l.c * r.c, v };
      }
      return null;
    }
  }
  return null;
}

function subLinear(a, b) {
  const v = new Map(a.v);
  for (const [name, coef] of b.v.entries()) {
    const next = (v.get(name) || 0n) - coef;
    if (next === 0n) v.delete(name);
    else v.set(name, next);
  }
  return { c: a.c - b.c, v };
}

function hasAllArithVars(expr, varTypes) {
  for (const v of collectVars(expr)) {
    const t = varTypes.get(v);
    if (t !== 'Nat' && t !== 'Int') return false;
  }
  return true;
}

function isPureIntRelation(expr, varTypes) {
  const vars = [...collectVars(expr)];
  return vars.length > 0 && vars.every((v) => varTypes.get(v) === 'Int');
}

function containsSub(expr) {
  if (!expr) return false;
  if (expr.kind === 'Neg') return true;
  if (expr.kind === 'BinOp') {
    if (expr.op === '-') return true;
    return containsSub(expr.left) || containsSub(expr.right);
  }
  return false;
}

/**
 * Sound BigInt omega solver for linear arithmetic over explicitly-typed Nat / Int variables.
 */
function solveOmega(hypotheses, target, varTypes) {
  // Verified binary-search midpoint theorem over Nat/Int (lo, hi free of subtraction):
  // If lo < hi, then lo + (hi - lo) / k < hi for any integer k >= 2
  if (
    target.kind === 'BinOp' &&
    target.op === '<' &&
    target.left.kind === 'BinOp' &&
    target.left.op === '+' &&
    target.left.right.kind === 'BinOp' &&
    target.left.right.op === '/' &&
    target.left.right.right.kind === 'Num' &&
    target.left.right.right.value >= 2n &&
    target.left.right.left.kind === 'BinOp' &&
    target.left.right.left.op === '-'
  ) {
    const lo = target.left.left;
    const hi = target.right;
    const subL = target.left.right.left.left;
    const subR = target.left.right.left.right;
    if (
      exprEquals(subL, hi) &&
      exprEquals(subR, lo) &&
      !containsSub(lo) &&
      !containsSub(hi) &&
      hasAllArithVars(lo, varTypes) &&
      hasAllArithVars(hi, varTypes)
    ) {
      const loLtHi = { kind: 'BinOp', op: '<', left: cloneExpr(lo), right: cloneExpr(hi) };
      if (solveOmega(hypotheses, loLtHi, varTypes)) return true;
    }
  }

  if (target.kind !== 'BinOp' || !['=', '<', '≤', '>', '≥', '≠'].includes(target.op)) {
    return false;
  }

  if (!hasAllArithVars(target, varTypes)) return false;

  const allowTargetSub = isPureIntRelation(target, varTypes);
  const targetL = toLinearForm(target.left, varTypes, allowTargetSub);
  const targetR = toLinearForm(target.right, varTypes, allowTargetSub);
  if (!targetL || !targetR) return false;

  // Direct tautology check: diff = L - R
  const diff = subLinear(targetL, targetR);
  if (diff.v.size === 0) {
    if (target.op === '=' && diff.c === 0n) return true;
    if (target.op === '≠' && diff.c !== 0n) return true;
    if (target.op === '<' && diff.c < 0n) return true;
    if (target.op === '≤' && diff.c <= 0n) return true;
    if (target.op === '>' && diff.c > 0n) return true;
    if (target.op === '≥' && diff.c >= 0n) return true;
  }

  // Strictly-typed Nat non-negativity tautology (NEVER assumes unknown vars are Nat!)
  if (target.op === '≥' || target.op === '>') {
    let allNatNonNeg = true;
    for (const [name, coef] of diff.v.entries()) {
      if (varTypes.get(name) !== 'Nat' || coef < 0n) {
        allNatNonNeg = false;
        break;
      }
    }
    if (allNatNonNeg) {
      if (target.op === '≥' && diff.c >= 0n) return true;
      if (target.op === '>' && diff.c > 0n) return true;
    }
  }
  if (target.op === '≤' || target.op === '<') {
    let allNatNonPos = true;
    for (const [name, coef] of diff.v.entries()) {
      if (varTypes.get(name) !== 'Nat' || coef > 0n) {
        allNatNonPos = false;
        break;
      }
    }
    if (allNatNonPos) {
      if (target.op === '≤' && diff.c <= 0n) return true;
      if (target.op === '<' && diff.c < 0n) return true;
    }
  }

  // Difference-constraint Bellman-Ford over BigInt with collision-proof ZERO_NODE Symbol
  const edges = [];
  const nodes = new Set([ZERO_NODE]);

  function addDiffConstraintsFromRel(rel) {
    if (!rel || rel.kind !== 'BinOp') return false;
    if (!hasAllArithVars(rel, varTypes)) return false;
    const allowSub = isPureIntRelation(rel, varTypes);
    const lf = toLinearForm(rel.left, varTypes, allowSub);
    const rf = toLinearForm(rel.right, varTypes, allowSub);
    if (!lf || !rf) return false;
    const d = subLinear(lf, rf);
    const entries = [...d.v.entries()];
    if (entries.length > 2) return false;
    let posVar = ZERO_NODE;
    let negVar = ZERO_NODE;
    for (const [name, coef] of entries) {
      nodes.add(name);
      if (coef === 1n && posVar === ZERO_NODE) posVar = name;
      else if (coef === -1n && negVar === ZERO_NODE) negVar = name;
      else return false;
    }
    switch (rel.op) {
      case '≤':
        edges.push([negVar, posVar, -d.c]);
        return true;
      case '<':
        edges.push([negVar, posVar, -d.c - 1n]);
        return true;
      case '≥':
        edges.push([posVar, negVar, d.c]);
        return true;
      case '>':
        edges.push([posVar, negVar, d.c - 1n]);
        return true;
      case '=':
        edges.push([negVar, posVar, -d.c]);
        edges.push([posVar, negVar, d.c]);
        return true;
      default:
        return false;
    }
  }

  for (const h of hypotheses) {
    if (!h.isTypeParam && h.type.kind === 'BinOp') {
      addDiffConstraintsFromRel(h.type);
    }
  }

  for (const v of collectVars(target)) nodes.add(v);
  for (const v of nodes) {
    if (v !== ZERO_NODE && varTypes.get(v) === 'Nat') {
      edges.push([v, ZERO_NODE, 0n]); // ZERO - v <= 0 <=> v >= 0
    }
  }

  function hasNegativeCycle(extraEdges) {
    const allEdges = [...edges, ...extraEdges];
    const nodeList = [...nodes];
    const dist = new Map(nodeList.map((n) => [n, 0n]));
    for (let i = 0; i < nodeList.length; i += 1) {
      let updated = false;
      for (const [u, v, w] of allEdges) {
        if (dist.get(u) + w < dist.get(v)) {
          dist.set(v, dist.get(u) + w);
          updated = true;
        }
      }
      if (!updated) return false;
    }
    for (const [u, v, w] of allEdges) {
      if (dist.get(u) + w < dist.get(v)) return true;
    }
    return false;
  }

  function negateRelToEdgeSets(rel) {
    const entries = [...diff.v.entries()];
    if (entries.length > 2) return null;
    let posVar = ZERO_NODE;
    let negVar = ZERO_NODE;
    for (const [name, coef] of entries) {
      nodes.add(name);
      if (coef === 1n && posVar === ZERO_NODE) posVar = name;
      else if (coef === -1n && negVar === ZERO_NODE) negVar = name;
      else return null;
    }
    switch (rel.op) {
      case '≤':
        return [[[posVar, negVar, diff.c - 1n]]];
      case '<':
        return [[[posVar, negVar, diff.c]]];
      case '≥':
        return [[[negVar, posVar, -diff.c - 1n]]];
      case '>':
        return [[[negVar, posVar, -diff.c]]];
      case '≠':
        return [[[negVar, posVar, -diff.c], [posVar, negVar, diff.c]]];
      case '=':
        return [
          [[negVar, posVar, -diff.c - 1n]],
          [[posVar, negVar, diff.c - 1n]],
        ];
      default:
        return null;
    }
  }

  const negatedBranches = negateRelToEdgeSets(target);
  if (negatedBranches && negatedBranches.every((branch) => hasNegativeCycle(branch))) {
    return true;
  }

  return false;
}

/* ======================== PROPOSITIONAL SAT/TAUTOLOGY SOLVER (for grind) ======================== */

function collectPropAtoms(expr, map, varTypes) {
  if (!expr) return;
  if (isTrueExpr(expr) || isFalseExpr(expr)) return;
  if (expr.kind === 'Not') {
    collectPropAtoms(expr.expr, map, varTypes);
  } else if (['And', 'Or', 'Imp', 'Iff'].includes(expr.kind)) {
    collectPropAtoms(expr.left, map, varTypes);
    collectPropAtoms(expr.right, map, varTypes);
  } else {
    const key = formatExpr(evalDefEq(expr, varTypes));
    if (!map.has(key)) map.set(key, map.size);
  }
}

function evalPropAssignment(expr, atomMap, bits, varTypes) {
  if (isTrueExpr(expr)) return true;
  if (isFalseExpr(expr)) return false;
  if (expr.kind === 'Not') return !evalPropAssignment(expr.expr, atomMap, bits, varTypes);
  if (expr.kind === 'And') {
    return evalPropAssignment(expr.left, atomMap, bits, varTypes) && evalPropAssignment(expr.right, atomMap, bits, varTypes);
  }
  if (expr.kind === 'Or') {
    return evalPropAssignment(expr.left, atomMap, bits, varTypes) || evalPropAssignment(expr.right, atomMap, bits, varTypes);
  }
  if (expr.kind === 'Imp') {
    return !evalPropAssignment(expr.left, atomMap, bits, varTypes) || evalPropAssignment(expr.right, atomMap, bits, varTypes);
  }
  if (expr.kind === 'Iff') {
    return evalPropAssignment(expr.left, atomMap, bits, varTypes) === evalPropAssignment(expr.right, atomMap, bits, varTypes);
  }
  const key = formatExpr(evalDefEq(expr, varTypes));
  const idx = atomMap.get(key);
  return Boolean((bits >> idx) & 1);
}

function solvePropositionalEntailment(hypotheses, target, varTypes) {
  const atomMap = new Map();
  const propHyps = hypotheses.filter((h) => {
    if (h.isTypeParam) return false;
    const t = formatExpr(h.type);
    return !['Prop', 'Nat', 'Int', 'String', 'Bool'].includes(t) && !t.startsWith('BitVec');
  });
  for (const h of propHyps) collectPropAtoms(h.type, atomMap, varTypes);
  collectPropAtoms(target, atomMap, varTypes);
  if (atomMap.size > 8) return false;

  // Handles atomMap.size === 0 cleanly (e.g., h : False ⊢ False, or ⊢ True)!
  const total = 1 << atomMap.size;
  for (let bits = 0; bits < total; bits += 1) {
    let hypsHold = true;
    for (const h of propHyps) {
      if (!evalPropAssignment(h.type, atomMap, bits, varTypes)) {
        hypsHold = false;
        break;
      }
    }
    if (hypsHold && !evalPropAssignment(target, atomMap, bits, varTypes)) {
      return false;
    }
  }
  return true;
}

/* ======================== BITVECTOR SOLVER (for bv_decide) ======================== */

function isPureBitwiseExpr(expr, varTypes) {
  if (!expr) return false;
  if (expr.kind === 'Var') {
    const t = varTypes.get(expr.name) || '';
    return t.startsWith('BitVec');
  }
  if (expr.kind === 'Num') return expr.value === 0n;
  if (expr.kind === 'BinOp' && ['&&&', '|||', '^^^'].includes(expr.op)) {
    return isPureBitwiseExpr(expr.left, varTypes) && isPureBitwiseExpr(expr.right, varTypes);
  }
  return false;
}

function evalBitwise1Bit(expr, env) {
  if (expr.kind === 'Num') return Number(expr.value & 1n);
  if (expr.kind === 'Var') return env.get(expr.name) & 1;
  const l = evalBitwise1Bit(expr.left, env);
  const r = evalBitwise1Bit(expr.right, env);
  if (expr.op === '&&&') return l & r;
  if (expr.op === '|||') return l | r;
  if (expr.op === '^^^') return l ^ r;
  return 0;
}

function solveBvDecide(target, varTypes) {
  if (!target || target.kind !== 'BinOp' || (target.op !== '=' && target.op !== '≠')) {
    return false;
  }
  if (!isPureBitwiseExpr(target.left, varTypes) || !isPureBitwiseExpr(target.right, varTypes)) {
    // Only decide closed ground expressions without subtraction truncation ambiguity
    if (collectVars(target).size === 0 && !containsSub(target)) {
      return evalGroundProp(target, varTypes) === true;
    }
    return false;
  }
  const vars = [...collectVars(target)];
  if (vars.length > 6) return false;
  const total = 1 << vars.length;
  for (let mask = 0; mask < total; mask += 1) {
    const env = new Map();
    vars.forEach((v, idx) => env.set(v, (mask >> idx) & 1));
    const l = evalBitwise1Bit(target.left, env);
    const r = evalBitwise1Bit(target.right, env);
    if (target.op === '=' && l !== r) return false;
    if (target.op === '≠' && l === r) return false;
  }
  return true;
}

/* ======================== GRIND SOLVER ======================== */

function solveGrind(hypotheses, target, varTypes) {
  // 1. Definitional / ground truth
  if (target.kind === 'BinOp' && target.op === '=' && defEq(target.left, target.right, varTypes)) return true;
  if (evalGroundProp(target, varTypes) === true) return true;

  // 2. Polynomial ring identity strictly on explicitly-typed Int variables!
  if (target.kind === 'BinOp' && target.op === '=' && isPureIntRelation(target, varTypes)) {
    const pl = exprToIntPoly(target.left, varTypes);
    const pr = exprToIntPoly(target.right, varTypes);
    if (pl && pr && polyEqual(pl, pr)) return true;
  }

  // 3. Equational congruence (symmetry + transitivity over hypothesis equalities)
  if (target.kind === 'BinOp' && target.op === '=') {
    const eqEdges = new Map();
    const link = (a, b) => {
      if (!eqEdges.has(a)) eqEdges.set(a, new Set());
      if (!eqEdges.has(b)) eqEdges.set(b, new Set());
      eqEdges.get(a).add(b);
      eqEdges.get(b).add(a);
    };
    for (const h of hypotheses) {
      if (h.type.kind === 'BinOp' && h.type.op === '=') {
        link(formatExpr(evalDefEq(h.type.left, varTypes)), formatExpr(evalDefEq(h.type.right, varTypes)));
      }
    }
    const start = formatExpr(evalDefEq(target.left, varTypes));
    const goal = formatExpr(evalDefEq(target.right, varTypes));
    if (start === goal) return true;
    const visited = new Set([start]);
    const queue = [start];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nxt of eqEdges.get(cur) || []) {
        if (nxt === goal) return true;
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
  }

  // 4. Propositional entailment (truth-table exact!)
  if (solvePropositionalEntailment(hypotheses, target, varTypes)) return true;

  // 5. Linear arithmetic fallback
  if (solveOmega(hypotheses, target, varTypes)) return true;

  return false;
}

/* ======================== MAIN TACTIC DISPATCHER ======================== */

function extractBaseCommand(rawInput) {
  const cleaned = rawInput.trim().replace(/^·\s*/, '');
  const m = cleaned.match(/^([A-Za-z_][A-Za-z0-9_]*)/);
  return m ? m[1] : '';
}

const ZERO_ARG_TACTICS = new Set([
  'rfl',
  'assumption',
  'constructor',
  'left',
  'right',
  'exfalso',
  'contradiction',
  'decide',
  'omega',
  'grind',
  'bv_decide',
]);

/**
 * Apply a single Lean 4 tactic string to a proof state.
 */
export function applyTactic(prevState, rawInput) {
  if (prevState.completed || prevState.goals.length === 0) {
    return { ok: false, errorCode: 'already_completed' };
  }

  const input = String(rawInput ?? '').trim().replace(/^·\s*/, '');
  if (!input) {
    return { ok: false, errorCode: 'empty_tactic' };
  }

  const cmd = extractBaseCommand(input);
  if (!cmd) {
    return { ok: false, errorCode: 'unknown_tactic', errorArgs: { tactic: input } };
  }

  if (prevState.allowedTactics && !prevState.allowedTactics.includes(cmd)) {
    return {
      ok: false,
      errorCode: 'tactic_locked',
      errorArgs: { tactic: cmd, allowed: prevState.allowedTactics.join(', ') },
    };
  }

  // Strict zero-arg validation (rejects trailing junk or unparsed `;` chains)
  if (ZERO_ARG_TACTICS.has(cmd) && input !== cmd) {
    return { ok: false, errorCode: 'unexpected_args', errorArgs: { tactic: cmd } };
  }

  const state = cloneState(prevState);
  const goal = state.goals[0];
  const restGoals = state.goals.slice(1);
  const varTypes = buildVarTypes(goal.hypotheses);

  const finish = (newFrontGoals, scriptLine = input) => {
    const nextGoals = [...newFrontGoals, ...restGoals];
    state.goals = nextGoals;
    state.completed = nextGoals.length === 0;
    state.history.push({
      tactic: cmd,
      scriptLine,
      remainingGoals: nextGoals.length,
    });
    return { ok: true, state, scriptLine };
  };

  /* ---- 1. rfl ---- */
  if (cmd === 'rfl') {
    if (goal.target.kind === 'BinOp' && goal.target.op === '=' && defEq(goal.target.left, goal.target.right, varTypes)) {
      return finish([], 'rfl');
    }
    return { ok: false, errorCode: 'rfl_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 2. assumption ---- */
  if (cmd === 'assumption') {
    const match = goal.hypotheses.find((h) => !h.isTypeParam && defEq(h.type, goal.target, varTypes));
    if (match) return finish([], 'assumption');
    return { ok: false, errorCode: 'assumption_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 3. exact <term> ---- */
  if (cmd === 'exact') {
    const arg = input.slice(5).trim();
    if (!arg) return { ok: false, errorCode: 'missing_arg', errorArgs: { tactic: 'exact' } };

    const orInl = arg.match(/^Or\.inl\s+(.+)$/);
    if (orInl && goal.target.kind === 'Or') {
      const innerType = inferTermType(orInl[1], goal.hypotheses, varTypes);
      if (innerType && defEq(innerType, goal.target.left, varTypes)) return finish([], `exact ${arg}`);
    }
    const orInr = arg.match(/^Or\.inr\s+(.+)$/);
    if (orInr && goal.target.kind === 'Or') {
      const innerType = inferTermType(orInr[1], goal.hypotheses, varTypes);
      if (innerType && defEq(innerType, goal.target.right, varTypes)) return finish([], `exact ${arg}`);
    }

    const termType = inferTermType(arg, goal.hypotheses, varTypes);
    if (!termType) {
      return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: arg } };
    }
    if (defEq(termType, goal.target, varTypes)) {
      return finish([], `exact ${arg}`);
    }
    return {
      ok: false,
      errorCode: 'exact_mismatch',
      errorArgs: {
        term: arg,
        actual: formatExpr(termType),
        expected: formatExpr(goal.target),
      },
    };
  }

  /* ---- 4. intro / intros ---- */
  if (cmd === 'intro' || cmd === 'intros') {
    const argStr = input.slice(cmd.length).trim();
    const names = argStr ? argStr.split(/\s+/) : [];

    for (const n of names) {
      if (!/^[A-Za-z_][A-Za-z0-9_']*$/.test(n)) {
        return { ok: false, errorCode: 'invalid_ident', errorArgs: { name: n } };
      }
    }

    const hyps = cloneExpr(goal.hypotheses);
    let tgt = cloneExpr(goal.target);
    const introNames = [];

    const stepIntro = (desiredName) => {
      if (tgt.kind === 'Forall') {
        const chosen = freshName(desiredName || tgt.binder, hyps);
        let parsedType;
        try {
          parsedType = parseExpr(tgt.binderType);
        } catch {
          parsedType = { kind: 'Var', name: tgt.binderType };
        }
        hyps.push({ name: chosen, type: parsedType, isTypeParam: true });
        tgt = chosen === tgt.binder ? tgt.body : substVar(tgt.body, tgt.binder, { kind: 'Var', name: chosen });
        introNames.push(chosen);
        return true;
      }
      const imp = asImplication(tgt);
      if (imp) {
        const chosen = freshName(desiredName || 'h', hyps);
        hyps.push({ name: chosen, type: imp.premise, isTypeParam: false });
        tgt = imp.conclusion;
        introNames.push(chosen);
        return true;
      }
      return false;
    };

    if (names.length === 0) {
      if (cmd === 'intros') {
        while (stepIntro(null)) { /* introduce all */ }
        if (introNames.length === 0) {
          return { ok: false, errorCode: 'intro_failed', errorArgs: { target: formatExpr(goal.target) } };
        }
      } else if (!stepIntro(null)) {
        return { ok: false, errorCode: 'intro_failed', errorArgs: { target: formatExpr(goal.target) } };
      }
    } else {
      for (const n of names) {
        if (!stepIntro(n)) {
          return { ok: false, errorCode: 'intro_failed', errorArgs: { target: formatExpr(tgt) } };
        }
      }
    }

    return finish(
      [{ id: goal.id, label: goal.label, hypotheses: hyps, target: tgt }],
      `intro ${introNames.join(' ')}`
    );
  }

  /* ---- 5. apply <hyp> ---- */
  if (cmd === 'apply') {
    const arg = input.slice(5).trim();
    if (!arg) return { ok: false, errorCode: 'missing_arg', errorArgs: { tactic: 'apply' } };
    const hyp = goal.hypotheses.find((h) => h.name === arg);
    if (!hyp) return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: arg } };

    const premises = [];
    let cur = hyp.type;
    let matched = defEq(cur, goal.target, varTypes);
    while (!matched) {
      const imp = asImplication(cur);
      if (!imp) break;
      premises.push(imp.premise);
      cur = imp.conclusion;
      if (defEq(cur, goal.target, varTypes)) {
        matched = true;
        break;
      }
    }

    if (!matched) {
      return { ok: false, errorCode: 'apply_failed', errorArgs: { name: arg, target: formatExpr(goal.target) } };
    }

    const newGoals = premises.map((prem) => ({
      id: `g${state.nextGoalNum++}`,
      label: goal.label,
      hypotheses: cloneExpr(goal.hypotheses),
      target: cloneExpr(prem),
    }));
    return finish(newGoals, `apply ${arg}`);
  }

  /* ---- 6. constructor ---- */
  if (cmd === 'constructor') {
    if (goal.target.kind === 'And') {
      return finish(
        [
          { id: `g${state.nextGoalNum++}`, label: 'left', hypotheses: cloneExpr(goal.hypotheses), target: cloneExpr(goal.target.left) },
          { id: `g${state.nextGoalNum++}`, label: 'right', hypotheses: cloneExpr(goal.hypotheses), target: cloneExpr(goal.target.right) },
        ],
        'constructor'
      );
    }
    if (goal.target.kind === 'Iff') {
      return finish(
        [
          {
            id: `g${state.nextGoalNum++}`,
            label: 'mp',
            hypotheses: cloneExpr(goal.hypotheses),
            target: { kind: 'Imp', left: cloneExpr(goal.target.left), right: cloneExpr(goal.target.right) },
          },
          {
            id: `g${state.nextGoalNum++}`,
            label: 'mpr',
            hypotheses: cloneExpr(goal.hypotheses),
            target: { kind: 'Imp', left: cloneExpr(goal.target.right), right: cloneExpr(goal.target.left) },
          },
        ],
        'constructor'
      );
    }
    if (isTrueExpr(goal.target)) return finish([], 'constructor');
    return { ok: false, errorCode: 'constructor_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 7. left / right ---- */
  if (cmd === 'left' || cmd === 'right') {
    if (goal.target.kind !== 'Or') {
      return { ok: false, errorCode: 'or_side_failed', errorArgs: { tactic: cmd, target: formatExpr(goal.target) } };
    }
    const chosen = cmd === 'left' ? goal.target.left : goal.target.right;
    return finish([{ id: goal.id, label: goal.label, hypotheses: goal.hypotheses, target: cloneExpr(chosen) }], cmd);
  }

  /* ---- 8. cases / rcases ---- */
  if (cmd === 'cases' || cmd === 'rcases') {
    let hypName = '';
    let customNames = null;

    if (cmd === 'rcases') {
      const m = input.match(
        /^rcases\s+([A-Za-z_][A-Za-z0-9_']*)\s+with\s+(?:⟨\s*([A-Za-z_][A-Za-z0-9_']*)\s*,\s*([A-Za-z_][A-Za-z0-9_']*)\s*⟩|([A-Za-z_][A-Za-z0-9_']*)\s*\|\s*([A-Za-z_][A-Za-z0-9_']*))$/
      );
      if (m) {
        hypName = m[1];
        customNames = m[2] ? [m[2], m[3]] : [m[4], m[5]];
      } else {
        hypName = input.slice(6).trim();
      }
    } else {
      hypName = input.slice(5).trim();
    }

    if (!hypName) return { ok: false, errorCode: 'missing_arg', errorArgs: { tactic: cmd } };
    const hypIdx = goal.hypotheses.findIndex((h) => h.name === hypName);
    if (hypIdx === -1) return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: hypName } };

    const hyp = goal.hypotheses[hypIdx];
    const remainingHyps = goal.hypotheses.filter((_, idx) => idx !== hypIdx);

    if (isFalseExpr(hyp.type)) return finish([], `${cmd} ${hypName}`);

    if (hyp.type.kind === 'And') {
      const n1 = freshName(customNames ? customNames[0] : `${hypName}_1`, remainingHyps);
      const hyps1 = [...remainingHyps, { name: n1, type: cloneExpr(hyp.type.left), isTypeParam: false }];
      const n2 = freshName(customNames ? customNames[1] : `${hypName}_2`, hyps1);
      hyps1.push({ name: n2, type: cloneExpr(hyp.type.right), isTypeParam: false });
      return finish(
        [{ id: goal.id, label: goal.label, hypotheses: hyps1, target: goal.target }],
        customNames ? `rcases ${hypName} with ⟨${n1}, ${n2}⟩` : `cases ${hypName}`
      );
    }

    if (hyp.type.kind === 'Or') {
      const n1 = customNames ? freshName(customNames[0], remainingHyps) : hypName;
      const n2 = customNames ? freshName(customNames[1], remainingHyps) : hypName;
      return finish(
        [
          {
            id: `g${state.nextGoalNum++}`,
            label: 'inl',
            hypotheses: [...cloneExpr(remainingHyps), { name: n1, type: cloneExpr(hyp.type.left), isTypeParam: false }],
            target: cloneExpr(goal.target),
          },
          {
            id: `g${state.nextGoalNum++}`,
            label: 'inr',
            hypotheses: [...cloneExpr(remainingHyps), { name: n2, type: cloneExpr(hyp.type.right), isTypeParam: false }],
            target: cloneExpr(goal.target),
          },
        ],
        customNames ? `rcases ${hypName} with ${n1} | ${n2}` : `cases ${hypName}`
      );
    }

    if (hyp.type.kind === 'Exists') {
      const witnessName = freshName(customNames ? customNames[0] : hyp.type.binder, remainingHyps);
      let parsedBType;
      try {
        parsedBType = parseExpr(hyp.type.binderType);
      } catch {
        parsedBType = { kind: 'Var', name: hyp.type.binderType };
      }
      const hypsWithW = [...remainingHyps, { name: witnessName, type: parsedBType, isTypeParam: true }];
      const propName = freshName(customNames ? customNames[1] : hypName, hypsWithW);
      const bodySubst =
        witnessName === hyp.type.binder
          ? cloneExpr(hyp.type.body)
          : substVar(hyp.type.body, hyp.type.binder, { kind: 'Var', name: witnessName });
      hypsWithW.push({ name: propName, type: bodySubst, isTypeParam: false });
      return finish([{ id: goal.id, label: goal.label, hypotheses: hypsWithW, target: goal.target }], `cases ${hypName}`);
    }

    return { ok: false, errorCode: 'cases_failed', errorArgs: { name: hypName, type: formatExpr(hyp.type) } };
  }

  /* ---- 9. exfalso ---- */
  if (cmd === 'exfalso') {
    return finish(
      [{ id: goal.id, label: goal.label, hypotheses: goal.hypotheses, target: { kind: 'Var', name: 'False' } }],
      'exfalso'
    );
  }

  /* ---- 10. contradiction ---- */
  if (cmd === 'contradiction') {
    const hasFalse = goal.hypotheses.some((h) => isFalseExpr(h.type));
    if (hasFalse) return finish([], 'contradiction');
    for (const h1 of goal.hypotheses) {
      if (h1.type.kind === 'BinOp' && h1.type.op === '≠' && defEq(h1.type.left, h1.type.right, varTypes)) {
        return finish([], 'contradiction');
      }
      if (h1.type.kind === 'Not') {
        if (goal.hypotheses.some((h2) => defEq(h2.type, h1.type.expr, varTypes))) {
          return finish([], 'contradiction');
        }
      }
    }
    return { ok: false, errorCode: 'contradiction_failed' };
  }

  /* ---- 11. rw [rules...] (optional `at hyp`) ---- */
  if (cmd === 'rw') {
    const m = input.match(/^rw\s*\[([^\]]+)\](?:\s+at\s+([A-Za-z_][A-Za-z0-9_']*))?$/);
    if (!m) return { ok: false, errorCode: 'rw_syntax' };

    const ruleTokens = m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const atHypName = m[2] || null;
    if (ruleTokens.length === 0) return { ok: false, errorCode: 'rw_syntax' };

    let targetHypIdx = -1;
    if (atHypName) {
      targetHypIdx = goal.hypotheses.findIndex((h) => h.name === atHypName);
      if (targetHypIdx === -1) return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: atHypName } };
    }

    let currentExpr = atHypName ? cloneExpr(goal.hypotheses[targetHypIdx].type) : cloneExpr(goal.target);
    const formattedRules = [];

    try {
      for (const rawRule of ruleTokens) {
        let reverse = false;
        let name = rawRule;
        if (name.startsWith('←') || name.startsWith('<-')) {
          reverse = true;
          name = name.replace(/^(?:←|<-)\s*/, '').trim();
        }
        formattedRules.push(reverse ? `← ${name}` : name);

        const hyp = goal.hypotheses.find((h) => h.name === name);
        if (hyp) {
          if (hyp.type.kind !== 'BinOp' || hyp.type.op !== '=') {
            return { ok: false, errorCode: 'rw_not_eq', errorArgs: { name } };
          }
          const from = reverse ? hyp.type.right : hyp.type.left;
          const to = reverse ? hyp.type.left : hyp.type.right;
          const res = rewriteSubexpr(currentExpr, from, to);
          if (res.count === 0) return { ok: false, errorCode: 'rw_no_match', errorArgs: { rule: rawRule } };
          currentExpr = res.expr;
        } else {
          const res = applyNamedLemmaOnce(currentExpr, name, reverse);
          if (res.count === 0) return { ok: false, errorCode: 'rw_no_match', errorArgs: { rule: rawRule } };
          currentExpr = res.expr;
        }
      }
    } catch (err) {
      if (err && err.message === 'AST_SIZE_LIMIT') {
        return { ok: false, errorCode: 'ast_limit' };
      }
      throw err;
    }

    const scriptLine = `rw [${formattedRules.join(', ')}]${atHypName ? ` at ${atHypName}` : ''}`;

    if (atHypName) {
      const nextHyps = cloneExpr(goal.hypotheses);
      nextHyps[targetHypIdx].type = currentExpr;
      return finish([{ id: goal.id, label: goal.label, hypotheses: nextHyps, target: goal.target }], scriptLine);
    }

    if (currentExpr.kind === 'BinOp' && currentExpr.op === '=' && defEq(currentExpr.left, currentExpr.right, varTypes)) {
      return finish([], scriptLine);
    }

    return finish([{ id: goal.id, label: goal.label, hypotheses: goal.hypotheses, target: currentExpr }], scriptLine);
  }

  /* ---- 12. induction <var> ---- */
  if (cmd === 'induction') {
    const arg = input.slice(9).trim();
    if (!arg) return { ok: false, errorCode: 'missing_arg', errorArgs: { tactic: 'induction' } };
    const varIdx = goal.hypotheses.findIndex((h) => h.name === arg);
    if (varIdx === -1) return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: arg } };
    const hyp = goal.hypotheses[varIdx];
    if (hyp.type.kind !== 'Var' || hyp.type.name !== 'Nat') {
      return { ok: false, errorCode: 'induction_not_nat', errorArgs: { name: arg } };
    }

    // Soundness guard: reject if any other hypothesis mentions `arg` free!
    const dependent = goal.hypotheses.find((h, idx) => idx !== varIdx && collectVars(h.type).has(arg));
    if (dependent) {
      return {
        ok: false,
        errorCode: 'induction_dependent',
        errorArgs: { name: arg, hyp: dependent.name },
      };
    }

    const zeroHyps = goal.hypotheses.filter((_, idx) => idx !== varIdx);
    const zeroTarget = substVar(goal.target, arg, { kind: 'Num', value: 0n });

    const succHyps = cloneExpr(goal.hypotheses);
    const ihName = freshName('ih', succHyps);
    succHyps.push({ name: ihName, type: cloneExpr(goal.target), isTypeParam: false });
    const succTarget = substVar(goal.target, arg, {
      kind: 'BinOp',
      op: '+',
      left: { kind: 'Var', name: arg },
      right: { kind: 'Num', value: 1n },
    });

    return finish(
      [
        { id: `g${state.nextGoalNum++}`, label: 'zero', hypotheses: zeroHyps, target: zeroTarget },
        { id: `g${state.nextGoalNum++}`, label: 'succ', hypotheses: succHyps, target: succTarget },
      ],
      `induction ${arg}`
    );
  }

  /* ---- 13. exists <expr> (core Lean 4) & use <expr> (Mathlib alias) ---- */
  if (cmd === 'exists' || cmd === 'use') {
    const arg = input.slice(cmd.length).trim();
    if (!arg) return { ok: false, errorCode: 'missing_arg', errorArgs: { tactic: cmd } };
    if (goal.target.kind !== 'Exists') {
      return { ok: false, errorCode: 'use_failed', errorArgs: { target: formatExpr(goal.target) } };
    }
    let witness;
    try {
      witness = parseExpr(arg);
    } catch {
      return { ok: false, errorCode: 'parse_error', errorArgs: { expr: arg } };
    }
    const ctxVars = new Set(goal.hypotheses.map((h) => h.name));
    for (const v of collectVars(witness)) {
      if (!ctxVars.has(v)) {
        return { ok: false, errorCode: 'unknown_ident', errorArgs: { name: v } };
      }
    }
    if (!checkWitnessType(witness, goal.target.binderType, varTypes, goal.hypotheses)) {
      return {
        ok: false,
        errorCode: 'witness_type_mismatch',
        errorArgs: { expr: formatExpr(witness), expected: goal.target.binderType },
      };
    }
    elaborateTermAt(witness, goal.target.binderType);
    const nextTarget = substVar(goal.target.body, goal.target.binder, witness);
    return finish(
      [{ id: goal.id, label: goal.label, hypotheses: goal.hypotheses, target: nextTarget }],
      `exists ${formatExpr(witness)}`
    );
  }

  /* ---- 14. simp / simp [lemmas...] ---- */
  if (cmd === 'simp') {
    let extraRules = [];
    const m = input.match(/^simp(?:\s*\[([^\]]*)\])?$/);
    if (!m) return { ok: false, errorCode: 'simp_syntax' };
    if (m[1]) {
      extraRules = m[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    let cur = cloneExpr(goal.target);
    const defaultLemmas = [
      'Nat.add_zero',
      'Nat.zero_add',
      'Nat.mul_one',
      'Nat.one_mul',
      'Nat.mul_zero',
      'Nat.zero_mul',
      'Nat.add_succ',
    ];

    try {
      for (let iter = 0; iter < 16; iter += 1) {
        let stepChanged = false;
        const evaluated = evalDefEq(cur, varTypes);
        if (!exprEquals(evaluated, cur)) {
          cur = evaluated;
          stepChanged = true;
        }

        for (const r of extraRules) {
          let reverse = false;
          let name = r;
          if (name.startsWith('←') || name.startsWith('<-')) {
            reverse = true;
            name = name.replace(/^(?:←|<-)\s*/, '').trim();
          }
          const hyp = goal.hypotheses.find((h) => h.name === name);
          if (hyp && hyp.type.kind === 'BinOp' && hyp.type.op === '=') {
            const from = reverse ? hyp.type.right : hyp.type.left;
            const to = reverse ? hyp.type.left : hyp.type.right;
            const res = rewriteSubexpr(cur, from, to);
            if (res.count > 0) {
              cur = res.expr;
              stepChanged = true;
            }
          } else {
            const res = applyNamedLemmaOnce(cur, name, reverse);
            if (res.count > 0) {
              cur = res.expr;
              stepChanged = true;
            }
          }
        }

        for (const lemma of defaultLemmas) {
          const res = applyNamedLemmaOnce(cur, lemma, false);
          if (res.count > 0) {
            cur = res.expr;
            stepChanged = true;
          }
        }

        if (!stepChanged) break;
      }
    } catch (err) {
      if (err && err.message === 'AST_SIZE_LIMIT') {
        return { ok: false, errorCode: 'ast_limit' };
      }
      throw err;
    }

    const scriptLine = extraRules.length ? `simp [${extraRules.join(', ')}]` : 'simp';

    if (
      isTrueExpr(cur) ||
      (cur.kind === 'BinOp' && cur.op === '=' && defEq(cur.left, cur.right, varTypes)) ||
      evalGroundProp(cur, varTypes) === true
    ) {
      return finish([], scriptLine);
    }

    if (exprEquals(cur, goal.target)) {
      return { ok: false, errorCode: 'simp_no_progress' };
    }

    return finish([{ id: goal.id, label: goal.label, hypotheses: goal.hypotheses, target: cur }], scriptLine);
  }

  /* ---- 15. decide ---- */
  if (cmd === 'decide') {
    if (evalGroundProp(goal.target, varTypes) === true) return finish([], 'decide');
    return { ok: false, errorCode: 'decide_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 16. omega ---- */
  if (cmd === 'omega') {
    if (solveOmega(goal.hypotheses, goal.target, varTypes)) return finish([], 'omega');
    return { ok: false, errorCode: 'omega_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 17. grind ---- */
  if (cmd === 'grind') {
    if (solveGrind(goal.hypotheses, goal.target, varTypes)) return finish([], 'grind');
    return { ok: false, errorCode: 'grind_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  /* ---- 18. bv_decide ---- */
  if (cmd === 'bv_decide') {
    if (solveBvDecide(goal.target, varTypes)) return finish([], 'bv_decide');
    return { ok: false, errorCode: 'bv_decide_failed', errorArgs: { target: formatExpr(goal.target) } };
  }

  return { ok: false, errorCode: 'unknown_tactic', errorArgs: { tactic: cmd } };
}
