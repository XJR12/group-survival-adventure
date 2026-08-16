// ============================================================
// 开局房屋数据（10种）：js/data/houses.js
// mods 为开局修正器；startingStock 为开局自带物资；facilities 为设施列表
// 字段说明见 docs/内容编辑指南.md
// ============================================================
window.HOUSES = [
  {
    id: 'villa_suburb', name: '郊区大别墅', emoji: '🏡',
    desc: '储物极高。独处且安全时精神恢复+20%；但连续3天无活人接触触发孤独（精神每天-5%）。距资源点极远，搜刮精力+1；首日行动轮-1。',
    storage: 120, safety: 70,
    facilities: ['卧室', '厨房', '车库', '空调'],
    mods: { scavengeCost: 1, day1Actions: -1, villaLonely: true },
    startingStock: [{ itemId: 'water', qty: 4 }, { itemId: 'crackers', qty: 3 }, { itemId: 'bandage', qty: 1 }]
  },
  {
    id: 'apartment', name: '市中心高层公寓', emoji: '🏢',
    desc: '储物中到高。前7天同楼搜刮物资量+50%，特殊物品发现率翻倍；7天后丧尸密度上升，搜刮精力+1，楼道遭遇丧尸概率+20%，楼梯间出入消耗大量体力。',
    storage: 80, safety: 55,
    facilities: ['卧室', '厨房', '卫生间', '电梯（已停）'],
    mods: { lootMultWeek1: 0.5, zombieChanceAfter7: 0.2, scavengeCostAfter7: 1 },
    startingStock: [{ itemId: 'water', qty: 3 }, { itemId: 'can', qty: 2 }, { itemId: 'flashlight', qty: 1 }, { itemId: 'battery', qty: 2 }]
  },
  {
    id: 'rv', name: '改装房车', emoji: '🚐',
    desc: '储物极低。移动后1天安全期；太阳能发电、冷凝水收集器，基础水电无忧；加油站驻扎汽油无限。但精神上限-20%，无法建造永久防御，安全度低易受损，关键设备损坏后果严重。',
    storage: 25, safety: 35,
    facilities: ['太阳能', '冷凝水收集器', '车载厨房'],
    mods: { spiritMaxMult: 0.8, vehicle: true, powerSource: true, waterSource: 'condenser', safeMove: true },
    startingStock: [{ itemId: 'water', qty: 2 }, { itemId: 'crackers', qty: 2 }, { itemId: 'knife', qty: 1 }]
  },
  {
    id: 'house', name: '独栋别墅', emoji: '🏠',
    desc: '储物高。自带车库/工具间，制作修理精力-1，有初始工具包；邻居房屋可搜刮。但防御/资源中等，易放松警惕，随机事件触发率高。',
    storage: 90, safety: 60,
    facilities: ['车库', '工具间', '厨房', '卫生间'],
    mods: { craftEnergy: -1, eventChance: 0.1, neighbor: true },
    startingStock: [{ itemId: 'water', qty: 3 }, { itemId: 'crackers', qty: 2 }, { itemId: 'knife', qty: 1 }, { itemId: 'board', qty: 2 }]
  },
  {
    id: 'dorm', name: '学生宿舍', emoji: '🏫',
    desc: '储物中。开局2名室友（小登3名），休息时室友可守夜/清理/制作；精神恢复+15%，安全度+10%；额外物资池+30~50%；室友可能拥有随机特长。但饥饿口渴消耗为独居2.5倍；公共水电中断后卫生间瘫痪、外出难度飙升；卫生下降快，疾病概率+20%；走廊遇丧尸概率+25%；室友有隐藏精神值，过低可能崩溃/抢物资。特色：卧谈会、值日表、离巢冲动。',
    storage: 50, safety: 60,
    facilities: ['宿舍床铺', '公共卫生间', '自习桌'],
    mods: { roommates: true, foodCost: 2.5, diseaseChance: 0.2, zombieChance: 0.25, spiritRecoveryMult: 0.15, safetyBonus: 10, lootMult: 0.4 },
    startingStock: [{ itemId: 'crackers', qty: 2 }, { itemId: 'water', qty: 2 }, { itemId: 'book', qty: 1 }]
  },
  {
    id: 'library', name: '图书馆', emoji: '📚',
    desc: '储物高（需清理）。阅读恢复精神，低精神时效果翻倍；书架桌椅可做路障，堵门时间减半效果加倍，基础安全度高。但搜刮生存物资概率-60%；精力恢复-25%，长期睡硬桌可能腰背酸痛（行动消耗+1）；无独立卫生间，卫生下降速度+50%。',
    storage: 80, safety: 68,
    facilities: ['书架', '桌椅', '自习区'],
    mods: { lootMult: -0.6, energyRecoveryMult: -0.25, hygieneRate: 1.5, backPain: true },
    startingStock: [{ itemId: 'book', qty: 3 }, { itemId: 'water', qty: 1 }, { itemId: 'crackers', qty: 1 }]
  },
  {
    id: 'outpost', name: '哨所', emoji: '🏰',
    desc: '储物高（军用）。安全度全开局最高，睡眠不受干扰，精力恢复+20%；开局1名队友，分担守夜/巡逻/维修。但幸存者访问事件概率+40%；不定期尸群过境，安全度临时暴跌，24-72小时无法外出；搜刮物资70%为武器/装备，生活物资仅30%。',
    storage: 100, safety: 85,
    facilities: ['军用床铺', '武器架', '瞭望塔'],
    mods: { energyRecoveryMult: 0.2, teammate: true, survivorEventChance: 0.4, weaponLoot: true },
    startingStock: [{ itemId: 'mre', qty: 4 }, { itemId: 'water', qty: 3 }, { itemId: 'bandage', qty: 2 }]
  },
  {
    id: 'parking', name: '地下停车场', emoji: '🅿️',
    desc: '储物极高。第一周内部搜刮不触发丧尸事件；每3天可指定一类物资定向搜刮，找到概率+35%。但幸存者事件概率+25%；无自然光，无光源时行动消耗翻倍，精神每天-3%；卫生下降速度+40%，传染病概率提高。',
    storage: 130, safety: 50,
    facilities: ['车位', '通风井', '配电间'],
    mods: { darkBase: true, spiritDrain: 3, hygieneRate: 1.4, diseaseChance: 0.15, survivorEventChance: 0.25 },
    startingStock: [{ itemId: 'water', qty: 3 }, { itemId: 'crackers', qty: 2 }, { itemId: 'battery', qty: 3 }, { itemId: 'flashlight', qty: 1 }]
  },
  {
    id: 'boat', name: '河畔船屋', emoji: '⛵',
    desc: '储物低。完全免疫丧尸直接攻击，安全度并列最高；精力恢复+30%，精神自然恢复+10%；每日可捕鱼获1-3份食物，水资源无限（需净化）。但原水需煮沸或过滤，每次净化消耗1行动轮；恶劣天气影响外出、睡眠、设备；去陆地需准备行动轮+大量精力划船，带回物资受容量限制。',
    storage: 30, safety: 80,
    facilities: ['船屋', '捕鱼点', '炉灶'],
    mods: { energyRecoveryMult: 0.3, spiritRecoveryMult: 0.1, waterSource: 'river', fish: true, immuneZombie: true },
    startingStock: [{ itemId: 'crackers', qty: 2 }, { itemId: 'lighter', qty: 1 }, { itemId: 'rope', qty: 1 }]
  },
  {
    id: 'supermarket', name: '大型超市仓库', emoji: '🏬',
    desc: '储物极高。初始食物、水、日用品极多，前2-3周基础生存物资几乎不缺；初始安全度高。但外部探索收获-70%；幸存者访问概率+60%，半数以上敌意，袭击概率+40%；被袭击且物资大量被掠后，精神每天-5%持续5天。',
    storage: 150, safety: 72,
    facilities: ['仓库货架', '冷库（已停）', '办公室'],
    mods: { lootMult: -0.7, survivorEventChance: 0.6, raidChance: 0.4, richStock: true },
    startingStock: [
      { itemId: 'water', qty: 10 }, { itemId: 'crackers', qty: 8 }, { itemId: 'can', qty: 6 },
      { itemId: 'candy', qty: 4 }, { itemId: 'bandage', qty: 2 }, { itemId: 'battery', qty: 4 }
    ]
  }
];

window.HOUSE_MAP = {};
window.HOUSES.forEach(function (h) { window.HOUSE_MAP[h.id] = h; });
