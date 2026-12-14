/**
 * 《圣经故事宝库》双层奶油水彩绘本插画引擎 (art.js)
 * 优先自动加载 `assets/<filename>` 高清真图；若尚未放入真图则零闪烁展示精绘水彩风 SVG 场景
 */

const BB_SVG_DEFS = `
  <defs>
    <radialGradient id="bb-sun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff7c2" stop-opacity="0.96"/>
      <stop offset="62%" stop-color="#fde68a" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bb-sky-day" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b8e4ff"/>
      <stop offset="58%" stop-color="#e9f6ff"/>
      <stop offset="100%" stop-color="#fff4db"/>
    </linearGradient>
    <linearGradient id="bb-sky-warm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffd7aa"/>
      <stop offset="52%" stop-color="#ffefc9"/>
      <stop offset="100%" stop-color="#fff9eb"/>
    </linearGradient>
    <linearGradient id="bb-sky-night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b3161"/>
      <stop offset="55%" stop-color="#31528b"/>
      <stop offset="100%" stop-color="#6985b8"/>
    </linearGradient>
    <linearGradient id="bb-grass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#bde395"/>
      <stop offset="100%" stop-color="#7db662"/>
    </linearGradient>
    <linearGradient id="bb-grass-soft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d2ecad"/>
      <stop offset="100%" stop-color="#96c978"/>
    </linearGradient>
    <linearGradient id="bb-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7ecae6"/>
      <stop offset="100%" stop-color="#489ec4"/>
    </linearGradient>
    <linearGradient id="bb-sand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f7dfb1"/>
      <stop offset="100%" stop-color="#e3be7c"/>
    </linearGradient>
    <radialGradient id="bb-vignette" cx="50%" cy="50%" r="72%">
      <stop offset="76%" stop-color="#fff9ec" stop-opacity="0"/>
      <stop offset="100%" stop-color="#fff9ec" stop-opacity="0.9"/>
    </radialGradient>
  </defs>
`;

function bbWrapSvg(inner, bg = "#fff9ec") {
  return `
    <svg class="bb-svg-art" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      ${BB_SVG_DEFS}
      <rect width="800" height="450" fill="${bg}"/>
      ${inner}
      <rect width="800" height="450" fill="url(#bb-vignette)"/>
      <rect x="8" y="8" width="784" height="434" rx="18" fill="none" stroke="#e8d8b7" stroke-width="5" stroke-opacity="0.65"/>
    </svg>
  `;
}

function bbCloud(cx, cy, s = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${s})" fill="#fffdf8" opacity="0.88" stroke="#e2d9c5" stroke-width="1.8">
    <path d="M-40 12 Q-52 12 -52 0 Q-52 -14 -36 -14 Q-30 -30 -10 -28 Q8 -36 24 -22 Q44 -22 46 -4 Q54 12 38 12 Z"/>
  </g>`;
}

function bbKid(cx, cy, s, opts = {}) {
  const {
    hair = "#5c3d2e",
    shirt = "#ef6c6c",
    skin = "#fde0c6",
    halo = false,
    armsUp = false,
    bow = false,
    crown = false,
    stripes = false,
    eyesClosed = false
  } = opts;
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      ${halo ? `<ellipse cx="0" cy="-58" rx="28" ry="8" fill="none" stroke="#facc15" stroke-width="4" opacity="0.92"/>` : ""}
      <path d="M-26 22 Q-30 68 -20 82 L20 82 Q30 68 26 22 Q0 12 -26 22 Z" fill="${shirt}" stroke="#6b4c35" stroke-width="2.5" stroke-linejoin="round"/>
      ${stripes ? `
        <line x1="-22" y1="36" x2="22" y2="36" stroke="#fde047" stroke-width="6"/>
        <line x1="-24" y1="50" x2="24" y2="50" stroke="#38bdf8" stroke-width="6"/>
        <line x1="-22" y1="64" x2="22" y2="64" stroke="#4ade80" stroke-width="6"/>
        <line x1="-20" y1="76" x2="20" y2="76" stroke="#c084fc" stroke-width="5"/>
      ` : ""}
      ${armsUp
        ? `<path d="M-24 32 Q-46 12 -42 -4" fill="none" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/>
           <circle cx="-42" cy="-7" r="8" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>
           <path d="M24 32 Q46 12 42 -4" fill="none" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/>
           <circle cx="42" cy="-7" r="8" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>`
        : `<ellipse cx="-26" cy="48" rx="9" ry="7" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>
           <ellipse cx="26" cy="48" rx="9" ry="7" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>`
      }
      <circle cx="0" cy="-14" r="37" fill="${hair}" stroke="#593a28" stroke-width="2.5"/>
      <circle cx="0" cy="-8" r="32" fill="${skin}" stroke="#6b4c35" stroke-width="2.5"/>
      <path d="M-32 -16 Q-22 -44 0 -43 Q24 -44 33 -16 Q18 -27 4 -22 Q-10 -30 -32 -16 Z" fill="${hair}" stroke="#593a28" stroke-width="2.2"/>
      ${crown ? `<polygon points="-16,-40 -12,-56 -4,-46 0,-59 4,-46 12,-56 16,-40" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>` : ""}
      ${bow ? `<path d="M-24,-34 Q-36,-48 -18,-44 Q-16,-36 -24,-34 Z M-12,-38 Q-2,-52 6,-38 Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.8"/>` : ""}
      <ellipse cx="-18" cy="1" rx="6.5" ry="4" fill="#fca5a5" opacity="0.65"/>
      <ellipse cx="18" cy="1" rx="6.5" ry="4" fill="#fca5a5" opacity="0.65"/>
      ${eyesClosed
        ? `<path d="M-16 -9 Q-11 -14 -6 -9" fill="none" stroke="#3e2723" stroke-width="2.8" stroke-linecap="round"/>
           <path d="M6 -9 Q11 -14 16 -9" fill="none" stroke="#3e2723" stroke-width="2.8" stroke-linecap="round"/>`
        : `<circle cx="-12" cy="-9" r="4.5" fill="#3e2723"/><circle cx="-13.5" cy="-10.5" r="1.5" fill="#fff"/>
           <circle cx="12" cy="-9" r="4.5" fill="#3e2723"/><circle cx="10.5" cy="-10.5" r="1.5" fill="#fff"/>`
      }
      <path d="M-7 4 Q0 12 7 4" fill="none" stroke="#7c3f2c" stroke-width="2.6" stroke-linecap="round"/>
    </g>
  `;
}

