"""Offline CLI and safety integration tests. Only temporary synthetic files."""
import importlib.util
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
ROOT = pathlib.Path(__file__).resolve().parents[1]
CLI=ROOT/"scripts"/"deepgame.py"
spec=importlib.util.spec_from_file_location("deepgame",CLI)
dg=importlib.util.module_from_spec(spec);spec.loader.exec_module(dg)

class Catalog(unittest.TestCase):
    def test_validate(self):
        r=dg.validate();self.assertEqual(r["status"],"PASS");self.assertGreater(r["count"],0)
    def test_cycle(self):
        with self.assertRaises(dg.DGError):dg.closure(["a"],{"a":{"dependencies":["b"]},"b":{"dependencies":["a"]}})
    def test_unknown(self):
        with self.assertRaises(dg.DGError):dg.closure(["a"],{})
    def test_duplicate_json(self):
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d)/"bad.json";p.write_text('{"a":1,"a":2}')
            with self.assertRaises(dg.DGError):dg.read_json(p)

class Routing(unittest.TestCase):
    def test_phaser_ai(self):
        r=dg.route("add Phaser enemy AI", "phaser","3.90.0")
        self.assertEqual(r["status"],"ok")
        self.assertTrue({"game-phaser","game-enemy-ai","game-lifecycle","game-system-testing"}<=set(r["skills"]),r)
        self.assertFalse({"game-unity","game-unreal","game-threejs","game-release-management"}&set(r["skills"]))
    def test_chinese(self):
        r=dg.route("修復手機音訊開啟後幀率下降與資源洩漏",platform="ios")
        self.assertEqual(r["status"],"ok")
        self.assertIn("game-audio-system",r["skills"])
        self.assertIn("game-lifecycle",r["skills"])
        self.assertNotIn("game-unity",r["skills"])
    def test_ambiguous(self):
        self.assertEqual(dg.route("fix things")["status"],"clarify")
        self.assertEqual(dg.route("fix Unity and Godot lifecycle")["status"],"clarify")
    def test_compare(self):
        self.assertEqual(dg.route("compare Unity and Godot")["skills"],["game-engine-selector"])
    def test_version(self):
        self.assertEqual(dg.route("Phaser enemy AI","phaser","4.3.0")["status"],"clarify")
    def test_explicit_mismatch(self):
        self.assertEqual(dg.route("Unity enemy AI","phaser","3.90.0")["status"],"clarify")
    def test_conflict(self):
        self.assertEqual(dg.route("Phaser enemy AI","phaser","3.90.0",conflict=["game-enemy-ai"])["status"],"blocked")
    def test_missing(self):
        with tempfile.TemporaryDirectory() as d:
            r=dg.route("Phaser enemy AI","phaser","3.90.0",installed=str(pathlib.Path(d)/"skills"))
            self.assertEqual(set(r["missing"]),set(r["skills"]))
    def test_no_release(self):
        r=dg.route("enemy AI, do not deploy","phaser","3.90.0")
        self.assertNotIn("game-release-management",r["skills"])
    def test_size(self):
        r=dg.measure("Phaser enemy AI","phaser","3.90.0")
        self.assertLess(r["routed_skill_entrypoint_bytes"],r["full_skill_entrypoint_bytes"])
        self.assertEqual(r["token_count"],"NOT MEASURED")

class Install(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.target=pathlib.Path(self.temp.name)/"project"/"skills"
        self.id="game-skill-router"
        self.other="game-lifecycle"
    def tearDown(self):self.temp.cleanup()
    def install(self,ids=None,dry=False,version=dg.VERSION):
        return dg.transact(dg.target_path(str(self.target)),ids or [self.id],"install",version,dry)
    def remove(self,dry=False):
        return dg.transact(dg.target_path(str(self.target)),[self.id],"uninstall",dg.VERSION,dry)
    def test_dry_default(self):
        r=subprocess.run([sys.executable,str(CLI),"install","--skill",self.id,"--version",dg.VERSION,"--target",str(self.target)],capture_output=True,text=True,check=True)
        self.assertEqual(json.loads(r.stdout)["status"],"dry-run");self.assertFalse(self.target.exists())
    def test_install_reinstall_uninstall(self):
        self.install()
        self.assertEqual(dg.snapshot(self.target/self.id),dg.source_snapshot(self.id))
        self.assertEqual(self.install()["plan"][0]["action"],"unchanged")
        self.assertEqual(self.remove(dry=True)["plan"][0]["action"],"remove")
        self.assertTrue((self.target/self.id).is_dir())
        self.remove();self.assertFalse((self.target/self.id).exists())
    def test_conflict_unowned(self):
        p=self.target/self.id;p.mkdir(parents=True);(p/"SKILL.md").write_text("mine")
        with self.assertRaises(dg.DGError): self.install([self.other,self.id])
        self.assertEqual((p/"SKILL.md").read_text(),"mine");self.assertFalse((self.target/self.other).exists())
    def test_modified_refusal(self):
        self.install();p=self.target/self.id/"SKILL.md";p.write_text("modified")
        with self.assertRaises(dg.DGError):self.install()
        with self.assertRaises(dg.DGError):self.remove()
        self.assertEqual(p.read_text(),"modified")
    def test_empty_directory_owned_change(self):
        self.install();p=self.target/self.id/"extra";p.mkdir()
        with self.assertRaises(dg.DGError):self.remove()
        self.assertTrue(p.is_dir())
    def test_wrong_version(self):
        with self.assertRaises(dg.DGError):self.install(version="0.9.0")
        self.assertFalse(self.target.exists())
    def test_owned_update(self):
        self.install()
        p=self.target/dg.MANIFEST;m=json.loads(p.read_text());m["skills"][self.id]["version"]="0.9.0";p.write_text(json.dumps(m))
        self.assertEqual(self.install()["plan"][0]["action"],"update")
        self.assertEqual(dg.load_manifest(self.target)["skills"][self.id]["version"],dg.VERSION)
    def test_symlink_path(self):
        outside=pathlib.Path(self.temp.name)/"outside";outside.mkdir()
        self.target.parent.mkdir();self.target.symlink_to(outside,target_is_directory=True)
        with self.assertRaises(dg.DGError):self.install()
        self.assertEqual(list(outside.iterdir()),[])
    def test_symlink_inside_installed(self):
        self.install();outside=pathlib.Path(self.temp.name)/"outside";outside.write_text("keep")
        (self.target/self.id/"trap").symlink_to(outside)
        with self.assertRaises(dg.DGError):self.remove()
        self.assertEqual(outside.read_text(),"keep")
    def test_lock(self):
        self.target.mkdir(parents=True);(self.target/".deepgame-lock").mkdir()
        with self.assertRaises(dg.DGError):self.install()
    def test_unrelated_settings(self):
        self.target.mkdir(parents=True);p=self.target/"unrelated.txt";p.write_text("keep")
        self.install();self.remove();self.assertEqual(p.read_text(),"keep")
    def test_rollback_manifest_failure(self):
        self.install()
        before=dg.snapshot(self.target/self.id)
        with patch.object(dg.os,"replace",side_effect=OSError("injected")):
            with self.assertRaises(OSError):self.install([self.id,self.other])
        self.assertEqual(dg.snapshot(self.target/self.id),before)
        self.assertFalse((self.target/self.other).exists())
        self.assertFalse((self.target/".deepgame-lock").exists())

if __name__=="__main__":unittest.main()
