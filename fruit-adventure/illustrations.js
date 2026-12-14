/**
 * 《圣灵果子大冒险》双层绘本插画渲染引擎 (illustrations.js)
 *
 * 工作机制：
 * 1. 所有插画优先加载 `assets/<filename>.jpg`（AI 生成的温暖水彩绘本真图）。
 * 2. 若某张 `.jpg` 尚未生成/放入目录，则自动无缝展示同风格奶油水彩风 SVG 精绘插画，
 *    绝不出现裂图或空白框；日后将对应 `.jpg` 放入 `assets/` 刷新即可自动升级为真图！
 */

const SVG_PAPER_DEFS = `
  <defs>
    <radialGradient id="wc-sun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff7c2" stop-opacity="0.95"/>
      <stop offset="65%" stop-color="#fde68a" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wc-sky-warm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#bfe7ff"/>
      <stop offset="55%" stop-color="#e8f6ff"/>
      <stop offset="100%" stop-color="#fff4db"/>
    </linearGradient>
    <linearGradient id="wc-sky-sunset" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffd5a6"/>
      <stop offset="50%" stop-color="#ffecc7"/>
      <stop offset="100%" stop-color="#fff8e8"/>
    </linearGradient>
    <linearGradient id="wc-sky-night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e3566"/>
      <stop offset="55%" stop-color="#35558e"/>
      <stop offset="100%" stop-color="#6b84b4"/>
    </linearGradient>
    <linearGradient id="wc-grass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b7df8f"/>
      <stop offset="100%" stop-color="#7eb863"/>
    </linearGradient>
    <linearGradient id="wc-grass-soft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#cde9a8"/>
      <stop offset="100%" stop-color="#96c978"/>
    </linearGradient>
    <linearGradient id="wc-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7ec8e3"/>
      <stop offset="100%" stop-color="#4ea1c7"/>
    </linearGradient>
    <radialGradient id="wc-vignette" cx="50%" cy="50%" r="72%">
      <stop offset="76%" stop-color="#fff9ec" stop-opacity="0"/>
      <stop offset="100%" stop-color="#fff9ec" stop-opacity="0.92"/>
    </radialGradient>
    <filter id="wc-soft" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="2.5"/>
    </filter>
  </defs>
`;

function wrapStorybookSvg(innerContent, bgColor = "#fff9ec") {
  return `
    <svg class="storybook-svg" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      ${SVG_PAPER_DEFS}
      <rect width="800" height="450" fill="${bgColor}"/>
      ${innerContent}
      <rect width="800" height="450" fill="url(#wc-vignette)"/>
      <rect x="8" y="8" width="784" height="434" rx="18" fill="none" stroke="#e8d8b7" stroke-width="5" stroke-opacity="0.7"/>
    </svg>
  `;
}

// 辅助绘制可爱 Q 版小朋友（温暖水彩风）
function drawChibiKid(cx, cy, scale, opts = {}) {
  const {
    hair = "#5c3d2e",
    shirt = "#ef6c6c",
    skin = "#fde0c6",
    smile = true,
    eyesClosed = false,
    crown = false,
    bow = false,
    armsUp = false,
    halo = false
  } = opts;

  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      ${halo ? `<ellipse cx="0" cy="-58" rx="28" ry="8" fill="none" stroke="#facc15" stroke-width="4" opacity="0.9"/>` : ""}
      <!-- 身体 -->
      <path d="M-26 22 Q-30 68 -20 82 L20 82 Q30 68 26 22 Q0 12 -26 22 Z" fill="${shirt}" stroke="#6b4c35" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- 小手 -->
      ${armsUp
        ? `<path d="M-24 32 Q-46 12 -42 -4" fill="none" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/>
           <circle cx="-42" cy="-7" r="8" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>
           <path d="M24 32 Q46 12 42 -4" fill="none" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/>
           <circle cx="42" cy="-7" r="8" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>`
        : `<ellipse cx="-26" cy="48" rx="9" ry="7" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>
           <ellipse cx="26" cy="48" rx="9" ry="7" fill="${skin}" stroke="#6b4c35" stroke-width="2"/>`
      }
      <!-- 后发 -->
      <circle cx="0" cy="-14" r="37" fill="${hair}" stroke="#593a28" stroke-width="2.5"/>
      <!-- 小脸 -->
      <circle cx="0" cy="-8" r="32" fill="${skin}" stroke="#6b4c35" stroke-width="2.5"/>
      <!-- 刘海 -->
      <path d="M-32 -16 Q-22 -44 0 -43 Q24 -44 33 -16 Q18 -27 4 -22 Q-10 -30 -32 -16 Z" fill="${hair}" stroke="#593a28" stroke-width="2.2"/>
      ${crown ? `<polygon points="-16,-40 -12,-56 -4,-46 0,-59 4,-46 12,-56 16,-40" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>` : ""}
      ${bow ? `<path d="M-24,-34 Q-36,-48 -18,-44 Q-16,-36 -24,-34 Z M-12,-38 Q-2,-52 6,-38 Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.8"/>` : ""}
      <!-- 腮红 -->
      <ellipse cx="-18" cy="1" rx="6.5" ry="4" fill="#fca5a5" opacity="0.65"/>
      <ellipse cx="18" cy="1" rx="6.5" ry="4" fill="#fca5a5" opacity="0.65"/>
      <!-- 眼睛 -->
      ${eyesClosed
        ? `<path d="M-16 -9 Q-11 -14 -6 -9" fill="none" stroke="#3e2723" stroke-width="2.8" stroke-linecap="round"/>
           <path d="M6 -9 Q11 -14 16 -9" fill="none" stroke="#3e2723" stroke-width="2.8" stroke-linecap="round"/>`
        : `<circle cx="-12" cy="-9" r="4.5" fill="#3e2723"/><circle cx="-13.5" cy="-10.5" r="1.5" fill="#fff"/>
           <circle cx="12" cy="-9" r="4.5" fill="#3e2723"/><circle cx="10.5" cy="-10.5" r="1.5" fill="#fff"/>`
      }
      <!-- 嘴巴 -->
      ${smile
        ? `<path d="M-7 4 Q0 12 7 4" fill="none" stroke="#7c3f2c" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M-5 6 Q0 2 5 6" fill="none" stroke="#7c3f2c" stroke-width="2.4" stroke-linecap="round"/>`
      }
    </g>
  `;
}

// 辅助绘制可爱小绵羊
function drawCuteLamb(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <line x1="-14" y1="18" x2="-14" y2="34" stroke="#6b4c35" stroke-width="4" stroke-linecap="round"/>
      <line x1="12" y1="18" x2="12" y2="34" stroke="#6b4c35" stroke-width="4" stroke-linecap="round"/>
      <g fill="#fffdf7" stroke="#8a7560" stroke-width="2.2">
        <circle cx="-16" cy="4" r="15"/>
        <circle cx="0" cy="-4" r="17"/>
        <circle cx="16" cy="4" r="15"/>
        <circle cx="0" cy="12" r="15"/>
      </g>
      <ellipse cx="24" cy="-2" rx="13" ry="11" fill="#f7dec4" stroke="#6b4c35" stroke-width="2.2"/>
      <ellipse cx="16" cy="-10" rx="7" ry="4" fill="#f7dec4" stroke="#6b4c35" stroke-width="2" transform="rotate(-25 16 -10)"/>
      <circle cx="28" cy="-4" r="2.2" fill="#3e2723"/>
      <path d="M24 2 Q28 5 32 2" fill="none" stroke="#6b4c35" stroke-width="2" stroke-linecap="round"/>
      <circle cx="25" cy="1" r="3" fill="#fca5a5" opacity="0.5"/>
    </g>
  `;
}

