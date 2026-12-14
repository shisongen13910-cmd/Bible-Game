/**
 * 《圣经故事宝库：书卷互动学院》主应用引擎 (app.js)
 * 管理：书架导航、三步课程学习、本地勋章星进度、课堂红蓝队计分板、语音朗读、BGM 闪避与礼花庆祝
 */

const PROGRESS_KEY = "bible_books_progress_v1";
const VOICE_ROLE_KEY = "bible_books_voice_role_v1";

const VOICE_ROLES = {
  abraham: {
    id: "abraham",
    icon: "👴",
    name: "亚伯拉罕",
    mapScript: "voices/voice_map.js?v=4",
    greeting: "平安！我是亚伯拉罕爷爷，让我们一起翻开奇妙的圣经故事吧！",
    fallbackPref: ["yunjian", "yunyang", "kangkang", "danny", "yunxi", "wanlung"],
    fallbackAvoid: ["huihui", "yaoyao", "xiaoxiao", "xiaoyi", "hsiaochen", "ting-ting"],
    fallbackPitch: 0.66,
    fallbackRate: 0.86
  },
  maria: {
    id: "maria",
    icon: "🌸",
    name: "玛利亚",
    mapScript: "voices_maria/voice_map.js?v=4",
    greeting: "你好呀，我是玛利亚姐姐，今天由我温柔地陪你一起听圣经好故事吧！",
    fallbackPref: ["xiaoxiao", "hsiaochen", "ting-ting", "meijia", "yaoyao", "huihui", "xiaoyi"],
    fallbackAvoid: ["yunjian", "yunyang", "kangkang", "danny", "yunxi"],
    fallbackPitch: 1.04,
    fallbackRate: 0.92
  }
};

const appState = {
  filter: "all",       // "all" | "old" | "new"
  bookFilter: "all",   // "all" | "todo"
  searchQuery: "",
  bookId: null,
  storyId: null,
  step: "story",       // "story" | "game" | "quiz"
  pageIdx: 0,
  quizTier: "sprout",  // "sprout" | "grow" | "hero" | "deep"
  voiceEnabled: true,
  voiceRole: "abraham", // "abraham" | "maria"
  bgmEnabled: true,
  bgmAutoStarted: false,
  scoreboardOpen: false,
  scores: { red: 0, blue: 0 },
  progress: {},        // { [storyId]: { story: bool, game: bool, quiz: bool } }
  activeGameCleanup: null
};

// ==================== 一、音频引擎（音效 + bgm.mp3/bgm.wav 人声闪避 + 中文朗读） ====================

let actx = null;
let activeVoiceAudio = null;
let sharedVoiceEl = null;

const bgmCtrl = {
  audio: null,
  sources: ["bgm.wav", "bgm.mp3"],
  baseVol: 0.35,
  duckTimer: null,
  useFallbackSynth: false,
  synthTimer: null,
  synthStep: 0
};

// G 大调阳光绘本馆备用合成竖琴（当网页未上传 bgm.mp3/bgm.wav 时自动温柔兜底）
const LIBRARY_SYNTH_CHORDS = [
  [196.00, 293.66, 392.00, 493.88, 587.33, 783.99], // G
  [164.81, 246.94, 329.63, 392.00, 493.88, 659.25], // Em
  [130.81, 196.00, 261.63, 329.63, 392.00, 523.25], // C
  [146.83, 220.00, 293.66, 369.99, 440.00, 587.33]  // D
];
const LIBRARY_SYNTH_ARP = [0, 2, 3, 4, 5, 4, 3, 2];

function startLibraryFallbackSynth() {
  if (bgmCtrl.synthTimer) return;
  bgmCtrl.synthTimer = setInterval(() => {
    if (!appState.bgmEnabled || bgmCtrl.baseVol <= 0) return;
    const duck = isVoiceSpeakingNow() ? 0.24 : 1.0;
    const vol = (bgmCtrl.baseVol / 0.35) * duck;
    const chord = LIBRARY_SYNTH_CHORDS[Math.floor(bgmCtrl.synthStep / 8) % LIBRARY_SYNTH_CHORDS.length];
    const note = chord[LIBRARY_SYNTH_ARP[bgmCtrl.synthStep % 8]];
    if (bgmCtrl.synthStep % 8 === 0) playTone(chord[0], 0, 1.5, 0.022 * vol, "sine");
    playTone(note, 0, 0.55, 0.024 * vol, "triangle");
    bgmCtrl.synthStep++;
  }, 390);
}

function stopLibraryFallbackSynth() {
  if (bgmCtrl.synthTimer) {
    clearInterval(bgmCtrl.synthTimer);
    bgmCtrl.synthTimer = null;
  }
}

function isVoiceSpeakingNow() {
  const mp3On = Boolean(activeVoiceAudio && !activeVoiceAudio.paused && !activeVoiceAudio.ended);
  const ttsOn = Boolean("speechSynthesis" in window && window.speechSynthesis.speaking);
  return mp3On || ttsOn;
}

function getCtx() {
  try {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === "suspended") actx.resume();
    return actx;
  } catch (e) { return null; }
}

function playTone(freq, delay, dur, vol = 0.07, type = "triangle") {
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.016);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) {}
}

function playSfx(kind) {
  if (kind === "tap") {
    playTone(587.33, 0, 0.09, 0.06, "sine");
  } else if (kind === "good") {
    playTone(523.25, 0, 0.14, 0.07, "triangle");
    playTone(659.25, 0.07, 0.18, 0.075, "triangle");
    playTone(783.99, 0.14, 0.28, 0.08, "triangle");
  } else if (kind === "win") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, i * 0.08, 0.42, 0.09, "triangle"));
  } else if (kind === "gentle") {
    playTone(392, 0, 0.18, 0.055, "sine");
    playTone(349.23, 0.12, 0.22, 0.055, "sine");
  }
}

