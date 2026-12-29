#!/usr/bin/env python3
"""Local, offline DeepGame Skills resolver/installer. No skill scripts are executed."""
from __future__ import annotations
import argparse, hashlib, json, os, re, shutil, sys, tempfile
from pathlib import Path
from collections import Counter
ROOT = Path(__file__).resolve().parent.parent
VERSION = "1.0.0"
NAME = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
MANIFEST = ".deepgame-skills-manifest.json"
ENGINE_IDS = ("react-typescript","phaser","pixijs","threejs","godot","unity","unreal","bevy")
ALIASES = {"react":"react-typescript","react typescript":"react-typescript","react + typescript":"react-typescript",
           "react three fiber":"threejs","r3f":"threejs","three.js":"threejs","pixi.js":"pixijs","pixi":"pixijs",
           "unreal engine":"unreal","ue":"unreal","godot engine":"godot"}
OTHER_ENGINES = ("babylon.js","babylonjs","playcanvas","defold","cocos creator","gamemaker","monogame","libgdx","lÖve","raylib","sdl","pygame","ren'py","roblox","roblox studio")
WORKFLOWS = {"planning":["game-concept-design","game-engine-selector","game-level-design"],
             "gameplay":["game-architecture","game-lifecycle","game-combat-system","game-balancing","game-system-testing"],
             "presentation":["game-asset-pipeline","game-animation-pipeline","game-rendering-feedback","game-audio-system","game-ui-ux"],
             "qa":["game-system-testing","game-automated-playtest","game-performance-profiling","game-independent-audit"],
             "collaboration":["game-agent-collaboration","game-independent-audit"],
             "release":["game-release-management","game-system-testing"]}
VERSION_PREFIX = {"react-typescript":("18","19"),"phaser":("3",),"pixijs":("8",),"threejs":("0.",),"godot":("4",),"unity":("6","6000"),"unreal":("5",),"bevy":("0.",)}
class DGError(Exception): pass

def no_duplicate_pairs(pairs):
    obj={}
    for key,value in pairs:
        if key in obj: raise ValueError(f"Duplicate JSON key: {key}")
        obj[key]=value
    return obj

def read_json(path: Path):
    try:
        no_symlink(path)
        if not path.is_file() or path.stat().st_size>2*1024*1024:raise DGError(f"JSON file is not regular or exceeds 2 MiB: {path.name}")
        return json.loads(path.read_text(encoding="utf-8"),object_pairs_hook=no_duplicate_pairs)
    except (OSError, ValueError) as e: raise DGError(f"Cannot read {path.name}: {e}") from e

def hash_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

def valid_id(s): return isinstance(s,str) and len(s)<=64 and NAME.fullmatch(s) is not None

def no_symlink(path: Path):
    """Reject links along all existing ancestors; don't resolve away links."""
    for candidate in [path,*path.parents]:
        if candidate.is_symlink(): raise DGError(f"Symlink refused: {candidate}")
    return path

def target_path(value):
    candidate = Path(value).expanduser().absolute()
    if ".." in candidate.parts: raise DGError("Path traversal refused")
    candidate = no_symlink(candidate)
    if candidate == Path(candidate.anchor) or candidate == Path.home().absolute() or candidate==ROOT or ROOT in candidate.parents or candidate in ROOT.parents:
        raise DGError("Choose a dedicated skills directory outside the source repository")
    return candidate

def source_files(skill_id):
    if not valid_id(skill_id): raise DGError("Invalid skill ID")
    folder = no_symlink(ROOT/"skills"/skill_id)
    if not folder.is_dir(): raise DGError(f"Missing skill directory: {skill_id}")
    files = []
    for p in sorted(folder.rglob("*")):
        no_symlink(p)
        if p.is_dir(): continue
        if not p.is_file(): raise DGError(f"Nonregular source: {p}")
        rel = p.relative_to(folder)
        if any(part.startswith(".") or part=="__pycache__" for part in rel.parts):
            raise DGError(f"Unexpected source path: {rel}")
        files.append((rel, p))
    if not any(rel.as_posix()=="SKILL.md" for rel,p in files):
        raise DGError(f"No SKILL.md: {skill_id}")
    return files

