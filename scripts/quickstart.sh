#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="113"
SKILL_SLUG="tst-git-bisect-regression-hunt"
REPO_URL="https://github.com/vbc-official/tst-git-bisect-regression-hunt.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Known Bad Ref" "Commit SHA, branch, or tag where the bug is confirmed present (usually `HEAD`)."
  printf '  - %s: %s\n' "Known Good Ref" "Earlier commit SHA or release tag where the behavior is confirmed working."
  printf '  - %s: %s\n' "Reproduction Check" "Deterministic command or test that exits 0 on pass and non-zero on fail."
  printf '  - %s: %s\n' "Build/Setup Command" "Any compile, install, or migration step needed per checked-out commit."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Verified good and bad boundary commits."
  printf '%s\n' "2. [ ] Automated bisect check script handling unbuildable commits with exit 125."
  printf '%s\n' "3. [ ] Exact culprit commit SHA and `git show` root-cause explanation."
  printf '%s\n' "4. [ ] `git bisect reset` executed and working tree restored."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
