/**
 * 《圣灵果子大冒险》圣经绘本故事、圣灵九果子与童话地图数据 (data.js)
 * 面向主日学全龄混班（4~12岁）：少文字、强图画、全语音朗读、趣味与学习兼顾
 */

// ==================== 一、圣灵的九种果子（加拉太书 5:22-23 · 和合本原句金句） ====================
const SPIRIT_FRUITS = [
  { id: "love",         name: "仁爱", emoji: "🍎", color: "#ef4444", bg: "#fee2e2", verse: "「我赐给你们一条新命令，乃是叫你们彼此相爱；我怎样爱你们，你们也要怎样相爱。」—— 约翰福音 13:34" },
  { id: "joy",          name: "喜乐", emoji: "🍊", color: "#f97316", bg: "#ffedd5", verse: "「你们要靠主常常喜乐。我再说，你们要喜乐。」—— 腓立比书 4:4" },
  { id: "peace",        name: "和平", emoji: "🍐", color: "#84cc16", bg: "#ecfccb", verse: "「使人和睦的人有福了！因为他们必称为神的儿子。」—— 马太福音 5:9" },
  { id: "patience",     name: "忍耐", emoji: "🍌", color: "#eab308", bg: "#fef9c3", verse: "「凡事谦虚、温柔、忍耐，用爱心互相宽容。」—— 以弗所书 4:2" },
  { id: "kindness",     name: "恩慈", emoji: "🍑", color: "#ec4899", bg: "#fce7f3", verse: "「并要以恩慈相待，存怜悯的心，彼此饶恕，正如神在基督里饶恕了你们一样。」—— 以弗所书 4:32" },
  { id: "goodness",     name: "良善", emoji: "🍓", color: "#f43f5e", bg: "#ffe4e6", verse: "「我们行善，不可丧志；若不灰心，到了时候就要收成。」—— 加拉太书 6:9" },
  { id: "faithfulness", name: "信实", emoji: "🍇", color: "#8b5cf6", bg: "#ede9fe", verse: "「人在最小的事上忠心，在大事上也忠心。」—— 路加福音 16:10" },
  { id: "gentleness",   name: "温柔", emoji: "🍒", color: "#14b8a6", bg: "#ccfbf1", verse: "「回答柔和，使怒消退；言语暴戾，触动怒气。」—— 箴言 15:1" },
  { id: "selfcontrol",  name: "节制", emoji: "🫐", color: "#3b82f6", bg: "#dbeafe", verse: "「不轻易发怒的，胜过勇士；治服己心的，强如取城。」—— 箴言 16:32" }
];

// ==================== 二、6 位 Q 版圣经小主角 ====================
const CHIBI_HEROES = [
  {
    id: "david",
    name: "小大卫",
    title: "勇敢小牧童",
    img: "assets/char_david.jpg",
    color: "#e65353",
    perkTag: "🎵 圣经画卷额外 +1 星星",
    perkDesc: "在【圣经画卷格】答对故事题时，额外多得 1 颗信心星星！",
    cheer: "哈利路亚！像小大卫一样勇敢赞美主！"
  },
  {
    id: "noah",
    name: "小挪亚",
    title: "和平小船长",
    img: "assets/char_noah.jpg",
    color: "#3b82f6",
    perkTag: "🕊️ 恩典奇遇额外 +1 星星",
    perkDesc: "踏上【恩典奇遇格】时，额外多得 1 颗信心星星！",
    cheer: "看见彩虹啦！耶和华的应许永远信实！"
  },
  {
    id: "esther",
    name: "小以斯帖",
    title: "闪亮小王后",
    img: "assets/char_esther.jpg",
    color: "#e5a00d",
    perkTag: "⭐ 开局自带 +2 星星",
    perkDesc: "冒险出发时，自带 2 颗闪亮信心星星！",
    cheer: "勇敢发出光来，主天天与我们同在！"
  },
  {
    id: "daniel",
    name: "小但以理",
    title: "祷告小勇士",
    img: "assets/char_daniel.jpg",
    color: "#22a85a",
    perkTag: "🦁 经过彩虹门额外 +2 星星",
    perkDesc: "每次走过【彩虹天国门】起点时，额外再得 2 颗星星！",
    cheer: "天天向天父祷告，连小狮子也乖乖睡觉啦！"
  },
  {
    id: "ruth",
    name: "小路得",
    title: "贴心小天使",
    img: "assets/char_ruth.jpg",
    color: "#f97316",
    perkTag: "🌾 品格果子额外 +1 星星",
    perkDesc: "在【圣灵果子格】选对爱心行动时，额外多得 1 颗信心星星！",
    cheer: "用温暖的爱陪伴家人和朋友，真幸福！"
  },
  {
    id: "miriam",
    name: "小米利暗",
    title: "喜乐赞美手",
    img: "assets/char_miriam.jpg",
    color: "#9354e8",
    perkTag: "🪘 互动宝箱额外 +1 星星",
    perkDesc: "完成【欢乐互动 / 绘本宝箱】时，额外多得 1 颗信心星星！",
    cheer: "拍起小手鼓，欢欢喜喜唱赞美歌！"
  }
];