def skill_header(skill_id):
    p = no_symlink(ROOT/"skills"/skill_id/"SKILL.md")
    if not p.is_file() or p.stat().st_size>12288:raise DGError(f"{skill_id}: invalid or oversized SKILL.md")
    raw = p.read_bytes()
    s = raw.decode("utf-8")
    if len(raw)>12288 or len(s.splitlines())>200: raise DGError(f"{skill_id}: SKILL.md exceeds local cap")
    if not s.startswith("---\n"): raise DGError(f"{skill_id}: missing frontmatter")
    _, sep, tail = s.partition("---\n")
    header, sep, body = tail.partition("\n---\n")
    if not sep: raise DGError(f"{skill_id}: missing closing frontmatter")
    # Strict, portable YAML subset: name plain scalar, description JSON-style quoted scalar.
    fields={}
    for line in header.splitlines():
        key, colon, value=line.partition(":")
        if not colon or key in fields or key not in ("name","description"): raise DGError(f"{skill_id}: unsupported metadata")
        value=value.strip()
        if key=="description" or value.startswith('"'):
            try: value=json.loads(value)
            except ValueError as e: raise DGError(f"{skill_id}: description needs JSON double-quoted string") from e
        fields[key]=value
    if fields.get("name")!=skill_id or not isinstance(fields.get("description"),str) or not 1<=len(fields["description"])<=1024 or not fields["description"].strip(): raise DGError(f"{skill_id}: metadata invalid")
    for match in re.finditer(r"\]\(([^)\s]+)\)", body):
        url=match.group(1)
        if url.startswith(("https://","http://","#")): continue
        if url.startswith(("/", "file:", "~")) or ".." in Path(url).parts: raise DGError(f"{skill_id}: bad relative path {url}")
        rel=url.split("#")[0]
        if not rel or not no_symlink(p.parent/rel).is_file(): raise DGError(f"{skill_id}: missing reference {rel}")
        if len(Path(rel).parts)>2: raise DGError(f"{skill_id}: reference must be at most one folder deep")
    return fields, body

def load_catalog():
    raw=read_json(ROOT/"catalog"/"skills-index.json")
    if raw.get("version")!=VERSION or not isinstance(raw.get("skills"),list): raise DGError("Catalog version/shape mismatch")
    rows={}
    for item in raw["skills"]:
        if not isinstance(item,dict) or not valid_id(item.get("id")) or item["id"] in rows: raise DGError("Duplicate or invalid catalog ID")
        for key in ("triggers","excludes","engines","dependencies"):
            if not isinstance(item.get(key),list) or not all(isinstance(x,str) and x.strip() for x in item[key]): raise DGError(f"{item['id']}: invalid {key}")
        if any(e not in ENGINE_IDS for e in item["engines"]): raise DGError("Unknown catalog engine")
        if not isinstance(item.get("category"),str): raise DGError("Missing category")
        if not item["triggers"]: raise DGError("Empty triggers")
        rows[item["id"]]=item
    for row in rows.values():
        if any(dep not in rows for dep in row["dependencies"]): raise DGError(f"Unknown dependency of {row['id']}")
    for id in rows: closure([id],rows)
    return rows

def closure(ids,rows):
    out=[]; active=set(); done=set()
    def visit(id):
        if id in active: raise DGError(f"Dependency cycle: {id}")
        if id in done: return
        if id not in rows: raise DGError(f"Unknown skill: {id}")
        active.add(id)
        for d in rows[id]["dependencies"]: visit(d)
        active.remove(id);done.add(id);out.append(id)
    for id in ids: visit(id)
    return out

def normalized(s): return re.sub(r"\s+"," ",s.casefold()).strip()
def contains(text, phrase):
    phrase=normalized(phrase)
    if not phrase: return False
    if phrase.isascii(): return re.search(r"(?<![A-Za-z0-9_-])"+re.escape(phrase)+r"(?![A-Za-z0-9_-])", text) is not None
    return phrase in text

