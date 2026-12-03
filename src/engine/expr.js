/**
 * Lean 4 Expression Parser, AST, Pretty-Printer, Capture-Avoiding Substitution,
 * Binder-Safe Rewriting, and Arbitrary-Precision Type-Aware Definitional Evaluator.
 *
 * Supports both Unicode Lean 4 operators (→, ↔, ∧, ∨, ¬, ≤, ≥, ≠, ∀, ∃)
 * and convenient ASCII equivalents (->, <->, /\, \/, ~, <=, >=, !=, forall, exists).
 */

const TOKEN_SPEC = [
  ['WS', /^\s+/],
  ['STR', /^"(?:[^"\\]|\\.)*"/],
  ['NUM', /^\d+/],
  ['OP', /^(?:<->|↔|->|→|<-|←|\/\\|∧|\\\/|∨|<=|≤|>=|≥|!=|≠|&&&|\^\^\^|\|\|\||&&|\|\||[=<>+\-*/^!¬~(),.:])/],
  ['IDENT', /^[A-Za-z_][A-Za-z0-9_']*/],
];

const OP_CANON = {
  '->': '→',
  '<-': '←',
  '<->': '↔',
  '/\\': '∧',
  '\\/': '∨',
  '~': '¬',
  '<=': '≤',
  '>=': '≥',
  '!=': '≠',
};

export const MAX_AST_NODES = 2000;

export function tokenize(input) {
  const tokens = [];
  let pos = 0;
  const src = String(input ?? '').trim();
  while (pos < src.length) {
    let matched = false;
    for (const [type, regex] of TOKEN_SPEC) {
      const m = regex.exec(src.slice(pos));
      if (m) {
        matched = true;
        pos += m[0].length;
        if (type === 'WS') break;
        if (type === 'OP') {
          tokens.push({ type: 'OP', value: OP_CANON[m[0]] || m[0] });
        } else if (type === 'IDENT') {
          if (m[0] === 'forall') tokens.push({ type: 'QUANT', value: '∀' });
          else if (m[0] === 'exists') tokens.push({ type: 'QUANT', value: '∃' });
          else if (m[0] === 'true' || m[0] === 'false') tokens.push({ type: 'BOOL', value: m[0] === 'true' });
          else tokens.push({ type: 'IDENT', value: m[0] });
        } else if (type === 'NUM') {
          // Exact arbitrary-precision BigInt (no 53-bit float precision loss!)
          tokens.push({ type: 'NUM', value: BigInt(m[0]) });
        } else if (type === 'STR') {
          tokens.push({ type: 'STR', value: m[0].slice(1, -1) });
        }
        break;
      }
    }
    if (!matched) {
      const ch = src[pos];
      if (ch === '∀' || ch === '∃') {
        tokens.push({ type: 'QUANT', value: ch });
        pos += 1;
        continue;
      }
      throw new Error(`Unexpected token near "${src.slice(pos, pos + 12)}"`);
    }
  }
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.i = 0;
  }

  peek(offset = 0) {
    return this.tokens[this.i + offset] || null;
  }

  consume(expectedType, expectedValue) {
    const tok = this.peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (expectedType && tok.type !== expectedType) {
      throw new Error(`Expected ${expectedType} but got ${tok.type} (${tok.value})`);
    }
    if (expectedValue !== undefined && tok.value !== expectedValue) {
      throw new Error(`Expected "${expectedValue}" but got "${tok.value}"`);
    }
    this.i += 1;
    return tok;
  }

  matchOp(op) {
    const tok = this.peek();
    if (tok && tok.type === 'OP' && tok.value === op) {
      this.i += 1;
      return true;
    }
    return false;
  }

  parseExpr() {
    return this.parseQuant();
  }

  parseQuant() {
    const tok = this.peek();
    if (tok && tok.type === 'QUANT') {
      this.i += 1;
      const quant = tok.value; // '∀' or '∃'
      const binder = this.consume('IDENT').value;
      let binderType = 'Nat';
      if (this.matchOp(':')) {
        // Support compound binder types like `BitVec 64` up to `,`
        const parts = [];
        while (this.peek() && !(this.peek().type === 'OP' && this.peek().value === ',')) {
          const t = this.peek();
          this.i += 1;
          parts.push(String(t.value));
        }
        if (parts.length === 0) throw new Error('Expected binder type after ":"');
        binderType = parts.join(' ');
      }
      this.consume('OP', ',');
      const body = this.parseQuant();
      return { kind: quant === '∀' ? 'Forall' : 'Exists', binder, binderType, body };
    }
    return this.parseIff();
  }

  parseIff() {
    let left = this.parseImp();
    if (this.matchOp('↔')) {
      const right = this.parseIff();
      left = { kind: 'Iff', left, right };
    }
    return left;
  }

  parseImp() {
    let left = this.parseOr();
    if (this.matchOp('→')) {
      const right = this.parseImp();
      left = { kind: 'Imp', left, right };
    }
    return left;
  }

  parseOr() {
    let left = this.parseAnd();
    if (this.matchOp('∨')) {
      const right = this.parseOr();
      left = { kind: 'Or', left, right };
    }
    return left;
  }

  parseAnd() {
    let left = this.parseNot();
    if (this.matchOp('∧')) {
      const right = this.parseAnd();
      left = { kind: 'And', left, right };
    }
    return left;
  }

  parseNot() {
    if (this.matchOp('¬')) {
      return { kind: 'Not', expr: this.parseNot() };
    }
    return this.parseRel();
  }

  parseRel() {
    let left = this.parseBoolOr();
    const tok = this.peek();
    if (tok && tok.type === 'OP' && ['=', '≠', '<', '≤', '>', '≥'].includes(tok.value)) {
      this.i += 1;
      const right = this.parseBoolOr();
      return { kind: 'BinOp', op: tok.value, left, right };
    }
    return left;
  }

  parseBoolOr() {
    let left = this.parseBoolAnd();
    while (this.matchOp('||')) {
      left = { kind: 'BinOp', op: '||', left, right: this.parseBoolAnd() };
    }
    return left;
  }

  parseBoolAnd() {
    let left = this.parseAdd();
    while (this.matchOp('&&')) {
      left = { kind: 'BinOp', op: '&&', left, right: this.parseAdd() };
    }
    return left;
  }

  // Lean 4 operator precedence: ||| (55) < ^^^ (58) < &&& (60) < +,- (65) < *,/ (70) < ^ (80)
  // Note: bitwise ops bind looser than +,- in Lean 4 standard notation (`Std.Init` / `Init.Data.BitVec`),
  // matching `(x &&& (x - 1))` and `x ^^^ x`!
  parseAdd() {
    return this.parseBitOr();
  }

  parseBitOr() {
    let left = this.parseBitXor();
    while (this.matchOp('|||')) {
      left = { kind: 'BinOp', op: '|||', left, right: this.parseBitXor() };
    }
    return left;
  }

  parseBitXor() {
    let left = this.parseBitAnd();
    while (this.matchOp('^^^')) {
      left = { kind: 'BinOp', op: '^^^', left, right: this.parseBitAnd() };
    }
    return left;
  }

  parseBitAnd() {
    let left = this.parseSum();
    while (this.matchOp('&&&')) {
      left = { kind: 'BinOp', op: '&&&', left, right: this.parseSum() };
    }
    return left;
  }

  parseSum() {
    let left = this.parseMul();
    while (this.peek() && this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume('OP').value;
      left = { kind: 'BinOp', op, left, right: this.parseMul() };
    }
    return left;
  }

  parseMul() {
    let left = this.parsePow();
    while (this.peek() && this.peek().type === 'OP' && (this.peek().value === '*' || this.peek().value === '/')) {
      const op = this.consume('OP').value;
      left = { kind: 'BinOp', op, left, right: this.parsePow() };
    }
    return left;
  }

  parsePow() {
    let left = this.parseUnary();
    if (this.matchOp('^')) {
      const right = this.parsePow();
      left = { kind: 'BinOp', op: '^', left, right };
    }
    return left;
  }

  parseUnary() {
    if (this.matchOp('!')) {
      return { kind: 'BoolNot', expr: this.parseUnary() };
    }
    if (this.matchOp('-')) {
      return { kind: 'Neg', expr: this.parseUnary() };
    }
    return this.parseApp();
  }

  canStartAtom(tok) {
    if (!tok) return false;
    return (
      tok.type === 'IDENT' ||
      tok.type === 'NUM' ||
      tok.type === 'BOOL' ||
      tok.type === 'STR' ||
      (tok.type === 'OP' && tok.value === '(')
    );
  }

  parseApp() {
    let fn = this.parseAtom();
    while ((fn.kind === 'Var' || fn.kind === 'Field' || fn.kind === 'App') && this.canStartAtom(this.peek())) {
      const arg = this.parseAtom();
      fn = { kind: 'App', fn, arg };
    }
    return fn;
  }

  parseAtom() {
    const tok = this.peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (tok.type === 'NUM') {
      this.i += 1;
      return { kind: 'Num', value: tok.value };
    }
    if (tok.type === 'BOOL') {
      this.i += 1;
      return { kind: 'Bool', value: tok.value };
    }
    if (tok.type === 'STR') {
      this.i += 1;
      return { kind: 'Str', value: tok.value };
    }
    if (tok.type === 'IDENT') {
      this.i += 1;
      let node = { kind: 'Var', name: tok.value };
      while (this.matchOp('.')) {
        const next = this.peek();
        if (next && (next.type === 'NUM' || next.type === 'IDENT')) {
          this.i += 1;
          node = { kind: 'Field', target: node, field: String(next.value) };
        } else {
          throw new Error('Expected field name after "."');
        }
      }
      return node;
    }
    if (tok.type === 'OP' && tok.value === '(') {
      this.i += 1;
      const expr = this.parseExpr();
      this.consume('OP', ')');
      return expr;
    }
    throw new Error(`Unexpected token "${tok.value}"`);
  }
}

