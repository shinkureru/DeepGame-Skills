"""Regression cases for the v1.0.0 independent audit. No model or network."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "scripts" / "deepgame.py"
spec = importlib.util.spec_from_file_location("deepgame", CLI)
dg = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dg)

AUDIO = {"audio-system", "performance-profiling", "mobile-optimization", "lifecycle"}
NPC = {"enemy-ai", "system-testing", "lifecycle"}
REACT = "react-typescript"


class RouterPatch(unittest.TestCase):
    def expect(self, request, expected, *, status="ok", **kwargs):
        result = dg.route(request, **kwargs)
        self.assertEqual(result["status"], status, result)
        self.assertCountEqual(result["skills"], ["game-" + s for s in expected], result)
        return result

    def cli(self, *args, code=0):
        proc = subprocess.run([sys.executable, "-B", str(CLI), *args],
                              capture_output=True, encoding="utf-8", timeout=10)
        self.assertEqual(proc.returncode, code, proc.stdout + proc.stderr)
        return json.loads(proc.stdout)

    def test_usage_example(self):
        result = self.cli("route", "--request", "fix mobile audio performance", "--platform", "ios")
        self.assertCountEqual(result["skills"], ["game-" + s for s in AUDIO])

    def test_iphone_report_without_metadata(self):
        result = self.cli("route", "--request", "我的 iPhone 一開音樂就很卡，關掉就超順。")
        self.assertEqual(result["status"], "ok")
        self.assertCountEqual(result["skills"], ["game-" + s for s in AUDIO])
        self.assertFalse(result["warnings"])
        self.assertIsNone(result["engine"])

    def test_zh_requests(self):
        # Each case checks the entire selection, including unwanted extra skills.
        for request, expected, params in [
            ("我的iPhone一開音樂就很卡，關掉就超順", AUDIO | {REACT},
             dict(engine="react", engine_version="19.2.0", platform="ios")),
            ("手機打開音樂就掉幀", AUDIO, {}),
            ("iPhone 一播音效就卡頓", AUDIO, {}),
            ("開音樂後 FPS 下降", AUDIO - {"mobile-optimization"}, dict(platform="desktop")),
            ("我要讓怪物追玩家，離太遠回到出生點", NPC | {"phaser"},
             dict(engine="phaser", engine_version="3.90.0")),
            ("讓怪物追著主角跑", NPC, {}),
            ("敵人要追蹤玩家", NPC, {}),
            ("卡牌技能要新增每回合扣血和中毒", {"combat-system", "system-testing", REACT},
             dict(engine="react", engine_version="19.2.0")),
            ("每回合結束觸發中毒扣血", {"combat-system", "system-testing"}, {}),
            ("我想做一款俯視角2.5D遊戲，該用什麼框架比較好", {"engine-selector"}, {}),
            ("做卡牌遊戲要選哪個引擎？", {"engine-selector"}, {}),
            ("手機遊戲適合哪種框架", {"engine-selector"}, {}),
            ("Three.js 3D 模型匯入", {"threejs", "3d-asset-pipeline", "lifecycle"}, {}),
            ("Phaser 敵人 AI，不修改戰鬥或背包", NPC | {"phaser"}, {}),
            ("修復遊戲架構，不部署，不發布或上架", {"architecture"}, {}),
            ("調整背景音樂", {"audio-system", "lifecycle"}, {}),
            ("調整遊戲存檔", {"save-system", "system-testing"}, {}),
            ("遊戲介面改成單指觸控", {"ui-ux"}, {}),
        ]:
            with self.subTest(request=request):
                self.expect(request, expected, **params)

    def test_weak_evidence(self):
        for text in ("幫我看看", "回到出生點", "播放音樂", "追蹤玩家數量", "我覺得有點卡",
                     "React + Phaser", "不要新增戰鬥", "我的手機", "請幫我選擇"):
            with self.subTest(text=text):
                self.expect(text, [], status="clarify")

    def test_react_shell(self):
        result = self.expect("在 React + Vite 外殼內使用 Phaser 做敵人 AI", NPC | {"phaser"},
                             engine="phaser", engine_version="3.90.0")
        self.assertEqual((result["engine"], result["host"]), ("phaser", REACT))
        self.expect("React + Three.js 3D 模型、資源釋放",
                    {"threejs", "3d-asset-pipeline", "lifecycle"},
                    engine="threejs", engine_version="r188")
        self.expect("React + Phaser enemy AI", NPC | {"phaser"})
        self.expect("在 React 外殼裡做敵人 AI", NPC | {"phaser"}, engine="phaser")
        self.expect("React + Phaser enemy AI", [], status="clarify", host="react", host_version="17")
        self.expect("React + Phaser enemy AI", [], status="clarify", host="godot")
        self.expect("React Three Fiber scene lifecycle", {"lifecycle", "threejs"},
                    engine_version="9.8.2")

    def test_shell_and_comparison_words(self):
        for text in ("React with Phaser enemy AI", "React host Phaser enemy AI", "React game with Phaser enemy AI",
                     "React + Phaser 怪物追玩家或主角"):
            with self.subTest(text=text):
                self.expect(text, NPC | {"phaser"})
        self.expect("React + Phaser 開音樂比較卡", (AUDIO - {"mobile-optimization"}) | {"phaser"})
        self.expect("React + Phaser 敵人 AI 還是有問題", NPC | {"phaser"})
        self.expect("比較 React 和 Phaser 的效能", ["engine-selector"])

    def test_host_specific_work(self):
        result = self.expect("React + Phaser 修復 React 掛載與生命週期",
                             {REACT, "phaser", "lifecycle"}, engine_version="3.90.0")
        self.assertTrue(any("React" in w for w in result["warnings"]))
        self.expect("React + Three.js React render", {REACT, "threejs", "lifecycle"})
        self.expect("React + Phaser enemy AI", NPC | {"phaser"}, conflict=["game-react-typescript"])
        self.expect("React + Phaser 敵人 AI 與 React 掛載", NPC | {"phaser", REACT},
                    status="blocked", conflict=["game-react-typescript"])

    def test_cli_separate_versions_and_measure(self):
        args = ["--request", "敵人 AI", "--engine", "phaser", "--engine-version", "3.90.0",
                "--host", "react", "--host-version", "19.2.0"]
        result = self.cli("route", *args)
        self.assertEqual(result["hostVersion"], "19.2.0")
        self.assertEqual(result["engineVersion"], "3.90.0")
        self.assertEqual(result["skills"], self.cli("measure", *args)["skills"])
        for bad in [args[:-1] + ["17.0.1"], args[:-4] + ["--host-version", "19.2.0"],
                    args[:-3] + ["unity"], args[:5] + ["4.3.0"] + args[6:]]:
            with self.subTest(bad=bad):
                self.assertEqual(self.cli("route", *bad, code=2)["status"], "clarify")

    def test_ambiguous_or_conflicting(self):
        for text in ("React or Phaser enemy AI", "React 或 Three.js 資源釋放",
                     "React vs Phaser enemy AI",
                     "React + Godot 敵人 AI", "React + Phaser + Unity 敵人 AI",
                     "React + Phaser + Three.js 音效", "React + Babylon.js 音訊"):
            with self.subTest(text=text):
                self.expect(text, ["engine-selector"], status="clarify")
        self.expect("比較 React 和 Phaser", ["engine-selector"])
        self.expect("compare React + Three.js", ["engine-selector"])
        self.expect("修復Unity動畫", [], engine="godot", status="clarify")
        self.expect("React + Phaser enemy AI", [], engine="react", engine_version="19", status="clarify")
        self.expect("React + Phaser enemy AI", ["engine-selector"], engine_version="4.3.0", status="clarify")

    def test_write_limits_still_allow_reading(self):
        for engine in ("phaser", "godot"):
            for text in ("enemy AI; do not modify game loop", "敵人 AI，不要改動遊戲迴圈", "敵人 AI，不要改迴圈",
                         "禁止修改生命週期，只調整敵人 AI", "enemy AI\ndo not edit game-lifecycle"):
                with self.subTest(engine=engine, text=text):
                    r = self.expect(text, NPC | {engine}, engine=engine)
                    self.assertEqual(r["readOnlySkills"], ["game-lifecycle"])
                    self.assertTrue(r["restrictions"])
                    self.assertTrue(any("read-only" in w for w in r["warnings"]))

    def test_measure_preserves_scope_and_conflicts(self):
        args = ["--request", "Phaser enemy AI; do not modify game loop", "--scope", "read-only"]
        result = self.cli("measure", *args)
        self.assertEqual(set(result["readOnlySkills"]), set(result["skills"]))
        self.assertEqual(result["restrictions"], ["do not modify game loop"])
        self.assertEqual(self.cli("measure", *args, "--conflict", "game-phaser", code=2)["status"],
                         "blocked")
        self.assertEqual(self.cli("measure", *args, "--unavailable-tool", "Phaser", code=2)["status"],
                         "blocked")

    def test_explicit_exclusions_and_dependencies(self):
        for ban in ("do not load game-lifecycle", "do not load lifecycle skill", "禁止讀取生命週期", "不要載入 game-lifecycle",
                    "exclude game loop", "禁用 game-lifecycle",
                    "不准載入 game-lifecycle", "do not modify game loop or load game-lifecycle",
                    "禁止修改戰鬥或載入 game-lifecycle"):
            with self.subTest(ban=ban):
                self.expect("Phaser enemy AI, " + ban, [], status="blocked")
        self.expect("Godot enemy AI, do not load game-lifecycle", {"godot", "enemy-ai", "system-testing"})
        self.expect("Phaser enemy AI, do not modify combat system or inventory", NPC | {"phaser"})
        self.expect("Phaser enemy AI, do not modify game loop, do not load game-lifecycle",
                    [], status="blocked")
        self.expect("遊戲架構與遊戲打包，禁止部署", ["architecture"])
        self.expect("enemy AI; do not use Phaser", [], engine="phaser", status="blocked")
        self.expect("比較 Unity 和 Godot，禁止載入 game-engine-selector", [], status="blocked")

    def test_backend_excludes(self):
        self.expect("React game, backend only", [], engine="react", engine_version="19.2.0",
                    status="clarify")
        self.expect("game architecture; backend only", ["architecture"], engine="react")
        self.expect("React game 只改後端", [], status="clarify")
        self.expect("React game", [REACT], engine="react")
