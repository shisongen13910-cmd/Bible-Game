#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣经故事宝库：书卷互动学院》多角色真人级离线语音包生成脚本 (generate_abraham_voices.py)
支持多套主日学高表现力角色音色，按圣经 66 卷正典目录分片存储（单目录 < 260 文件，杜绝 GitHub 截断）：
  - abraham : 👴 亚伯拉罕（浑厚慈祥长者 zh-CN-YunjianNeural, -10%, -12Hz） -> voices/
  - maria   : 🌸 玛利亚（温柔知性小姐姐，参考秋天音色 zh-CN-XiaoxiaoNeural, -6%, -1Hz） -> voices_maria/
  - david   : 🎸 大卫（阳光活力哥哥 zh-CN-YunxiNeural, -3%, +1Hz） -> voices_david/
  - esther  : 🦋 以斯帖（灵动绘本姐姐 zh-CN-XiaoyiNeural, -3%, +2Hz） -> voices_esther/

核心升级：
  - 所有经文章节引用（如 2:8、1:16-20、1:1-2:3、14:4, 8、4-5章）在送入 TTS 前自动转为
    自然中文“2章8节”“1章16到20节”，绝不再念成“2比8”或“2点8分”！
  - 基于规范化后的读音文本计算 MD5：未含章节号的历史 MP3 100% 零成本复用，仅自动重录含经文引用的音频！

用法示例：
  python generate_abraham_voices.py --voice abraham
  python generate_abraham_voices.py --voice maria
  python generate_abraham_voices.py --voice abraham,maria
"""

import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

try:
    import edge_tts
except ImportError:
    print("❌ 请先安装 edge-tts：pip install edge-tts")
    sys.exit(1)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

VOICE_PROFILES = {
    "abraham": {
        "label": "亚伯拉罕（慈祥长者）",
        "dir_name": "voices",
        "prefix": "abraham",
        "voice": "zh-CN-YunjianNeural",
        "rate": "-10%",
        "pitch": "-12Hz",
        "greeting": "平安！我是亚伯拉罕爷爷，让我们一起翻开奇妙的圣经故事吧！",
    },
    "maria": {
        "label": "玛利亚（温柔小姐姐）",
        "dir_name": "voices_maria",
        "prefix": "maria",
        "voice": "zh-CN-XiaoxiaoNeural",
        "rate": "-6%",
        "pitch": "-1Hz",
        "greeting": "你好呀，我是玛利亚姐姐，今天由我温柔地陪你一起听圣经好故事吧！",
    },
    "david": {
        "label": "大卫（阳光哥哥）",
        "dir_name": "voices_david",
        "prefix": "david",
        "voice": "zh-CN-YunxiNeural",
        "rate": "-3%",
        "pitch": "+1Hz",
        "greeting": "哈喽小伙伴！我是大卫哥哥，让我们带着满满的勇气和喜乐一起探索圣经吧！",
    },
    "esther": {
        "label": "以斯帖（灵动姐姐）",
        "dir_name": "voices_esther",
        "prefix": "esther",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-3%",
        "pitch": "+2Hz",
        "greeting": "大家好呀！我是以斯帖姐姐，快来一起翻开精彩闪亮的圣经书卷吧！",
    },
}


def normalize_scripture_speech(text: str) -> str:
    if not text:
        return ""
    s = str(text)
    s = re.sub(r"(\d+)\s*[:：]\s*(\d+)\s*[-—–~～]\s*(\d+)\s*[:：]\s*(\d+)", r"\1章\2节到\3章\4节", s)
    s = re.sub(r"(\d+)\s*[:：]\s*(\d+)\s*[-—–~～]\s*(\d+)", r"\1章\2到\3节", s)
    s = re.sub(r"(\d+)\s*[:：]\s*(\d+)\s*[,，、]\s*(\d+)", r"\1章\2节和第\3节", s)
    s = re.sub(r"(\d+)\s*[:：]\s*(\d+)", r"\1章\2节", s)
    s = re.sub(r"(节)\s*/\s*(\d+章)", r"\1和\2", s)
    s = re.sub(r"(\d+)\s*[-—–~～]\s*(\d+)\s*章", r"\1到\2章", s)
    s = re.sub(r"([\u4e00-\u9fff》」])\s+(\d+章)", r"\1\2", s)
    s = re.sub(r"([\u4e00-\u9fff》」])\s+(\d+到\d+章)", r"\1\2", s)
    return s


EXTRACTOR_JS = r"""
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const baseDir = process.argv[1];
const ctx = { window: {} };
ctx.window = ctx;
vm.createContext(ctx);