function bbLamb(cx, cy, s = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${s})">
    <line x1="-14" y1="18" x2="-14" y2="34" stroke="#6b4c35" stroke-width="4" stroke-linecap="round"/>
    <line x1="12" y1="18" x2="12" y2="34" stroke="#6b4c35" stroke-width="4" stroke-linecap="round"/>
    <g fill="#fffdf7" stroke="#8a7560" stroke-width="2.2">
      <circle cx="-16" cy="4" r="15"/><circle cx="0" cy="-4" r="17"/><circle cx="16" cy="4" r="15"/><circle cx="0" cy="12" r="15"/>
    </g>
    <ellipse cx="24" cy="-2" rx="13" ry="11" fill="#f7dec4" stroke="#6b4c35" stroke-width="2.2"/>
    <circle cx="28" cy="-4" r="2.2" fill="#3e2723"/>
    <path d="M24 2 Q28 5 32 2" fill="none" stroke="#6b4c35" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

const BB_FALLBACK_SVGS = {
  // 约瑟的彩衣与宽恕
  "story_joseph.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="110" r="115" fill="url(#bb-sun)"/>
    ${bbCloud(175, 82, 0.9)} ${bbCloud(635, 86, 0.95)}
    <path d="M0 280 Q400 235 800 280 L800 450 L0 450 Z" fill="url(#bb-sand)"/>
    <!-- 金黄饱满的麦捆 -->
    <g fill="#f5b935" stroke="#a16207" stroke-width="2.5">
      <ellipse cx="165" cy="340" rx="44" ry="62" transform="rotate(-14 165 340)"/>
      <ellipse cx="635" cy="340" rx="44" ry="62" transform="rotate(14 635 340)"/>
      <rect x="130" y="342" width="70" height="12" rx="4" fill="#ef4444"/>
      <rect x="600" y="342" width="70" height="12" rx="4" fill="#ef4444"/>
    </g>
    <!-- 穿漂亮彩衣微笑的约瑟与和好的哥哥 -->
    ${bbKid(330, 272, 1.12, { hair: "#4a3326", shirt: "#fb7185", stripes: true, armsUp: true })}
    ${bbKid(485, 282, 1.02, { hair: "#5c3d2e", shirt: "#60a5fa" })}
    <path d="M412 195 C412 178 386 178 386 196 C386 212 412 228 412 228 C412 228 438 212 438 196 C438 178 412 178 412 195 Z" fill="#fb7185"/>
  `),

  // 蒲草箱里的小摩西
  "story_moses_basket.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="655" cy="84" r="85" fill="url(#bb-sun)"/>
    ${bbCloud(200, 74, 0.95)}
    <path d="M0 245 Q400 215 800 245 L800 450 L0 450 Z" fill="url(#bb-water)"/>
    <path d="M0 215 Q160 250 235 345 L0 450 Z" fill="url(#bb-grass)"/>
    <!-- 青青芦苇丛 -->
    <g stroke="#2f7a3e" stroke-width="6" stroke-linecap="round">
      <path d="M90 380 Q80 260 65 200"/><path d="M125 390 Q120 265 110 190"/><path d="M160 400 Q175 280 190 215"/>
      <path d="M680 410 Q670 280 690 215"/><path d="M720 400 Q730 270 745 200"/>
    </g>
    <!-- 姐姐米利暗在岸边温柔守护 -->
    ${bbKid(165, 290, 0.95, { hair: "#4a3326", shirt: "#a78bfa", bow: true })}
    <!-- 尼罗河水面上漂浮的温暖蒲草小篮子 + 微笑小宝宝摩西 -->
    <g transform="translate(430,320)">
      <ellipse cx="0" cy="36" rx="108" ry="22" fill="#e0f7ff" opacity="0.55"/>
      <path d="M-84 -6 L84 -6 Q68 42 0 44 Q-68 42 -84 -6 Z" fill="#d9a157" stroke="#7c4a1d" stroke-width="3.5"/>
      <path d="M-74 12 L74 12 M-60 26 L60 26" stroke="#9a6328" stroke-width="2.5"/>
      <ellipse cx="0" cy="-6" rx="74" ry="18" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
      <circle cx="0" cy="-22" r="24" fill="#fde0c6" stroke="#6b4c35" stroke-width="2.5"/>
      <path d="M-11 -24 Q-6 -29 -1 -24 M4 -24 Q9 -29 14 -24" fill="none" stroke="#3e2723" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-5 -14 Q0 -9 6 -14" fill="none" stroke="#7c3f2c" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <!-- 水面粉色荷花 -->
    <g transform="translate(595,355)">
      <ellipse cx="0" cy="12" rx="34" ry="12" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
      <path d="M-18 6 Q0 -26 18 6 Z" fill="#f9a8d4" stroke="#db2777" stroke-width="2"/>
      <path d="M-26 8 Q-12 -14 0 8 Q12 -14 26 8 Z" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/>
    </g>
  `),

  // 旷野天降吗哪
  "story_manna.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="82" r="120" fill="url(#bb-sun)"/>
    ${bbCloud(190, 78, 1.1)} ${bbCloud(405, 65, 1.25)} ${bbCloud(620, 82, 1.1)}
    <path d="M0 295 Q250 250 520 290 Q690 260 800 295 L800 450 L0 450 Z" fill="url(#bb-sand)"/>
    <!-- 从天飘落的闪亮甜甜吗哪雪片 -->
    <g fill="#fffdf2" stroke="#f5c65c" stroke-width="2">
      <circle cx="170" cy="155" r="10"/><circle cx="265" cy="190" r="12"/><circle cx="345" cy="145" r="11"/>
      <circle cx="450" cy="182" r="13"/><circle cx="545" cy="150" r="10"/><circle cx="635" cy="195" r="12"/>
      <circle cx="290" cy="245" r="10"/><circle cx="495" cy="240" r="11"/><circle cx="398" cy="215" r="12"/>
    </g>
    <!-- 开心拿着大竹篮接吗哪的小朋友 -->
    ${bbKid(275, 298, 1.02, { hair: "#5c3d2e", shirt: "#38bdf8", armsUp: true })}
    ${bbKid(525, 298, 1.02, { hair: "#4a3326", shirt: "#fb7185", bow: true, armsUp: true })}
    <g transform="translate(400,362)">
      <path d="M-76 -6 L76 -6 Q62 44 0 46 Q-62 44 -76 -6 Z" fill="#d49b54" stroke="#7c4a1d" stroke-width="3.5"/>
      <circle cx="-32" cy="-12" r="14" fill="#fffdf2" stroke="#eab308" stroke-width="2"/>
      <circle cx="0" cy="-18" r="16" fill="#fffdf2" stroke="#eab308" stroke-width="2"/>
      <circle cx="32" cy="-12" r="14" fill="#fffdf2" stroke="#eab308" stroke-width="2"/>
    </g>
  `),

  // 东方博士追星星
  "story_wisemen.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-night)"/>
    <g fill="#fef9c3">
      <circle cx="110" cy="70" r="3"/><circle cx="220" cy="115" r="2.5"/><circle cx="330" cy="60" r="3"/>
      <circle cx="680" cy="95" r="3"/><circle cx="520" cy="115" r="2.5"/>
    </g>
    <!-- 耀眼的伯利恒大星与光尾 -->
    <circle cx="590" cy="92" r="65" fill="url(#bb-sun)"/>
    <polygon points="590,34 603,76 646,92 603,108 590,150 577,108 534,92 577,76" fill="#fef08a" stroke="#f59e0b" stroke-width="2.5"/>
    <path d="M0 320 Q230 265 480 315 Q680 275 800 315 L800 450 L0 450 Z" fill="#d9b478"/>
    <path d="M0 365 Q380 330 800 375 L800 450 L0 450 Z" fill="#c69c5d"/>
    <!-- 三位戴金冠微笑的东方博士与珍贵礼物盒 -->
    ${bbKid(205, 295, 0.95, { hair: "#4a3326", shirt: "#ef4444", crown: true })}
    ${bbKid(365, 286, 1.0, { hair: "#3d291c", shirt: "#8b5cf6", crown: true })}
    ${bbKid(520, 295, 0.95, { hair: "#5c3d2e", shirt: "#10b981", crown: true })}
    <!-- 黄金、乳香、没药三只闪亮小礼盒 -->
    <g stroke="#78350f" stroke-width="2.5">
      <rect x="245" y="346" width="38" height="32" rx="6" fill="#fbbf24"/>
      <rect x="405" y="346" width="38" height="32" rx="6" fill="#60a5fa"/>
      <rect x="560" y="346" width="38" height="32" rx="6" fill="#f472b6"/>
    </g>
  `),

  // 彼得在海面行走
  "story_peter_water.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="515" cy="115" r="105" fill="url(#bb-sun)"/>
    ${bbCloud(165, 82, 0.95)}
    <rect x="0" y="255" width="800" height="195" fill="url(#bb-water)"/>
    <path d="M0 295 Q100 278 200 295 T400 295 T600 295 T800 295" fill="none" stroke="#e0f7ff" stroke-width="4" opacity="0.75"/>
    <!-- 左侧小木船 -->
    <path d="M40 285 L220 285 Q200 342 155 346 L95 346 Q55 340 40 285 Z" fill="#b97236" stroke="#6e3e17" stroke-width="3.5"/>
    <!-- 发光水面波纹 -->
    <ellipse cx="445" cy="346" rx="145" ry="24" fill="#fef08a" opacity="0.45"/>
    <!-- 彼得走向微笑伸手的耶稣 -->
    ${bbKid(350, 265, 1.0, { hair: "#5c3d2e", shirt: "#3b82f6" })}
    <circle cx="520" cy="238" r="70" fill="url(#bb-sun)"/>
    ${bbKid(520, 256, 1.08, { hair: "#4a3326", shirt: "#fff8eb", halo: true, armsUp: true })}
  `),

  // 聪明的建房人（磐石上的房子）
  "story_wise_builder.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <path d="M180 280 A230 230 0 0 1 640 280" fill="none" stroke="#fca5a5" stroke-width="11" opacity="0.65"/>
    <path d="M194 280 A216 216 0 0 1 626 280" fill="none" stroke="#fde047" stroke-width="11" opacity="0.65"/>
    <path d="M208 280 A202 202 0 0 1 612 280" fill="none" stroke="#86efac" stroke-width="11" opacity="0.65"/>
    <path d="M222 280 A188 188 0 0 1 598 280" fill="none" stroke="#93c5fd" stroke-width="11" opacity="0.65"/>
    <circle cx="660" cy="82" r="80" fill="url(#bb-sun)"/>
    <path d="M0 325 Q400 295 800 325 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    <!-- 超级坚固的大磐石地基 -->
    <path d="M210 388 L260 295 L540 295 L595 388 Z" fill="#94a3b8" stroke="#475569" stroke-width="4" stroke-linejoin="round"/>
    <path d="M265 322 L380 340 L520 318" fill="none" stroke="#cbd5e1" stroke-width="4"/>
    <!-- 磐石上稳稳站立的温暖小屋 -->
    <rect x="295" y="180" width="210" height="118" rx="10" fill="#fff7df" stroke="#8b5a2b" stroke-width="4"/>
    <polygon points="270,185 400,98 530,185" fill="#ef6c6c" stroke="#991b1b" stroke-width="4" stroke-linejoin="round"/>
    <rect x="372" y="226" width="56" height="72" rx="28" fill="#d97706" stroke="#78350f" stroke-width="3"/>
    <circle cx="332" cy="222" r="18" fill="#bae6fd" stroke="#8b5a2b" stroke-width="3"/>
    <circle cx="468" cy="222" r="18" fill="#bae6fd" stroke="#8b5a2b" stroke-width="3"/>
    ${bbKid(165, 315, 0.92, { hair: "#5c3d2e", shirt: "#22c55e", armsUp: true })}
  `),

  // 四个朋友拆屋顶
  "story_four_friends.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="670" cy="76" r="72" fill="url(#bb-sun)"/>
    <!-- 敞开的温暖石屋剖面 -->
    <rect x="135" y="135" width="530" height="285" rx="16" fill="#fff6df" stroke="#b0824f" stroke-width="5"/>
    <rect x="120" y="122" width="160" height="22" rx="6" fill="#c78a4e" stroke="#7c4a1d" stroke-width="3"/>
    <rect x="520" y="122" width="160" height="22" rx="6" fill="#c78a4e" stroke="#7c4a1d" stroke-width="3"/>
    <!-- 屋顶四位好朋友齐心拉绳 -->
    ${bbKid(235, 92, 0.72, { hair: "#5c3d2e", shirt: "#ef6c6c" })}
    ${bbKid(565, 92, 0.72, { hair: "#3d291c", shirt: "#38bdf8" })}
    <!-- 两条稳稳的绳子垂下小褥子 -->
    <line x1="315" y1="125" x2="315" y2="255" stroke="#a16207" stroke-width="4" stroke-dasharray="6 4"/>
    <line x1="485" y1="125" x2="485" y2="255" stroke="#a16207" stroke-width="4" stroke-dasharray="6 4"/>
    <rect x="295" y="248" width="210" height="22" rx="10" fill="#fbbf24" stroke="#b45309" stroke-width="3"/>
    ${bbKid(400, 212, 0.78, { hair: "#4a3326", shirt: "#34d399" })}
    <!-- 屋里微笑迎接的耶稣 -->
    <circle cx="400" cy="340" r="62" fill="url(#bb-sun)"/>
    ${bbKid(400, 345, 0.92, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true, armsUp: true })}
  `),

  // 耶稣平静风浪
  "story_storm.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <path d="M240 245 A190 190 0 0 1 650 245" fill="none" stroke="#fca5a5" stroke-width="11" opacity="0.65"/>
    <path d="M254 245 A176 176 0 0 1 636 245" fill="none" stroke="#fde047" stroke-width="11" opacity="0.65"/>
    <path d="M268 245 A162 162 0 0 1 622 245" fill="none" stroke="#86efac" stroke-width="11" opacity="0.65"/>
    <path d="M282 245 A148 148 0 0 1 608 245" fill="none" stroke="#93c5fd" stroke-width="11" opacity="0.65"/>
    <circle cx="620" cy="95" r="95" fill="url(#bb-sun)"/>
    ${bbCloud(135, 86, 1.1)}
    <rect x="0" y="255" width="800" height="195" fill="url(#bb-water)"/>
    <line x1="365" y1="120" x2="365" y2="295" stroke="#7c4a21" stroke-width="9" stroke-linecap="round"/>
    <path d="M370 132 Q465 182 370 250 Z" fill="#fff7e6" stroke="#c2a375" stroke-width="3"/>
    ${bbKid(305, 245, 0.88, { hair: "#523624", shirt: "#60a5fa" })}
    <circle cx="482" cy="215" r="65" fill="url(#bb-sun)"/>
    ${bbKid(482, 232, 1.0, { hair: "#5c3d2e", shirt: "#fff8eb", armsUp: true, halo: true })}
    <path d="M225 292 L565 292 Q540 365 480 370 L300 370 Q245 362 225 292 Z" fill="#c27a3b" stroke="#6e3e17" stroke-width="4"/>
  `),

  // 耶稣爱小孩子
  "story_jesus_children.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="400" cy="95" r="115" fill="url(#bb-sun)"/>
    ${bbCloud(160, 76, 0.9)} ${bbCloud(650, 82, 0.95)}
    <path d="M0 265 Q400 225 800 265 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    <circle cx="400" cy="245" r="78" fill="url(#bb-sun)"/>
    ${bbKid(400, 250, 1.18, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true })}
    ${bbKid(215, 295, 0.92, { hair: "#4a3326", shirt: "#fb7185", bow: true, armsUp: true })}
    ${bbKid(305, 315, 0.88, { hair: "#3d291c", shirt: "#38bdf8" })}
    ${bbKid(495, 315, 0.88, { hair: "#6d4329", shirt: "#facc15" })}
    ${bbKid(585, 295, 0.92, { hair: "#5c3d2e", shirt: "#a78bfa", bow: true, armsUp: true })}
    <g fill="#f472b6"><circle cx="115" cy="395" r="9"/><circle cx="695" cy="390" r="9"/><circle cx="405" cy="405" r="8"/></g>
  `),

  // 伯利恒马槽
  "story_nativity.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-night)"/>
    <polygon points="400,62 290,340 510,340" fill="#fef08a" opacity="0.18"/>
    <circle cx="400" cy="68" r="56" fill="url(#bb-sun)"/>
    <polygon points="400,20 411,54 446,68 411,82 400,116 389,82 354,68 389,54" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/>
    <path d="M0 325 Q400 285 800 325 L800 450 L0 450 Z" fill="#4c6b53"/>
    <polygon points="185,205 400,118 615,205" fill="#a4693a" stroke="#5c361a" stroke-width="4"/>
    <rect x="215" y="205" width="370" height="175" rx="8" fill="#f7dca4" opacity="0.92" stroke="#7c4b23" stroke-width="4"/>
    ${bbKid(305, 290, 0.92, { hair: "#5c3d2e", shirt: "#60a5fa", eyesClosed: true })}
    ${bbKid(495, 286, 0.96, { hair: "#4a3326", shirt: "#b5835a", eyesClosed: true })}
    <path d="M350 342 L450 342 L434 382 L366 382 Z" fill="#b45309" stroke="#6b3410" stroke-width="3"/>
    <ellipse cx="400" cy="338" rx="52" ry="14" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
    <circle cx="400" cy="326" r="19" fill="#fde0c6" stroke="#6b4c35" stroke-width="2.2"/>
    <circle cx="400" cy="326" r="32" fill="url(#bb-sun)"/>
    ${bbLamb(155, 365, 0.95)} ${bbLamb(645, 365, 0.95)}
  `),

  // 好撒玛利亚人
  "story_samaritan.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="165" cy="95" r="85" fill="url(#bb-sun)"/>
    ${bbCloud(560, 82, 1.0)}
    <path d="M0 245 Q400 210 800 245 L800 450 L0 450 Z" fill="url(#bb-grass-soft)"/>
    <path d="M0 355 Q400 315 800 345 L800 450 L0 450 Z" fill="#ebd5a7" stroke="#cbb07c" stroke-width="3"/>
    ${bbKid(310, 290, 1.05, { hair: "#5c3d2e", shirt: "#10b981" })}
    ${bbKid(435, 305, 0.98, { hair: "#4a3326", shirt: "#fbbf24" })}
    <path d="M372 216 C372 196 342 196 342 218 C342 236 372 254 372 254 C372 254 402 236 402 218 C402 196 372 196 372 216 Z" fill="#fb7185"/>
  `),

  // 撒该爬上桑树
  "story_zacchaeus.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="675" cy="80" r="80" fill="url(#bb-sun)"/>
    ${bbCloud(180, 72, 0.95)}
    <rect x="0" y="335" width="800" height="115" fill="#ecd7ad"/>
    <path d="M245 360 Q255 250 245 180 L292 180 Q285 260 305 360 Z" fill="#8b5a2b" stroke="#5c361a" stroke-width="3.5"/>
    <g fill="#6bb85c" stroke="#3f7a35" stroke-width="3">
      <circle cx="215" cy="145" r="72"/><circle cx="315" cy="125" r="82"/><circle cx="400" cy="160" r="68"/><circle cx="175" cy="195" r="55"/>
    </g>
    ${bbKid(345, 162, 0.85, { hair: "#4a3326", shirt: "#f59e0b", armsUp: true })}
    <circle cx="545" cy="275" r="65" fill="url(#bb-sun)"/>
    ${bbKid(545, 290, 1.05, { hair: "#5c3d2e", shirt: "#fff8eb", armsUp: true, halo: true })}
  `),

  // 迦拿婚宴水变酒
  "story_cana.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="95" r="105" fill="url(#bb-sun)"/>
    <!-- 婚宴彩色花环 -->
    <path d="M40 70 Q220 140 400 78 Q580 140 760 70" fill="none" stroke="#f59e0b" stroke-width="6" stroke-dasharray="14 10"/>
    <rect x="0" y="315" width="800" height="135" fill="#ead4ad"/>
    <!-- 6 口闪着紫色葡萄汁光辉的古石缸 -->
    ${[145, 245, 345, 455, 555, 655].map(x => `
      <g transform="translate(${x},330)">
        <ellipse cx="0" cy="-42" rx="30" ry="10" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5"/>
        <path d="M-28 -42 Q-42 0 -22 48 L22 48 Q42 0 28 -42 Z" fill="#d6b892" stroke="#7c5633" stroke-width="3"/>
        <ellipse cx="0" cy="-42" rx="22" ry="6" fill="#c084fc"/>
      </g>
    `).join("")}
    ${bbKid(400, 198, 0.96, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true, armsUp: true })}
  `),

  // 五饼二鱼
  "story_loaves.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="670" cy="82" r="85" fill="url(#bb-sun)"/>
    ${bbCloud(190, 75, 1.0)}
    <path d="M0 245 Q400 195 800 245 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    <circle cx="485" cy="220" r="68" fill="url(#bb-sun)"/>
    ${bbKid(485, 245, 1.05, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true })}
    ${bbKid(335, 265, 0.92, { hair: "#4a3326", shirt: "#f87171" })}
    <g transform="translate(410,348)">
      <ellipse cx="-42" cy="-14" rx="26" ry="15" fill="#f5b041" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="-10" cy="-24" rx="28" ry="16" fill="#f8c471" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="24" cy="-20" rx="27" ry="15" fill="#f5b041" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="48" cy="-10" rx="25" ry="14" fill="#f8c471" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="4" cy="-6" rx="28" ry="15" fill="#fad7a0" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="-30" cy="4" rx="22" ry="10" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>
      <ellipse cx="34" cy="6" rx="22" ry="10" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
      <path d="M-86 0 L86 0 Q72 52 0 54 Q-72 52 -86 0 Z" fill="#d49b54" stroke="#7c4a1d" stroke-width="3.5"/>
    </g>
  `),

  // 好牧人与迷失小羊
  "story_shepherd.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="130" r="115" fill="url(#bb-sun)"/>
    ${bbCloud(180, 90, 0.9)} ${bbCloud(640, 100, 0.95)}
    <path d="M0 265 Q400 220 800 265 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    ${bbLamb(140, 325, 0.78)} ${bbLamb(660, 325, 0.78)}
    <circle cx="400" cy="265" r="78" fill="url(#bb-sun)"/>
    ${bbKid(385, 268, 1.15, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true })}
    ${bbLamb(442, 302, 1.05)}
    <path d="M452 212 C452 198 432 198 432 213 C432 225 452 238 452 238 C452 238 472 225 472 213 C472 198 452 198 452 212 Z" fill="#fb7185"/>
  `),

  // ==================== 扩充 6 卷新增故事精绘水彩插画 ====================

  // 过约旦河
  "story_jordan.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="400" cy="95" r="105" fill="url(#bb-sun)"/>
    ${bbCloud(170, 78, 0.95)} ${bbCloud(640, 82, 0.95)}
    <rect x="0" y="245" width="800" height="205" fill="url(#bb-water)"/>
    <path d="M290 245 L510 245 L575 450 L225 450 Z" fill="url(#bb-sand)"/>
    <!-- 金色约柜与 12 块纪念石头 -->
    <g transform="translate(400,255)">
      <line x1="-88" y1="18" x2="88" y2="18" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>
      <rect x="-52" y="-18" width="104" height="44" rx="8" fill="#fbbf24" stroke="#92400e" stroke-width="3.5"/>
      <circle cx="0" cy="-26" r="24" fill="url(#bb-sun)"/>
    </g>
    ${bbKid(295, 295, 0.88, { hair: "#5c3d2e", shirt: "#fff8eb" })}
    ${bbKid(505, 295, 0.88, { hair: "#4a3326", shirt: "#fff8eb" })}
    <g fill="#cbd5e1" stroke="#64748b" stroke-width="2">
      <circle cx="345" cy="395" r="12"/><circle cx="372" cy="398" r="11"/><circle cx="398" cy="394" r="12"/>
      <circle cx="424" cy="398" r="11"/><circle cx="450" cy="395" r="12"/><circle cx="385" cy="378" r="11"/><circle cx="412" cy="378" r="11"/>
    </g>
  `),

  // 耶利哥城墙倒塌
  "story_jericho.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="640" cy="86" r="90" fill="url(#bb-sun)"/>
    ${bbCloud(190, 80, 0.9)}
    <path d="M0 305 Q400 275 800 305 L800 450 L0 450 Z" fill="url(#bb-sand)"/>
    <!-- 正在开裂的古铜色城墙 -->
    <g fill="#d6b485" stroke="#855a2b" stroke-width="3.5">
      <rect x="465" y="165" width="105" height="175" rx="6" transform="rotate(-7 517 252)"/>
      <rect x="578" y="180" width="110" height="165" rx="6" transform="rotate(9 633 262)"/>
    </g>
    <!-- 欢呼吹羊角号的约书亚与队伍 -->
    ${bbKid(210, 292, 1.02, { hair: "#4a3326", shirt: "#f59e0b", armsUp: true })}
    ${bbKid(335, 302, 0.94, { hair: "#5c3d2e", shirt: "#ef6c6c", armsUp: true })}
    <text x="278" y="218" font-size="44">🎺✨</text>
  `),

  // 勇敢迦勒得高山
  "story_caleb.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="655" cy="90" r="95" fill="url(#bb-sun)"/>
    ${bbCloud(180, 75, 1.0)}
    <path d="M0 340 L260 155 L520 340 Z" fill="url(#bb-grass-soft)" stroke="#689f4e" stroke-width="3"/>
    <path d="M320 355 L575 145 L800 340 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    <!-- 阳光山顶勇敢举旗微笑的迦勒 -->
    ${bbKid(400, 245, 1.08, { hair: "#d6d3d1", shirt: "#22c55e", armsUp: true })}
    <line x1="458" y1="150" x2="458" y2="330" stroke="#7c4a1d" stroke-width="6"/>
    <polygon points="461,154 532,174 461,196" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/>
  `),

  // 路得暖心陪伴拿俄米
  "story_ruth_naomi.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="115" r="115" fill="url(#bb-sun)"/>
    ${bbCloud(160, 82, 0.9)} ${bbCloud(640, 86, 0.9)}
    <path d="M0 280 Q400 235 800 280 L800 450 L0 450 Z" fill="url(#bb-grass-soft)"/>
    <path d="M180 450 Q400 325 620 450 Z" fill="#ebd5a7"/>
    ${bbKid(330, 275, 1.06, { hair: "#5c3d2e", shirt: "#fb923c", bow: true })}
    ${bbKid(470, 270, 1.06, { hair: "#cbd5e1", shirt: "#a78bfa" })}
    <path d="M400 185 C400 165 370 165 370 188 C370 208 400 228 400 228 C400 228 430 208 430 188 C430 165 400 165 400 185 Z" fill="#fb7185"/>
  `),

  // 麦田拾麦穗
  "story_ruth_glean.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="670" cy="82" r="88" fill="url(#bb-sun)"/>
    ${bbCloud(190, 76, 0.95)}
    <path d="M0 250 Q400 205 800 250 L800 450 L0 450 Z" fill="#f7d774"/>
    <path d="M0 325 Q400 290 800 325 L800 450 L0 450 Z" fill="#e9be49"/>
    ${[95,155,220,575,645,705].map(x => `<ellipse cx="${x}" cy="330" rx="18" ry="44" fill="#d97706" opacity="0.5"/>`).join("")}
    ${bbKid(400, 272, 1.12, { hair: "#5c3d2e", shirt: "#fb923c", bow: true, armsUp: true })}
    <text x="372" y="378" font-size="48">🌾</text>
  `),

  // 波阿斯恩慈照顾
  "story_ruth_boaz.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="170" cy="88" r="85" fill="url(#bb-sun)"/>
    ${bbCloud(610, 82, 0.95)}
    <path d="M0 268 Q400 228 800 268 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    ${bbKid(320, 278, 1.05, { hair: "#5c3d2e", shirt: "#fb923c", bow: true })}
    ${bbKid(485, 272, 1.08, { hair: "#4a3326", shirt: "#0ea5e9" })}
    <g fill="#facc15" stroke="#a16207" stroke-width="2.5">
      <ellipse cx="402" cy="336" rx="46" ry="30"/>
    </g>
    <text x="380" y="348" font-size="36">🌾💖</text>
  `),

  // 小撒母耳听见神呼召
  "story_samuel_call.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-night)"/>
    <circle cx="400" cy="110" r="145" fill="url(#bb-sun)" opacity="0.65"/>
    <rect x="115" y="135" width="570" height="275" rx="22" fill="#3a3357" stroke="#c8a86b" stroke-width="5"/>
    <!-- 温暖七灯台 -->
    <g transform="translate(600,265)" stroke="#fbbf24" stroke-width="5" fill="none">
      <line x1="0" y1="80" x2="0" y2="-30"/>
      <path d="M-38 -22 Q-38 25 0 25 Q38 25 38 -22"/>
      <circle cx="0" cy="-42" r="12" fill="#fef08a" stroke="none"/>
      <circle cx="-38" cy="-34" r="9" fill="#fef08a" stroke="none"/>
      <circle cx="38" cy="-34" r="9" fill="#fef08a" stroke="none"/>
    </g>
    ${bbKid(375, 285, 1.1, { hair: "#4a3326", shirt: "#fff7e6", armsUp: true })}
  `),

  // 大卫弹琴赞美
  "story_david_harp.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="140" r="130" fill="url(#bb-sun)"/>
    <path d="M0 280 Q400 240 800 280 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    ${bbKid(335, 270, 1.12, { hair: "#6d4329", shirt: "#ef6c6c" })}
    ${bbLamb(515, 330, 1.05)}
    <text x="415" y="210" font-size="42">🎵 🎶 ✨</text>
  `),

  // 大卫与歌利亚
  "story_david.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="150" cy="95" r="95" fill="url(#bb-sun)"/>
    ${bbCloud(360, 75, 0.9)} ${bbCloud(640, 95, 1.05)}
    <path d="M0 300 Q400 230 800 285 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    <g transform="translate(610,248)">
      <rect x="-54" y="-22" width="108" height="120" rx="34" fill="#94a3b8" stroke="#475569" stroke-width="3.5"/>
      <circle cx="0" cy="-62" r="40" fill="#f5cca8" stroke="#6b4c35" stroke-width="3"/>
      <path d="M-42 -68 Q0 -116 42 -68 Z" fill="#d97706" stroke="#78350f" stroke-width="3"/>
      <circle cx="-14" cy="-62" r="5" fill="#1e293b"/><circle cx="14" cy="-62" r="5" fill="#1e293b"/>
      <ellipse cx="0" cy="-44" rx="9" ry="11" fill="#7c2d12"/>
    </g>
    ${bbKid(220, 290, 1.15, { hair: "#6d4329", shirt: "#ef6c6c", armsUp: true })}
    <path d="M275 268 Q390 165 510 190" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="9 7"/>
    <circle cx="430" cy="196" r="12" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>
  `),

  // 但以理立志吃健康蔬果
  "story_daniel_veggies.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="#fff7e8"/>
    <circle cx="400" cy="95" r="95" fill="url(#bb-sun)"/>
    <rect x="115" y="295" width="570" height="125" rx="22" fill="#e8cfa8" stroke="#a67c46" stroke-width="4"/>
    ${bbKid(270, 222, 0.96, { hair: "#4a3326", shirt: "#10b981" })}
    ${bbKid(400, 218, 1.0, { hair: "#5c3d2e", shirt: "#38bdf8" })}
    ${bbKid(530, 222, 0.96, { hair: "#3d291c", shirt: "#f59e0b" })}
    <text x="195" y="366" font-size="44">🥕 🥦 🍎 💧 🍇 🥗</text>
  `),

  // 烈火窑三勇士
  "story_furnace.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <rect x="95" y="95" width="610" height="315" rx="40" fill="#fed7aa" stroke="#ea580c" stroke-width="6"/>
    <circle cx="400" cy="245" r="155" fill="url(#bb-sun)"/>
    ${bbKid(230, 285, 0.92, { hair: "#4a3326", shirt: "#38bdf8" })}
    ${bbKid(345, 285, 0.92, { hair: "#5c3d2e", shirt: "#22c55e" })}
    ${bbKid(460, 272, 1.04, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true, armsUp: true })}
    ${bbKid(575, 285, 0.92, { hair: "#3d291c", shirt: "#a78bfa" })}
    <text x="135" y="388" font-size="38">✨ 🕊️ 平安毫发无伤 🕊️ ✨</text>
  `),

  // 约拿遇大风暴
  "story_jonah_storm.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    ${bbCloud(180, 78, 1.2)} ${bbCloud(580, 92, 1.15)}
    <rect x="0" y="255" width="800" height="195" fill="url(#bb-water)"/>
    <path d="M235 288 L565 288 Q540 362 475 368 L315 368 Q255 360 235 288 Z" fill="#c27a3b" stroke="#6e3e17" stroke-width="4"/>
    ${bbKid(395, 248, 0.95, { hair: "#5c3d2e", shirt: "#d97706" })}
    <text x="580" y="365" font-size="52">🐋</text>
  `),

  // 尼尼微全城悔改
  "story_nineveh.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="95" r="110" fill="url(#bb-sun)"/>
    <path d="M0 285 Q400 250 800 285 L800 450 L0 450 Z" fill="url(#bb-sand)"/>
    <rect x="520" y="165" width="190" height="145" rx="14" fill="#f3dfc1" stroke="#a67c46" stroke-width="3.5"/>
    ${bbKid(255, 282, 1.05, { hair: "#5c3d2e", shirt: "#d97706", armsUp: true })}
    ${bbKid(445, 290, 0.96, { hair: "#4a3326", shirt: "#60a5fa", crown: true })}
    ${bbKid(595, 295, 0.92, { hair: "#3d291c", shirt: "#fb7185", bow: true })}
    <text x="320" y="205" font-size="40">📜 💖</text>
  `),

  // 五旬节圣灵降临
  "story_pentecost.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-warm)"/>
    <circle cx="400" cy="110" r="145" fill="url(#bb-sun)"/>
    <rect x="95" y="175" width="610" height="235" rx="22" fill="#fff4d6" stroke="#d49b54" stroke-width="4"/>
    ${bbKid(225, 295, 0.94, { hair: "#5c3d2e", shirt: "#38bdf8", armsUp: true })}
    ${bbKid(400, 286, 1.02, { hair: "#4a3326", shirt: "#ef6c6c", armsUp: true })}
    ${bbKid(575, 295, 0.94, { hair: "#3d291c", shirt: "#22c55e", armsUp: true })}
    <text x="205" y="218" font-size="36">🔥</text>
    <text x="382" y="202" font-size="42">🕊️🔥</text>
    <text x="556" y="218" font-size="36">🔥</text>
  `),

  // 美门口医治瘸腿
  "story_beautiful_gate.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-day)"/>
    <circle cx="400" cy="95" r="105" fill="url(#bb-sun)"/>
    <path d="M235 415 L235 165 A165 130 0 0 1 565 165 L565 415 Z" fill="#fef3c7" stroke="#d97706" stroke-width="8"/>
    <rect x="0" y="355" width="800" height="95" fill="#ebd5a7"/>
    ${bbKid(290, 295, 0.98, { hair: "#5c3d2e", shirt: "#3b82f6" })}
    ${bbKid(410, 280, 1.04, { hair: "#4a3326", shirt: "#22c55e", armsUp: true })}
    ${bbKid(525, 295, 0.98, { hair: "#3d291c", shirt: "#a855f7" })}
    <text x="372" y="190" font-size="42">✨🎉</text>
  `),

  // 保罗西拉狱中唱诗
  "story_paul_silas.jpg": bbWrapSvg(`
    <rect width="800" height="450" fill="url(#bb-sky-night)"/>
    <circle cx="400" cy="215" r="150" fill="url(#bb-sun)" opacity="0.72"/>
    <rect x="145" y="135" width="510" height="265" rx="18" fill="#3a4569" stroke="#cbd5e1" stroke-width="5"/>
    ${bbKid(325, 290, 1.02, { hair: "#4a3326", shirt: "#f59e0b", armsUp: true })}
    ${bbKid(485, 290, 1.02, { hair: "#5c3d2e", shirt: "#38bdf8", armsUp: true })}
    <text x="320" y="195" font-size="42">🎵 🎶 🔓 ✨</text>
  `)
};

