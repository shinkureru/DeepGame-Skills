"""Offline acceptance for the art workflows. Never execute third-party content."""
from pathlib import Path
import importlib.util
import json
import struct
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("deepgame", ROOT/"scripts"/"deepgame.py")
dg = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dg)

# Expected sets are exact. An extra gameplay or publishing skill fails the test.
CASES = [
    ("幫我設計一個俯視角 2.5D 遊戲角色", "character-art"),
    ("幫我設計遊戲角色、怪物和場景，統一美術風格", "art-direction character-art environment-art"),
    ("幫我設計一套卡牌插畫", "card-art"),
    ("建立全遊戲的美術風格指南", "art-direction"),
    ("art direction for a game", "art-direction"),
    ("畫女主角的三視圖與表情差分", "character-art"),
    ("Boss 外觀設計，要有第二型態", "character-art"),
    ("設計一隻怪物的外型", "character-art"),
    ("同一個角色換裝，維持角色一致性", "character-art"),
    ("畫森林場景和遠景背景", "environment-art"),
    ("2.5D 俯視地圖美術，地形拼接", "environment-art"),
    ("tile set art for a village", "environment-art"),
    ("設計武器外觀與背包圖示", "item-art"),
    ("裝備圖示和道具圖示", "item-art"),
    ("inventory icons", "item-art"),
    ("卡牌技能插畫，畫中毒扣血的那一瞬間", "card-art"),
    ("戰鬥卡牌插畫，不要改卡牌技能", "card-art"),
    ("卡牌插畫和卡框介面", "card-art ui-ux"),
    ("卡牌插畫和傷害計算", "card-art combat-system system-testing"),
    ("卡牌插畫和卡牌技能每回合扣血", "card-art combat-system system-testing"),
    ("32x32 像素畫，限制色盤", "pixel-art"),
    ("pixel art", "pixel-art"),
    ("像素風角色設計與精靈圖", "pixel-art character-art sprite-pipeline"),
    ("繪製無縫貼圖和手繪材質", "material-art"),
    ("PBR texture authoring", "material-art"),
    ("材質繪製與 Blender export", "material-art 3d-asset-pipeline lifecycle"),
    ("Steam 商店封面，不發布", "key-art"),
    ("itch.io cover art", "key-art"),
    ("只做美術驗收，不改遊戲架構", "art-review"),
    ("檢查畫風一致性", "art-review"),
    ("AI 產圖，維持角色一致性", "asset-pipeline character-art"),
    ("逐幀動畫補幀，畫攻擊動作", "animation-pipeline lifecycle"),
    ("精靈圖與攻擊動畫", "sprite-pipeline animation-pipeline lifecycle"),
    ("技能特效與打擊感", "rendering-feedback lifecycle"),
    ("sprite sheet export", "sprite-pipeline"),
    ("card illustration", "card-art"),
    ("道具圖示與背包系統", "item-art inventory"),
    ("敵人 AI 和怪物外觀", "enemy-ai character-art lifecycle system-testing"),
    ("角色數值平衡", "balancing system-testing"),
    ("卡牌技能要新增每回合扣血和中毒", "combat-system system-testing"),
    ("戰鬥系統與傷害計算", "combat-system system-testing"),
    ("存檔、讀檔", "save-system system-testing"),
    ("遊戲介面改成單指觸控", "ui-ux"),
    ("僅做遊戲打包", "release-management"),
    ("設計怪物 AI", "enemy-ai lifecycle system-testing"),
    ("設計遊戲角色技能", "combat-system system-testing"),
    ("幫我設計一個俯視角 2.5D 遊戲角色，做成精靈圖和攻擊動畫", "character-art sprite-pipeline animation-pipeline lifecycle"),
    ("只檢查角色立繪和卡牌插畫的畫風一致性", "art-review"),
    ("只做美術驗收，檢查角色立繪和卡牌插畫", "art-review"),
    ("統一畫風，畫一套裝備 icon", "art-direction item-art"),
    ("幫我畫一把劍", "item-art"),
    ("畫一張遊戲卡牌", "card-art"),
    ("畫一張戰鬥背景", "environment-art"),
    ("畫一張戰鬥場景", "environment-art"),
    ("戰鬥背景音樂", "audio-system lifecycle"),
    ("畫一個像素風角色", "character-art pixel-art"),
    ("幫我把武器做成 32×32 像素圖示", "item-art pixel-art"),
    ("畫一組藥水圖示", "item-art"),
    ("卡牌技能圖示", "item-art"),
    ("卡牌技能圖示與卡牌插畫", "item-art card-art"),
    ("卡牌傷害", "combat-system system-testing"),
    ("做一套卡框", "ui-ux"),
    ("只改 UI，不改卡面插畫", "ui-ux"),
    ("我想要一隻俯視角的怪物", "character-art"),
    ("檢查角色一致性，另外畫一張卡牌插畫", "art-review card-art"),
    ("角色攻擊動畫，攻擊完後跳回待機，補 7 幀", "animation-pipeline lifecycle"),
    ("game character design", "character-art"),
    ("item icon", "item-art"),
    ("character animation", "animation-pipeline lifecycle"),
]