function initBgm() {
  if (bgmCtrl.audio || bgmCtrl.useFallbackSynth) {
    if (bgmCtrl.useFallbackSynth && appState.bgmEnabled) startLibraryFallbackSynth();
    return;
  }
  const tryLoad = (idx) => {
    if (idx >= bgmCtrl.sources.length) {
      bgmCtrl.useFallbackSynth = true;
      if (appState.bgmEnabled) startLibraryFallbackSynth();
      return;
    }
    const a = new Audio(bgmCtrl.sources[idx]);
    a.loop = true;
    a.volume = bgmCtrl.baseVol;
    a.addEventListener("error", () => {
      if (bgmCtrl.audio === a) {
        bgmCtrl.audio = null;
        tryLoad(idx + 1);
      }
    }, { once: true });
    bgmCtrl.audio = a;
    if (appState.bgmEnabled) a.play().catch(() => {});
  };
  tryLoad(0);

  if (!bgmCtrl.duckTimer) {
    bgmCtrl.duckTimer = setInterval(() => {
      if (!bgmCtrl.audio || bgmCtrl.useFallbackSynth || !appState.bgmEnabled) return;
      const target = isVoiceSpeakingNow() ? bgmCtrl.baseVol * 0.22 : bgmCtrl.baseVol;
      const diff = target - bgmCtrl.audio.volume;
      bgmCtrl.audio.volume = Math.abs(diff) > 0.01
        ? Math.max(0, Math.min(1, bgmCtrl.audio.volume + diff * 0.25))
        : target;
    }, 100);
  }
}

// 将经文章节编号（如 2:8、1:16-20、1:1-2:3、4-5章）规范化为自然中文“X章Y节”读法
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

const voiceMapLoaders = {};
function getVoiceMapForRole(roleId) {
  if (window.VOICE_MAPS && window.VOICE_MAPS[roleId]) return window.VOICE_MAPS[roleId];
  if (roleId === "abraham" && typeof ABRAHAM_VOICE_MAP !== "undefined") return ABRAHAM_VOICE_MAP;
  return null;
}

function ensureVoicePackLoaded(roleId) {
  if (getVoiceMapForRole(roleId)) return Promise.resolve(true);
  const cfg = VOICE_ROLES[roleId];
  if (!cfg || !cfg.mapScript) return Promise.resolve(false);
  if (voiceMapLoaders[roleId]) return voiceMapLoaders[roleId];

  voiceMapLoaders[roleId] = new Promise((resolve) => {
    const sc = document.createElement("script");
    sc.src = cfg.mapScript;
    sc.async = true;
    sc.onload = () => resolve(Boolean(getVoiceMapForRole(roleId)));
    sc.onerror = () => resolve(false);
    document.body.appendChild(sc);
  });
  return voiceMapLoaders[roleId];
}

function speakWithRoleFallback(text, roleId = appState.voiceRole) {
  const spoken = normalizeScriptureSpeech(text);
  if (!appState.voiceEnabled || !spoken || !("speechSynthesis" in window)) return;
  const cfg = VOICE_ROLES[roleId] || VOICE_ROLES.abraham;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(spoken);
    const zh = window.speechSynthesis.getVoices().filter(
      v => v.lang && (v.lang.toLowerCase().includes("zh") || v.lang.toLowerCase().includes("cmn"))
    );
    let chosen = null;
    for (const k of cfg.fallbackPref) {
      chosen = zh.find(v => v.name.toLowerCase().includes(k));
      if (chosen) break;
    }
    if (!chosen && zh.length) {
      chosen = zh.find(v => !cfg.fallbackAvoid.some(f => v.name.toLowerCase().includes(f))) || zh[0];
    }
    if (chosen) u.voice = chosen;
    u.lang = chosen ? chosen.lang : "zh-CN";
    u.pitch = cfg.fallbackPitch;
    u.rate = cfg.fallbackRate;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function getSharedVoiceAudio() {
  if (!sharedVoiceEl) {
    sharedVoiceEl = new Audio();
    sharedVoiceEl.preload = "auto";
    sharedVoiceEl.setAttribute("playsinline", "true");
  }
  return sharedVoiceEl;
}

function speak(text) {
  stopSpeak();
  if (!appState.voiceEnabled || !text) return;

  const roleId = appState.voiceRole || "abraham";
  const vmap = getVoiceMapForRole(roleId);
  const mp3Path = vmap ? (vmap[text] || vmap[normalizeScriptureSpeech(text)]) : null;
  if (mp3Path) {
    try {
      const audio = getSharedVoiceAudio();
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

  // 若所选音色索引尚未加载完，先异步加载再兜底播报
  if (!vmap && VOICE_ROLES[roleId]) {
    ensureVoicePackLoaded(roleId);
  }
  speakWithRoleFallback(text, roleId);
}

function stopSpeak() {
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

// ==================== 二、礼花特效 ====================

let confettiList = [];
let confettiRaf = null;

function launchConfetti(count = 80) {
  const cv = document.getElementById("bb-confetti");
  if (!cv) return;
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  const cols = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
  for (let i = 0; i < count; i++) {
    confettiList.push({
      x: Math.random() * cv.width,
      y: -15 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 5,
      vy: 2.5 + Math.random() * 4,
      s: 7 + Math.random() * 7,
      c: cols[Math.floor(Math.random() * cols.length)],
      r: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 130 + Math.random() * 70
    });
  }
  if (!confettiRaf) tickConfetti();
}

function tickConfetti() {
  const cv = document.getElementById("bb-confetti");
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  confettiList = confettiList.filter(p => p.life > 0 && p.y < cv.height + 30);
  confettiList.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045;
    p.r += p.vr;
    p.life--;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.r * Math.PI) / 180);
    ctx.fillStyle = p.c;
    ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.65);
    ctx.restore();
  });
  if (confettiList.length > 0) confettiRaf = requestAnimationFrame(tickConfetti);
  else { confettiRaf = null; ctx.clearRect(0, 0, cv.width, cv.height); }
}

