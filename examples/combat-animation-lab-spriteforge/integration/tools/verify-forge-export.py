#!/usr/bin/env python3
"""Check the registered PNGs and Forge's Aseprite JSON/atlas without Forge code."""

from __future__ import annotations

import argparse
from fractions import Fraction
import hashlib
from itertools import accumulate
import json
from pathlib import Path

from PIL import Image


def read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def digest(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def check(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", required=True, type=Path)
    cli.add_argument("--pack", required=True, type=Path)
    args = cli.parse_args()
    source = read(args.manifest)
    built = read(args.pack / "clips/animation-clips.json")
    engine = read(args.pack / "aseprite/engine-export.json")
    check(source == read(args.pack / "clips/source-manifest.json"), "source manifest was changed")
    check(source["anchor_px"] == built["anchor_px"] == engine["anchor_px"], "anchor mismatch")
    check(engine["sampling"] == "linear" and engine["targets"] == ["aseprite-json"], "bad export target")
    inputs = [args.manifest.parent / item if isinstance(item, str) else
              args.manifest.parent / item["file"] for item in source["frames"]]
    check(len(inputs) == len(built["frames"]), "clip pack source count mismatch")
    original_hashes = [digest(path) for path in inputs]
    check(len(set(original_hashes)) == len(inputs), "duplicate source file bytes")
    for i, item in enumerate(built["frames"]):
        check(digest(args.pack / "clips" / item["file"]) == original_hashes[i],
              f"clip frame {i} differs from its source PNG")
    pixels = []
    for path in inputs:
        with Image.open(path) as frame:
            check(frame.mode == "RGBA" and list(frame.size) == built["frame_size"],
                  f"invalid RGBA canvas {path.name}")
            pixels.append(frame.tobytes())
    check(len(set(hashlib.sha256(p).hexdigest() for p in pixels)) == len(pixels),
          "duplicate decoded source RGBA")
    check(len(engine["files"]) == 2 * len(engine["atlas"]["pages"]), "atlas file count mismatch")
    for item in engine["files"]:
        check(digest(args.pack / "aseprite" / item["path"]) == item["sha256"], item["path"])
    counts = {"clips": 0, "timeline_frames": 0, "events": 0}
    files = sorted((args.pack / "aseprite/aseprite").glob("*.json"))
    check(len(files) == len(engine["atlas"]["pages"]), "atlas JSON page count mismatch")
    seen = set()
    for page_path in files:
        page = read(page_path)
        meta = page["meta"]
        with Image.open(page_path.parent / meta["image"]) as atlas:
            check(atlas.mode == "RGBA" and atlas.size == (meta["size"]["w"], meta["size"]["h"]),
                  "wrong atlas image or dimensions")
            check(meta["slices"][0]["keys"][0]["pivot"] ==
                  dict(zip(("x", "y"), source["anchor_px"])), "Aseprite pivot mismatch")
            for tag in meta["frameTags"]:
                name = tag["name"]
                check(name not in seen, f"duplicate clip {name}")
                seen.add(name)
                clip = source["clips"][name]
                duration_edges = [int(Fraction(n * 1000, 60) + Fraction(1, 2))
                                  for n in (0, *accumulate(clip["ticks"]))]
                durations = [b - a for a, b in zip(duration_edges, duration_edges[1:])]
                check(durations == built["clips"][name]["duration_ms"], f"{name} authored tick drift")
                check((tag.get("repeat") == "1") == (clip["loop_policy"] == "oneshot"),
                      f"{name} loop mismatch")
                positions = page["frames"][tag["from"]:tag["to"] + 1]
                check(len(positions) == len(clip["frames"]), f"{name} timeline length mismatch")
                events = json.loads(tag.get("data", "{}")).get("events", [])
                expected_events = [{"name": mark["name"], "frame": tag["from"] + mark["at"],
                                    "at_ms": duration_edges[mark["at"]]} for mark in clip["events"]]
                check(events == expected_events, f"{name} event mismatch")
                counts["events"] += len(events)
                counts["clips"] += 1
                for i, entry in enumerate(positions):
                    box = entry["frame"]
                    xyxy = (box["x"], box["y"], box["x"] + box["w"], box["y"] + box["h"])
                    check([box["w"], box["h"]] == built["frame_size"], f"{name} region size")
                    check(not entry["rotated"] and not entry["trimmed"], f"{name} export transform")
                    check(atlas.crop(xyxy).tobytes() == pixels[clip["frames"][i]], f"{name} RGBA mismatch")
                    check(entry["duration"] == durations[i], f"{name} Aseprite duration mismatch")
                    counts["timeline_frames"] += 1
    check(seen == set(source["clips"]), "missing or extra timeline")
    print(json.dumps({"status": "pass", **counts, "unique_decoded_source_frames": len(pixels),
                      "byte_identical_built_pngs": len(inputs), "anchor_px": source["anchor_px"],
                      "checked": ["decoded atlas RGBA including hidden RGB", "duration edges at 60 Hz",
                                  "loop flags", "event frames/times", "anchor", "file digests"],
                      "not_proven": ["animation quality", "actual editor import", "render FPS"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
