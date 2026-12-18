#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
