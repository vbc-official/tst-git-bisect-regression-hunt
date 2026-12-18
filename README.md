# Pinpointing Exact Regression Commits Using Automated Git Bisect (Truy vết commit gây lỗi hồi quy bằng Git Bisect tự động)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-git-bisect-regression-hunt` | **License:** MIT

- **EN:** Finds the exact commit that introduced a bug, test failure, or performance regression in O(log N) steps using `git bisect` and an automated, deterministic check script.
- **VI:** **Truy vết commit gây lỗi hồi quy bằng Git Bisect tự động** - Tìm chính xác commit gây ra lỗi, fail test hoặc tụt hiệu năng trong O(log N) bước bằng git bisect kết hợp script kiểm tra tự động và ổn định.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Pinpointing Exact Regression Commits Using Automated Git Bisect** (**Truy vết commit gây lỗi hồi quy bằng Git Bisect tự động**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- A feature or test worked in an earlier release/commit and is broken now, with dozens or hundreds of commits in between.
- Manual inspection of recent commits has not revealed which change caused the regression.
- Tracking down subtle build, dependency, or performance regressions across commit history.

**Sample Prompts (EN / VI):**
- *"Use `tst-git-bisect-regression-hunt` to execute Pinpointing Exact Regression Commits Using Automated Git Bisect for my current project."*
- *"Áp dụng skill `tst-git-bisect-regression-hunt` (Truy vết commit gây lỗi hồi quy bằng Git Bisect tự động) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Pinpointing Exact Regression Commits Using Automated Git Bisect."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Automate the bisect check with a standalone script (`git bisect run`) whenever possible to avoid human fatigue and mistakes.
- Always verify the `good` commit actually passes and the `bad` commit actually fails before starting.
- Keep the bisect check script outside tracked files (e.g., `/tmp/bisect-check.sh`) so `git checkout` during bisect never overwrites it.
- Handle build-broken intermediate commits cleanly with `exit 125` (`git bisect skip`) rather than marking them bad.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Known Bad Ref** | Commit SHA, branch, or tag where the bug is confirmed present (usually `HEAD`). |
| **Known Good Ref** | Earlier commit SHA or release tag where the behavior is confirmed working. |
| **Reproduction Check** | Deterministic command or test that exits 0 on pass and non-zero on fail. |
| **Build/Setup Command** | Any compile, install, or migration step needed per checked-out commit. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Known Bad Ref": "<Commit SHA, branch, or tag where the bug is conf>",
  "Known Good Ref": "<Earlier commit SHA or release tag where the beha>",
  "Reproduction Check": "<Deterministic command or test that exits 0 on pa>",
  "Build/Setup Command": "<Any compile, install, or migration step needed p>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Verify Good and Bad Boundaries
  - Ensure working tree is clean (`git status`) and stash or commit any local work.
  - Write the check script in a temporary untracked path and verify it exits non-zero on the bad commit and 0 on the good commit.

### Step 2: Handle Untestable Commits with Exit 125
  - In the check script, run the build/compile step first; if compilation fails unrelated to the bug, `exit 125` so git skips that commit.
  - Use `exit 0` only when the target behavior succeeds and `exit 1` when the regression reproduces.

### Step 3: Execute Automated Bisect
  - Run `git bisect start <bad> <good>` followed by `git bisect run <path-to-check-script>`.
  - Let git binary-search the history until it prints `<sha> is the first bad commit`.

### Step 4: Inspect the Culprit Commit
  - Run `git show <culprit-sha>` to inspect the exact diff and commit message.
  - Verify mentally and experimentally why that change caused the regression.

### Step 5: Reset Bisect State Cleanly
  - Run `git bisect reset` to return to the original branch/HEAD.
  - Remove temporary bisect scripts and proceed to fix + regression test.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Exit Code Contract: `0` = good, `1..124` or `126..127` = bad, `125` = skip/unbuildable.
- Binary Search Efficiency: 1,000 commits require at most ~10 bisect steps (`ceil(log2(N))`).
- Clean Reset Rule: Always finish with `git bisect reset` so the repo is not left in detached HEAD.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Putting the bisect test script inside the git repo so checking out an older commit deletes the script.
- [!] Forgetting to rebuild or reinstall dependencies between commits, testing stale build artifacts instead of the checked-out commit.
- [!] Treating a flaky test as deterministic during bisect, causing git to blame an innocent commit.

### Verification Checklist
- [ ] Verified good and bad boundary commits.
- [ ] Automated bisect check script handling unbuildable commits with exit 125.
- [ ] Exact culprit commit SHA and `git show` root-cause explanation.
- [ ] `git bisect reset` executed and working tree restored.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-git-bisect-regression-hunt.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-git-bisect-regression-hunt` (Windows) or `~/.gemini/config/plugins/tst-git-bisect-regression-hunt` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-git-bisect-regression-hunt/` into `.agents/skills/tst-git-bisect-regression-hunt` or `.claude/skills/tst-git-bisect-regression-hunt`.

### Repository Layout / Cấu trúc tệp
```text
tst-git-bisect-regression-hunt/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-git-bisect-regression-hunt/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
