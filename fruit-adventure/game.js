/**
 * 《圣灵果子大冒险》核心游戏引擎 (game.js)
 * 支持：主日学课堂投屏多人分组 / 单人 AI 陪玩 / 全龄混班难度 / 全语音朗读 / 八音盒背景乐 / 绘本图鉴
 */

// ==================== 一、全局状态 ====================

const STORAGE_UNLOCK_KEY = "fruit_adventure_unlocked_v1";
const FA_VOICE_ROLE_KEY = "fruit_adventure_voice_role_v1";

const FA_VOICE_ROLES = {
  abraham: {
    id: "abraham",
    icon: "👴",
    name: "亚伯拉罕",
    greeting: "平安！我是亚伯拉罕爷爷，让我们一起踏上圣灵果子大冒险吧！",
    fallbackPref: ["yunjian", "yunyang", "kangkang", "danny", "yunxi", "wanlung"],
    fallbackAvoid: ["huihui", "yaoyao", "xiaoxiao", "xiaoyi", "hsiaochen", "ting-ting"],
    pitch: 0.66,
    rate: 0.86
  },
  maria: {
    id: "maria",
    icon: "🌸",
    name: "玛利亚",
    greeting: "你好呀，我是玛利亚姐姐，今天由我温柔地陪你一起听圣经好故事吧！",
    fallbackPref: ["xiaoxiao", "hsiaochen", "ting-ting", "meijia", "yaoyao", "huihui"],
    fallbackAvoid: ["yunjian", "yunyang", "kangkang", "danny", "yunxi"],
    pitch: 1.04,
    rate: 0.92
  },
  david: {
    id: "david",
    icon: "🎸",
    name: "大卫",
    greeting: "哈喽小伙伴！我是大卫哥哥，让我们带着满满的勇气和喜乐一起出发吧！",
    fallbackPref: ["yunxi", "yunyang", "yunjian", "kangkang", "wanlung"],
    fallbackAvoid: ["huihui", "yaoyao", "xiaoxiao", "xiaoyi", "hsiaochen"],
    pitch: 1.02,
    rate: 0.96
  },
  esther: {
    id: "esther",
    icon: "🦋",
    name: "以斯帖",
    greeting: "大家好呀！我是以斯帖姐姐，快来一起打开精彩闪亮的圣经绘本吧！",
    fallbackPref: ["xiaoyi", "xiaoxiao", "hsiaochen", "ting-ting", "yaoyao"],
    fallbackAvoid: ["yunjian", "yunyang", "kangkang", "danny"],
    pitch: 1.1,
    rate: 0.96
  }
};

const state = {
  config: {
    playMode: "classroom", // "classroom" | "solo"
    teamCount: 4,
    goalFruits: 5,         // 5 (快玩) | 9 (完整)
    difficulty: "mixed",   // "mixed" | "sprout" | "grow" | "hero"
    enableClassroomCards: true,
    slots: [
      { name: "红苹果队", isAI: false, heroId: "david" },
      { name: "蓝天鸽队", isAI: false, heroId: "noah" },
      { name: "向日葵队", isAI: false, heroId: "esther" },
      { name: "小橄榄队", isAI: false, heroId: "daniel" }
    ]
  },
  phase: "LOBBY", // "LOBBY" | "STARTING" | "READY" | "ROLLING" | "MOVING" | "MODAL" | "VICTORY"
  sessionId: 0,
  round: 1,
  currentTeamIdx: 0,
  teams: [],
  pendingExtraRoll: false,
  lastEarnedBadge: null, // { teamIdx, fruitId }
  voiceEnabled: true,
  voiceRole: "abraham",
  bgmEnabled: true,
  currentSpeechText: "",
  teacherPreview: false,
  galleryTab: "stories",
  unlocked: {
    stories: [],
    fruits: []
  },
  bags: {
    stories: [],
    fruits: [],
    miracles: [],
    classroom: []
  }
};

// ==================== 二、音频引擎（柔和八音盒 BGM + 欢快童趣音效 + 语音朗读） ====================

let audioCtx = null;
let bgmInterval = null;
let bgmStep = 0;

let activeVoiceAudio = null;
let sharedVoiceAudioEl = null;

function getSharedFaVoiceAudio() {
  if (!sharedVoiceAudioEl) {
    sharedVoiceAudioEl = new Audio();
    sharedVoiceAudioEl.preload = "auto";
    sharedVoiceAudioEl.setAttribute("playsinline", "true");
  }
  return sharedVoiceAudioEl;
}

function isVoiceCurrentlySpeaking() {
  const mp3Playing = Boolean(activeVoiceAudio && !activeVoiceAudio.paused && !activeVoiceAudio.ended);
  const ttsPlaying = Boolean("speechSynthesis" in window && window.speechSynthesis.speaking);
  return mp3Playing || ttsPlaying;
}

// 音频 BGM 控制器：优先加载实际部署的 bgm.wav -> 次选 bgm.mp3 -> 兜底 Web Audio 八音盒（修复 iPad Safari 首次触碰激活）
const bgmPlayer = {
  audio: null,
  sources: ["bgm.wav", "bgm.mp3"],
  sourceIdx: 0,
  readyFile: false,
  useFallbackSynth: false,
  baseVolume: 0.42,
  duckTimer: null
};

function initBgmAudioElement() {
  if (bgmPlayer.audio || bgmPlayer.useFallbackSynth) return;

  const trySource = (idx) => {
    if (idx >= bgmPlayer.sources.length) {
      bgmPlayer.useFallbackSynth = true;
      if (state.bgmEnabled && state.phase !== "LOBBY") startFallbackMusicBox();
      return;
    }
    bgmPlayer.sourceIdx = idx;
    const el = new Audio(bgmPlayer.sources[idx]);
    el.loop = true;
    el.preload = "auto";
    el.volume = bgmPlayer.baseVolume;

    el.addEventListener("canplaythrough", () => {
      bgmPlayer.readyFile = true;
    }, { once: true });

    el.addEventListener("error", () => {
      if (bgmPlayer.audio === el) {
        bgmPlayer.audio = null;
        trySource(idx + 1);
      }
    }, { once: true });

    bgmPlayer.audio = el;
    if (state.bgmEnabled && state.phase !== "LOBBY") {
      el.play().catch(() => {});
    }
  };

  trySource(0);

  if (!bgmPlayer.duckTimer) {
    bgmPlayer.duckTimer = setInterval(() => {
      if (!bgmPlayer.audio || bgmPlayer.useFallbackSynth) return;
      if (!state.bgmEnabled || state.phase === "LOBBY") return;

      const target = isVoiceCurrentlySpeaking() ? bgmPlayer.baseVolume * 0.22 : bgmPlayer.baseVolume;
      const diff = target - bgmPlayer.audio.volume;
      if (Math.abs(diff) > 0.01) {
        bgmPlayer.audio.volume = Math.max(0, Math.min(1, bgmPlayer.audio.volume + diff * 0.25));
      } else {
        bgmPlayer.audio.volume = target;
      }
    }, 100);
  }
}

// C 大调柔和童话五声音阶八音盒旋律（温柔治愈、久听不烦）
const MUSICBOX_MELODY = [
  523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99, 659.25, 0,      587.33, 0,
  659.25, 783.99, 1046.5, 880.00, 783.99, 659.25, 587.33, 659.25,
  523.25, 659.25, 587.33, 392.00, 523.25, 0,      0,      0
];
const MUSICBOX_BASS = [
  261.63, 0, 0, 0, 220.00, 0, 0, 0,
  174.61, 0, 0, 0, 196.00, 0, 0, 0,
  261.63, 0, 0, 0, 220.00, 0, 0, 0,
  174.61, 0, 196.00, 0, 261.63, 0, 0, 0
];

function getAudioCtx() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playTone(freq, delay, duration, volume = 0.07, type = "sine") {
  const ctx = getAudioCtx();
  if (!ctx || !freq) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0008, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch (e) {}
}

function playSfx(kind) {
  if (!state.voiceEnabled && !state.bgmEnabled) return;
  if (kind === "dice") {
    [0, 0.07, 0.14, 0.22, 0.31].forEach((d, i) => {
      playTone(340 + i * 70 + Math.random() * 60, d, 0.07, 0.08, "triangle");
    });
  } else if (kind === "hop") {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } catch (e) {}
  } else if (kind === "fruit") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, i * 0.07, 0.38, 0.085, "triangle");
    });
  } else if (kind === "star") {
    playTone(880, 0, 0.16, 0.06, "sine");
    playTone(1174.66, 0.08, 0.28, 0.07, "triangle");
  } else if (kind === "gentle") {
    playTone(440, 0, 0.2, 0.055, "sine");
    playTone(392, 0.13, 0.28, 0.055, "sine");
  } else if (kind === "victory") {
    const notes = [
      { f: 523.25, t: 0, d: 0.2 },
      { f: 659.25, t: 0.14, d: 0.2 },
      { f: 783.99, t: 0.28, d: 0.2 },
      { f: 1046.5, t: 0.44, d: 0.55 },
      { f: 783.99, t: 0.62, d: 0.22 },
      { f: 1046.5, t: 0.80, d: 0.9 }
    ];
    notes.forEach(n => playTone(n.f, n.t, n.d, 0.095, "triangle"));
  }
}

