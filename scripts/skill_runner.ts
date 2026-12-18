import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