const TEAM_DEFAULT_COLORS = ["#e65353", "#3b82f6", "#e5a00d", "#22a85a"];
const TEAM_DEFAULT_NAMES = ["红苹果队", "蓝天鸽队", "向日葵队", "小橄榄队"];

// ==================== 三、24 格精准童话地图路径（严丝合缝贴合 map_board.jpg 手绘小路） ====================
const BOARD_PATH_TILES = [
  { index: 0,  name: "彩虹天国门", type: "start",     x: 16.5, y: 78.0, icon: "🌈" },
  { index: 1,  name: "伊甸花径",   type: "story",     x: 9.2,  y: 66.8, icon: "📖" },
  { index: 2,  name: "果园小溪",   type: "fruit",     x: 17.5, y: 58.2, icon: "🍎" },
  { index: 3,  name: "生命果树",   type: "story",     x: 26.2, y: 49.0, icon: "📖" },
  { index: 4,  name: "晨露山坡",   type: "classroom", x: 18.8, y: 38.2, icon: "🎵" },
  { index: 5,  name: "松林小弯",   type: "fruit",     x: 13.5, y: 27.5, icon: "🍊" },
  { index: 6,  name: "方舟木桥",   type: "miracle",   x: 25.2, y: 27.2, icon: "✨" },
  { index: 7,  name: "彩虹海湾",   type: "story",     x: 36.2, y: 29.6, icon: "📖" },
  { index: 8,  name: "碧绿山岗",   type: "fruit",     x: 47.6, y: 24.5, icon: "🍐" },
  { index: 9,  name: "红海沙道",   type: "story",     x: 59.5, y: 28.6, icon: "📖" },
  { index: 10, name: "浪花浅滩",   type: "miracle",   x: 71.0, y: 27.2, icon: "✨" },
  { index: 11, name: "青草高坡",   type: "fruit",     x: 81.2, y: 23.2, icon: "🍌" },
  { index: 12, name: "牧羊草场",   type: "story",     x: 86.8, y: 31.0, icon: "📖" },
  { index: 13, name: "小羊牧道",   type: "classroom", x: 79.5, y: 40.8, icon: "🎵" },
  { index: 14, name: "星光弯道",   type: "fruit",     x: 82.8, y: 49.0, icon: "🍑" },
  { index: 15, name: "伯利恒北口", type: "miracle",   x: 74.5, y: 56.2, icon: "✨" },
  { index: 16, name: "星夜小村",   type: "story",     x: 73.6, y: 66.8, icon: "📖" },
  { index: 17, name: "客店小路",   type: "fruit",     x: 81.8, y: 74.6, icon: "🍇" },
  { index: 18, name: "鲜花转角",   type: "story",     x: 86.2, y: 82.5, icon: "📖" },
  { index: 19, name: "橄榄园门",   type: "miracle",   x: 75.5, y: 88.8, icon: "✨" },
  { index: 20, name: "和平果林",   type: "fruit",     x: 63.0, y: 88.2, icon: "🍒" },
  { index: 21, name: "丰收小园",   type: "classroom", x: 52.0, y: 81.8, icon: "🎵" },
  { index: 22, name: "阳光树荫",   type: "story",     x: 41.0, y: 75.8, icon: "📖" },
  { index: 23, name: "恩典石路",   type: "miracle",   x: 29.0, y: 83.2, icon: "✨" }
];

