// ============================================================
// 角色数据（群友彩蛋）：js/data/characters.js
// 字段说明见 docs/内容编辑指南.md
// ============================================================
window.CHARACTERS = [
  {
    id: 'huyang', name: '沪羊羊', emoji: '🐑', portrait: 'huyang',
    desc: '沪上金库：初始资金为标准的250%，囤货商店额外刷出"奢侈品"栏位。双刃剑·温室花朵：低卫生/恶劣天气/无空调环境下，精神下降速度+30%。',
    fundsMult: 2.5, shopLuxury: true,
    mods: { spiritPenalty: 0.3, gf: false }
  },
  {
    id: 'ice', name: '绝世冰王', emoji: '🧊', portrait: 'ice',
    desc: '现充之力：开局携带女友队友。精神支柱：每晚同地点休息精神额外恢复15%；轮班守夜：女友可分担守夜；感情日常：每天30%概率消耗主角1额外精力。女友有独立心情值，长期忽视可能争吵或离队。',
    fundsMult: 1, girlfriend: true,
    mods: { gf: true }
  },
  {
    id: 'xiangzi', name: '四川祥子', emoji: '🚶', portrait: 'xiangzi',
    desc: '劳碌命：初始资金为标准60%，但"工作/帮忙/兼职"类事件有额外报酬。隐藏事件："故人重逢"事件链，可能获得隐藏资源点或独特胜利路线。',
    fundsMult: 0.6,
    mods: { workBonus: 2 }
  },
  {
    id: 'xiaodeng', name: '小登', emoji: '🎓', portrait: 'xiaodeng',
    desc: '校园之子：开局房屋锁定学生宿舍，初始室友3人，室友特长必定正面。专属事件：考前突击式囤货、社团活动室探索。代价：面对残忍抉择时精神惩罚翻倍。',
    fundsMult: 1, houseLock: 'dorm', roommates: 3,
    mods: { cruelPenalty: 2 }
  },
  {
    id: 'zhubi', name: '铸币', emoji: '🪙', portrait: 'zhubi',
    desc: '电子薄荷：使用可运行电子设备+游戏可大幅恢复精神（+40%），获得"满足"增益。戒断反应：超过2天未游戏，精神逐渐下降（每天-2%起，最高-10%/天）。代价：搜寻时游戏卡带/充电宝发现率高，其他物资发现率略低。',
    fundsMult: 1,
    mods: { electronics: true }
  }
];

window.CHARACTER_MAP = {};
window.CHARACTERS.forEach(function (c) { window.CHARACTER_MAP[c.id] = c; });