function bbDynamicSceneSvg(scene, alt = "") {
  const skyKey = scene.sky === "night" ? "bb-sky-night" : (scene.sky === "warm" ? "bb-sky-warm" : "bb-sky-day");
  const isNight = scene.sky === "night";
  const ground = scene.ground || "meadow";
  const emojis = Array.isArray(scene.emojis) && scene.emojis.length ? scene.emojis : ["✨", "📖", "💖"];
  const heroShirt = scene.heroShirt || "#f59e0b";

  // 稳定哈希决定人物轻微变化（发色、是否双人），同一故事每次渲染一致
  let hash = 0;
  for (let i = 0; i < alt.length; i++) hash = ((hash << 5) - hash + alt.charCodeAt(i)) | 0;
  const hairPalette = ["#4a3326", "#5c3d2e", "#3d291c", "#6d4329"];
  const hair = hairPalette[Math.abs(hash) % hairPalette.length];
  const hasCompanion = (Math.abs(hash) % 3) === 0;
  const isWarmHalo = alt.includes("耶稣") || alt.includes("天使") || alt.includes("圣灵") || alt.includes("真光") || alt.includes("复活");

  const skyDecor = isNight
    ? `<g fill="#fef9c3" opacity="0.88">
         <circle cx="110" cy="68" r="3.2"/><circle cx="210" cy="112" r="2.6"/><circle cx="315" cy="58" r="3"/>
         <circle cx="510" cy="86" r="2.8"/><circle cx="670" cy="66" r="3.4"/><circle cx="725" cy="126" r="2.5"/>
       </g>
       <circle cx="635" cy="92" r="64" fill="url(#bb-sun)" opacity="0.55"/>
       <path d="M624 58 A36 36 0 1 0 662 114 A28 28 0 1 1 624 58 Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/>`
    : `<circle cx="${(Math.abs(hash) % 2) === 0 ? 645 : 165}" cy="88" r="96" fill="url(#bb-sun)"/>
       ${bbCloud(175, 78, 0.92)} ${bbCloud(615, 86, 0.95)}`;

  let backdrop = "";
  if (ground === "garden") {
    backdrop = `
      <path d="M0 265 Q210 212 420 260 Q620 215 800 260 L800 450 L0 450 Z" fill="url(#bb-grass-soft)"/>
      <path d="M0 322 Q400 285 800 325 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
      <g fill="#f472b6" opacity="0.85"><circle cx="120" cy="378" r="8"/><circle cx="680" cy="368" r="8"/><circle cx="215" cy="402" r="7"/></g>
      <g fill="#fde047" opacity="0.9"><circle cx="155" cy="396" r="7"/><circle cx="640" cy="396" r="8"/><circle cx="565" cy="382" r="6"/></g>
    `;
  } else if (ground === "desert") {
    backdrop = `
      <path d="M0 278 Q240 226 490 276 Q660 242 800 278 L800 450 L0 450 Z" fill="#edd19a"/>
      <path d="M0 330 Q360 288 800 336 L800 450 L0 450 Z" fill="url(#bb-sand)"/>
      <path d="M120 342 Q128 265 112 222" fill="none" stroke="#8b5a2b" stroke-width="11" stroke-linecap="round"/>
      <g fill="#4d9a4a" stroke="#2f6c2d" stroke-width="2">
        <ellipse cx="86" cy="222" rx="30" ry="11" transform="rotate(-18 86 222)"/>
        <ellipse cx="142" cy="220" rx="30" ry="11" transform="rotate(16 142 220)"/>
        <ellipse cx="114" cy="204" rx="26" ry="10"/>
      </g>
    `;
  } else if (ground === "mountain") {
    backdrop = `
      <path d="M-20 335 L205 150 L430 335 Z" fill="#b7d4c0" stroke="#7ea78d" stroke-width="3"/>
      <path d="M295 345 L560 135 L820 345 Z" fill="#9bc2a8" stroke="#6a957a" stroke-width="3"/>
      <path d="M0 305 Q400 265 800 305 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
    `;
  } else if (ground === "palace") {
    backdrop = `
      <rect x="75" y="135" width="650" height="270" rx="22" fill="${isNight ? "#334169" : "#fff5de"}" stroke="#d6b478" stroke-width="5"/>
      <path d="M140 365 L140 198 A65 55 0 0 1 270 198 L270 365" fill="none" stroke="#e2c086" stroke-width="6"/>
      <path d="M530 365 L530 198 A65 55 0 0 1 660 198 L660 365" fill="none" stroke="#e2c086" stroke-width="6"/>
      <rect x="0" y="346" width="800" height="104" fill="#ead4ad"/>
    `;
  } else if (ground === "city") {
    backdrop = `
      <g fill="#f5e1be" stroke="#b99058" stroke-width="3">
        <rect x="70" y="215" width="135" height="135" rx="8"/>
        <rect x="595" y="205" width="145" height="145" rx="8"/>
        <rect x="115" y="275" width="38" height="75" rx="18" fill="#d9a86c"/>
        <rect x="645" y="268" width="42" height="82" rx="20" fill="#d9a86c"/>
      </g>
      <path d="M0 330 Q400 296 800 330 L800 450 L0 450 Z" fill="#ecd5a6"/>
    `;
  } else if (ground === "sea") {
    backdrop = `
      <rect x="0" y="255" width="800" height="195" fill="url(#bb-water)"/>
      <path d="M0 292 Q100 274 200 292 T400 292 T600 292 T800 292" fill="none" stroke="#e0f7ff" stroke-width="4" opacity="0.72"/>
      <path d="M0 342 Q120 326 240 342 T480 342 T720 342 T800 342" fill="none" stroke="#bae6fd" stroke-width="3.5" opacity="0.62"/>
      <path d="M250 322 L550 322 Q522 374 468 378 L332 378 Q278 374 250 322 Z" fill="#c27a3b" stroke="#6e3e17" stroke-width="3.5"/>
    `;
  } else {
    backdrop = `
      <path d="M0 265 Q400 220 800 265 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
      ${bbLamb(150, 340, 0.85)} ${bbLamb(650, 342, 0.85)}
    `;
  }

  // 把故事主题图标装裱在温暖的水彩圆形徽章里，既生动又有绘本统一质感
  const badgeSpots = [
    [168, 162, 42],
    [632, 162, 42],
    [250, 272, 34],
    [555, 272, 34],
    [400, 114, 38]
  ];
  const emblemNodes = emojis.slice(0, 5).map((em, idx) => {
    const [bx, by, r] = badgeSpots[idx];
    return `
      <g transform="translate(${bx},${by})">
        <circle cx="0" cy="0" r="${r + 4}" fill="#fde68a" fill-opacity="0.34"/>
        <circle cx="0" cy="0" r="${r}" fill="#fffdf6" fill-opacity="0.95" stroke="#eab308" stroke-width="3"/>
        <text x="0" y="${Math.round(r * 0.34)}" text-anchor="middle" font-size="${Math.round(r * 0.92)}" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${em}</text>
      </g>
    `;
  }).join("");

  const heroGroup = hasCompanion
    ? `<circle cx="340" cy="268" r="68" fill="url(#bb-sun)" opacity="0.6"/>
       ${bbKid(340, 274, 1.02, { hair, shirt: heroShirt, halo: isWarmHalo, armsUp: true })}
       ${bbKid(468, 282, 0.94, { hair: "#5c3d2e", shirt: "#60a5fa", bow: (Math.abs(hash) % 2) === 1 })}`
    : `<circle cx="400" cy="262" r="76" fill="url(#bb-sun)" opacity="0.65"/>
       ${bbKid(400, 272, 1.12, { hair, shirt: heroShirt, halo: isWarmHalo, armsUp: true })}`;

  return bbWrapSvg(`
    <rect width="800" height="450" fill="url(#${skyKey})"/>
    ${skyDecor}
    ${backdrop}
    ${emblemNodes}
    ${heroGroup}
  `);
}

