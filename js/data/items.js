// ============================================================
// 物品数据：js/data/items.js
// 字段说明见 docs/内容编辑指南.md
// 优质前缀：qualityable=true 的物品可带"优质"前缀，效果+20%、价值+25%
// ============================================================
window.ITEMS = [
  // ---------- 饮品类 ----------
  { id: 'water', name: '饮用水', emoji: '💧', category: 'drink', desc: '解渴+30', qualityable: true, size: 1, stack: 10, value: 10, effects: { thirst: 30 } },
  { id: 'cola', name: '可乐', emoji: '🥤', category: 'drink', desc: '解渴+25，精神+10', qualityable: true, size: 1, stack: 10, value: 15, effects: { thirst: 25, spirit: 10 } },
  { id: 'coffee', name: '咖啡', emoji: '☕', category: 'drink', desc: '解渴+20，精力+15（下次行动消耗-1，结束后精力回复-10%）', qualityable: false, size: 1, stack: 10, value: 18, effects: { thirst: 20, energy: 15 }, kind: 'coffee' },
  { id: 'alcohol', name: '酒', emoji: '🍶', category: 'drink', desc: '解渴+15，精神+20，精力-10（连喝三天可能酒精依赖）', qualityable: false, size: 1, stack: 10, value: 20, effects: { thirst: 15, spirit: 20, energy: -10 }, kind: 'alcohol' },
  { id: 'sports', name: '运动饮料', emoji: '⚡', category: 'drink', desc: '解渴+35，精力+5', qualityable: true, size: 1, stack: 10, value: 12, effects: { thirst: 35, energy: 5 } },
  { id: 'dirty_water', name: '不干净的水', emoji: '🫗', category: 'drink', desc: '解渴+20，40%腹泻（健康-5，精力-10）；可煮沸成饮用水', qualityable: false, size: 1, stack: 10, value: 2, effects: { thirst: 20 }, kind: 'unclean' },

  // ---------- 食物类 ----------
  { id: 'crackers', name: '压缩饼干', emoji: '🍘', category: 'food', desc: '饱食+35', qualityable: true, size: 1, stack: 10, value: 8, effects: { hunger: 35 } },
  { id: 'can', name: '罐头', emoji: '🥫', category: 'food', desc: '饱食+30，精神+3', qualityable: true, size: 1, stack: 10, value: 12, effects: { hunger: 30, spirit: 3 } },
  { id: 'chocolate', name: '巧克力', emoji: '🍫', category: 'food', desc: '饱食+15，精神+15', qualityable: true, size: 1, stack: 10, value: 14, effects: { hunger: 15, spirit: 15 } },
  { id: 'mre', name: '军粮', emoji: '🎖️', category: 'food', desc: '饱食+40，精神-2', qualityable: true, size: 1, stack: 10, value: 16, effects: { hunger: 40, spirit: -2 }, qualityEffects: { spirit: 0 } },
  { id: 'hotpot', name: '自热火锅', emoji: '🍲', category: 'food', desc: '饱食+35，精神+25（极其占空间）', qualityable: false, size: 3, stack: 2, value: 25, effects: { hunger: 35, spirit: 25 } },
  { id: 'candy', name: '糖果', emoji: '🍬', category: 'food', desc: '饱食+5，精神+10（甜食依赖者续命）', qualityable: true, size: 1, stack: 20, value: 5, effects: { hunger: 5, spirit: 10 }, tags: ['sweet'] },
  { id: 'expired', name: '过期食品', emoji: '🦠', category: 'food', desc: '饱食+20，30%中毒（健康-10）', qualityable: false, size: 1, stack: 10, value: 1, effects: { hunger: 20 }, kind: 'expired' },
  { id: 'gum', name: '口香糖', emoji: '🌿', category: 'food', desc: '精神+8，精力+5，口渴-5', qualityable: true, size: 1, stack: 20, value: 6, effects: { spirit: 8, energy: 5, thirst: -5 } },

  // ---------- 医疗类 ----------
  { id: 'bandage', name: '绷带', emoji: '🩹', category: 'medical', desc: '健康+15', qualityable: false, size: 1, stack: 10, value: 10, effects: { health: 15 }, kind: 'heal' },
  { id: 'disinfectant', name: '消毒水', emoji: '🧴', category: 'medical', desc: '健康+10，防感染', qualityable: false, size: 1, stack: 5, value: 14, effects: { health: 10 }, kind: 'heal', cureInfection: true },
  { id: 'antibiotics', name: '抗生素', emoji: '💊', category: 'medical', desc: '治愈感染，健康+20', qualityable: false, size: 1, stack: 5, value: 22, effects: { health: 20 }, kind: 'heal', cureInfection: true },
  { id: 'painkiller', name: '止痛药', emoji: '🩼', category: 'medical', desc: '健康+10，无视旧伤复发一天', qualityable: false, size: 1, stack: 5, value: 12, effects: { health: 10 }, kind: 'heal', ignoreOldWound: true },
  { id: 'vitamins', name: '维生素片', emoji: '🍊', category: 'medical', desc: '健康+5，三天疾病抵抗+20%', qualityable: false, size: 1, stack: 10, value: 8, effects: { health: 5 }, kind: 'heal', diseaseResist: 3 },
  { id: 'herb', name: '草药', emoji: '🌿', category: 'medical', desc: '健康+8（需识别）', qualityable: false, size: 1, stack: 10, value: 6, effects: { health: 8 }, kind: 'heal' },
  { id: 'medkit', name: '急救包', emoji: '⛑️', category: 'medical', desc: '健康+35，止血消毒包扎一步到位', qualityable: false, size: 2, stack: 3, value: 30, effects: { health: 35 }, kind: 'heal', cureInfection: true },
  { id: 'psych_drug', name: '精神类药物', emoji: '💤', category: 'medical', desc: '精神+30，精力-20（昏睡半天）', qualityable: false, size: 1, stack: 5, value: 25, effects: { spirit: 30, energy: -20 }, kind: 'sleep' },

  // ---------- 娱乐/慰藉类 ----------
  { id: 'book', name: '书籍', emoji: '📖', category: 'entertain', desc: '精神+15（需耗一行动轮）', qualityable: false, size: 1, stack: 5, value: 8, kind: 'read' },
  { id: 'radio', name: '收音机', emoji: '📻', category: 'entertain', desc: '每晚精神+5（需电池），可收信号', qualityable: false, size: 1, stack: 2, value: 18, kind: 'radio', needsBattery: true },
  { id: 'game', name: '游戏机', emoji: '🎮', category: 'entertain', desc: '精神+25（需电池）', qualityable: false, size: 1, stack: 2, value: 28, kind: 'game', needsBattery: true },
  { id: 'photo', name: '照片', emoji: '🖼️', category: 'entertain', desc: '携带时每日精神自然下降减缓10%', qualityable: false, size: 1, stack: 3, value: 15, kind: 'photo', passive: true },
  { id: 'cigarette', name: '香烟', emoji: '🚬', category: 'entertain', desc: '精神+10，健康-2（可能成瘾）', qualityable: false, size: 1, stack: 10, value: 7, effects: { spirit: 10, health: -2 }, kind: 'cigarette' },
  { id: 'diary', name: '日记本', emoji: '📓', category: 'entertain', desc: '精神+10，可记录信息', qualityable: false, size: 1, stack: 3, value: 10, kind: 'diary' },

  // ---------- 工具类 ----------
  { id: 'flashlight', name: '手电筒', emoji: '🔦', category: 'tool', desc: '消除黑暗环境行动惩罚（需电池）', qualityable: false, size: 1, stack: 2, value: 15, kind: 'flashlight', needsBattery: true },
  { id: 'battery', name: '电池', emoji: '🔋', category: 'tool', desc: '电子设备供能', qualityable: false, size: 1, stack: 10, value: 5, kind: 'battery' },
  { id: 'knife', name: '多功能刀', emoji: '🔪', category: 'tool', desc: '制作/修理/开罐头精力消耗-1', qualityable: false, size: 1, stack: 1, value: 20, kind: 'knife' },
  { id: 'rope', name: '绳索', emoji: '🪢', category: 'tool', desc: '高处上下、制作陷阱', qualityable: false, size: 1, stack: 3, value: 8, kind: 'rope' },
  { id: 'sleepbag', name: '睡袋', emoji: '🛌', category: 'tool', desc: '精力恢复+15%，免硬床惩罚', qualityable: false, size: 2, stack: 1, value: 18, kind: 'sleepbag' },
  { id: 'lighter', name: '打火机', emoji: '🔥', category: 'tool', desc: '生火不需额外精力', qualityable: false, size: 1, stack: 1, value: 10, kind: 'lighter' },
  { id: 'backpack', name: '背包', emoji: '🎒', category: 'tool', desc: '携带上限+5格（不叠加）', qualityable: false, size: 1, stack: 1, value: 20, kind: 'backpack' },

  // ---------- 建材/安全度类 ----------
  { id: 'board', name: '木板', emoji: '🪵', category: 'building', desc: '封堵门窗，安全度+10', qualityable: false, size: 1, stack: 10, value: 6, kind: 'build', safetyAdd: 10 },
  { id: 'nails', name: '钉子', emoji: '📌', category: 'building', desc: '加固或制作陷阱（消耗品）', qualityable: false, size: 1, stack: 20, value: 4, kind: 'build', safetyAdd: 5 },
  { id: 'sheet', name: '铁皮', emoji: '🛡️', category: 'building', desc: '安全度+20，更难破坏', qualityable: false, size: 2, stack: 5, value: 12, kind: 'build', safetyAdd: 20 },
  { id: 'alarm', name: '警报器', emoji: '🚨', category: 'building', desc: '安全度+5，夜袭必定预警（需电池）', qualityable: false, size: 1, stack: 3, value: 18, kind: 'alarm', safetyAdd: 5, needsBattery: true },
  { id: 'wire', name: '铁丝网', emoji: '🕸️', category: 'building', desc: '安全度+25，对攀爬者造成伤害', qualityable: false, size: 1, stack: 5, value: 15, kind: 'build', safetyAdd: 25 },
  { id: 'lock', name: '门锁加固套件', emoji: '🔐', category: 'building', desc: '升级一扇门，安全度+30', qualityable: false, size: 1, stack: 3, value: 16, kind: 'build', safetyAdd: 30 },
  { id: 'silencer', name: '消音材料', emoji: '🔇', category: 'building', desc: '降低屋内噪音传出，安全度+20', qualityable: false, size: 1, stack: 3, value: 12, kind: 'build', safetyAdd: 20 },

  // ---------- 特殊/结局相关 ----------
  { id: 'gas', name: '汽油（桶）', emoji: '⛽', category: 'special', desc: '为车辆加油（+25）', qualityable: false, size: 2, stack: 4, value: 20, kind: 'gas' },
  { id: 'clue_map', name: '安全区坐标地图', emoji: '🗺️', category: 'special', desc: '军方未公开的安全区坐标（逃出生天关键线索）', qualityable: false, size: 1, stack: 1, value: 0, kind: 'clue' },

  // ---------- 宠物（特殊） ----------
  { id: 'cat', name: '猫', emoji: '🐱', category: 'pet', desc: '每日0.3份食物：精神+5/天，夜间安全感知+10%，偶尔叼回老鼠', qualityable: false, size: 1, stack: 1, value: 40, kind: 'cat', foodPerDay: 0.3 },
  { id: 'dog_m', name: '中型犬', emoji: '🐕', category: 'pet', desc: '每日0.5份食物：精神+5/天，探索时被丧尸偷袭概率-30%，可发现隐藏物资', qualityable: false, size: 1, stack: 1, value: 50, kind: 'dog_m', foodPerDay: 0.5 },
  { id: 'dog_l', name: '大型犬', emoji: '🦮', category: 'pet', desc: '每日1份食物：精神+5/天，安全度+15%，可协助战斗（战斗精力-1）', qualityable: false, size: 1, stack: 1, value: 60, kind: 'dog_l', foodPerDay: 1 }
];

window.ITEM_MAP = {};
window.ITEMS.forEach(function (it) { window.ITEM_MAP[it.id] = it; });
