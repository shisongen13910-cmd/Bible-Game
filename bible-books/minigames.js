/**
 * 《圣经故事宝库》多类型专属互动迷你小游戏引擎集 (minigames.js)
 * 彻底告别“掷骰子走格子”，涵盖 14 种贴合圣经故事剧情的真实可玩互动小游戏！
 * 每个引擎返回 cleanup() 函数，切换页面或重玩时干净释放动画帧与事件监听。
 */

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

  // 1. 创世七天：点击/拖拽分类拼世界
  runSortScene(container, cfg, { playSfx, speak, onWin }) {
    let selectedId = null;
    const placed = new Set();
    const items = [...cfg.items].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div class="mg-sort-zones">
        ${cfg.zones.map(z => `
          <div class="mg-drop-zone" data-zone="${z.id}" style="background:${z.bg};border-color:${z.border};">
            <div class="mg-zone-title">${z.label}</div>
            <div class="mg-zone-items" id="zone-box-${z.id}"></div>
          </div>
        `).join("")}
      </div>
      <div class="mg-status-hint" id="sort-hint">👆 先点选下方一个小宝贝，再点上面的蓝天、大海或草地！</div>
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
          hint.textContent = `✨ 已选中【${item.name}】，快点击它应该去的地方吧！`;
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
        hint.textContent = `🎉 太棒啦！${item.name}回到了最适合它的地方（${placed.size}/${items.length}）！`;
        renderTray();
        if (placed.size === items.length) {
          onWin("哇！万物各归其位，神看着一切所造的都甚好！");
        }
      } else {
        playSfx("gentle");
        hint.textContent = `🤔 想想看，${item.name}生活在蓝天、大海还是草地呢？再试一次！`;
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

  // 2. 记忆翻牌配对（挪亚动物 / 伯利恒圣夜）
  runMemoryMatch(container, cfg, { playSfx, onWin }) {
    const deck = [];
    cfg.pairs.forEach(p => {
      deck.push({ ...p, uid: p.id + "_a" });
      deck.push({ ...p, uid: p.id + "_b" });
    });
    deck.sort(() => Math.random() - 0.5);

    let flipped = [];
    let matchedCount = 0;
    let locked = false;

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
                onWin("全部配对成功！真棒的记忆力！");
              }
            }, 320);
          } else {
            setTimeout(() => {
              playSfx("gentle");
              first.btn.classList.remove("is-flipped");
              second.btn.classList.remove("is-flipped");
              flipped = [];
              locked = false;
            }, 720);
          }
        }
      });
      grid.appendChild(btn);
    });

    return () => {};
  },

  // 3. 故事四格排顺序（约瑟彩衣 / 耶稣祝福小朋友）
  runSequenceStory(container, cfg, { playSfx, onWin }) {
    const shuffled = [...cfg.steps].sort(() => Math.random() - 0.5);
    let chosen = [];

    container.innerHTML = `
      <div class="mg-seq-slots" id="seq-slots"></div>
      <div class="mg-status-hint" id="seq-hint">👇 按故事从先到后的顺序，依次点击下面的 4 张画卡！</div>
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
      for (let i = 0; i < cfg.steps.length; i++) {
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
          if (chosen.length < cfg.steps.length) {
            chosen.push(step);
            playSfx("tap");
            render();
          }
        });
        poolEl.appendChild(btn);
      });

      checkBtn.disabled = chosen.length < cfg.steps.length;
    }

    container.querySelector("#btn-seq-reset").addEventListener("click", () => {
      chosen = [];
      hint.textContent = "👇 重新按顺序点选 4 张故事画卡吧！";
      render();
    });

    checkBtn.addEventListener("click", () => {
      const ok = chosen.every((c, idx) => c.order === idx + 1);
      if (ok) {
        playSfx("good");
        onWin("完全正确！你把整个圣经故事的顺序记得清清楚楚！");
      } else {
        playSfx("gentle");
        hint.textContent = "💛 差一点点哦！点上面的卡片可以撤回调整，再排一次看看！";
      }
    });

    render();
    return () => {};
  },

  // 4. 放大镜画中寻宝（蒲草箱小摩西 / 撒该大桑树 / 好牧人寻小羊）
  runHiddenSearch(container, cfg, { playSfx, speak, onWin }) {
    const found = new Set();
    const bgGradients = {
      nile: "linear-gradient(180deg, #b8e4ff 0%, #dcfce7 42%, #7ecae6 62%, #489ec4 100%)",
      jericho: "linear-gradient(180deg, #bae6fd 0%, #fef3c7 52%, #d9f99d 64%, #e7d0a6 100%)",
      valley: "linear-gradient(180deg, #fed7aa 0%, #fef3c7 40%, #bef264 56%, #65a30d 100%)"
    };
    const decors = {
      nile: ["🌿", "🌾", "🌿", "🌊", "🪷", "🌾", "☁️", "☀️"],
      jericho: ["🌳", "🌿", "🏠", "🌻", "☁️", "☀️", "🌳", "🍃"],
      valley: ["⛰️", "🌲", "🌼", "🪨", "🐑", "☁️", "🌅", "🌿"]
    };
    const decPos = [
      [10, 22], [28, 42], [44, 30], [60, 48], [86, 68], [16, 78], [72, 20], [50, 18]
    ];

    container.innerHTML = `
      <div class="mg-search-stage" id="search-stage" style="background:${bgGradients[cfg.bgTheme] || bgGradients.valley};">
        <div class="mg-search-decor-layer">
          ${(decors[cfg.bgTheme] || decors.valley).map((d, i) => `
            <span class="mg-decor-prop" style="left:${decPos[i][0]}%;top:${decPos[i][1]}%;">${d}</span>
          `).join("")}
        </div>
        <div class="mg-magnifier-ring" id="mag-ring">🔍</div>
      </div>
      <div class="mg-status-hint" id="search-hint">🔍 在画里移动放大镜，找出下面全部 ${cfg.targets.length} 样宝贝吧！</div>
      <div class="mg-search-checklist" id="search-checklist"></div>
    `;

    const stage = container.querySelector("#search-stage");
    const mag = container.querySelector("#mag-ring");
    const hint = container.querySelector("#search-hint");
    const checklist = container.querySelector("#search-checklist");

    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      mag.style.left = `${e.clientX - r.left}px`;
      mag.style.top = `${e.clientY - r.top}px`;
      mag.style.opacity = "1";
    });
    stage.addEventListener("pointerleave", () => { mag.style.opacity = "0"; });

    cfg.targets.forEach(t => {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = "mg-hidden-target";
      spot.style.left = `${t.x}%`;
      spot.style.top = `${t.y}%`;
      spot.innerHTML = `<span>${t.emoji}</span>`;
      spot.addEventListener("click", () => {
        if (found.has(t.id)) return;
        found.add(t.id);
        spot.classList.add("found");
        playSfx("good");
        hint.textContent = `✨ 找到【${t.name}】！${t.tip}`;
        speak(t.tip);
        renderChecklist();
        if (found.size === cfg.targets.length) {
          setTimeout(() => onWin("火眼金睛大侦探！所有故事宝贝全部找齐啦！"), 600);
        }
      });
      stage.appendChild(spot);
    });

    function renderChecklist() {
      checklist.innerHTML = cfg.targets.map(t => `
        <div class="mg-check-pill ${found.has(t.id) ? "done" : ""}">
          <span>${t.emoji}</span><span>${t.name}</span>
        </div>
      `).join("");
    }
    renderChecklist();
    return () => {};
  },

  // 5. 摩西分开红海：实时 Canvas 长按举杖护送
  runRedSeaAction(container, cfg, { playSfx, onWin }) {
    container.innerHTML = `
      <div class="mg-canvas-wrap">
        <canvas id="redsea-canvas" width="760" height="300"></canvas>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="rs-counter">🐑 平安过海：0 / ${cfg.goalCount}</div>
        <button type="button" class="bb-btn-gold mg-hold-btn" id="btn-hold-staff">🪄 按住举起木杖分红海！（或按住空格）</button>
      </div>
    `;

    const canvas = container.querySelector("#redsea-canvas");
    const ctx = canvas.getContext("2d");
    const holdBtn = container.querySelector("#btn-hold-staff");
    const counterEl = container.querySelector("#rs-counter");

    let holding = false;
    let gapHalf = 36; // 当前干地半宽（按下木杖张开到 118）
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
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    function loop() {
      frame++;
      const targetGap = holding ? 128 : 42;
      gapHalf += (targetGap - gapHalf) * 0.1;

      if (frame % 55 === 0) spawnWalker();

      // 绘制天空与海面
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(0, 0, 760, 300);

      // 中间干地
      ctx.fillStyle = "#f7dfa8";
      ctx.fillRect(380 - gapHalf, 0, gapHalf * 2, 300);

      // 左右海水墙
      const waveOff = Math.sin(frame * 0.08) * 6;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, 0, 380 - gapHalf + waveOff, 300);
      ctx.fillRect(380 + gapHalf - waveOff, 0, 760, 300);

      // 水墙泡沫边
      ctx.fillStyle = "#e0f7ff";
      ctx.fillRect(380 - gapHalf + waveOff - 10, 0, 12, 300);
      ctx.fillRect(380 + gapHalf - waveOff - 2, 0, 12, 300);

      // 水墙里好奇的小鱼
      ctx.font = "22px sans-serif";
      ctx.fillText("🐠", 95 + Math.sin(frame * 0.04) * 18, 120);
      ctx.fillText("🐟", 620 + Math.cos(frame * 0.04) * 18, 185);

      // 对岸阳光光辉
      if (holding) {
        ctx.fillStyle = "rgba(253, 224, 71, 0.28)";
        ctx.beginPath();
        ctx.arc(380, 38, 72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(holding ? "🪄✨" : "🪄", 380, 44);

      // 更新奔跑的小羊与小朋友（仅当海水分开够宽时快步前进！）
      const pathOpen = gapHalf > 86;
      for (let i = walkers.length - 1; i >= 0; i--) {
        const w = walkers[i];
        if (pathOpen) {
          w.y -= w.speed * 1.4;
        } else {
          w.y = Math.min(282, w.y + 0.25);
        }
        ctx.font = "30px sans-serif";
        ctx.fillText(w.icon, w.x, w.y);

        if (w.y < 52) {
          walkers.splice(i, 1);
          saved++;
          playSfx("good");
          counterEl.textContent = `🐑 平安过海：${saved} / ${cfg.goalCount}`;
          if (saved >= cfg.goalCount && !finished) {
            finished = true;
            onWin("哇！神大能地分开红海，所有小伙伴和小羊都走干地平安过海啦！");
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
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  },

  // 6. 旷野清晨接吗哪 / 路得麦田拾麦穗（支持主题自定义）
  runCatchManna(container, cfg, { playSfx, onWin }) {
    const good1 = cfg.goodIcon1 || "🍞";
    const good2 = cfg.goodIcon2 || "💧";
    const badIcon = cfg.badIcon || "🪨";
    const labelName = cfg.labelName || "吗哪";
    const winMsg = cfg.winMsg || "满满一篮香甜吗哪！谢谢天父每天赐给我们日用的饮食！";

    container.innerHTML = `
      <div class="mg-canvas-wrap">
        <canvas id="manna-canvas" width="760" height="300"></canvas>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="mn-counter">🧺 已收集${labelName}：0 / ${cfg.goalScore}</div>
        <span class="mg-mini-tip">👆 在画布上左右拖动小竹篮，接住 ${good1}${good2}，避开 ${badIcon}！</span>
      </div>
    `;

    const canvas = container.querySelector("#manna-canvas");
    const ctx = canvas.getContext("2d");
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
      g.addColorStop(0, "#ffe4b5");
      g.addColorStop(0.75, "#fff8e7");
      g.addColorStop(1, "#e7c98f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 760, 300);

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
      ctx.roundRect(basketX - 46, 244, 92, 36, [6, 6, 22, 22]);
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

  // 7. 东方博士连点成星
  runStarConnect(container, cfg, { playSfx, onWin }) {
    let nextNum = 1;
    const pts = cfg.points;

    container.innerHTML = `
      <div class="mg-star-stage" id="star-stage">
        <svg class="mg-star-svg" viewBox="0 0 100 100" preserveAspectRatio="none" id="star-lines"></svg>
        <div class="mg-camels-row" id="camels-row">🐪 👑 🐪 👑 🐪</div>
        <div class="mg-bethlehem-home">🏡✨</div>
      </div>
      <div class="mg-status-hint" id="star-hint">⭐ 请按数字顺序点击闪烁的星星：先点【1】号星星！</div>
    `;

    const stage = container.querySelector("#star-stage");
    const svg = container.querySelector("#star-lines");
    const hint = container.querySelector("#star-hint");
    const camels = container.querySelector("#camels-row");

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

        camels.style.left = `${10 + (nextNum / pts.length) * 65}%`;
        nextNum++;

        if (nextNum > pts.length) {
          hint.textContent = "🌟 伯利恒之星全部点亮，博士们平安见到小耶稣啦！";
          onWin("璀璨的伯利恒星光指引博士平安献上了黄金、乳香和没药！");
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

  // 8. 彼得海面行走：定睛看耶稣水波踏步
  runStepRhythm(container, cfg, { playSfx, onWin }) {
    let steps = 0;
    let isGolden = true;
    let finished = false;

    container.innerHTML = `
      <div class="mg-water-stage">
        <div class="mg-peter-char" id="peter-char" style="left:12%;">🚶‍♂️</div>
        <div class="mg-jesus-goal">✨🤗</div>
        <div class="mg-rhythm-beacon golden" id="rhythm-beacon">✨ 金光亮起：定睛看耶稣！</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="pr-counter">👣 前进：0 / ${cfg.stepsNeeded} 步</div>
        <button type="button" class="bb-btn-gold" id="btn-peter-step">👣 凭信心走一步！</button>
      </div>
    `;

    const beacon = container.querySelector("#rhythm-beacon");
    const peterEl = container.querySelector("#peter-char");
    const counterEl = container.querySelector("#pr-counter");
    const stepBtn = container.querySelector("#btn-peter-step");

    const timer = setInterval(() => {
      if (finished) return;
      isGolden = !isGolden;
      beacon.className = `mg-rhythm-beacon ${isGolden ? "golden" : "wave"}`;
      beacon.textContent = isGolden ? "✨ 金光亮起！快定睛看耶稣向前走！" : "🌊 大浪晃一下，等金光亮起再走哦~";
    }, 1050);

    stepBtn.addEventListener("click", () => {
      if (finished) return;
      if (isGolden) {
        steps++;
        playSfx("good");
        peterEl.style.left = `${12 + (steps / cfg.stepsNeeded) * 68}%`;
        counterEl.textContent = `👣 前进：${steps} / ${cfg.stepsNeeded} 步`;
        if (steps >= cfg.stepsNeeded) {
          finished = true;
          clearInterval(timer);
          onWin("哇！彼得定睛看着耶稣，稳稳当当地走过海面啦！");
        }
      } else {
        playSfx("gentle");
        beacon.textContent = "💛 稳住别怕！等金色光芒亮起时再点按钮！";
      }
    });

    return () => clearInterval(timer);
  },

  // 9. 聪明的建房人：选磐石地基 + 盖小屋 + 暴风雨实测
  runBuildHouse(container, cfg, { playSfx, onWin }) {
    let hasRock = false;
    const built = new Set();

    container.innerHTML = `
      <div class="mg-house-stage" id="house-stage">
        <div class="mg-rain-layer hidden" id="rain-layer">🌧️ 💨 🌧️ 💨 🌧️</div>
        <div class="mg-house-preview">
          <div class="hb-roof hidden" id="hb-roof">🔺</div>
          <div class="hb-wall hidden" id="hb-wall">
            <span class="hb-win hidden" id="hb-window">🪟</span>
            <span class="hb-door hidden" id="hb-door">🚪</span>
          </div>
          <div class="hb-base" id="hb-base">❓ 请先选择地基</div>
        </div>
      </div>
      <div class="mg-status-hint" id="house-hint">第一步：要把房子盖在【坚固磐石】还是【松软沙土】上呢？</div>
      <div class="mg-house-controls" id="house-controls">
        <button type="button" class="bb-btn-gold" id="pick-rock">🪨 选坚固大磐石！</button>
        <button type="button" class="bb-btn-soft" id="pick-sand">🏖️ 选松软沙土</button>
      </div>
    `;

    const hint = container.querySelector("#house-hint");
    const controls = container.querySelector("#house-controls");
    const baseEl = container.querySelector("#hb-base");

    container.querySelector("#pick-sand").addEventListener("click", () => {
      playSfx("gentle");
      baseEl.textContent = "🏖️ 沙土好松软呀，大水一冲就会摇晃哦！";
      hint.textContent = "🤔 耶稣说聪明人会把房子盖在坚固的磐石上，快选大磐石试试！";
    });

    container.querySelector("#pick-rock").addEventListener("click", () => {
      hasRock = true;
      playSfx("good");
      baseEl.className = "hb-base rock-ready";
      baseEl.textContent = "🪨 坚固大磐石地基！";
      hint.textContent = "第二步：太棒啦！依次点击下面的部件，把漂亮小屋盖好吧！";
      renderParts();
    });

    function renderParts() {
      controls.innerHTML = "";
      cfg.parts.forEach(p => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bb-btn-soft";
        btn.disabled = built.has(p.id);
        btn.textContent = `${p.emoji} 装上${p.name}`;
        btn.addEventListener("click", () => {
          built.add(p.id);
          playSfx("tap");
          const partEl = container.querySelector(`#hb-${p.id}`);
          if (partEl) partEl.classList.remove("hidden");
          renderParts();
          if (built.size === cfg.parts.length) {
            showStormTest();
          }
        });
        controls.appendChild(btn);
      });
    }

    function showStormTest() {
      hint.textContent = "🏠 房子盖好啦！点下面按钮测试一下大风雨能不能吹倒它！";
      controls.innerHTML = `<button type="button" class="bb-btn-gold" id="btn-storm-test">🌧️ 召唤大风雨测试！</button>`;
      container.querySelector("#btn-storm-test").addEventListener("click", (e) => {
        e.currentTarget.disabled = true;
        container.querySelector("#rain-layer").classList.remove("hidden");
        playSfx("tap");
        hint.textContent = "🌧️ 哗啦啦！大风大雨吹过来了……可是磐石上的小屋稳稳不动！";
        setTimeout(() => {
          container.querySelector("#rain-layer").textContent = "🌈 ☀️ 🌈 ☀️ 🌈";
          onWin("磐石上的小屋纹丝不动！听见耶稣的话又认真做到，生命最稳固！");
        }, 1450);
      });
    }

    return () => {};
  },

  // 10. 四个朋友拆屋顶：稳稳垂下小褥子
  runLowerMat(container, cfg, { playSfx, onWin }) {
    let drops = 0;

    container.innerHTML = `
      <div class="mg-roof-stage">
        <div class="mg-roof-friends">👦 👧 【敞开的屋顶】 👦 👧</div>
        <div class="mg-rope-track">
          <div class="mg-mat-rider" id="mat-rider" style="top:8%;">🛏️😊</div>
        </div>
        <div class="mg-jesus-floor">✨ 微笑等候的耶稣 🤗 ✨</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="lm-counter">🪢 平安下降：0 / ${cfg.totalDrops}</div>
        <button type="button" class="bb-btn-gold" id="btn-lower-rope">⬇️ 齐心轻轻放绳！</button>
      </div>
    `;

    const rider = container.querySelector("#mat-rider");
    const counter = container.querySelector("#lm-counter");
    const btn = container.querySelector("#btn-lower-rope");

    btn.addEventListener("click", () => {
      if (drops >= cfg.totalDrops) return;
      drops++;
      playSfx("tap");
      rider.style.top = `${8 + (drops / cfg.totalDrops) * 66}%`;
      counter.textContent = `🪢 平安下降：${drops} / ${cfg.totalDrops}`;

      if (drops >= cfg.totalDrops) {
        btn.disabled = true;
        rider.textContent = "🎉🏃‍♂️✨";
        onWin("太感人啦！四个朋友的爱心与信心，让好朋友平安见到耶稣、立刻站起来行走！");
      }
    });

    return () => {};
  },

  // 11. 耶稣平静风浪 / 烈火窑熄灭火苗（支持自定义主题）
  runCalmStorm(container, cfg, { playSfx, onWin }) {
    let calmed = 0;
    let finished = false;
    const isFire = cfg.theme === "fire";
    const centerIcon = isFire ? "👼✨" : "⛵✨";
    const p1 = isFire ? "🔥" : "⛈️";
    const p2 = isFire ? "🔥" : "🌊";
    const clearIcon = isFire ? "❄️✨" : "🌤️✨";
    const counterLabel = isFire ? "🛡️ 抵挡烈焰" : "🌤️ 已平息风浪";
    const tipText = isFire ? "👆 快速点击火苗🔥，在神子护佑下毫发无伤！" : "👆 点击飘出来的乌云⛈️和大浪🌊，让海面变回风平浪静！";
    const winMsg = cfg.winMsg || "住了吧，静了吧！加利利海立刻风平浪静，绽放出美丽彩虹！";

    container.innerHTML = `
      <div class="mg-storm-stage ${isFire ? "fire-theme" : ""}" id="storm-stage">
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
      puff.style.left = `${10 + Math.random() * 80}%`;
      puff.style.top = isFire ? `${16 + Math.random() * 68}%` : (isTop ? `${12 + Math.random() * 34}%` : `${58 + Math.random() * 26}%`);

      puff.addEventListener("click", () => {
        if (finished || puff.dataset.done) return;
        puff.dataset.done = "1";
        puff.textContent = clearIcon;
        puff.classList.add("calmed");
        calmed++;
        playSfx("good");
        counter.textContent = `${counterLabel}：${calmed} / ${cfg.goalCount}`;
        setTimeout(() => puff.remove(), 380);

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

  // 12. 好撒玛利亚人：爱心急救四步骤
  runCareKit(container, cfg, { playSfx, speak, onWin }) {
    let curStep = 0;

    container.innerHTML = `
      <div class="mg-care-stage">
        <div class="mg-traveler-face" id="care-face">🤕</div>
        <div class="mg-health-bar"><div class="mg-health-fill" id="care-fill" style="width:15%;"></div></div>
        <div class="mg-status-hint" id="care-hint">💛 路边的旅人摔伤了好痛，请按顺序点击下面的爱心工具照顾他！</div>
      </div>
      <div class="mg-care-tools" id="care-tools"></div>
    `;

    const face = container.querySelector("#care-face");
    const fill = container.querySelector("#care-fill");
    const hint = container.querySelector("#care-hint");
    const tools = container.querySelector("#care-tools");
    const faces = ["🤕", "😌", "🙂", "😊", "🥰💖"];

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
            hint.textContent = `💡 先帮旅人做第 ${curStep + 1} 步【${cfg.steps[curStep].name}】哦！`;
            return;
          }
          curStep++;
          playSfx("good");
          face.textContent = faces[curStep] || "🥰💖";
          fill.style.width = `${15 + (curStep / cfg.steps.length) * 85}%`;
          hint.textContent = `💖 ${st.action}`;
          speak(st.action);
          renderTools();

          if (curStep >= cfg.steps.length) {
            setTimeout(() => onWin("你就像好撒玛利亚人一样充满慈爱，旅人开开心心康复啦！"), 650);
          }
        });
        tools.appendChild(btn);
      });
    }
    renderTools();
    return () => {};
  },

  // 13. 迦拿婚宴：倒满六口大石缸变美酒
  runFillJars(container, cfg, { playSfx, onWin }) {
    const filled = new Set();

    container.innerHTML = `
      <div class="mg-jars-row" id="jars-row"></div>
      <div class="mg-status-hint" id="jars-hint">💧 请点击每一口大石缸，听耶稣的话把它们全部倒满清水！（0 / ${cfg.jarCount}）</div>
      <div class="mg-seq-actions">
        <button type="button" class="bb-btn-gold hidden" id="btn-cana-miracle">✨ 请耶稣施展第一个神迹！</button>
      </div>
    `;

    const row = container.querySelector("#jars-row");
    const hint = container.querySelector("#jars-hint");
    const miracleBtn = container.querySelector("#btn-cana-miracle");

    for (let i = 0; i < cfg.jarCount; i++) {
      const jar = document.createElement("button");
      jar.type = "button";
      jar.className = "mg-jar-btn";
      jar.innerHTML = `
        <div class="jar-liquid" id="jar-liq-${i}"></div>
        <span class="jar-ico">🏺</span>
        <small id="jar-lbl-${i}">点我加水</small>
      `;
      jar.addEventListener("click", () => {
        if (filled.has(i)) return;
        filled.add(i);
        playSfx("tap");
        jar.classList.add("water-full");
        container.querySelector(`#jar-lbl-${i}`).textContent = "💧 满水啦";
        hint.textContent = `💧 好听话！已倒满 ${filled.size} / ${cfg.jarCount} 口大石缸！`;

        if (filled.size === cfg.jarCount) {
          hint.textContent = "✨ 六口大石缸全部倒满清水啦！快点击按钮见证奇迹！";
          miracleBtn.classList.remove("hidden");
        }
      });
      row.appendChild(jar);
    }

    miracleBtn.addEventListener("click", () => {
      miracleBtn.disabled = true;
      row.querySelectorAll(".mg-jar-btn").forEach((j, idx) => {
        j.classList.add("wine-miracle");
        container.querySelector(`#jar-lbl-${idx}`).textContent = "🍇 香甜美酒！";
      });
      onWin("哇！六口石缸里的清水全都变成了最香甜的上好葡萄美酒！顺服耶稣真奇妙！");
    });

    return () => {};
  },

  // 14. 五饼二鱼 / 尼尼微城传福音（支持自定义按钮与文案）
  runShareLoaves(container, cfg, { playSfx, onWin }) {
    let fed = 0;
    const total = cfg.peopleCount;
    const kidFaces = ["👧", "👦", "🧒", "👩", "👨", "👴", "👵", "👧", "👦", "🧒", "👧", "👦"];
    const waitMood = cfg.waitMood || "😋 饿了";
    const done1 = cfg.doneMood1 || "🍞 吃饱啦！";
    const done2 = cfg.doneMood2 || "🐟 好香呀！";
    const btnText = cfg.btnText || "🧺 点击分享五饼二鱼！";
    const countLabel = cfg.countLabel || "🍞 已喂饱";
    const winMsg = cfg.winMsg || "太神奇啦！大家都吃得饱饱的，而且还剩下整整 12 大篮子！";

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

  // 15. 耶利哥吹角绕城 / 保罗西拉狱中唱诗（欢呼节拍震开奇迹）
  runTrumpetMarch(container, cfg, { playSfx, onWin }) {
    let hits = 0;
    const goal = cfg.goalCount || 7;
    const icon = cfg.actionIcon || "🎺";
    const targetEmoji = cfg.targetEmoji || "🏰";
    const btnLabel = cfg.btnLabel || "🎺 吹响羊角号绕城！";
    const winMsg = cfg.winMsg || "耶利哥坚固的城墙轰隆一声坍塌啦！凭信心顺服神必得胜！";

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

  // 16. 大卫小竖琴赞美乐手（5 根彩色发光琴弦按提示弹奏）
  runHarpMelody(container, cfg, { playSfx, onWin }) {
    const seq = [0, 2, 4, 3, 2, 1, 2, 4];
    const freqs = [523.25, 587.33, 659.25, 783.99, 880.00];
    const colors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];
    const names = ["Do", "Re", "Mi", "Sol", "La"];
    let step = 0;

    container.innerHTML = `
      <div class="mg-status-hint" id="harp-hint">🎵 跟着发亮跳动的彩色琴弦依次弹响赞美诗！（0 / ${seq.length}）</div>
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
              onWin("优美的竖琴赞美诗让扫罗王心里重新平安喜乐啦！");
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

  // 17. 大卫战胜歌利亚：时机瞄准甩光滑石子打靶
  runSlingshotTarget(container, cfg, { playSfx, onWin }) {
    let hits = 0;
    const goal = cfg.goalHits || 3;
    let pos = 50;
    let dir = 1.9;
    let finished = false;
    let rafId = null;

    container.innerHTML = `
      <div class="mg-sling-stage">
        <div class="mg-sling-zone">🎯 信心红心区</div>
        <div class="mg-sling-cursor" id="sling-cursor" style="left:50%;">🪨</div>
      </div>
      <div class="mg-action-bar">
        <div class="mg-counter-pill" id="slg-counter">🎯 击中目标：0 / ${goal}</div>
        <button type="button" class="bb-btn-gold" id="btn-sling-fire">🪨 凭信心甩出光滑石子！</button>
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
          onWin("哇！大卫靠着万军之耶和华的名，用一颗光滑小石子就得胜啦！");
        }
      } else {
        playSfx("gentle");
        counter.textContent = `💛 差一点点！等石子滑进中间金色区域再点！（${hits}/${goal}）`;
      }
    });

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  },

  // 18. 但以理在狮子坑：点亮祷告小灯安抚小狮子
  runSleepyLions(container, cfg, { playSfx, onWin }) {
    const total = cfg.lionCount || 6;
    const calmed = new Set();

    container.innerHTML = `
      <div class="mg-status-hint" id="lion-hint">🕯️ 点击每只走过来的大狮子，点亮祷告天使光环让它们乖乖闭眼睡觉！（0 / ${total}）</div>
      <div class="mg-lions-grid" id="lions-grid"></div>
    `;

    const grid = container.querySelector("#lions-grid");
    const hint = container.querySelector("#lion-hint");

    for (let i = 0; i < total; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mg-lion-card";
      btn.innerHTML = `<span class="lion-emo">🦁</span><small>点我祷告安抚</small>`;
      btn.addEventListener("click", () => {
        if (calmed.has(i)) return;
        calmed.add(i);
        playSfx("good");
        btn.classList.add("asleep");
        btn.innerHTML = `<span class="lion-emo">😴🦁✨</span><small>呼呼大睡啦~</small>`;
        hint.textContent = `👼 天使封住狮子的口！已安抚 ${calmed.size} / ${total} 只大狮子！`;
        if (calmed.size === total) {
          onWin("所有大狮子都像大猫咪一样乖乖睡着啦！天天向神祷告真平安！");
        }
      });
      grid.appendChild(btn);
    }

    return () => {};
  }
};