// 辅助绘制蓬松水彩云朵
function drawCloud(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})" fill="#fffdf8" opacity="0.88" stroke="#e2d9c5" stroke-width="1.8">
      <path d="M-40 12 Q-52 12 -52 0 Q-52 -14 -36 -14 Q-30 -30 -10 -28 Q8 -36 24 -22 Q44 -22 46 -4 Q54 12 38 12 Z"/>
    </g>
  `;
}

// ==================== 精绘水彩风 SVG 兜底库（7张故事 + 9张圣灵果子） ====================

const FALLBACK_STORYBOOK_SVGS = {
  // 1. 大卫与歌利亚
  "story_david.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="150" cy="95" r="95" fill="url(#wc-sun)"/>
    <circle cx="150" cy="95" r="38" fill="#fde047" stroke="#eab308" stroke-width="2.5"/>
    ${drawCloud(360, 75, 0.9)}
    ${drawCloud(640, 95, 1.05)}
    <!-- 远山与山谷小溪 -->
    <path d="M0 300 Q180 220 390 285 Q600 210 800 280 L800 450 L0 450 Z" fill="url(#wc-grass-soft)"/>
    <path d="M0 340 Q240 310 420 360 Q630 330 800 355 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    <path d="M365 290 Q410 345 380 450 L455 450 Q465 355 420 290 Z" fill="url(#wc-water)" opacity="0.85"/>
    <!-- 滑稽惊讶的大巨人歌利亚（右侧，童趣不恐怖） -->
    <g transform="translate(615,245)">
      <ellipse cx="0" cy="115" rx="68" ry="18" fill="#4d7c3f" opacity="0.35"/>
      <rect x="-56" y="-25" width="112" height="125" rx="34" fill="#94a3b8" stroke="#475569" stroke-width="3.5"/>
      <path d="M-48 15 L48 15 M-50 48 L50 48" stroke="#cbd5e1" stroke-width="4"/>
      <circle cx="0" cy="-65" r="42" fill="#f5cca8" stroke="#6b4c35" stroke-width="3"/>
      <path d="M-44 -72 Q0 -122 44 -72 Z" fill="#d97706" stroke="#78350f" stroke-width="3"/>
      <path d="M-12 -118 Q0 -144 18 -116" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
      <!-- 惊讶豆豆眼 -->
      <circle cx="-15" cy="-65" r="5" fill="#1e293b"/>
      <circle cx="15" cy="-65" r="5" fill="#1e293b"/>
      <ellipse cx="0" cy="-46" rx="10" ry="12" fill="#7c2d12"/>
      <!-- 巨大圆盾 -->
      <circle cx="72" cy="35" r="46" fill="#f59e0b" stroke="#92400e" stroke-width="4"/>
      <circle cx="72" cy="35" r="24" fill="#fde68a" stroke="#b45309" stroke-width="3"/>
    </g>
    <!-- 勇敢小大卫（左侧）与五块发光小石子 -->
    <ellipse cx="220" cy="368" rx="52" ry="14" fill="#4d7c3f" opacity="0.3"/>
    ${drawChibiKid(220, 290, 1.15, { hair: "#6d4329", shirt: "#ef6c6c", armsUp: true })}
    <!-- 机弦与飞行闪光石子 -->
    <path d="M275 268 Q390 165 510 190" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>
    <circle cx="430" cy="196" r="12" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>
    <circle cx="430" cy="196" r="22" fill="url(#wc-sun)"/>
    <!-- 草地上其他光滑小石子 -->
    <g fill="#cbd5e1" stroke="#64748b" stroke-width="2">
      <ellipse cx="145" cy="375" rx="10" ry="7"/>
      <ellipse cx="165" cy="382" rx="9" ry="6"/>
      <ellipse cx="128" cy="386" rx="11" ry="7"/>
      <ellipse cx="155" cy="393" rx="9" ry="6"/>
    </g>
    ${drawCuteLamb(105, 345, 0.85)}
  `),

  // 2. 伯利恒马槽
  "story_nativity.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-night)"/>
    <!-- 满天繁星 -->
    <g fill="#fef9c3" opacity="0.9">
      <circle cx="95" cy="65" r="3"/><circle cx="170" cy="110" r="2.2"/><circle cx="255" cy="52" r="3.2"/>
      <circle cx="560" cy="60" r="2.8"/><circle cx="660" cy="95" r="3.4"/><circle cx="725" cy="55" r="2.5"/>
      <circle cx="610" cy="140" r="2"/><circle cx="135" cy="165" r="2.5"/>
    </g>
    <!-- 伯利恒大金星与光束 -->
    <polygon points="400,62 290,340 510,340" fill="#fef08a" opacity="0.18"/>
    <circle cx="400" cy="68" r="56" fill="url(#wc-sun)"/>
    <polygon points="400,20 411,54 446,68 411,82 400,116 389,82 354,68 389,54" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/>
    <!-- 远方柔和夜丘 -->
    <path d="M0 325 Q220 280 420 315 Q630 275 800 320 L800 450 L0 450 Z" fill="#4c6b53"/>
    <!-- 温暖木制马棚 -->
    <polygon points="185,205 400,118 615,205" fill="#a4693a" stroke="#5c361a" stroke-width="4"/>
    <rect x="215" y="205" width="370" height="175" rx="8" fill="#f7dca4" opacity="0.92" stroke="#7c4b23" stroke-width="4"/>
    <rect x="218" y="205" width="18" height="175" fill="#8d5529"/>
    <rect x="564" y="205" width="18" height="175" fill="#8d5529"/>
    <!-- 马利亚与约瑟 -->
    ${drawChibiKid(305, 290, 0.92, { hair: "#5c3d2e", shirt: "#60a5fa", eyesClosed: true })}
    ${drawChibiKid(495, 286, 0.96, { hair: "#4a3326", shirt: "#b5835a", eyesClosed: true })}
    <!-- 发光干草马槽与微笑小圣婴 -->
    <ellipse cx="400" cy="348" rx="68" ry="26" fill="#facc15" opacity="0.45"/>
    <path d="M350 342 L450 342 L434 382 L366 382 Z" fill="#b45309" stroke="#6b3410" stroke-width="3"/>
    <ellipse cx="400" cy="338" rx="52" ry="14" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
    <circle cx="400" cy="326" r="19" fill="#fde0c6" stroke="#6b4c35" stroke-width="2.2"/>
    <path d="M392 325 Q396 321 400 325 M404 325 Q408 321 412 325" fill="none" stroke="#3e2723" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M396 333 Q400 338 405 333" fill="none" stroke="#7c3f2c" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="400" cy="326" r="32" fill="url(#wc-sun)"/>
    <!-- 围观的可爱小羊 -->
    ${drawCuteLamb(155, 365, 0.95)}
    ${drawCuteLamb(645, 365, 0.95)}
  `),

  // 3. 耶稣平静风浪
  "story_storm.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <!-- 左侧正在退去的云 + 右侧灿烂金光和彩虹 -->
    <path d="M240 245 A190 190 0 0 1 650 245" fill="none" stroke="#fca5a5" stroke-width="11" opacity="0.65"/>
    <path d="M254 245 A176 176 0 0 1 636 245" fill="none" stroke="#fde047" stroke-width="11" opacity="0.65"/>
    <path d="M268 245 A162 162 0 0 1 622 245" fill="none" stroke="#86efac" stroke-width="11" opacity="0.65"/>
    <path d="M282 245 A148 148 0 0 1 608 245" fill="none" stroke="#93c5fd" stroke-width="11" opacity="0.65"/>
    <circle cx="620" cy="95" r="95" fill="url(#wc-sun)"/>
    <circle cx="620" cy="95" r="36" fill="#fef08a" stroke="#f59e0b" stroke-width="2.5"/>
    ${drawCloud(125, 85, 1.15)}
    ${drawCloud(250, 115, 0.85)}
    <!-- 平静闪亮的海面 -->
    <rect x="0" y="255" width="800" height="195" fill="url(#wc-water)"/>
    <path d="M0 285 Q100 265 200 285 T400 285 T600 285 T800 285" fill="none" stroke="#e0f7ff" stroke-width="4" opacity="0.7"/>
    <path d="M40 345 Q140 330 240 345 T440 345 T640 345 T840 345" fill="none" stroke="#fff" stroke-width="3.5" opacity="0.5"/>
    <!-- 船身与桅杆 -->
    <line x1="365" y1="120" x2="365" y2="295" stroke="#7c4a21" stroke-width="9" stroke-linecap="round"/>
    <path d="M370 132 Q465 182 370 250 Z" fill="#fff7e6" stroke="#c2a375" stroke-width="3"/>
    <!-- 船上温柔发光的耶稣与惊喜门徒 -->
    ${drawChibiKid(305, 245, 0.88, { hair: "#523624", shirt: "#60a5fa" })}
    ${drawChibiKid(395, 248, 0.85, { hair: "#3d291c", shirt: "#34d399" })}
    <circle cx="482" cy="215" r="65" fill="url(#wc-sun)"/>
    ${drawChibiKid(482, 232, 1.0, { hair: "#5c3d2e", shirt: "#fff8eb", armsUp: true, halo: true })}
    <!-- 木船船体 -->
    <path d="M225 292 L565 292 Q540 365 480 370 L300 370 Q245 362 225 292 Z" fill="#c27a3b" stroke="#6e3e17" stroke-width="4"/>
    <path d="M245 322 L545 322" stroke="#8b4d1d" stroke-width="3"/>
    <!-- 跃起的开心小鱼 -->
    <g transform="translate(655,340)" fill="#fde047" stroke="#b45309" stroke-width="2">
      <ellipse cx="0" cy="0" rx="18" ry="10"/>
      <polygon points="-16,0 -28,-9 -28,9"/>
      <circle cx="8" cy="-2" r="2" fill="#1e293b"/>
    </g>
  `),

  // 4. 五饼二鱼
  "story_loaves.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="670" cy="82" r="85" fill="url(#wc-sun)"/>
    <circle cx="670" cy="82" r="34" fill="#fde047" stroke="#eab308" stroke-width="2.5"/>
    ${drawCloud(190, 75, 1.0)}
    ${drawCloud(480, 90, 0.8)}
    <!-- 阳光草坡 -->
    <path d="M0 240 Q250 185 520 230 Q680 200 800 245 L800 450 L0 450 Z" fill="url(#wc-grass-soft)"/>
    <path d="M0 320 Q350 280 800 330 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    <!-- 远处欢笑野餐的小伙伴们 -->
    ${drawChibiKid(130, 260, 0.72, { hair: "#5c3d2e", shirt: "#fb923c" })}
    ${drawChibiKid(225, 250, 0.72, { hair: "#3d291c", shirt: "#a78bfa", bow: true })}
    ${drawChibiKid(655, 265, 0.74, { hair: "#5c3d2e", shirt: "#38bdf8" })}
    <!-- 微笑的耶稣与献上篮子的小男孩 -->
    <circle cx="485" cy="220" r="68" fill="url(#wc-sun)"/>
    ${drawChibiKid(485, 245, 1.05, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true })}
    ${drawChibiKid(335, 265, 0.92, { hair: "#4a3326", shirt: "#f87171" })}
    <!-- 中央大竹篮：五个金黄大麦饼 + 两条闪亮小鱼 -->
    <g transform="translate(410,348)">
      <ellipse cx="0" cy="48" rx="88" ry="18" fill="#4d7c3f" opacity="0.35"/>
      <!-- 5个温暖金黄面饼 -->
      <ellipse cx="-46" cy="-14" rx="26" ry="15" fill="#f5b041" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="-14" cy="-24" rx="28" ry="16" fill="#f8c471" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="22" cy="-22" rx="27" ry="15" fill="#f5b041" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="48" cy="-10" rx="25" ry="14" fill="#f8c471" stroke="#9a5711" stroke-width="2.5"/>
      <ellipse cx="4" cy="-6" rx="28" ry="15" fill="#fad7a0" stroke="#9a5711" stroke-width="2.5"/>
      <!-- 2条可爱蓝色小鱼 -->
      <g transform="translate(-32,4) rotate(-14)">
        <ellipse cx="0" cy="0" rx="24" ry="11" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2.2"/>
        <polygon points="-22,0 -34,-9 -34,9" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>
        <circle cx="11" cy="-2" r="2.2" fill="#1e293b"/>
      </g>
      <g transform="translate(36,6) rotate(12)">
        <ellipse cx="0" cy="0" rx="24" ry="11" fill="#38bdf8" stroke="#0369a1" stroke-width="2.2"/>
        <polygon points="22,0 34,-9 34,9" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
        <circle cx="-11" cy="-2" r="2.2" fill="#1e293b"/>
      </g>
      <!-- 编织大篮子 -->
      <path d="M-86 0 L86 0 Q72 52 0 54 Q-72 52 -86 0 Z" fill="#d49b54" stroke="#7c4a1d" stroke-width="3.5"/>
      <path d="M-76 18 L76 18 M-62 34 L62 34" stroke="#9a6328" stroke-width="2.5"/>
    </g>
  `),

  // 5. 好撒玛利亚人
  "story_samaritan.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-sunset)"/>
    <circle cx="165" cy="95" r="85" fill="url(#wc-sun)"/>
    ${drawCloud(560, 82, 1.0)}
    <!-- 乡间小山与土路 -->
    <path d="M0 245 Q240 195 500 245 Q690 205 800 245 L800 450 L0 450 Z" fill="url(#wc-grass-soft)"/>
    <path d="M0 355 Q290 305 560 345 Q710 365 800 340 L800 450 L0 450 Z" fill="#ebd5a7" stroke="#cbb07c" stroke-width="3"/>
    <!-- 温顺可爱的小毛驴 -->
    <g transform="translate(615,288)">
      <line x1="-26" y1="35" x2="-26" y2="75" stroke="#64748b" stroke-width="8" stroke-linecap="round"/>
      <line x1="22" y1="35" x2="22" y2="75" stroke="#64748b" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="0" cy="18" rx="46" ry="28" fill="#94a3b8" stroke="#475569" stroke-width="3"/>
      <ellipse cx="-42" cy="-14" rx="22" ry="18" fill="#94a3b8" stroke="#475569" stroke-width="3"/>
      <ellipse cx="-50" cy="-42" rx="7" ry="20" fill="#94a3b8" stroke="#475569" stroke-width="2.5" transform="rotate(-15 -50 -42)"/>
      <ellipse cx="-32" cy="-42" rx="7" ry="20" fill="#94a3b8" stroke="#475569" stroke-width="2.5" transform="rotate(10 -32 -42)"/>
      <circle cx="-48" cy="-18" r="3" fill="#1e293b"/>
      <rect x="-18" y="-8" width="38" height="24" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
    </g>
    <!-- 充满爱心的撒玛利亚人与需要帮助的旅人 -->
    ${drawChibiKid(310, 290, 1.05, { hair: "#5c3d2e", shirt: "#10b981" })}
    ${drawChibiKid(430, 305, 0.98, { hair: "#4a3326", shirt: "#fbbf24" })}
    <!-- 两人之间的温暖大爱心 -->
    <path d="M370 218 C370 198 340 198 340 220 C340 238 370 256 370 256 C370 256 400 238 400 220 C400 198 370 198 370 218 Z" fill="#fb7185" stroke="#e11d48" stroke-width="2.5"/>
    <!-- 路边小花 -->
    <g fill="#f472b6"><circle cx="120" cy="390" r="8"/><circle cx="170" cy="405" r="7"/><circle cx="690" cy="400" r="8"/></g>
    <g fill="#fde047"><circle cx="120" cy="390" r="3.5"/><circle cx="170" cy="405" r="3"/><circle cx="690" cy="400" r="3.5"/></g>
  `),

  // 6. 撒该爬上桑树
  "story_zacchaeus.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="675" cy="80" r="80" fill="url(#wc-sun)"/>
    ${drawCloud(180, 72, 0.95)}
    <!-- 耶利哥阳光街道 -->
    <rect x="0" y="335" width="800" height="115" fill="#ecd7ad"/>
    <path d="M0 335 L800 335" stroke="#c8ab75" stroke-width="4"/>
    <!-- 枝繁叶茂的大桑树 -->
    <path d="M245 360 Q255 250 245 180 L292 180 Q285 260 305 360 Z" fill="#8b5a2b" stroke="#5c361a" stroke-width="3.5"/>
    <path d="M280 225 Q350 200 390 212" fill="none" stroke="#8b5a2b" stroke-width="18" stroke-linecap="round"/>
    <g fill="#6bb85c" stroke="#3f7a35" stroke-width="3">
      <circle cx="215" cy="145" r="72"/>
      <circle cx="315" cy="125" r="82"/>
      <circle cx="400" cy="160" r="68"/>
      <circle cx="175" cy="195" r="55"/>
    </g>
    <!-- 开心坐在桑树枝上挥手的撒该 -->
    ${drawChibiKid(345, 162, 0.85, { hair: "#4a3326", shirt: "#f59e0b", armsUp: true })}
    <!-- 树下抬头微笑招手的耶稣 -->
    <circle cx="545" cy="275" r="65" fill="url(#wc-sun)"/>
    ${drawChibiKid(545, 290, 1.05, { hair: "#5c3d2e", shirt: "#fff8eb", armsUp: true, halo: true })}
    <!-- 围观开心的镇民 -->
    ${drawChibiKid(665, 305, 0.82, { hair: "#3d291c", shirt: "#60a5fa" })}
    ${drawChibiKid(135, 308, 0.82, { hair: "#5c3d2e", shirt: "#fb7185", bow: true })}
  `),

  // 7. 好牧人与迷失的小羊
  "story_shepherd.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-sunset)"/>
    <circle cx="400" cy="130" r="115" fill="url(#wc-sun)"/>
    <circle cx="400" cy="130" r="44" fill="#fde68a" stroke="#f59e0b" stroke-width="2.5"/>
    ${drawCloud(180, 90, 0.9)}
    ${drawCloud(640, 100, 0.95)}
    <!-- 金色山谷草地 -->
    <path d="M0 265 Q210 210 420 260 Q630 215 800 265 L800 450 L0 450 Z" fill="url(#wc-grass-soft)"/>
    <path d="M0 325 Q380 280 800 330 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    <!-- 远处的羊群 -->
    ${drawCuteLamb(130, 315, 0.72)}
    ${drawCuteLamb(210, 330, 0.78)}
    ${drawCuteLamb(640, 325, 0.75)}
    ${drawCuteLamb(705, 310, 0.68)}
    <!-- 慈爱的好牧人紧紧抱着找到的小白羊 -->
    <circle cx="400" cy="265" r="78" fill="url(#wc-sun)"/>
    ${drawChibiKid(385, 268, 1.15, { hair: "#5c3d2e", shirt: "#fff8eb", halo: true })}
    <!-- 牧羊杖 -->
    <path d="M312 375 L312 205 Q312 182 332 182 Q348 182 348 198" fill="none" stroke="#9a5c28" stroke-width="8" stroke-linecap="round"/>
    <!-- 怀里幸福眯眼的小白羊 -->
    ${drawCuteLamb(438, 300, 1.05)}
    <path d="M452 212 C452 198 432 198 432 213 C432 225 452 238 452 238 C452 238 472 225 472 213 C472 198 452 198 452 212 Z" fill="#fb7185"/>
  `),

  // ==================== 圣灵九果子品格生活情景（9 张） ====================

  // 8. 仁爱 - 分享红苹果
  "fruit_love.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="670" cy="85" r="75" fill="url(#wc-sun)"/>
    ${drawCloud(190, 78, 0.9)}
    <path d="M0 285 Q400 245 800 285 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    <!-- 公园木长椅 -->
    <rect x="210" y="295" width="380" height="22" rx="6" fill="#c78a4e" stroke="#7c4a1d" stroke-width="3"/>
    <rect x="225" y="255" width="350" height="22" rx="6" fill="#d9a066" stroke="#7c4a1d" stroke-width="3"/>
    <rect x="245" y="317" width="16" height="65" fill="#7c4a1d"/>
    <rect x="539" y="317" width="16" height="65" fill="#7c4a1d"/>
    <!-- 两位分享苹果的小朋友 -->
    ${drawChibiKid(320, 265, 1.05, { hair: "#5c3d2e", shirt: "#fb7185", bow: true })}
    ${drawChibiKid(480, 268, 1.02, { hair: "#3d291c", shirt: "#60a5fa" })}
    <!-- 闪亮红苹果与漂浮小爱心 -->
    <circle cx="400" cy="285" r="22" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
    <path d="M400 263 Q412 248 422 256 Q412 268 400 263 Z" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
    <path d="M400 175 C400 155 368 155 368 178 C368 198 400 218 400 218 C400 218 432 198 432 178 C432 155 400 155 400 175 Z" fill="#fb7185" stroke="#e11d48" stroke-width="2.5"/>
  `),

  // 9. 喜乐 - 彩虹下吹泡泡唱歌
  "fruit_joy.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <path d="M120 310 A280 280 0 0 1 680 310" fill="none" stroke="#fca5a5" stroke-width="14" opacity="0.7"/>
    <path d="M138 310 A262 262 0 0 1 662 310" fill="none" stroke="#fde047" stroke-width="14" opacity="0.7"/>
    <path d="M156 310 A244 244 0 0 1 644 310" fill="none" stroke="#86efac" stroke-width="14" opacity="0.7"/>
    <path d="M174 310 A226 226 0 0 1 626 310" fill="none" stroke="#93c5fd" stroke-width="14" opacity="0.7"/>
    <path d="M0 305 Q400 265 800 305 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    ${drawChibiKid(250, 290, 1.0, { hair: "#5c3d2e", shirt: "#facc15", armsUp: true })}
    ${drawChibiKid(405, 282, 1.08, { hair: "#3d291c", shirt: "#fb7185", bow: true, armsUp: true })}
    ${drawChibiKid(555, 292, 1.0, { hair: "#6d4329", shirt: "#38bdf8", armsUp: true })}
    <!-- 闪闪发光的七彩泡泡与音符 -->
    <g fill="#fff" fill-opacity="0.45" stroke="#93c5fd" stroke-width="2.5">
      <circle cx="320" cy="165" r="24"/><circle cx="490" cy="145" r="30"/><circle cx="630" cy="190" r="18"/><circle cx="170" cy="195" r="20"/>
    </g>
    <text x="315" y="175" font-size="34" fill="#f59e0b">♪</text>
    <text x="480" y="158" font-size="38" fill="#ec4899">♫</text>
  `),

  // 10. 和平 - 握手一起搭积木
  "fruit_peace.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="#fff4df"/>
    <rect x="0" y="310" width="800" height="140" fill="#f5dec0"/>
    <ellipse cx="400" cy="368" rx="280" ry="58" fill="#dbeafe" stroke="#93c5fd" stroke-width="4"/>
    <!-- 一起搭的彩色积木城堡 -->
    <g stroke="#6b4c35" stroke-width="2.5">
      <rect x="348" y="302" width="46" height="46" rx="4" fill="#fca5a5"/>
      <rect x="404" y="302" width="46" height="46" rx="4" fill="#93c5fd"/>
      <rect x="374" y="256" width="52" height="46" rx="4" fill="#fde047"/>
      <polygon points="368,256 400,214 432,256" fill="#86efac"/>
    </g>
    ${drawChibiKid(255, 285, 1.04, { hair: "#5c3d2e", shirt: "#34d399" })}
    ${drawChibiKid(545, 285, 1.04, { hair: "#3d291c", shirt: "#f59e0b", bow: true })}
    <!-- 上方和平白鸽 -->
    <g transform="translate(400,122)">
      <circle cx="0" cy="0" r="56" fill="url(#wc-sun)"/>
      <ellipse cx="0" cy="4" rx="34" ry="20" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
      <path d="M-12 -6 Q-42 -42 -4 -22 Q16 -46 24 -8" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
      <circle cx="28" cy="-4" r="14" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
      <circle cx="33" cy="-6" r="2.2" fill="#1e293b"/>
      <polygon points="40,-4 50,0 40,4" fill="#f59e0b"/>
      <path d="M46 2 Q58 14 66 4" fill="none" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/>
    </g>
  `),

  // 11. 忍耐 - 浇水等小嫩苗长大
  "fruit_patience.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="145" cy="88" r="85" fill="url(#wc-sun)"/>
    <circle cx="145" cy="88" r="34" fill="#fde047" stroke="#eab308" stroke-width="2.5"/>
    ${drawCloud(580, 80, 0.95)}
    <path d="M0 295 Q400 265 800 295 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    ${drawChibiKid(305, 282, 1.08, { hair: "#5c3d2e", shirt: "#60a5fa" })}
    <!-- 可爱浇花水壶与水滴 -->
    <g transform="translate(425,260)">
      <rect x="-26" y="-14" width="46" height="36" rx="10" fill="#fb7185" stroke="#9f1239" stroke-width="2.5"/>
      <path d="M20 4 L48 -14" stroke="#fb7185" stroke-width="10" stroke-linecap="round"/>
      <g fill="#38bdf8">
        <circle cx="56" cy="4" r="4"/><circle cx="64" cy="22" r="4"/><circle cx="54" cy="36" r="4"/>
      </g>
    </g>
    <!-- 陶土花盆与茁壮成长的小绿芽 -->
    <g transform="translate(505,342)">
      <path d="M-44 -14 L44 -14 L34 46 L-34 46 Z" fill="#d97742" stroke="#7c3a18" stroke-width="3"/>
      <rect x="-50" y="-26" width="100" height="16" rx="6" fill="#e58a54" stroke="#7c3a18" stroke-width="3"/>
      <path d="M0 -26 Q-2 -68 0 -86" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/>
      <path d="M0 -60 Q-36 -82 -26 -46 Q-8 -44 0 -60 Z" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
      <path d="M0 -72 Q36 -94 26 -58 Q8 -56 0 -72 Z" fill="#86efac" stroke="#15803d" stroke-width="2.5"/>
    </g>
  `),

  // 12. 恩慈 - 扶起摔倒的小伙伴
  "fruit_kindness.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="655" cy="86" r="80" fill="url(#wc-sun)"/>
    ${drawCloud(210, 82, 0.9)}
    <path d="M0 285 Q400 250 800 285 L800 450 L0 450 Z" fill="url(#wc-grass-soft)"/>
    <path d="M0 350 Q400 325 800 350 L800 450 L0 450 Z" fill="#ebd9b7"/>
    ${drawChibiKid(325, 290, 1.06, { hair: "#5c3d2e", shirt: "#f59e0b", bow: true })}
    ${drawChibiKid(470, 305, 1.0, { hair: "#3d291c", shirt: "#60a5fa" })}
    <!-- 温暖创可贴图标光环 -->
    <g transform="translate(400,205)">
      <circle cx="0" cy="0" r="46" fill="url(#wc-sun)"/>
      <rect x="-32" y="-12" width="64" height="24" rx="12" fill="#fed7aa" stroke="#c2410c" stroke-width="2.5" transform="rotate(-25)"/>
      <rect x="-12" y="-12" width="24" height="24" rx="4" fill="#fff7ed" stroke="#ea580c" stroke-width="2" transform="rotate(-25)"/>
    </g>
  `),

  // 13. 良善 - 捡到失物归还小伙伴
  "fruit_goodness.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="155" cy="88" r="80" fill="url(#wc-sun)"/>
    ${drawCloud(565, 84, 0.95)}
    <path d="M0 280 Q400 245 800 280 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    <path d="M120 450 Q380 340 680 450 Z" fill="#efe0bc"/>
    ${drawChibiKid(315, 285, 1.05, { hair: "#4a3326", shirt: "#22c55e" })}
    ${drawChibiKid(490, 285, 1.05, { hair: "#5c3d2e", shirt: "#a78bfa", bow: true })}
    <!-- 发光的小熊/星星包交还 -->
    <g transform="translate(402,250)">
      <circle cx="0" cy="0" r="48" fill="url(#wc-sun)"/>
      <polygon points="0,-28 8,-9 28,-8 12,5 18,24 0,13 -18,24 -12,5 -28,-8 -8,-9" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>
    </g>
  `),

  // 14. 信实 - 认真收拾房间与喂小狗
  "fruit_faithfulness.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="#fef5e4"/>
    <rect x="0" y="315" width="800" height="135" fill="#e8cfa8"/>
    <!-- 阳光窗户 -->
    <rect x="85" y="55" width="160" height="140" rx="14" fill="#cdeeff" stroke="#c78a4e" stroke-width="8"/>
    <line x1="165" y1="55" x2="165" y2="195" stroke="#c78a4e" stroke-width="6"/>
    <line x1="85" y1="125" x2="245" y2="125" stroke="#c78a4e" stroke-width="6"/>
    <!-- 整齐玩具收纳箱 -->
    <rect x="135" y="295" width="130" height="82" rx="12" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3"/>
    <circle cx="172" cy="292" r="18" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/>
    <rect x="200" y="274" width="32" height="24" rx="4" fill="#fb7185" stroke="#be123c" stroke-width="2.5"/>
    <!-- 认真微笑的小朋友 -->
    ${drawChibiKid(405, 275, 1.08, { hair: "#5c3d2e", shirt: "#34d399" })}
    <!-- 开心摇尾巴的小狗与狗碗 -->
    <g transform="translate(595,335)">
      <ellipse cx="0" cy="10" rx="34" ry="22" fill="#e5a967" stroke="#854d1b" stroke-width="2.8"/>
      <circle cx="-26" cy="-12" r="22" fill="#e5a967" stroke="#854d1b" stroke-width="2.8"/>
      <ellipse cx="-42" cy="-10" rx="8" ry="15" fill="#b46c2d" stroke="#854d1b" stroke-width="2"/>
      <circle cx="-30" cy="-15" r="3" fill="#1e293b"/>
      <path d="M-28 -5 Q-23 0 -18 -5" fill="none" stroke="#5c361a" stroke-width="2.2"/>
      <path d="M-85 28 L-45 28 L-40 44 L-90 44 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
    </g>
  `),

  // 15. 温柔 - 轻抚小羊和小猫
  "fruit_gentleness.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-sunset)"/>
    <circle cx="400" cy="110" r="110" fill="url(#wc-sun)"/>
    ${drawCloud(160, 82, 0.9)}
    ${drawCloud(640, 86, 0.9)}
    <path d="M0 280 Q400 245 800 280 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    ${drawChibiKid(395, 275, 1.12, { hair: "#5c3d2e", shirt: "#f472b6", bow: true, eyesClosed: true })}
    ${drawCuteLamb(245, 338, 1.12)}
    ${drawCuteLamb(545, 338, 1.05)}
    <!-- 飘散的柔和小花瓣与爱心 -->
    <g fill="#fbcfe8" opacity="0.9">
      <circle cx="290" cy="215" r="9"/><circle cx="510" cy="210" r="8"/><circle cx="400" cy="165" r="10"/>
    </g>
  `),

  // 16. 节制 - 放下糖果和平板去看绘本
  "fruit_selfcontrol.jpg": wrapStorybookSvg(`
    <rect width="800" height="450" fill="#fff7e8"/>
    <rect x="0" y="325" width="800" height="125" fill="#e5cca5"/>
    <!-- 墙上的可爱笑脸小闹钟 -->
    <g transform="translate(640,122)">
      <circle cx="0" cy="0" r="46" fill="#fef08a" stroke="#ca8a04" stroke-width="4"/>
      <circle cx="0" cy="0" r="36" fill="#ffffff" stroke="#eab308" stroke-width="2"/>
      <line x1="0" y1="0" x2="0" y2="-22" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="16" y2="8" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
    </g>
    <!-- 桌子上的糖果罐和平板（左侧） -->
    <rect x="95" y="302" width="240" height="18" rx="6" fill="#c78a4e" stroke="#7c4a1d" stroke-width="3"/>
    <rect x="135" y="238" width="58" height="64" rx="14" fill="#e0f2fe" stroke="#64748b" stroke-width="3"/>
    <circle cx="154" cy="276" r="10" fill="#fb7185"/><circle cx="174" cy="278" r="10" fill="#fbbf24"/><circle cx="164" cy="260" r="10" fill="#34d399"/>
    <rect x="225" y="264" width="84" height="38" rx="6" fill="#475569" stroke="#1e293b" stroke-width="3"/>
    <!-- 微笑自律的小朋友手捧绘本 -->
    ${drawChibiKid(455, 278, 1.1, { hair: "#3d291c", shirt: "#38bdf8" })}
    <g transform="translate(455,326)">
      <path d="M-46 -10 Q-22 -22 0 -8 Q22 -22 46 -10 L46 28 Q22 18 0 30 Q-22 18 -46 28 Z" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
      <line x1="0" y1="-8" x2="0" y2="30" stroke="#d97706" stroke-width="2.5"/>
    </g>
  `)
};

