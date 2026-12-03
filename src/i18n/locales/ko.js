export default {
  "meta": {
    "title": "NEON LEAN — Lean 4 정리 증명 게임 & 택틱 학습 스튜디오",
    "description": "실시간 Lean InfoView, 24개 스테이지, 스피드 증명 아케이드로 Lean 4 정형 검증과 택틱을 재미있게 배우는 풀스크린 오프라인 PWA 게임. 5개 언어 지원."
  },
  "nav": {
    "campaign": "캠페인",
    "arcade": "스피드 증명",
    "codex": "택틱 도감",
    "language": "언어 선택",
    "themeLight": "라이트 모드로 전환",
    "themeDark": "다크 모드로 전환",
    "fullscreenEnter": "전체 화면",
    "fullscreenExit": "전체 화면 종료",
    "installPwa": "앱 설치",
    "levelsDrawer": "스테이지 목록",
    "skipToMain": "본문으로 건너뛰기",
    "modesLabel": "게임 모드",
    "soundLabel": "효과음"
  },
  "hero": {
    "appTitle": "NEON LEAN",
    "subtitle": "Lean 4 정리 증명 게임",
    "progress": "{done} / {total} 증명 완료",
    "starsLabel": "획득한 별"
  },
  "workbench": {
    "worldBadge": "월드 {w} · 스테이지 {l}",
    "parSteps": "목표 {par}수",
    "stepsUsed": "{n}수",
    "theoremLabel": "Lean 4 정리",
    "infoviewTitle": "Lean InfoView — 택틱 상태",
    "goalsCount": "목표 {n}개",
    "oneGoal": "목표 1개",
    "allGoalsDone": "All goals completed! 🐙",
    "contextLabel": "가정 (컨텍스트)",
    "noContext": "가정 없음 — 목표를 바로 증명할 수 있습니다",
    "targetLabel": "증명 목표",
    "caseLabel": "케이스",
    "deckTitle": "택틱 덱 (클릭 또는 숫자키 1–9)",
    "terminalPlaceholder": "Lean 4 택틱 입력 (예: intro hp, rw [h1], omega)...",
    "runTactic": "실행",
    "scriptTitle": "Lean 4 증명 스크립트",
    "undo": "되돌리기",
    "reset": "초기화",
    "hint": "힌트",
    "copyLean": ".lean 복사",
    "copied": "복사됨!",
    "nextLevel": "다음 스테이지 →",
    "replayLevel": "다시 풀기",
    "campaignClearTitle": "24개 정리 모두 정복!",
    "campaignClearBody": "반사성부터 최신 자동화(grind, bv_decide)까지 Lean 4 핵심을 마스터했습니다. 스피드 증명에도 도전해 보세요!",
    "tryArcade": "스피드 증명 도전",
    "hintPrefix": "힌트:",
    "exactHintPrefix": "다음 한 수:",
    "stepSingular": "{n}수",
    "divergedHint": "다른 증명 경로를 진행 중입니다. 현재 목표에 맞는 택틱을 선택하거나 되돌리기/초기화를 사용하세요."
  },
  "arcade": {
    "title": "스피드 증명 아케이드",
    "subtitle": "60초 동안 Lean 4 목표를 연속 증명하세요! 콤보를 이어 S 랭크에 도전하세요.",
    "startBtn": "60초 어택 시작",
    "zenBtn": "무한 연습",
    "stopBtn": "종료",
    "timeLeft": "남은 시간",
    "score": "점수",
    "combo": "콤보",
    "solved": "해결",
    "bestScore": "최고 점수",
    "tierLabel": "난이도 {t}",
    "runOverTitle": "타임 업!",
    "rankLabel": "랭크",
    "playAgain": "다시 도전",
    "infinite": "∞",
    "secUnit": "{n}초"
  },
  "codex": {
    "title": "Lean 4 택틱 도감",
    "subtitle": "게임에 등장하는 15가지 핵심 Lean 4 택틱과 실전 예제.",
    "searchPlaceholder": "택틱 검색 (예: rw, omega, grind)...",
    "worldTag": "월드 {w}",
    "officialLink": "Lean 공식 사이트 (lean-lang.org)",
    "playgroundLink": "Lean 4 Playground에서 실행"
  },
  "worlds": {
    "w1": {
      "title": "반사성과 기초",
      "desc": "rfl·exact·decide로 첫 번째 정리를 증명하세요"
    },
    "w2": {
      "title": "함의 파이프라인",
      "desc": "커리-하워드 대응: 증명은 곧 함수입니다"
    },
    "w3": {
      "title": "논리 게이트 (∧, ∨, ¬)",
      "desc": "논리곱·논리합·부정 명제를 분해하고 구성하세요"
    },
    "w4": {
      "title": "재작성 대장간 (rw)",
      "desc": "등식 가정과 표준 보조정리로 목표를 변형하세요"
    },
    "w5": {
      "title": "귀납법과 자연수",
      "desc": "induction, omega 선형 산술, 존재 양화사 exists 마스터"
    },
    "w6": {
      "title": "최신 Lean 4 자동 검증",
      "desc": "grind, bv_decide와 프로그램 검증 체험"
    }
  },
  "levels": {
    "w1-1": {
      "title": "첫 번째 반사성",
      "desc": "양변이 계산상 동일한 등식은 `rfl` 한 번으로 증명됩니다.",
      "hint": "2 + 2와 4는 정의적으로 같으므로 `rfl`을 실행하세요."
    },
    "w1-2": {
      "title": "가정 직접 제출",
      "desc": "컨텍스트에 목표 `P`와 일치하는 가정 `hp : P`가 이미 있습니다.",
      "hint": "`exact hp`로 가정을 그대로 제출하세요."
    },
    "w1-3": {
      "title": "불리언 게이트 검증",
      "desc": "결정 가능한 구체적 불리언 식은 `decide`가 자동 검증합니다.",
      "hint": "`decide`(또는 `rfl`)를 실행해 증명하세요."
    },
    "w1-4": {
      "title": "2의 10제곱 검증",
      "desc": "Lean 커널은 구체적인 거듭제곱 계산도 정의적으로 평가합니다.",
      "hint": "`rfl` 또는 `decide`로 2 ^ 10 = 1024를 증명하세요."
    },
    "w2-1": {
      "title": "항등 증명 함수",
      "desc": "`P → P`를 증명하려면 먼저 `P`를 가정으로 도입합니다.",
      "hint": "`intro hp`로 가정한 뒤 `exact hp`로 마무리하세요."
    },
    "w2-2": {
      "title": "상수 함수 K",
      "desc": "`intro hp hq`로 여러 전제를 한 번에 도입할 수 있습니다.",
      "hint": "`intro hp hq` 실행 후 목표 `P`에 맞는 `exact hp` 선택."
    },
    "w2-3": {
      "title": "전건 긍정 (Modus Ponens)",
      "desc": "`f : P → Q`를 목표 `Q`에 역방향 적용(`apply f`)해 보세요.",
      "hint": "`apply f`로 목표를 `P`로 바꾼 뒤 `exact hp`!"
    },
    "w2-4": {
      "title": "함수 합성 파이프라인",
      "desc": "`f : P → Q`와 `g : Q → R`을 연결해 `P`에서 `R`로 증명하세요.",
      "hint": "`intro f g hp` → `apply g` → `apply f` → `exact hp`."
    },
    "w3-1": {
      "title": "논리곱 구성 (∧)",
      "desc": "`constructor`로 `P ∧ Q` 목표를 두 개의 하위 목표로 나눕니다.",
      "hint": "`constructor` 실행 후 각각 `exact hp`, `exact hq`로 닫으세요."
    },
    "w3-2": {
      "title": "논리곱 교환법칙",
      "desc": "`cases h`로 `h : P ∧ Q`를 `h_1 : P`와 `h_2 : Q`로 분해하세요.",
      "hint": "`cases h` → `constructor` → `exact h_2` → `exact h_1`."
    },
    "w3-3": {
      "title": "논리합 교환법칙",
      "desc": "`cases h`로 `P ∨ Q`를 분기한 뒤 `right`/`left`로 반대편을 선택하세요.",
      "hint": "`cases h` 후 첫 분기는 `right`→`exact h`, 둘째는 `left`→`exact h`."
    },
    "w3-4": {
      "title": "이중 부정 도입",
      "desc": "Lean에서 `¬P`는 `P → False`이므로 `intro`로 도입할 수 있습니다!",
      "hint": "`intro hp hnp` 후 `apply hnp` → `exact hp`."
    },
    "w4-1": {
      "title": "등식의 추이성",
      "desc": "`rw [h1]`은 목표의 `a`를 `b`로 치환합니다.",
      "hint": "`rw [h1]`로 `b = c`로 바꾼 뒤 `exact h2`!"
    },
    "w4-2": {
      "title": "역방향 치환 (←)",
      "desc": "`rw [← h]`는 `h : a = b`를 오른쪽에서 왼쪽으로 적용합니다.",
      "hint": "`rw [← h]` 한 번으로 `a = a`가 되어 자동 완료됩니다!"
    },
    "w4-3": {
      "title": "영 덧셈 소거",
      "desc": "표준 보조정리 `Nat.add_zero`로 `a + 0`을 `a`로 바꾸세요.",
      "hint": "`rw [Nat.add_zero]` 후 `exact h`."
    },
    "w4-4": {
      "title": "덧셈 교환법칙 연결",
      "desc": "`Nat.add_comm`으로 `a + b`를 `b + a`로 바꿔 가정에 맞추세요.",
      "hint": "`rw [Nat.add_comm]` 실행 후 `exact h`."
    },
    "w5-1": {
      "title": "페아노 귀납법: 0 + n = n",
      "desc": "Lean에서 `0 + n = n`은 `rfl`로 풀리지 않습니다! `induction n`을 쓰세요.",
      "hint": "`induction n` → 기저 `rfl` → 귀납 단계 `rw [Nat.add_succ]`, `rw [ih]`."
    },
    "w5-2": {
      "title": "선형 산술 솔버 omega",
      "desc": "자연수·정수의 선형 부등식은 `omega`가 자동으로 증명합니다.",
      "hint": "`omega`를 실행해 `n < n + 1`을 즉시 증명하세요."
    },
    "w5-3": {
      "title": "경계 조건 연쇄",
      "desc": "`a ≤ b`와 `b < 10` 가정을 조합해 `a < 10`을 증명하세요.",
      "hint": "`omega`가 컨텍스트의 부등식을 자동 추론합니다."
    },
    "w5-4": {
      "title": "존재 증명 증인 (exists)",
      "desc": "`∃ m : Nat, n < m`은 `exists`로 구체적 값(증인)을 제시해 증명합니다.",
      "hint": "`exists n + 1`로 증인을 제시한 뒤 `omega` 실행!"
    },
    "w6-1": {
      "title": "대수 자동화 grind",
      "desc": "Lean 4의 최신 `grind` 택틱은 다항식 항등식을 한 번에 증명합니다.",
      "hint": "`grind`로 이항 전개 항등식을 자동 검증하세요!"
    },
    "w6-2": {
      "title": "비트벡터 검증 bv_decide",
      "desc": "SAT 솔버 연동 `bv_decide`로 64비트 `BitVec` 항등식을 엄밀히 증명합니다.",
      "hint": "`bv_decide`로 모든 64비트 벡터에 대해 `x ^^^ x = 0`을 증명하세요."
    },
    "w6-3": {
      "title": "이진 탐색 경계 안전성",
      "desc": "lean-lang.org 예제: `lo < hi`일 때 중간값 `lo + (hi - lo) / 2 < hi` 보장!",
      "hint": "`omega`(또는 `grind`)로 오프바이원 버그 부재를 증명하세요."
    },
    "w6-4": {
      "title": "HTTP 라우트 안전성 검증",
      "desc": "lean-lang.org의 `Service.lean` 착안: 선언된 경로만 도달 가능함을 증명하세요.",
      "hint": "`grind` 한 번으로 풀거나 `cases h`로 수동 증명해 보세요!"
    }
  },
  "codexItems": {
    "rfl": "정의적 동치(반사성)로 `a = b`를 증명합니다. 구체 계산 및 `n + 0 = n`에 사용.",
    "exact": "목표와 타입이 정확히 일치하는 가정이나 항을 제출해 목표를 닫습니다.",
    "decide": "자유 변수가 없는 결정 가능한 명제(불리언, 수치 비교)를 자동 판정합니다.",
    "intro": "`P → Q`, `¬P`, `∀ x, ...`의 전제를 가정(컨텍스트)으로 이동합니다.",
    "apply": "함의 `f : P → Q`를 목표 `Q`에 역방향 적용해 하위 목표 `P`로 환원합니다.",
    "constructor": "`P ∧ Q`나 `↔`를 하위 목표로 분할하거나 `True`를 닫습니다.",
    "cases": "`P ∧ Q`를 두 가정으로 분해하거나 `P ∨ Q`를 두 케이스로 분기합니다.",
    "left_right": "논리합 목표 `P ∨ Q`에서 왼쪽(`P`) 또는 오른쪽(`Q`)을 선택합니다.",
    "rw": "등식 `h : a = b`로 목표 내 식을 치환합니다. `← h`는 역방향 치환.",
    "induction": "자연수 `n : Nat`에 대한 수학적 귀납법으로 `zero`와 `succ`(`ih` 포함) 분기를 생성.",
    "use": "존재 명제 `∃ x, P x`에 핵심 `exists` 택틱으로 구체적인 증인 항을 대입합니다(Mathlib `use` 별칭 지원).",
    "simp": "내장 및 지정 간소화 보조정리를 반복 적용해 식을 단순화하거나 닫습니다.",
    "omega": "자연수·정수의 선형 등식 및 부등식을 자동 증명하는 결정 절차 택틱.",
    "grind": "합동 폐포·다항식 대수·명제 논리를 통합한 Lean 4 최신 SMT 스타일 자동화 택틱.",
    "bv_decide": "SAT 솔버를 이용해 `BitVec` 등식을 검증하는 택틱."
  },
  "errors": {
    "already_completed": "모든 목표가 이미 증명되었습니다!",
    "empty_tactic": "실행할 택틱을 입력하세요.",
    "unknown_tactic": "알 수 없는 택틱입니다: \"{tactic}\"",
    "tactic_locked": "이 스테이지에서는 \"{tactic}\" 택틱이 잠겨 있습니다. 사용 가능: {allowed}",
    "unexpected_args": "\"{tactic}\" 택틱은 인자를 받지 않습니다.",
    "rfl_failed": "`rfl` 실패: `{target}`의 양변이 정의적으로 같지 않습니다.",
    "assumption_failed": "`assumption` 실패: `{target}`과 일치하는 가정이 없습니다.",
    "missing_arg": "\"{tactic}\"에는 인자가 필요합니다.",
    "unknown_ident": "컨텍스트에서 식별자 \"{name}\"을(를) 찾을 수 없습니다.",
    "exact_mismatch": "타입 불일치: `{term}`의 타입은 `{actual}`이지만 목표는 `{expected}`입니다.",
    "invalid_ident": "유효하지 않은 식별자 이름입니다: \"{name}\"",
    "intro_failed": "`intro` 실패: 목표 `{target}`은 함의(→)·부정(¬)·전칭(∀)이 아닙니다.",
    "apply_failed": "`apply` 실패: `{name}`의 결론이 목표 `{target}`과 일치하지 않습니다.",
    "constructor_failed": "`constructor` 실패: 목표 `{target}`은 논리곱(∧) 또는 동치(↔)가 아닙니다.",
    "or_side_failed": "`{tactic}` 실패: 목표 `{target}`은 논리합(∨)이 아닙니다.",
    "cases_failed": "`cases` 실패: `{name} : {type}`은(는) 분해할 수 없습니다.",
    "contradiction_failed": "`contradiction` 실패: 컨텍스트에서 모순을 찾지 못했습니다.",
    "rw_syntax": "`rw` 구문 오류: `rw [h1]` 또는 `rw [← h]` 형식을 사용하세요.",
    "rw_not_eq": "`{name}`은(는) 등식 가정이 아닙니다.",
    "rw_no_match": "목표에서 재작성 규칙 `{rule}`과 일치하는 부분식을 찾지 못했습니다.",
    "induction_not_nat": "`{name}`은(는) `Nat` 타입이 아닙니다.",
    "use_failed": "`use` 실패: 목표 `{target}`은 존재 명제(∃)가 아닙니다.",
    "parse_error": "식을 파싱할 수 없습니다: \"{expr}\"",
    "simp_syntax": "`simp` 구문 오류: `simp` 또는 `simp [ih]`를 사용하세요.",
    "simp_no_progress": "`simp`로 더 이상 간소화할 수 없습니다.",
    "decide_failed": "`decide` 실패: `{target}`은 참인 닫힌 결정 가능 명제가 아닙니다.",
    "omega_failed": "`omega` 실패: 선형 산술로 `{target}`을 증명할 수 없습니다.",
    "grind_failed": "`grind` 실패: `{target}`을 자동 증명할 수 없습니다.",
    "bv_decide_failed": "`bv_decide` 실패: `{target}`은 항진 비트벡터 등식이 아닙니다.",
    "induction_dependent": "가정 `{hyp}`이(가) `{name}`에 의존하므로 귀납법을 바로 적용할 수 없습니다.",
    "witness_type_mismatch": "증인 `{expr}`의 타입이 `{expected}`와(과) 일치하지 않습니다.",
    "ast_limit": "재작성 중 식이 너무 커져 안전하게 중단했습니다.",
    "load_failed": "모듈을 불러오지 못했습니다. 다시 시도해 주세요."
  },
  "about": {
    "heading": "Lean 4 및 NEON LEAN 안내 (FAQ · 학습 가이드)",
    "lead": "NEON LEAN은 오픈소스 함수형 언어이자 정리 증명 도우미 Lean 4의 택틱 증명과 InfoView를 게임처럼 배울 수 있는 무료 풀스크린 PWA입니다.",
    "faqs": [
      {
        "q": "Lean 4란 무엇인가요?",
        "a": "Lean 4(lean-lang.org)는 네이티브 코드로 컴파일되는 실용적인 함수형 프로그래밍 언어이자, 최소 신뢰 커널로 수학 정리와 소프트웨어 정확성을 검증하는 정리 증명기입니다."
      },
      {
        "q": "어떤 Lean 4 택틱을 배울 수 있나요?",
        "a": "6개 월드 24개 스테이지를 통해 rfl, exact, decide, intro, apply, constructor, cases, left/right, rw, induction, exists, simp, omega 및 최신 grind와 bv_decide까지 익힐 수 있습니다."
      },
      {
        "q": "오프라인 및 전체 화면 PWA를 지원하나요?",
        "a": "네. 전체 화면 매니페스트와 Service Worker 오프라인 캐시를 탑재해 기기에 설치하면 인터넷 없이도 쾌적하게 플레이할 수 있습니다."
      },
      {
        "q": "게임에서 완성한 코드를 실제 Lean 4에서 실행할 수 있나요?",
        "a": "대부분 그대로 동작하지만 보장되지는 않습니다. 게임 속 증명 엔진은 실제 Lean이 아니라 Lean 4 전술의 일부를 JavaScript로 다시 구현한 것이라 동작이 다를 수 있습니다. 증명을 마친 뒤 \".lean 복사\"로 내보낸 코드를 Lean 4 Web(live.lean-lang.org)에 붙여넣어 실제 Lean으로 확인하세요."
      }
    ],
    "footerNote": "Lean 4 인터랙티브 정리 증명 게임 · 오픈 교육 프로젝트",
    "llmsLink": "AI / LLM 문서 인덱스 (llms.txt)",
    "sectionAria": "Lean 4 및 FAQ 안내"
  }
};
