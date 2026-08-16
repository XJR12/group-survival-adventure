// ============================================================
// 词条数据：js/data/traits.js
// rarity: legendary 传说1% / epic 史诗4% / rare 稀有15% / common 普通70% / doom 厄运10%
// 字段说明见 docs/内容编辑指南.md
// ============================================================
window.TRAITS = [
  // ---------- 传说 1% ----------
  { id: 'windfall', name: '天降横财', rarity: 'legendary', emoji: '💰', desc: '囤货资金500万，无负面事件，仅受房屋储物空间限制', effects: { noNegative: true }, special: 'windfall' },
  { id: 'checkin', name: '签到系统', rarity: 'legendary', emoji: '📅', desc: '每天清晨自动获得一件随机物资（品质≥普通）', effects: { dailyReward: true } },
  { id: 'reborn', name: '重生者', rarity: 'legendary', emoji: '🕰️', desc: '开局获知未来三天高危事件预告，侦查/潜行成功率+20%', effects: { foresight: true, stealthBonus: 0.2 } },

  // ---------- 史诗 4% ----------
  { id: 'melee', name: '近战专精', rarity: 'epic', emoji: '⚔️', desc: '近战武器伤害+40%，战斗精力消耗-1', effects: { meleeDmg: 1.4, combatEnergy: -1 } },
  { id: 'nature', name: '自然之子', rarity: 'epic', emoji: '🌱', desc: '钓鱼/采集/狩猎获取量+80%', effects: { gatherMult: 1.8 } },
  { id: 'medic', name: '战地医术', rarity: 'epic', emoji: '💉', desc: '包扎/用药效果+100%，不消耗医疗包，疾病自愈+30%', effects: { healMult: 2, noMedkit: true, cureBonus: 0.3 } },
  { id: 'mechanic', name: '机械直觉', rarity: 'epic', emoji: '🔧', desc: '修理/制造耗时-40%，拆解零件产出+50%', effects: { craftSpeed: 0.6, partsBonus: 1.5 } },

  // ---------- 稀有 15% ----------
  { id: 'hoarder', name: '囤积癖', rarity: 'rare', emoji: '📦', desc: '携带物品上限+30%', effects: { carryMult: 1.3 } },
  { id: 'light_sleeper', name: '浅眠者', rarity: 'rare', emoji: '👁️', desc: '睡眠时安全度感知+20%，可提前察觉夜袭', effects: { sleepPerception: 0.2 } },
  { id: 'iron_stomach', name: '铁胃', rarity: 'rare', emoji: '🦾', desc: '可安全食用过期/变质食物，不影响精神增益', effects: { ironStomach: true } },
  { id: 'social', name: '社牛', rarity: 'rare', emoji: '🗣️', desc: '幸存者互动成功率+15%，交易优惠10%', effects: { socialBonus: 0.15, tradeDiscount: 0.1 } },
  { id: 'night_owl', name: '夜猫子', rarity: 'rare', emoji: '🦉', desc: '晚间行动轮精力消耗-1', effects: { nightEnergy: -1 } },
  { id: 'bookworm', name: '书虫', rarity: 'rare', emoji: '📚', desc: '阅读恢复精神效果+30%，可能发现隐藏笔记', effects: { readBonus: 0.3 } },
  { id: 'organizer', name: '收纳大师', rarity: 'rare', emoji: '🗃️', desc: '房屋基础储物空间+20%', effects: { storageMult: 1.2 } },

  // ---------- 普通 70% ----------
  { id: 'early_bird', name: '早睡早起', rarity: 'common', emoji: '🌅', desc: '清晨精力恢复+10', effects: { morningEnergy: 10 } },
  { id: 'sense_dir', name: '方向感好', rarity: 'common', emoji: '🧭', desc: '回程不额外消耗精力，新区域迷路概率大幅降低', effects: { senseDir: true } },
  { id: 'tidy', name: '整理强迫', rarity: 'common', emoji: '🧹', desc: '房屋储物+10%，搜刮时偶尔多发现一件物资', effects: { storageMult: 1.1, tidy: true } },
  { id: 'veteran', name: '老兵油子', rarity: 'common', emoji: '🎖️', desc: '战斗成功率+15%，睡眠安全感知提升', effects: { combatBonus: 0.15 } },
  { id: 'handyman', name: '修理能手', rarity: 'common', emoji: '🛠️', desc: '修理/制作精力消耗-1', effects: { craftEnergy: -1 } },
  { id: 'hot_water', name: '多喝热水', rarity: 'common', emoji: '☕', desc: '饮水恢复效果+20%，口渴衰减减缓', effects: { drinkMult: 1.2, thirstSlow: 0.2 } },
  { id: 'animal_friend', name: '动物之友', rarity: 'common', emoji: '🐾', desc: '宠物食物消耗减半，更容易获得宠物好感', effects: { petFoodMult: 0.5 } },
  { id: 'lucky', name: '强运', rarity: 'common', emoji: '🍀', desc: '所有检定成功率+10%', effects: { luckBonus: 0.1 } },
  { id: 'nostalgic', name: '怀旧', rarity: 'common', emoji: '🕰️', desc: '照片效果翻倍，娱乐类精神恢复+10%', effects: { photoMult: 2, entBonus: 0.1 } },
  { id: 'light_feet', name: '身轻如燕', rarity: 'common', emoji: '🐇', desc: '搜刮精力消耗-1，逃跑成功率+10%', effects: { scavengeEnergy: -1, escapeBonus: 0.1 } },
  { id: 'cook', name: '厨艺尚可', rarity: 'common', emoji: '🍳', desc: '食物饱食恢复+20%', effects: { foodMult: 1.2 } },
  { id: 'water_hoard', name: '囤水意识', rarity: 'common', emoji: '💦', desc: '开局额外携带3份饮用水', effects: { startWater: 3 } },
  { id: 'night_vision', name: '夜视', rarity: 'common', emoji: '🌙', desc: '黑暗环境无行动惩罚', effects: { nightVision: true } },
  { id: 'paper_stack', name: '故纸堆', rarity: 'common', emoji: '🗞️', desc: '阅读精神恢复+10%，更容易发现隐藏笔记', effects: { readBonus: 0.1, paperStack: true } },
  { id: 'green_thumb', name: '绿拇指', rarity: 'common', emoji: '🪴', desc: '每3天清晨自动收获一份新鲜食物', effects: { greenThumb: true } },

  // ---------- 厄运 10% ----------
  { id: 'old_wound', name: '旧伤复发', rarity: 'doom', emoji: '🤕', desc: '每日15%概率当天一个行动轮额外消耗1精力', effects: { oldWound: true } },
  { id: 'nyctophobia', name: '恐黑症', rarity: 'doom', emoji: '🕯️', desc: '无光源下精神下降翻倍，无法精细操作', effects: { nyctophobia: true } },
  { id: 'sweet_dep', name: '甜食依赖', rarity: 'doom', emoji: '🍭', desc: '每3天需摄入糖分，否则精神每天-5%', effects: { sweetDependency: true } },
  { id: 'lost', name: '路痴', rarity: 'doom', emoji: '🧿', desc: '回程必定额外消耗1精力，新区域迷路概率+30%', effects: { lost: true } },
  { id: 'mosquito', name: '招蚊体质', rarity: 'doom', emoji: '🦟', desc: '卫生下降+30%，水边/雨后精力恢复减半', effects: { mosquito: true } },
  { id: 'forgetful', name: '健忘', rarity: 'doom', emoji: '🌀', desc: '每次离开房屋10%概率遗忘一件已携带物品', effects: { forgetful: true } }
];

window.TRAIT_MAP = {};
window.TRAITS.forEach(function (t) { window.TRAIT_MAP[t.id] = t; });