export function parseExpr(str) {
  const tokens = tokenize(str);
  if (tokens.length === 0) throw new Error('Empty expression');
  const parser = new Parser(tokens);
  const expr = parser.parseExpr();
  if (parser.i < tokens.length) {
    throw new Error(`Unexpected trailing token "${tokens[parser.i].value}"`);
  }
  return expr;
}

/**
 * BigInt-safe deep clone for AST expressions and proof states.
 */
export function cloneExpr(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(cloneExpr);
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    out[k] = cloneExpr(v);
  }
  return out;
}

export function countNodes(expr) {
  if (!expr) return 0;
  switch (expr.kind) {
    case 'Num':
    case 'Bool':
    case 'Str':
    case 'Var':
      return 1;
    case 'Field':
      return 1 + countNodes(expr.target);
    case 'Not':
    case 'BoolNot':
    case 'Neg':
      return 1 + countNodes(expr.expr);
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
    case 'BinOp':
      return 1 + countNodes(expr.left) + countNodes(expr.right);
    case 'App':
      return 1 + countNodes(expr.fn) + countNodes(expr.arg);
    case 'Forall':
    case 'Exists':
      return 1 + countNodes(expr.body);
    default:
      return 1;
  }
}

export function exprEquals(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  switch (a.kind) {
    case 'Num':
    case 'Bool':
    case 'Str':
      return a.value === b.value;
    case 'Var':
      return a.name === b.name;
    case 'Field':
      return a.field === b.field && exprEquals(a.target, b.target);
    case 'Not':
    case 'BoolNot':
    case 'Neg':
      return exprEquals(a.expr, b.expr);
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
      return exprEquals(a.left, b.left) && exprEquals(a.right, b.right);
    case 'BinOp':
      return a.op === b.op && exprEquals(a.left, b.left) && exprEquals(a.right, b.right);
    case 'App':
      return exprEquals(a.fn, b.fn) && exprEquals(a.arg, b.arg);
    case 'Forall':
    case 'Exists':
      return (
        a.binder === b.binder &&
        a.binderType === b.binderType &&
        exprEquals(a.body, b.body)
      );
    default:
      return false;
  }
}

