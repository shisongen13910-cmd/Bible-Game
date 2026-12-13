#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣灵果子大冒险》亚伯拉罕真人级离线语音包生成脚本 (generate_abraham_voices.py)
严格沿用第 3 个游戏《天路同行》中【亚伯拉罕】专属声线：
  voice = "zh-CN-YunjianNeural", rate = "-10%", pitch = "-12Hz"
自动提取 data.js 中全部台词并生成 voices/*.mp3 与 voices/voice_map.js（支持断点续传）
"""

import asyncio
import hashlib
import json
import os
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
const ctx = {};
vm.createContext(ctx);
const dataCode = fs.readFileSync(path.join(process.argv[1], "data.js"), "utf8").replace(/^const /gm, "var ");
vm.runInContext(dataCode, ctx);

const lines = new Set([
  "哇！回到彩虹天国门啦！获得额外星星，还可以自由选一颗你最喜欢的圣灵果子！",
  "找到三个发光小宝箱啦！快点开一个看看里面有什么礼物吧！",
  "太棒啦！打开神秘小宝箱，收获了满满的圣灵果子和星星！",
  "太棒啦！恭喜集齐圣灵果子夺冠啦！每个小朋友都很棒，愿天父天天赐福大家！"
]);

ctx.BIBLE_STORIES.forEach(s => {
  lines.add(`答对啦！${s.shortStory}`);
  lines.add(`没关系哦！${s.shortStory}`);
  lines.add(`${s.title}。${s.shortStory}`);
  Object.values(s.questions).forEach(q => {
    lines.add(`${s.title}。${q.prompt}`);
  });
});

ctx.FRUIT_SCENARIOS.forEach(sc => {
  const f = ctx.SPIRIT_FRUITS.find(x => x.id === sc.fruitId);
  lines.add(`${f.name}小剧场：${sc.prompt}`);
  sc.choices.forEach(ch => {
    if (ch.isGood) lines.add(`${ch.reply} ${f.verse}`);
    else lines.add(ch.reply);
  });
  const goodReply = sc.choices.find(c => c.isGood)?.reply || "";
  lines.add(`${f.name}：${sc.title}。${f.verse} ${goodReply}`);
});

ctx.SPIRIT_FRUITS.forEach(f => {
  lines.add(`好棒！点亮了${f.name}果子！${f.verse}`);
});

ctx.MIRACLE_EVENTS.forEach(ev => {
  lines.add(`恩典奇遇！${ev.title}！${ev.desc}`);
});

ctx.CLASSROOM_CHALLENGES.forEach(ch => {
  lines.add(`课堂欢乐互动！${ch.task}`);
});

process.stdout.write(JSON.stringify([...lines]));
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


sem = asyncio.Semaphore(4)
stats = {"skip": 0, "ok": 0, "fail": 0}


async def synth_one(idx, total, text, filepath):
    if os.path.exists(filepath) and os.path.getsize(filepath) > 800:
        stats["skip"] += 1
        return
    async with sem:
        for attempt in range(1, 4):
            try:
                comm = edge_tts.Communicate(
                    text=text,
                    voice=ABRAHAM_VOICE,
                    rate=ABRAHAM_RATE,
                    pitch=ABRAHAM_PITCH
                )
                await comm.save(filepath)
                stats["ok"] += 1
                done = stats["skip"] + stats["ok"]
                if done % 15 == 0 or done == total:
                    print(f"  🎙️ 进度：{done}/{total}")
                await asyncio.sleep(0.1)
                return
            except Exception as e:
                await asyncio.sleep(0.8 * attempt)
        stats["fail"] += 1
        print(f"  ❌ 失败: {text[:24]}...")


async def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    lines = extract_all_lines()
    print(f"📖 共提取 {len(lines)} 句游戏台词，开始用【亚伯拉罕声线】合成 MP3...")

    voice_map = {}
    tasks = []
    for idx, text in enumerate(lines):
        h = hashlib.md5(text.encode("utf-8")).hexdigest()[:10]
        fname = f"abraham_{h}.mp3"
        fpath = os.path.join(VOICE_DIR, fname)
        voice_map[text] = f"voices/{fname}"
        tasks.append(synth_one(idx, len(lines), text, fpath))

    await asyncio.gather(*tasks)

    with open(MAP_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// 自动生成的亚伯拉罕语音索引表（供离线直连播放）\n")
        f.write("const ABRAHAM_VOICE_MAP = ")
        json.dump(voice_map, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(f"✅ 游戏 4 亚伯拉罕语音包完成！总计 {len(lines)} 句（新生成 {stats['ok']}，跳过 {stats['skip']}，失败 {stats['fail']}）")


if __name__ == "__main__":
    asyncio.run(main())
