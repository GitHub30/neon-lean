export default {
  "meta": {
    "title": "NEON LEAN — Lean 4 定理证明互动游戏与策略学习工坊",
    "description": "通过实时 Lean InfoView、24 个精选关卡与极速证明街机模式轻松掌握 Lean 4 证明策略。支持全屏离线 PWA 与中日英韩越五语切换。"
  },
  "nav": {
    "campaign": "闯关模式",
    "arcade": "极速证明",
    "codex": "策略图鉴",
    "language": "选择语言",
    "themeLight": "切换至浅色模式",
    "themeDark": "切换至深色模式",
    "fullscreenEnter": "进入全屏",
    "fullscreenExit": "退出全屏",
    "installPwa": "安装应用",
    "levelsDrawer": "关卡地图",
    "skipToMain": "跳至主要内容",
    "modesLabel": "游戏模式",
    "soundLabel": "音效"
  },
  "hero": {
    "appTitle": "NEON LEAN",
    "subtitle": "Lean 4 定理证明游戏",
    "progress": "已证明 {done} / {total}",
    "starsLabel": "获得星数"
  },
  "workbench": {
    "worldBadge": "第 {w} 世界 · 第 {l} 关",
    "parSteps": "标准 {par} 步",
    "stepsUsed": "{n} 步",
    "theoremLabel": "Lean 4 定理",
    "infoviewTitle": "Lean InfoView — 策略状态",
    "goalsCount": "{n} 个目标",
    "oneGoal": "1 个目标",
    "allGoalsDone": "All goals completed! 🐙",
    "contextLabel": "已知假设 (上下文)",
    "noContext": "暂无假设 — 可直接证明目标",
    "targetLabel": "当前目标",
    "caseLabel": "分支",
    "deckTitle": "策略卡牌（点击或按数字键 1–9）",
    "terminalPlaceholder": "输入 Lean 4 策略 (如 intro hp, rw [h1], omega)...",
    "runTactic": "执行",
    "scriptTitle": "Lean 4 证明脚本",
    "undo": "撤销",
    "reset": "重置",
    "hint": "提示",
    "copyLean": "复制 .lean",
    "copied": "已复制！",
    "nextLevel": "下一关 →",
    "replayLevel": "重玩本关",
    "campaignClearTitle": "全部 24 关通关！",
    "campaignClearBody": "你已掌握从基础自反性到现代自动化 (grind / bv_decide) 的 Lean 4 证明技能。去挑战极速证明吧！",
    "tryArcade": "挑战极速证明",
    "hintPrefix": "提示：",
    "exactHintPrefix": "推荐策略：",
    "stepSingular": "{n} 步",
    "divergedHint": "你当前处于其他证明分支。请选择匹配当前目标的策略，或点击撤销/重置。"
  },
  "arcade": {
    "title": "极速证明街机",
    "subtitle": "60 秒限时连续证明 Lean 4 目标！保持连击冲击 S 级评价。",
    "startBtn": "开始 60 秒挑战",
    "zenBtn": "无尽练习",
    "stopBtn": "结束",
    "timeLeft": "剩余时间",
    "score": "得分",
    "combo": "连击",
    "solved": "已解",
    "bestScore": "最高分",
    "tierLabel": "难度 {t}",
    "runOverTitle": "时间到！",
    "rankLabel": "评级",
    "playAgain": "再来一局",
    "infinite": "∞",
    "secUnit": "{n}秒"
  },
  "codex": {
    "title": "Lean 4 策略图鉴",
    "subtitle": "游戏中涵盖的 15 个核心 Lean 4 策略及代码示例。",
    "searchPlaceholder": "搜索策略 (如 rw, omega, grind)...",
    "worldTag": "第 {w} 世界",
    "officialLink": "Lean 官方网站 (lean-lang.org)",
    "playgroundLink": "在 Lean 4 Playground 中运行"
  },
  "worlds": {
    "w1": {
      "title": "自反性与基础",
      "desc": "使用 rfl、exact、decide 完成首个定理证明"
    },
    "w2": {
      "title": "蕴含函数流水线",
      "desc": "Curry-Howard 对应：证明即函数"
    },
    "w3": {
      "title": "逻辑门 (∧, ∨, ¬)",
      "desc": "构造与拆解合取、析取与否定命题"
    },
    "w4": {
      "title": "重写锻炉 (rw)",
      "desc": "利用等式假设与标准引理变换目标"
    },
    "w5": {
      "title": "数学归纳法与自然数",
      "desc": "掌握 induction、omega 线性算术与 exists"
    },
    "w6": {
      "title": "现代 Lean 4 自动验证",
      "desc": "体验 grind、bv_decide 与程序正确性验证"
    }
  },
  "levels": {
    "w1-1": {
      "title": "初次自反性证明",
      "desc": "两边计算结果相同的等式可用 `rfl` 一步证明。",
      "hint": "2 + 2 与 4 定义等价，直接运行 `rfl`。"
    },
    "w1-2": {
      "title": "直接引用假设",
      "desc": "上下文中已有与目标完全一致的假设 `hp : P`。",
      "hint": "使用 `exact hp` 直接提交该假设。"
    },
    "w1-3": {
      "title": "布尔逻辑门验证",
      "desc": "可判定的具体布尔等式可由 `decide` 自动验证。",
      "hint": "运行 `decide`（或 `rfl`）即可完成验证。"
    },
    "w1-4": {
      "title": "验证 2 的 10 次方",
      "desc": "Lean 内核可直接归约具体的幂运算。",
      "hint": "使用 `rfl` 或 `decide` 证明 2 ^ 10 = 1024。"
    },
    "w2-1": {
      "title": "恒等证明函数",
      "desc": "要证明 `P → P`，先将前提 `P` 引入上下文。",
      "hint": "先运行 `intro hp`，再用 `exact hp` 完成证明。"
    },
    "w2-2": {
      "title": "常函数组合子 K",
      "desc": "可用 `intro hp hq` 一次性引入多个前提。",
      "hint": "运行 `intro hp hq`，再运行 `exact hp`。"
    },
    "w2-3": {
      "title": "假言推理 (Modus Ponens)",
      "desc": "对目标 `Q` 反向应用函数 `f : P → Q`。",
      "hint": "运行 `apply f` 将目标化为 `P`，再用 `exact hp`。"
    },
    "w2-4": {
      "title": "函数复合流水线",
      "desc": "串联 `f : P → Q` 与 `g : Q → R`，从 `P` 推导出 `R`。",
      "hint": "依次执行 `intro f g hp` → `apply g` → `apply f` → `exact hp`。"
    },
    "w3-1": {
      "title": "构造合取 (∧)",
      "desc": "使用 `constructor` 将 `P ∧ Q` 拆分为两个子目标。",
      "hint": "运行 `constructor`，然后分别用 `exact hp` 和 `exact hq`。"
    },
    "w3-2": {
      "title": "合取交换律",
      "desc": "用 `cases h` 将 `h : P ∧ Q` 拆分为 `h_1 : P` 和 `h_2 : Q`。",
      "hint": "`cases h` → `constructor` → `exact h_2` → `exact h_1`。"
    },
    "w3-3": {
      "title": "析取交换律",
      "desc": "用 `cases h` 对 `P ∨ Q` 分情况讨论，再用 `right`/`left` 选择另一侧。",
      "hint": "`cases h` 后，第一分支 `right`+`exact h`，第二分支 `left`+`exact h`。"
    },
    "w3-4": {
      "title": "双重否定引入",
      "desc": "在 Lean 中 `¬P` 定义为 `P → False`，可以直接 `intro`！",
      "hint": "运行 `intro hp hnp`，然后 `apply hnp` 与 `exact hp`。"
    },
    "w4-1": {
      "title": "等式传递重写",
      "desc": "`rw [h1]` 会根据 `h1 : a = b` 将目标中的 `a` 替换为 `b`。",
      "hint": "运行 `rw [h1]` 得到 `b = c`，再用 `exact h2`。"
    },
    "w4-2": {
      "title": "反向重写 (←)",
      "desc": "`rw [← h]` 会反向应用 `h : a = b`（将 `b` 替换为 `a`）。",
      "hint": "一步 `rw [← h]` 即可化为 `a = a` 并自动关闭目标！"
    },
    "w4-3": {
      "title": "加零消去引理",
      "desc": "使用标准库引理 `Nat.add_zero` 化简 `a + 0`。",
      "hint": "先 `rw [Nat.add_zero]`，再 `exact h`。"
    },
    "w4-4": {
      "title": "加法交换律衔接",
      "desc": "用 `Nat.add_comm` 将 `a + b` 交换为 `b + a` 以匹配假设。",
      "hint": "运行 `rw [Nat.add_comm]` 后使用 `exact h`。"
    },
    "w5-1": {
      "title": "皮亚诺归纳法: 0 + n = n",
      "desc": "在 Lean 中 `0 + n = n` 无法用 `rfl` 直接证明，请使用 `induction n`！",
      "hint": "`induction n` → 基础情形 `rfl` → 归纳步骤 `rw [Nat.add_succ]` 与 `rw [ih]`。"
    },
    "w5-2": {
      "title": "线性算术求解器 omega",
      "desc": "自然数与整数的线性不等式可用 `omega` 瞬间证明。",
      "hint": "直接运行 `omega` 证明 `n < n + 1`。"
    },
    "w5-3": {
      "title": "不等式链推导",
      "desc": "让 `omega` 自动组合上下文中的 `a ≤ b` 与 `b < 10`。",
      "hint": "直接运行 `omega` 即可推出 `a < 10`。"
    },
    "w5-4": {
      "title": "存在量词见证 (exists)",
      "desc": "证明 `∃ m : Nat, n < m` 需要用 `exists` 给出具体见证值。",
      "hint": "先 `exists n + 1`，再用 `omega` 证明 `n < n + 1`。"
    },
    "w6-1": {
      "title": "代数自动化 grind",
      "desc": "Lean 4 最新 `grind` 策略可一步验证多项式环恒等式。",
      "hint": "运行 `grind` 自动验证二项式平方展开！"
    },
    "w6-2": {
      "title": "位向量验证 bv_decide",
      "desc": "利用集成 SAT 求解器的 `bv_decide` 严格验证 64 位 `BitVec` 恒等式。",
      "hint": "运行 `bv_decide` 对所有 64 位向量证明 `x ^^^ x = 0`。"
    },
    "w6-3": {
      "title": "二分查找边界安全证明",
      "desc": "灵感源自 lean-lang.org：在编译期证明中点 `lo + (hi - lo) / 2 < hi` 永不越界！",
      "hint": "运行 `omega`（或 `grind`）完成终止性与边界证明。"
    },
    "w6-4": {
      "title": "HTTP 路由封闭性验证",
      "desc": "源自 lean-lang.org 的 `Service.lean`：证明仅声明的路由可达。",
      "hint": "可用 `grind` 一步证明，也可使用 `cases h` 手动完成！"
    }
  },
  "codexItems": {
    "rfl": "通过定义等价（自反性）证明 `a = b`，适用于具体计算及 `n + 0 = n`。",
    "exact": "直接提供与目标类型完全一致的假设或证明项以关闭目标。",
    "decide": "自动判定不含自由变量的可判定命题（布尔运算、数值比较等）。",
    "intro": "将目标 `P → Q`、`¬P` 或 `∀ x, ...` 的前提移入假设上下文。",
    "apply": "将蕴含假设 `f : P → Q` 反向应用于目标 `Q`，化归为子目标 `P`。",
    "constructor": "将合取 `P ∧ Q` 或等价 `↔` 拆分为子目标，或关闭 `True`。",
    "cases": "拆解 `P ∧ Q` 为两个假设，或对 `P ∨ Q` 进行分情况讨论。",
    "left_right": "在证明析取目标 `P ∨ Q` 时选择左支 (`P`) 或右支 (`Q`)。",
    "rw": "利用等式 `h : a = b` 替换目标中的子表达式；`← h` 表示反向替换。",
    "induction": "对自然数 `n : Nat` 施用数学归纳法，生成 `zero` 与带 `ih` 的 `succ` 分支。",
    "use": "使用 Lean 4 核心策略 `exists` 为存在目标 `∃ x, P x` 提供具体见证项（也兼容 Mathlib 别名 `use`）。",
    "simp": "重复应用内置及指定化简引理简化或直接关闭目标。",
    "omega": "自然数与整数线性等式、不等式的自动判定策略。",
    "grind": "融合同余闭包、多项式代数与命题逻辑的 Lean 4 新一代 SMT 风格自动化策略。",
    "bv_decide": "基于 SAT 求解器的位向量 (`BitVec`) 等式严格验证策略。"
  },
  "errors": {
    "already_completed": "所有目标均已完成证明！",
    "empty_tactic": "请输入一条策略命令。",
    "unknown_tactic": "未知策略：\"{tactic}\"",
    "tactic_locked": "本关尚未解锁 \"{tactic}\"。可用策略：{allowed}",
    "unexpected_args": "\"{tactic}\" 不接受参数。",
    "rfl_failed": "`rfl` 失败：`{target}` 的左右两边并非定义相等。",
    "assumption_failed": "`assumption` 失败：上下文中没有与 `{target}` 匹配的假设。",
    "missing_arg": "\"{tactic}\" 需要参数。",
    "unknown_ident": "上下文中找不到标识符 \"{name}\"。",
    "exact_mismatch": "类型不匹配：`{term}` 类型为 `{actual}`，但目标要求 `{expected}`。",
    "invalid_ident": "无效的标识符名称：\"{name}\"",
    "intro_failed": "`intro` 失败：目标 `{target}` 不是蕴含 (→)、否定 (¬) 或全称量词 (∀)。",
    "apply_failed": "`apply` 失败：`{name}` 的结论与目标 `{target}` 不匹配。",
    "constructor_failed": "`constructor` 失败：目标 `{target}` 不是合取 (∧) 或等价 (↔)。",
    "or_side_failed": "`{tactic}` 失败：目标 `{target}` 不是析取 (∨)。",
    "cases_failed": "`cases` 失败：无法拆解 `{name} : {type}`。",
    "contradiction_failed": "`contradiction` 失败：上下文中未发现矛盾。",
    "rw_syntax": "`rw` 语法错误：请使用 `rw [h1]` 或 `rw [← h]`。",
    "rw_not_eq": "`{name}` 不是等式假设，无法用于 `rw`。",
    "rw_no_match": "目标中未找到匹配重写规则 `{rule}` 的子表达式。",
    "induction_not_nat": "`{name}` 不是 `Nat` 类型，无法使用归纳法。",
    "use_failed": "`use` 失败：目标 `{target}` 不是存在命题 (∃)。",
    "parse_error": "无法解析表达式：\"{expr}\"",
    "simp_syntax": "`simp` 语法错误：请使用 `simp` 或 `simp [ih]`。",
    "simp_no_progress": "`simp` 未能进一步化简当前目标。",
    "decide_failed": "`decide` 失败：`{target}` 不是成立的闭可判定命题。",
    "omega_failed": "`omega` 失败：无法通过线性算术证明 `{target}`。",
    "grind_failed": "`grind` 失败：无法自动证明 `{target}`。",
    "bv_decide_failed": "`bv_decide` 失败：`{target}` 不是恒真的位向量等式。",
    "induction_dependent": "假设 `{hyp}` 依赖于 `{name}`，无法直接对其施用归纳法。",
    "witness_type_mismatch": "见证项 `{expr}` 的类型与 `{expected}` 不匹配。",
    "ast_limit": "重写后的表达式过大，已安全中止。",
    "load_failed": "模块加载失败，请重试。"
  },
  "about": {
    "heading": "关于 Lean 4 与 NEON LEAN（常见问题与学习指南）",
    "lead": "NEON LEAN 是一款免费全屏 PWA 游戏，通过实时 InfoView、24 个渐进式定理关卡与极速证明街机，帮助你轻松掌握 Lean 4 形式化验证与证明策略。",
    "faqs": [
      {
        "q": "什么是 Lean 4？",
        "a": "Lean 4（lean-lang.org）是开源的函数式编程语言与交互式定理证明器，拥有极简可信内核，广泛应用于 Mathlib 数学形式化、AWS Cedar 策略验证及 AI 数学推理。"
      },
      {
        "q": "在 NEON LEAN 中可以学习哪些策略？",
        "a": "涵盖 6 大世界共 24 关，系统练习 rfl、exact、decide、intro、apply、constructor、cases、left/right、rw（正反向）、induction、exists、simp、omega，以及最新策略 grind 与 bv_decide。"
      },
      {
        "q": "支持全屏和离线游玩吗？",
        "a": "支持。NEON LEAN 完整支持全屏 PWA 与 Service Worker 离线缓存，安装到设备后无网络也能流畅运行。"
      },
      {
        "q": "游戏生成的证明能在真正的 Lean 4 中运行吗？",
        "a": "大多数可以，但不作保证。游戏内的证明引擎并不是真正的 Lean，而是用 JavaScript 重新实现的部分 Lean 4 策略，行为可能有所不同。通关后点击“复制 .lean”，将代码粘贴到 Lean 4 Web (live.lean-lang.org)，用真正的 Lean 进行验证。"
      }
    ],
    "footerNote": "Lean 4 互动定理证明游戏 · 开源教育项目",
    "llmsLink": "AI / LLM 文档索引 (llms.txt)",
    "sectionAria": "关于 Lean 4 与常见问题"
  }
};