# A small, explicit bilingual bridge; this list is not a semantic model.
ZH_HINTS = {
  "game-engine-selector": ["引擎選型","選擇引擎","比較引擎","換引擎","引擎比較"],
  "game-concept-design": ["遊戲企劃","遊戲概念","核心循環","核心玩法","原型驗證","遊戲設計文件"],
  "game-level-design": ["關卡設計","地圖設計","新手引導","遊戲難度"],
  "game-architecture": ["遊戲架構","狀態管理","狀態機","資料驅動","事件系統","架構重構","模組化"],
  "game-lifecycle": ["生命週期","固定時間步進","遊戲迴圈","場景切換","資源釋放"],
  "game-save-system": ["存檔","讀檔","存檔遷移"],
  "game-networking": ["多人連線","多人同步","網路延遲","斷線重連"],
  "game-combat-system": ["戰鬥","技能系統","傷害計算","狀態效果","攻擊判定"],
  "game-inventory": ["背包","裝備系統","物品管理","掉落物"],
  "game-balancing": ["數值平衡","數值模擬","遊戲經濟","成長曲線","掉落機率"],
  "game-procedural-generation": ["程序化生成","隨機種子","地圖生成"],
  "game-enemy-ai": ["敵人ai","敵人 AI","敵人行為","尋路","行為樹","npc行為"],
  "game-quest-system": ["任務系統","分支劇情","npc記憶","世界時間","對話系統"],
  "game-asset-pipeline": ["美術管線","素材管線","素材授權","ai素材","圖像生成","ai 動畫生成","ai 音訊生成","ai 圖像生成"],
  "game-sprite-pipeline": ["精靈圖","像素素材","角色圖集","sprite sheet"],
  "game-animation-pipeline": ["動畫","骨架動畫","逐幀動畫","ai 動畫生成"],
  "game-3d-asset-pipeline": ["3d素材","3d模型","材質紋理"],
  "game-rendering-feedback": ["渲染","著色器","粒子","打擊感","相機","光影"],
  "game-audio-system": ["音訊","音效","背景音樂","音樂系統","ai 音訊生成"],
  "game-ui-ux": ["介面","遊戲ui","遊戲ux","觸控","可及性"],
  "game-mobile-optimization": ["手機效能","行動裝置效能","手機卡頓","safari效能"],
  "game-performance-profiling": ["效能分析","fps下降","幀率","記憶體洩漏","卡頓","profiling"],
  "game-system-testing": ["回歸測試","單元測試","整合測試","數值測試"],
  "game-automated-playtest": ["自動化遊玩","視覺回歸","端對端測試"],
  "game-agent-collaboration": ["子代理","平行開發","交叉審查","交接文件","降低token"],
  "game-independent-audit": ["獨立審查","程式碼審查","安全審查"],
  "game-release-management": ["遊戲打包","版本發行","遊戲部署","上架","回滾"]
}
def infer_engine(request):
    text=normalized(request)
    if any(contains(text,a) for a in ("react three fiber","r3f")):
        text=text.replace("react three fiber","threejs").replace("r3f","threejs")
    found={ALIASES.get(e,e) for e in (*ENGINE_IDS,*ALIASES) if contains(text,e)}
    other={e for e in OTHER_ENGINES if contains(text,e)}
    return found,other

def canonical_engine(value):
    value=normalized(value)
    return ALIASES.get(value,value)

