#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣灵果子大冒险》AI 音乐生成脚本 (Lyria 3.5)
用法：
1. pip install -U google-genai
2. 在环境变量中设置 GEMINI_API_KEY（例如：setx GEMINI_API_KEY "你的API_KEY"）
3. python generate_bgm_lyria.py
生成成功后会在当前目录保存 bgm.mp3，刷新游戏网页即可自动优先播放 AI 生成的 bgm.mp3！
"""

import base64
import os
import sys

try:
    from google import genai
except ImportError:
    print("❌ 未检测到 google-genai 库，请先运行：pip install -U google-genai")
    sys.exit(1)

PROMPT = (
    "Create a warm, cheerful, whimsical instrumental children's storybook background music track "
    "(around 90 seconds, seamless gentle loop feel, no vocals, no lyrics). "
    "Played with acoustic Celtic harp arpeggios, sparkling celesta music box, gentle wooden flute melody, "
    "warm pizzicato strings, and soft shaker percussion in bright C major at 96 BPM. "
    "Evokes a sunny hand-painted watercolor meadow, Noah's ark rainbow, playful lambs, and joyful Sunday School wonder. "
    "Cozy, soothing, uplifting, never loud or harsh."
)

OUTPUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bgm.mp3")


def main():
    if not (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")):
        print("❌ 未检测到 GEMINI_API_KEY 环境变量！")
        print('👉 请先在终端设置：setx GEMINI_API_KEY "你的Key"（或当前窗口 $env:GEMINI_API_KEY="你的Key"）')
        sys.exit(1)

    print("🎵 正在调用 Gemini Lyria 3.5 生成童话绘本风背景音乐，请稍候约 20~60 秒...")
    client = genai.Client()

    interaction = client.interactions.create(
        model="lyria-3.5",
        input=PROMPT,
    )

    audio = interaction.output_audio
    if not audio or not audio.data:
        print("❌ 未从模型返回音频数据，请检查账户层级（lyria-3.5 需付费层级）或稍后重试。")
        sys.exit(1)

    with open(OUTPUT_PATH, "wb") as f:
        f.write(base64.b64decode(audio.data))

    print(f"✅ AI 音乐生成成功！已保存至：{OUTPUT_PATH}")
    print("👉 刷新《圣灵果子大冒险》网页即可自动播放这首 AI 原创 BGM！")


if __name__ == "__main__":
    main()