/**
 * Collect free variables in an expression (properly respects binder scoping without erasing sibling free vars).
 */
export function collectVars(expr, out = new Set()) {
  if (!expr) return out;
  switch (expr.kind) {
    case 'Var':
      out.add(expr.name);
      break;
    case 'Field':
      collectVars(expr.target, out);
      break;
    case 'Not':
    case 'BoolNot':
    case 'Neg':
      collectVars(expr.expr, out);
      break;
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
    case 'BinOp':
      collectVars(expr.left, out);
      collectVars(expr.right, out);
      break;
    case 'App':
      collectVars(expr.fn, out);
      collectVars(expr.arg, out);
      break;
    case 'Forall':
    case 'Exists': {
      const inner = collectVars(expr.body, new Set());
      inner.delete(expr.binder);
      for (const v of inner) out.add(v);
      break;
    }
    default:
      break;
  }
  return out;
}

function freshBinderName(base, avoid) {
  let candidate = `${base}'`;
  let i = 1;
  while (avoid.has(candidate)) {
    candidate = `${base}_${i}`;
    i += 1;
  }
  return candidate;
}

/**
 * Capture-avoiding substitution of free occurrences of `varName` with `replacement`.
 */
export function substVar(expr, varName, replacement) {
  if (!expr) return expr;
  switch (expr.kind) {
    case 'Var':
      return expr.name === varName ? cloneExpr(replacement) : cloneExpr(expr);
    case 'Num':
    case 'Bool':
    case 'Str':
      return cloneExpr(expr);
    case 'Field':
      return { kind: 'Field', target: substVar(expr.target, varName, replacement), field: expr.field };
    case 'Not':
    case 'BoolNot':
    case 'Neg':
      return { kind: expr.kind, expr: substVar(expr.expr, varName, replacement) };
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
      return {
        kind: expr.kind,
        left: substVar(expr.left, varName, replacement),
        right: substVar(expr.right, varName, replacement),
      };
    case 'BinOp':
      return {
        kind: 'BinOp',
        op: expr.op,
        left: substVar(expr.left, varName, replacement),
        right: substVar(expr.right, varName, replacement),
      };
    case 'App':
      return {
        kind: 'App',
        fn: substVar(expr.fn, varName, replacement),
        arg: substVar(expr.arg, varName, replacement),
      };
    case 'Forall':
    case 'Exists': {
      if (expr.binder === varName) return cloneExpr(expr);
      const repFree = collectVars(replacement);
      if (repFree.has(expr.binder)) {
        const avoid = new Set([...repFree, ...collectVars(expr.body), varName, expr.binder]);
        const fresh = freshBinderName(expr.binder, avoid);
        const alphaBody = substVar(expr.body, expr.binder, { kind: 'Var', name: fresh });
        return {
          kind: expr.kind,
          binder: fresh,
          binderType: expr.binderType,
          body: substVar(alphaBody, varName, replacement),
        };
      }
      return {
        kind: expr.kind,
        binder: expr.binder,
        binderType: expr.binderType,
        body: substVar(expr.body, varName, replacement),
      };
    }
    default:
      return cloneExpr(expr);
  }
}