def version_compatible(engine,version,request=""):
    if not version or not engine: return None
    v=version.strip().lstrip("vV")
    text=normalized(request)
    if engine=="threejs":
        # rNNN means Three revision; R3F 8/9 is a separate package major.
        if re.fullmatch(r"r[0-9]+",v,re.I):return int(v[1:]) in (181,188)
        if any(contains(text,a) for a in ("react three fiber","r3f")) and re.fullmatch(r"[89]\.[0-9]+(?:\.[0-9]+)?",v):return True
    if engine=="unity" and re.fullmatch(r"6000\.\d+\.\d+[abfp]\d+",v):return True
    if engine=="godot" and re.fullmatch(r"4\.\d+(?:\.\d+)?\.stable\.official\.[a-f0-9]+",v):return True
    if not re.fullmatch(r"\d+(?:\.\d+){0,3}(?:[-+][\w.-]+)?",v): return False
    return any(v.startswith(p) if p.endswith(".") else v==p or v.startswith(p+".") for p in VERSION_PREFIX[engine])

NEGATIVE = re.compile(r"\b(?:do not|don't|never|without|exclude|no deployment|no publishing)\b|禁止|不可|不要|不修改|不改|不部署|不發布|不發行|不進入|無需",re.I)
def split_scope(request):
    """Keep positive request clauses; honor explicit negations instead of matching their nouns."""
    positive=[];negative=[]
    for clause in re.split(r"[;；,，。\n]+",normalized(request)):
        match=NEGATIVE.search(clause)
        if match:
            positive.append(clause[:match.start()])
            negative.append(clause[match.start():])
        else: positive.append(clause)
    return " ".join(positive).strip(), " ".join(negative).strip()

