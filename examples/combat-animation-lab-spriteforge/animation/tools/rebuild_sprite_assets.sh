#!/bin/sh
# Rebuild from the delivered five authentic source drawings; no generation charges.
# Set FORGE_SPRITE_SCRIPTS to exactly upstream v1.2.1's generate2dsprite/scripts.
set -eu
: "${FORGE_SPRITE_SCRIPTS:?Set path to pinned Agent Sprite Forge generate2dsprite/scripts}"
case "$FORGE_SPRITE_SCRIPTS" in /*) ;; *) echo "Use absolute FORGE_SPRITE_SCRIPTS" >&2; exit 2;; esac
cd "$(dirname "$0")/.."
[ ! -e work ] && [ ! -e out ] || { echo "Run in a clean copy containing raw/, tools/, choreography.json and prompts.json only." >&2; exit 2; }
mkdir work
for k in A B C D E; do
  python3 "$FORGE_SPRITE_SCRIPTS/assemble_frames.py" --sheet "raw/sheet-$k.png" --rows 3 --cols 3 --slice ownership --output-dir "work/sliced-$k"
done
python3 tools/register_frames.py
python3 "$FORGE_SPRITE_SCRIPTS/build_animation_clips.py" --manifest out/forge-input.json --output-dir out/forge-clips --no-reviews