const html = fs.readFileSync(path.join(baseDir, "index.html"), "utf8");
const scriptMatches = [...html.matchAll(/<script\s+src="(data\/[^"]+\.js)(?:\?[^"]*)?"/g)].map(m => m[1]);
if (!scriptMatches.length) {
  throw new Error("未在 index.html 中找到 data/*.js 脚本");
}
for (const rel of scriptMatches) {
  const code = fs.readFileSync(path.join(baseDir, rel), "utf8");
  vm.runInContext(code, ctx, { filename: rel });
}

const textBuckets = new Map();
function addLine(text, bucket) {
  if (!text || typeof text !== "string") return;
  const clean = text.trim();
  if (!clean) return;
  if (!textBuckets.has(clean)) textBuckets.set(clean, new Set());
  textBuckets.get(clean).add(bucket);
}

[
  "太棒啦！恭喜红队暂时领先！蓝队也非常努力，全班小朋友都是天父的好宝贝！",
  "太棒啦！恭喜蓝队暂时领先！红队也非常努力，全班小朋友都是天父的好宝贝！",
  "哇！红队和蓝队并列第一！全班小朋友都超级棒！",
  "没关系哦，再记一下这个好听的故事吧！"
].forEach(t => addLine(t, "00_common"));

ctx.BIBLE_BOOKS.forEach((b, bIdx) => {
  const bucket = `${String(bIdx + 1).padStart(2, "0")}_${b.id}`;
  b.stories.forEach(st => {
    const vRef = st.verseRef || st.ref || "";
    st.pages.forEach((p, idx) => {
      addLine(p.text, bucket);
      if (idx === st.pages.length - 1) {
        addLine(`${p.text} 记住金句：${st.verse}`, bucket);
      }
    });
    if (st.verse) {
      addLine(`圣经金句，${vRef}：${st.verse}`, bucket);
    }
    if (st.game) {
      if (st.game.instruction) addLine(st.game.instruction, bucket);
      const winMsg = st.game.winMsg || `太棒啦！你顺利完成了《${st.title}》的互动挑战！`;
      addLine(`过关啦！${winMsg}`, bucket);
      if (Array.isArray(st.game.targets)) {
        st.game.targets.forEach(t => { if (t.tip) addLine(t.tip, bucket); });
      }
      if (Array.isArray(st.game.steps)) {
        st.game.steps.forEach(s => { if (s.action) addLine(s.action, bucket); });
      }
    }
    if (st.quizzes) {
      Object.values(st.quizzes).forEach(q => {
        if (q && q.q) addLine(q.q, bucket);
      });
    }
    addLine(`答对啦！真棒！${st.verse}`, bucket);
    addLine(`没关系哦，再记一下这个好听的故事吧！${st.verse}`, bucket);
  });
});