def route(request, engine=None, engine_version=None, phase=None, platform=None, installed=None, conflict=(), unavailable_tool=(), language=None, genre=None, scope=None):
    rows=load_catalog(); text,negative=split_scope(request); warnings=[]; ids=[]; status="ok"
    def finish(status,ids,warnings,engine_id=None):
        result=closure(ids,rows)
        if scope and normalized(scope) in ("read-only","review","唯讀") and not any("read-only" in w for w in warnings):warnings=warnings+["Scope is read-only; route is advisory, do not modify files or deploy."]
        clash=sorted(set(result)&set(conflict))
        if clash:
            status="blocked";warnings=warnings+["Third-party conflicting skill(s): "+", ".join(clash)]
        missing=[]
        if installed:
            p=Path(installed).expanduser().absolute()
            if ".." in p.parts: raise DGError("Path traversal refused")
            no_symlink(p)
            for id in result:
                if not no_symlink(p/id/"SKILL.md").is_file(): missing.append(id)
            if missing:warnings=warnings+["Some skills are not installed; review/install separately before using."]
        return {"status":status,"skills":result,"warnings":warnings,"missing":missing,"engine":engine_id,"engineVersion":engine_version,"phase":phase,"platform":platform,"language":language,"genre":genre,"scope":scope}
    if unavailable_tool:
        return finish("blocked",[],["Required tool unavailable: "+", ".join(unavailable_tool)+". Do not install automatically; use an explicit authorized alternative or mark NOT RUN."])
    found,other=infer_engine(text)
    explicit=canonical_engine(engine) if engine else None
    # Exact R3F is a distinct version kind when supplied explicitly.
    variant=normalized(engine or "")+" "+text
    if explicit and explicit not in ENGINE_IDS:
        return finish("clarify",["game-engine-selector"],["No dedicated adapter for selected engine. Use decision matrix, not another engine's API."])
    if explicit and (found-{explicit} or other):
        return finish("clarify",[],["Engine in request conflicts with explicit engine."])
    if not explicit and (len(found)>1 or other):
        if any(contains(text,x) for x in ("compare","choose engine","engine selection","比較","引擎選型","選擇引擎")):
            return finish("ok",["game-engine-selector"],["Compare only the named engines against the explicit constraints; verify versions."])
        return finish("clarify",["game-engine-selector"],["Ambiguous or reference-only engine; choose one after checking versions."])
    engine=explicit or next(iter(found),None)
    if engine and engine_version and not version_compatible(engine,engine_version,variant):
        return finish("clarify",["game-engine-selector"],["Engine version not within documented reference family; inspect installed version/docs before API work."])
    if engine and not engine_version: warnings.append("Engine version unknown; confirm manifest/lockfile before using adapter.")
    if engine=="threejs" and any(contains(variant,a) for a in ("react three fiber","r3f")):
        warnings.append("Check React, R3F and Three.js package versions separately; version guard does not establish a compatible pair.")
    if len(text)==0 or not any(ch.isalnum() for ch in text):
        return finish("clarify",[],["Specify the task and project context."])
    if negative:warnings.append("Explicit excluded clauses were not used as positive triggers; respect the requested scope.")
    generic=[]; engine_ids=[]; direct_engine=[]
    for id,row in rows.items():
        if id=="game-skill-router":continue
        if row["engines"]:
            if engine in row["engines"]:
                engine_ids.append(id)
                # bare engine aliases do not establish a task; a precise adapter trigger does.
                matches=[t for t in row["triggers"] if contains(text,t) and canonical_engine(t)!=engine]
                if matches:direct_engine.append(id)
            continue
        if any(contains(text,e) for e in row["excludes"]):continue
        matched=[t for t in row["triggers"]+ZH_HINTS.get(id,[]) if contains(text,t)]
        if matched:generic.append((id,max(len(t) for t in matched)))
    generic.sort(key=lambda x:(-x[1],x[0]))
    ids=[id for id,_ in generic[:6]]
    if len(generic)>6:warnings.append("More than six direct matches; route a bounded subtask at a time.")
    if not ids and not direct_engine:
        return finish("clarify",[],["No precise skill trigger; clarify goal without loading every skill."]+warnings,engine)
    ids+=direct_engine
    if engine and any(id not in ("game-engine-selector","game-concept-design","game-release-management") for id in ids): ids+=engine_ids
    if platform and normalized(platform) in ("ios","android","mobile","safari","iphone","ipad") and set(ids)&{"game-audio-system","game-rendering-feedback","game-animation-pipeline","game-performance-profiling"} and "game-mobile-optimization" in rows:ids.append("game-mobile-optimization")
    if scope and normalized(scope) in ("read-only","review","唯讀"):warnings.append("Scope is read-only; route is advisory, do not modify files or deploy.")
    needs_lifecycle=any(i in ids for i in ("game-enemy-ai","game-audio-system","game-animation-pipeline","game-rendering-feedback","game-mobile-optimization","game-networking","game-performance-profiling","game-3d-asset-pipeline"))
    need_test=any(i in ids for i in ("game-combat-system","game-balancing","game-enemy-ai","game-networking","game-save-system","game-procedural-generation"))
    if needs_lifecycle and "game-lifecycle" in rows:ids.append("game-lifecycle")
    if need_test and "game-system-testing" in rows:ids.append("game-system-testing")
    if phase in ("test","qa") and "game-system-testing" in rows:ids.append("game-system-testing")
    # Scope does not supply extra permissions; excluded direct skill and mandatory dependencies conflict.
    excluded={i for i,r in rows.items() if any(contains(negative,t) for t in r["triggers"]+ZH_HINTS.get(i,[]))}
    if any(x in negative for x in ("部署","發布","發行","上架","deploy","publish","release")):
        excluded.add("game-release-management")
        if "game-release-management" in ids:warnings.append("Release skill omitted due to explicit no-deploy/publish scope; if local packaging is intended, manually confirm the packaging-only boundary.")
    ids=[i for i in ids if i not in excluded]
    result=closure(ids,rows)
    if set(result)&excluded:
        return finish("blocked",[],warnings+["An excluded skill is a required dependency; clarify scope."],engine)
    if any(rows[i]["engines"] and engine not in rows[i]["engines"] for i in result):
        return finish("blocked",[],warnings+["Incompatible dependency; inspect catalog."],engine)
    if not result:return finish("clarify",[],warnings+["No authorized positive task remains."],engine)
    return finish(status,result,warnings,engine)

