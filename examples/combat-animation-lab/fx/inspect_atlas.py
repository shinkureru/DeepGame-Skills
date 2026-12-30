#!/usr/bin/env python3
"""Read already-exported Blender frames. This cannot declare artistic or gameplay quality."""
from __future__ import annotations
import argparse
import hashlib
import json
import math
import statistics
from pathlib import Path
from typing import Any
from PIL import Image, ImageChops, ImageDraw

ACTIONS = ("idle", "charge", "dash", "hit1", "hit2", "hit3", "recover", "backstep", "return")
HITS = {"hit1": 6, "hit2": 5, "hit3": 8}
THRESHOLD = 32


def point(value: Any) -> tuple[float, float] | None:
    if isinstance(value, dict):
        value = [value.get("x"), value.get("y")]
    if not isinstance(value, list) or len(value) != 2:
        return None
    if not all(isinstance(n, (float, int)) and not isinstance(n, bool) and math.isfinite(n) for n in value):
        return None
    return value[0], value[1]


def image_file(directory: Path, name: str) -> Path:
    result = (directory / name).resolve()
    if not result.is_relative_to(directory.resolve()):
        raise ValueError("atlas filename outside manifest directory")
    return result


def round2(n: float) -> float:
    return round(n, 2)


def delta(a: Image.Image, b: Image.Image) -> float:
    """Fraction of cell where >= 32 level alpha change; not perceived motion quality."""
    diff_h = ImageChops.difference(a.getchannel("A"), b.getchannel("A")).histogram()
    return sum(diff_h[32:]) / (a.width * a.height)