/**
 * Replace free occurrences of `pattern` with `replacement` in `expr`.
 * Matches Lean 4 `rw`: does NOT rewrite under quantifiers (prevents rewriting bound vars & variable capture).
 * Enforces MAX_AST_NODES to prevent exponential blowup DoS.
 */
export function rewriteSubexpr(expr, pattern, replacement) {
  if (exprEquals(expr, pattern)) {
    return { expr: cloneExpr(replacement), count: 1 };
  }
  switch (expr.kind) {
    case 'Num':
    case 'Bool':
    case 'Str':
    case 'Var':
      return { expr: cloneExpr(expr), count: 0 };
    case 'Field': {
      const t = rewriteSubexpr(expr.target, pattern, replacement);
      return { expr: { kind: 'Field', target: t.expr, field: expr.field }, count: t.count };
    }
    case 'Not':
    case 'BoolNot':
    case 'Neg': {
      const inner = rewriteSubexpr(expr.expr, pattern, replacement);
      return { expr: { kind: expr.kind, expr: inner.expr }, count: inner.count };
    }
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or': {
      const l = rewriteSubexpr(expr.left, pattern, replacement);
      const r = rewriteSubexpr(expr.right, pattern, replacement);
      const out = { kind: expr.kind, left: l.expr, right: r.expr };
      if (countNodes(out) > MAX_AST_NODES) throw new Error('AST_SIZE_LIMIT');
      return { expr: out, count: l.count + r.count };
    }
    case 'BinOp': {
      const l = rewriteSubexpr(expr.left, pattern, replacement);
      const r = rewriteSubexpr(expr.right, pattern, replacement);
      const out = { kind: 'BinOp', op: expr.op, left: l.expr, right: r.expr };
      if (countNodes(out) > MAX_AST_NODES) throw new Error('AST_SIZE_LIMIT');
      return { expr: out, count: l.count + r.count };
    }
    case 'App': {
      const f = rewriteSubexpr(expr.fn, pattern, replacement);
      const a = rewriteSubexpr(expr.arg, pattern, replacement);
      const out = { kind: 'App', fn: f.expr, arg: a.expr };
      if (countNodes(out) > MAX_AST_NODES) throw new Error('AST_SIZE_LIMIT');
      return { expr: out, count: f.count + a.count };
    }
    case 'Forall':
    case 'Exists':
      // Lean 4 `rw` does not rewrite under binders
      return { expr: cloneExpr(expr), count: 0 };
    default:
      return { expr: cloneExpr(expr), count: 0 };
  }
}