function startGentleBgm() {
  if (!state.bgmEnabled) return;
  initBgmAudioElement();
  if (bgmPlayer.useFallbackSynth) {
    startFallbackMusicBox();
    return;
  }
  if (bgmPlayer.audio) {
    bgmPlayer.audio.volume = bgmPlayer.baseVolume;
    bgmPlayer.audio.play().catch(() => {});
  }
}

function startFallbackMusicBox() {
  if (bgmInterval) return;
  bgmInterval = setInterval(() => {
    if (!state.bgmEnabled || state.phase === "LOBBY") return;
    const duck = isVoiceCurrentlySpeaking() ? 0.22 : 1.0;

    const note = MUSICBOX_MELODY[bgmStep % MUSICBOX_MELODY.length];
    const bass = MUSICBOX_BASS[bgmStep % MUSICBOX_BASS.length];
    if (note > 0) playTone(note, 0, 0.52, 0.026 * duck * (bgmPlayer.baseVolume / 0.42), "sine");
    if (bass > 0) playTone(bass, 0, 1.15, 0.02 * duck * (bgmPlayer.baseVolume / 0.42), "triangle");
    bgmStep++;
  }, 420);
}

function pauseGentleBgm() {
  if (bgmPlayer.audio) {
    try { bgmPlayer.audio.pause(); } catch (e) {}
  }
  if (bgmInterval) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
}

function setBgmVolume(val) {
  const v = Math.max(0, Math.min(1, parseFloat(val)));
  bgmPlayer.baseVolume = v;
  const btn = document.getElementById("btn-toggle-bgm");
  const pct = document.getElementById("bgm-vol-pct");
  if (pct) pct.textContent = `${Math.round(v * 100)}%`;

  if (v === 0) {
    state.bgmEnabled = false;
    pauseGentleBgm();
    if (btn) btn.textContent = "🔕";
  } else {
    if (!state.bgmEnabled) {
      state.bgmEnabled = true;
      startGentleBgm();
    }
    if (bgmPlayer.audio) {
      bgmPlayer.audio.volume = isVoiceCurrentlySpeaking() ? v * 0.22 : v;
    }
    if (btn) btn.textContent = v < 0.4 ? "🎶" : "🎵";
  }
}

