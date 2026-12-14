#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣经故事宝库：书卷互动学院》亚伯拉罕真人级离线语音包生成脚本 (generate_abraham_voices.py)
严格沿用第 3 个游戏《天路同行》中【亚伯拉罕】专属声线：
  voice = "zh-CN-YunjianNeural", rate = "-10%", pitch = "-12Hz"
升级特性：
  - 按圣经 66 卷正典目录分片存储：voices/00_common/ + voices/01_genesis/ .. voices/66_revelation/
    （每个子目录仅 ~30~260 个 MP3，彻底避免 GitHub 单目录超过 1,000 文件截断提示！）
  - 自动读取 index.html 中全部 data/*.js（含 66 卷与课程深化包 curriculum_pack_*.js）
  - 自动迁移旧版平铺 voices/abraham_*.mp3 至对应分片目录（零重复合成），仅增量补齐新增台词！
"""

import asyncio
import hashlib
import json
import os
import shutil
import subprocess
import sys

try:
    import edge_tts
except ImportError:
    print("❌ 请先安装 edge-tts：pip install edge-tts")
    sys.exit(1)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
VOICE_DIR = os.path.join(BASE_DIR, "voices")
MAP_JS_PATH = os.path.join(VOICE_DIR, "voice_map.js")

ABRAHAM_VOICE = "zh-CN-YunjianNeural"
ABRAHAM_RATE = "-10%"
ABRAHAM_PITCH = "-12Hz"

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

// Map: text -> Set of bucket names ("00_common" or "01_genesis", ...)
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


def build_existing_cache_index():
    """扫描 voices/ 下所有已有 MP3（含旧版平铺文件与已有子目录文件），按文件名索引以零成本复用！"""
    cache = {}
    if not os.path.isdir(VOICE_DIR):
        return cache
    for root, _, files in os.walk(VOICE_DIR):
        for fn in files:
            if fn.endswith(".mp3"):
                full = os.path.join(root, fn)
                if os.path.getsize(full) > 800 and fn not in cache:
                    cache[fn] = full
    return cache


sem = asyncio.Semaphore(10)
stats = {"reuse": 0, "ok": 0, "fail": 0}


async def synth_one(total, text, filepath):
    if os.path.exists(filepath) and os.path.getsize(filepath) > 800:
        stats["reuse"] += 1
        return
    async with sem:
        for attempt in range(1, 5):
            try:
                comm = edge_tts.Communicate(
                    text=text,
                    voice=ABRAHAM_VOICE,
                    rate=ABRAHAM_RATE,
                    pitch=ABRAHAM_PITCH
                )
                await comm.save(filepath)
                if os.path.exists(filepath) and os.path.getsize(filepath) > 500:
                    stats["ok"] += 1
                    done = stats["reuse"] + stats["ok"]
                    if stats["ok"] % 40 == 0 or done == total:
                        print(f"  🎙️ 进度：{done}/{total} (新合成 {stats['ok']} / 已复用 {stats['reuse']})", flush=True)
                    await asyncio.sleep(0.03)
                    return
            except Exception:
                await asyncio.sleep(0.8 * attempt)
        stats["fail"] += 1
        print(f"  ❌ 失败: {text[:32]}...", flush=True)


async def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    items = extract_all_lines()
    existing = build_existing_cache_index()
    print(f"📖 共提取 {len(items)} 条有效台词（本地已有 {len(existing)} 条可复用缓存），开始分目录整理与增量合成...", flush=True)

    voice_map = {}
    active_paths = set()
    tasks = []

    for text, bucket in items:
        h = hashlib.md5(text.encode("utf-8")).hexdigest()[:10]
        fname = f"abraham_{h}.mp3"
        bdir = os.path.join(VOICE_DIR, bucket)
        os.makedirs(bdir, exist_ok=True)
        fpath = os.path.join(bdir, fname)
        rel_path = f"voices/{bucket}/{fname}"

        # 若目标路径不存在，但本地缓存中已有相同 MD5 的音频，则直接迁移/复用！
        if not (os.path.exists(fpath) and os.path.getsize(fpath) > 800):
            if fname in existing and os.path.exists(existing[fname]):
                src = existing[fname]
                if os.path.abspath(src) != os.path.abspath(fpath):
                    shutil.copy2(src, fpath)

        voice_map[text] = rel_path
        active_paths.add(os.path.abspath(fpath))
        tasks.append(synth_one(len(items), text, fpath))

    await asyncio.gather(*tasks)

    # 清理不再使用的旧平铺文件及过时孤立 MP3，确保根目录整洁无截断
    removed = 0
    for root, dirs, files in os.walk(VOICE_DIR, topdown=False):
        for fn in files:
            if fn.endswith(".mp3"):
                full = os.path.abspath(os.path.join(root, fn))
                if full not in active_paths:
                    try:
                        os.remove(full)
                        removed += 1
                    except OSError:
                        pass
        if os.path.abspath(root) != os.path.abspath(VOICE_DIR):
            try:
                if not os.listdir(root):
                    os.rmdir(root)
            except OSError:
                pass

    # 只写入实际存在且非空的 MP3 映射
    valid_map = {}
    for text, rel in voice_map.items():
        full = os.path.join(BASE_DIR, rel.replace("/", os.sep))
        if os.path.exists(full) and os.path.getsize(full) > 500:
            valid_map[text] = rel

    with open(MAP_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// 自动生成的亚伯拉罕语音索引表（按圣经 66 卷分目录存储，供离线与网页直连播放）\n")
        f.write("const ABRAHAM_VOICE_MAP = ")
        json.dump(valid_map, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(
        f"✅ 完成！有效映射 {len(valid_map)}/{len(items)} 条"
        f"（新合成 {stats['ok']} / 复用 {stats['reuse']} / 失败 {stats['fail']} / 清理旧冗余 {removed} 个）",
        flush=True
    )


if __name__ == "__main__":
    asyncio.run(main())