const REL_OPS = new Set(['=', '≠', '<', '≤', '>', '≥']);
const STAMPABLE_DOMAINS = new Set(['Nat', 'Int', 'BitVec']);

function normDomain(t) {
  if (!t) return null;
  return t.startsWith('BitVec') ? 'BitVec' : t;
}

/**
 * Determine domain type ('Nat' | 'Int' | 'BitVec' | 'other') of an expression.
 *
 * Evidence, in order of authority:
 *   1. `dom` stamps put on numerals / bound variables by `elaborateDomains` when the
 *      hypothesis or goal was first created (like Lean elaborating `3 - 5 : Int`).
 *      Stamps survive `rw`, `exists` and other rewrites, so a goal that LOSES all of
 *      its variables (e.g. `a = 3 - 5` with `a : Int` rewritten to `0 = 3 - 5`) is
 *      still evaluated in `Int`, never silently re-read as `Nat`.
 *   2. Types of free variables from the hypothesis context.
 *   3. Ground literals with no evidence at all default to `Nat` (Lean 4 default).
 */
export function inferNumericDomain(expr, varTypes = null) {
  if (!expr) return 'Nat';
  const domains = new Set();
  let unknown = false;
  const walk = (e, bound) => {
    if (!e || typeof e !== 'object') return;
    switch (e.kind) {
      case 'Num':
        if (e.dom) domains.add(e.dom);
        return;
      case 'Var': {
        if (e.dom) {
          domains.add(e.dom);
          return;
        }
        if (bound.has(e.name)) {
          domains.add(normDomain(bound.get(e.name)));
          return;
        }
        const t = varTypes?.get(e.name) || null;
        if (!t) {
          unknown = true;
          return;
        }
        domains.add(normDomain(t));
        return;
      }
      case 'Field':
        walk(e.target, bound);
        return;
      case 'Not':
      case 'BoolNot':
      case 'Neg':
        walk(e.expr, bound);
        return;
      case 'Imp':
      case 'Iff':
      case 'And':
      case 'Or':
      case 'BinOp':
        walk(e.left, bound);
        walk(e.right, bound);
        return;
      case 'App':
        walk(e.fn, bound);
        walk(e.arg, bound);
        return;
      case 'Forall':
      case 'Exists': {
        const nb = new Map(bound);
        nb.set(e.binder, e.binderType);
        walk(e.body, nb);
        return;
      }
      default:
        return;
    }
  };
  walk(expr, new Map());
  if (unknown) return 'unknown';
  if (domains.size > 1) return 'mixed';
  return domains.size === 1 ? [...domains][0] : 'Nat'; // Ground numeric literals default to Nat in Lean 4
}

