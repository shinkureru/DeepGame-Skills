#!/usr/bin/env python3
"""Offline toy estimate for independent drops. Never uses project/real player data."""

import argparse
import json
import math
import platform
import random

MAX_TRIALS = 50_000
MAX_DRAWS = 128
MAX_SEED = 2**32 - 1
Z_95 = 1.959963984540054


def wilson95(successes: int, trials: int) -> tuple[float, float]:
    if (type(trials) is not int or type(successes) is not int
            or not 0 <= successes <= trials or trials == 0):
        raise ValueError("interval requires 0 <= successes <= trials and trials > 0")
    p = successes / trials
    denom = 1 + Z_95**2 / trials
    center = (p + Z_95**2 / (2 * trials)) / denom
    margin = Z_95 * math.sqrt(p * (1 - p) / trials + Z_95**2 / (4 * trials**2)) / denom
    # Exact endpoints when observed proportion is zero or one.
    lo = 0.0 if successes == 0 else max(0.0, center - margin)
    hi = 1.0 if successes == trials else min(1.0, center + margin)
    return lo, hi


def estimate(seed: int, trials: int, chance: float, draws: int) -> dict:
    if type(seed) is not int or not 0 <= seed <= MAX_SEED:
        raise ValueError("seed must be a uint32")
    if type(trials) is not int or not 1 <= trials <= MAX_TRIALS:
        raise ValueError(f"trials must be 1..{MAX_TRIALS}")
    if type(draws) is not int or not 1 <= draws <= MAX_DRAWS:
        raise ValueError(f"draws must be 1..{MAX_DRAWS}")
    if type(chance) not in (int, float) or not 0 <= chance <= 1:
        raise ValueError("chance must be a finite number between 0 and 1")

    rng = random.Random(seed)
    successes = 0
    for _ in range(trials):
        seen = False
        for _ in range(draws):
            seen = (rng.random() < chance) or seen
        successes += int(seen)

    exact = 1.0 if chance == 1 else -math.expm1(draws * math.log1p(-chance))
    return {
        "model": "toy-independent-drops-v1",
        "python": platform.python_version(),
        "rng": "Python stdlib Random for synthetic, non-security simulation",
        "seed": seed,
        "trials": trials,
        "draws_per_trial": draws,
        "per_draw_chance": chance,
        "at_least_one_count": successes,
        "observed_rate": successes / trials,
        "wilson95": wilson95(successes, trials),
        "analytic_rate": exact,
    }


def self_test() -> dict:
    def check(condition: bool, label: str) -> None:
        if not condition:
            raise AssertionError(label)

    a = estimate(73, 1000, 0.12, 7)
    check(a == estimate(73, 1000, 0.12, 7), "same runtime and seed reproduce report")
    check(0 < a["at_least_one_count"] < a["trials"], "interior synthetic outcome")
    check(math.isclose(a["analytic_rate"], 1 - 0.88**7, abs_tol=1e-12), "at-least-one analytic")
    zero = estimate(0, 20, 0, 2)
    full = estimate(0, 20, 1, 2)
    check(zero["at_least_one_count"] == 0 and zero["wilson95"][0] == 0, "zero endpoint")
    check(full["at_least_one_count"] == 20 and full["wilson95"][1] == 1, "one endpoint")
    lo, hi = wilson95(50, 100)
    check(0.40 < lo < 0.41 and 0.59 < hi < 0.60, "Wilson central interval")
    try:
        wilson95(0, 0)
    except ValueError:
        pass
    else:
        raise AssertionError("no samples must be rejected")
    try:
        estimate(0, MAX_TRIALS + 1, 0.2, 1)
    except ValueError:
        pass
    else:
        raise AssertionError("out-of-range work must be rejected")
    return {"status": "PASS", "checks": 8, "python": platform.python_version(), "scope": "synthetic, offline only"}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--seed", type=int, default=73)
    parser.add_argument("--trials", type=int, default=1000)
    parser.add_argument("--chance", type=float, default=0.12)
    parser.add_argument("--draws", type=int, default=7)
    args = parser.parse_args()
    try:
        value = self_test() if args.self_test else estimate(args.seed, args.trials, args.chance, args.draws)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(value, allow_nan=False, sort_keys=True))


if __name__ == "__main__":
    main()