class ArtProduction(unittest.TestCase):
    def test_exact_owners(self):
        for text, owners in CASES:
            with self.subTest(text=text):
                result = dg.route(text)
                self.assertEqual(result['status'], 'ok', result)
                self.assertCountEqual(result['skills'], ["game-"+s for s in owners.split()], result)

    def test_ambiguous_or_excluded(self):
        for t in ("卡牌", "怪物", "場景", "角色", "幫我做圖", "色彩", "禁止載入 game-card-art，卡牌插畫"):
            with self.subTest(t=t):
                result = dg.route(t)
                self.assertNotEqual(result['status'], 'ok', result)
                self.assertFalse(result['skills'])

    def test_art_does_not_authorize_runtime(self):
        r = dg.route("畫一張卡牌插畫，不動戰鬥系統，不部署", engine="phaser", engine_version="3.90.0")
        self.assertEqual(r['skills'], ["game-card-art"])
        self.assertEqual(len(r['restrictions']), 2)
        r = dg.route("Phaser scene 匯入角色設計和精靈圖")
        self.assertCountEqual(r['skills'], ["game-character-art", "game-sprite-pipeline", "game-phaser", "game-lifecycle"])

    def test_review_is_read_only(self):
        for text in ("只檢查角色立繪和卡牌插畫的畫風一致性", "檢查角色一致性，另外畫一張卡牌插畫"):
            self.assertEqual(dg.route(text)["readOnlySkills"], ["game-art-review"])
        self.assertEqual(dg.route("只檢查角色立繪，禁止載入 game-art-review")["status"], "blocked")
        self.assertEqual(dg.route("卡牌插畫和道具圖示", scope="review")["readOnlySkills"],
                         ["game-card-art", "game-item-art"])

    def test_declared_conflict(self):
        self.assertEqual(dg.route("卡牌插畫",conflict=["game-card-art"])["status"], "blocked")
        self.assertEqual(dg.route("卡牌插畫",conflict=["game-item-art"])["status"], "ok")

    def test_installed_collision(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)/"skills"
            dst = root/"game-asset-pipeline"
            shutil.copytree(ROOT/"skills"/dst.name, dst)
            def check():
                return dg.route("asset provenance", installed=root)
            self.assertEqual(check()["status"], "ok")
            entry = dst/"SKILL.md"
            data = entry.read_bytes()
            entry.write_text("same directory, unrelated instructions", encoding="utf-8")
            self.assertEqual(check()["status"], "blocked")
            self.assertEqual(entry.read_text(), "same directory, unrelated instructions")
            self.assertEqual(dg.route("卡牌插畫",installed=root)['status'], 'ok')
            entry.write_bytes(data)
            (dst/"references"/"provenance.md").write_text('old version', encoding='utf-8')
            self.assertEqual(check()["status"], "blocked")

    def test_all_new_entries_have_distinct_metadata(self):
        rows = dg.load_catalog()
        art = {key:r for key,r in rows.items() if r["category"] == "art"}
        self.assertEqual(len(art), 9)
        for name,row in art.items():
            for phrase in row["triggers"]:
                with self.subTest(name=name, phrase=phrase):
                    r = dg.route(phrase)
                    self.assertEqual(r['skills'], [name], r)
                    self.assertEqual(r['status'], "ok", r)


class AtlasFixture(unittest.TestCase):
    def test_atlas_metadata(self):
        # Fast smoke check for the committed example. Full RGBA verification uses Godot.
        folder = ROOT/"examples"/"fog-harbor"
        metadata = json.loads((folder/"keeper.json").read_text(encoding="utf-8"))
        self.assertEqual(metadata["image"], "keeper.png")
        with (folder/"keeper.png").open("rb") as f:
            header = f.read(26)
        self.assertEqual(header[:8], bytes.fromhex("89504e470d0a1a0a"))
        self.assertEqual(header[12:16], b"IHDR")
        self.assertEqual(struct.unpack(">II", header[16:24]), (1536,384))
        self.assertEqual(header[24:26], bytes([8,6]))  # RGBA8
        self.assertEqual(metadata["size"], [1536,384])
        self.assertEqual(metadata["groundPivotLocal"], [96,160.237])
        self.assertEqual(metadata["rows"], ["rest","lift"])
        self.assertEqual(metadata["columns"], "S SW W NW N NE E SE".split())
        self.assertEqual(len(metadata["frames"]), 16)
        borders = []
        for i, frame in enumerate(metadata["frames"]):
            row,col = divmod(i,8)
            self.assertEqual(frame["name"], metadata["rows"][row]+"-"+metadata["columns"][col])
            self.assertEqual(frame["rect"], [192*col,192*row,192,192])
            x,y,w,h = frame["visibleLocal"]
            self.assertTrue(w > 0 and h > 0)
            borders.extend((x,y,192-x-w,192-y-h))
        self.assertGreaterEqual(min(borders), 2)
        self.assertEqual(metadata["minTransparentBorder"], min(borders))