function stampNumerals(e, domain) {
  if (!e || typeof e !== 'object') return;
  switch (e.kind) {
    case 'Num':
      if (!e.dom) e.dom = domain;
      return;
    case 'Field':
      stampNumerals(e.target, domain);
      return;
    case 'Neg':
    case 'BoolNot':
      stampNumerals(e.expr, domain);
      return;
    case 'BinOp':
      stampNumerals(e.left, domain);
      stampNumerals(e.right, domain);
      return;
    case 'App':
      stampNumerals(e.fn, domain);
      stampNumerals(e.arg, domain);
      return;
    default:
      return;
  }
}

/**
 * Elaboration-time typing, done ONCE when a hypothesis / goal / witness enters the proof state:
 *  - variables bound by `∀` / `∃` are stamped with their binder type (so a binder that shadows
 *    a context variable of another type, e.g. `(x : Nat) ⊢ ∀ x : Int, …`, keeps its own type);
 *  - every numeral inside a relation (`=`, `<`, …) is stamped with that relation's domain.
 * Mutates and returns `expr` (call it on freshly parsed / cloned ASTs only).
 */
export function elaborateDomains(expr, varTypes = null, bound = new Map()) {
  if (!expr || typeof expr !== 'object') return expr;
  switch (expr.kind) {
    case 'Var':
      if (!expr.dom && bound.has(expr.name)) {
        const d = normDomain(bound.get(expr.name));
        if (d) expr.dom = d;
      }
      return expr;
    case 'Forall':
    case 'Exists': {
      const nb = new Map(bound);
      nb.set(expr.binder, expr.binderType);
      elaborateDomains(expr.body, varTypes, nb);
      return expr;
    }
    case 'BinOp':
      elaborateDomains(expr.left, varTypes, bound);
      elaborateDomains(expr.right, varTypes, bound);
      if (REL_OPS.has(expr.op)) {
        const d = inferNumericDomain(expr, varTypes);
        if (STAMPABLE_DOMAINS.has(d)) stampNumerals(expr, d);
      }
      return expr;
    case 'Field':
      elaborateDomains(expr.target, varTypes, bound);
      return expr;
    case 'Not':
    case 'BoolNot':
    case 'Neg':
      elaborateDomains(expr.expr, varTypes, bound);
      return expr;
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
      elaborateDomains(expr.left, varTypes, bound);
      elaborateDomains(expr.right, varTypes, bound);
      return expr;
    case 'App':
      elaborateDomains(expr.fn, varTypes, bound);
      elaborateDomains(expr.arg, varTypes, bound);
      return expr;
    default:
      return expr;
  }
}

/** Stamp a user-supplied term (e.g. an `exists` witness) with the numeric domain it is elaborated at. */
export function elaborateTermAt(term, typeStr) {
  const d = normDomain(typeStr);
  if (STAMPABLE_DOMAINS.has(d)) stampNumerals(term, d);
  return term;
}

/**
 * Type-aware, arbitrary-precision definitional evaluation in Lean 4 kernel:
 * - Uses exact BigInt arithmetic and BigInt bitwise ops (no 53-bit float or 32-bit bitwise truncation!).
 * - `n + 0 ≡ n` reduces ONLY when domain is `Nat` (matches Lean 4: Int/BitVec do NOT reduce `a + 0` by rfl!).
 * - Truncated Nat subtraction (`l >= r ? l - r : 0n`) applies ONLY in `Nat` domain!
 */