def validate():
    rows=load_catalog()
    actual={p.name for p in (ROOT/"skills").iterdir() if p.is_dir()}
    if set(rows)!=actual: raise DGError("Catalog mismatch: "+str(sorted(actual^set(rows))))
    for id,row in rows.items():
        header,_=skill_header(id); source_files(id)
        if header["description"]!=row.get("description"): raise DGError(f"{id}: description drift")
    return {"status":"PASS","count":len(rows),"categories":dict(Counter(r["category"] for r in rows.values()))}

def snapshot(folder):
    no_symlink(folder)
    if not folder.is_dir(): raise DGError(f"Not a directory: {folder}")
    result={}
    dirs=set()
    for p in sorted(folder.rglob("*")):
        no_symlink(p)
        if p.is_dir(): dirs.add(p.relative_to(folder).as_posix()); continue
        if not p.is_file(): raise DGError(f"Nonregular entry: {p}")
        result[p.relative_to(folder).as_posix()] = hash_file(p)
    recorded_dirs={parent.as_posix() for name in result for parent in Path(name).parents if parent!=Path(".")}
    if dirs-recorded_dirs: raise DGError(f"Unexpected empty directory: {sorted(dirs-recorded_dirs)}")
    return result

def source_snapshot(id):
    header,_=skill_header(id)
    row=load_catalog().get(id)
    if not row or header["description"]!=row.get("description"):raise DGError(f"{id}: source metadata drift")
    return {rel.as_posix():hash_file(p) for rel,p in source_files(id)}

def load_manifest(target):
    p=no_symlink(target/MANIFEST)
    if not p.exists(): return {"format":1,"skills":{}}
    if not p.is_file() or p.stat().st_size>2*1024*1024:raise DGError("Manifest must be a bounded regular file")
    m=read_json(p)
    if not isinstance(m,dict) or m.get("format")!=1 or not isinstance(m.get("skills"),dict):
        raise DGError("Manifest format not recognized")
    known=load_catalog()
    for id,rec in m["skills"].items():
        if id not in known or not valid_id(id) or not isinstance(rec,dict) or not isinstance(rec.get("version"),str) or not isinstance(rec.get("files"),dict):
            raise DGError("Manifest record invalid or unknown skill")
        if "SKILL.md" not in rec["files"]:raise DGError("Manifest lacks the required owned SKILL.md")
        for name,digest in rec["files"].items():
            if not isinstance(name,str) or not isinstance(digest,str) or not re.fullmatch(r"[a-f0-9]{64}",digest) or not name or Path(name).is_absolute() or ".." in Path(name).parts or any(part.startswith(".") for part in Path(name).parts):
                raise DGError("Manifest contains unsafe entry")
    return m

def candidates(args,rows):
    selected=list(args.skill or [])
    if args.engine_collection:
        engine=canonical_engine(args.engine_collection)
        if engine not in ENGINE_IDS: raise DGError("Unknown engine collection")
        selected += [i for i,r in rows.items() if engine in r["engines"]]+["game-lifecycle","game-system-testing"]
    if args.workflow:
        if args.workflow not in WORKFLOWS: raise DGError("Unknown workflow collection")
        selected += WORKFLOWS[args.workflow]
    if not selected: raise DGError("Specify a skill or collection")
    return closure(selected,rows)

def build_plan(target,ids,operation,version):
    manifest=load_manifest(target); rows=manifest["skills"]; plan=[]
    catalog=load_catalog()
    if version!=VERSION and operation=="install": raise DGError(f"Exact version {version} unavailable; this package is {VERSION}")
    if operation=="uninstall":
        for remain in set(rows)-set(ids):
            if remain in catalog and set(closure([remain],catalog))&set(ids): raise DGError(f"Remaining owned skill depends on requested removal: {remain}")
    for id in ids:
        if not valid_id(id) or id not in catalog: raise DGError("Invalid or unknown skill ID")
        current=no_symlink(target/id); owned=rows.get(id)
        if owned and "SKILL.md" not in owned["files"]:raise DGError("Invalid owned skill marker")
        if operation=="install":
            expected=source_snapshot(id)
            if current.exists():
                if not owned: raise DGError(f"Conflict: existing unowned skill {id}")
                if snapshot(current)!=owned["files"]: raise DGError(f"Conflict: locally modified owned skill {id}")
                action="unchanged" if owned["version"]==version and owned["files"]==expected else "update"
            else:
                if owned: raise DGError(f"Conflict: owned skill missing {id}")
                action="create"
            plan.append({"id":id,"action":action,"files":expected})
        else:
            if not owned: raise DGError(f"Not owned: {id}")
            if not current.exists() or snapshot(current)!=owned["files"]:
                raise DGError(f"Conflict: changed or missing owned skill {id}")
            plan.append({"id":id,"action":"remove","files":owned["files"]})
    return manifest,plan

