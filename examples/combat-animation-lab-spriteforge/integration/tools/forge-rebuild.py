#!/usr/bin/env python3
"""Run the pinned upstream clip builder / Aseprite exporter on registered local art."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys


PINNED_TOOLS = {
    "build_animation_clips.py": "5655629f9c42ff8b1ed3be54fceae638a9e5ee3f8c7e04e92b19043284d62c66",
    "export_engine.py": "a62530f3f538f2c45721ea501f36ca7ce55afee263b67b8b715d01747392e436",
}


def read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def checksum(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--manifest", required=True, type=Path,
                   help="Forge v2 clip input produced by the registration script")
    p.add_argument("--forge", required=True, type=Path,
                   help="Isolated, trusted upstream checkout or installed skills root")
    p.add_argument("--out", required=True, type=Path, help="New output directory")
    p.add_argument("--no-reviews", action="store_true", help="Skip optional graphic reviews")
    a = p.parse_args()
    manifest = a.manifest.resolve(strict=True)
    out = a.out.absolute()
    if out.exists() or out.is_symlink():
        p.error("--out already exists; choose a new path")
    skills = a.forge.resolve(strict=True)
    if (skills / "skills").is_dir():
        skills /= "skills"
    scripts = skills / "generate2dsprite/scripts"
    programs = [scripts / name for name in PINNED_TOOLS]
    if not all(path.is_file() for path in programs):
        p.error("--forge is not a Forge checkout/skills directory")
    tool_hashes = {path.name: checksum(path) for path in programs}
    if tool_hashes != PINNED_TOOLS:
        p.error("Upstream scripts do not match the pinned Forge revision")
    input_ = read(manifest)
    expected = dict(schema="generate2dsprite.animation_clips.v2",
                    art_source="host_image", placeholder=False, pixel_art=False, sampling="linear")
    if any(input_.get(key) != val for key, val in expected.items()):
        p.error("Input must be the non-pixel, host-generated v2 clip contract")
    if not isinstance(input_.get("frames"), list) or not input_["frames"]:
        p.error("Missing registered frame list")
    # Limit source manifest paths to its own local artwork directory.
    for value in input_["frames"]:
        file = value if isinstance(value, str) else value["file"]
        path = (manifest.parent / file).resolve(strict=True)
        if not path.is_relative_to(manifest.parent) or path.suffix.lower() != ".png":
            p.error("Frames must be PNG files under the manifest directory")
    out.mkdir(parents=True)
    clip_cmd = [sys.executable, str(programs[0]), "--manifest", str(manifest),
                "--output-dir", str(out / "clips"), "--tick-hz", "60"]
    if a.no_reviews:
        clip_cmd.append("--no-reviews")
    subprocess.run(clip_cmd, check=True)
    metadata = out / "clips/animation-clips.json"
    subprocess.run([sys.executable, str(programs[1]), "--clips", str(metadata),
                    "--output-dir", str(out / "aseprite"), "--target", "aseprite-json",
                    "--sampling", "linear", "--name", "silver-tempest"], check=True)
    clips = read(metadata)
    files = sorted(path for path in (out / "aseprite").rglob("*") if path.is_file())
    report = {
        "upstream_commit": "b04eff2879d7197150dc0cc62ced638d3f0ddeb8",
        "upstream": "Agent Sprite Forge v1.2.1; trusted checkout pin is verified separately",
        "input_contract_sha256": checksum(manifest),
        "builder_tools_sha256": tool_hashes,
        "frame_size": clips["frame_size"], "anchor_px": clips["anchor_px"],
        "source_frames": len(clips["frames"]), "clips": list(clips["clips"]),
        "clip_qa": clips["qa"]["status"], "clip_qa_not_proven": clips["qa"].get("notProven", []),
        "lint": clips["diagnostics"]["lint"],
        "clip_metadata_sha256": checksum(metadata),
        "aseprite_files": {path.relative_to(out).as_posix(): checksum(path) for path in files},
        "scope": "Numeric/export validation, not host-engine import or human visual approval."
    }
    (out / "pack-evidence.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n",
                                           encoding="utf-8")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except subprocess.CalledProcessError as exc:
        print(f"Forge stopped with code {exc.returncode}; nothing is ready for delivery.", file=sys.stderr)
        raise SystemExit(exc.returncode) from None