/**
 * 渲染一张“真图优先、精绘水彩 SVG 无缝兜底”的插画 HTML 字符串
 * @param {string} filename - 例如 "story_ark.jpg" 或 "fruit_love.jpg"
 * @param {string} altText - 图片说明
 * @returns {string} HTML 字符串
 */
let _faSvgUid = 0;
function faScopeSvgIds(svgHtml) {
  const p = `fasvg${++_faSvgUid}_`;
  return svgHtml
    .replace(/id="(wc-[^"]+)"/g, `id="${p}$1"`)
    .replace(/url\(#(wc-[^)]+)\)/g, `url(#${p}$1)`);
}

const FA_REAL_ART_SET = new Set([
  "story_creation.jpg",
  "story_ark.jpg",
  "story_redsea.jpg",
  "story_daniel.jpg",
  "story_jonah.jpg",
  "story_david.jpg",
  "story_nativity.jpg",
  "story_storm.jpg",
  "story_loaves.jpg",
  "story_samaritan.jpg",
  "story_zacchaeus.jpg",
  "story_shepherd.jpg"
]);

function renderStorybookArtHTML(filename, altText = "圣经绘本插画") {
  const fallbackSvg = FALLBACK_STORYBOOK_SVGS[filename] || wrapStorybookSvg(`
    <rect width="800" height="450" fill="url(#wc-sky-warm)"/>
    <circle cx="400" cy="180" r="120" fill="url(#wc-sun)"/>
    <path d="M0 300 Q400 250 800 300 L800 450 L0 450 Z" fill="url(#wc-grass)"/>
    ${drawCuteLamb(400, 315, 1.3)}
  `);

  const scopedSvg = faScopeSvgIds(fallbackSvg);
  const safeAlt = String(altText || "").replace(/"/g, "&quot;");
  const imgTag = FA_REAL_ART_SET.has(filename)
    ? `<img
        class="storybook-real-img"
        src="assets/${filename}"
        alt="${safeAlt}"
        onload="this.classList.add('img-loaded'); if(this.nextElementSibling) this.nextElementSibling.style.display='none';"
        onerror="this.style.display='none';"
      />`
    : "";

  return `
    <div class="storybook-art-frame">
      ${imgTag}
      <div class="storybook-svg-fallback">${scopedSvg}</div>
    </div>
  `;
}