// ==================== 四、12 个经典圣经绘本故事（每个配 3 档年龄题目 + 图画大选项） ====================
const BIBLE_STORIES = [
  {
    id: "creation",
    title: "创世七天",
    img: "story_creation.jpg",
    hasRealArt: true,
    ref: "创世记 1 章",
    verse: "起初，神创造天地。",
    verseRef: "创世记 1:1",
    shortStory: "天父用话语创造了光明、蓝天、大海、花草、太阳月亮，还有可爱的小动物和我们！神看一切都非常好！",
    questions: {
      sprout: {
        prompt: "看这幅画！是谁创造了太阳、小鸟、小羊和全世界？",
        options: [
          { icon: "✨", text: "创造万物的天父神" },
          { icon: "🤖", text: "玩具机器人" },
          { icon: "🎈", text: "飘在天上的气球" }
        ],
        answer: 0
      },
      grow: {
        prompt: "神用几天创造了天地万物，并在第七天安息赐福？",
        options: [
          { icon: "6️⃣", text: "6 天创造，第 7 天安息" },
          { icon: "2️⃣", text: "2 天创造" },
          { icon: "🔟", text: "100 天创造" }
        ],
        answer: 0
      },
      hero: {
        prompt: "在创世记第一章里，神在第几天创造了照着祂形像的人？",
        options: [
          { icon: "🌤️", text: "第一天" },
          { icon: "👨‍👩‍👧", text: "第六天" },
          { icon: "🐟", text: "第四天" }
        ],
        answer: 1
      }
    }
  },
  {
    id: "ark",
    title: "挪亚方舟与彩虹",
    img: "story_ark.jpg",
    hasRealArt: true,
    ref: "创世记 6-9 章",
    verse: "我把虹放在云彩中，这就可作我与地立约的记号了。",
    verseRef: "创世记 9:13",
    shortStory: "挪亚听从神的话造了大木船，带着成对的小动物躲过大洪水。雨停后，神在天上挂出美丽的彩虹作约定的记号！",
    questions: {
      sprout: {
        prompt: "看画里飞向方舟的小白鸽，它嘴里叼着什么回来报喜讯？",
        options: [
          { icon: "🌿", text: "嫩绿的橄榄枝" },
          { icon: "🍦", text: "一根冰淇淋" },
          { icon: "🧦", text: "一只小袜子" }
        ],
        answer: 0
      },
      grow: {
        prompt: "洪水退去后，神在天空中放了什么作为永远不再用洪水毁灭全地的记号？",
        options: [
          { icon: "⚡", text: "闪电" },
          { icon: "🌈", text: "美丽的彩虹" },
          { icon: "❄️", text: "大雪花" }
        ],
        answer: 1
      },
      hero: {
        prompt: "挪亚方舟在洪水退去后，最后稳稳停留在哪一座山上？",
        options: [
          { icon: "⛰️", text: "亚拉腊山" },
          { icon: "🌋", text: "西奈山" },
          { icon: "🏞️", text: "橄榄山" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "redsea",
    title: "摩西分开红海",
    img: "story_redsea.jpg",
    hasRealArt: true,
    ref: "出埃及记 14 章",
    verse: "耶和华必为你们争战；你们只管静默，不要作声。",
    verseRef: "出埃及记 14:14",
    shortStory: "前面是大海、后面有追兵，摩西顺服神举起手里的木杖，神立刻吹起大风分开红海，让大家走干地平安过去！",
    questions: {
      sprout: {
        prompt: "看图画！摩西高高举起手里的什么，大海就神奇地分开了？",
        options: [
          { icon: "🪄", text: "牧羊木杖" },
          { icon: "☂️", text: "一把小花伞" },
          { icon: "🎸", text: "一把小吉他" }
        ],
        answer: 0
      },
      grow: {
        prompt: "神为摩西和以色列百姓分开了哪一片大海，让他们走干地？",
        options: [
          { icon: "🌊", text: "红海" },
          { icon: "🧊", text: "北冰洋" },
          { icon: "🏞️", text: "小水池" }
        ],
        answer: 0
      },
      hero: {
        prompt: "摩西带领以色列百姓离开埃及走旷野，神白天和夜晚用什么引导他们？",
        options: [
          { icon: "🧭", text: "指南针和地图" },
          { icon: "☁️🔥", text: "白日云柱、夜间火柱" },
          { icon: "🕊️", text: "一群白鸽" }
        ],
        answer: 1
      }
    }
  },
  {
    id: "daniel",
    title: "但以理在狮子坑",
    img: "story_daniel.jpg",
    hasRealArt: true,
    ref: "但以理书 6 章",
    verse: "我的神差遣使者，封住狮子的口，叫狮子不伤我。",
    verseRef: "但以理书 6:22",
    shortStory: "但以理每天三次坚持向神祷告。坏人把他关进狮子坑，神差派天使封住狮子的口，大狮子都乖乖睡着啦！",
    questions: {
      sprout: {
        prompt: "看图画！但以理在洞里专心祷告，神派谁来保护他，让大狮子乖乖睡觉？",
        options: [
          { icon: "👼", text: "发光的天使" },
          { icon: "🚒", text: "消防车" },
          { icon: "🐱", text: "一只小猫咪" }
        ],
        answer: 0
      },
      grow: {
        prompt: "但以理非常爱神，他每天固定向神祷告几次？",
        options: [
          { icon: "🙏", text: "一天三次" },
          { icon: "😴", text: "一年一次" },
          { icon: "❓", text: "从不祷告" }
        ],
        answer: 0
      },
      hero: {
        prompt: "第二天一早，哪位国王急忙跑到狮子坑口大声呼喊但以理的名字？",
        options: [
          { icon: "👑", text: "大利乌王" },
          { icon: "⚔️", text: "法老王" },
          { icon: "🏛️", text: "希律王" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "jonah",
    title: "约拿与大鱼",
    img: "story_jonah.jpg",
    hasRealArt: true,
    ref: "约拿书 1-3 章",
    verse: "救恩出于耶和华。",
    verseRef: "约拿书 2:9",
    shortStory: "约拿一开始不肯听神的话去尼尼微传道，结果掉进海里被一条大鱼吞进肚子。他在鱼肚里真心祷告悔改，大鱼就平安把他送到岸上！",
    questions: {
      sprout: {
        prompt: "看这只可爱的大蓝鱼！约拿在谁的肚子里向神祷告，最后平安回到海滩？",
        options: [
          { icon: "🐋", text: "大鱼的肚子里" },
          { icon: "🐘", text: "大象的耳朵里" },
          { icon: "🚗", text: "小汽车里" }
        ],
        answer: 0
      },
      grow: {
        prompt: "约拿在大鱼肚子里待了几天几夜，专心向神悔改祷告？",
        options: [
          { icon: "3️⃣", text: "三天三夜" },
          { icon: "1️⃣", text: "十分钟" },
          { icon: "📅", text: "一整年" }
        ],
        answer: 0
      },
      hero: {
        prompt: "约拿上岸后终于顺服神，去到哪一座大城传扬神的话，使全城的人悔改？",
        options: [
          { icon: "🏙️", text: "尼尼微大城" },
          { icon: "⛺", text: "耶利哥城" },
          { icon: "🏰", text: "巴比伦城" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "david",
    title: "小大卫战胜巨人",
    img: "story_david.jpg",
    hasRealArt: true,
    ref: "撒母耳记上 17 章",
    verse: "你来攻击我，是靠着刀枪和铜戟；我来攻击你，是靠着万军之耶和华的名。",
    verseRef: "撒母耳记上 17:45",
    shortStory: "高大的巨人歌利亚吓坏了士兵们，小小的牧羊童大卫却靠着对神的信心，只用机弦和一颗光滑小石子就打败了巨人！",
    questions: {
      sprout: {
        prompt: "看图画！小小的大卫没有穿重盔甲，他拿什么战胜了大巨人？",
        options: [
          { icon: "🪨", text: "机弦和光滑小石子" },
          { icon: "🧹", text: "一把大扫帚" },
          { icon: "🎈", text: "两个大气球" }
        ],
        answer: 0
      },
      grow: {
        prompt: "大卫从小溪里一共捡了几块光滑的小石子放进袋子里？",
        options: [
          { icon: "5️⃣", text: "5 块光滑石子" },
          { icon: "💯", text: "100 块大石头" },
          { icon: "1️⃣", text: "0 块" }
        ],
        answer: 0
      },
      hero: {
        prompt: "大卫迎战歌利亚时，宣告自己是靠着什么来得胜的？",
        options: [
          { icon: "🛡️", text: "扫罗王的铜盔甲" },
          { icon: "✨", text: "万军之耶和华的名" },
          { icon: "🐎", text: "高大的战马" }
        ],
        answer: 1
      }
    }
  },
  {
    id: "nativity",
    title: "伯利恒马槽",
    img: "story_nativity.jpg",
    hasRealArt: true,
    ref: "路加福音 2 章",
    verse: "因今天在大卫的城里，为你们生了救主，就是主基督。",
    verseRef: "路加福音 2:11",
    shortStory: "在明亮伯利恒之星的照耀下，救主耶稣降生在小小的马槽里。天使在夜空欢唱，牧羊人和博士们都欢喜来敬拜祂！",
    questions: {
      sprout: {
        prompt: "看星光下的温暖图画！小宝宝耶稣出生后睡在哪里？",
        options: [
          { icon: "🌾", text: "铺着干草的小马槽" },
          { icon: "🏰", text: "国王的金大床" },
          { icon: "⛵", text: "大海上的渔船" }
        ],
        answer: 0
      },
      grow: {
        prompt: "耶稣出生在哪个美丽的小城，天空升起一颗大亮星？",
        options: [
          { icon: "🌟", text: "伯利恒" },
          { icon: "🗼", text: "巴黎" },
          { icon: "🏝️", text: "夏威夷" }
        ],
        answer: 0
      },
      hero: {
        prompt: "东方博士跟着星星找到小耶稣，献上了哪三样珍贵礼物？",
        options: [
          { icon: "🎁", text: "黄金、乳香、没药" },
          { icon: "🍞", text: "面饼、橄榄、葡萄" },
          { icon: "🐑", text: "绵羊、骆驼、银币" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "storm",
    title: "耶稣平静风浪",
    img: "story_storm.jpg",
    hasRealArt: true,
    ref: "马可福音 4 章",
    verse: "耶稣醒了，斥责风，向海说：「住了吧！静了吧！」风就止住，大大地平静了。",
    verseRef: "马可福音 4:39",
    shortStory: "加利利海上突然刮起大风浪，门徒好害怕，赶紧叫醒在船尾睡觉的耶稣。耶稣只说了一句“住了吧，静了吧！”，大海立刻风平浪静！",
    questions: {
      sprout: {
        prompt: "大风浪来的时候，谁伸出手说一句话就让大海变平静了？",
        options: [
          { icon: "✨", text: "大能的耶稣" },
          { icon: "🦀", text: "一只小螃蟹" },
          { icon: "🦆", text: "一只小鸭子" }
        ],
        answer: 0
      },
      grow: {
        prompt: "暴风雨来临时，耶稣本来在渔船里做什么？",
        options: [
          { icon: "😴", text: "安稳地枕着枕头睡觉" },
          { icon: "🎣", text: "在船头钓鱼" },
          { icon: "🏊", text: "跳下海游泳" }
        ],
        answer: 0
      },
      hero: {
        prompt: "耶稣平静风浪后，轻声问门徒的一句话提醒我们要有什么？",
        options: [
          { icon: "🕊️", text: "不要怕，要有信心" },
          { icon: "⛵", text: "要换一艘更大的船" },
          { icon: "🧥", text: "要记得带雨衣" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "loaves",
    title: "五饼二鱼",
    img: "story_loaves.jpg",
    hasRealArt: true,
    ref: "约翰福音 6 章",
    verse: "耶稣说：「我就是生命的粮。到我这里来的，必定不饿；信我的，永远不渴。」",
    verseRef: "约翰福音 6:35",
    shortStory: "草地上有五千多人听道肚子饿了，一个小男孩开心地献出自己的五个饼和两条鱼。耶稣祝谢擘开，竟然喂饱了所有人，还剩十二大篮子！",
    questions: {
      sprout: {
        prompt: "看草地上的大竹篮！小男孩乐意分享了什么给耶稣？",
        options: [
          { icon: "🍞🐟", text: "五个饼和两条鱼" },
          { icon: "🍕", text: "十个大披萨" },
          { icon: "🍭", text: "一颗棒棒糖" }
        ],
        answer: 0
      },
      grow: {
        prompt: "耶稣用五饼二鱼喂饱了五千多人，最后剩下的零碎装满了几篮子？",
        options: [
          { icon: "🧺", text: "整整 12 篮子" },
          { icon: "0️⃣", text: "一点也不剩" },
          { icon: "1️⃣", text: "半个小碗" }
        ],
        answer: 0
      },
      hero: {
        prompt: "五饼二鱼的故事告诉我们，哪怕自己只有一点点，只要甘心献给主就能怎样？",
        options: [
          { icon: "🌟", text: "被主大大赐福，祝福许多人" },
          { icon: "🙈", text: "应该自己偷偷藏起来吃" },
          { icon: "😢", text: "太少了根本没有用" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "samaritan",
    title: "好撒玛利亚人",
    img: "story_samaritan.jpg",
    hasRealArt: true,
    ref: "路加福音 10 章",
    verse: "你要尽心、尽性、尽力、尽意爱主——你的神；又要爱邻舍如同自己。",
    verseRef: "路加福音 10:27",
    shortStory: "有个人在路上被抢受伤没人帮他，一位好心的撒玛利亚人停下来帮他包扎、扶他骑上自己的毛驴送去照顾。耶稣说我们要像他一样爱邻舍！",
    questions: {
      sprout: {
        prompt: "看图画！好撒玛利亚人看到路边受伤的人，是怎么做的？",
        options: [
          { icon: "💖", text: "停下来细心照顾帮助他" },
          { icon: "🏃", text: "假装没看见快跑开" },
          { icon: "😆", text: "站在旁边嘲笑他" }
        ],
        answer: 0
      },
      grow: {
        prompt: "好撒玛利亚人用什么驮着受伤的人送到客店去休息？",
        options: [
          { icon: "🐴", text: "他自己的小毛驴" },
          { icon: "✈️", text: "一架小飞机" },
          { icon: "🚲", text: "一辆滑板车" }
        ],
        answer: 0
      },
      hero: {
        prompt: "耶稣讲《好撒玛利亚人》的比喻，是为了回答哪一个重要问题？",
        options: [
          { icon: "🤝", text: "“谁是我的邻舍？”" },
          { icon: "💰", text: "“怎么赚更多金币？”" },
          { icon: "🗺️", text: "“去耶利哥走哪条路最近？”" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "zacchaeus",
    title: "撒该爬上桑树",
    img: "story_zacchaeus.jpg",
    hasRealArt: true,
    ref: "路加福音 19 章",
    verse: "人子来，为要寻找、拯救失丧的人。",
    verseRef: "路加福音 19:10",
    shortStory: "耶利哥的撒该个子矮矮的，挤不进人群，就欢喜地爬上大桑树想看耶稣。耶稣停在树下叫他的名字去他家作客，撒该感动得彻底改变，变成乐意分享的好人！",
    questions: {
      sprout: {
        prompt: "看图画！矮个子的撒该为了看到耶稣，爬到了哪里？",
        options: [
          { icon: "🌳", text: "爬上了一棵大桑树" },
          { icon: "🌊", text: "跳进了小河里" },
          { icon: "🛏️", text: "躲进了被窝里" }
        ],
        answer: 0
      },
      grow: {
        prompt: "耶稣抬头看见树上的撒该，对他说了一句什么温暖的话？",
        options: [
          { icon: "🏡", text: "“快下来！今天我必住在你家里！”" },
          { icon: "🙅", text: "“你快走开吧！”" },
          { icon: "🍎", text: "“帮我摘几个果子！”" }
        ],
        answer: 0
      },
      hero: {
        prompt: "撒该遇见耶稣后生命大大翻转，他向耶稣立志做什么？",
        options: [
          { icon: "💖", text: "把一半财产分给穷人，讹诈过的还四倍" },
          { icon: "🌳", text: "以后永远住在桑树上" },
          { icon: "⛵", text: "去加利利海当渔夫" }
        ],
        answer: 0
      }
    }
  },
  {
    id: "shepherd",
    title: "好牧人与迷失的小羊",
    img: "story_shepherd.jpg",
    hasRealArt: true,
    ref: "路加福音 15 章",
    verse: "我告诉你们，一个罪人悔改，在天上也要这样为他欢喜。",
    verseRef: "路加福音 15:7",
    shortStory: "好牧人有一百只羊，哪怕只走丢了一只小小羊，祂也会翻山越岭把小羊找回来，欢欢喜喜地抱在怀里。每个小朋友都是天父最宝贝的小羊！",
    questions: {
      sprout: {
        prompt: "看温暖的夕阳图画！好牧人找到迷路的小白羊后，心情怎样？",
        options: [
          { icon: "🥰", text: "欢欢喜喜抱在怀里" },
          { icon: "😠", text: "生气不想理小羊" },
          { icon: "😴", text: "忘记小羊回家了" }
        ],
        answer: 0
      },
      grow: {
        prompt: "好牧人有 100 只羊，丢了 1 只时，祂会放下另外多少只羊去寻找那 1 只？",
        options: [
          { icon: "🐑", text: "99 只羊" },
          { icon: "🔟", text: "10 只羊" },
          { icon: "0️⃣", text: "不去寻找" }
        ],
        answer: 0
      },
      hero: {
        prompt: "耶稣用《迷失的羊》的比喻告诉我们，当一个迷路的人回到神面前时，天上会怎样？",
        options: [
          { icon: "🎉", text: "天上也要这样为他欢喜快乐！" },
          { icon: "🤫", text: "天上静悄悄的没人知道" },
          { icon: "🌧️", text: "天上会下起大雨" }
        ],
        answer: 0
      }
    }
  }
];

// ==================== 五、圣灵九果子品格情景卡（一一对应 9 颗果子！） ====================
const FRUIT_SCENARIOS = [
  {
    fruitId: "love",
    title: "分享红苹果",
    img: "fruit_love.jpg",
    prompt: "春游休息时，旁边的新同学忘带点心有点难过，你手里有两个红苹果，你会怎么做？",
    choices: [
      { icon: "🍎🤝", text: "微笑着把一个红苹果分给他一起吃！", isGood: true, reply: "太棒啦！把爱分享出去，你结出了红彤彤的【仁爱】果子！" },
      { icon: "🙈💨", text: "赶紧转过身，自己偷偷全吃完。", isGood: false, reply: "下次试试看分享哦！耶稣教导我们彼此相爱，分享会带来双倍快乐！" }
    ]
  },
  {
    fruitId: "joy",
    title: "雨后好心情",
    img: "fruit_joy.jpg",
    prompt: "本来想去游乐场，外面突然下起毛毛雨，只能改在家里玩。怎么做才是有【喜乐】的心？",
    choices: [
      { icon: "🌈🎶", text: "感谢神赐下雨水，开开心心一起唱歌画画！", isGood: true, reply: "真阳光！不管晴天雨天都心怀感恩，你点亮了【喜乐】果子！" },
      { icon: "😤🌧️", text: "坐在地上发脾气大哭一整天。", isGood: false, reply: "抱抱你！换个角度发现身边的小美好，喜乐就会回到心里哦！" }
    ]
  },
  {
    fruitId: "peace",
    title: "一起搭城堡",
    img: "fruit_peace.jpg",
    prompt: "你和小伙伴同时看中了同一块金色积木，眼看就要吵起来了，怎么办？",
    choices: [
      { icon: "🕊️🏰", text: "笑一笑说：“我们一起轮流用，合搭一座大城堡吧！”", isGood: true, reply: "你真是和平小使者！和睦同居最美好，收获【和平】果子！" },
      { icon: "💢🖐️", text: "一把抢过来，把对方的积木推倒！", isGood: false, reply: "推倒积木大家都会难过哦，试着深呼吸握手言和，会更开心！" }
    ]
  },
  {
    fruitId: "patience",
    title: "慢慢等嫩芽",
    img: "fruit_patience.jpg",
    prompt: "你种下了一颗向日葵种子，浇了水它还没立刻开花；或者排队玩滑梯队伍有点长，你会？",
    choices: [
      { icon: "🌱⏳", text: "不插队不着急，安静排好队、耐心等它长大！", isGood: true, reply: "好有耐心呀！美好的果子需要时间成长，你获得了【忍耐】果子！" },
      { icon: "😫💨", text: "用力往前挤插队，抱怨怎么这么慢！", isGood: false, reply: "别着急哦，学会安静排队等候，是长大成人的超棒本领！" }
    ]
  },
  {
    fruitId: "kindness",
    title: "扶起小伙伴",
    img: "fruit_kindness.jpg",
    prompt: "操场上一个小弟弟跑步不小心摔倒擦破了膝盖，正委屈地揉眼睛，你会怎么做？",
    choices: [
      { icon: "🩹💛", text: "立刻跑过去轻轻扶起他，安慰他找老师贴创可贴！", isGood: true, reply: "你的心好温暖！像好撒玛利亚人一样，收获【恩慈】果子！" },
      { icon: "🚶‍♂️👀", text: "装作没看见，继续自己跑去玩。", isGood: false, reply: "如果摔倒的是我们，也一定很希望有人扶一把呢！多一份关心真好！" }
    ]
  },
  {
    fruitId: "goodness",
    title: "捡到星星包",
    img: "fruit_goodness.jpg",
    prompt: "在草地上散步时，你捡到一个别人掉落的可爱星星钱包和玩具，周围刚好没别人看见，你会？",
    choices: [
      { icon: "🌟🙌", text: "马上交给老师或找到失主还回去！", isGood: true, reply: "诚实正直的小天使！神看见你美好的心，点亮【良善】果子！" },
      { icon: "🤫🎒", text: "没人看见，偷偷塞进自己书包带回家。", isGood: false, reply: "丢了东西的小伙伴一定很着急呢，归还失主心里才会真正平安快乐！" }
    ]
  },
  {
    fruitId: "faithfulness",
    title: "说话算话",
    img: "fruit_faithfulness.jpg",
    prompt: "你答应了爸爸妈妈玩完积木就自己收拾好，还负责每天给小狗添水，到了晚上你会？",
    choices: [
      { icon: "✅🐶", text: "说到做到！把玩具收得整整齐齐，给小狗倒满清水！", isGood: true, reply: "太可靠啦！小事上忠心就是最棒的见证，你得到了【信实】果子！" },
      { icon: "🙈🛋️", text: "假装忘记啦，跑去看动画片不管它。", isGood: false, reply: "做一个说话算话的小朋友，大家都会非常信任和喜欢你哦！" }
    ]
  },
  {
    fruitId: "gentleness",
    title: "温柔小双手",
    img: "fruit_gentleness.jpg",
    prompt: "一只怕生的小白羊缩在角落，或者妹妹不小心弄皱了你的画纸，你怎么回应更有【温柔】？",
    choices: [
      { icon: "🐑🌷", text: "轻声细语安慰妹妹，并用轻轻的双手抚摸小羊！", isGood: true, reply: "柔声细语能化解一切难过！你结出了甜甜的【温柔】果子！" },
      { icon: "📢😠", text: "大声吼叫把妹妹和小羊都吓哭！", isGood: false, reply: "回答柔和使怒消退哦，轻声说话其实更有力量呢！" }
    ]
  },
  {
    fruitId: "selfcontrol",
    title: "小闹钟响啦",
    img: "fruit_selfcontrol.jpg",
    prompt: "约好只看 15 分钟动画片，或者桌上有好多甜甜的糖果，小闹钟叮铃铃响了，你会怎么做？",
    choices: [
      { icon: "⏰📖", text: "笑一笑主动关掉屏幕，去读绘本或运动！", isGood: true, reply: "你真是自己的小小冠军！管得住自己超酷，收获【节制】果子！" },
      { icon: "🍬📺", text: "再看十集！再吃一大把糖果才不听闹钟的！", isGood: false, reply: "吃太多糖和看太久屏幕会伤害眼睛和牙齿哦，下次勇敢对小闹钟说OK！" }
    ]
  }
];

// ==================== 六、恩典奇遇事件（搭配故事大图，充满惊喜！） ====================
const MIRACLE_EVENTS = [
  {
    id: "m_rainbow",
    title: "挪亚的彩虹盟约",
    img: "story_ark.jpg",
    desc: "天空挂出七色彩虹！所有小队都开心获得 +1 颗信心星星，你还能立刻点亮 1 颗圣灵果子！",
    actionType: "rainbow_blessing"
  },
  {
    id: "m_loaves",
    title: "五饼二鱼大分享",
    img: "story_loaves.jpg",
    desc: "学会像小男孩一样慷慨分享！你和果子最少的小伙伴一起分享喜悦，双方各获 1 颗圣灵果子！",
    actionType: "share_blessing"
  },
  {
    id: "m_redsea",
    title: "红海奇迹大飞跃",
    img: "story_redsea.jpg",
    desc: "海水分开铺出金色干地！你欢呼着往前飞跃 2 步，并收获 +2 颗信心星星！",
    actionType: "jump_forward"
  },
  {
    id: "m_shepherd",
    title: "好牧人找到小羊",
    img: "story_shepherd.jpg",
    desc: "你帮好牧人抱回了迷路的小白羊！天父大大夸奖你，可以自由挑选 1 颗你最想要的圣灵果子！",
    actionType: "pick_any_fruit"
  },
  {
    id: "m_david_harp",
    title: "大卫的欢呼竖琴",
    img: "story_david.jpg",
    desc: "优美的赞美琴声响起！你获得 +1 颗信心星星，还能立刻【再掷一次大骰子】！",
    actionType: "extra_roll"
  },
  {
    id: "m_jonah_whale",
    title: "快乐蓝鲸送一程",
    img: "story_jonah.jpg",
    desc: "可爱大蓝鲸喷出彩虹水花，开心送给你 +2 颗信心星星，并点亮 1 颗随机圣灵果子！",
    actionType: "whale_gift"
  }
];

// ==================== 七、课堂欢乐互动卡（开启课堂模式时出现！） ====================
const CLASSROOM_CHALLENGES = [
  {
    title: "🎵 大卫赞美时刻",
    img: "story_creation.jpg",
    task: "请本小队一起拍拍手，大声说出今天最想感谢天父的一件事！",
    rewardHint: "完成后老师点下方按钮，领取 1 颗圣灵果子 + 1 颗星星！"
  },
  {
    title: "🦁 挪亚动物模仿秀",
    img: "story_ark.jpg",
    task: "请派一位小朋友模仿方舟里的一种小动物（动作或叫声），让同伴猜一猜！",
    rewardHint: "猜出来就点完成，领取 1 颗圣灵果子 + 1 颗星星！"
  },
  {
    title: "🙏 但以理小小祷告",
    img: "story_daniel.jpg",
    task: "请大家一起合起小手闭上眼睛，说一句短短的祝福祷告（比如“求主祝福我们班”）！",
    rewardHint: "同心祷告最美啦，完成后领取 1 颗圣灵果子 + 1 颗星星！"
  },
  {
    title: "🤝 好撒玛利亚人击掌",
    img: "story_samaritan.jpg",
    task: "请和身边的小伙伴开心地击个掌，笑着对他说：“耶稣爱你，我也爱你！”",
    rewardHint: "爱的拥抱与击掌，完成后领取 1 颗圣灵果子 + 1 颗星星！"
  },
  {
    title: "🎺 欢呼赞美小勇士",
    img: "story_redsea.jpg",
    task: "请本小队一起站起来举高双手，齐声欢呼：“神爱我们，哈利路亚！”",
    rewardHint: "声音最响亮！完成后领取 1 颗圣灵果子 + 1 颗星星！"
  },
  {
    title: "📖 金句小接龙",
    img: "story_shepherd.jpg",
    task: "大家一起大声念一遍：“耶和华是我的牧者，我必不致缺乏！”",
    rewardHint: "齐声诵读真棒！完成后领取 1 颗圣灵果子 + 1 颗星星！"
  }
];