// ==================== 三、进度存取 ====================

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) appState.progress = JSON.parse(raw) || {};
  } catch (e) { appState.progress = {}; }
}

function saveProgress() {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(appState.progress)); } catch (e) {}
}

function getStoryProg(storyId) {
  return appState.progress[storyId] || { story: false, game: false, quiz: false };
}

function countStoryStars(storyId) {
  const p = getStoryProg(storyId);
  return (p.story ? 1 : 0) + (p.game ? 1 : 0) + (p.quiz ? 1 : 0);
}

function markStoryStepDone(storyId, field) {
  if (!appState.progress[storyId]) {
    appState.progress[storyId] = { story: false, game: false, quiz: false };
  }
  appState.progress[storyId][field] = true;
  saveProgress();
  updateGlobalStarsPill();
  updateStudioHeaderStars();
}

function updateGlobalStarsPill() {
  let total = 0;
  let earned = 0;
  BIBLE_BOOKS.forEach(b => {
    b.stories.forEach(st => {
      total += 3;
      earned += countStoryStars(st.id);
    });
  });
  document.getElementById("global-stars-pill").textContent = `⭐ 已收集 ${earned} / ${total} 颗勋章星`;
}

// ==================== 四、初始化与全局绑定 ====================

function syncVoicePickerUI() {
  const cfg = VOICE_ROLES[appState.voiceRole] || VOICE_ROLES.abraham;
  const icoEl = document.getElementById("vp-current-ico");
  const nameEl = document.getElementById("vp-current-name");
  if (icoEl) icoEl.textContent = cfg.icon;
  if (nameEl) nameEl.textContent = cfg.name;
  document.querySelectorAll("#voice-picker-menu .vp-option").forEach(btn => {
    const active = btn.dataset.voice === cfg.id;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-checked", active ? "true" : "false");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadProgress();
  try {
    const savedRole = localStorage.getItem(VOICE_ROLE_KEY);
    if (savedRole && VOICE_ROLES[savedRole]) appState.voiceRole = savedRole;
  } catch (e) {}
  syncVoicePickerUI();
  if (appState.voiceRole !== "abraham") ensureVoicePackLoaded(appState.voiceRole);
  bindGlobalEvents();
  updateShelfSummaryCounts();
  updateGlobalStarsPill();
  showBookshelfView();
});

function updateShelfSummaryCounts() {
  const allBooks = BIBLE_BOOKS.length;
  const oldBooks = BIBLE_BOOKS.filter(b => b.testament === "old");
  const newBooks = BIBLE_BOOKS.filter(b => b.testament === "new");
  const oldStories = oldBooks.reduce((s, b) => s + b.stories.length, 0);
  const newStories = newBooks.reduce((s, b) => s + b.stories.length, 0);
  const totalStories = oldStories + newStories;

  const tAll = document.getElementById("tab-all");
  const tOld = document.getElementById("tab-old");
  const tNew = document.getElementById("tab-new");
  if (tAll) tAll.textContent = `${allBooks === 66 ? "🏆 全本" : "🌈 全部"} ${allBooks} 卷 (${totalStories} 故事)`;
  if (tOld) tOld.textContent = `📜 旧约 ${oldBooks.length} 卷 (${oldStories} 故事)`;
  if (tNew) tNew.textContent = `✝️ 新约 ${newBooks.length} 卷 (${newStories} 故事)`;

  const totalQuizCount = BIBLE_BOOKS.reduce((sum, b) =>
    sum + b.stories.reduce((s2, st) => s2 + Object.keys(st.quizzes || {}).length, 0), 0
  );
  const note = document.getElementById("future-shelf-note");
  if (note) {
    note.innerHTML = allBooks === 66
      ? `🏆 <strong>全本圣经 66 卷大满贯！</strong>已按正典顺序完整收录旧约 ${oldBooks.length} 卷（${oldStories} 故事）＋ 新约 ${newBooks.length} 卷（${newStories} 故事），总计 ${totalStories} 个互动故事 × ${totalQuizCount} 道 4 档深度问答（全部配备和合本原句金句、章节编号、主日学教师讨论引导与全套亚伯拉罕离线语音）！`
      : `✨ <strong>模块化书卷宝库</strong>：目前已完整收录 ${allBooks} 卷核心圣经书卷 × ${totalStories} 个章节故事 × ${totalQuizCount} 道分层问答（配专属亚伯拉罕朗读与书卷学院背景音乐）；后续可随时继续按卷扩充更多旧约与新约书卷！`;
  }
}

function cleanupActiveGame() {
  if (typeof appState.activeGameCleanup === "function") {
    try { appState.activeGameCleanup(); } catch (e) {}
    appState.activeGameCleanup = null;
  }
}

function bindGlobalEvents() {
  document.getElementById("btn-home-shelf").addEventListener("click", showBookshelfView);
  document.getElementById("btn-back-to-shelf").addEventListener("click", showBookshelfView);
  document.getElementById("btn-back-to-book").addEventListener("click", () => {
    if (appState.bookId) showBookDetailView(appState.bookId);
    else showBookshelfView();
  });

  // 书架旧约/新约筛选
  document.querySelectorAll("#testament-tabs .t-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#testament-tabs .t-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      appState.filter = btn.dataset.filter;
      clearShelfSearch();
      renderBooksGrid();
    });
  });

  // 书架实时搜索故事/人物/经文
  const searchInput = document.getElementById("shelf-search-input");
  const clearSearchBtn = document.getElementById("btn-clear-search");
  const closeSearchBtn = document.getElementById("btn-close-search-results");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      appState.searchQuery = searchInput.value.trim();
      clearSearchBtn.classList.toggle("hidden", !appState.searchQuery);
      renderSearchResults();
    });
  }
  if (clearSearchBtn) clearSearchBtn.addEventListener("click", clearShelfSearch);
  if (closeSearchBtn) closeSearchBtn.addEventListener("click", clearShelfSearch);

  // 单卷故事筛选（全部 / 待满星）
  document.querySelectorAll("#book-filter-pills .bf-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#book-filter-pills .bf-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      appState.bookFilter = btn.dataset.bfilter;
      if (appState.bookId) renderBookStoriesList(appState.bookId);
    });
  });

  // 音色角色自定义绘本弹层切换（亚伯拉罕 / 玛利亚）
  const vpWrap = document.getElementById("voice-picker-wrap");
  const vpBtn = document.getElementById("btn-voice-picker");
  const vpMenu = document.getElementById("voice-picker-menu");
  const closeVoiceMenu = () => {
    if (!vpWrap || !vpMenu || !vpBtn) return;
    vpWrap.classList.remove("open");
    vpMenu.classList.add("hidden");
    vpBtn.setAttribute("aria-expanded", "false");
  };
  if (vpBtn && vpMenu && vpWrap) {
    vpBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = vpMenu.classList.contains("hidden");
      vpMenu.classList.toggle("hidden", !willOpen);
      vpWrap.classList.toggle("open", willOpen);
      vpBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    vpMenu.querySelectorAll(".vp-option").forEach(optBtn => {
      optBtn.addEventListener("click", async () => {
        const nextRole = optBtn.dataset.voice;
        closeVoiceMenu();
        if (!VOICE_ROLES[nextRole]) return;
        appState.voiceRole = nextRole;
        try { localStorage.setItem(VOICE_ROLE_KEY, nextRole); } catch (err) {}
        syncVoicePickerUI();
        if (!appState.voiceEnabled) {
          appState.voiceEnabled = true;
          const vBtn = document.getElementById("btn-toggle-voice");
          if (vBtn) vBtn.textContent = "🔊";
        }
        playSfx("tap");
        await ensureVoicePackLoaded(nextRole);
        speak(VOICE_ROLES[nextRole].greeting);
      });
    });
    document.addEventListener("click", (e) => {
      if (!vpWrap.contains(e.target)) closeVoiceMenu();
    });
  }

  // 语音开关
  document.getElementById("btn-toggle-voice").addEventListener("click", (e) => {
    appState.voiceEnabled = !appState.voiceEnabled;
    e.currentTarget.textContent = appState.voiceEnabled ? "🔊" : "🔇";
    if (!appState.voiceEnabled) stopSpeak();
  });

  // 音乐开关、音量与首次交互温柔自动启播
  const bgmBtn = document.getElementById("btn-toggle-bgm");
  bgmBtn.textContent = appState.bgmEnabled ? "🎵" : "🔕";

  const unlockBgmOnce = (ev) => {
    if (appState.bgmAutoStarted) return;
    if (ev && ev.target && ev.target.closest && ev.target.closest("#btn-toggle-bgm")) return;
    appState.bgmAutoStarted = true;
    if (appState.bgmEnabled) {
      initBgm();
      if (bgmCtrl.audio) bgmCtrl.audio.play().catch(() => {});
    }
  };
  document.addEventListener("pointerdown", unlockBgmOnce, { once: true });
  document.addEventListener("keydown", unlockBgmOnce, { once: true });

  bgmBtn.addEventListener("click", () => {
    appState.bgmAutoStarted = true;
    appState.bgmEnabled = !appState.bgmEnabled;
    bgmBtn.textContent = appState.bgmEnabled ? "🎵" : "🔕";
    if (appState.bgmEnabled) {
      initBgm();
      if (bgmCtrl.useFallbackSynth) startLibraryFallbackSynth();
      else if (bgmCtrl.audio) bgmCtrl.audio.play().catch(() => {});
    } else {
      if (bgmCtrl.audio) bgmCtrl.audio.pause();
      stopLibraryFallbackSynth();
    }
  });

  document.getElementById("bgm-vol-slider").addEventListener("input", (e) => {
    const v = parseFloat(e.target.value);
    bgmCtrl.baseVol = v;
    document.getElementById("bgm-vol-pct").textContent = `${Math.round(v * 100)}%`;
    if (v === 0) {
      appState.bgmEnabled = false;
      bgmBtn.textContent = "🔕";
      if (bgmCtrl.audio) bgmCtrl.audio.pause();
      stopLibraryFallbackSynth();
    } else {
      if (!appState.bgmEnabled) {
        appState.bgmEnabled = true;
        bgmBtn.textContent = "🎵";
        initBgm();
      }
      if (bgmCtrl.useFallbackSynth) {
        startLibraryFallbackSynth();
      } else if (bgmCtrl.audio) {
        bgmCtrl.audio.volume = v;
        bgmCtrl.audio.play().catch(() => {});
      }
    }
  });

  // 课堂红蓝队计分板开关与控制
  document.getElementById("btn-toggle-scoreboard").addEventListener("click", (e) => {
    appState.scoreboardOpen = !appState.scoreboardOpen;
    e.currentTarget.classList.toggle("active", appState.scoreboardOpen);
    document.getElementById("classroom-scoreboard").classList.toggle("hidden", !appState.scoreboardOpen);
    syncQuizClassroomAwardVisibility();
  });

  document.querySelectorAll(".cb-step-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const team = btn.dataset.team;
      const delta = parseInt(btn.dataset.delta, 10);
      addClassroomScore(team, delta);
    });
  });

  document.getElementById("btn-cb-reset").addEventListener("click", () => {
    appState.scores.red = 0;
    appState.scores.blue = 0;
    renderClassroomScores();
  });

  document.getElementById("btn-cb-celebrate").addEventListener("click", () => {
    playSfx("win");
    launchConfetti(140);
    if (appState.scores.red > appState.scores.blue) {
      speak("太棒啦！恭喜红队暂时领先！蓝队也非常努力，全班小朋友都是天父的好宝贝！");
    } else if (appState.scores.blue > appState.scores.red) {
      speak("太棒啦！恭喜蓝队暂时领先！红队也非常努力，全班小朋友都是天父的好宝贝！");
    } else {
      speak("哇！红队和蓝队并列第一！全班小朋友都超级棒！");
    }
  });

  // 三步导航选项卡
  document.querySelectorAll("#studio-steps-nav .step-tab").forEach(tab => {
    tab.addEventListener("click", () => switchStudioStep(tab.dataset.step));
  });

  // Step 1 绘本翻页按钮
  document.getElementById("btn-prev-page").addEventListener("click", () => {
    if (appState.pageIdx > 0) {
      appState.pageIdx--;
      renderStoryPage(true);
    }
  });
  document.getElementById("btn-next-page").addEventListener("click", () => {
    const st = getCurrentStory();
    if (st && appState.pageIdx < st.pages.length - 1) {
      appState.pageIdx++;
      renderStoryPage(true);
    }
  });
  document.getElementById("btn-read-page").addEventListener("click", () => {
    const st = getCurrentStory();
    if (st) speak(st.pages[appState.pageIdx].text);
  });
  const readVerseBtn = document.getElementById("btn-read-verse");
  if (readVerseBtn) {
    readVerseBtn.addEventListener("click", () => {
      const st = getCurrentStory();
      if (st) speak(`圣经金句，${st.verseRef || st.ref}：${st.verse}`);
    });
  }
  document.getElementById("btn-go-game").addEventListener("click", () => switchStudioStep("game"));

  // Step 2 游戏控制按钮
  document.getElementById("btn-speak-game-tip").addEventListener("click", () => {
    const st = getCurrentStory();
    if (st) speak(st.game.instruction);
  });
  document.getElementById("btn-replay-game").addEventListener("click", () => mountCurrentMiniGame());
  document.getElementById("btn-go-quiz").addEventListener("click", () => switchStudioStep("quiz"));

  // Step 3 问答控制按钮
  document.querySelectorAll("#quiz-tier-chips .tier-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      appState.quizTier = btn.dataset.tier;
      renderCurrentQuiz(true);
    });
  });
  document.getElementById("btn-speak-quiz").addEventListener("click", () => {
    const st = getCurrentStory();
    if (st && st.quizzes[appState.quizTier]) speak(st.quizzes[appState.quizTier].q);
  });
  const tipToggleBtn = document.getElementById("btn-toggle-teacher-tip");
  if (tipToggleBtn) {
    tipToggleBtn.addEventListener("click", () => {
      const box = document.getElementById("teacher-tip-box");
      if (!box) return;
      const isHidden = box.classList.toggle("hidden");
      tipToggleBtn.textContent = isHidden ? "👩‍🏫 展开教师引导与福音连结" : "🔼 收起教师引导要点";
    });
  }
  document.querySelectorAll(".qf-team-btn").forEach(btn => {
    btn.addEventListener("click", () => addClassroomScore(btn.dataset.award, 1));
  });
  document.getElementById("btn-try-next-tier").addEventListener("click", () => {
    const st = getCurrentStory();
    const order = (st && st.quizzes && st.quizzes.deep)
      ? ["sprout", "grow", "hero", "deep"]
      : ["sprout", "grow", "hero"];
    const next = order[(order.indexOf(appState.quizTier) + 1) % order.length];
    appState.quizTier = next;
    renderCurrentQuiz(true);
  });
  document.getElementById("btn-next-story").addEventListener("click", () => {
    const book = getCurrentBook();
    if (!book) return;
    const idx = book.stories.findIndex(s => s.id === appState.storyId);
    if (idx >= 0 && idx < book.stories.length - 1) {
      playSfx("tap");
      openStoryStudio(book.id, book.stories[idx + 1].id);
    }
  });
  document.getElementById("btn-finish-story").addEventListener("click", () => {
    if (appState.bookId) showBookDetailView(appState.bookId);
    else showBookshelfView();
  });
}

