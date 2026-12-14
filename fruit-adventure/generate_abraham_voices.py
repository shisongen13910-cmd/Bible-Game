#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣灵果子大冒险》多角色真人级离线语音包生成脚本 (generate_abraham_voices.py)
支持 4 套高表现力主日学角色音色：
  - abraham : 👴 亚伯拉罕（浑厚慈祥长者男声 zh-CN-YunjianNeural, -10%, -12Hz）
  - maria   : 🌸 玛利亚（温柔知性小姐姐，参考秋天音色 zh-CN-XiaoxiaoNeural, -6%, -1Hz）
  - david   : 🎸 大卫（阳光活力大哥哥 zh-CN-YunxiNeural, -3%, +1Hz）
  - esther  : 🦋 以斯帖（灵动卡通绘本姐姐 zh-CN-XiaoyiNeural, -3%, +2Hz）
全自动将经文章节编号（如 2:8、13:34）规范化为“2章8节”“13章34节”再合成，
并对 MD5(规范后读音文本) 自动缓存复用与清理旧冗余！
"""

import argparse
import asyncio
import hashlib
import json
import os
import re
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
        "greeting": "平安！我是亚伯拉罕爷爷，让我们一起踏上圣灵果子大冒险吧！",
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
        "greeting": "哈喽小伙伴！我是大卫哥哥，让我们带着满满的勇气和喜乐一起出发吧！",
    },
    "esther": {
        "label": "以斯帖（灵动姐姐）",
        "dir_name": "voices_esther",
        "prefix": "esther",
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "-3%",
        "pitch": "+2Hz",
        "greeting": "大家好呀！我是以斯帖姐姐，快来一起打开精彩闪亮的圣经绘本吧！",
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


async def build_role(role_id: str, base_lines: list):
    cfg = VOICE_PROFILES[role_id]
    vdir = os.path.join(BASE_DIR, cfg["dir_name"])
    os.makedirs(vdir, exist_ok=True)
    map_path = os.path.join(vdir, "voice_map.js")

    lines = list(dict.fromkeys(base_lines + [cfg["greeting"]]))
    sem = asyncio.Semaphore(10)
    stats = {"skip": 0, "ok": 0, "fail": 0}

    async def synth_one(total, spoken_text, filepath):
        if os.path.exists(filepath) and os.path.getsize(filepath) > 800:
            stats["skip"] += 1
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
                        done = stats["skip"] + stats["ok"]
                        if done % 30 == 0 or done == total:
                            print(f"  🎙️ [{role_id}] 进度：{done}/{total} (新合成 {stats['ok']} / 缓存 {stats['skip']})", flush=True)
                        await asyncio.sleep(0.03)
                        return
                except Exception:
                    await asyncio.sleep(0.8 * attempt)
            stats["fail"] += 1
            print(f"  ❌ [{role_id}] 失败: {spoken_text[:28]}...", flush=True)

    print(f"\n📖 游戏 4 · [{cfg['label']}] 共 {len(lines)} 条台词，开始合成 MP3...", flush=True)
    voice_map = {}
    active_files = set()
    tasks = []
    for raw_text in lines:
        spoken = normalize_scripture_speech(raw_text)
        h = hashlib.md5(spoken.encode("utf-8")).hexdigest()[:10]
        fname = f"{cfg['prefix']}_{h}.mp3"
        fpath = os.path.join(vdir, fname)
        rel = f"{cfg['dir_name']}/{fname}"
        voice_map[raw_text] = rel
        active_files.add(os.path.abspath(fpath))
        tasks.append(synth_one(len(lines), spoken, fpath))

    await asyncio.gather(*tasks)

    # 清理不再使用的旧音频（如旧版“2比8”发音文件）
    removed = 0
    for fn in os.listdir(vdir):
        if fn.endswith(".mp3"):
            full = os.path.abspath(os.path.join(vdir, fn))
            if full not in active_files:
                try:
                    os.remove(full)
                    removed += 1
                except OSError:
                    pass

    valid_map = {
        k: v for k, v in voice_map.items()
        if os.path.exists(os.path.join(BASE_DIR, v.replace("/", os.sep)))
    }

    with open(map_path, "w", encoding="utf-8") as f:
        f.write(f"// 自动生成的【{cfg['label']}】离线语音索引表（经文已规范为X章Y节读法）\n")
        f.write("window.FA_VOICE_MAPS = window.FA_VOICE_MAPS || {};\n")
        f.write(f"window.FA_VOICE_MAPS[{json.dumps(role_id)}] = ")
        json.dump(valid_map, f, ensure_ascii=False, indent=2)
        f.write(";\n")
        if role_id == "abraham":
            f.write("const ABRAHAM_VOICE_MAP = window.FA_VOICE_MAPS.abraham;\n")

    print(
        f"✅ 游戏 4 [{cfg['label']}] 完成：{len(valid_map)}/{len(lines)} 条"
        f"（新合成 {stats['ok']} / 跳过 {stats['skip']} / 失败 {stats['fail']} / 清理旧文件 {removed}）",
        flush=True
    )


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="all", help="abraham | maria | david | esther | all")
    args = parser.parse_args()

    base_lines = extract_all_lines()
    roles = list(VOICE_PROFILES.keys()) if args.voice == "all" else [v.strip() for v in args.voice.split(",") if v.strip()]
    for role in roles:
        if role not in VOICE_PROFILES:
            raise ValueError(f"Unknown voice role: {role}")
        await build_role(role, base_lines)


if __name__ == "__main__":
    asyncio.run(main())
