#!/usr/bin/env python3
"""Build an original SFX-only soundtrack from the real browser timeline.

Requires Python stdlib + Node >=24 (native TypeScript type stripping).
Import the timeline module itself to avoid maintaining second contact timings.
No re-timing of the individual effects (same pitch at any playback speed).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import pathlib
import struct
import subprocess
import wave

from synthesize import HERE, SR, SPEC, db, write

DEFAULT_MANIFEST = HERE.parent/'web'/'assets'/'character'/'manifest.json'
SOURCE = HERE.parent/'web'/'src'/'timeline.ts'
MIX_GAIN = .42  # Same fixed gain as Web Audio bus.


def read_timeline(manifest: pathlib.Path, source: pathlib.Path, selection: str) -> dict:
    cmd = ["node","--input-type=module","-e","""
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const [rules, manifest, selection] = process.argv.slice(1);
const {makeTimeline, validateManifest, ACTIONS} = await import(pathToFileURL(rules).href);
if (selection !== 'combo' && !ACTIONS.includes(selection)) throw Error('Unknown selection: '+selection);
const data = validateManifest(JSON.parse(fs.readFileSync(manifest,'utf8')));
const timeline = makeTimeline(data, selection);
console.log(JSON.stringify({fps:data.fps,count:timeline.count,events:timeline.events,selection}));
""",str(source.resolve()),str(manifest.resolve()),selection]
    return json.loads(subprocess.check_output(cmd,text=True))


def data(path: pathlib.Path) -> tuple[int, ...]:
    with wave.open(str(path),'rb') as f:
        assert f.getframerate() == SR and f.getnchannels()==1 and f.getsampwidth()==2, path
        n=f.getnframes()
        return struct.unpack('<'+'h'*n,f.readframes(n))


def main() -> None:
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--manifest", type=pathlib.Path, default=DEFAULT_MANIFEST)
    p.add_argument("--timeline", type=pathlib.Path, default=SOURCE)
    p.add_argument("--cue-root",type=pathlib.Path,default=HERE.parent/'web'/'assets'/'audio')
    p.add_argument("--output",type=pathlib.Path,required=True)
    p.add_argument("--report",type=pathlib.Path)
    p.add_argument("--selection",default='combo')
    p.add_argument("--speed",type=float,default=1.)
    p.add_argument("--lead-ms",type=float,default=0.,help="Time before frame zero in recorded video, usually 0.")
    p.add_argument("--tail-ms",type=float,default=0.,help="Optional hold after last sample.")
    a=p.parse_args()
    if not (math.isfinite(a.speed) and 0.1<=a.speed<=4):
        p.error("speed must be between 0.1 and 4")
    if not all(math.isfinite(x) and 0<=x<=120000 for x in (a.lead_ms,a.tail_ms)):
        p.error("lead and tail must be between 0 and 120000 ms")
    timeline=read_timeline(a.manifest,a.timeline,a.selection)
    fps=timeline['fps']
    total=round(SR*(a.lead_ms/1000+timeline['count']/fps/a.speed+a.tail_ms/1000))
    mix=[0.0]*total
    events=[]
    for event in timeline['events']:
        name=event['name']
        if name not in SPEC:
            raise ValueError(f"Unknown cue in timeline: {name}")
        onset=round(SR*(a.lead_ms/1000+event['frame']/fps/a.speed))
        pcm=data(a.cue_root/(name+'.wav'))
        for i,x in enumerate(pcm[:max(0,total-onset)]):
            mix[onset+i]+=x*MIX_GAIN
        events.append({**event,'offsetSamples':onset,'offsetSec':round(onset/SR,6)})
    # Match the video end cleanly, including when a short solo action ends mid-tail.
    end=min(total,round(.013*SR))
    for i in range(end):
        mix[total-1-i]*=i/end
    peak=max((abs(x) for x in mix),default=0.)
    # Conservative rare-overlap headroom for editing slow or unconventional clips.
    gain_fix=min(1.,29490/max(peak,1.))
    out=[round(v*gain_fix) for v in mix]
    a.output.parent.mkdir(parents=True,exist_ok=True)
    write(a.output,out)
    result={"fps":fps,"frames":timeline['count'],"speed":a.speed,"startLeadMs":a.lead_ms,
            "selection":a.selection,"seconds":len(out)/SR,"sampleRate":SR,"events":events,
            "peakDbFS":db(max(map(abs,out),default=0)/32768.),
            "clippedSamples":sum(abs(x)>=32767 for x in out),
            "sha256":hashlib.sha256(a.output.read_bytes()).hexdigest()}
    if a.report:
        a.report.parent.mkdir(parents=True,exist_ok=True)
        a.report.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))


if __name__=="__main__":
    main()