def transact(target,ids,operation,version,dry_run):
    # All conflicts preflighted before writes. Dry run never mkdir or alter target.
    if target.exists() and not target.is_dir(): raise DGError("Target is not a directory")
    old,plan=build_plan(target,ids,operation,version)
    if dry_run and no_symlink(target/".deepgame-lock").exists():raise DGError("Target locked; dry-run cannot promise current state")
    if dry_run: return {"status":"dry-run","target":str(target),"plan":[{"id":p["id"],"action":p["action"]} for p in plan]}
    # Target creation only for explicitly authorized --apply.
    target.mkdir(parents=True,exist_ok=True)
    no_symlink(target)
    # cooperative lock, fail if another invocation is active or lock remains from crash.
    lock=target/".deepgame-lock"
    try: lock.mkdir()
    except FileExistsError as e: raise DGError("Target locked; check another install or interrupted transaction before manual recovery") from e
    stage=None; moves=[]; created=[]; committed=False; rollback_incomplete=False
    try:
        # Rebuild plan under cooperative lock to detect changes since preflight.
        old,plan=build_plan(target,ids,operation,version)
        stage=Path(tempfile.mkdtemp(prefix=".deepgame-stage-",dir=target))
        backups=stage/"backup"; backups.mkdir()
        newdir=stage/"new"; newdir.mkdir()
        new={"format":1,"skills":dict(old["skills"])}
        for rec in plan:
            id=rec["id"]; action=rec["action"]
            if action=="unchanged": continue
            if action in ("update","create"):
                dest=newdir/id; dest.mkdir()
                for rel,p in source_files(id):
                    path=dest/rel; path.parent.mkdir(parents=True,exist_ok=True)
                    shutil.copyfile(p,path)
                if snapshot(dest)!=rec["files"]: raise DGError(f"Copy fingerprint mismatch {id}")
                new["skills"][id]={"version":version,"files":rec["files"]}
            else: new["skills"].pop(id)
        # Atomic per-path move, plus rollback for in-process failure. Not crash-atomic for multi-skill.
        for rec in plan:
            id=rec["id"]; action=rec["action"]
            live=no_symlink(target/id)
            if action=="unchanged":
                if snapshot(live)!=rec["files"]: raise DGError(f"Concurrent edit: {id}")
                continue
            if action in ("remove","update"):
                if snapshot(live)!=old["skills"][id]["files"]: raise DGError(f"Concurrent edit: {id}")
                backup=backups/id
                live.rename(backup);moves.append((backup,live))
            if action in ("create","update"):
                if live.exists() or live.is_symlink(): raise DGError(f"Concurrent destination appeared: {id}")
                (newdir/id).rename(live); created.append((live,rec["files"]))
        manifest_file=no_symlink(target/MANIFEST)
        if load_manifest(target)!=old: raise DGError("Concurrent manifest change")
        temp=stage/"manifest.json"; temp.write_text(json.dumps(new,ensure_ascii=False,sort_keys=True,indent=2)+"\n",encoding="utf-8")
        os.replace(temp,manifest_file)
        committed=True
        return {"status":"applied","target":str(target),"plan":[{"id":p["id"],"action":p["action"]} for p in plan]}
    except BaseException:
        # Never destroy unknown user changes during rollback. Retain backups if local contents diverge.
        rollback_ok=True
        for p,digest in reversed(created):
            try:
                if snapshot(p)!=digest: rollback_ok=False; continue
                shutil.rmtree(p)
            except (OSError,DGError): rollback_ok=False
        for backup,live in reversed(moves):
            try:
                if live.exists() or live.is_symlink(): rollback_ok=False; continue
                backup.rename(live)
            except OSError: rollback_ok=False
        if not rollback_ok:
            rollback_incomplete=True  # preserve recovery files
            raise DGError("Rollback incomplete; preserved stage and lock for manual recovery")
        raise
    finally:
        if not rollback_incomplete:
            if stage is not None:shutil.rmtree(stage)
            lock.rmdir()