function addClassroomScore(team, delta) {
  appState.scores[team] = Math.max(0, appState.scores[team] + delta);
  if (delta > 0) {
    playSfx("good");
    launchConfetti(30);
  }
  renderClassroomScores();
}

function renderClassroomScores() {
  document.getElementById("red-team-score").textContent = appState.scores.red;
  document.getElementById("blue-team-score").textContent = appState.scores.blue;
}

function syncQuizClassroomAwardVisibility() {
  const box = document.getElementById("qf-classroom-award");
  if (box) box.classList.toggle("hidden", !appState.scoreboardOpen);
}

// ==================== 五、视图切换：书架 -> 书卷 -> 三步互动舞台 ====================

function showView(viewId) {
  stopSpeak();
  cleanupActiveGame();
  ["view-bookshelf", "view-book-detail", "view-story-studio"].forEach(id => {
    document.getElementById(id).classList.toggle("hidden", id !== viewId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearShelfSearch() {
  appState.searchQuery = "";
  const input = document.getElementById("shelf-search-input");
  const clr = document.getElementById("btn-clear-search");
  if (input) input.value = "";
  if (clr) clr.classList.add("hidden");
  renderSearchResults();
}

function renderSearchResults() {
  const sec = document.getElementById("search-results-section");
  const booksGrid = document.getElementById("books-grid");
  const note = document.getElementById("future-shelf-note");
  const q = appState.searchQuery.toLowerCase();

  if (!q) {
    if (sec) sec.classList.add("hidden");
    if (booksGrid) booksGrid.classList.remove("hidden");
    if (note) note.classList.remove("hidden");
    return;
  }

  const hits = [];
  BIBLE_BOOKS.forEach(book => {
    book.stories.forEach((st, idx) => {
      const hay = `${book.name} ${book.enName} ${st.title} ${st.ref} ${st.verse} ${st.pages.map(p => p.text).join(" ")}`.toLowerCase();
      if (hay.includes(q)) hits.push({ book, story: st, num: idx + 1 });
    });
  });

  if (booksGrid) booksGrid.classList.add("hidden");
  if (note) note.classList.add("hidden");
  if (sec) sec.classList.remove("hidden");

  document.getElementById("search-results-title").textContent = hits.length
    ? `🔍 搜索“${appState.searchQuery}”找到 ${hits.length} 个故事`
    : `🔍 没有找到包含“${appState.searchQuery}”的故事，换个关键词试试吧！`;

  const grid = document.getElementById("search-results-grid");
  grid.innerHTML = "";
  hits.forEach(({ book, story: st, num }) => {
    const stars = countStoryStars(st.id);
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    const card = document.createElement("div");
    card.className = "story-card";
    card.innerHTML = `
      <div class="story-card-art">
        ${renderStoryArt(st.img, st.title, st.scene)}
        <span class="story-order-badge">${book.coverIcon} ${book.name} #${num}</span>
      </div>
      <div class="story-card-info">
        <div class="sc-top">
          <span class="sc-ref">📖 ${st.ref}</span>
          <span class="sc-stars">${starStr}</span>
        </div>
        <h3>${st.title}</h3>
        <div class="sc-game-tag">${st.game.title}</div>
      </div>
    `;
    card.addEventListener("click", () => {
      playSfx("tap");
      openStoryStudio(book.id, st.id);
    });
    grid.appendChild(card);
  });
}

function showBookshelfView() {
  showView("view-bookshelf");
  renderBooksGrid();
  renderSearchResults();
}

function renderBooksGrid() {
  const grid = document.getElementById("books-grid");
  grid.innerHTML = "";

  const list = BIBLE_BOOKS.filter(b => appState.filter === "all" || b.testament === appState.filter);
  list.forEach(book => {
    const bookStars = book.stories.reduce((s, st) => s + countStoryStars(st.id), 0);
    const maxStars = book.stories.length * 3;
    const previewStories = book.stories.slice(0, 4);
    const remainCount = Math.max(0, book.stories.length - previewStories.length);

    const card = document.createElement("div");
    card.className = "book-cover-card";
    card.innerHTML = `
      <div class="book-spine" style="background:${book.spineGradient};">
        <span class="spine-ico">${book.coverIcon}</span>
        <span class="spine-en">${book.enName}</span>
        <span class="book-count-pill">${book.stories.length} 故事</span>
      </div>
      <div class="book-body">
        <div class="book-top-line">
          <span class="book-badge">${book.badge}</span>
          <span class="book-star-count">⭐ ${bookStars} / ${maxStars}</span>
        </div>
        <h3>${book.name}</h3>
        <p class="book-tagline">${book.tagline}</p>
        <div class="book-story-chips">
          ${previewStories.map(st => {
            const doneAll = countStoryStars(st.id) === 3;
            return `<span class="mini-story-chip ${doneAll ? "done" : ""}">${doneAll ? "⭐" : "📖"} ${st.title}</span>`;
          }).join("")}
          ${remainCount > 0 ? `<span class="mini-story-chip more">＋还有 ${remainCount} 个故事 →</span>` : ""}
        </div>
      </div>
    `;
    card.addEventListener("click", () => {
      playSfx("tap");
      showBookDetailView(book.id);
    });
    grid.appendChild(card);
  });
}

function showBookDetailView(bookId) {
  const book = BIBLE_BOOKS.find(b => b.id === bookId);
  if (!book) return;
  appState.bookId = bookId;
  appState.bookFilter = "all";
  document.querySelectorAll("#book-filter-pills .bf-pill").forEach(b => {
    b.classList.toggle("active", b.dataset.bfilter === "all");
  });
  showView("view-book-detail");

  document.getElementById("bd-icon").textContent = book.coverIcon;
  document.getElementById("bd-name").textContent = `${book.name}（${book.enName} · 共 ${book.stories.length} 个故事）`;
  document.getElementById("bd-tagline").textContent = `${book.badge} · ${book.tagline}`;

  const bookStars = book.stories.reduce((s, st) => s + countStoryStars(st.id), 0);
  document.getElementById("bd-progress-pill").textContent = `⭐ 本卷进度：${bookStars} / ${book.stories.length * 3}`;

  renderBookStoriesList(bookId);
}

function renderBookStoriesList(bookId) {
  const book = BIBLE_BOOKS.find(b => b.id === bookId);
  if (!book) return;
  const grid = document.getElementById("book-stories-grid");
  grid.innerHTML = "";

  const items = book.stories
    .map((st, idx) => ({ st, num: idx + 1 }))
    .filter(({ st }) => appState.bookFilter === "all" || countStoryStars(st.id) < 3);

  if (!items.length) {
    grid.innerHTML = `<div class="future-shelf-note" style="grid-column:1/-1;">🎉 太棒啦！本卷书全部 ${book.stories.length} 个故事都已集满三星勋章！</div>`;
    return;
  }

  items.forEach(({ st, num }) => {
    const stars = countStoryStars(st.id);
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);

    const card = document.createElement("div");
    card.className = "story-card";
    card.innerHTML = `
      <div class="story-card-art">
        ${renderStoryArt(st.img, st.title, st.scene)}
        <span class="story-order-badge">第 ${num} 课</span>
      </div>
      <div class="story-card-info">
        <div class="sc-top">
          <span class="sc-ref">📖 ${st.ref}</span>
          <span class="sc-stars">${starStr}</span>
        </div>
        <h3>${st.title}</h3>
        <div class="sc-game-tag">${st.game.title}</div>
      </div>
    `;
    card.addEventListener("click", () => {
      playSfx("tap");
      openStoryStudio(book.id, st.id);
    });
    grid.appendChild(card);
  });
}

// ==================== 六、三步互动课程舞台 ====================

function getCurrentBook() {
  return BIBLE_BOOKS.find(b => b.id === appState.bookId) || null;
}

function getCurrentStory() {
  const b = getCurrentBook();
  return b ? b.stories.find(s => s.id === appState.storyId) || null : null;
}

function openStoryStudio(bookId, storyId) {
  appState.bookId = bookId;
  appState.storyId = storyId;
  appState.pageIdx = 0;
  showView("view-story-studio");

  const book = getCurrentBook();
  const st = getCurrentStory();
  document.getElementById("st-book-badge").textContent = `${book.coverIcon} ${book.name}`;
  document.getElementById("st-story-title").textContent = st.title;
  document.getElementById("st-story-ref").textContent = st.ref;

  updateStudioHeaderStars();
  switchStudioStep("story");
}

function updateStudioHeaderStars() {
  const st = getCurrentStory();
  if (!st) return;
  const p = getStoryProg(st.id);
  const count = countStoryStars(st.id);
  document.getElementById("st-story-stars").textContent = "⭐".repeat(count) + "☆".repeat(3 - count);
  document.getElementById("mark-story").textContent = p.story ? "⭐" : "";
  document.getElementById("mark-game").textContent = p.game ? "⭐" : "";
  document.getElementById("mark-quiz").textContent = p.quiz ? "⭐" : "";
}

function switchStudioStep(step) {
  stopSpeak();
  cleanupActiveGame();
  appState.step = step;

  document.querySelectorAll("#studio-steps-nav .step-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.step === step);
  });
  ["story", "game", "quiz"].forEach(s => {
    document.getElementById(`panel-${s}`).classList.toggle("hidden", s !== step);
  });

  if (step === "story") {
    appState.pageIdx = 0;
    renderStoryPage(true);
  } else if (step === "game") {
    mountCurrentMiniGame();
  } else if (step === "quiz") {
    renderCurrentQuiz(true);
  }
}

// --- Step 1: 渲染绘本页 ---
function renderStoryPage(autoSpeak) {
  const st = getCurrentStory();
  if (!st) return;

  const page = st.pages[appState.pageIdx];
  const vRef = st.verseRef || st.ref;
  document.getElementById("theatre-art-box").innerHTML = renderStoryArt(st.img, st.title, st.scene);
  const vTextEl = document.getElementById("theatre-verse-text");
  const vRefEl = document.getElementById("theatre-verse-ref");
  if (vTextEl && vRefEl) {
    vTextEl.textContent = `📖 金句：「${st.verse}」`;
    vRefEl.textContent = `—— ${vRef}`;
  } else {
    document.getElementById("theatre-verse-ribbon").textContent = `📖 金句：「${st.verse}」—— ${vRef}`;
  }
  document.getElementById("story-page-tag").textContent = page.tag;
  document.getElementById("story-page-text").textContent = page.text;

  const dots = document.getElementById("story-page-dots");
  dots.innerHTML = st.pages.map((_, i) => `<span class="page-dot ${i === appState.pageIdx ? "active" : ""}"></span>`).join("");

  const isFirst = appState.pageIdx === 0;
  const isLast = appState.pageIdx === st.pages.length - 1;
  document.getElementById("btn-prev-page").disabled = isFirst;
  document.getElementById("btn-next-page").classList.toggle("hidden", isLast);
  document.getElementById("btn-go-game").classList.toggle("hidden", !isLast);

  if (isLast) {
    markStoryStepDone(st.id, "story");
  }
  if (autoSpeak) {
    speak(isLast ? `${page.text} 记住金句：${st.verse}` : page.text);
  }
}

// --- Step 2: 挂载故事专属迷你小游戏 ---
function mountCurrentMiniGame() {
  cleanupActiveGame();
  const st = getCurrentStory();
  if (!st) return;

  document.getElementById("mg-title").textContent = st.game.title;
  document.getElementById("mg-instruction").textContent = st.game.instruction;
  document.getElementById("mg-win-banner").classList.add("hidden");

  const book = getCurrentBook();
  const mountBox = document.getElementById("minigame-mount");
  appState.activeGameCleanup = MiniGames.mount(mountBox, st.game, {
    playSfx,
    speak,
    story: { id: st.id, title: st.title, ref: st.ref, bookName: book ? book.name : "" },
    onWin: (msg) => {
      playSfx("win");
      launchConfetti(100);
      markStoryStepDone(st.id, "game");
      document.getElementById("mg-win-text").textContent = `🎉 ${msg}`;
      document.getElementById("mg-win-banner").classList.remove("hidden");
      speak(`过关啦！${msg}`);
    }
  });

  speak(st.game.instruction);
}

// --- Step 3: 渲染 4 档趣味问答与主日学深入讨论 ---
function renderCurrentQuiz(autoSpeak) {
  const st = getCurrentStory();
  if (!st) return;

  if (!st.quizzes[appState.quizTier]) {
    appState.quizTier = "sprout";
  }

  document.querySelectorAll("#quiz-tier-chips .tier-btn").forEach(btn => {
    const exists = Boolean(st.quizzes[btn.dataset.tier]);
    btn.classList.toggle("hidden", !exists);
    btn.classList.toggle("active", btn.dataset.tier === appState.quizTier);
  });

  const qObj = st.quizzes[appState.quizTier] || st.quizzes.sprout;
  const vRef = st.verseRef || st.ref;
  document.getElementById("quiz-mini-art").innerHTML = renderStoryArt(st.img, st.title, st.scene);
  document.getElementById("quiz-question-text").textContent = qObj.q;

  // 渲染主日学课堂深入讨论卡与教师引导
  const discCard = document.getElementById("sunday-discuss-card");
  const discList = document.getElementById("sdc-questions-list");
  const tipBox = document.getElementById("teacher-tip-box");
  const tipText = document.getElementById("teacher-tip-text");
  const tipBtn = document.getElementById("btn-toggle-teacher-tip");
  if (discCard && discList) {
    if (Array.isArray(st.discuss) && st.discuss.length > 0) {
      discCard.classList.remove("hidden");
      discList.innerHTML = st.discuss.map(item => `<li>${item}</li>`).join("");
      if (tipBox && tipText && tipBtn) {
        tipBox.classList.add("hidden");
        tipBtn.classList.toggle("hidden", !st.teacherTip);
        tipBtn.textContent = "👩‍🏫 展开教师引导与福音连结";
        tipText.textContent = st.teacherTip || "";
      }
    } else {
      discCard.classList.add("hidden");
    }
  }

  const book = getCurrentBook();
  const nextBtn = document.getElementById("btn-next-story");
  if (nextBtn && book) {
    const idx = book.stories.findIndex(s => s.id === st.id);
    const hasNext = idx >= 0 && idx < book.stories.length - 1;
    nextBtn.classList.toggle("hidden", !hasNext);
    if (hasNext) {
      nextBtn.textContent = `➡️ 下一课：${book.stories[idx + 1].title}`;
    }
  }

  const feedback = document.getElementById("quiz-feedback");
  const explainEl = document.getElementById("qf-explain");
  feedback.classList.add("hidden");
  feedback.classList.remove("gentle");
  if (explainEl) {
    explainEl.classList.add("hidden");
    explainEl.textContent = "";
  }
  syncQuizClassroomAwardVisibility();

  // 打乱选项顺序，避免正确答案总在第一位
  const shuffledOpts = qObj.options
    .map((o, idx) => ({ ...o, isRight: idx === qObj.answer }))
    .sort(() => Math.random() - 0.5);

  const box = document.getElementById("quiz-options-box");
  box.innerHTML = "";

  shuffledOpts.forEach(opt => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt-btn";
    btn.innerHTML = `<span class="q-opt-ico">${opt.icon}</span><span>${opt.text}</span>`;
    btn.addEventListener("click", () => {
      box.querySelectorAll(".quiz-opt-btn").forEach((b, bi) => {
        b.disabled = true;
        if (shuffledOpts[bi].isRight) b.classList.add("correct");
      });

      feedback.classList.remove("hidden");
      if (explainEl) {
        if (qObj.explain) {
          explainEl.textContent = `💡 经文解析：${qObj.explain}`;
          explainEl.classList.remove("hidden");
        } else {
          explainEl.classList.add("hidden");
        }
      }

      if (opt.isRight) {
        playSfx("win");
        launchConfetti(75);
        markStoryStepDone(st.id, "quiz");
        document.getElementById("qf-title").textContent = "🎉 答对啦！点亮问答勋章星！";
        document.getElementById("qf-verse").textContent = `📖 和合本金句：「${st.verse}」—— ${vRef}`;
        speak(`答对啦！真棒！${st.verse}`);
      } else {
        btn.classList.add("wrong");
        feedback.classList.add("gentle");
        playSfx("gentle");
        document.getElementById("qf-title").textContent = "💛 没关系，正确答案已经用绿色标出来啦！";
        document.getElementById("qf-verse").textContent = `📖 和合本金句：「${st.verse}」—— ${vRef}`;
        speak(`没关系哦，再记一下这个好听的故事吧！${st.verse}`);
      }
      syncQuizClassroomAwardVisibility();
    });
    box.appendChild(btn);
  });

  if (autoSpeak) speak(qObj.q);
}
