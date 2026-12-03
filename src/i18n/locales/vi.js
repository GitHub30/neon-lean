export default {
  "meta": {
    "title": "NEON LEAN — Trò chơi Chứng minh Định lý Lean 4 & Học Tactic",
    "description": "Học ngôn ngữ lập trình và trợ lý chứng minh Lean 4 qua InfoView tương tác, 24 màn chơi và chế độ Tốc độ. PWA toàn màn hình ngoại tuyến hỗ trợ 5 ngôn ngữ."
  },
  "nav": {
    "campaign": "Chiến dịch",
    "arcade": "Chứng minh nhanh",
    "codex": "Từ điển Tactic",
    "language": "Chọn ngôn ngữ",
    "themeLight": "Chuyển sang chế độ sáng",
    "themeDark": "Chuyển sang chế độ tối",
    "fullscreenEnter": "Toàn màn hình",
    "fullscreenExit": "Thoát toàn màn hình",
    "installPwa": "Cài đặt ứng dụng",
    "levelsDrawer": "Bản đồ màn chơi",
    "skipToMain": "Chuyển đến nội dung chính",
    "modesLabel": "Chế độ chơi",
    "soundLabel": "Hiệu ứng âm thanh"
  },
  "hero": {
    "appTitle": "NEON LEAN",
    "subtitle": "Trò chơi Chứng minh Lean 4",
    "progress": "Đã chứng minh {done} / {total}",
    "starsLabel": "Số sao đạt được"
  },
  "workbench": {
    "worldBadge": "Thế giới {w} · Màn {l}",
    "parSteps": "Chuẩn {par} bước",
    "stepsUsed": "{n} bước",
    "theoremLabel": "Định lý Lean 4",
    "infoviewTitle": "Lean InfoView — Trạng thái Tactic",
    "goalsCount": "{n} mục tiêu",
    "oneGoal": "1 mục tiêu",
    "allGoalsDone": "All goals completed! 🐙",
    "contextLabel": "Giả thiết (Ngữ cảnh)",
    "noContext": "Không có giả thiết — chứng minh trực tiếp mục tiêu",
    "targetLabel": "Mục tiêu cần chứng minh",
    "caseLabel": "nhánh",
    "deckTitle": "Bộ thẻ Tactic (Nhấn chuột hoặc phím số 1–9)",
    "terminalPlaceholder": "Nhập tactic Lean 4 (vd: intro hp, rw [h1], omega)...",
    "runTactic": "Chạy",
    "scriptTitle": "Mã chứng minh Lean 4",
    "undo": "Hoàn tác",
    "reset": "Đặt lại",
    "hint": "Gợi ý",
    "copyLean": "Sao chép .lean",
    "copied": "Đã sao chép!",
    "nextLevel": "Màn tiếp theo →",
    "replayLevel": "Chơi lại",
    "campaignClearTitle": "Hoàn thành cả 24 định lý!",
    "campaignClearBody": "Bạn đã làm chủ Lean 4 từ tính phản xạ đến tự động hóa hiện đại (grind & bv_decide). Thử ngay chế độ Chứng minh nhanh!",
    "tryArcade": "Chơi Chứng minh nhanh",
    "hintPrefix": "Gợi ý:",
    "exactHintPrefix": "Bước tiếp theo:",
    "stepSingular": "{n} bước",
    "divergedHint": "Bạn đang đi theo nhánh chứng minh khác. Hãy chọn tactic khớp mục tiêu hiện tại hoặc nhấn Hoàn tác / Đặt lại."
  },
  "arcade": {
    "title": "Đấu trường Chứng minh Nhanh",
    "subtitle": "Chứng minh liên tiếp các mục tiêu Lean 4 trong 60 giây! Giữ chuỗi combo để đạt hạng S.",
    "startBtn": "Bắt đầu 60 giây",
    "zenBtn": "Luyện tập vô hạn",
    "stopBtn": "Dừng",
    "timeLeft": "Thời gian",
    "score": "Điểm",
    "combo": "Combo",
    "solved": "Đã giải",
    "bestScore": "Điểm cao nhất",
    "tierLabel": "Cấp {t}",
    "runOverTitle": "Hết giờ!",
    "rankLabel": "Hạng",
    "playAgain": "Chơi lại",
    "infinite": "∞",
    "secUnit": "{n}s"
  },
  "codex": {
    "title": "Từ điển Tactic Lean 4",
    "subtitle": "Tài liệu tra cứu 15 tactic Lean 4 cốt lõi trong NEON LEAN.",
    "searchPlaceholder": "Tìm tactic (vd: rw, omega, grind)...",
    "worldTag": "Thế giới {w}",
    "officialLink": "Trang chủ Lean (lean-lang.org)",
    "playgroundLink": "Thử trên Lean 4 Playground"
  },
  "worlds": {
    "w1": {
      "title": "Phản xạ & Nền tảng",
      "desc": "Chứng minh những định lý đầu tiên với rfl, exact và decide"
    },
    "w2": {
      "title": "Đường ống Kéo theo",
      "desc": "Tương ứng Curry-Howard: chứng minh chính là hàm"
    },
    "w3": {
      "title": "Cổng Logic (∧, ∨, ¬)",
      "desc": "Xây dựng và phân tách mệnh đề hội, tuyển và phủ định"
    },
    "w4": {
      "title": "Lò rèn Viết lại (rw)",
      "desc": "Biến đổi đẳng thức bằng giả thiết và bổ đề Nat"
    },
    "w5": {
      "title": "Quy nạp & Số tự nhiên",
      "desc": "Làm chủ induction, số học tuyến tính omega và exists"
    },
    "w6": {
      "title": "Xác minh Lean 4 Hiện đại",
      "desc": "Trải nghiệm grind, bv_decide và kiểm chứng chương trình"
    }
  },
  "levels": {
    "w1-1": {
      "title": "Phản xạ đầu tiên",
      "desc": "Đẳng thức có hai vế tính ra cùng giá trị được chứng minh ngay bằng `rfl`.",
      "hint": "2 + 2 và 4 bằng nhau theo định nghĩa — hãy chạy `rfl`."
    },
    "w1-2": {
      "title": "Chứng minh trực tiếp",
      "desc": "Ngữ cảnh đã có sẵn giả thiết `hp : P` khớp hoàn toàn với mục tiêu.",
      "hint": "Nộp trực tiếp giả thiết bằng `exact hp`."
    },
    "w1-3": {
      "title": "Kiểm tra cổng Boolean",
      "desc": "Biểu thức logic cụ thể có thể kiểm chứng tự động bằng `decide`.",
      "hint": "Chạy `decide` (hoặc `rfl`) để hoàn thành!"
    },
    "w1-4": {
      "title": "Xác minh 2^10",
      "desc": "Nhân Lean tự động rút gọn lũy thừa của các hằng số.",
      "hint": "Dùng `rfl` hoặc `decide` cho `2 ^ 10 = 1024`."
    },
    "w2-1": {
      "title": "Hàm đồng nhất",
      "desc": "Để chứng minh `P → P`, trước hết hãy đưa `P` vào giả thiết.",
      "hint": "Chạy `intro hp` rồi dùng `exact hp`."
    },
    "w2-2": {
      "title": "Hàm hằng K",
      "desc": "Có thể đưa nhiều tiền đề cùng lúc bằng `intro hp hq`.",
      "hint": "Chạy `intro hp hq`, sau đó chọn `exact hp`."
    },
    "w2-3": {
      "title": "Quy tắc tách (Modus Ponens)",
      "desc": "Áp dụng ngược hàm `f : P → Q` lên mục tiêu `Q` bằng `apply f`.",
      "hint": "Chạy `apply f` để đổi mục tiêu thành `P`, rồi `exact hp`."
    },
    "w2-4": {
      "title": "Hợp thành hàm",
      "desc": "Nối `f : P → Q` và `g : Q → R` để xây dựng đường dẫn từ `P` tới `R`.",
      "hint": "`intro f g hp` → `apply g` → `apply f` → `exact hp`."
    },
    "w3-1": {
      "title": "Tạo phép Hội (∧)",
      "desc": "Dùng `constructor` để tách `P ∧ Q` thành hai mục tiêu con.",
      "hint": "Chạy `constructor`, sau đó lần lượt `exact hp` và `exact hq`."
    },
    "w3-2": {
      "title": "Giao hoán phép Hội",
      "desc": "Dùng `cases h` để tách `h : P ∧ Q` thành `h_1 : P` và `h_2 : Q`.",
      "hint": "`cases h` → `constructor` → `exact h_2` → `exact h_1`."
    },
    "w3-3": {
      "title": "Giao hoán phép Tuyển",
      "desc": "Chia trường hợp trên `h : P ∨ Q` bằng `cases h`, rồi chọn `right`/`left`.",
      "hint": "`cases h`, nhánh 1 dùng `right`+`exact h`, nhánh 2 dùng `left`+`exact h`."
    },
    "w3-4": {
      "title": "Phủ định kép",
      "desc": "Trong Lean, `¬P` chính là `P → False`, nên `intro` sẽ mở nó ra!",
      "hint": "Chạy `intro hp hnp`, sau đó `apply hnp` và `exact hp`."
    },
    "w4-1": {
      "title": "Tính bắc cầu bằng rw",
      "desc": "`rw [h1]` thay thế `a` bằng `b` trong mục tiêu theo `h1 : a = b`.",
      "hint": "Chạy `rw [h1]` để đổi mục tiêu thành `b = c`, rồi `exact h2`."
    },
    "w4-2": {
      "title": "Viết lại ngược (←)",
      "desc": "`rw [← h]` áp dụng `h : a = b` theo chiều ngược lại (`b → a`).",
      "hint": "Chỉ cần `rw [← h]` là mục tiêu thành `a = a` và tự động xong!"
    },
    "w4-3": {
      "title": "Khử cộng số 0",
      "desc": "Dùng bổ đề chuẩn `Nat.add_zero` để rút gọn `a + 0`.",
      "hint": "Chạy `rw [Nat.add_zero]` rồi `exact h`."
    },
    "w4-4": {
      "title": "Giao hoán phép cộng",
      "desc": "Đổi `a + b` thành `b + a` bằng `Nat.add_comm` để khớp với `h`.",
      "hint": "Chạy `rw [Nat.add_comm]` rồi đóng bằng `exact h`."
    },
    "w5-1": {
      "title": "Quy nạp Peano: 0 + n = n",
      "desc": "Trong Lean, `0 + n = n` không thể dùng `rfl` ngay! Hãy dùng `induction n`.",
      "hint": "`induction n` → bước cơ sở `rfl` → bước quy nạp `rw [Nat.add_succ]`, `rw [ih]`."
    },
    "w5-2": {
      "title": "Bộ giải tuyến tính omega",
      "desc": "Tactic `omega` tự động chứng minh bất đẳng thức tuyến tính trên `Nat`/`Int`.",
      "hint": "Chạy `omega` để chứng minh ngay `n < n + 1`."
    },
    "w5-3": {
      "title": "Chuỗi cận tuyến tính",
      "desc": "Kết hợp giả thiết `a ≤ b` và `b < 10` tự động bằng `omega`.",
      "hint": "Chạy `omega` để suy ra `a < 10`."
    },
    "w5-4": {
      "title": "Nhân chứng tồn tại (exists)",
      "desc": "Để chứng minh `∃ m : Nat, n < m`, hãy cung cấp giá trị cụ thể bằng `exists`.",
      "hint": "Chạy `exists n + 1`, rồi hoàn tất `n < n + 1` với `omega`."
    },
    "w6-1": {
      "title": "Tự động hóa đại số grind",
      "desc": "Tactic `grind` hiện đại của Lean 4 giải đồng nhất thức đa thức trong một bước.",
      "hint": "Chạy `grind` để xác minh khai triển bình phương tổng!"
    },
    "w6-2": {
      "title": "Xác minh BitVector: bv_decide",
      "desc": "Kiểm chứng chặt chẽ đẳng thức `BitVec 64` bằng bộ giải SAT `bv_decide`.",
      "hint": "Chạy `bv_decide` để chứng minh `x ^^^ x = 0` với mọi vector 64-bit."
    },
    "w6-3": {
      "title": "An toàn biên Tìm kiếm nhị phân",
      "desc": "Lấy cảm hứng từ lean-lang.org: chứng minh `lo + (hi - lo) / 2 < hi` ngay khi biên dịch!",
      "hint": "Chạy `omega` (hoặc `grind`) để đảm bảo không lỗi off-by-one."
    },
    "w6-4": {
      "title": "Xác minh định tuyến HTTP",
      "desc": "Từ ví dụ `Service.lean` trên lean-lang.org: chứng minh chỉ các route hợp lệ mới truy cập được.",
      "hint": "Dùng `grind` trong 1 bước hoặc chứng minh thủ công với `cases h`!"
    }
  },
  "codexItems": {
    "rfl": "Chứng minh `a = b` nhờ tương đương định nghĩa (phản xạ), kể cả phép tính cụ thể và `n + 0 = n`.",
    "exact": "Đóng mục tiêu bằng giả thiết hoặc biểu thức có kiểu khớp hoàn toàn.",
    "decide": "Tự động quyết định mệnh đề đóng khả quyết (logic boolean, so sánh số cụ thể).",
    "intro": "Chuyển tiền đề của `P → Q`, `¬P`, hoặc `∀ x, ...` vào danh sách giả thiết.",
    "apply": "Áp dụng ngược phép kéo theo `f : P → Q` lên mục tiêu `Q` để đưa về `P`.",
    "constructor": "Tách mục tiêu `P ∧ Q` hoặc `↔` thành mục tiêu con, hoặc đóng `True`.",
    "cases": "Phân rã `P ∧ Q` thành hai giả thiết, hoặc chia `P ∨ Q` thành hai nhánh chứng minh.",
    "left_right": "Chọn vế trái (`P`) hoặc phải (`Q`) khi chứng minh mục tiêu tuyển `P ∨ Q`.",
    "rw": "Thay thế biểu thức con theo đẳng thức `h : a = b` (dùng `← h` để viết lại ngược).",
    "induction": "Quy nạp toán học trên `n : Nat`, tạo nhánh `zero` và `succ` (kèm giả thiết quy nạp `ih`).",
    "use": "Cung cấp giá trị nhân chứng cụ thể cho `∃ x, P x` bằng `exists` của Lean 4 chuẩn (hỗ trợ cả bí danh Mathlib `use`).",
    "simp": "Áp dụng lặp lại các bổ đề rút gọn có sẵn hoặc được liệt kê để đơn giản hóa mục tiêu.",
    "omega": "Thủ tục quyết định cho đẳng thức và bất đẳng thức tuyến tính trên `Nat` và `Int`.",
    "grind": "Tactic tự động hóa kiểu SMT hiện đại của Lean 4 kết hợp đại số đa thức và logic mệnh đề.",
    "bv_decide": "Tactic dùng bộ giải SAT để xác minh đẳng thức trên `BitVec`."
  },
  "errors": {
    "already_completed": "Tất cả mục tiêu đã được chứng minh!",
    "empty_tactic": "Hãy nhập một tactic để thực thi.",
    "unknown_tactic": "Tactic không xác định: \"{tactic}\"",
    "tactic_locked": "\"{tactic}\" chưa mở khóa ở màn này. Có thể dùng: {allowed}",
    "unexpected_args": "\"{tactic}\" không nhận tham số.",
    "rfl_failed": "`rfl` thất bại: hai vế của `{target}` không tương đương theo định nghĩa.",
    "assumption_failed": "`assumption` thất bại: không có giả thiết nào khớp `{target}`.",
    "missing_arg": "\"{tactic}\" cần một tham số.",
    "unknown_ident": "Không tìm thấy định danh \"{name}\" trong ngữ cảnh.",
    "exact_mismatch": "Lệch kiểu: `{term}` có kiểu `{actual}`, nhưng mục tiêu cần `{expected}`.",
    "invalid_ident": "Tên định danh không hợp lệ: \"{name}\"",
    "intro_failed": "`intro` thất bại: mục tiêu `{target}` không phải kéo theo (→), phủ định (¬) hay ∀.",
    "apply_failed": "`apply` thất bại: kết luận của `{name}` không khớp mục tiêu `{target}`.",
    "constructor_failed": "`constructor` thất bại: mục tiêu `{target}` không phải hội (∧) hay ↔.",
    "or_side_failed": "`{tactic}` thất bại: mục tiêu `{target}` không phải tuyển (∨).",
    "cases_failed": "`cases` thất bại: không thể phân tách `{name} : {type}`.",
    "contradiction_failed": "`contradiction` thất bại: không tìm thấy mâu thuẫn trong ngữ cảnh.",
    "rw_syntax": "Lỗi cú pháp `rw`: hãy dùng `rw [h1]` hoặc `rw [← h]`.",
    "rw_not_eq": "`{name}` không phải giả thiết đẳng thức.",
    "rw_no_match": "Quy tắc viết lại `{rule}` không khớp biểu thức con nào trong mục tiêu.",
    "induction_not_nat": "`{name}` không có kiểu `Nat`.",
    "use_failed": "`use` thất bại: mục tiêu `{target}` không phải mệnh đề tồn tại (∃).",
    "parse_error": "Không thể phân tích biểu thức: \"{expr}\"",
    "simp_syntax": "Lỗi cú pháp `simp`: dùng `simp` hoặc `simp [ih]`.",
    "simp_no_progress": "`simp` không thể rút gọn thêm mục tiêu.",
    "decide_failed": "`decide` thất bại: `{target}` không phải mệnh đề đóng khả quyết đúng.",
    "omega_failed": "`omega` thất bại: không thể chứng minh `{target}` bằng số học tuyến tính.",
    "grind_failed": "`grind` thất bại: không thể tự động chứng minh `{target}`.",
    "bv_decide_failed": "`bv_decide` thất bại: `{target}` không phải đồng nhất thức BitVec hợp lệ.",
    "induction_dependent": "Không thể áp dụng quy nạp trên `{name}` khi giả thiết `{hyp}` phụ thuộc vào nó.",
    "witness_type_mismatch": "Nhân chứng `{expr}` không khớp kiểu `{expected}`.",
    "ast_limit": "Biểu thức phình quá lớn khi viết lại và đã dừng an toàn.",
    "load_failed": "Không thể tải mô-đun. Vui lòng thử lại."
  },
  "about": {
    "heading": "Về Lean 4 & NEON LEAN (Hỏi đáp & Hướng dẫn)",
    "lead": "NEON LEAN là ứng dụng web tiến bộ (PWA) toàn màn hình miễn phí giúp bạn học chứng minh định lý Lean 4, đọc InfoView và rèn luyện tactic qua trò chơi tương tác.",
    "faqs": [
      {
        "q": "Lean 4 là gì?",
        "a": "Lean 4 (lean-lang.org) là ngôn ngữ lập trình hàm mã nguồn mở kiêm trợ lý chứng minh định lý với nhân kiểm chứng tối giản, được sử dụng trong Mathlib, AWS Cedar và nghiên cứu AI toán học."
      },
      {
        "q": "Tôi có thể học những tactic Lean 4 nào trong NEON LEAN?",
        "a": "Qua 6 thế giới và 24 màn chơi, bạn thực hành rfl, exact, decide, intro, apply, constructor, cases, left/right, rw, induction, exists, simp, omega cùng các tactic hiện đại grind và bv_decide."
      },
      {
        "q": "Ứng dụng có hoạt động ngoại tuyến và toàn màn hình không?",
        "a": "Có! NEON LEAN hỗ trợ đầy đủ PWA toàn màn hình và bộ nhớ đệm Service Worker để bạn cài đặt và chơi mượt mà ngay cả khi không có mạng."
      },
      {
        "q": "Mã chứng minh tạo ra có chạy được trên Lean 4 thật không?",
        "a": "Phần lớn là chạy được, nhưng không được đảm bảo. Bộ máy chứng minh trong game không phải Lean thật mà là bản viết lại bằng JavaScript của một phần các tactic Lean 4, nên hành vi có thể khác. Sau khi chứng minh xong, hãy nhấn \"Sao chép .lean\" và dán mã vào Lean 4 Web (live.lean-lang.org) để kiểm tra bằng Lean thật."
      }
    ],
    "footerNote": "Trò chơi Chứng minh Định lý Lean 4 · Dự án Giáo dục Mở",
    "llmsLink": "Tài liệu cho AI / LLM (llms.txt)",
    "sectionAria": "Về Lean 4 và Hỏi đáp"
  }
};