export function evalDefEq(expr, varTypes = null, domainHint = null) {
  if (!expr) return expr;
  const domain = domainHint || inferNumericDomain(expr, varTypes);

  switch (expr.kind) {
    case 'Num':
    case 'Bool':
    case 'Str':
    case 'Var':
    case 'Field':
      return cloneExpr(expr);
    case 'BoolNot': {
      const inner = evalDefEq(expr.expr, varTypes, domain);
      if (inner.kind === 'Bool') return { kind: 'Bool', value: !inner.value };
      return { kind: 'BoolNot', expr: inner };
    }
    case 'Neg': {
      const inner = evalDefEq(expr.expr, varTypes, domain);
      if (domain === 'Int' && inner.kind === 'Num') {
        return { kind: 'Num', value: -inner.value, dom: 'Int' };
      }
      return { kind: 'Neg', expr: inner };
    }
    case 'Not':
      return { kind: 'Not', expr: evalDefEq(expr.expr, varTypes, null) };
    case 'Imp':
    case 'Iff':
    case 'And':
    case 'Or':
      return {
        kind: expr.kind,
        left: evalDefEq(expr.left, varTypes, null),
        right: evalDefEq(expr.right, varTypes, null),
      };
    case 'App':
      return {
        kind: 'App',
        fn: evalDefEq(expr.fn, varTypes, null),
        arg: evalDefEq(expr.arg, varTypes, null),
      };
    case 'Forall':
    case 'Exists':
      return { ...expr, body: evalDefEq(expr.body, varTypes, null) };
    case 'BinOp': {
      const op = expr.op;
      const isRel = ['=', '≠', '<', '≤', '>', '≥'].includes(op);
      const subDomain = isRel ? inferNumericDomain(expr, varTypes) : domain;
      const l = evalDefEq(expr.left, varTypes, subDomain);
      const r = evalDefEq(expr.right, varTypes, subDomain);
      const num = (value) => (STAMPABLE_DOMAINS.has(subDomain) ? { kind: 'Num', value, dom: subDomain } : { kind: 'Num', value });

      if (l.kind === 'Num' && r.kind === 'Num') {
        if (op === '+') return num(l.value + r.value);
        if (op === '-') {
          if (subDomain === 'Nat') {
            return num(l.value >= r.value ? l.value - r.value : 0n);
          }
          if (subDomain === 'Int') {
            return num(l.value - r.value);
          }
          // Do not assume Nat truncation for BitVec or unknown domains
          return { kind: 'BinOp', op, left: l, right: r };
        }
        if (op === '*') return num(l.value * r.value);
        if (op === '/' && r.value !== 0n && subDomain === 'Nat') {
          return num(l.value / r.value);
        }
        if (op === '^' && r.value >= 0n && r.value <= 64n && (subDomain === 'Nat' || subDomain === 'Int')) {
          return num(l.value ** r.value);
        }
        if (subDomain === 'Nat' && l.value >= 0n && r.value >= 0n) {
          if (op === '&&&') return num(l.value & r.value);
          if (op === '^^^') return num(l.value ^ r.value);
          if (op === '|||') return num(l.value | r.value);
        }
      }

      if (l.kind === 'Bool' && r.kind === 'Bool') {
        if (op === '&&') return { kind: 'Bool', value: l.value && r.value };
        if (op === '||') return { kind: 'Bool', value: l.value || r.value };
      }

      // Lean 4 definitional reduction: Nat.add x 0 ≡ x (right zero ONLY, Nat ONLY!)
      if (op === '+' && subDomain === 'Nat' && r.kind === 'Num' && r.value === 0n) {
        return l;
      }

      return { kind: 'BinOp', op, left: l, right: r };
    }
    default:
      return cloneExpr(expr);
  }
}

export function defEq(a, b, varTypes = null) {
  const domain = inferNumericDomain({ kind: 'BinOp', op: '=', left: a, right: b }, varTypes);
  return exprEquals(evalDefEq(a, varTypes, domain), evalDefEq(b, varTypes, domain));
}