let _bbSvgUid = 0;

// 修复 Safari / WebKit 在隐藏视图与当前视图共享 SVG <defs> ID 时渐变消失的问题
function bbScopeSvgIds(svgHtml) {
  const prefix = `bbsvg${++_bbSvgUid}_`;
  return svgHtml
    .replace(/id="(bb-[^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#(bb-[^)]+)\)/g, `url(#${prefix}$1)`);
}

// 实际存在于 assets/ 目录中的高清 AI 水彩真图清单（避免无真图故事触发数百次无效 404 请求）
const BB_REAL_ART_SET = new Set([
  "story_ark.jpg",
  "story_cana.jpg",
  "story_creation.jpg",
  "story_daniel.jpg",
  "story_david.jpg",
  "story_four_friends.jpg",
  "story_jericho.jpg",
  "story_jesus_children.jpg",
  "story_jonah.jpg",
  "story_joseph.jpg",
  "story_loaves.jpg",
  "story_moses_basket.jpg",
  "story_nativity.jpg",
  "story_pentecost.jpg",
  "story_peter_water.jpg",
  "story_redsea.jpg",
  "story_samaritan.jpg",
  "story_shepherd.jpg",
  "story_storm.jpg",
  "story_wisemen.jpg",
  "story_zacchaeus.jpg"
]);

function renderStoryArt(filename, alt = "圣经绘本插画", scene = null) {
  let fallback = BB_FALLBACK_SVGS[filename];
  if (!fallback && scene) {
    fallback = bbDynamicSceneSvg(scene, alt);
  }
  if (!fallback) {
    fallback = bbWrapSvg(`
      <rect width="800" height="450" fill="url(#bb-sky-day)"/>
      <circle cx="400" cy="170" r="120" fill="url(#bb-sun)"/>
      <path d="M0 295 Q400 250 800 295 L800 450 L0 450 Z" fill="url(#bb-grass)"/>
      ${bbLamb(400, 310, 1.25)}
    `);
  }

  const scopedFallback = bbScopeSvgIds(fallback);
  const safeAlt = String(alt || "").replace(/"/g, "&quot;");
  const realImgHtml = BB_REAL_ART_SET.has(filename)
    ? `<img class="bb-real-img" src="assets/${filename}" alt="${safeAlt}"
            onload="this.classList.add('loaded');"
            onerror="this.style.display='none';" />`
    : "";

  return `
    <div class="bb-art-wrap">
      ${realImgHtml}
      <div class="bb-svg-fallback">${scopedFallback}</div>
    </div>
  `;
}
