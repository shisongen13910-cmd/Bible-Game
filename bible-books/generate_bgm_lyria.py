#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《圣经故事宝库：书卷互动学院》AI 音乐生成脚本 (Lyria 3.5)
配置步骤：
  1. pip install -U google-genai
  2. setx GEMINI_API_KEY "你的 Google AI Studio API Key"（重启终端生效）
  3. python generate_bgm_lyria.py
生成成功后将在当前目录输出 bgm.mp3，刷新页面即可自动优先播放 Lyria 3.5 原创音乐！
"""

import base64
import os
import sys

try:
    from google import genai
except ImportError:
    print("❌ 请先运行：pip install -U google-genai")
    sys.exit(1)

PROMPT = (
    "Create a cozy, uplifting, whimsical instrumental soundtrack (around 90 seconds, gentle seamless loop feel, no vocals) "
    "for a sunlit children's Bible storybook library and interactive learning academy. "
    "Warm fingerpicked acoustic guitar, bright glockenspiel chimes, gentle oboe and flute melodies, "
    "soft pizzicato strings, and warm cello harmony in joyful G major at 104 BPM. "
    "Curious, inspiring, peaceful, child-friendly, and warm."
)

OUTPUT_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bgm.mp3")


def main():
    if not (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")):
        print("❌ 未检测到 GEMINI_API_KEY 环境变量！请先在系统环境变量或终端设置 GEMINI_API_KEY。")
        sys.exit(1)

    print("🎵 正在调用 Lyria 3.5 为《圣经故事宝库》生成专属配乐...")
    client = genai.Client()
    interaction = client.interactions.create(model="lyria-3.5", input=PROMPT)
    audio = interaction.output_audio
    if not audio or not audio.data:
        print("❌ 未收到音频数据，请确认 API Key 为付费层级并重试。")
        sys.exit(1)

    with open(OUTPUT_PATH, "wb") as f:
        f.write(base64.b64decode(audio.data))
    print(f"✅ Lyria 3.5 专属 BGM 生成成功：{OUTPUT_PATH}")


if __name__ == "__main__":
    main()
