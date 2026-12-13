#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣经故事宝库：书卷互动学院》亚伯拉罕真人级离线语音包生成脚本 (generate_abraham_voices.py)
严格沿用第 3 个游戏《天路同行》中【亚伯拉罕】专属声线：
  voice = "zh-CN-YunjianNeural", rate = "-10%", pitch = "-12Hz"
自动从 index.html + data/registry.js + data/book_*.js 提取全部书卷与故事台词，
生成 voices/*.mp3 与 voices/voice_map.js（MD5 去重 + 自动断点续传）
日后继续扩充新书卷/新故事后，只需再次运行本脚本即可自动增量补齐新增语音！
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

const baseDir = process.argv[1];
const ctx = { window: {} };
ctx.window = ctx;
vm.createContext(ctx);

// 读取 index.html 中引入的 data/*.js 顺序，确保和网页加载完全一致
const html = fs.readFileSync(path.join(baseDir, "index.html"), "utf8");
const scriptMatches = [...html.matchAll(/<script\s+src="(data\/[^"]+\.js)"/g)].map(m => m[1]);
if (!scriptMatches.length) {
  throw new Error("未在 index.html 中找到 data/*.js 脚本");
}
for (const rel of scriptMatches) {
  const code = fs.readFileSync(path.join(baseDir, rel), "utf8");
  vm.runInContext(code, ctx, { filename: rel });
}

const lines = new Set([
  "太棒啦！恭喜红队暂时领先！蓝队也非常努力，全班小朋友都是天父的好宝贝！",
  "太棒啦！恭喜蓝队暂时领先！红队也非常努力，全班小朋友都是天父的好宝贝！",
  "哇！红队和蓝队并列第一！全班小朋友都超级棒！",
  "没关系哦，再记一下这个好听的故事吧！",
  "过关啦！哇！万物各归其位，神看着一切所造的都甚好！",
  "过关啦！全部配对成功！真棒的记忆力！",
  "过关啦！完全正确！你把整个圣经故事的顺序记得清清楚楚！",
  "过关啦！火眼金睛大侦探！所有故事宝贝全部找齐啦！",
  "过关啦！哇！神大能地分开红海，所有小伙伴和小羊都走干地平安过海啦！",
  "过关啦！满满一篮香甜吗哪！谢谢天父每天赐给我们日用的饮食！",
  "过关啦！璀璨的伯利恒星光指引博士平安献上了黄金、乳香和没药！",
  "过关啦！哇！彼得定睛看着耶稣，稳稳当当地走过海面啦！",
  "过关啦！磐石上的小屋纹丝不动！听见耶稣的话又认真做到，生命最稳固！",
  "过关啦！太感人啦！四个朋友的爱心与信心，让好朋友平安见到耶稣、立刻站起来行走！",
  "过关啦！住了吧，静了吧！加利利海立刻风平浪静，绽放出美丽彩虹！",
  "过关啦！你就像好撒玛利亚人一样充满慈爱，旅人开开心心康复啦！",
  "过关啦！哇！六口石缸里的清水全都变成了最香甜的上好葡萄美酒！顺服耶稣真奇妙！",
  "过关啦！太神奇啦！大家都吃得饱饱的，而且还剩下整整 12 大篮子！",
  "过关啦！优美的竖琴赞美诗让扫罗王心里重新平安喜乐啦！",
  "过关啦！哇！大卫靠着万军之耶和华的名，用一颗光滑小石子就得胜啦！",
  "过关啦！所有大狮子都像大猫咪一样乖乖睡着啦！天天向神祷告真平安！"
]);

ctx.BIBLE_BOOKS.forEach(b => {
  b.stories.forEach(st => {
    st.pages.forEach((p, idx) => {
      lines.add(p.text);
      if (idx === st.pages.length - 1) {
        lines.add(`${p.text} 记住金句：${st.verse}`);
      }
    });
    if (st.game) {
      if (st.game.instruction) lines.add(st.game.instruction);
      if (st.game.winMsg) lines.add(`过关啦！${st.game.winMsg}`);
      if (Array.isArray(st.game.targets)) {
        st.game.targets.forEach(t => { if (t.tip) lines.add(t.tip); });
      }
      if (Array.isArray(st.game.steps)) {
        st.game.steps.forEach(s => { if (s.action) lines.add(s.action); });
      }
    }
    if (st.quizzes) {
      Object.values(st.quizzes).forEach(q => {
        if (q.q) lines.add(q.q);
      });
    }
    lines.add(`答对啦！真棒！${st.verse}`);
    lines.add(`没关系哦，再记一下这个好听的故事吧！${st.verse}`);
  });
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


sem = asyncio.Semaphore(8)
stats = {"skip": 0, "ok": 0, "fail": 0}


async def synth_one(idx, total, text, filepath):
    if os.path.exists(filepath) and os.path.getsize(filepath) > 800:
        stats["skip"] += 1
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
                    done = stats["skip"] + stats["ok"]
                    if done % 60 == 0 or done == total:
                        print(f"  🎙️ 进度：{done}/{total} (新合成 {stats['ok']} / 已缓存 {stats['skip']})", flush=True)
                    await asyncio.sleep(0.05)
                    return
            except Exception:
                await asyncio.sleep(0.9 * attempt)
        stats["fail"] += 1
        print(f"  ❌ 失败: {text[:28]}...", flush=True)


async def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    lines = extract_all_lines()
    print(f"📖 共提取 {len(lines)} 句故事与题库台词，开始用【亚伯拉罕声线】增量合成 MP3...", flush=True)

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

    print(f"✅ 游戏 5 亚伯拉罕语音包完成！总计 {len(lines)} 句（新生成 {stats['ok']}，跳过 {stats['skip']}，失败 {stats['fail']}）", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
