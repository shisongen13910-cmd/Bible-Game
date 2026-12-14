/**
 * 《圣经故事宝库》模块化书卷注册中心与故事构建助手 (data/registry.js)
 * 设计理念：按每卷圣经实际叙事体量自由扩展——短卷 4~6 故事，长卷 12~20+ 故事！
 * 未来新增任何一卷旧约或新约书卷，只需在 data/ 下新建一个 book_xxx.js 并在 index.html 引入即可。
 */

window.BIBLE_BOOKS = [];

function registerBook(bookDef) {
  window.BIBLE_BOOKS.push(bookDef);
}

/**
 * 简洁构建单个完整故事对象（保证 3 页绘本 + 1 套定制小游戏 + 3 档年龄题结构 100% 统一）
 */
function makeStory({ id, title, ref, img, scene, verse, verseRef, pages, game, quizzes, discuss, teacherTip }) {
  const formattedPages = pages.map((p, i) => {
    if (typeof p === "string") {
      return { tag: `第 ${i + 1} 页`, text: p };
    }
    return { tag: p[0], text: p[1] };
  });

  const fmtQuiz = (q) => ({
    q: q[0],
    options: [
      { icon: q[1][0], text: q[1][1] },
      { icon: q[2][0], text: q[2][1] },
      { icon: q[3][0], text: q[3][1] }
    ],
    answer: q[4] || 0,
    explain: q[5] || ""
  });

  const builtQuizzes = {
    sprout: fmtQuiz(quizzes.sprout),
    grow: fmtQuiz(quizzes.grow),
    hero: fmtQuiz(quizzes.hero)
  };
  if (quizzes.deep) {
    builtQuizzes.deep = fmtQuiz(quizzes.deep);
  }

  return {
    id,
    title,
    ref,
    img: img || `${id}.jpg`,
    scene: scene || null,
    verse,
    verseRef: verseRef || ref,
    pages: formattedPages,
    game,
    quizzes: builtQuizzes,
    discuss: Array.isArray(discuss) ? discuss : [],
    teacherTip: teacherTip || ""
  };
}

/**
 * 课程升级包合并入口：按 story.id 精准升级和合本原句金句 + 章节编号、
 * 故事专属小游戏参数（杜绝串台）、第 4 档深度思辨题与主日学课堂讨论引导。
 */
function applyCurriculumPack(pack) {
  if (!pack || typeof pack !== "object") return;
  const fmtDeep = (q) => ({
    q: q[0],
    options: [
      { icon: q[1][0], text: q[1][1] },
      { icon: q[2][0], text: q[2][1] },
      { icon: q[3][0], text: q[3][1] }
    ],
    answer: typeof q[4] === "number" ? q[4] : 0,
    explain: q[5] || ""
  });

  window.BIBLE_BOOKS.forEach(book => {
    book.stories.forEach(st => {
      const p = pack[st.id];
      if (!p) return;
      if (p.verse) st.verse = p.verse;
      if (p.verseRef) st.verseRef = p.verseRef;
      if (p.gamePatch && st.game) {
        Object.assign(st.game, p.gamePatch);
      }
      if (p.deep) {
        st.quizzes.deep = fmtDeep(p.deep);
      }
      if (p.fixQuiz && st.quizzes) {
        ["sprout", "grow", "hero"].forEach(k => {
          if (p.fixQuiz[k]) st.quizzes[k] = fmtDeep(p.fixQuiz[k]);
        });
      }
      if (Array.isArray(p.discuss)) st.discuss = p.discuss;
      if (p.teacherTip) st.teacherTip = p.teacherTip;
    });
  });
}

// 常用小游戏快速配置工厂（确保 18 种引擎全部可为每个故事深度定制文案、图标与道具）
const G = {
  sort(title, instruction, zones, items) {
    return {
      type: "sort_scene",
      title,
      instruction,
      zones: zones.map(z => ({ id: z[0], label: z[1], bg: z[2], border: z[3] })),
      items: items.map((it, i) => ({ id: `it_${i}`, emoji: it[0], name: it[1], zone: it[2] }))
    };
  },
  memory(title, instruction, pairs) {
    return {
      type: "memory_match",
      title,
      instruction,
      pairs: pairs.map((p, i) => ({ id: `p_${i}`, emoji: p[0], name: p[1] }))
    };
  },
  sequence(title, instruction, steps) {
    return {
      type: "sequence_story",
      title,
      instruction,
      steps: steps.map((s, i) => ({ order: i + 1, icon: s[0], title: s[1], desc: s[2] }))
    };
  },
  search(title, instruction, bgTheme, targets) {
    return {
      type: "hidden_search",
      title,
      instruction,
      bgTheme,
      targets: targets.map((t, i) => ({ id: `t_${i}`, emoji: t[0], name: t[1], x: t[2], y: t[3], tip: t[4] }))
    };
  },
  redsea(title, instruction, goalCount = 6) {
    return { type: "redsea_action", title, instruction, goalCount };
  },
  catch(title, instruction, goalScore, goodIcon1, goodIcon2, badIcon, labelName, winMsg) {
    return { type: "catch_manna", title, instruction, goalScore, goodIcon1, goodIcon2, badIcon, labelName, winMsg };
  },
  stars(title, instruction, points) {
    return {
      type: "star_connect",
      title,
      instruction,
      points: points || [
        { n: 1, x: 14, y: 72 }, { n: 2, x: 25, y: 55 }, { n: 3, x: 37, y: 63 },
        { n: 4, x: 48, y: 42 }, { n: 5, x: 60, y: 50 }, { n: 6, x: 70, y: 31 },
        { n: 7, x: 80, y: 40 }, { n: 8, x: 86, y: 20 }
      ]
    };
  },
  step(title, instruction, stepsNeeded = 6) {
    return { type: "step_rhythm", title, instruction, stepsNeeded };
  },
  build(title, instruction, parts) {
    return {
      type: "build_house",
      title,
      instruction,
      parts: parts.map((p, i) => ({ id: ["wall", "roof", "door", "window"][i], emoji: p[0], name: p[1] }))
    };
  },
  lower(title, instruction, totalDrops = 6) {
    return { type: "lower_mat", title, instruction, totalDrops };
  },
  calm(title, instruction, goalCount, theme = "water", winMsg) {
    return { type: "calm_storm", title, instruction, goalCount, theme, winMsg };
  },
  care(title, instruction, steps) {
    return {
      type: "care_kit",
      title,
      instruction,
      steps: steps.map((s, i) => ({ id: `c_${i}`, emoji: s[0], name: s[1], action: s[2] }))
    };
  },
  jars(title, instruction, jarCount = 6) {
    return { type: "fill_jars", title, instruction, jarCount };
  },
  share(title, instruction, peopleCount, waitMood, doneMood1, doneMood2, btnText, countLabel, winMsg) {
    return { type: "share_loaves", title, instruction, peopleCount, waitMood, doneMood1, doneMood2, btnText, countLabel, winMsg };
  },
  march(title, instruction, goalCount, actionIcon, targetEmoji, brokenEmoji, btnLabel, winMsg) {
    return { type: "trumpet_march", title, instruction, goalCount, actionIcon, targetEmoji, brokenEmoji, btnLabel, winMsg };
  },
  harp(title, instruction) {
    return { type: "harp_melody", title, instruction };
  },
  sling(title, instruction, goalHits = 3) {
    return { type: "slingshot_target", title, instruction, goalHits };
  },
  lions(title, instruction, lionCount = 6) {
    return { type: "sleepy_lions", title, instruction, lionCount };
  }
};