def measure(request,engine=None,engine_version=None):
    rows=load_catalog(); plan=route(request,engine,engine_version)
    all_paths=[ROOT/"skills"/id/"SKILL.md" for id in rows]
    routed=[ROOT/"skills"/id/"SKILL.md" for id in plan["skills"]]
    metadata=(ROOT/"catalog"/"skills-index.json").read_bytes()
    return {"status":plan["status"],"no_library_bytes":0,"full_skill_entrypoint_bytes":sum(p.stat().st_size for p in all_paths),
            "routed_skill_entrypoint_bytes":sum(p.stat().st_size for p in routed),"catalog_bytes":len(metadata),
            "routed_total_bytes":len(metadata)+sum(p.stat().st_size for p in routed),"skills":plan["skills"],
            "token_count":"NOT MEASURED","quality":"NOT MEASURED"}

def main(argv=None):
    ap=argparse.ArgumentParser(description=__doc__)
    sub=ap.add_subparsers(dest="cmd",required=True)
    sub.add_parser("validate")
    ls=sub.add_parser("list");ls.add_argument("--category")
    for name in ("route","measure"):
        p=sub.add_parser(name);p.add_argument("--request",required=True);p.add_argument("--engine");p.add_argument("--engine-version")
        if name=="route":
            p.add_argument("--phase");p.add_argument("--platform");p.add_argument("--installed");p.add_argument("--conflict",action="append",default=[]);p.add_argument("--unavailable-tool",action="append",default=[]);p.add_argument("--language");p.add_argument("--genre");p.add_argument("--scope")
    p=sub.add_parser("install");p.add_argument("--skill",action="append");p.add_argument("--engine-collection");p.add_argument("--workflow");p.add_argument("--target",required=True);p.add_argument("--version",required=True)
    m=p.add_mutually_exclusive_group();m.add_argument("--dry-run",action="store_true");m.add_argument("--apply",action="store_true")
    p=sub.add_parser("uninstall");p.add_argument("--skill",action="append",required=True);p.add_argument("--target",required=True)
    m=p.add_mutually_exclusive_group();m.add_argument("--dry-run",action="store_true");m.add_argument("--apply",action="store_true")
    args=ap.parse_args(argv)
    try:
        if args.cmd=="validate": result=validate()
        elif args.cmd=="list":
            result={"version":VERSION,"skills":[r for r in load_catalog().values() if not args.category or r["category"]==args.category]}
        elif args.cmd=="route": result=route(args.request,args.engine,args.engine_version,args.phase,args.platform,args.installed,args.conflict,args.unavailable_tool,args.language,args.genre,args.scope)
        elif args.cmd=="measure": result=measure(args.request,args.engine,args.engine_version)
        elif args.cmd=="install": result=transact(target_path(args.target),candidates(args,load_catalog()),"install",args.version,not args.apply)
        else: result=transact(target_path(args.target),list(dict.fromkeys(args.skill)),"uninstall",VERSION,not args.apply)
        print(json.dumps(result,ensure_ascii=False,indent=2)); return 0 if result.get("status") not in ("blocked","clarify") else 2
    except (DGError,OSError,UnicodeError,ValueError) as e:
        print(json.dumps({"status":"blocked","error":str(e)},ensure_ascii=False,indent=2));return 2
if __name__=="__main__": sys.exit(main())