def inspect(path: Path) -> tuple[dict, list[Image.Image], list[dict]]:
    manifest = json.loads(path.read_text(encoding="utf8"))
    fps = manifest["fps"]
    fw, fh = manifest["frameWidth"], manifest["frameHeight"]
    cols, rows = manifest["columns"], manifest["rows"]
    values = (fw, fh, cols, rows)
    if not all(isinstance(n, int) and not isinstance(n, bool) and n > 0 for n in values):
        raise ValueError("frameWidth, frameHeight, columns, rows must be positive integers")
    name = manifest["atlas"]
    if not isinstance(name, str):
        raise ValueError("one atlas file expected; adapt to split sheets if used")
    atlas_path = image_file(path.parent, name)
    issues: list[str] = []
    clips = manifest["clips"]
    if not isinstance(clips, dict):
        raise ValueError("clips must map action IDs to start/count")
    if set(clips) != set(ACTIONS):
        issues.append("action set differs from expected nine clips")
    if fps != 24:
        issues.append(f"24 FPS sample expected, found {fps!r}")
    if int(fps) <= 0:
        raise ValueError("positive sample rate required")
    with Image.open(atlas_path) as source:
        size = source.size
        atlas = source.convert("RGBA")
    if size != (fw * cols, fh * rows):
        issues.append(f"sheet dimensions {size} do not match declared grid {(fw*cols, fh*rows)}")

    if manifest.get("hits") != HITS:
        issues.append(f"contact markers differ from agreed frame indices {HITS!r}")

    last = 0
    previous_frame = None
    all_images = []
    rows_out = []
    track = manifest.get("tracking")
    track_lengths_valid = isinstance(track, list)
    global_points_oob: list[dict] = []
    gt = point(manifest.get("ground"))

    for action in ACTIONS:
        if action not in clips:
            continue
        clip = clips[action]
        s, n = clip["start"], clip["count"]
        if not isinstance(s, int) or not isinstance(n, int) or s < 0 or n < 2 or s + n > cols * rows:
            issues.append(f"{action}: invalid cell range {s!r}+{n!r}")
            continue
        if s != last:
            issues.append(f"{action}: expected consecutive first cell {last}, found {s}")
        last = s + n
        frames: list[Image.Image] = []
        boxes: list[tuple[int, int, int, int] | None] = []
        frame_ids: list[str] = []
        alpha_ids: list[str] = []
        blank: list[int] = []
        clipped: list[int] = []
        footprints: list[dict] = []
        contact = HITS.get(action)
        if contact is not None and contact >= n:
            issues.append(f"{action}: declared contact does not fit clip")
        for local in range(n):
            ix = s + local
            cx, cy = (ix % cols) * fw, (ix // cols) * fh
            frame = atlas.crop((cx, cy, cx + fw, cy + fh))
            mask = frame.getchannel("A")
            bbox = mask.point(lambda level: 255 if level >= THRESHOLD else 0).getbbox()
            if bbox:
                l, t, r, b = bbox
                if l == 0 or t == 0 or r == fw or b == fh:
                    clipped.append(local)
            else:
                blank.append(local)
            frames.append(frame)
            alpha_ids.append(hashlib.sha256(mask.tobytes()).hexdigest())
            frame_ids.append(hashlib.sha256(frame.tobytes()).hexdigest())
            boxes.append(bbox)
            if track_lengths_valid and ix < len(track):
                item = track[ix]
                if not isinstance(item, dict):
                    global_points_oob.append({"frame": ix, "point": "record", "value": None})
                else:
                    clean = {}
                    for key in ["guard", "tip", "footR", "footL"]:
                        p = point(item.get(key))
                        if not p or not (0 <= p[0] < fw and 0 <= p[1] < fh):
                            global_points_oob.append({"frame": ix, "point": key, "value": p})
                        clean[key] = p
                    footprints.append(clean)

        alpha_deltas = [delta(a, b) for a, b in zip(frames, frames[1:])]
        # Keep duplicate samples visible; intentional exposure is a review question.
        dups = [i + 1 for i, (a, b) in enumerate(zip(frame_ids, frame_ids[1:])) if a == b]
        near_dup = [i + 1 for i, d in enumerate(alpha_deltas) if d < (1 / (fw * fh))]
        unique, unique_alpha = len(set(frame_ids)), len(set(alpha_ids))
        if blank:
            issues.append(f"{action}: blank frames {blank}")
        if clipped:
            issues.append(f"{action}: cropped opaque edge frames {clipped}")
        if unique <= 1 or unique_alpha <= 1:
            issues.append(f"{action}: static rendered pose or static silhouette")
        tips = [x["tip"] for x in footprints if x["tip"] is not None]
        if len(tips) != len(footprints):
            tips = []
        tip_steps = [round2(math.dist(a, b)) for a, b in zip(tips, tips[1:])]
        real_boxes = [box for box in boxes if box]
        margins = None if not real_boxes else [
            min(b[0] for b in real_boxes), min(b[1] for b in real_boxes),
            min(fw - b[2] for b in real_boxes), min(fh - b[3] for b in real_boxes)
        ]
        rows_out.append({
            "action": action, "start": s, "frames": n, "durationMs": round2(1000 * n / fps),
            "uniqueRgba": unique, "uniqueSilhouette": unique_alpha, "duplicateRgbaLocalFrames": dups,
            "unchangedEdgeLocalFrames": near_dup,
            "minimumEdgeMarginsLTRB": margins, "blankLocalFrames": blank, "croppedLocalFrames": clipped,
            "medianAdjacentAlphaChangePct": round2(statistics.median(alpha_deltas) * 100),
            "maxAdjacentAlphaChangePct": round2(max(alpha_deltas) * 100),
            "firstToLastAlphaChangePct": round2(delta(frames[0], frames[-1]) * 100),
            "boundaryFromPreviousAlphaChangePct": None if previous_frame is None else round2(delta(previous_frame, frames[0]) * 100),
            "contactLocalFrame": contact,
            "contactTimestampMs": None if contact is None else round2(1000 * contact / fps),
            "contactTrack": None if contact is None or len(footprints) <= contact else footprints[contact],
            "maxTipStepPx": max(tip_steps) if tip_steps else None,
            "nearContactTipStepPx": None if contact is None or not tip_steps else tip_steps[max(0, contact - 2):contact + 2],
        })
        previous_frame = frames[-1]
        all_images.extend(frames)
    if not track_lengths_valid or len(track) != last:
        issues.append(f"guard/tip/foot tracking missing or count ≠ {last}")
    if global_points_oob:
        # Ground-level toes or sword tip at extremes may legitimately leave the frame
        # only if the images do NOT clip. This is a check to investigate, not proof.
        issues.append(f"{len(global_points_oob)} projected landmarks outside frame or malformed")
    if not gt or not (0 <= gt[0] <= fw and 0 <= gt[1] <= fh):
        issues.append("ground origin absent or outside declared cell")
    manifest_sha = hashlib.sha256(path.read_bytes()).hexdigest()
    atlas_sha = hashlib.sha256(atlas_path.read_bytes()).hexdigest()
    result = {
        "status": "PASS" if not issues else "CHECK",
        "scope": "Asset sampling/atlas integrity only; no claim of quality, independent acceptance or real-time FPS.",
        "alphaChange": "Percent of cell pixels whose alpha changed by >= 32/255; RGBA and alpha uniqueness are separate. Low delta may be an intentional held pose.",
        "manifest": path.name, "manifestSha256": manifest_sha, "atlas": atlas_path.name,
        "atlasSha256": atlas_sha, "atlasPx": list(size), "cellPx": [fw, fh],
        "fps": fps, "totalFrames": len(all_images), "gameplayTimebase": "No effect on gameplay events.",
        "ground": gt, "issues": issues, "trackingInvalid": global_points_oob, "clips": rows_out,
    }
    return result, all_images, rows_out


def create_contact_sheet(frames: list[Image.Image], clips: list[dict], path: Path) -> None:
    """Each row: start, two anticipations, contact/center, follow-through, end."""
    cw, ch, label_w, left = 152, 165, 112, 12
    cols = 7
    width, height = left + label_w + cols * cw + 12, 50 + len(clips) * ch + 14
    sheet = Image.new("RGB", (width, height), "#131e2a")
    draw = ImageDraw.Draw(sheet)
    draw.text((left, 12), "COMBAT LAB  /  ACTUAL 24 FPS BLENDER ATLAS  /  FX OFF", fill="#b9ede4")
    draw.text((left, 29), "Dark / light matte alternating. Frame index local to action; warm outline = contact.", fill="#b1c5c9")
    cursor = 0
    for row, item in enumerate(clips):
        y0 = 50 + row * ch
        action = item["action"]
        n = item["frames"]
        contact = item["contactLocalFrame"]
        ids = [0, n // 6, n // 3, n // 2, (2 * n) // 3, (5 * n) // 6, n - 1]
        if contact is not None and 0 <= contact < n:
            ids = [0, max(0, contact - 3), max(0, contact - 1), contact,
                   min(n-1, contact + 1), min(n-1, contact + 3), n-1]
        draw.text((left, y0 + 15), action.upper(), fill="#ddf2e9")
        draw.text((left, y0 + 33), f"{n} samples", fill="#9ab2b6")
        for j, ix in enumerate(ids):
            frame = frames[cursor + ix]
            x0 = left + label_w + j * cw
            back = "#293c49" if j % 2 == 0 else "#c5c3b1"
            draw.rectangle((x0, y0, x0 + cw - 4, y0 + ch - 21), fill=back, outline="#e5a96a" if ix == contact else "#445663", width=1)
            thumb = frame.copy()
            thumb.thumbnail((cw - 10, ch - 27), Image.Resampling.LANCZOS)
            sheet.paste(thumb, (x0 + (cw - thumb.width) // 2 - 2, y0 + 2), thumb)
            draw.text((x0 + 5, y0 + ch - 18), f"{ix:02d}  |  {int(1000*ix/24)} ms", fill="#fad2a1" if ix == contact else "#aac1c8")
        cursor += n
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, optimize=True)


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("manifest", type=Path)
    cli.add_argument("--report", type=Path)
    cli.add_argument("--contact-sheet", type=Path)
    args = cli.parse_args()
    result, frames, clips = inspect(args.manifest)
    report = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(report, encoding="utf8")
    if args.contact_sheet:
        create_contact_sheet(frames, clips, args.contact_sheet)
    print(report, end="")
    return 0 if result["status"] == "PASS" else 1

if __name__ == "__main__":
    raise SystemExit(main())