function injectBgmVolumePopover() {
  const btn = document.getElementById("btn-toggle-bgm");
  if (!btn || document.getElementById("bgm-vol-wrap")) return;

  const style = document.createElement("style");
  style.textContent = `
    .bgm-vol-wrap { position: relative; display: inline-flex; align-items: center; }
    .bgm-vol-pop {
      position: absolute; top: calc(100% + 8px); right: 0;
      background: #fffdf7; border: 2.5px solid #e5d2ab; border-radius: 16px;
      padding: 8px 12px; display: flex; align-items: center; gap: 8px;
      box-shadow: 0 10px 24px rgba(102, 71, 30, 0.22);
      opacity: 0; visibility: hidden; pointer-events: none; transition: all 0.16s ease; z-index: 400; white-space: nowrap;
    }
    .bgm-vol-pop::before { content: ""; position: absolute; top: -10px; left: 0; right: 0; height: 10px; }
    .bgm-vol-wrap:hover .bgm-vol-pop { opacity: 1; visibility: visible; pointer-events: auto; }
    .bgm-vol-range { width: 90px; accent-color: #f5a623; cursor: pointer; }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.id = "bgm-vol-wrap";
  wrap.className = "bgm-vol-wrap";
  btn.parentNode.insertBefore(wrap, btn);
  wrap.appendChild(btn);

  const pop = document.createElement("div");
  pop.className = "bgm-vol-pop";
  pop.innerHTML = `
    <span style="font-size:0.78rem;font-weight:800;color:#6b431e;">音乐</span>
    <input type="range" id="bgm-vol-range" class="bgm-vol-range" min="0" max="1" step="0.02" value="${bgmPlayer.baseVolume}" />
    <span id="bgm-vol-pct" style="font-size:0.78rem;font-weight:800;color:#b45309;min-width:34px;text-align:right;">${Math.round(bgmPlayer.baseVolume * 100)}%</span>
  `;
  wrap.appendChild(pop);
  document.getElementById("bgm-vol-range").addEventListener("input", (e) => setBgmVolume(e.target.value));
}

// 将经文章节编号（如 2:8、13:34、5:22-23）规范化为自然中文“X章Y节”读法
function normalizeScriptureSpeech(text) {
  if (!text) return "";
  return String(text)
    .replace(/(\d+)\s*[:：]\s*(\d+)\s*[-—–~～]\s*(\d+)\s*[:：]\s*(\d+)/g, "$1章$2节到$3章$4节")
    .replace(/(\d+)\s*[:：]\s*(\d+)\s*[-—–~～]\s*(\d+)/g, "$1章$2到$3节")
    .replace(/(\d+)\s*[:：]\s*(\d+)\s*[,，、]\s*(\d+)/g, "$1章$2节和第$3节")
    .replace(/(\d+)\s*[:：]\s*(\d+)/g, "$1章$2节")
    .replace(/(节)\s*\/\s*(\d+章)/g, "$1和$2")
    .replace(/(\d+)\s*[-—–~～]\s*(\d+)\s*章/g, "$1到$2章")
    .replace(/([\u4e00-\u9fff》」])\s+(\d+章)/g, "$1$2")
    .replace(/([\u4e00-\u9fff》」])\s+(\d+到\d+章)/g, "$1$2");
}

function getFaVoiceMap(roleId) {
  if (window.FA_VOICE_MAPS && window.FA_VOICE_MAPS[roleId]) return window.FA_VOICE_MAPS[roleId];
  if (roleId === "abraham" && typeof ABRAHAM_VOICE_MAP !== "undefined") return ABRAHAM_VOICE_MAP;
  return null;
}

function pickRoleFallbackVoice(roleId = state.voiceRole) {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices().filter(
    v => v.lang && (v.lang.toLowerCase().includes("zh") || v.lang.toLowerCase().includes("cmn"))
  );
  if (voices.length === 0) return null;
  const cfg = FA_VOICE_ROLES[roleId] || FA_VOICE_ROLES.abraham;

  for (const kw of cfg.fallbackPref) {
    const found = voices.find(v => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  const nonAvoid = voices.find(v => !cfg.fallbackAvoid.some(k => v.name.toLowerCase().includes(k)));
  return nonAvoid || voices[0];
}

function speakWithRoleFallback(text, roleId = state.voiceRole) {
  const spoken = normalizeScriptureSpeech(text);
  if (!state.voiceEnabled || !spoken || !("speechSynthesis" in window)) return;
  const cfg = FA_VOICE_ROLES[roleId] || FA_VOICE_ROLES.abraham;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(spoken);
    const voice = pickRoleFallbackVoice(roleId);
    utter.lang = voice ? voice.lang : "zh-CN";
    if (voice) utter.voice = voice;
    utter.pitch = cfg.pitch;
    utter.rate = cfg.rate;
    window.speechSynthesis.speak(utter);
  } catch (e) {}
}

function speakText(text) {
  state.currentSpeechText = text || "";
  stopSpeaking();
  if (!state.voiceEnabled || !text) return;

  const roleId = state.voiceRole || "abraham";
  const vmap = getFaVoiceMap(roleId);
  const mp3Path = vmap ? (vmap[text] || vmap[normalizeScriptureSpeech(text)]) : null;
  if (mp3Path) {
    try {
      const audio = getSharedFaVoiceAudio();
      activeVoiceAudio = audio;
      audio.onended = () => { if (activeVoiceAudio === audio) activeVoiceAudio = null; };
      audio.onerror = () => {
        if (activeVoiceAudio === audio) activeVoiceAudio = null;
        speakWithRoleFallback(text, roleId);
      };
      audio.src = mp3Path;
      audio.currentTime = 0;
      const p = audio.play();
      if (p !== undefined) {
        p.catch(() => {
          if (activeVoiceAudio === audio) activeVoiceAudio = null;
          speakWithRoleFallback(text, roleId);
        });
      }
      return;
    } catch (e) {}
  }

  speakWithRoleFallback(text, roleId);
}

function stopSpeaking() {
  if (activeVoiceAudio) {
    try {
      activeVoiceAudio.onended = null;
      activeVoiceAudio.onerror = null;
      activeVoiceAudio.pause();
      activeVoiceAudio.currentTime = 0;
    } catch (e) {}
    activeVoiceAudio = null;
  }
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => { pickRoleFallbackVoice(); };
}

function syncFaVoicePickers() {
  const cfg = FA_VOICE_ROLES[state.voiceRole] || FA_VOICE_ROLES.abraham;
  document.querySelectorAll(".fa-vp-wrap").forEach(wrap => {
    const ico = wrap.querySelector(".fa-vp-ico");
    const name = wrap.querySelector(".fa-vp-name");
    if (ico) ico.textContent = cfg.icon;
    if (name) name.textContent = cfg.name;
    wrap.querySelectorAll(".fa-vp-opt").forEach(opt => {
      opt.classList.toggle("active", opt.dataset.voice === cfg.id);
    });
  });
}

function initVoiceRoleSelectors() {
  try {
    const saved = localStorage.getItem(FA_VOICE_ROLE_KEY);
    if (saved && FA_VOICE_ROLES[saved]) state.voiceRole = saved;
  } catch (e) {}
  syncFaVoicePickers();

  const wraps = [...document.querySelectorAll(".fa-vp-wrap")];
  const closeAll = () => {
    wraps.forEach(w => {
      w.classList.remove("open");
      const m = w.querySelector(".fa-vp-menu");
      const t = w.querySelector(".fa-vp-trigger");
      if (m) m.classList.add("hidden");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  };

  wraps.forEach(wrap => {
    const trigger = wrap.querySelector(".fa-vp-trigger");
    const menu = wrap.querySelector(".fa-vp-menu");
    if (!trigger || !menu) return;
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains("hidden");
      closeAll();
      if (willOpen) {
        menu.classList.remove("hidden");
        wrap.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
    wrap.querySelectorAll(".fa-vp-opt").forEach(opt => {
      opt.addEventListener("click", () => {
        const roleId = opt.dataset.voice;
        closeAll();
        if (!FA_VOICE_ROLES[roleId]) return;
        state.voiceRole = roleId;
        try { localStorage.setItem(FA_VOICE_ROLE_KEY, roleId); } catch (err) {}
        syncFaVoicePickers();
        if (!state.voiceEnabled) {
          state.voiceEnabled = true;
          const vBtn = document.getElementById("btn-toggle-voice");
          if (vBtn) vBtn.textContent = "🔊";
        }
        playSfx("hop");
        speakText(FA_VOICE_ROLES[roleId].greeting);
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!wraps.some(w => w.contains(e.target))) closeAll();
  });
}

// ==================== 三、礼花粒子庆祝系统 ====================

let confettiParticles = [];
let confettiAnimId = null;

function launchConfetti(count = 90) {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899", "#fde047"];

  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 5.2,
      vy: 2.8 + Math.random() * 4.5,
      size: 7 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 12,
      life: 140 + Math.random() * 80
    });
  }

  if (!confettiAnimId) animateConfetti();
}

function animateConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiParticles = confettiParticles.filter(p => p.life > 0 && p.y < canvas.height + 40);
  confettiParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.rot += p.vrot;
    p.life--;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
    ctx.restore();
  });

  if (confettiParticles.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// ==================== 四、洗牌防重与图鉴解锁持久化 ====================

function loadUnlockedGallery() {
  try {
    const raw = localStorage.getItem(STORAGE_UNLOCK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.stories)) state.unlocked.stories = parsed.stories;
      if (Array.isArray(parsed.fruits)) state.unlocked.fruits = parsed.fruits;
    }
  } catch (e) {}
}

function saveUnlockedGallery() {
  try {
    localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify(state.unlocked));
  } catch (e) {}
}

function unlockStoryCard(storyId) {
  if (!state.unlocked.stories.includes(storyId)) {
    state.unlocked.stories.push(storyId);
    saveUnlockedGallery();
  }
}

function unlockFruitCard(fruitId) {
  if (!state.unlocked.fruits.includes(fruitId)) {
    state.unlocked.fruits.push(fruitId);
    saveUnlockedGallery();
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawNextStory() {
  if (state.bags.stories.length === 0) {
    // 优先将 5 张高清 AI 水彩故事卡打乱排在前面，让开局第一眼即见惊艳画作，再衔接其余 7 张
    const realArtStories = shuffleArray(BIBLE_STORIES.filter(s => s.hasRealArt));
    const svgArtStories = shuffleArray(BIBLE_STORIES.filter(s => !s.hasRealArt));
    state.bags.stories = [...realArtStories, ...svgArtStories];
  }
  return state.bags.stories.shift();
}

function drawNextFruitScenario(team) {
  // 优先抽当前小队尚未点亮的圣灵果子情景，让成长体验更顺畅
  const uncollected = FRUIT_SCENARIOS.filter(sc => !team.fruits.includes(sc.fruitId));
  if (uncollected.length > 0) {
    const pool = uncollected.filter(sc => !state.bags.fruits.includes(sc.fruitId));
    const pickPool = pool.length > 0 ? pool : uncollected;
    const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
    state.bags.fruits.push(chosen.fruitId);
    if (state.bags.fruits.length > 6) state.bags.fruits.shift();
    return chosen;
  }
  return FRUIT_SCENARIOS[Math.floor(Math.random() * FRUIT_SCENARIOS.length)];
}

function drawNextMiracle() {
  if (state.bags.miracles.length === 0) {
    state.bags.miracles = shuffleArray(MIRACLE_EVENTS);
  }
  return state.bags.miracles.shift();
}

function drawNextClassroomChallenge() {
  if (state.bags.classroom.length === 0) {
    state.bags.classroom = shuffleArray(CLASSROOM_CHALLENGES);
  }
  return state.bags.classroom.shift();
}

// ==================== 五、初始化与大厅交互 ====================

document.addEventListener("DOMContentLoaded", () => {
  loadUnlockedGallery();
  initVoiceRoleSelectors();
  initLobbyControls();
  initGlobalControls();
  renderLobbyTeamSlots();
});

function initLobbyControls() {
  // 1. 游玩方式预设（课堂多人 vs 单人冒险）
  const modeBtns = document.querySelectorAll("#play-mode-group .mode-card");
  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      modeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.mode;
      state.config.playMode = mode;

      const classroomCheckbox = document.getElementById("toggle-classroom-cards");
      if (mode === "solo") {
        state.config.enableClassroomCards = false;
        classroomCheckbox.checked = false;
        state.config.slots[0].name = "小小冒险家";
        state.config.slots[0].isAI = false;
        for (let i = 1; i < 4; i++) {
          const hero = CHIBI_HEROES[i];
          state.config.slots[i].name = `${hero.name}伙伴`;
          state.config.slots[i].isAI = true;
        }
      } else {
        state.config.enableClassroomCards = true;
        classroomCheckbox.checked = true;
        for (let i = 0; i < 4; i++) {
          state.config.slots[i].name = TEAM_DEFAULT_NAMES[i];
          state.config.slots[i].isAI = false;
        }
      }
      renderLobbyTeamSlots();
    });
  });

  // 2. 小队数量
  const countBtns = document.querySelectorAll("#team-count-group .chip-btn");
  countBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      countBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.config.teamCount = parseInt(btn.dataset.count, 10);
      renderLobbyTeamSlots();
    });
  });

  // 3. 胜利目标
  const goalBtns = document.querySelectorAll("#goal-group .chip-btn");
  goalBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      goalBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.config.goalFruits = parseInt(btn.dataset.goal, 10);
    });
  });

  // 4. 难度档位
  const diffBtns = document.querySelectorAll("#difficulty-group .chip-btn");
  diffBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      diffBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.config.difficulty = btn.dataset.diff;
    });
  });

  // 5. 课堂互动格开关
  document.getElementById("toggle-classroom-cards").addEventListener("change", (e) => {
    state.config.enableClassroomCards = e.target.checked;
  });

  // 6. 开始冒险
  document.getElementById("btn-start-adventure").addEventListener("click", startNewAdventure);
}

function renderLobbyTeamSlots() {
  const container = document.getElementById("team-slots-container");
  container.innerHTML = "";

  for (let i = 0; i < state.config.teamCount; i++) {
    const slot = state.config.slots[i];
    const hero = CHIBI_HEROES.find(h => h.id === slot.heroId) || CHIBI_HEROES[i];
    const teamColor = TEAM_DEFAULT_COLORS[i];

    const card = document.createElement("div");
    card.className = "team-slot-card";
    card.style.borderColor = teamColor;
    card.innerHTML = `
      <div class="slot-top-row">
        <span class="slot-dot" style="background:${teamColor};"></span>
        <input type="text" class="slot-name-input" value="${slot.name}" maxlength="12" data-idx="${i}" />
        <select class="slot-type-select" data-idx="${i}">
          <option value="human" ${!slot.isAI ? "selected" : ""}>小朋友</option>
          <option value="ai" ${slot.isAI ? "selected" : ""}>电脑伙伴</option>
        </select>
      </div>
      <div class="slot-hero-row">
        <img class="slot-avatar-img" id="slot-img-${i}" src="${hero.img}" alt="${hero.name}" style="border-color:${teamColor};" />
        <div class="slot-hero-controls">
          <select class="slot-hero-select" data-idx="${i}">
            ${CHIBI_HEROES.map(h => `
              <option value="${h.id}" ${h.id === hero.id ? "selected" : ""}>${h.name} · ${h.title}</option>
            `).join("")}
          </select>
          <div class="slot-perk-pill" id="slot-perk-${i}">${hero.perkTag}</div>
        </div>
      </div>
    `;
    container.appendChild(card);
  }

  container.querySelectorAll(".slot-name-input").forEach(inp => {
    inp.addEventListener("input", (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      state.config.slots[idx].name = e.target.value.trim() || TEAM_DEFAULT_NAMES[idx];
    });
  });

  container.querySelectorAll(".slot-type-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      state.config.slots[idx].isAI = e.target.value === "ai";
    });
  });

  container.querySelectorAll(".slot-hero-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      const newHeroId = e.target.value;
      state.config.slots[idx].heroId = newHeroId;
      const hero = CHIBI_HEROES.find(h => h.id === newHeroId);
      if (hero) {
        const imgEl = document.getElementById(`slot-img-${idx}`);
        const perkEl = document.getElementById(`slot-perk-${idx}`);
        if (imgEl) imgEl.src = hero.img;
        if (perkEl) perkEl.textContent = hero.perkTag;
      }
    });
  });
}

function initGlobalControls() {
  document.getElementById("btn-roll-dice").addEventListener("click", handleManualRoll);
  document.getElementById("dice-visual").addEventListener("click", handleManualRoll);

  // 空格键快捷掷骰子（方便主日学老师用键盘/翻页笔操控投影大屏）
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && state.phase === "READY") {
      const activeTeam = state.teams[state.currentTeamIdx];
      if (activeTeam && !activeTeam.isAI) {
        e.preventDefault();
        handleManualRoll();
      }
    }
  });

  document.getElementById("btn-back-lobby").addEventListener("click", () => {
    stopSpeaking();
    pauseGentleBgm();
    state.sessionId += 1;
    state.phase = "LOBBY";
    document.getElementById("game-stage").classList.add("hidden");
    document.getElementById("lobby-screen").classList.remove("hidden");
  });

  // 语音开关
  document.getElementById("btn-toggle-voice").addEventListener("click", (e) => {
    state.voiceEnabled = !state.voiceEnabled;
    e.currentTarget.textContent = state.voiceEnabled ? "🔊" : "🔇";
    if (!state.voiceEnabled) stopSpeaking();
  });

  // 音乐开关 + 悬停音量滑块
  injectBgmVolumePopover();
  document.getElementById("btn-toggle-bgm").addEventListener("click", (e) => {
    state.bgmEnabled = !state.bgmEnabled;
    e.currentTarget.textContent = state.bgmEnabled ? "🎵" : "🔕";
    if (state.bgmEnabled) startGentleBgm();
    else pauseGentleBgm();
  });

  // 重听按钮
  document.getElementById("btn-speak-again").addEventListener("click", () => {
    if (state.currentSpeechText) speakText(state.currentSpeechText);
  });

  // 玩法说明
  const openRules = () => document.getElementById("modal-rules").classList.remove("hidden");
  document.getElementById("btn-lobby-rules").addEventListener("click", openRules);
  document.getElementById("btn-open-rules").addEventListener("click", openRules);
  document.getElementById("btn-close-rules").addEventListener("click", () => {
    document.getElementById("modal-rules").classList.add("hidden");
  });

  // 绘本图鉴
  const openGallery = () => {
    renderGalleryGrid();
    document.getElementById("modal-gallery").classList.remove("hidden");
  };
  document.getElementById("btn-lobby-gallery").addEventListener("click", openGallery);
  document.getElementById("btn-open-gallery").addEventListener("click", openGallery);
  document.getElementById("btn-victory-gallery").addEventListener("click", openGallery);
  document.getElementById("btn-close-gallery").addEventListener("click", () => {
    document.getElementById("modal-gallery").classList.add("hidden");
  });

  document.getElementById("toggle-teacher-preview").addEventListener("change", (e) => {
    state.teacherPreview = e.target.checked;
    renderGalleryGrid();
  });

  document.querySelectorAll(".gallery-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".gallery-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      state.galleryTab = tab.dataset.tab;
      renderGalleryGrid();
    });
  });

  document.getElementById("btn-close-gv").addEventListener("click", () => {
    stopSpeaking();
    document.getElementById("modal-gallery-viewer").classList.add("hidden");
  });

  // 再来一局
  document.getElementById("btn-play-again").addEventListener("click", () => {
    stopSpeaking();
    pauseGentleBgm();
    state.sessionId += 1;
    document.getElementById("modal-victory").classList.add("hidden");
    document.getElementById("game-stage").classList.add("hidden");
    document.getElementById("lobby-screen").classList.remove("hidden");
    state.phase = "LOBBY";
  });
}

// ==================== 六、开始新冒险与棋盘渲染 ====================

function startNewAdventure() {
  getAudioCtx();
  state.sessionId += 1;
  state.phase = "STARTING";
  if (state.bgmEnabled) startGentleBgm();

  state.teams = [];
  for (let i = 0; i < state.config.teamCount; i++) {
    const slot = state.config.slots[i];
    const hero = CHIBI_HEROES.find(h => h.id === slot.heroId) || CHIBI_HEROES[i];
    state.teams.push({
      index: i,
      name: slot.name,
      isAI: slot.isAI,
      heroId: hero.id,
      heroName: hero.name,
      heroImg: hero.img,
      heroCheer: hero.cheer,
      color: TEAM_DEFAULT_COLORS[i],
      position: 0,
      fruits: [],
      stars: hero.id === "esther" ? 2 : 0
    });
  }

  state.round = 1;
  state.currentTeamIdx = 0;
  state.pendingExtraRoll = false;
  state.lastEarnedBadge = null;
  state.bags = { stories: [], fruits: [], miracles: [], classroom: [] };

  document.getElementById("lobby-screen").classList.add("hidden");
  document.getElementById("game-stage").classList.remove("hidden");
  document.getElementById("hud-goal-pill").textContent = `🏆 目标：先集齐 ${state.config.goalFruits} 颗圣灵果子`;
  document.getElementById("legend-classroom-tag").textContent = state.config.enableClassroomCards ? "🎵 互动" : "🎁 宝箱";

  renderBoardNodes();
  renderBoardTokens();
  renderTeamsSidePanels();
  beginTurn();
}

function renderBoardNodes() {
  const layer = document.getElementById("board-tiles-layer");
  layer.innerHTML = "";

  BOARD_PATH_TILES.forEach(tile => {
    const el = document.createElement("div");
    el.id = `path-node-${tile.index}`;
    el.className = `path-node type-${tile.type}`;
    el.style.left = `${tile.x}%`;
    el.style.top = `${tile.y}%`;
    el.title = `${tile.name}`;

    const displayIcon = (tile.type === "classroom" && !state.config.enableClassroomCards) ? "🎁" : tile.icon;
    el.innerHTML = `
      <span class="node-icon">${displayIcon}</span>
      <span class="node-num">${tile.index === 0 ? "起点" : tile.index}</span>
    `;
    layer.appendChild(el);
  });
}

function renderBoardTokens() {
  const layer = document.getElementById("board-tokens-layer");
  layer.innerHTML = "";

  state.teams.forEach(team => {
    const tok = document.createElement("div");
    tok.id = `map-token-${team.index}`;
    tok.className = "map-token";
    tok.title = `${team.name}（${team.heroName}）`;
    tok.innerHTML = `
      <span class="token-turn-pointer">▼</span>
      <div class="token-avatar-ring" style="border-color:${team.color};">
        <img src="${team.heroImg}" alt="${team.heroName}" />
      </div>
      <span class="token-team-tag" style="background:${team.color};">${team.index + 1}</span>
    `;
    layer.appendChild(tok);
  });
  updateAllTokenPositions();
}

function updateAllTokenPositions(hoppingTeamIdx = -1) {
  // 按棋子直径比例自动排成防重叠队形（1人居中、2人并排、3人三角、4人2x2），绝不挤成一团！
  const groups = {};
  state.teams.forEach(t => {
    if (!groups[t.position]) groups[t.position] = [];
    groups[t.position].push(t);
  });

  const gridFactors = {
    1: [{ x: 0, y: -0.15 }],
    2: [{ x: -0.68, y: -0.1 }, { x: 0.68, y: -0.1 }],
    3: [{ x: 0, y: -0.68 }, { x: -0.68, y: 0.45 }, { x: 0.68, y: 0.45 }],
    4: [{ x: -0.7, y: -0.64 }, { x: 0.7, y: -0.64 }, { x: -0.7, y: 0.58 }, { x: 0.7, y: 0.58 }]
  };

  Object.values(groups).forEach(list => {
    const factors = gridFactors[list.length] || gridFactors[4];
    list.forEach((team, orderIdx) => {
      const node = BOARD_PATH_TILES[team.position];
      const tok = document.getElementById(`map-token-${team.index}`);
      if (!tok || !node) return;

      const f = factors[orderIdx] || { x: 0, y: 0 };
      tok.style.left = `${node.x}%`;
      tok.style.top = `${node.y}%`;
      tok.style.setProperty("--ox", `calc(var(--tok-size) * ${f.x})`);
      tok.style.setProperty("--oy", `calc(var(--tok-size) * ${f.y})`);

      if (team.index === state.currentTeamIdx) {
        tok.classList.add("active-token");
      } else {
        tok.classList.remove("active-token");
      }

      if (team.index === hoppingTeamIdx) {
        tok.classList.remove("hopping");
        void tok.offsetWidth;
        tok.classList.add("hopping");
      }
    });
  });

  // 高亮当前玩家所在踏脚石
  document.querySelectorAll(".path-node.highlight-active").forEach(n => n.classList.remove("highlight-active"));
  const activeTeam = state.teams[state.currentTeamIdx];
  if (activeTeam) {
    const curNode = document.getElementById(`path-node-${activeTeam.position}`);
    if (curNode) curNode.classList.add("highlight-active");
  }
}

function renderTeamsSidePanels() {
  const leftCol = document.getElementById("left-teams-col");
  const rightCol = document.getElementById("right-teams-col");
  leftCol.innerHTML = "";
  rightCol.innerHTML = "";

  state.teams.forEach((team, idx) => {
    const card = document.createElement("div");
    card.className = `team-hud-card ${idx === state.currentTeamIdx ? "active-turn" : ""}`;
    card.style.borderColor = idx === state.currentTeamIdx ? team.color : "#e5d2ab";

    const fruitsHtml = SPIRIT_FRUITS.map(f => {
      const hasIt = team.fruits.includes(f.id);
      const isFresh =
        state.lastEarnedBadge &&
        state.lastEarnedBadge.teamIdx === idx &&
        state.lastEarnedBadge.fruitId === f.id;
      return `
        <div class="fruit-badge-slot ${hasIt ? "collected" : ""} ${isFresh ? "just-earned" : ""}"
             style="${hasIt ? `background:${f.bg};border-color:${f.color};` : ""}"
             title="${f.name}：${f.verse}">
          <span class="fb-emoji">${f.emoji}</span>
          <span class="fb-name">${f.name}</span>
        </div>
      `;
    }).join("");

    card.innerHTML = `
      <div class="team-hud-header">
        <img class="team-hud-avatar" src="${team.heroImg}" alt="${team.heroName}" style="border-color:${team.color};" />
        <div class="team-hud-meta">
          <div class="team-hud-name" style="color:${team.color};">${team.name}${team.isAI ? " 🤖" : ""}</div>
          <div class="team-hud-hero">${team.heroName}</div>
        </div>
        <span class="team-stars-badge">⭐ ${team.stars}</span>
      </div>
      <div class="team-progress-line">
        <span>🌳 圣灵果子</span>
        <span style="color:${team.color};">${team.fruits.length} / ${state.config.goalFruits} 颗</span>
      </div>
      <div class="fruits-basket-grid">${fruitsHtml}</div>
    `;

    if (idx % 2 === 0) leftCol.appendChild(card);
    else rightCol.appendChild(card);
  });

  state.lastEarnedBadge = null;
}

function setLiveBubble(msg) {
  const el = document.getElementById("map-live-bubble");
  if (el) el.textContent = msg;
}

function updateTopTurnHeader() {
  const team = state.teams[state.currentTeamIdx];
  document.getElementById("hud-round-pill").textContent = `第 ${state.round} 回合`;
  document.getElementById("hud-turn-avatar").src = team.heroImg;
  const nameEl = document.getElementById("hud-turn-name");
  nameEl.textContent = team.name;
  nameEl.style.color = team.color;
  document.getElementById("hud-turn-banner").style.borderColor = team.color;
}

// ==================== 七、回合推进与大骰子动画 ====================

function beginTurn() {
  if (state.phase === "VICTORY" || state.phase === "LOBBY") return;

  const sid = state.sessionId;
  const team = state.teams[state.currentTeamIdx];
  state.phase = "READY";
  updateTopTurnHeader();
  renderTeamsSidePanels();
  updateAllTokenPositions();

  const rollBtn = document.getElementById("btn-roll-dice");
  if (team.isAI) {
    rollBtn.disabled = true;
    rollBtn.textContent = `🤖 ${team.name} 准备掷骰子...`;
    setLiveBubble(`🤖 轮到【${team.name}】的 ${team.heroName} 出发啦！`);
    setTimeout(() => {
      if (sid !== state.sessionId) return;
      if (state.phase === "READY") executeDiceRoll();
    }, 850);
  } else {
    rollBtn.disabled = false;
    rollBtn.textContent = `🎲 ${team.name} 掷大骰子！(空格)`;
    setLiveBubble(`✨ 轮到【${team.name}】啦！点击大骰子出发吧！`);
  }
}

function handleManualRoll() {
  if (state.phase !== "READY") return;
  const team = state.teams[state.currentTeamIdx];
  if (team.isAI) return;
  executeDiceRoll();
}

function executeDiceRoll() {
  if (state.phase !== "READY") return;
  const sid = state.sessionId;
  state.phase = "ROLLING";
  const rollBtn = document.getElementById("btn-roll-dice");
  rollBtn.disabled = true;

  const diceEl = document.getElementById("dice-visual");
  const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  diceEl.classList.add("rolling");
  playSfx("dice");

  let ticks = 0;
  const animTimer = setInterval(() => {
    if (sid !== state.sessionId) {
      clearInterval(animTimer);
      diceEl.classList.remove("rolling");
      return;
    }
    diceEl.textContent = faces[Math.floor(Math.random() * 6)];
    ticks++;
    if (ticks >= 8) {
      clearInterval(animTimer);
      diceEl.classList.remove("rolling");
      const rollVal = Math.floor(Math.random() * 6) + 1;
      diceEl.textContent = faces[rollVal - 1];

      const team = state.teams[state.currentTeamIdx];
      setLiveBubble(`🎲 【${team.name}】掷出了 ${rollVal} 点！蹦蹦跳跳前进 ${rollVal} 步！`);
      state.phase = "MOVING";
      moveTeamSteps(team, rollVal, () => onTeamLanded(team), sid);
    }
  }, 70);
}

function moveTeamSteps(team, remaining, onDone, sid = state.sessionId) {
  if (sid !== state.sessionId) return;
  if (remaining <= 0) {
    onDone();
    return;
  }

  team.position = (team.position + 1) % BOARD_PATH_TILES.length;
  playSfx("hop");
  updateAllTokenPositions(team.index);

  // 经过或抵达起点彩虹天国门（如果还有步数说明是经过）
  if (team.position === 0 && remaining > 1) {
    const bonusStars = team.heroId === "daniel" ? 3 : 1;
    team.stars += bonusStars;
    playSfx("star");
    renderTeamsSidePanels();
    setLiveBubble(`🌈 【${team.name}】走过彩虹天国门！收获 +${bonusStars} 颗信心星星！`);
  }

  setTimeout(() => {
    if (sid !== state.sessionId) return;
    moveTeamSteps(team, remaining - 1, onDone, sid);
  }, 340);
}

// ==================== 八、果子奖励与落点绘本事件 ====================

function awardFruitToTeam(team, preferredFruitId = null) {
  let granted = null;

  if (preferredFruitId && !team.fruits.includes(preferredFruitId)) {
    granted = SPIRIT_FRUITS.find(f => f.id === preferredFruitId);
  } else {
    const missing = SPIRIT_FRUITS.filter(f => !team.fruits.includes(f.id));
    if (missing.length > 0) {
      granted = missing[Math.floor(Math.random() * missing.length)];
    }
  }

  if (granted) {
    team.fruits.push(granted.id);
    unlockFruitCard(granted.id);
    state.lastEarnedBadge = { teamIdx: team.index, fruitId: granted.id };
    playSfx("fruit");
    launchConfetti(42);
    renderTeamsSidePanels();
    return granted;
  } else {
    team.stars += 2;
    playSfx("star");
    renderTeamsSidePanels();
    return null;
  }
}

function onTeamLanded(team) {
  const tile = BOARD_PATH_TILES[team.position];
  setLiveBubble(`📍 【${team.name}】来到了【${tile.name}】！`);

  if (team.isAI) {
    handleAITileEvent(team, tile);
    return;
  }

  if (tile.type === "start") {
    handleStartTile(team);
  } else if (tile.type === "story") {
    openBibleStoryModal(team);
  } else if (tile.type === "fruit") {
    openFruitScenarioModal(team);
  } else if (tile.type === "miracle") {
    openMiracleModal(team);
  } else if (tile.type === "classroom") {
    if (state.config.enableClassroomCards) {
      openClassroomModal(team);
    } else {
      openTreasureBoxModal(team);
    }
  }
}

// --- 1. 起点：彩虹天国门 ---
function handleStartTile(team) {
  const bonusStars = team.heroId === "daniel" ? 3 : 1;
  team.stars += bonusStars;
  renderTeamsSidePanels();
  speakText("哇！回到彩虹天国门啦！获得额外星星，还可以自由选一颗你最喜欢的圣灵果子！");
  openFruitPickerModal(team, `🌈 回到彩虹天国门！奖励 +${bonusStars}⭐，再任选 1 颗果子！`, () => {
    finishCurrentTurn();
  });
}

// --- 2. 圣经画卷格（看图猜故事） ---
function getQuestionForDifficulty(story) {
  let diffKey = state.config.difficulty;
  if (diffKey === "mixed") {
    const keys = ["sprout", "grow", "hero"];
    diffKey = keys[Math.floor(Math.random() * keys.length)];
  }
  const diffLabels = { sprout: "🌱 萌芽看图题", grow: "🌿 成长故事题", hero: "🌟 精兵进阶题" };
  return {
    q: story.questions[diffKey] || story.questions.grow,
    diffLabel: diffLabels[diffKey]
  };
}

function openBibleStoryModal(team) {
  state.phase = "MODAL";
  const story = drawNextStory();
  unlockStoryCard(story.id);

  const { q, diffLabel } = getQuestionForDifficulty(story);
  // 打乱三个选项顺序，避免正确答案总在第一个
  const indexedOpts = shuffleArray(q.options.map((opt, idx) => ({ ...opt, isAnswer: idx === q.answer })));

  const modal = document.getElementById("modal-storybook");
  const badge = document.getElementById("sb-tag-badge");
  badge.className = "sb-tag-badge";
  badge.textContent = `📖 圣经画卷 · ${diffLabel}`;

  document.getElementById("sb-title").textContent = `${story.title}（${story.ref}）`;
  document.getElementById("sb-art-stage").innerHTML = renderStorybookArtHTML(story.img, story.title);
  document.getElementById("sb-prompt-text").textContent = q.prompt;

  const feedbackBox = document.getElementById("sb-feedback-box");
  feedbackBox.classList.add("hidden");
  feedbackBox.classList.remove("gentle-encourage");

  const continueBtn = document.getElementById("btn-sb-continue");
  continueBtn.classList.add("hidden");

  const area = document.getElementById("sb-interaction-area");
  area.className = "sb-interaction-area cols-3";
  area.innerHTML = "";

  indexedOpts.forEach(opt => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "big-choice-btn";
    btn.innerHTML = `
      <span class="bc-icon">${opt.icon}</span>
      <span class="bc-text">${opt.text}</span>
    `;
    btn.addEventListener("click", () => {
      area.querySelectorAll(".big-choice-btn").forEach((b, bIdx) => {
        b.disabled = true;
        if (indexedOpts[bIdx].isAnswer) b.classList.add("is-correct");
      });

      feedbackBox.classList.remove("hidden");
      if (opt.isAnswer) {
        const fruit = awardFruitToTeam(team);
        const starGain = team.heroId === "david" ? 2 : 1;
        team.stars += starGain;
        renderTeamsSidePanels();

        const verseSuffix = story.verse ? ` 📖 金句：「${story.verse}」—— ${story.verseRef || story.ref}` : "";
        document.getElementById("sb-feedback-title").textContent = "🎉 答对啦！真聪明！";
        document.getElementById("sb-feedback-desc").textContent = `${story.shortStory}${verseSuffix}`;
        document.getElementById("sb-feedback-reward").textContent = fruit
          ? `🎁 收获圣灵果子：${fruit.emoji}【${fruit.name}】 + ⭐×${starGain}${team.heroId === "david" ? "（小大卫祝福加成！）" : ""}`
          : `🎁 收获 ⭐×${starGain + 2} 信心星星！`;
        speakText(`答对啦！${story.shortStory}`);
      } else {
        btn.classList.add("is-wrong");
        feedbackBox.classList.add("gentle-encourage");
        team.stars += 1;
        playSfx("gentle");
        renderTeamsSidePanels();

        const verseSuffix = story.verse ? ` 📖 金句：「${story.verse}」—— ${story.verseRef || story.ref}` : "";
        document.getElementById("sb-feedback-title").textContent = "💛 没关系，听听这个好听的故事吧！";
        document.getElementById("sb-feedback-desc").textContent = `${story.shortStory}${verseSuffix}`;
        document.getElementById("sb-feedback-reward").textContent = "⭐ 勇敢尝试奖励：+1 颗鼓励小星星！";
        speakText(`没关系哦！${story.shortStory}`);
      }

      continueBtn.classList.remove("hidden");
      continueBtn.textContent = "✨ 开心继续冒险！";
      continueBtn.onclick = () => {
        stopSpeaking();
        modal.classList.add("hidden");
        finishCurrentTurn();
      };
    });
    area.appendChild(btn);
  });

  modal.classList.remove("hidden");
  speakText(`${story.title}。${q.prompt}`);
}

// --- 3. 圣灵果子品格情景格 ---
function openFruitScenarioModal(team) {
  state.phase = "MODAL";
  const sc = drawNextFruitScenario(team);
  const fruitInfo = SPIRIT_FRUITS.find(f => f.id === sc.fruitId);
  unlockFruitCard(sc.fruitId);

  const choices = shuffleArray(sc.choices);

  const modal = document.getElementById("modal-storybook");
  const badge = document.getElementById("sb-tag-badge");
  badge.className = "sb-tag-badge tag-fruit";
  badge.textContent = `${fruitInfo.emoji} 圣灵果子 · ${fruitInfo.name}`;

  document.getElementById("sb-title").textContent = sc.title;
  document.getElementById("sb-art-stage").innerHTML = renderStorybookArtHTML(sc.img, sc.title);
  document.getElementById("sb-prompt-text").textContent = sc.prompt;

  const feedbackBox = document.getElementById("sb-feedback-box");
  feedbackBox.classList.add("hidden");
  feedbackBox.classList.remove("gentle-encourage");

  const continueBtn = document.getElementById("btn-sb-continue");
  continueBtn.classList.add("hidden");

  const area = document.getElementById("sb-interaction-area");
  area.className = "sb-interaction-area cols-2";
  area.innerHTML = "";

  choices.forEach(ch => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "big-choice-btn";
    btn.innerHTML = `
      <span class="bc-icon">${ch.icon}</span>
      <span class="bc-text">${ch.text}</span>
    `;
    btn.addEventListener("click", () => {
      area.querySelectorAll(".big-choice-btn").forEach((b, bIdx) => {
        b.disabled = true;
        if (choices[bIdx].isGood) b.classList.add("is-correct");
      });

      feedbackBox.classList.remove("hidden");
      if (ch.isGood) {
        const granted = awardFruitToTeam(team, sc.fruitId);
        const starGain = team.heroId === "ruth" ? 2 : 1;
        team.stars += starGain;
        renderTeamsSidePanels();

        document.getElementById("sb-feedback-title").textContent = `${fruitInfo.emoji} 真有爱心！点亮【${fruitInfo.name}】！`;
        document.getElementById("sb-feedback-desc").textContent = `${ch.reply} 金句小贴士：${fruitInfo.verse}`;
        document.getElementById("sb-feedback-reward").textContent = granted
          ? `🎁 结出圣灵果子：${granted.emoji}【${granted.name}】 + ⭐×${starGain}${team.heroId === "ruth" ? "（小路得祝福加成！）" : ""}`
          : `🎁 收获 ⭐×${starGain + 2} 信心星星！`;
        speakText(`${ch.reply} ${fruitInfo.verse}`);
      } else {
        btn.classList.add("is-wrong");
        feedbackBox.classList.add("gentle-encourage");
        team.stars += 1;
        playSfx("gentle");
        renderTeamsSidePanels();

        document.getElementById("sb-feedback-title").textContent = "💛 想想怎样更有爱心呢？";
        document.getElementById("sb-feedback-desc").textContent = `${ch.reply} 记住哦：${fruitInfo.verse}`;
        document.getElementById("sb-feedback-reward").textContent = "⭐ 学习成长奖励：+1 颗小星星！";
        speakText(ch.reply);
      }

      continueBtn.classList.remove("hidden");
      continueBtn.textContent = "✨ 记住啦，继续前进！";
      continueBtn.onclick = () => {
        stopSpeaking();
        modal.classList.add("hidden");
        finishCurrentTurn();
      };
    });
    area.appendChild(btn);
  });

  modal.classList.remove("hidden");
  speakText(`${fruitInfo.name}小剧场：${sc.prompt}`);
}

// --- 4. 恩典奇遇格 ---
function openMiracleModal(team) {
  state.phase = "MODAL";
  const ev = drawNextMiracle();
  const noahBonus = team.heroId === "noah" ? 1 : 0;

  const modal = document.getElementById("modal-storybook");
  const badge = document.getElementById("sb-tag-badge");
  badge.className = "sb-tag-badge tag-miracle";
  badge.textContent = "🌈 恩典奇遇时刻";

  document.getElementById("sb-title").textContent = ev.title;
  document.getElementById("sb-art-stage").innerHTML = renderStorybookArtHTML(ev.img, ev.title);
  document.getElementById("sb-prompt-text").textContent = ev.desc + (noahBonus ? "（🕊️ 小挪亚额外 +1⭐！）" : "");

  document.getElementById("sb-feedback-box").classList.add("hidden");
  const area = document.getElementById("sb-interaction-area");
  area.className = "sb-interaction-area cols-1";
  area.innerHTML = "";

  const continueBtn = document.getElementById("btn-sb-continue");
  continueBtn.classList.remove("hidden");
  continueBtn.textContent = "🌈 欢喜领受恩典！";

  continueBtn.onclick = () => {
    stopSpeaking();
    modal.classList.add("hidden");
    if (noahBonus) team.stars += noahBonus;

    if (ev.actionType === "rainbow_blessing") {
      state.teams.forEach(t => { t.stars += 1; });
      const f = awardFruitToTeam(team);
      setLiveBubble(`🌈 彩虹盟约！全员 +1⭐，【${team.name}】获得${f ? f.emoji + f.name : "双倍星星"}！`);
      finishCurrentTurn();
    } else if (ev.actionType === "share_blessing") {
      const f1 = awardFruitToTeam(team);
      const others = state.teams.filter(t => t.index !== team.index);
      if (others.length > 0) {
        others.sort((a, b) => a.fruits.length - b.fruits.length);
        const friend = others[0];
        awardFruitToTeam(friend);
        setLiveBubble(`🍞🐟 五饼二鱼大分享！【${team.name}】和【${friend.name}】各得 1 颗果子！`);
      } else {
        setLiveBubble(`🍞🐟 五饼二鱼大分享！【${team.name}】收获${f1 ? f1.emoji + f1.name : "星星"}！`);
      }
      finishCurrentTurn();
    } else if (ev.actionType === "jump_forward") {
      team.stars += 2;
      renderTeamsSidePanels();
      setLiveBubble(`🌊 红海奇迹！【${team.name}】+2⭐ 并欢呼着往前飞跃 2 步！`);
      moveTeamSteps(team, 2, () => finishCurrentTurn());
    } else if (ev.actionType === "pick_any_fruit") {
      openFruitPickerModal(team, "🐑 好牧人夸奖你！快任选 1 颗圣灵果子！", () => finishCurrentTurn());
    } else if (ev.actionType === "extra_roll") {
      team.stars += 1;
      state.pendingExtraRoll = true;
      playSfx("star");
      renderTeamsSidePanels();
      setLiveBubble(`🎵 大卫的欢呼竖琴！【${team.name}】获得【立刻再掷一次大骰子】！`);
      finishCurrentTurn();
    } else if (ev.actionType === "whale_gift") {
      team.stars += 2;
      const f = awardFruitToTeam(team);
      setLiveBubble(`🐋 快乐蓝鲸送祝福！【${team.name}】+2⭐ 并获得${f ? f.emoji + f.name : "额外星星"}！`);
      finishCurrentTurn();
    }
  };

  modal.classList.remove("hidden");
  speakText(`恩典奇遇！${ev.title}！${ev.desc}`);
}

// --- 5. 课堂欢乐互动格 ---
function openClassroomModal(team) {
  state.phase = "MODAL";
  const ch = drawNextClassroomChallenge();

  const modal = document.getElementById("modal-storybook");
  const badge = document.getElementById("sb-tag-badge");
  badge.className = "sb-tag-badge tag-classroom";
  badge.textContent = "🎵 课堂欢乐互动";

  document.getElementById("sb-title").textContent = ch.title;
  document.getElementById("sb-art-stage").innerHTML = renderStorybookArtHTML(ch.img, ch.title);
  document.getElementById("sb-prompt-text").textContent = ch.task;

  const feedbackBox = document.getElementById("sb-feedback-box");
  feedbackBox.classList.remove("hidden");
  feedbackBox.classList.remove("gentle-encourage");
  document.getElementById("sb-feedback-title").textContent = `👏 邀请【${team.name}】全员一起完成！`;
  document.getElementById("sb-feedback-desc").textContent = ch.rewardHint;
  document.getElementById("sb-feedback-reward").textContent = "";

  const area = document.getElementById("sb-interaction-area");
  area.className = "sb-interaction-area cols-1";
  area.innerHTML = "";

  const continueBtn = document.getElementById("btn-sb-continue");
  continueBtn.classList.remove("hidden");
  continueBtn.textContent = "✅ 我们完成啦！领圣灵果子！";

  continueBtn.onclick = () => {
    stopSpeaking();
    modal.classList.add("hidden");
    const f = awardFruitToTeam(team);
    const starGain = team.heroId === "miriam" ? 2 : 1;
    team.stars += starGain;
    renderTeamsSidePanels();
    setLiveBubble(`🎵 【${team.name}】互动超棒！收获${f ? f.emoji + f.name : ""} + ⭐×${starGain}！`);
    finishCurrentTurn();
  };

  modal.classList.remove("hidden");
  speakText(`课堂欢乐互动！${ch.task}`);
}

// --- 6. 单人模式：绘本小宝箱（3 选 1 翻惊喜） ---
function openTreasureBoxModal(team) {
  state.phase = "MODAL";
  const modal = document.getElementById("modal-storybook");
  const badge = document.getElementById("sb-tag-badge");
  badge.className = "sb-tag-badge tag-classroom";
  badge.textContent = "🎁 神秘绘本宝箱";

  document.getElementById("sb-title").textContent = "选一个发光小宝箱吧！";
  document.getElementById("sb-art-stage").innerHTML = renderStorybookArtHTML("story_creation.jpg", "绘本宝箱");
  document.getElementById("sb-prompt-text").textContent = "三个小宝箱里藏着天父准备的惊喜礼物，快点开一个看看吧！";

  const feedbackBox = document.getElementById("sb-feedback-box");
  feedbackBox.classList.add("hidden");
  feedbackBox.classList.remove("gentle-encourage");
  const continueBtn = document.getElementById("btn-sb-continue");
  continueBtn.classList.add("hidden");

  const prizes = shuffleArray([
    { label: "1 颗圣灵果子 + 1 颗星星", type: "fruit_star" },
    { label: "1 颗圣灵果子 + 2 颗星星", type: "fruit_2star" },
    { label: "自由任选 1 颗圣灵果子！", type: "pick_fruit" }
  ]);

  const area = document.getElementById("sb-interaction-area");
  area.className = "sb-interaction-area cols-3";
  area.innerHTML = "";

  const boxNames = ["金色小宝箱", "彩虹小宝箱", "星星小宝箱"];
  prizes.forEach((prize, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "treasure-box-btn";
    btn.innerHTML = `
      <span class="tb-icon">🎁</span>
      <span class="tb-label">${boxNames[idx]}</span>
    `;
    btn.addEventListener("click", () => {
      area.querySelectorAll(".treasure-box-btn").forEach((b, bi) => {
        b.disabled = true;
        b.querySelector(".tb-icon").textContent = bi === idx ? "🎊" : "📦";
      });

      const miriamBonus = team.heroId === "miriam" ? 1 : 0;
      if (prize.type === "pick_fruit") {
        team.stars += miriamBonus;
        modal.classList.add("hidden");
        openFruitPickerModal(team, "🎊 抽中大奖啦！自由任选 1 颗圣灵果子！", () => finishCurrentTurn());
        return;
      }

      const f = awardFruitToTeam(team);
      const stars = (prize.type === "fruit_2star" ? 2 : 1) + miriamBonus;
      team.stars += stars;
      renderTeamsSidePanels();

      feedbackBox.classList.remove("hidden");
      document.getElementById("sb-feedback-title").textContent = "🎉 哇！打开惊喜啦！";
      document.getElementById("sb-feedback-desc").textContent = team.heroCheer;
      document.getElementById("sb-feedback-reward").textContent = `🎁 获得：${f ? `${f.emoji}【${f.name}】 + ` : ""}⭐×${stars}`;
      speakText("太棒啦！打开神秘小宝箱，收获了满满的圣灵果子和星星！");

      continueBtn.classList.remove("hidden");
      continueBtn.textContent = "✨ 开心收下！";
      continueBtn.onclick = () => {
        stopSpeaking();
        modal.classList.add("hidden");
        finishCurrentTurn();
      };
    });
    area.appendChild(btn);
  });

  modal.classList.remove("hidden");
  speakText("找到三个发光小宝箱啦！快点开一个看看里面有什么礼物吧！");
}

// --- 自由挑选圣灵果子弹窗 ---
function openFruitPickerModal(team, titleText, onDone) {
  const missing = SPIRIT_FRUITS.filter(f => !team.fruits.includes(f.id));
  if (missing.length === 0) {
    team.stars += 2;
    renderTeamsSidePanels();
    onDone();
    return;
  }

  state.phase = "MODAL";
  const modal = document.getElementById("modal-pick-fruit");
  document.getElementById("pick-fruit-title").textContent = titleText;
  const grid = document.getElementById("pick-fruit-grid");
  grid.innerHTML = "";

  SPIRIT_FRUITS.forEach(f => {
    const owned = team.fruits.includes(f.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pick-fruit-btn";
    btn.disabled = owned;
    btn.style.borderColor = owned ? "#ddd" : f.color;
    btn.style.background = owned ? "#f3f1ec" : f.bg;
    btn.innerHTML = `
      <span class="pf-emoji">${f.emoji}</span>
      <span class="pf-name">${f.name}</span>
      <small>${owned ? "已点亮" : "点击摘取"}</small>
    `;
    btn.addEventListener("click", () => {
      modal.classList.add("hidden");
      awardFruitToTeam(team, f.id);
      setLiveBubble(`🌟 【${team.name}】摘下了心仪的 ${f.emoji}【${f.name}】果子！`);
      speakText(`好棒！点亮了${f.name}果子！${f.verse}`);
      onDone();
    });
    grid.appendChild(btn);
  });

  modal.classList.remove("hidden");
}

// --- AI 小伙伴快速欢快回合 ---
function handleAITileEvent(team, tile) {
  const sid = state.sessionId;
  const safeFinish = (delay) => {
    setTimeout(() => {
      if (sid !== state.sessionId) return;
      finishCurrentTurn();
    }, delay);
  };

  setTimeout(() => {
    if (sid !== state.sessionId) return;
    if (tile.type === "start") {
      const f = awardFruitToTeam(team);
      const stars = team.heroId === "daniel" ? 3 : 1;
      team.stars += stars;
      renderTeamsSidePanels();
      setLiveBubble(`🌈 【${team.name}】回到彩虹门！收获${f ? f.emoji + f.name : ""} + ⭐×${stars}！`);
      safeFinish(1100);
    } else if (tile.type === "story") {
      const story = drawNextStory();
      const win = Math.random() < 0.72;
      if (win) {
        const f = awardFruitToTeam(team);
        const stars = team.heroId === "david" ? 2 : 1;
        team.stars += stars;
        renderTeamsSidePanels();
        setLiveBubble(`📖 【${team.name}】答对了《${story.title}》！收获${f ? f.emoji + f.name : ""} + ⭐×${stars}！`);
      } else {
        team.stars += 1;
        playSfx("gentle");
        renderTeamsSidePanels();
        setLiveBubble(`📖 【${team.name}】听了《${story.title}》故事，收获 +1 颗鼓励星星！`);
      }
      safeFinish(1250);
    } else if (tile.type === "fruit") {
      const sc = drawNextFruitScenario(team);
      const f = awardFruitToTeam(team, sc.fruitId);
      const stars = team.heroId === "ruth" ? 2 : 1;
      team.stars += stars;
      renderTeamsSidePanels();
      setLiveBubble(`💖 【${team.name}】在“${sc.title}”中做出爱心选择，结出${f ? f.emoji + f.name : "果子"}！`);
      safeFinish(1200);
    } else if (tile.type === "miracle") {
      const ev = drawNextMiracle();
      if (team.heroId === "noah") team.stars += 1;
      if (ev.actionType === "extra_roll") {
        team.stars += 1;
        state.pendingExtraRoll = true;
        playSfx("star");
        renderTeamsSidePanels();
        setLiveBubble(`🎵 【${team.name}】触发《${ev.title}》，获得再掷一次机会！`);
        safeFinish(1150);
      } else if (ev.actionType === "share_blessing") {
        awardFruitToTeam(team);
        const others = state.teams.filter(t => t.index !== team.index).sort((a, b) => a.fruits.length - b.fruits.length);
        if (others.length > 0) awardFruitToTeam(others[0]);
        setLiveBubble(`🍞🐟 【${team.name}】触发五饼二鱼大分享，和【${others[0]?.name || "大家"}】各获 1 颗果子！`);
        safeFinish(1300);
      } else {
        const f = awardFruitToTeam(team);
        team.stars += 1;
        renderTeamsSidePanels();
        setLiveBubble(`🌈 【${team.name}】触发奇遇《${ev.title}》，收获${f ? f.emoji + f.name : ""} + ⭐！`);
        safeFinish(1200);
      }
    } else {
      const f = awardFruitToTeam(team);
      const stars = team.heroId === "miriam" ? 2 : 1;
      team.stars += stars;
      renderTeamsSidePanels();
      setLiveBubble(`🎁 【${team.name}】打开绘本宝箱，收获${f ? f.emoji + f.name : ""} + ⭐×${stars}！`);
      safeFinish(1150);
    }
  }, 550);
}

// ==================== 九、回合结束与终局颁奖 ====================

function finishCurrentTurn() {
  // 检查是否有队伍达成胜利目标（若同时达标，优先当前行动队伍）
  const activeTeam = state.teams[state.currentTeamIdx];
  const winner =
    (activeTeam && activeTeam.fruits.length >= state.config.goalFruits)
      ? activeTeam
      : state.teams.find(t => t.fruits.length >= state.config.goalFruits);
  if (winner) {
    showVictoryModal(winner);
    return;
  }

  // 若触发“大卫竖琴再掷一次”
  if (state.pendingExtraRoll) {
    state.pendingExtraRoll = false;
    beginTurn();
    return;
  }

  const prev = state.currentTeamIdx;
  state.currentTeamIdx = (state.currentTeamIdx + 1) % state.teams.length;
  if (state.currentTeamIdx <= prev) {
    state.round += 1;
  }

  beginTurn();
}

function showVictoryModal(winner) {
  state.phase = "VICTORY";
  playSfx("victory");
  launchConfetti(160);
  setTimeout(() => launchConfetti(100), 900);

  document.getElementById("victory-headline").textContent =
    `🎉 太棒啦！【${winner.name}】集齐 ${winner.fruits.length} 颗圣灵果子夺冠！`;

  const ranked = [...state.teams].sort((a, b) => {
    if (b.fruits.length !== a.fruits.length) return b.fruits.length - a.fruits.length;
    return b.stars - a.stars;
  });

  const warmTitles = ["天国果子大冠军", "爱心闪亮小天使", "勇敢信心小牧童", "喜乐赞美小伙伴"];
  const medals = ["🥇", "🥈", "🥉", "🌟"];

  const podium = document.getElementById("victory-podium");
  podium.innerHTML = ranked.map((t, idx) => {
    const fruitIcons = t.fruits
      .map(id => SPIRIT_FRUITS.find(f => f.id === id)?.emoji || "🍎")
      .join(" ");
    return `
      <div class="podium-row ${idx === 0 ? "winner-row" : ""}">
        <div class="podium-rank">${medals[idx] || "🌟"}</div>
        <img class="podium-avatar" src="${t.heroImg}" alt="${t.heroName}" style="border-color:${t.color};" />
        <div class="podium-info">
          <div>
            <strong style="color:${t.color};font-size:1.05rem;">${t.name}（${t.heroName}）</strong>
            <span class="podium-award-tag">${warmTitles[idx] || "天父好宝贝"}</span>
          </div>
          <div class="podium-fruits">${fruitIcons || "🌱 正在茁壮成长"}</div>
        </div>
        <div style="text-align:right;font-weight:900;color:#8c4a12;">
          <div>🍎 ${t.fruits.length} 颗</div>
          <div style="font-size:0.86rem;color:#b45309;">⭐ ${t.stars} 颗</div>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("modal-victory").classList.remove("hidden");
  speakText("太棒啦！恭喜集齐圣灵果子夺冠啦！每个小朋友都很棒，愿天父天天赐福大家！");
}