const result = [];
for (const [text, buckets] of textBuckets.entries()) {
  const chosen = buckets.has("00_common") || buckets.size > 1 ? "00_common" : [...buckets][0];
  result.push([text, chosen]);
}
process.stdout.write(JSON.stringify(result));
"""


def extract_all_lines():
    res = subprocess.run(
        ["node", "-e", EXTRACTOR_JS, BASE_DIR],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True
    )
    return json.loads(res.stdout)


def build_existing_cache_index(voice_dir: str):
    cache = {}
    if not os.path.isdir(voice_dir):
        return cache
    for root, _, files in os.walk(voice_dir):
        for fn in files:
            if fn.endswith(".mp3"):
                full = os.path.join(root, fn)
                if os.path.getsize(full) > 800 and fn not in cache:
                    cache[fn] = full
    return cache


async def build_role(role_id: str, base_items: list, concurrency: int = 16):
    cfg = VOICE_PROFILES[role_id]
    voice_dir = os.path.join(BASE_DIR, cfg["dir_name"])
    map_js_path = os.path.join(voice_dir, "voice_map.js")
    os.makedirs(voice_dir, exist_ok=True)

    items = list(base_items) + [(cfg["greeting"], "00_common")]
    existing = build_existing_cache_index(voice_dir)
    print(
        f"\n📖 游戏 5 · [{cfg['label']}] 共提取 {len(items)} 条有效台词"
        f"（本地可复用缓存 {len(existing)} 条），开始分目录整理与合成...",
        flush=True
    )

    sem = asyncio.Semaphore(concurrency)
    stats = {"reuse": 0, "ok": 0, "fail": 0}

    async def synth_one(total, spoken_text, filepath):
        if os.path.exists(filepath) and os.path.getsize(filepath) > 800:
            stats["reuse"] += 1
            return
        async with sem:
            for attempt in range(1, 5):
                try:
                    comm = edge_tts.Communicate(
                        text=spoken_text,
                        voice=cfg["voice"],
                        rate=cfg["rate"],
                        pitch=cfg["pitch"]
                    )
                    await comm.save(filepath)
                    if os.path.exists(filepath) and os.path.getsize(filepath) > 500:
                        stats["ok"] += 1
                        done = stats["reuse"] + stats["ok"]
                        if stats["ok"] % 80 == 0 or done == total:
                            print(
                                f"  🎙️ [{role_id}] 进度：{done}/{total}"
                                f" (新合成 {stats['ok']} / 已复用 {stats['reuse']})",
                                flush=True
                            )
                        await asyncio.sleep(0.02)
                        return
                except Exception:
                    await asyncio.sleep(0.8 * attempt)
            stats["fail"] += 1
            print(f"  ❌ [{role_id}] 失败: {spoken_text[:32]}...", flush=True)

    voice_map = {}
    active_paths = set()
    tasks = []

    for raw_text, bucket in items:
        spoken = normalize_scripture_speech(raw_text)
        h = hashlib.md5(spoken.encode("utf-8")).hexdigest()[:10]
        fname = f"{cfg['prefix']}_{h}.mp3"
        bdir = os.path.join(voice_dir, bucket)
        os.makedirs(bdir, exist_ok=True)
        fpath = os.path.join(bdir, fname)
        rel_path = f"{cfg['dir_name']}/{bucket}/{fname}"

        if not (os.path.exists(fpath) and os.path.getsize(fpath) > 800):
            if fname in existing and os.path.exists(existing[fname]):
                src = existing[fname]
                if os.path.abspath(src) != os.path.abspath(fpath):
                    shutil.copy2(src, fpath)

        voice_map[raw_text] = rel_path
        active_paths.add(os.path.abspath(fpath))
        tasks.append(synth_one(len(items), spoken, fpath))

    await asyncio.gather(*tasks)

    # 清理不再使用的旧文件（如旧版“2比8”读音音频）
    removed = 0
    for root, dirs, files in os.walk(voice_dir, topdown=False):
        for fn in files:
            if fn.endswith(".mp3"):
                full = os.path.abspath(os.path.join(root, fn))
                if full not in active_paths:
                    try:
                        os.remove(full)
                        removed += 1
                    except OSError:
                        pass
        if os.path.abspath(root) != os.path.abspath(voice_dir):
            try:
                if not os.listdir(root):
                    os.rmdir(root)
            except OSError:
                pass

    valid_map = {}
    for text, rel in voice_map.items():
        full = os.path.join(BASE_DIR, rel.replace("/", os.sep))
        if os.path.exists(full) and os.path.getsize(full) > 500:
            valid_map[text] = rel

    with open(map_js_path, "w", encoding="utf-8") as f:
        f.write(f"// 自动生成的【{cfg['label']}】语音索引表（按圣经 66 卷分目录，经文已规范为X章Y节读法）\n")
        f.write("window.VOICE_MAPS = window.VOICE_MAPS || {};\n")
        f.write(f"window.VOICE_MAPS[{json.dumps(role_id)}] = ")
        json.dump(valid_map, f, ensure_ascii=False, indent=2)
        f.write(";\n")
        if role_id == "abraham":
            f.write("const ABRAHAM_VOICE_MAP = window.VOICE_MAPS.abraham;\n")

    print(
        f"✅ 游戏 5 [{cfg['label']}] 完成！有效映射 {len(valid_map)}/{len(items)} 条"
        f"（新合成 {stats['ok']} / 复用 {stats['reuse']} / 失败 {stats['fail']} / 清理旧文件 {removed} 个）",
        flush=True
    )


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="abraham", help="abraham | maria | david | esther | abraham,maria | all")
    parser.add_argument("--concurrency", type=int, default=16)
    args = parser.parse_args()

    base_items = extract_all_lines()
    roles = list(VOICE_PROFILES.keys()) if args.voice == "all" else [v.strip() for v in args.voice.split(",") if v.strip()]
    for role in roles:
        if role not in VOICE_PROFILES:
            raise ValueError(f"Unknown voice role: {role}")
        await build_role(role, base_items, concurrency=args.concurrency)


if __name__ == "__main__":
    asyncio.run(main())
