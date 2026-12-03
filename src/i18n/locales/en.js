export default {
  "meta": {
    "title": "NEON LEAN — Interactive Lean 4 Proof Game & Tactic Studio",
    "description": "Learn Lean 4 theorem proving and tactics through an interactive InfoView, 24 handcrafted levels, and Speed Proof Arcade. Fullscreen offline PWA in 5 languages."
  },
  "nav": {
    "campaign": "Campaign",
    "arcade": "Speed Proof",
    "codex": "Tactic Codex",
    "language": "Select language",
    "themeLight": "Switch to light mode",
    "themeDark": "Switch to dark mode",
    "fullscreenEnter": "Enter fullscreen",
    "fullscreenExit": "Exit fullscreen",
    "installPwa": "Install App",
    "levelsDrawer": "Stage Map",
    "skipToMain": "Skip to main content",
    "modesLabel": "Game Modes",
    "soundLabel": "Sound effects"
  },
  "hero": {
    "appTitle": "NEON LEAN",
    "subtitle": "Lean 4 Theorem Proving Game",
    "progress": "{done} / {total} Proved",
    "starsLabel": "Stars earned"
  },
  "workbench": {
    "worldBadge": "World {w} · Level {l}",
    "parSteps": "Par {par}",
    "stepsUsed": "{n} steps",
    "theoremLabel": "Lean 4 Theorem",
    "infoviewTitle": "Lean InfoView — Tactic State",
    "goalsCount": "{n} goals",
    "oneGoal": "1 goal",
    "allGoalsDone": "All goals completed! 🐙",
    "contextLabel": "Hypotheses (Context)",
    "noContext": "No hypotheses — prove the goal directly",
    "targetLabel": "Goal Target",
    "caseLabel": "case",
    "deckTitle": "Tactic Deck (Click or press keys 1–9)",
    "terminalPlaceholder": "Type a Lean 4 tactic (e.g. intro hp, rw [h1], omega)...",
    "runTactic": "Run",
    "scriptTitle": "Lean 4 Proof Script",
    "undo": "Undo",
    "reset": "Reset",
    "hint": "Hint",
    "copyLean": "Copy .lean",
    "copied": "Copied!",
    "nextLevel": "Next Level →",
    "replayLevel": "Replay",
    "campaignClearTitle": "All 24 Theorems Proved!",
    "campaignClearBody": "You mastered Lean 4 from reflexivity to modern automation (grind & bv_decide). Ready for Speed Proof Arcade?",
    "tryArcade": "Play Speed Proof",
    "hintPrefix": "Hint:",
    "exactHintPrefix": "Next tactic:",
    "stepSingular": "{n} step",
    "divergedHint": "You are on an alternate proof branch. Pick a tactic matching the current goal, or use Undo / Reset."
  },
  "arcade": {
    "title": "Speed Proof Arcade",
    "subtitle": "Prove Lean 4 goals against a 60-second clock! Chain combos to reach S Rank.",
    "startBtn": "Start 60s Blitz",
    "zenBtn": "Endless Practice",
    "stopBtn": "Stop",
    "timeLeft": "Time",
    "score": "Score",
    "combo": "Combo",
    "solved": "Solved",
    "bestScore": "Best Score",
    "tierLabel": "Tier {t}",
    "runOverTitle": "Time Up!",
    "rankLabel": "Rank",
    "playAgain": "Play Again",
    "infinite": "∞",
    "secUnit": "{n}s"
  },
  "codex": {
    "title": "Lean 4 Tactic Codex",
    "subtitle": "Reference guide to all 15 Lean 4 tactics featured in NEON LEAN.",
    "searchPlaceholder": "Search tactics (e.g. rw, omega, grind)...",
    "worldTag": "World {w}",
    "officialLink": "Official Lean Site (lean-lang.org)",
    "playgroundLink": "Try in Lean 4 Playground"
  },
  "worlds": {
    "w1": {
      "title": "Reflexivity & Foundations",
      "desc": "Discharge your first goals with rfl, exact, and decide"
    },
    "w2": {
      "title": "Implication Pipelines",
      "desc": "Curry-Howard in action: proofs are functions"
    },
    "w3": {
      "title": "Logic Gates (∧, ∨, ¬)",
      "desc": "Construct and destructure compound propositions"
    },
    "w4": {
      "title": "Rewrite Forge (rw)",
      "desc": "Transform equations using hypotheses and Nat lemmas"
    },
    "w5": {
      "title": "Induction & Natural Numbers",
      "desc": "Master induction, omega linear arithmetic, and exists"
    },
    "w6": {
      "title": "Modern Lean 4 Verification",
      "desc": "Experience grind, bv_decide, and program verification"
    }
  },
  "levels": {
    "w1-1": {
      "title": "First Reflexivity",
      "desc": "Equalities whose sides compute to the same value close in one step with `rfl`.",
      "hint": "Both 2 + 2 and 4 reduce to 4 — run `rfl`."
    },
    "w1-2": {
      "title": "Direct Hypothesis",
      "desc": "Your context already contains `hp : P`, matching the target exactly.",
      "hint": "Submit hypothesis `hp` directly with `exact hp`."
    },
    "w1-3": {
      "title": "Boolean Gate Check",
      "desc": "Decidable concrete boolean equations are verified automatically by `decide`.",
      "hint": "Run `decide` (or `rfl`) to verify `(true && !false) = true`."
    },
    "w1-4": {
      "title": "Verify 2^10",
      "desc": "Lean’s kernel evaluates concrete arithmetic powers by definitional reduction.",
      "hint": "Use `rfl` or `decide` to close `2 ^ 10 = 1024`."
    },
    "w2-1": {
      "title": "Identity Proof Function",
      "desc": "To prove `P → P`, move `P` into the context as a hypothesis first.",
      "hint": "Run `intro hp` to assume `P`, then close with `exact hp`."
    },
    "w2-2": {
      "title": "Constant Combinator K",
      "desc": "Introduce multiple premises at once using `intro hp hq`.",
      "hint": "Run `intro hp hq`, then select `exact hp` to match target `P`."
    },
    "w2-3": {
      "title": "Modus Ponens",
      "desc": "Work backwards from goal `Q` by applying function `f : P → Q`.",
      "hint": "Use `apply f` to change the goal to `P`, then `exact hp`."
    },
    "w2-4": {
      "title": "Function Composition",
      "desc": "Chain `f : P → Q` and `g : Q → R` to build a proof pipeline from `P` to `R`.",
      "hint": "`intro f g hp`, then `apply g`, `apply f`, and `exact hp`."
    },
    "w3-1": {
      "title": "Build Conjunction (∧)",
      "desc": "Use `constructor` to split a `P ∧ Q` goal into two subgoals.",
      "hint": "Run `constructor`, then solve `P` with `exact hp` and `Q` with `exact hq`."
    },
    "w3-2": {
      "title": "Commute Conjunction",
      "desc": "Split hypothesis `h : P ∧ Q` into `h_1 : P` and `h_2 : Q` using `cases h`.",
      "hint": "`cases h` → `constructor` → `exact h_2` → `exact h_1`."
    },
    "w3-3": {
      "title": "Commute Disjunction",
      "desc": "Case-split on `h : P ∨ Q` with `cases h`, then choose `right` or `left`.",
      "hint": "`cases h`, then `right` + `exact h` for branch 1, `left` + `exact h` for branch 2."
    },
    "w3-4": {
      "title": "Double Negation Intro",
      "desc": "In Lean, `¬P` is definitionally `P → False`, so `intro` unpacks it!",
      "hint": "Run `intro hp hnp`, then `apply hnp` and `exact hp`."
    },
    "w4-1": {
      "title": "Transitivity via Rewrite",
      "desc": "`rw [h1]` replaces `a` with `b` in the goal using `h1 : a = b`.",
      "hint": "Run `rw [h1]` to transform the goal to `b = c`, then `exact h2`."
    },
    "w4-2": {
      "title": "Reverse Rewrite (←)",
      "desc": "`rw [← h]` applies `h : a = b` backwards (replacing `b` with `a`).",
      "hint": "A single `rw [← h]` turns the goal into `a = a` and closes it!"
    },
    "w4-3": {
      "title": "Zero Identity Rewrite",
      "desc": "Use standard library lemma `Nat.add_zero` to simplify `a + 0`.",
      "hint": "Run `rw [Nat.add_zero]`, then `exact h`."
    },
    "w4-4": {
      "title": "Commutative Chain",
      "desc": "Flip `a + b` into `b + a` with `Nat.add_comm` to match hypothesis `h`.",
      "hint": "Run `rw [Nat.add_comm]`, then close with `exact h`."
    },
    "w5-1": {
      "title": "Peano Induction: 0 + n = n",
      "desc": "Unlike `n + 0`, `0 + n = n` is not definitional in Lean! Use `induction n`.",
      "hint": "`induction n`, close base with `rfl`, then `rw [Nat.add_succ]` and `rw [ih]`."
    },
    "w5-2": {
      "title": "Linear Arithmetic: omega",
      "desc": "Lean 4’s `omega` tactic automatically proves linear Nat/Int inequalities.",
      "hint": "Run `omega` to discharge `n < n + 1` instantly."
    },
    "w5-3": {
      "title": "Chained Bounds",
      "desc": "Combine `a ≤ b` and `b < 10` automatically using `omega`.",
      "hint": "`omega` reads all linear hypotheses in context to close `a < 10`."
    },
    "w5-4": {
      "title": "Existential Witness (exists)",
      "desc": "Prove `∃ m : Nat, n < m` by providing a concrete witness with `exists`.",
      "hint": "Run `exists n + 1`, then finish `n < n + 1` with `omega`."
    },
    "w6-1": {
      "title": "Algebraic Automation: grind",
      "desc": "Lean 4’s modern `grind` tactic solves polynomial ring identities in one shot.",
      "hint": "Run `grind` to verify the binomial expansion automatically."
    },
    "w6-2": {
      "title": "BitVector SAT: bv_decide",
      "desc": "Verify 64-bit `BitVec` identities rigorously using `bv_decide`.",
      "hint": "Run `bv_decide` to prove `(x ^^^ x) = 0` for all 64-bit vectors."
    },
    "w6-3": {
      "title": "Binary Search Bounds Safety",
      "desc": "Inspired by lean-lang.org: guarantee midpoint `lo + (hi - lo) / 2 < hi` at compile time!",
      "hint": "Run `omega` (or `grind`) to prove termination & bounds safety."
    },
    "w6-4": {
      "title": "HTTP Route Closure Proof",
      "desc": "Inspired by `Service.lean` on lean-lang.org: verify only declared routes are reachable.",
      "hint": "Close in one step with `grind`, or prove manually with `cases h`!"
    }
  },
  "codexItems": {
    "rfl": "Proves `a = b` by definitional equality (reflexivity), including concrete evaluation and `n + 0 = n`.",
    "exact": "Closes the goal by supplying a hypothesis or term whose type matches the target exactly.",
    "decide": "Automatically proves ground decidable propositions (boolean logic, numeric comparisons).",
    "intro": "Moves premises of `P → Q`, `¬P`, or `∀ x, ...` from the goal into hypotheses.",
    "apply": "Applies an implication `f : P → Q` backwards to goal `Q`, reducing it to subgoal `P`.",
    "constructor": "Splits a conjunction `P ∧ Q` or `↔` into subgoals, or closes `True`.",
    "cases": "Destructures `P ∧ Q` into two hypotheses or splits `P ∨ Q` into two proof branches.",
    "left_right": "Chooses the left (`P`) or right (`Q`) side when proving a disjunction `P ∨ Q`.",
    "rw": "Rewrites occurrences of `a` to `b` using `h : a = b` (or reverse with `← h`).",
    "induction": "Performs mathematical induction on `n : Nat`, creating `zero` and `succ` (with `ih`) goals.",
    "use": "Supplies a concrete witness term for `∃ x, P x` via core Lean 4 `exists` (also accepts Mathlib alias `use`).",
    "simp": "Repeatedly applies built-in and listed simplification lemmas to reduce or close goals.",
    "omega": "Decision procedure for linear arithmetic equalities and inequalities over `Nat` and `Int`.",
    "grind": "Modern Lean 4 SMT-like automation combining congruence closure, algebra, and propositional logic.",
    "bv_decide": "Bit-blasting SAT solver tactic for verifying `BitVec` equations."
  },
  "errors": {
    "already_completed": "All goals are already completed!",
    "empty_tactic": "Enter a tactic to run.",
    "unknown_tactic": "Unknown tactic: \"{tactic}\"",
    "tactic_locked": "\"{tactic}\" is locked in this stage. Unlocked tactics: {allowed}",
    "unexpected_args": "\"{tactic}\" takes no arguments.",
    "rfl_failed": "`rfl` failed: sides of `{target}` are not definitionally equal.",
    "assumption_failed": "`assumption` failed: no hypothesis matches `{target}`.",
    "missing_arg": "\"{tactic}\" requires an argument.",
    "unknown_ident": "Unknown identifier \"{name}\" in context.",
    "exact_mismatch": "Type mismatch: `{term}` has type `{actual}`, expected `{expected}`.",
    "invalid_ident": "Invalid identifier name: \"{name}\"",
    "intro_failed": "`intro` failed: goal `{target}` is not an implication (→), negation (¬), or ∀.",
    "apply_failed": "`apply` failed: `{name}` does not produce goal `{target}`.",
    "constructor_failed": "`constructor` failed: goal `{target}` is not a conjunction (∧) or ↔.",
    "or_side_failed": "`{tactic}` failed: goal `{target}` is not a disjunction (∨).",
    "cases_failed": "`cases` failed: cannot split `{name} : {type}`.",
    "contradiction_failed": "`contradiction` failed: no contradiction found in context.",
    "rw_syntax": "`rw` syntax error: use `rw [h1]` or `rw [← h]`.",
    "rw_not_eq": "`{name}` is not an equality hypothesis.",
    "rw_no_match": "Rewrite rule `{rule}` did not match any subexpression in the goal.",
    "induction_not_nat": "`{name}` does not have type `Nat`.",
    "use_failed": "`use` failed: goal `{target}` is not an existential (∃).",
    "parse_error": "Could not parse expression: \"{expr}\"",
    "simp_syntax": "`simp` syntax error: use `simp` or `simp [ih]`.",
    "simp_no_progress": "`simp` made no progress on the goal.",
    "decide_failed": "`decide` failed: `{target}` is not a true ground decidable proposition.",
    "omega_failed": "`omega` failed: could not prove `{target}` via linear arithmetic.",
    "grind_failed": "`grind` failed: could not discharge `{target}` automatically.",
    "bv_decide_failed": "`bv_decide` failed: `{target}` is not a valid bitvector identity.",
    "induction_dependent": "Cannot apply induction on `{name}` while hypothesis `{hyp}` depends on it.",
    "witness_type_mismatch": "Witness `{expr}` does not have expected type `{expected}`.",
    "ast_limit": "Expression grew too large during rewriting and was stopped safely.",
    "load_failed": "Failed to load module. Please try again."
  },
  "about": {
    "heading": "About Lean 4 & NEON LEAN (FAQ & Guide)",
    "lead": "NEON LEAN is a free fullscreen Progressive Web App (PWA) designed to teach Lean 4 theorem proving, tactic states, and formal verification through interactive puzzles and speed challenges.",
    "faqs": [
      {
        "q": "What is Lean 4?",
        "a": "Lean 4 (lean-lang.org) is an open-source functional programming language and interactive theorem prover with a minimal trusted kernel. It powers Mathlib, AWS Cedar verification, and formal AI reasoning systems."
      },
      {
        "q": "Which Lean 4 tactics can I learn in NEON LEAN?",
        "a": "Across 6 worlds and 24 stages, you practice rfl, exact, decide, intro, apply, constructor, cases, left/right, rw (forward & reverse ←), induction, exists, simp, omega, plus modern Lean 4 tactics grind and bv_decide."
      },
      {
        "q": "Does NEON LEAN work offline as a fullscreen PWA?",
        "a": "Yes! NEON LEAN ships with a fullscreen Web App Manifest and offline Service Worker cache so you can install it and solve proofs anywhere with zero network dependency."
      },
      {
        "q": "Can I run my proofs in real Lean 4?",
        "a": "Usually, but it is not guaranteed. The in-game engine is not real Lean: it is a JavaScript reimplementation of a subset of Lean 4 tactics, so behavior can differ. After proving a theorem, click \"Copy .lean\" and paste the code into Lean 4 Web (live.lean-lang.org) to check it with real Lean."
      }
    ],
    "footerNote": "Interactive Lean 4 Proof Game · Open Educational Project",
    "llmsLink": "AI / LLM Documentation (llms.txt)",
    "sectionAria": "About Lean 4 and FAQ"
  }
};