function precedence(node) {
  if (!node) return 100;
  switch (node.kind) {
    case 'Forall':
    case 'Exists':
      return 1;
    case 'Iff':
      return 2;
    case 'Imp':
      return 3;
    case 'Or':
      return 4;
    case 'And':
      return 5;
    case 'Not':
      return 6;
    case 'BinOp':
      if (['=', '≠', '<', '≤', '>', '≥'].includes(node.op)) return 7;
      if (node.op === '||') return 8;
      if (node.op === '&&') return 9;
      if (node.op === '|||') return 10;
      if (node.op === '^^^') return 11;
      if (node.op === '&&&') return 12;
      if (node.op === '+' || node.op === '-') return 13;
      if (node.op === '*' || node.op === '/') return 14;
      if (node.op === '^') return 15;
      return 10;
    case 'BoolNot':
    case 'Neg':
      return 16;
    case 'App':
      return 17;
    default:
      return 20;
  }
}

export function formatExpr(node, parentPrec = 0, isRight = false) {
  if (!node) return '';
  const prec = precedence(node);
  let text = '';

  switch (node.kind) {
    case 'Num':
      text = String(node.value);
      break;
    case 'Bool':
      text = node.value ? 'true' : 'false';
      break;
    case 'Str':
      text = `"${node.value}"`;
      break;
    case 'Var':
      text = node.name;
      break;
    case 'Field':
      text = `${formatExpr(node.target, 20)}.${node.field}`;
      break;
    case 'Not': {
      const inner = node.expr;
      const needsParen = precedence(inner) < prec;
      text = needsParen ? `¬(${formatExpr(inner, 0)})` : `¬${formatExpr(inner, prec)}`;
      break;
    }
    case 'BoolNot': {
      const inner = node.expr;
      const needsParen = precedence(inner) < prec;
      text = needsParen ? `!(${formatExpr(inner, 0)})` : `!${formatExpr(inner, prec)}`;
      break;
    }
    case 'Neg': {
      const inner = node.expr;
      const needsParen = precedence(inner) < prec;
      text = needsParen ? `-(${formatExpr(inner, 0)})` : `-${formatExpr(inner, prec)}`;
      break;
    }
    case 'Imp': {
      const l = formatExpr(node.left, prec + 1, false);
      const r = formatExpr(node.right, prec, true);
      text = `${l} → ${r}`;
      break;
    }
    case 'Iff': {
      const l = formatExpr(node.left, prec + 1, false);
      const r = formatExpr(node.right, prec, true);
      text = `${l} ↔ ${r}`;
      break;
    }
    case 'And': {
      const l = formatExpr(node.left, prec + 1, false);
      const r = formatExpr(node.right, prec, true);
      text = `${l} ∧ ${r}`;
      break;
    }
    case 'Or': {
      const l = formatExpr(node.left, prec + 1, false);
      const r = formatExpr(node.right, prec, true);
      text = `${l} ∨ ${r}`;
      break;
    }
    case 'BinOp': {
      const rightAssoc = node.op === '^';
      const lPrec = rightAssoc ? prec + 1 : prec;
      const rPrec = rightAssoc ? prec : prec + 1;
      const l = formatExpr(node.left, lPrec, false);
      const r = formatExpr(node.right, rPrec, true);
      text = `${l} ${node.op} ${r}`;
      break;
    }
    case 'App': {
      const f = formatExpr(node.fn, prec, false);
      const a = formatExpr(node.arg, prec + 1, true);
      text = `${f} ${a}`;
      break;
    }
    case 'Forall':
      text = `∀ ${node.binder} : ${node.binderType}, ${formatExpr(node.body, 0)}`;
      break;
    case 'Exists':
      text = `∃ ${node.binder} : ${node.binderType}, ${formatExpr(node.body, 0)}`;
      break;
    default:
      text = '?';
  }

  if (prec < parentPrec || (isRight && prec === parentPrec && node.kind === 'BinOp')) {
    return `(${text})`;
  }
  return text;
}