// ==================== 十、圣经绘本图鉴（支持老师全览展示） ====================

function renderGalleryGrid() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";

  if (state.galleryTab === "stories") {
    BIBLE_STORIES.forEach(st => {
      const unlocked = state.teacherPreview || state.unlocked.stories.includes(st.id);
      const card = document.createElement("div");
      card.className = `gallery-item-card ${unlocked ? "" : "locked"}`;
      card.innerHTML = `
        <div class="gallery-thumb">
          ${renderStorybookArtHTML(st.img, st.title)}
          ${unlocked ? "" : `<div class="gallery-lock-overlay">🔒<span>冒险解锁</span></div>`}
        </div>
        <div class="gallery-card-caption">
          <span>${unlocked ? st.title : "神秘圣经画卷"}</span>
          <span style="font-size:0.78rem;color:#8c6b48;">${unlocked ? st.ref : "未解锁"}</span>
        </div>
      `;
      if (unlocked) {
        card.addEventListener("click", () => openGalleryViewer({
          badge: "📖 圣经故事绘本",
          title: st.title,
          img: st.img,
          desc: st.shortStory,
          ref: `📖 经文出处：${st.ref}`
        }));
      }
      grid.appendChild(card);
    });
  } else {
    FRUIT_SCENARIOS.forEach(sc => {
      const f = SPIRIT_FRUITS.find(x => x.id === sc.fruitId);
      const unlocked = state.teacherPreview || state.unlocked.fruits.includes(sc.fruitId);
      const card = document.createElement("div");
      card.className = `gallery-item-card ${unlocked ? "" : "locked"}`;
      card.innerHTML = `
        <div class="gallery-thumb">
          ${renderStorybookArtHTML(sc.img, f.name)}
          ${unlocked ? "" : `<div class="gallery-lock-overlay">🔒<span>点亮解锁</span></div>`}
        </div>
        <div class="gallery-card-caption">
          <span>${f.emoji} ${unlocked ? `${f.name} · ${sc.title}` : "神秘圣灵果子"}</span>
          <span style="font-size:0.78rem;color:${f.color};">${unlocked ? "已点亮" : "未点亮"}</span>
        </div>
      `;
      if (unlocked) {
        card.addEventListener("click", () => openGalleryViewer({
          badge: `${f.emoji} 圣灵的果子 · ${f.name}`,
          title: `${f.name}：${sc.title}`,
          img: sc.img,
          desc: `${f.verse} ${sc.choices.find(c => c.isGood)?.reply || ""}`,
          ref: "📖 经文出处：加拉太书 5:22-23"
        }));
      }
      grid.appendChild(card);
    });
  }
}

function openGalleryViewer({ badge, title, img, desc, ref }) {
  const modal = document.getElementById("modal-gallery-viewer");
  document.getElementById("gv-badge").textContent = badge;
  document.getElementById("gv-title").textContent = title;
  document.getElementById("gv-art-stage").innerHTML = renderStorybookArtHTML(img, title);
  document.getElementById("gv-desc").textContent = desc;
  document.getElementById("gv-ref").textContent = ref;

  const speech = `${title}。${desc}`;
  document.getElementById("btn-gv-speak").onclick = () => speakText(speech);
  modal.classList.remove("hidden");
  speakText(speech);
}
