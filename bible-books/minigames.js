/**
 * 《圣经故事宝库》多类型专属互动迷你小游戏引擎集 (minigames.js)
 * 18 套贴合圣经故事剧情的真实可玩互动小游戏：
 *  - 全部引擎严守当前故事上下文（绝不串台到其他圣经故事）
 *  - 全套精绘水彩风 SVG 舞台 + 高清 Retina Canvas（彻底修复 iPad Safari 渲染与触屏体验）
 *  - 每个引擎返回 cleanup() 函数，切页或重玩时干净释放定时器与动画帧
 */

let _mgSvgUid = 0;
function mgUid(prefix) {
  return `${prefix}_${++_mgSvgUid}_`;
}

// 为 Canvas 开启高分屏 (Retina / iPad) 清晰缩放
function setupHiDpiCanvas(canvas, logicalW, logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(logicalW * dpr);
  canvas.height = Math.round(logicalH * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// 为「放大镜寻宝」绘制精致水彩风景 SVG 背景（零杂乱 Emoji 遮挡，每个实例独立 defs ID）
function renderSearchBackdropSvg(theme) {
  const u = mgUid("mgs");
  const t = theme || "valley";

  const palettes = {
    nile:    { s1: "#93d5ff", s2: "#dcf5ff", s3: "#fef9db", h1: "#a7db8d", h2: "#69b363", w1: "#5dc0e6", w2: "#2e8bb8" },
    jericho: { s1: "#a8dcff", s2: "#fff2cc", s3: "#fde6a2", h1: "#d9c28c", h2: "#b99a5d", w1: "#b9df89", w2: "#8bc15e" },
    garden:  { s1: "#b2e2ff", s2: "#eef9ff", s3: "#fff7da", h1: "#b9e699", h2: "#74b85e", w1: "#8ee089", w2: "#55a34e" },
    palace:  { s1: "#ffe1b0", s2: "#fff2d4", s3: "#fdf6e4", h1: "#e6cb99", h2: "#cfa86c", w1: "#ebd4a9", w2: "#d6b57e" },
    city:    { s1: "#bde2ff", s2: "#ffefd1", s3: "#fce8c5", h1: "#e3c591", h2: "#c89f62", w1: "#e9d2a4", w2: "#d2b076" },
    desert:  { s1: "#ffd29d", s2: "#ffebc2", s3: "#fff6dc", h1: "#f1cf8a", h2: "#d9ab62", w1: "#e8be72", w2: "#cb994e" },
    sea:     { s1: "#9cd8ff", s2: "#dff4ff", s3: "#fff6da", h1: "#72c5e8", h2: "#3b98c6", w1: "#4ea8d4", w2: "#2879a8" },
    night:   { s1: "#1a2f5c", s2: "#2e4b82", s3: "#4f6da3", h1: "#2c465e", h2: "#1f3548", w1: "#273e55", w2: "#1a2b3d" },
    valley:  { s1: "#a8dcff", s2: "#e8f7ff", s3: "#fff5d6", h1: "#bde596", h2: "#7ec064", w1: "#7ecae6", w2: "#4b9ec2" }
  };
  const p = palettes[t] || palettes.valley;
  const isNight = t === "night";

  let extraScene = "";
  if (t === "nile") {
    extraScene = `
      <path d="M0 165 Q210 140 420 165 T800 160 L800 320 L0 320 Z" fill="url(#${u}w)"/>
      <path d="M0 135 Q160 155 240 245 L0 320 Z" fill="url(#${u}h2)"/>
      <path d="M800 148 Q660 170 610 260 L800 320 Z" fill="url(#${u}h2)"/>
      <g stroke="#2d7a42" stroke-width="5" stroke-linecap="round" opacity="0.8">
        <path d="M48 290 Q40 210 30 165"/><path d="M72 295 Q76 220 84 172"/><path d="M104 300 Q112 230 124 185"/>
        <path d="M710 295 Q700 225 715 178"/><path d="M745 290 Q754 220 768 172"/>
      </g>
      <path d="M190 212 Q320 198 460 214 T720 208" fill="none" stroke="#e0f7ff" stroke-width="3.5" opacity="0.65"/>
      <path d="M240 264 Q380 250 530 266" fill="none" stroke="#e0f7ff" stroke-width="3" opacity="0.55"/>
    `;
  } else if (t === "palace" || t === "city") {
    extraScene = `
      <rect x="44" y="88" width="712" height="190" rx="18" fill="${t === "palace" ? "#fff6e2" : "#f7e6c4"}" fill-opacity="0.72" stroke="#d5b278" stroke-width="3"/>
      <g fill="none" stroke="#d8b477" stroke-width="6" opacity="0.8">
        <path d="M110 268 L110 145 A52 44 0 0 1 214 145 L214 268"/>
        <path d="M348 268 L348 145 A52 44 0 0 1 452 145 L452 268"/>
        <path d="M586 268 L586 145 A52 44 0 0 1 690 145 L690 268"/>
      </g>
      <rect x="0" y="246" width="800" height="74" fill="url(#${u}h2)" opacity="0.75"/>
    `;
  } else if (t === "sea") {
    extraScene = `
      <path d="M0 150 Q400 130 800 150 L800 320 L0 320 Z" fill="url(#${u}w)"/>
      <path d="M0 192 Q100 176 200 192 T400 192 T600 192 T800 192" fill="none" stroke="#e0f7ff" stroke-width="4" opacity="0.65"/>
      <path d="M0 245 Q120 230 240 245 T480 245 T720 245 T800 245" fill="none" stroke="#bae6fd" stroke-width="3.5" opacity="0.55"/>
      <path d="M0 278 Q210 250 410 282 T800 272 L800 320 L0 320 Z" fill="#f3d69d" opacity="0.88"/>
    `;
  } else if (t === "desert" || t === "jericho") {
    extraScene = `
      <path d="M-20 185 Q180 118 390 176 Q580 122 820 180 L820 320 L-20 320 Z" fill="url(#${u}h1)"/>
      <path d="M-20 228 Q260 182 540 226 Q690 202 820 232 L820 320 L-20 320 Z" fill="url(#${u}h2)"/>
      <g opacity="0.82">
        <path d="M98 242 Q104 186 92 154" fill="none" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="72" cy="154" rx="26" ry="9" fill="#529e4c" transform="rotate(-18 72 154)"/>
        <ellipse cx="116" cy="152" rx="26" ry="9" fill="#529e4c" transform="rotate(16 116 152)"/>
        <ellipse cx="94" cy="138" rx="22" ry="8" fill="#63b55a"/>
      </g>
    `;
  } else if (t === "night") {
    extraScene = `
      <g fill="#fef9c3" opacity="0.85">
        <circle cx="95" cy="48" r="2.6"/><circle cx="195" cy="82" r="2.1"/><circle cx="310" cy="40" r="2.8"/>
        <circle cx="470" cy="64" r="2.2"/><circle cx="620" cy="46" r="3"/><circle cx="715" cy="86" r="2.4"/>
      </g>
      <path d="M652 38 A26 26 0 1 0 680 78 A20 20 0 1 1 652 38 Z" fill="#fef08a"/>
      <path d="M-20 210 Q220 148 440 205 Q640 158 820 202 L820 320 L-20 320 Z" fill="url(#${u}h1)"/>
      <path d="M-20 248 Q380 212 820 250 L820 320 L-20 320 Z" fill="url(#${u}h2)"/>
    `;
  } else {
    // valley / garden — 经典山水花草水彩画卷（解决罗马书 1:20 等自然场景稀疏感）
    extraScene = `
      <path d="M-20 198 L138 96 L305 198 Z" fill="#9bc7ae" opacity="0.72"/>
      <path d="M210 204 L392 84 L576 204 Z" fill="#88b89f" opacity="0.68"/>
      <path d="M475 200 L668 92 L825 200 Z" fill="#9ec9b0" opacity="0.72"/>
      <path d="M-10 188 Q210 146 430 184 Q635 148 810 182 L810 320 L-10 320 Z" fill="url(#${u}h1)"/>
      <path d="M-10 232 Q260 196 520 234 Q685 208 810 234 L810 320 L-10 320 Z" fill="url(#${u}h2)"/>
      <path d="M-10 264 Q165 212 280 254 Q395 294 560 248 Q680 216 815 268 L815 304 Q670 252 550 282 Q390 320 265 282 Q155 246 -10 296 Z" fill="url(#${u}w)" opacity="0.8"/>
      <!-- 柔和小花点缀（固定在角落，不挡任何寻宝点） -->
      <g opacity="0.78">
        <circle cx="58" cy="272" r="5" fill="#f472b6"/><circle cx="78" cy="282" r="4.5" fill="#fde047"/>
        <circle cx="722" cy="276" r="5" fill="#f472b6"/><circle cx="745" cy="264" r="4.5" fill="#fde047"/>
      </g>
    `;
  }

  return `
    <svg class="mg-stage-svg" viewBox="0 0 800 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.s1}"/>
          <stop offset="56%" stop-color="${p.s2}"/>
          <stop offset="100%" stop-color="${p.s3}"/>
        </linearGradient>
        <radialGradient id="${u}sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff8c4" stop-opacity="0.92"/>
          <stop offset="60%" stop-color="#fde68a" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${u}h1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.h1}"/>
          <stop offset="100%" stop-color="${p.h2}"/>
        </linearGradient>
        <linearGradient id="${u}h2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.h2}"/>
          <stop offset="100%" stop-color="${p.h2}"/>
        </linearGradient>
        <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.w1}"/>
          <stop offset="100%" stop-color="${p.w2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#${u}sky)"/>
      ${!isNight ? `
        <circle cx="670" cy="64" r="78" fill="url(#${u}sun)"/>
        <g fill="#fffdf8" opacity="0.82">
          <path d="M88 64 Q76 64 76 54 Q76 42 90 42 Q96 28 114 30 Q128 24 142 36 Q158 36 158 50 Q164 64 148 64 Z"/>
          <path d="M402 52 Q392 52 392 43 Q392 33 404 33 Q410 22 426 24 Q438 18 448 28 Q462 28 462 40 Q468 52 454 52 Z"/>
        </g>
      ` : ""}
      ${extraScene}
    </svg>
  `;
}

// 为「星空连点」绘制专属星空 SVG 背景
function renderStarBackdropSvg(theme) {
  const u = mgUid("mgst");
  const isWarm = theme === "covenant" || theme === "patmos";
  return `
    <svg class="mg-stage-svg" viewBox="0 0 800 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isWarm ? "#251c52" : "#152852"}"/>
          <stop offset="68%" stop-color="${isWarm ? "#48347a" : "#2d4c85"}"/>
          <stop offset="100%" stop-color="${isWarm ? "#7b5ea8" : "#4b6ea8"}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill="url(#${u}sk)"/>
      <g fill="#fef9c3" opacity="0.55">
        <circle cx="52" cy="36" r="2"/><circle cx="145" cy="70" r="1.8"/><circle cx="240" cy="32" r="2.2"/>
        <circle cx="350" cy="58" r="1.6"/><circle cx="465" cy="28" r="2.4"/><circle cx="590" cy="62" r="1.8"/>
        <circle cx="710" cy="34" r="2.2"/><circle cx="760" cy="95" r="1.6"/><circle cx="98" cy="128" r="1.6"/>
      </g>
      <path d="M0 226 Q220 194 460 222 Q650 200 800 224 L800 300 L0 300 Z" fill="${theme === "patmos" ? "#245c8a" : "#b98a4a"}"/>
      <path d="M0 256 Q360 234 800 258 L800 300 L0 300 Z" fill="${theme === "patmos" ? "#1d4a70" : "#9c6f34"}"/>
    </svg>
  `;
}

// 通用故事自适应通关兜底语（防止任何遗漏出现跨故事串台）
function storyFallbackWin(cfg, story, genericMsg) {
  if (cfg && cfg.winMsg) return cfg.winMsg;
  if (story && story.title) return `太棒啦！你顺利完成了《${story.title}》的互动挑战！`;
  return genericMsg;
}

const MiniGames = {
  mount(container, gameCfg, helpers) {
    container.innerHTML = "";
    const type = gameCfg.type;
    const runners = {
      sort_scene: this.runSortScene,
      memory_match: this.runMemoryMatch,
      sequence_story: this.runSequenceStory,
      hidden_search: this.runHiddenSearch,
      redsea_action: this.runRedSeaAction,
      catch_manna: this.runCatchManna,
      star_connect: this.runStarConnect,
      step_rhythm: this.runStepRhythm,
      build_house: this.runBuildHouse,
      lower_mat: this.runLowerMat,
      calm_storm: this.runCalmStorm,
      care_kit: this.runCareKit,
      fill_jars: this.runFillJars,
      share_loaves: this.runShareLoaves,
      trumpet_march: this.runTrumpetMarch,
      harp_melody: this.runHarpMelody,
      slingshot_target: this.runSlingshotTarget,
      sleepy_lions: this.runSleepyLions
    };
    const fn = runners[type];
    if (!fn) {
      container.innerHTML = `<div class="mg-placeholder">小游戏准备中...</div>`;
      return () => {};
    }
    return fn.call(this, container, gameCfg, helpers) || (() => {});
  },

  // 1. 分类归位互动（动态读取 zones，绝不硬编码“蓝天/大海/草地”）
  runSortScene(container, cfg, { playSfx, onWin, story }) {
    let selectedId = null;
    const placed = new Set();
    const items = [...cfg.items].sort(() => Math.random() - 0.5);
    const zoneNames = cfg.zones.map(z => z.label).join(" / ");
    const colCount = Math.min(cfg.zones.length, 3);
    const winMsg = storyFallbackWin(cfg, story, "太棒啦！全部准确归类，你把这课的圣经真理记牢啦！");

    container.innerHTML = `
      <div class="mg-sort-zones" style="grid-template-columns:repeat(${colCount}, 1fr);">
        ${cfg.zones.map(z => `
          <div class="mg-drop-zone" data-zone="${z.id}" style="background:${z.bg};border-color:${z.border};">
            <div class="mg-zone-title">${z.label}</div>
            <div class="mg-zone-items" id="zone-box-${z.id}"></div>
          </div>
        `).join("")}
      </div>
      <div class="mg-status-hint" id="sort-hint">👆 先点选下方卡片，再点击上方对应的分类区（${zoneNames}）！</div>
      <div class="mg-sort-tray" id="sort-tray"></div>
    `;

    const tray = container.querySelector("#sort-tray");
    const hint = container.querySelector("#sort-hint");

    function renderTray() {
      tray.innerHTML = "";
      items.forEach(item => {
        if (placed.has(item.id)) return;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `mg-sort-chip ${selectedId === item.id ? "selected" : ""}`;
        chip.draggable = true;
        chip.innerHTML = `<span class="chip-emo">${item.emoji}</span><span>${item.name}</span>`;
        chip.addEventListener("click", () => {
          selectedId = item.id;
          playSfx("tap");
          hint.textContent = `✨ 已选中【${item.name}】，快点击上方属于它的分类区吧！`;
          renderTray();
        });
        chip.addEventListener("dragstart", (e) => {
          selectedId = item.id;
          e.dataTransfer.setData("text/plain", item.id);
        });
        tray.appendChild(chip);
      });
    }

    function tryPlace(itemId, zoneId) {
      const item = items.find(x => x.id === itemId);
      if (!item || placed.has(item.id)) return;
      if (item.zone === zoneId) {
        placed.add(item.id);
        selectedId = null;
        playSfx("good");
        const box = container.querySelector(`#zone-box-${zoneId}`);
        const badge = document.createElement("span");
        badge.className = "mg-placed-pill";
        badge.textContent = `${item.emoji} ${item.name}`;
        box.appendChild(badge);
        hint.textContent = `🎉 太棒啦！【${item.name}】归类正确（${placed.size} / ${items.length}）！`;
        renderTray();
        if (placed.size === items.length) {
          onWin(winMsg);
        }
      } else {
        playSfx("gentle");
        hint.textContent = `🤔 再想想看，【${item.name}】应该放到哪一个分类区里呢？再试一次！`;
      }
    }

    container.querySelectorAll(".mg-drop-zone").forEach(zoneEl => {
      zoneEl.addEventListener("click", () => {
        if (selectedId) tryPlace(selectedId, zoneEl.dataset.zone);
      });
      zoneEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        zoneEl.classList.add("drag-over");
      });
      zoneEl.addEventListener("dragleave", () => zoneEl.classList.remove("drag-over"));
      zoneEl.addEventListener("drop", (e) => {
        e.preventDefault();
        zoneEl.classList.remove("drag-over");
        const id = e.dataTransfer.getData("text/plain") || selectedId;
        if (id) tryPlace(id, zoneEl.dataset.zone);
      });
    });

    renderTray();
    return () => {};
  },

  // 2. 记忆翻牌配对
  runMemoryMatch(container, cfg, { playSfx, onWin, story }) {
    const deck = [];
    cfg.pairs.forEach(p => {
      deck.push({ ...p, uid: p.id + "_a" });
      deck.push({ ...p, uid: p.id + "_b" });
    });
    deck.sort(() => Math.random() - 0.5);

    let flipped = [];
    let matchedCount = 0;
    let locked = false;
    const winMsg = storyFallbackWin(cfg, story, "全部配对成功！真棒的记忆力！");

    container.innerHTML = `
      <div class="mg-status-hint" id="mem-hint">🃏 翻开两张相同的图卡配成一对！（已配对 0 / ${cfg.pairs.length} 对）</div>
      <div class="mg-memory-grid" id="mem-grid"></div>
    `;
    const grid = container.querySelector("#mem-grid");
    const hint = container.querySelector("#mem-hint");

    deck.forEach((card, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mg-mem-card";
      btn.dataset.idx = idx;
      btn.innerHTML = `
        <div class="mem-front">✨</div>
        <div class="mem-back">
          <span class="mem-emo">${card.emoji}</span>
          <span class="mem-name">${card.name}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (locked || btn.classList.contains("is-flipped") || btn.classList.contains("is-matched")) return;
        playSfx("tap");
        btn.classList.add("is-flipped");
        flipped.push({ card, btn });

        if (flipped.length === 2) {
          locked = true;
          const [first, second] = flipped;
          if (first.card.id === second.card.id) {
            matchedCount++;
            setTimeout(() => {
              first.btn.classList.add("is-matched");
              second.btn.classList.add("is-matched");
              playSfx("good");
              hint.textContent = `🎉 配对成功：【${first.card.name}】！（${matchedCount} / ${cfg.pairs.length} 对）`;
              flipped = [];
              locked = false;
              if (matchedCount === cfg.pairs.length) {
                onWin(winMsg);
              }
            }, 300);
          } else {
            setTimeout(() => {
              playSfx("gentle");
              first.btn.classList.remove("is-flipped");
              second.btn.classList.remove("is-flipped");
              flipped = [];
              locked = false;
            }, 680);
          }
        }
      });
      grid.appendChild(btn);
    });

    return () => {};
  },

  // 3. 故事多格排顺序
  runSequenceStory(container, cfg, { playSfx, onWin, story }) {
    const shuffled = [...cfg.steps].sort(() => Math.random() - 0.5);
    let chosen = [];
    const total = cfg.steps.length;
    const winMsg = storyFallbackWin(cfg, story, "完全正确！你把整个圣经故事的顺序记得清清楚楚！");

    container.innerHTML = `
      <div class="mg-seq-slots" id="seq-slots"></div>
      <div class="mg-status-hint" id="seq-hint">👇 按故事从先到后的顺序，依次点击下面的 ${total} 张画卡！</div>
      <div class="mg-seq-pool" id="seq-pool"></div>
      <div class="mg-seq-actions">
        <button type="button" class="bb-btn-soft" id="btn-seq-reset">🔄 重新排列</button>
        <button type="button" class="bb-btn-gold" id="btn-seq-check" disabled>✅ 检查顺序！</button>
      </div>
    `;

    const slotsEl = container.querySelector("#seq-slots");
    const poolEl = container.querySelector("#seq-pool");
    const hint = container.querySelector("#seq-hint");
    const checkBtn = container.querySelector("#btn-seq-check");

    function render() {
      slotsEl.innerHTML = "";
      for (let i = 0; i < total; i++) {
        const item = chosen[i];
        const slot = document.createElement("div");
        slot.className = `mg-seq-slot ${item ? "filled" : ""}`;
        slot.innerHTML = item
          ? `<div class="seq-num">${i + 1}</div><div class="seq-ico">${item.icon}</div><div class="seq-tit">${item.title}</div>`
          : `<div class="seq-num">${i + 1}</div><div class="seq-empty">第 ${i + 1} 步</div>`;
        if (item) {
          slot.title = "点击撤回";
          slot.addEventListener("click", () => {
            chosen.splice(i, 1);
            playSfx("tap");
            render();
          });
        }
        slotsEl.appendChild(slot);
      }

      poolEl.innerHTML = "";
      shuffled.forEach(step => {
        const used = chosen.some(c => c.order === step.order);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mg-seq-card";
        btn.disabled = used;
        btn.innerHTML = `
          <div class="seq-ico">${step.icon}</div>
          <div class="seq-tit">${step.title}</div>
          <div class="seq-desc">${step.desc}</div>
        `;
        btn.addEventListener("click", () => {
          if (chosen.length < total) {
            chosen.push(step);
            playSfx("tap");
            render();
          }
        });
        poolEl.appendChild(btn);
      });

      checkBtn.disabled = chosen.length < total;
    }

    container.querySelector("#btn-seq-reset").addEventListener("click", () => {
      chosen = [];
      hint.textContent = `👇 重新按顺序点选 ${total} 张故事画卡吧！`;
      render();
    });

    checkBtn.addEventListener("click", () => {
      const ok = chosen.every((c, idx) => c.order === idx + 1);
      if (ok) {
        playSfx("good");
        onWin(winMsg);
      } else {
        playSfx("gentle");
        hint.textContent = "💛 差一点点哦！点上面的卡片可以撤回调整，再排一次看看！";
      }
    });

    render();
    return () => {};
  },

  // 4. 放大镜画中寻宝（全新水彩风 SVG 风景画布 + 高对比度发光绘本徽章 + iPad 触控友好）
  runHiddenSearch(container, cfg, { playSfx, speak, onWin, story }) {
    const found = new Set();
    const winMsg = storyFallbackWin(cfg, story, "火眼金睛大侦探！所有故事宝贝全部找齐啦！");
    const bgSvg = renderSearchBackdropSvg(cfg.bgTheme || "valley");

    container.innerHTML = `
      <div class="mg-search-stage" id="search-stage">
        <div class="mg-search-bg-layer">${bgSvg}</div>
        <div class="mg-magnifier-ring" id="mag-ring">🔍</div>
      </div>
      <div class="mg-status-hint" id="search-hint">🔍 在水彩画卷中点击或移动放大镜，找出下面全部 ${cfg.targets.length} 样宝贝吧！（已找到 0 / ${cfg.targets.length}）</div>
      <div class="mg-search-checklist" id="search-checklist"></div>
    `;

    const stage = container.querySelector("#search-stage");
    const mag = container.querySelector("#mag-ring");
    const hint = container.querySelector("#search-hint");
    const checklist = container.querySelector("#search-checklist");

    const moveMag = (e) => {
      const r = stage.getBoundingClientRect();
      mag.style.left = `${e.clientX - r.left}px`;
      mag.style.top = `${e.clientY - r.top}px`;
      mag.style.opacity = "1";
    };
    stage.addEventListener("pointermove", moveMag);
    stage.addEventListener("pointerdown", moveMag);
    stage.addEventListener("pointerleave", () => { mag.style.opacity = "0"; });

    cfg.targets.forEach(t => {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = "mg-hidden-target";
      // 限制在画布安全边距内（10%~90%, 16%~84%），避免在窄屏或 iPad 上被裁切
      const safeX = Math.max(10, Math.min(90, Number(t.x) || 50));
      const safeY = Math.max(16, Math.min(84, Number(t.y) || 50));
      spot.style.left = `${safeX}%`;
      spot.style.top = `${safeY}%`;
      spot.setAttribute("aria-label", t.name);
      spot.innerHTML = `<span class="ht-emo">${t.emoji}</span>`;
      spot.addEventListener("click", (e) => {
        e.stopPropagation();
        if (found.has(t.id)) return;
        found.add(t.id);
        spot.classList.add("found");
        spot.innerHTML = `<span class="ht-emo">${t.emoji}</span><span class="ht-check">✓</span>`;
        playSfx("good");
        hint.textContent = `✨ 找到【${t.name}】！（${found.size}/${cfg.targets.length}）${t.tip}`;
        speak(t.tip);
        renderChecklist();
        if (found.size === cfg.targets.length) {
          setTimeout(() => onWin(winMsg), 600);
        }
      });
      stage.appendChild(spot);
    });

    function renderChecklist() {
      checklist.innerHTML = cfg.targets.map(t => `
        <div class="mg-check-pill ${found.has(t.id) ? "done" : ""}">
          <span>${t.emoji}</span><span>${t.name}</span>${found.has(t.id) ? "<span>✓</span>" : ""}
        </div>
      `).join("");
    }
    renderChecklist();
    return () => {};
  },

  // 5. 举杖分红海（高清 Retina Canvas 实时护送）
  runRedSeaAction(container, cfg, { playSfx, onWin, story }) {
    const countLabel = cfg.countLabel || "🐑 平安过海";
    const btnLabel = cfg.btnLabel || "🪄 按住举起木杖分红海！（或按住空格）";
    const winMsg = storyFallbackWin(cfg, story, "哇！神大能地分开红海，所有小伙伴和小羊都走干地平安过海啦！");

    container.innerHTML = `
      <div class="mg-canvas-wrap">
        <canvas id="redsea-canvas"></canvas>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="rs-counter">${countLabel}：0 / ${cfg.goalCount}</div>
        <button type="button" class="bb-btn-gold mg-hold-btn" id="btn-hold-staff">${btnLabel}</button>
      </div>
    `;

    const canvas = container.querySelector("#redsea-canvas");
    const ctx = setupHiDpiCanvas(canvas, 760, 300);
    const holdBtn = container.querySelector("#btn-hold-staff");
    const counterEl = container.querySelector("#rs-counter");

    let holding = false;
    let gapHalf = 36;
    let saved = 0;
    let finished = false;
    let rafId = null;
    let frame = 0;

    const walkers = [];
    const walkerIcons = ["👧", "👦", "🐑", "👩‍👧", "🐑", "🧒"];

    function spawnWalker() {
      if (walkers.length < 2 && saved + walkers.length < cfg.goalCount) {
        walkers.push({
          y: 282,
          x: 380 + (Math.random() - 0.5) * 44,
          speed: 1.55 + Math.random() * 0.4,
          icon: walkerIcons[(saved + walkers.length) % walkerIcons.length]
        });
      }
    }

    const onDown = (e) => { e.preventDefault(); holding = true; holdBtn.classList.add("pressing"); };
    const onUp = () => { holding = false; holdBtn.classList.remove("pressing"); };
    const onKeyDown = (e) => { if (e.code === "Space") { e.preventDefault(); holding = true; holdBtn.classList.add("pressing"); } };
    const onKeyUp = (e) => { if (e.code === "Space") { holding = false; holdBtn.classList.remove("pressing"); } };

    holdBtn.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    function loop() {
      frame++;
      const targetGap = holding ? 128 : 42;
      gapHalf += (targetGap - gapHalf) * 0.1;

      if (frame % 55 === 0) spawnWalker();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, 300);
      skyGrad.addColorStop(0, "#bae6fd");
      skyGrad.addColorStop(1, "#fef9db");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 760, 300);

      // 中间干地与沙滩纹理
      const sandGrad = ctx.createLinearGradient(0, 0, 0, 300);
      sandGrad.addColorStop(0, "#f5d796");
      sandGrad.addColorStop(1, "#e7be72");
      ctx.fillStyle = sandGrad;
      ctx.fillRect(380 - gapHalf, 0, gapHalf * 2, 300);

      // 左右海水墙渐变
      const waveOff = Math.sin(frame * 0.08) * 6;
      const seaGrad = ctx.createLinearGradient(0, 0, 0, 300);
      seaGrad.addColorStop(0, "#38bdf8");
      seaGrad.addColorStop(1, "#0284c7");
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, 0, 380 - gapHalf + waveOff, 300);
      ctx.fillRect(380 + gapHalf - waveOff, 0, 760, 300);

      // 水墙泡沫边
      ctx.fillStyle = "rgba(224, 247, 255, 0.9)";
      ctx.fillRect(380 - gapHalf + waveOff - 10, 0, 12, 300);
      ctx.fillRect(380 + gapHalf - waveOff - 2, 0, 12, 300);

      // 水墙里的小鱼
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🐠", 95 + Math.sin(frame * 0.04) * 18, 120);
      ctx.fillText("🐟", 650 + Math.cos(frame * 0.04) * 18, 185);

      if (holding) {
        const sunG = ctx.createRadialGradient(380, 38, 10, 380, 38, 86);
        sunG.addColorStop(0, "rgba(254, 240, 138, 0.72)");
        sunG.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = sunG;
        ctx.beginPath();
        ctx.arc(380, 38, 86, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "34px sans-serif";
      ctx.fillText(holding ? "🪄✨" : "🪄", 380, 46);

      const pathOpen = gapHalf > 86;
      for (let i = walkers.length - 1; i >= 0; i--) {
        const w = walkers[i];
        if (pathOpen) w.y -= w.speed * 1.4;
        else w.y = Math.min(282, w.y + 0.25);

        ctx.font = "30px sans-serif";
        ctx.fillText(w.icon, w.x, w.y);

        if (w.y < 52) {
          walkers.splice(i, 1);
          saved++;
          playSfx("good");
          counterEl.textContent = `${countLabel}：${saved} / ${cfg.goalCount}`;
          if (saved >= cfg.goalCount && !finished) {
            finished = true;
            onWin(winMsg);
          }
        }
      }

      if (!finished) rafId = requestAnimationFrame(loop);
    }

    spawnWalker();
    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  },

  // 6. 接祝福果篮（高清 Retina Canvas）
  runCatchManna(container, cfg, { playSfx, onWin, story }) {
    const good1 = cfg.goodIcon1 || "🍞";
    const good2 = cfg.goodIcon2 || "💧";
    const badIcon = cfg.badIcon || "🪨";
    const labelName = cfg.labelName || "恩典收获";
    const winMsg = storyFallbackWin(cfg, story, `满满一篮${labelName}！感谢天父丰盛的供应与看顾！`);

    container.innerHTML = `
      <div class="mg-canvas-wrap">
        <canvas id="manna-canvas"></canvas>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="mn-counter">🧺 已收集${labelName}：0 / ${cfg.goalScore}</div>
        <span class="mg-mini-tip">👆 在画布上左右拖动小竹篮，接住 ${good1}${good2}，避开 ${badIcon}！</span>
      </div>
    `;

    const canvas = container.querySelector("#manna-canvas");
    const ctx = setupHiDpiCanvas(canvas, 760, 300);
    const counterEl = container.querySelector("#mn-counter");

    let basketX = 380;
    let score = 0;
    let finished = false;
    let frame = 0;
    let rafId = null;
    const drops = [];

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const relX = ((e.clientX - r.left) / r.width) * 760;
      basketX = Math.max(55, Math.min(705, relX));
    };
    const onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") basketX = Math.max(55, basketX - 36);
      if (e.key === "ArrowRight" || e.key === "d") basketX = Math.min(705, basketX + 36);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);
    window.addEventListener("keydown", onKey);

    function loop() {
      frame++;
      if (frame % 32 === 0) {
        const isRock = Math.random() < 0.2;
        drops.push({
          x: 60 + Math.random() * 640,
          y: -15,
          vy: 2.1 + Math.random() * 1.4,
          isRock,
          icon: isRock ? badIcon : (Math.random() < 0.7 ? good1 : good2)
        });
      }

      const g = ctx.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, "#cfeaff");
      g.addColorStop(0.55, "#fff8e7");
      g.addColorStop(1, "#e7c98f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 760, 300);

      // 柔和山坡地平线
      ctx.fillStyle = "#cde5a4";
      ctx.beginPath();
      ctx.moveTo(0, 260);
      ctx.quadraticCurveTo(220, 224, 460, 256);
      ctx.quadraticCurveTo(640, 232, 760, 255);
      ctx.lineTo(760, 300);
      ctx.lineTo(0, 300);
      ctx.closePath();
      ctx.fill();

      ctx.font = "28px sans-serif";
      ctx.textAlign = "center";
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy;
        ctx.fillText(d.icon, d.x, d.y);

        if (d.y > 236 && d.y < 278 && Math.abs(d.x - basketX) < 54) {
          drops.splice(i, 1);
          if (d.isRock) {
            playSfx("gentle");
          } else {
            score++;
            playSfx("good");
            counterEl.textContent = `🧺 已收集${labelName}：${score} / ${cfg.goalScore}`;
            if (score >= cfg.goalScore && !finished) {
              finished = true;
              onWin(winMsg);
            }
          }
        } else if (d.y > 320) {
          drops.splice(i, 1);
        }
      }

      ctx.fillStyle = "#d49b54";
      ctx.strokeStyle = "#7c4a1d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(basketX - 46, 244, 92, 36, [6, 6, 22, 22]);
      else ctx.rect(basketX - 46, 244, 92, 36);
      ctx.fill();
      ctx.stroke();
      ctx.font = "26px sans-serif";
      ctx.fillText("🧺", basketX, 270);

      if (!finished) rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKey);
    };
  },

  // 7. 星空连点成光（支持按故事切换主题，绝不把亚伯拉罕/雅各/拔摩海岛变成东方博士！）
  runStarConnect(container, cfg, { playSfx, onWin, story }) {
    let nextNum = 1;
    const pts = cfg.points || [];
    const theme = cfg.theme || (story && story.id && story.id.includes("wisemen") ? "bethlehem" : "stars");
    const moverIcon = cfg.moverIcon || (theme === "bethlehem" ? "🐪 👑 🐪" : (theme === "patmos" ? "🏝️📖" : "🙏✨"));
    const goalIcon = cfg.goalIcon || (theme === "bethlehem" ? "🏡✨" : (theme === "patmos" ? "🕯️✨" : "🌟✨"));
    const doneHint = cfg.doneHint || "🌟 璀璨星光全部连成一线，神的信实应许永不落空！";
    const winMsg = storyFallbackWin(cfg, story, "星光全部点亮！神的应许如满天繁星一样信实璀璨！");

    container.innerHTML = `
      <div class="mg-star-stage" id="star-stage">
        <div class="mg-search-bg-layer">${renderStarBackdropSvg(theme)}</div>
        <svg class="mg-star-svg" viewBox="0 0 100 100" preserveAspectRatio="none" id="star-lines"></svg>
        <div class="mg-camels-row" id="camels-row">${moverIcon}</div>
        <div class="mg-bethlehem-home">${goalIcon}</div>
      </div>
      <div class="mg-status-hint" id="star-hint">⭐ 请按数字顺序点击闪烁的星星：先点【1】号星星！</div>
    `;

    const stage = container.querySelector("#star-stage");
    const svg = container.querySelector("#star-lines");
    const hint = container.querySelector("#star-hint");
    const mover = container.querySelector("#camels-row");

    pts.forEach(p => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `mg-star-node ${p.n === 1 ? "is-next" : ""}`;
      btn.style.left = `${p.x}%`;
      btn.style.top = `${p.y}%`;
      btn.dataset.n = p.n;
      btn.innerHTML = `<span>⭐</span><small>${p.n}</small>`;

      btn.addEventListener("click", () => {
        if (p.n !== nextNum) {
          playSfx("gentle");
          hint.textContent = `✨ 找一找闪着金光的【${nextNum}】号星星哦！`;
          return;
        }
        playSfx("good");
        btn.classList.remove("is-next");
        btn.classList.add("is-lit");

        if (nextNum > 1) {
          const prev = pts[nextNum - 2];
          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", prev.x);
          line.setAttribute("y1", prev.y);
          line.setAttribute("x2", p.x);
          line.setAttribute("y2", p.y);
          line.setAttribute("stroke", "#fde047");
          line.setAttribute("stroke-width", "1.4");
          line.setAttribute("stroke-linecap", "round");
          svg.appendChild(line);
        }

        mover.style.left = `${10 + (nextNum / pts.length) * 65}%`;
        nextNum++;

        if (nextNum > pts.length) {
          hint.textContent = doneHint;
          onWin(winMsg);
        } else {
          hint.textContent = `⭐ 太棒了！接下来请点【${nextNum}】号星星！`;
          const nextEl = stage.querySelector(`.mg-star-node[data-n="${nextNum}"]`);
          if (nextEl) nextEl.classList.add("is-next");
        }
      });

      stage.appendChild(btn);
    });

    return () => {};
  },

  // 8. 信心节拍踏步（全故事定制，绝不把亚伯拉罕/约旦河/乃缦都叫彼得海面行走！）
  runStepRhythm(container, cfg, { playSfx, onWin, story }) {
    let steps = 0;
    let isGolden = true;
    let finished = false;
    const total = cfg.stepsNeeded || 6;
    const charIcon = cfg.charIcon || "🚶‍♂️";
    const goalIcon = cfg.goalIcon || "✨🏁";
    const beaconGo = cfg.beaconGo || "✨ 金光亮起！抓住时机凭信心向前一步！";
    const beaconWait = cfg.beaconWait || "🌊 稍微等一秒，等金色光芒亮起再走哦~";
    const btnLabel = cfg.btnLabel || "👣 凭信心迈出一步！";
    const countLabel = cfg.countLabel || "👣 信心进度";
    const winMsg = storyFallbackWin(cfg, story, "太棒啦！你凭着坚定的信心稳稳走完全程！");

    const u = mgUid("mgw");
    container.innerHTML = `
      <div class="mg-water-stage">
        <svg class="mg-stage-svg" viewBox="0 0 800 220" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffd9a8"/><stop offset="100%" stop-color="#fff4d2"/>
            </linearGradient>
            <linearGradient id="${u}sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6ac2e6"/><stop offset="100%" stop-color="#2e83b0"/>
            </linearGradient>
          </defs>
          <rect width="800" height="102" fill="url(#${u}sky)"/>
          <rect y="102" width="800" height="118" fill="url(#${u}sea)"/>
          <path d="M0 124 Q100 110 200 124 T400 124 T600 124 T800 124" fill="none" stroke="#e0f7ff" stroke-width="3.5" opacity="0.65"/>
          <path d="M0 170 Q120 156 240 170 T480 170 T720 170 T800 170" fill="none" stroke="#bae6fd" stroke-width="3" opacity="0.5"/>
          <ellipse cx="420" cy="146" rx="280" ry="18" fill="#fef08a" opacity="0.24"/>
        </svg>
        <div class="mg-peter-char" id="peter-char" style="left:10%;">${charIcon}</div>
        <div class="mg-jesus-goal">${goalIcon}</div>
        <div class="mg-rhythm-beacon golden" id="rhythm-beacon">${beaconGo}</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="pr-counter">${countLabel}：0 / ${total}</div>
        <button type="button" class="bb-btn-gold" id="btn-peter-step">${btnLabel}</button>
      </div>
    `;

    const beacon = container.querySelector("#rhythm-beacon");
    const charEl = container.querySelector("#peter-char");
    const counterEl = container.querySelector("#pr-counter");
    const stepBtn = container.querySelector("#btn-peter-step");

    const timer = setInterval(() => {
      if (finished) return;
      isGolden = !isGolden;
      beacon.className = `mg-rhythm-beacon ${isGolden ? "golden" : "wave"}`;
      beacon.textContent = isGolden ? beaconGo : beaconWait;
    }, 1080);

    stepBtn.addEventListener("click", () => {
      if (finished) return;
      if (isGolden) {
        steps++;
        playSfx("good");
        charEl.style.left = `${10 + (steps / total) * 68}%`;
        counterEl.textContent = `${countLabel}：${steps} / ${total}`;
        if (steps >= total) {
          finished = true;
          clearInterval(timer);
          stepBtn.disabled = true;
          onWin(winMsg);
        }
      } else {
        playSfx("gentle");
        beacon.textContent = "💛 稳住别急！等金色光芒亮起时再点击！";
      }
    });

    return () => clearInterval(timer);
  },

  // 9. 同心建造舞台（精绘 SVG 建筑；仅聪明建房人启用“磐石vs沙土”地基测试，其余建造故事直接优雅搭建！）
  runBuildHouse(container, cfg, { playSfx, onWin, story }) {
    const isWiseBuilder = cfg.foundationChoice === true || (story && (story.id === "mat_builder" || story.id === "mat_wise_builder"));
    const stageTheme = cfg.stageTheme || (isWiseBuilder ? "house" : "temple");
    const completeTitle = cfg.completeTitle || "✨ 全部建造完成！点击下方按钮献上感恩见证！";
    const testBtnLabel = cfg.testBtnLabel || (isWiseBuilder ? "🌧️ 召唤大风雨测试！" : "🎉 献上感恩赞美！");
    const winMsg = storyFallbackWin(
      cfg,
      story,
      isWiseBuilder
        ? "磐石上的小屋纹丝不动！听见耶稣的话又认真做到，生命最稳固！"
        : "太棒啦！你们同心合意照着神的心意顺利建成了！"
    );

    const built = new Set();
    const u = mgUid("mgb");

    const roofColors = {
      house:     { fill: "#ef6c6c", stroke: "#991b1b" },
      tabernacle:{ fill: "#7c3aed", stroke: "#4c1d95" },
      booth:     { fill: "#22c55e", stroke: "#15803d" },
      temple:    { fill: "#f59e0b", stroke: "#92400e" },
      wall:      { fill: "#94a3b8", stroke: "#475569" },
      monument:  { fill: "#eab308", stroke: "#854d0e" }
    };
    const rc = roofColors[stageTheme] || roofColors.temple;

    container.innerHTML = `
      <div class="mg-house-stage" id="house-stage">
        <svg class="mg-stage-svg" viewBox="0 0 800 250" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#fefce8"/>
            </linearGradient>
            <linearGradient id="${u}gr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#a7df88"/><stop offset="100%" stop-color="#68aa4e"/>
            </linearGradient>
          </defs>
          <rect width="800" height="170" fill="url(#${u}sky)"/>
          <path d="M0 164 Q400 144 800 164 L800 250 L0 250 Z" fill="url(#${u}gr)"/>
        </svg>
        <div class="mg-rain-layer hidden" id="rain-layer">${isWiseBuilder ? "🌧️ 💨 🌧️ 💨 🌧️" : "✨ 🌟 🌈 🌟 ✨"}</div>
        <div class="mg-house-preview">
          <svg class="hb-svg-house" viewBox="0 0 260 170" xmlns="http://www.w3.org/2000/svg">
            <!-- 屋顶/顶盖 -->
            <g id="hb-roof" class="hb-part hidden">
              <polygon points="28,74 130,14 232,74" fill="${rc.fill}" stroke="${rc.stroke}" stroke-width="4" stroke-linejoin="round"/>
              <circle cx="130" cy="48" r="10" fill="#fef08a" stroke="${rc.stroke}" stroke-width="2.5"/>
            </g>
            <!-- 主体墙面 -->
            <g id="hb-wall" class="hb-part hidden">
              <rect x="46" y="72" width="168" height="74" rx="8" fill="#fff7df" stroke="#8b5a2b" stroke-width="4"/>
            </g>
            <!-- 门/入口 -->
            <g id="hb-door" class="hb-part hidden">
              <rect x="110" y="96" width="40" height="50" rx="20" fill="#d97706" stroke="#78350f" stroke-width="3"/>
              <circle cx="140" cy="124" r="3.5" fill="#fef08a"/>
            </g>
            <!-- 窗户/灯火装饰 -->
            <g id="hb-window" class="hb-part hidden">
              <circle cx="78" cy="108" r="14" fill="#bae6fd" stroke="#8b5a2b" stroke-width="3"/>
              <circle cx="182" cy="108" r="14" fill="#bae6fd" stroke="#8b5a2b" stroke-width="3"/>
            </g>
            <!-- 坚固基石底座 -->
            <rect x="20" y="144" width="220" height="20" rx="10" fill="#94a3b8" stroke="#475569" stroke-width="3"/>
          </svg>
          <div class="hb-base ${isWiseBuilder ? "" : "rock-ready"}" id="hb-base">
            ${isWiseBuilder ? "❓ 请先选择建造地基" : "✨ 同心建造工程准备就绪"}
          </div>
        </div>
      </div>
      <div class="mg-status-hint" id="house-hint">
        ${isWiseBuilder ? "第一步：要把房子盖在【坚固磐石】还是【松软沙土】上呢？" : "👇 依次点击下方建造部件，把工程一步步完成吧！"}
      </div>
      <div class="mg-house-controls" id="house-controls"></div>
    `;

    const hint = container.querySelector("#house-hint");
    const controls = container.querySelector("#house-controls");
    const baseEl = container.querySelector("#hb-base");

    function renderParts() {
      controls.innerHTML = "";
      cfg.parts.forEach(p => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bb-btn-soft";
        btn.disabled = built.has(p.id);
        btn.textContent = `${p.emoji} ${built.has(p.id) ? "已完成：" : "搭建"}${p.name}`;
        btn.addEventListener("click", () => {
          built.add(p.id);
          playSfx("tap");
          const partEl = container.querySelector(`#hb-${p.id}`);
          if (partEl) partEl.classList.remove("hidden");
          baseEl.textContent = `🏗️ 建造进度：${built.size} / ${cfg.parts.length}`;
          renderParts();
          if (built.size === cfg.parts.length) {
            showFinishStep();
          }
        });
        controls.appendChild(btn);
      });
    }

    function showFinishStep() {
      hint.textContent = completeTitle;
      controls.innerHTML = `<button type="button" class="bb-btn-gold" id="btn-storm-test">${testBtnLabel}</button>`;
      container.querySelector("#btn-storm-test").addEventListener("click", (e) => {
        e.currentTarget.disabled = true;
        const rain = container.querySelector("#rain-layer");
        rain.classList.remove("hidden");
        playSfx("good");
        if (isWiseBuilder) {
          hint.textContent = "🌧️ 哗啦啦！大风大雨吹过来了……可是磐石上的小屋稳稳不动！";
          setTimeout(() => {
            rain.textContent = "🌈 ☀️ 🌈 ☀️ 🌈";
            onWin(winMsg);
          }, 1300);
        } else {
          hint.textContent = "✨ 荣耀归于天父！全部建造圆满落成！";
          setTimeout(() => onWin(winMsg), 650);
        }
      });
    }

    if (isWiseBuilder) {
      controls.innerHTML = `
        <button type="button" class="bb-btn-gold" id="pick-rock">🪨 选坚固大磐石！</button>
        <button type="button" class="bb-btn-soft" id="pick-sand">🏖️ 选松软沙土</button>
      `;
      container.querySelector("#pick-sand").addEventListener("click", () => {
        playSfx("gentle");
        baseEl.textContent = "🏖️ 沙土好松软呀，大水一冲就会摇晃哦！";
        hint.textContent = "🤔 耶稣说聪明人会把房子盖在坚固的磐石上，快选大磐石试试！";
      });
      container.querySelector("#pick-rock").addEventListener("click", () => {
        playSfx("good");
        baseEl.className = "hb-base rock-ready";
        baseEl.textContent = "🪨 坚固大磐石地基！";
        hint.textContent = "第二步：太棒啦！依次点击下面的部件，把漂亮小屋盖好吧！";
        renderParts();
      });
    } else {
      renderParts();
    }

    return () => {};
  },

  // 10. 绳索齐心护送/救援（支持四个朋友拆屋顶、喇合缒探子、以伯米勒救耶利米）
  runLowerMat(container, cfg, { playSfx, onWin, story }) {
    let drops = 0;
    const total = cfg.totalDrops || 6;
    const topLabel = cfg.topLabel || "👦 👧 【齐心协力拉绳】 👦 👧";
    const riderIcon = cfg.riderIcon || "🛏️😊";
    const bottomLabel = cfg.bottomLabel || "✨ 平安抵达终点 ✨";
    const btnLabel = cfg.btnLabel || "⬇️ 齐心轻轻放绳！";
    const doneIcon = cfg.doneIcon || "🎉✨";
    const winMsg = storyFallbackWin(cfg, story, "太感人啦！齐心协力与勇敢信心，平安完成了这次守护救援！");

    container.innerHTML = `
      <div class="mg-roof-stage">
        <div class="mg-roof-friends">${topLabel}</div>
        <div class="mg-rope-track">
          <div class="mg-mat-rider" id="mat-rider" style="top:8%;">${riderIcon}</div>
        </div>
        <div class="mg-jesus-floor">${bottomLabel}</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="lm-counter">🪢 平安进度：0 / ${total}</div>
        <button type="button" class="bb-btn-gold" id="btn-lower-rope">${btnLabel}</button>
      </div>
    `;

    const rider = container.querySelector("#mat-rider");
    const counter = container.querySelector("#lm-counter");
    const btn = container.querySelector("#btn-lower-rope");

    btn.addEventListener("click", () => {
      if (drops >= total) return;
      drops++;
      playSfx("tap");
      rider.style.top = `${8 + (drops / total) * 66}%`;
      counter.textContent = `🪢 平安进度：${drops} / ${total}`;

      if (drops >= total) {
        btn.disabled = true;
        rider.textContent = doneIcon;
        onWin(winMsg);
      }
    });

    return () => {};
  },

  // 11. 信心守护 / 平息风浪 / 烈火窑（支持 water / fire / grace 三大视觉主题与全定制文案）
  runCalmStorm(container, cfg, { playSfx, onWin, story }) {
    let calmed = 0;
    let finished = false;
    const theme = cfg.theme || "water";
    const isFire = theme === "fire";
    const isGrace = theme !== "water" && theme !== "fire";
    const centerIcon = cfg.centerIcon || (isFire ? "👼✨" : (isGrace ? "🛡️💖" : "⛵✨"));
    const p1 = cfg.p1 || (isFire ? "🔥" : (isGrace ? "☁️" : "⛈️"));
    const p2 = cfg.p2 || (isFire ? "🔥" : (isGrace ? "⚡" : "🌊"));
    const clearIcon = cfg.clearIcon || (isFire ? "❄️✨" : (isGrace ? "🌈✨" : "🌤️✨"));
    const counterLabel = cfg.counterLabel || (isFire ? "🛡️ 抵挡烈焰" : (isGrace ? "💖 信心得胜" : "🌤️ 已平息风浪"));
    const tipText = cfg.tipText || (isFire
      ? "👆 快速点击火苗，在神大能护佑下毫发无伤！"
      : (isGrace ? "👆 点击飘来的难题与惧怕，依靠天父的恩典大得胜！" : "👆 点击飘出来的乌云和大浪，让海面变回风平浪静！"));
    const winMsg = storyFallbackWin(cfg, story, "依靠主的大能，风浪与困难全都化作满天彩虹与平安！");

    container.innerHTML = `
      <div class="mg-storm-stage ${isFire ? "fire-theme" : (isGrace ? "grace-theme" : "")}" id="storm-stage">
        <div class="mg-boat-center">${centerIcon}</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="cs-counter">${counterLabel}：0 / ${cfg.goalCount}</div>
        <span class="mg-mini-tip">${tipText}</span>
      </div>
    `;

    const stage = container.querySelector("#storm-stage");
    const counter = container.querySelector("#cs-counter");

    function spawnPuff() {
      if (finished || stage.querySelectorAll(".mg-storm-puff").length >= 4) return;
      const puff = document.createElement("button");
      puff.type = "button";
      puff.className = "mg-storm-puff";
      const isTop = Math.random() < 0.55;
      puff.textContent = isTop ? p1 : p2;
      puff.style.left = `${12 + Math.random() * 76}%`;
      puff.style.top = (isFire || isGrace) ? `${16 + Math.random() * 68}%` : (isTop ? `${14 + Math.random() * 32}%` : `${58 + Math.random() * 24}%`);

      puff.addEventListener("click", () => {
        if (finished || puff.dataset.done) return;
        puff.dataset.done = "1";
        puff.textContent = clearIcon;
        puff.classList.add("calmed");
        calmed++;
        playSfx("good");
        counter.textContent = `${counterLabel}：${calmed} / ${cfg.goalCount}`;
        setTimeout(() => puff.remove(), 360);

        if (calmed >= cfg.goalCount) {
          finished = true;
          clearInterval(spawner);
          stage.classList.add("calm-rainbow");
          onWin(winMsg);
        }
      });

      stage.appendChild(puff);
    }

    spawnPuff();
    spawnPuff();
    const spawner = setInterval(spawnPuff, 650);

    return () => clearInterval(spawner);
  },

  // 12. 四步爱心与顺服体验（彻底去除硬编码“好撒玛利亚人受伤旅人”，按故事动态呈现！）
  runCareKit(container, cfg, { playSfx, speak, onWin, story }) {
    let curStep = 0;
    const isSamaritan = story && story.id && story.id.includes("samaritan");
    const defaultIcons = isSamaritan
      ? ["🤕", "😌", "🙂", "😊", "🥰💖"]
      : ["🌱", "✨", "💛", "🌟", "🎉💖"];
    const faces = Array.isArray(cfg.stageIcons) && cfg.stageIcons.length >= 2 ? cfg.stageIcons : defaultIcons;
    const initHint = cfg.initHint || (isSamaritan
      ? "💛 路边的旅人摔伤了好痛，请按顺序点击下面的爱心工具照顾他！"
      : "✨ 请按顺序点击下方 4 个行动步骤，亲身体验这个圣经故事！");
    const stepTipPrefix = cfg.stepTipPrefix || "💡 请先完成第";
    const winMsg = storyFallbackWin(
      cfg,
      story,
      isSamaritan
        ? "你就像好撒玛利亚人一样充满慈爱，旅人开开心心康复啦！"
        : "太棒啦！你一步步用信心与爱心完成了全部挑战！"
    );

    container.innerHTML = `
      <div class="mg-care-stage">
        <div class="mg-traveler-face" id="care-face">${faces[0]}</div>
        <div class="mg-health-bar"><div class="mg-health-fill" id="care-fill" style="width:15%;"></div></div>
        <div class="mg-status-hint" id="care-hint">${initHint}</div>
      </div>
      <div class="mg-care-tools" id="care-tools"></div>
    `;

    const face = container.querySelector("#care-face");
    const fill = container.querySelector("#care-fill");
    const hint = container.querySelector("#care-hint");
    const tools = container.querySelector("#care-tools");

    function renderTools() {
      tools.innerHTML = "";
      cfg.steps.forEach((st, idx) => {
        const done = idx < curStep;
        const isNext = idx === curStep;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mg-care-btn ${done ? "done" : ""} ${isNext ? "is-next" : ""}`;
        btn.disabled = done;
        btn.innerHTML = `<span class="care-emo">${st.emoji}</span><span>${idx + 1}. ${st.name}</span>`;
        btn.addEventListener("click", () => {
          if (!isNext) {
            playSfx("gentle");
            hint.textContent = `${stepTipPrefix} ${curStep + 1} 步【${cfg.steps[curStep].name}】哦！`;
            return;
          }
          curStep++;
          playSfx("good");
          face.textContent = faces[Math.min(curStep, faces.length - 1)] || "🎉💖";
          fill.style.width = `${15 + (curStep / cfg.steps.length) * 85}%`;
          hint.textContent = `💖 ${st.action}`;
          speak(st.action);
          renderTools();

          if (curStep >= cfg.steps.length) {
            setTimeout(() => onWin(winMsg), 620);
          }
        });
        tools.appendChild(btn);
      });
    }
    renderTools();
    return () => {};
  },

  // 13. 丰盛倾倒/装满容器体验（彻底告别把利百加/玛拉/波阿斯/撒勒法油瓶全都写成迦拿水变酒！）
  runFillJars(container, cfg, { playSfx, onWin, story }) {
    const filled = new Set();
    const count = cfg.jarCount || 6;
    const isCana = story && story.id && story.id.includes("cana");
    const jarIcon = cfg.jarIcon || "🏺";
    const emptyLabel = cfg.emptyLabel || (isCana ? "点我加水" : "点我装满");
    const filledLabel = cfg.filledLabel || (isCana ? "💧 满水啦" : "✨ 装满啦");
    const actionVerb = cfg.actionVerb || (isCana
      ? "💧 请点击每一口大石缸，听耶稣的话把它们全部倒满清水！"
      : "✨ 请依次点击每一个容器，凭着顺服和爱心把它们全部装满！");
    const miracleBtnText = cfg.miracleBtnText || (isCana ? "✨ 请耶稣施展第一个神迹！" : "✨ 见证天父奇妙的供应与祝福！");
    const miracleLabel = cfg.miracleLabel || (isCana ? "🍇 香甜美酒！" : "🌟 满满恩典！");
    const miracleColor = cfg.miracleColor || (isCana ? "#c084fc" : "#fbbf24");
    const winMsg = storyFallbackWin(
      cfg,
      story,
      isCana
        ? "哇！六口石缸里的清水全都变成了最香甜的上好葡萄美酒！顺服耶稣真奇妙！"
        : "太奇妙啦！顺服天父的话，满满的供应与恩典就倾倒下来！"
    );

    container.innerHTML = `
      <div class="mg-jars-row" id="jars-row"></div>
      <div class="mg-status-hint" id="jars-hint">${actionVerb}（0 / ${count}）</div>
      <div class="mg-seq-actions">
        <button type="button" class="bb-btn-gold hidden" id="btn-cana-miracle">${miracleBtnText}</button>
      </div>
    `;

    const row = container.querySelector("#jars-row");
    const hint = container.querySelector("#jars-hint");
    const miracleBtn = container.querySelector("#btn-cana-miracle");

    for (let i = 0; i < count; i++) {
      const jar = document.createElement("button");
      jar.type = "button";
      jar.className = "mg-jar-btn";
      jar.innerHTML = `
        <div class="jar-liquid" id="jar-liq-${i}"></div>
        <span class="jar-ico">${jarIcon}</span>
        <small id="jar-lbl-${i}">${emptyLabel}</small>
      `;
      jar.addEventListener("click", () => {
        if (filled.has(i)) return;
        filled.add(i);
        playSfx("tap");
        jar.classList.add("water-full");
        container.querySelector(`#jar-lbl-${i}`).textContent = filledLabel;
        hint.textContent = `✨ 好棒！已完成 ${filled.size} / ${count}！`;

        if (filled.size === count) {
          hint.textContent = `✨ 全部 ${count} 个都准备就绪啦！快点击下方按钮见证恩典奇迹！`;
          miracleBtn.classList.remove("hidden");
        }
      });
      row.appendChild(jar);
    }

    miracleBtn.addEventListener("click", () => {
      miracleBtn.disabled = true;
      row.querySelectorAll(".mg-jar-btn").forEach((j, idx) => {
        j.classList.add("wine-miracle");
        const liq = container.querySelector(`#jar-liq-${idx}`);
        if (liq) liq.style.background = miracleColor;
        container.querySelector(`#jar-lbl-${idx}`).textContent = miracleLabel;
      });
      onWin(winMsg);
    });

    return () => {};
  },

  // 14. 爱心分享 / 传递祝福
  runShareLoaves(container, cfg, { playSfx, onWin, story }) {
    let fed = 0;
    const total = cfg.peopleCount || 12;
    const kidFaces = ["👧", "👦", "🧒", "👩", "👨", "👴", "👵", "👧", "👦", "🧒", "👧", "👦"];
    const waitMood = cfg.waitMood || "😋 期待中";
    const done1 = cfg.doneMood1 || "🍞 领受啦！";
    const done2 = cfg.doneMood2 || "✨ 好开心！";
    const btnText = cfg.btnText || "🧺 点击传递分享！";
    const countLabel = cfg.countLabel || "✨ 已分享";
    const winMsg = storyFallbackWin(cfg, story, "太棒啦！当你乐意分享与传爱，天父让祝福越分越多！");

    container.innerHTML = `
      <div class="mg-crowd-grid" id="crowd-grid">
        ${kidFaces.slice(0, total).map((f, i) => `
          <div class="mg-crowd-kid" id="ckid-${i}">
            <span class="ck-face">${f}</span>
            <span class="ck-mood" id="cmood-${i}">${waitMood}</span>
          </div>
        `).join("")}
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="sl-counter">${countLabel}：0 / ${total} 位</div>
        <button type="button" class="bb-btn-gold mg-basket-btn" id="btn-share-basket">${btnText}</button>
      </div>
    `;

    const counter = container.querySelector("#sl-counter");
    const btn = container.querySelector("#btn-share-basket");

    btn.addEventListener("click", () => {
      if (fed >= total) return;
      const card = container.querySelector(`#ckid-${fed}`);
      const mood = container.querySelector(`#cmood-${fed}`);
      if (card) card.classList.add("fed");
      if (mood) mood.textContent = fed % 2 === 0 ? done1 : done2;
      fed++;
      playSfx("good");
      counter.textContent = `${countLabel}：${fed} / ${total} 位`;

      if (fed >= total) {
        btn.disabled = true;
        onWin(winMsg);
      }
    });

    return () => {};
  },

  // 15. 信心节拍欢呼 / 绕城 / 祷告震动
  runTrumpetMarch(container, cfg, { playSfx, onWin, story }) {
    let hits = 0;
    const goal = cfg.goalCount || 7;
    const icon = cfg.actionIcon || "🎺";
    const targetEmoji = cfg.targetEmoji || "🏰";
    const btnLabel = cfg.btnLabel || "🎺 凭信心行动！";
    const winMsg = storyFallbackWin(cfg, story, "哈利路亚！凭着信心顺服神，奇妙的得胜就在眼前！");

    container.innerHTML = `
      <div class="mg-march-stage">
        <div class="mg-march-target" id="march-target">${targetEmoji}</div>
        <div class="mg-march-bar"><div class="mg-march-fill" id="march-fill" style="width:0%;"></div></div>
        <div class="mg-status-hint" id="march-hint">✨ 跟着信心节拍点击下方按钮，一共完成 ${goal} 次！</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="tm-counter">${icon} 进度：0 / ${goal}</div>
        <button type="button" class="bb-btn-gold" id="btn-march-hit">${btnLabel}</button>
      </div>
    `;

    const target = container.querySelector("#march-target");
    const fill = container.querySelector("#march-fill");
    const counter = container.querySelector("#tm-counter");
    const hint = container.querySelector("#march-hint");
    const btn = container.querySelector("#btn-march-hit");

    btn.addEventListener("click", () => {
      if (hits >= goal) return;
      hits++;
      playSfx("good");
      target.classList.remove("shake-pop");
      void target.offsetWidth;
      target.classList.add("shake-pop");
      fill.style.width = `${(hits / goal) * 100}%`;
      counter.textContent = `${icon} 进度：${hits} / ${goal}`;
      hint.textContent = hits === goal ? "🎉 奇迹发生啦！！" : `🔥 太响亮啦！继续加油（还差 ${goal - hits} 次）！`;

      if (hits >= goal) {
        btn.disabled = true;
        target.textContent = cfg.brokenEmoji || "🎉🌈✨";
        onWin(winMsg);
      }
    });

    return () => {};
  },

  // 16. 赞美诗乐音弹奏（修复图 2：彻底告别硬编码扫罗王，按故事动态匹配音符数与通关祝福！）
  runHarpMelody(container, cfg, { playSfx, onWin, story }) {
    const baseSeq = [0, 2, 4, 3, 2, 1, 2, 4];
    const desiredLen = cfg.noteCount || (cfg.instruction && cfg.instruction.includes("6 个") ? 6 : 8);
    const seq = baseSeq.slice(0, Math.max(4, Math.min(8, desiredLen)));
    const freqs = [523.25, 587.33, 659.25, 783.99, 880.00];
    const colors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];
    const names = ["Do", "Re", "Mi", "Sol", "La"];
    let step = 0;
    const winMsg = storyFallbackWin(cfg, story, "太美妙啦！清澈动听的赞美旋律直达天父宝座！");

    container.innerHTML = `
      <div class="mg-status-hint" id="harp-hint">🎵 跟着发亮跳动的彩色音符依次弹响赞美诗！（0 / ${seq.length}）</div>
      <div class="mg-harp-strings" id="harp-strings"></div>
    `;

    const box = container.querySelector("#harp-strings");
    const hint = container.querySelector("#harp-hint");

    function renderStrings() {
      box.innerHTML = "";
      for (let i = 0; i < 5; i++) {
        const isNext = step < seq.length && seq[step] === i;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mg-harp-btn ${isNext ? "lit" : ""}`;
        btn.style.borderColor = colors[i];
        btn.style.background = isNext ? colors[i] : "#fff";
        btn.style.color = isNext ? "#fff" : colors[i];
        btn.innerHTML = `<span class="harp-note">🎵</span><strong>${names[i]}</strong>`;
        btn.addEventListener("click", () => {
          if (step >= seq.length) return;
          if (i === seq[step]) {
            step++;
            if (typeof playTone === "function") playTone(freqs[i], 0, 0.42, 0.09, "triangle");
            else playSfx("good");
            hint.textContent = `✨ 弹得真好听！赞美旋律进度：${step} / ${seq.length}`;
            renderStrings();
            if (step >= seq.length) {
              onWin(winMsg);
            }
          } else {
            playSfx("gentle");
            hint.textContent = `🎵 弹亮起来的那根【${names[seq[step]]}】琴弦哦！`;
          }
        });
        box.appendChild(btn);
      }
    }
    renderStrings();
    return () => {};
  },

  // 17. 信心时机瞄准
  runSlingshotTarget(container, cfg, { playSfx, onWin, story }) {
    let hits = 0;
    const goal = cfg.goalHits || 3;
    const projectileIcon = cfg.projectileIcon || "🪨";
    const zoneLabel = cfg.zoneLabel || "🎯 信心红心区";
    const btnLabel = cfg.btnLabel || "🪨 凭信心甩出光滑石子！";
    const winMsg = storyFallbackWin(cfg, story, "哇！依靠万军之耶和华的名，凭着信心大获全胜！");
    let pos = 50;
    let dir = 1.9;
    let finished = false;
    let rafId = null;

    container.innerHTML = `
      <div class="mg-sling-stage">
        <div class="mg-sling-zone">${zoneLabel}</div>
        <div class="mg-sling-cursor" id="sling-cursor" style="left:50%;">${projectileIcon}</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="slg-counter">🎯 击中目标：0 / ${goal}</div>
        <button type="button" class="bb-btn-gold" id="btn-sling-fire">${btnLabel}</button>
      </div>
    `;

    const cursor = container.querySelector("#sling-cursor");
    const counter = container.querySelector("#slg-counter");
    const fireBtn = container.querySelector("#btn-sling-fire");

    function tick() {
      pos += dir;
      if (pos >= 92 || pos <= 8) dir = -dir;
      cursor.style.left = `${pos}%`;
      if (!finished) rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    fireBtn.addEventListener("click", () => {
      if (finished) return;
      if (pos >= 34 && pos <= 66) {
        hits++;
        playSfx("good");
        counter.textContent = `🎯 击中目标：${hits} / ${goal}`;
        if (hits >= goal) {
          finished = true;
          cancelAnimationFrame(rafId);
          fireBtn.disabled = true;
          onWin(winMsg);
        }
      } else {
        playSfx("gentle");
        counter.textContent = `💛 差一点点！等图标滑进中间金色区域再点！（${hits}/${goal}）`;
      }
    });

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  },

  // 18. 祷告安抚大狮子
  runSleepyLions(container, cfg, { playSfx, onWin, story }) {
    const total = cfg.lionCount || 6;
    const cardIcon = cfg.cardIcon || "🦁";
    const asleepIcon = cfg.asleepIcon || "😴🦁✨";
    const initHint = cfg.initHint || `🕯️ 点击每只走过来的大狮子，点亮祷告天使光环让它们乖乖闭眼睡觉！（0 / ${total}）`;
    const winMsg = storyFallbackWin(cfg, story, "所有大狮子都像大猫咪一样乖乖睡着啦！天天向神祷告真平安！");
    const calmed = new Set();

    container.innerHTML = `
      <div class="mg-status-hint" id="lion-hint">${initHint}</div>
      <div class="mg-lions-grid" id="lions-grid"></div>
    `;

    const grid = container.querySelector("#lions-grid");
    const hint = container.querySelector("#lion-hint");

    for (let i = 0; i < total; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mg-lion-card";
      btn.innerHTML = `<span class="lion-emo">${cardIcon}</span><small>点我祷告安抚</small>`;
      btn.addEventListener("click", () => {
        if (calmed.has(i)) return;
        calmed.add(i);
        playSfx("good");
        btn.classList.add("asleep");
        btn.innerHTML = `<span class="lion-emo">${asleepIcon}</span><small>呼呼大睡啦~</small>`;
        hint.textContent = `👼 天使封住狮子的口！已安抚 ${calmed.size} / ${total} 只大狮子！`;
        if (calmed.size === total) {
          onWin(winMsg);
        }
      });
      grid.appendChild(btn);
    }

    return () => {};
  }
};
