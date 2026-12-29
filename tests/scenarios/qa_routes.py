#!/usr/bin/env python3
"""Replay QA routing fixtures through the actual CLI. No skills execute."""
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CASES = json.loads((HERE / "qa-route-fixtures.json").read_text(encoding="utf-8"))["cases"]

def main():
    failures = []
    for case in CASES:
        # Nonexistent descendant: no extra filesystem write or user setting read.
        missing = HERE / "qa-test-fixture-no-install-here"
        if missing.exists() or missing.is_symlink():
            raise SystemExit("QA fixture expected a nonexistent local destination")
        args = [str(missing) if x == "{missing_installs}" else x for x in case["args"]]
        command = [sys.executable, "-B", str(ROOT / "scripts" / "deepgame.py"),
                   "route", "--request", case["request"], *args]
        out = subprocess.run(command, cwd=ROOT, capture_output=True, text=True,
                             encoding="utf-8", timeout=10, check=False)
        errs = []
        try:
            actual = json.loads(out.stdout)
            skills = actual.get("skills", [])
            missing_ids = actual.get("missing", [])
            if "error" in actual or actual.get("status") != case["status"]:
                errs.append(f"status: expected {case['status']}, actual {actual}")
            if case["status"] == "ok" and out.returncode != 0:
                errs.append(f"expected exit 0, got {out.returncode}")
            if case["status"] in {"blocked", "clarify"} and out.returncode != 2:
                errs.append(f"expected exit 2, got {out.returncode}")
            absent = set(case["must"]) - set(skills)
            extra = set(case["mustNot"]) & set(skills)
            absent_missing = set(case.get("missing", [])) - set(missing_ids)
            if absent or extra or absent_missing:
                errs.append(f"absent={sorted(absent)} forbidden={sorted(extra)} notReportedMissing={sorted(absent_missing)}")
            if len(skills) != len(set(skills)):
                errs.append("duplicate skill")
        except (ValueError, TypeError) as exc:
            errs.append(f"non-JSON/invalid result: {exc}; {out.stderr[:300]}")
        result = "FAIL" if errs else "PASS"
        print(f"{result} {case['id']}" + (": " + "; ".join(errs) if errs else ""))
        failures.extend(errs)
    print(f"{len(CASES)} routing cases; {'FAIL' if failures else 'PASS'}; no gameplay or host execution")
    return bool(failures)

if __name__ == "__main__":
    sys.exit(main())
