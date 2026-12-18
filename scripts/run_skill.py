#!/usr/bin/env python3
"""Python runner and input validator for tst-git-bisect-regression-hunt."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "113",
  "slug": "tst-git-bisect-regression-hunt",
  "title": "Pinpointing Exact Regression Commits Using Automated Git Bisect",
  "description": "Finds the exact commit that introduced a bug, test failure, or performance regression in O(log N) steps using `git bisect` and an automated, deterministic check script.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Known Bad Ref",
      "detail": "Commit SHA, branch, or tag where the bug is confirmed present (usually `HEAD`)."
    },
    {
      "field": "Known Good Ref",
      "detail": "Earlier commit SHA or release tag where the behavior is confirmed working."
    },
    {
      "field": "Reproduction Check",
      "detail": "Deterministic command or test that exits 0 on pass and non-zero on fail."
    },
    {
      "field": "Build/Setup Command",
      "detail": "Any compile, install, or migration step needed per checked-out commit."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Verify Good and Bad Boundaries",
      "actions": [
        "Ensure working tree is clean (`git status`) and stash or commit any local work.",
        "Write the check script in a temporary untracked path and verify it exits non-zero on the bad commit and 0 on the good commit."
      ]
    },
    {
      "stepTitle": "Handle Untestable Commits with Exit 125",
      "actions": [
        "In the check script, run the build/compile step first; if compilation fails unrelated to the bug, `exit 125` so git skips that commit.",
        "Use `exit 0` only when the target behavior succeeds and `exit 1` when the regression reproduces."
      ]
    },
    {
      "stepTitle": "Execute Automated Bisect",
      "actions": [
        "Run `git bisect start <bad> <good>` followed by `git bisect run <path-to-check-script>`.",
        "Let git binary-search the history until it prints `<sha> is the first bad commit`."
      ]
    },
    {
      "stepTitle": "Inspect the Culprit Commit",
      "actions": [
        "Run `git show <culprit-sha>` to inspect the exact diff and commit message.",
        "Verify mentally and experimentally why that change caused the regression."
      ]
    },
    {
      "stepTitle": "Reset Bisect State Cleanly",
      "actions": [
        "Run `git bisect reset` to return to the original branch/HEAD.",
        "Remove temporary bisect scripts and proceed to fix + regression test."
      ]
    }
  ],
  "rules": [
    "Exit Code Contract: `0` = good, `1..124` or `126..127` = bad, `125` = skip/unbuildable.",
    "Binary Search Efficiency: 1,000 commits require at most ~10 bisect steps (`ceil(log2(N))`).",
    "Clean Reset Rule: Always finish with `git bisect reset` so the repo is not left in detached HEAD."
  ],
  "pitfalls": [
    "Putting the bisect test script inside the git repo so checking out an older commit deletes the script.",
    "Forgetting to rebuild or reinstall dependencies between commits, testing stale build artifacts instead of the checked-out commit.",
    "Treating a flaky test as deterministic during bisect, causing git to blame an innocent commit."
  ],
  "checklist": [
    "Verified good and bad boundary commits.",
    "Automated bisect check script handling unbuildable commits with exit 125.",
    "Exact culprit commit SHA and `git show` root-cause explanation.",
    "`git bisect reset` executed and working tree restored."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
