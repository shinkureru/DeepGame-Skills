#!/usr/bin/env python3
"""Build deterministic portable metadata only; never executes skill content."""
import json
from pathlib import Path
from deepgame import ROOT, VERSION, DGError, valid_id, skill_header, read_json

def build():
    rows={}
    for p in sorted((ROOT/"catalog"/"fragments").glob("*.json")):
        fragment=read_json(p)
        if not isinstance(fragment,list):raise DGError(f"{p.name} should be an array")
        for record in fragment:
            id=record.get("id")
            if not valid_id(id) or id in rows: raise DGError(f"Invalid or duplicate ID: {id}")
            meta,_=skill_header(id)
            rows[id]={**record,"description":meta["description"],"path":f"skills/{id}/SKILL.md"}
    result={"version":VERSION,"skills":[rows[id] for id in sorted(rows)]}
    return json.dumps(result,ensure_ascii=False,indent=2)+"\n"
if __name__=="__main__":
    import argparse
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument("--check",action="store_true");args=parser.parse_args()
    target=ROOT/"catalog"/"skills-index.json";data=build()
    if args.check:
        if not target.is_file() or target.read_text(encoding="utf-8")!=data: raise SystemExit("Catalog stale")
        print("PASS catalog is byte-identical")
    else: target.write_text(data,encoding="utf-8")
