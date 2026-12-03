export default {
  "meta": {
    "title": "NEON LEAN — Lean 4 定理証明ゲーム＆タクティク学習スタジオ",
    "description": "証明支援系・プログラミング言語 Lean 4 をインタラクティブな InfoView と24のパズル、タイムアタックで楽しく学べるフルスクリーンPWAゲーム。日本語・英語・中国語・韓国語・ベトナム語対応。"
  },
  "nav": {
    "campaign": "キャンペーン",
    "arcade": "スピード証明",
    "codex": "タクティク図鑑",
    "language": "言語を選択",
    "themeLight": "ライトモードに切替",
    "themeDark": "ダークモードに切替",
    "fullscreenEnter": "フルスクリーン表示",
    "fullscreenExit": "フルスクリーン終了",
    "installPwa": "アプリをインストール",
    "levelsDrawer": "ステージ一覧",
    "skipToMain": "メインコンテンツへスキップ",
    "modesLabel": "ゲームモード",
    "soundLabel": "効果音"
  },
  "hero": {
    "appTitle": "NEON LEAN",
    "subtitle": "Lean 4 定理証明パズル",
    "progress": "{done} / {total} 証明完了",
    "starsLabel": "獲得スター"
  },
  "workbench": {
    "worldBadge": "ワールド {w} · ステージ {l}",
    "parSteps": "目標 {par} 手",
    "stepsUsed": "{n} 手",
    "theoremLabel": "Lean 4 定理",
    "infoviewTitle": "Lean InfoView — タクティク状態",
    "goalsCount": "{n} 個のゴール",
    "oneGoal": "1 個のゴール",
    "allGoalsDone": "All goals completed! 🐙",
    "contextLabel": "仮定 (コンテキスト)",
    "noContext": "仮定なし — ゴールを直接証明できます",
    "targetLabel": "証明すべきゴール",
    "caseLabel": "ケース",
    "deckTitle": "タクティクデッキ（クリックまたは数字キー 1–9）",
    "terminalPlaceholder": "Lean 4 タクティクを入力 (例: intro hp, rw [h1], omega)...",
    "runTactic": "実行",
    "scriptTitle": "Lean 4 証明スクリプト",
    "undo": "戻す",
    "reset": "リセット",
    "hint": "ヒント",
    "copyLean": ".lean をコピー",
    "copied": "コピーしました！",
    "nextLevel": "次のステージへ →",
    "replayLevel": "もう一度解く",
    "campaignClearTitle": "全24ステージ制覇！",
    "campaignClearBody": "Lean 4 の基礎から最新自動化 (grind / bv_decide) まで完全攻略しました。スピード証明にも挑戦しよう！",
    "tryArcade": "スピード証明へ挑戦",
    "hintPrefix": "ヒント:",
    "exactHintPrefix": "次の一手:",
    "stepSingular": "{n} 手",
    "divergedHint": "別ルートで進行中です。現在のゴールに合うタクティクを選ぶか、「戻す」/「リセット」を使ってください。"
  },
  "arcade": {
    "title": "スピード証明アーケード",
    "subtitle": "60秒間で Lean 4 のゴールを連続証明！コンボを繋いで S ランクを目指そう。",
    "startBtn": "60秒アタック開始",
    "zenBtn": "エンドレス練習",
    "stopBtn": "終了",
    "timeLeft": "残り時間",
    "score": "スコア",
    "combo": "コンボ",
    "solved": "証明数",
    "bestScore": "ベストスコア",
    "tierLabel": "レベル {t}",
    "runOverTitle": "タイムアップ！",
    "rankLabel": "ランク",
    "playAgain": "もう一度挑戦",
    "infinite": "∞",
    "secUnit": "{n}秒"
  },
  "codex": {
    "title": "Lean 4 タクティク図鑑",
    "subtitle": "ゲームに登場する15の主要タクティクと実戦コード例。",
    "searchPlaceholder": "タクティクを検索 (例: rw, omega, grind)...",
    "worldTag": "ワールド {w}",
    "officialLink": "Lean 公式サイト (lean-lang.org)",
    "playgroundLink": "Lean 4 Web Playground で試す"
  },
  "worlds": {
    "w1": {
      "title": "反射律と基礎",
      "desc": "rfl・exact・decide で最初の定理を証明する"
    },
    "w2": {
      "title": "含意パイプライン",
      "desc": "Curry-Howard 対応：証明は関数そのもの"
    },
    "w3": {
      "title": "論理ゲート (∧, ∨, ¬)",
      "desc": "論理積・論理和・否定を分解＆構築する"
    },
    "w4": {
      "title": "書き換え鍛冶 (rw)",
      "desc": "等式と標準補題でゴールを変形する"
    },
    "w5": {
      "title": "帰納法と自然数",
      "desc": "induction・omega・存在量化子 exists を操る"
    },
    "w6": {
      "title": "最新 Lean 4 自動化",
      "desc": "grind・bv_decide・プログラム検証を体験"
    }
  },
  "levels": {
    "w1-1": {
      "title": "最初の反射律",
      "desc": "両辺が計算で同じになる等式は `rfl` 一発で証明できます。",
      "hint": "左辺 2 + 2 と右辺 4 は定義的に等しいので `rfl` を使おう。"
    },
    "w1-2": {
      "title": "仮定からの直接証明",
      "desc": "コンテキストにすでにゴールと一致する仮定 `hp : P` があります。",
      "hint": "仮定 `hp` をそのままゴールに提出する `exact hp` を使おう。"
    },
    "w1-3": {
      "title": "真偽値ゲート判定",
      "desc": "決定可能な真偽値式は `decide` で自動検証できます。",
      "hint": "具体的なブール式なので `decide`（または `rfl`）で証明完了！"
    },
    "w1-4": {
      "title": "2の10乗を検証",
      "desc": "Lean のカーネルは具体的なべき乗計算も定義的に評価します。",
      "hint": "`rfl` または `decide` で 2 ^ 10 = 1024 を証明しよう。"
    },
    "w2-1": {
      "title": "恒等証明関数",
      "desc": "`P → P` を証明するには、まず `P` を仮定として取り込みます。",
      "hint": "`intro hp` で P をコンテキストに入れ、続けて `exact hp`。"
    },
    "w2-2": {
      "title": "定数関数 K",
      "desc": "複数の前提を持つ含意は `intro hp hq` でまとめて導入できます。",
      "hint": "`intro hp hq` で2つ導入し、ゴール P に合う `exact hp` を選ぶ。"
    },
    "w2-3": {
      "title": "前件肯定 (Modus Ponens)",
      "desc": "`f : P → Q` をゴール `Q` に後ろ向き適用 (`apply f`) してみよう。",
      "hint": "`apply f` でゴールを P に変えてから `exact hp` で完了！"
    },
    "w2-4": {
      "title": "関数合成パイプライン",
      "desc": "2つの含意 `f : P → Q` と `g : Q → R` を連結して `R` を導こう。",
      "hint": "`intro f g hp` のあと `apply g` → `apply f` → `exact hp`。"
    },
    "w3-1": {
      "title": "論理積の構築 (∧)",
      "desc": "`P ∧ Q` を示すには `constructor` で2つのサブゴールに分割します。",
      "hint": "`constructor` で左ゴール P と右ゴール Q に分けてそれぞれ `exact`。"
    },
    "w3-2": {
      "title": "論理積の交換法則",
      "desc": "仮定 `h : P ∧ Q` を `cases h` で `h_1 : P` と `h_2 : Q` に分解！",
      "hint": "`cases h` → `constructor` → `exact h_2` → `exact h_1`。"
    },
    "w3-3": {
      "title": "論理和の交換法則",
      "desc": "仮定 `h : P ∨ Q` を `cases h` で場合分けし、`right`/`left` で逆側を選ぶ。",
      "hint": "`cases h` のあと、ケース1は `right`→`exact h`、ケース2は `left`→`exact h`。"
    },
    "w3-4": {
      "title": "二重否定の導入",
      "desc": "Lean では `¬P` は `P → False` のこと。`intro` で2つ取り込めます！",
      "hint": "`intro hp hnp` で `hnp : ¬P` を得たら、`apply hnp` → `exact hp`。"
    },
    "w4-1": {
      "title": "等式の推移律",
      "desc": "`rw [h1]` はゴール内の左辺 `a` を `b` に書き換えます。",
      "hint": "`rw [h1]` でゴールを `b = c` に変え、`exact h2` で証明！"
    },
    "w4-2": {
      "title": "逆向き書き換え (←)",
      "desc": "`rw [← h]` を使うと等式 `h : a = b` を右から左 (`b → a`) へ適用します。",
      "hint": "`rw [← h]` 一手で `a = a` になり自動的に証明が完了します！"
    },
    "w4-3": {
      "title": "ゼロ加算の消去",
      "desc": "標準補題 `Nat.add_zero` で `a + 0` を `a` に書き換えよう。",
      "hint": "`rw [Nat.add_zero]` で `a = b` に変形し、`exact h` で完了。"
    },
    "w4-4": {
      "title": "加法の交換律で連結",
      "desc": "`Nat.add_comm` で `a + b` を `b + a` に入れ替えて仮定に合わせよう。",
      "hint": "`rw [Nat.add_comm]` のあと `exact h`（または `rw [h]`）。"
    },
    "w5-1": {
      "title": "Peano 帰納法: 0 + n = n",
      "desc": "Lean で `0 + n` は `rfl` では解けません！`induction n` で基底と帰納段階に分けよう。",
      "hint": "`induction n` → 基底は `rfl` → 帰納段階は `rw [Nat.add_succ]` → `rw [ih]`。"
    },
    "w5-2": {
      "title": "線形算術ソルバ omega",
      "desc": "自然数・整数の線形不等式は `omega` タクティクが一瞬で証明します。",
      "hint": "`omega` を実行して `n < n + 1` を自動証明しよう！"
    },
    "w5-3": {
      "title": "境界条件の連鎖",
      "desc": "仮定 `a ≤ b` と `b < 10` から `a < 10` を `omega` で導こう。",
      "hint": "`omega` はコンテキストの不等式仮定を自動で組み合わせて証明します。"
    },
    "w5-4": {
      "title": "存在証明の証人 (exists)",
      "desc": "`∃ m : Nat, n < m` を示すには具体的な値（証人）を `exists` で提示します。",
      "hint": "`exists n + 1` で証人を提示し、残った `n < n + 1` を `omega` で証明！"
    },
    "w6-1": {
      "title": "代数的自動化 grind",
      "desc": "Lean 4 の最新 `grind` タクティクは多項式恒等式を一撃で検証します。",
      "hint": "`grind` を実行して二項展開の恒等式を自動証明しよう！"
    },
    "w6-2": {
      "title": "ビットベクトル検証 bv_decide",
      "desc": "`BitVec 64` のビット演算性質を SAT ソルバ連携の `bv_decide` で厳密証明！",
      "hint": "`bv_decide` で全64ビットに対する `x ^^^ x = 0` を完全証明。"
    },
    "w6-3": {
      "title": "二分探索の終了性・境界証明",
      "desc": "lean-lang.org 掲載の実践例：`lo < hi` なら中間点 `lo + (hi - lo) / 2 < hi` が必ず成り立つ！",
      "hint": "`omega`（または `grind`）でオフバイワンバグ不在をコンパイル時証明！"
    },
    "w6-4": {
      "title": "HTTP ルーティング安全性",
      "desc": "Service.lean に着想を得た検証問題：許可されたルートのみ到達可能であることを示そう。",
      "hint": "`grind` 一発、または `cases h` で手動証明も楽しめます！"
    }
  },
  "codexItems": {
    "rfl": "定義的等価性 (reflexivity) で `a = b` を証明。具体的な計算や `n + 0 = n` に有効。",
    "exact": "ゴールと型が完全一致する仮定や証明項をそのまま提出してゴールを閉じる。",
    "decide": "自由変数のない決定可能な命題（ブール演算・具体的数値比較など）を自動判定。",
    "intro": "ゴールが `P → Q`、`¬P`、`∀ x, ...` のとき、前提をコンテキスト（仮定）へ移動する。",
    "apply": "仮定 `f : P → Q` をゴール `Q` に逆向き適用し、サブゴール `P` へ還元する。",
    "constructor": "`P ∧ Q` を2つのゴールに分割したり、`True` を直接閉じたりする。",
    "cases": "`P ∧ Q` を2つの仮定に分解、`P ∨ Q` を2つのケースに場合分けする。",
    "left_right": "ゴール `P ∨ Q` の左側 (`P`) または右側 (`Q`) を選んで証明する。",
    "rw": "等式 `h : a = b` を使ってゴール内の `a` を `b` に置換。`← h` で逆向き置換。",
    "induction": "自然数 `n : Nat` に対する数学的帰納法。基底 `0` と帰納段階 `n + 1`（仮定 `ih` 付き）に分割。",
    "use": "存在命題 `∃ x, P x` に対し、具体的な証人（例: `exists n + 1`）を与えて代入する（Mathlib の `use` にも対応）。",
    "simp": "登録された等式簡約ルールや指定補題を繰り返し適用して式を簡略化・証明する。",
    "omega": "自然数・整数の線形等式・不等式を決定手続きで自動証明する強力タクティク。",
    "grind": "SMT ライクな合同閉包・多項式代数・論理推論を統合した Lean 4 最新自動化タクティク。",
    "bv_decide": "ビットベクトル (`BitVec`) の等式を SAT ソルバで厳密検証するタクティク。"
  },
  "errors": {
    "already_completed": "すべてのゴールはすでに証明済みです！",
    "empty_tactic": "タクティクを入力してください。",
    "unknown_tactic": "不明なタクティクです: \"{tactic}\"",
    "tactic_locked": "このステージでは \"{tactic}\" は未解放です。使用可能: {allowed}",
    "unexpected_args": "\"{tactic}\" は引数を取りません。",
    "rfl_failed": "`rfl` 失敗: ゴール `{target}` の両辺は定義的に等しくありません。",
    "assumption_failed": "`assumption` 失敗: `{target}` に一致する仮定が見つかりません。",
    "missing_arg": "\"{tactic}\" には引数が必要です。",
    "unknown_ident": "識別子 \"{name}\" がコンテキストに見つかりません。",
    "exact_mismatch": "型不一致: `{term}` の型は `{actual}` ですが、ゴールは `{expected}` です。",
    "invalid_ident": "無効な識別子名です: \"{name}\"",
    "intro_failed": "`intro` 失敗: ゴール `{target}` は含意 (→)・否定 (¬)・全称 (∀) ではありません。",
    "apply_failed": "`apply` 失敗: `{name}` の結論がゴール `{target}` と一致しません。",
    "constructor_failed": "`constructor` 失敗: ゴール `{target}` は論理積 (∧) や同値 (↔) ではありません。",
    "or_side_failed": "`{tactic}` 失敗: ゴール `{target}` は論理和 (∨) ではありません。",
    "cases_failed": "`cases` 失敗: `{name} : {type}` は分解できません。",
    "contradiction_failed": "`contradiction` 失敗: コンテキスト内に矛盾が見つかりません。",
    "rw_syntax": "`rw` 構文エラー: `rw [h1]` や `rw [← h]` の形式で指定してください。",
    "rw_not_eq": "`{name}` は等式ではないため `rw` に使えません。",
    "rw_no_match": "書き換え規則 `{rule}` に一致する部分式がゴールに見つかりません。",
    "induction_not_nat": "`{name}` は `Nat` 型ではないため帰納法を適用できません。",
    "use_failed": "`use` 失敗: ゴール `{target}` は存在命題 (∃) ではありません。",
    "parse_error": "式の構文を解析できません: \"{expr}\"",
    "simp_syntax": "`simp` 構文エラー: `simp` または `simp [ih]` を使ってください。",
    "simp_no_progress": "`simp` で簡約できる箇所がありませんでした。",
    "decide_failed": "`decide` 失敗: `{target}` は決定可能な真の閉論理式ではありません。",
    "omega_failed": "`omega` 失敗: `{target}` を線形算術として証明できませんでした。",
    "grind_failed": "`grind` 失敗: `{target}` を自動証明できませんでした。",
    "bv_decide_failed": "`bv_decide` 失敗: `{target}` は恒真なビットベクトル等式ではありません。",
    "induction_dependent": "仮定 `{hyp}` が `{name}` を含んでいるため直接帰納法を適用できません。",
    "witness_type_mismatch": "証人 `{expr}` の型が `{expected}` と一致しません。",
    "ast_limit": "書き換え後の式が大きくなりすぎたため中断しました。",
    "load_failed": "モジュールの読み込みに失敗しました。もう一度お試しください。"
  },
  "about": {
    "heading": "Lean 4 と NEON LEAN について（FAQ・学習ガイド）",
    "lead": "NEON LEAN は、オープンソースの関数型プログラミング言語兼定理証明支援系 Lean 4 のタクティク証明と InfoView の読み方をゲーム感覚で習得できる無料 Web アプリ（フルスクリーン PWA）です。",
    "faqs": [
      {
        "q": "Lean 4 とは何ですか？",
        "a": "Lean 4（lean-lang.org）は、ネイティブコードにコンパイルできる実用的な関数型プログラミング言語であると同時に、数学の定理やソフトウェアの正しさを小さな信頼カーネルで機械検証できる定理証明支援系です。Mathlib、AWS Cedar、AI 数学推論（AlphaProof 等）で広く使われています。"
      },
      {
        "q": "NEON LEAN ではどのようなタクティクを学べますか？",
        "a": "全6ワールド24ステージを通じて、rfl、exact、decide、intro、apply、constructor、cases、left/right、rw（逆向き ← 含む）、induction、exists、simp、omega、さらに Lean 4 最新の自動化タクティク grind やビットベクトル検証 bv_decide まで段階的に体験できます。"
      },
      {
        "q": "オフラインやフルスクリーンでも遊べますか？",
        "a": "はい。NEON LEAN はフルスクリーン PWA に対応しており、Service Worker によるキャッシュを備えているため、ホーム画面やデスクトップにインストールすればオフライン環境でも高速にプレイできます。"
      },
      {
        "q": "ゲームで作った証明コードは本物の Lean 4 で動きますか？",
        "a": "多くはそのまま動きますが、保証はできません。ゲーム内の証明エンジンは本物の Lean ではなく、Lean 4 のタクティクの一部を JavaScript で再現したものなので、挙動が違うことがあります。証明完了後に「.lean をコピー」で書き出したコードを Lean 4 Web（live.lean-lang.org）に貼り付けて、本物の Lean で確認してください。"
      }
    ],
    "footerNote": "Lean 4 学習ゲーム · オープンソース教育プロジェクト",
    "llmsLink": "AI / LLM 向けドキュメント (llms.txt)",
    "sectionAria": "Lean 4 と FAQ"
  }
};
