// ============================================================
// 探索区域与掉落表：js/data/zones.js
// risk 越高越容易遭遇丧尸；cost 为额外精力消耗
// lootTable 按权重抽取；tags 用于特殊规则（clue 线索 / gas 汽油 / fish 钓鱼）
// ============================================================
window.ZONES = [
  { id: 'nearby', name: '同楼/邻居房屋', emoji: '🏘️', risk: 1, cost: 0, desc: '距离最近，风险低', tags: [], lootTable: [
    { itemId: 'water', weight: 20, min: 1, max: 2 }, { itemId: 'crackers', weight: 18, min: 1, max: 2 },
    { itemId: 'can', weight: 10, min: 1, max: 1 }, { itemId: 'battery', weight: 12, min: 1, max: 2 },
    { itemId: 'bandage', weight: 6, min: 1, max: 1 }, { itemId: 'book', weight: 8, min: 1, max: 1 },
    { itemId: 'board', weight: 8, min: 1, max: 2 }, { itemId: 'candy', weight: 8, min: 1, max: 2 },
    { itemId: 'nothing', weight: 10, min: 0, max: 0 }
  ] },
  { id: 'residential', name: '住宅区', emoji: '🏚️', risk: 2, cost: 1, desc: '普通民宅，物资中等', tags: ['clue'], lootTable: [
    { itemId: 'water', weight: 16, min: 1, max: 3 }, { itemId: 'crackers', weight: 14, min: 1, max: 2 },
    { itemId: 'can', weight: 10, min: 1, max: 2 }, { itemId: 'chocolate', weight: 8, min: 1, max: 1 },
    { itemId: 'bandage', weight: 6, min: 1, max: 1 }, { itemId: 'battery', weight: 10, min: 1, max: 2 },
    { itemId: 'knife', weight: 4, min: 1, max: 1 }, { itemId: 'book', weight: 8, min: 1, max: 1 },
    { itemId: 'board', weight: 8, min: 1, max: 2 }, { itemId: 'rope', weight: 4, min: 1, max: 1 },
    { itemId: 'nothing', weight: 12, min: 0, max: 0 }
  ] },
  { id: 'supermarket', name: '超市', emoji: '🛒', risk: 3, cost: 2, desc: '物资丰富但风险高', tags: ['clue'], lootTable: [
    { itemId: 'water', weight: 16, min: 1, max: 3 }, { itemId: 'crackers', weight: 12, min: 1, max: 3 },
    { itemId: 'can', weight: 12, min: 1, max: 2 }, { itemId: 'chocolate', weight: 8, min: 1, max: 2 },
    { itemId: 'sports', weight: 8, min: 1, max: 1 }, { itemId: 'candy', weight: 10, min: 1, max: 3 },
    { itemId: 'battery', weight: 10, min: 1, max: 2 }, { itemId: 'board', weight: 6, min: 1, max: 2 },
    { itemId: 'hotpot', weight: 4, min: 1, max: 1 }, { itemId: 'nothing', weight: 14, min: 0, max: 0 }
  ] },
  { id: 'pharmacy', name: '药店', emoji: '💊', risk: 3, cost: 2, desc: '医疗物资集中地', tags: ['clue'], lootTable: [
    { itemId: 'bandage', weight: 18, min: 1, max: 2 }, { itemId: 'disinfectant', weight: 14, min: 1, max: 2 },
    { itemId: 'antibiotics', weight: 10, min: 1, max: 1 }, { itemId: 'painkiller', weight: 10, min: 1, max: 2 },
    { itemId: 'vitamins', weight: 12, min: 1, max: 2 }, { itemId: 'medkit', weight: 6, min: 1, max: 1 },
    { itemId: 'herb', weight: 10, min: 1, max: 2 }, { itemId: 'psych_drug', weight: 6, min: 1, max: 1 },
    { itemId: 'nothing', weight: 14, min: 0, max: 0 }
  ] },
  { id: 'gas_station', name: '加油站', emoji: '⛽', risk: 3, cost: 2, desc: '汽油与补给', tags: ['gas'], lootTable: [
    { itemId: 'gas', weight: 20, min: 1, max: 2 }, { itemId: 'water', weight: 12, min: 1, max: 2 },
    { itemId: 'crackers', weight: 10, min: 1, max: 2 }, { itemId: 'chocolate', weight: 8, min: 1, max: 1 },
    { itemId: 'lighter', weight: 8, min: 1, max: 1 }, { itemId: 'battery', weight: 10, min: 1, max: 2 },
    { itemId: 'can', weight: 8, min: 1, max: 1 }, { itemId: 'nothing', weight: 24, min: 0, max: 0 }
  ] },
  { id: 'school', name: '学校', emoji: '🏫', risk: 2, cost: 1, desc: '书籍文具与零食', tags: ['clue', 'zhubi'], lootTable: [
    { itemId: 'book', weight: 18, min: 1, max: 2 }, { itemId: 'candy', weight: 14, min: 1, max: 3 },
    { itemId: 'crackers', weight: 10, min: 1, max: 2 }, { itemId: 'game', weight: 6, min: 1, max: 1 },
    { itemId: 'battery', weight: 14, min: 1, max: 2 }, { itemId: 'radio', weight: 5, min: 1, max: 1 },
    { itemId: 'diary', weight: 8, min: 1, max: 1 }, { itemId: 'nothing', weight: 25, min: 0, max: 0 }
  ] },
  { id: 'library2', name: '图书馆/书店', emoji: '📚', risk: 2, cost: 1, desc: '书籍天堂', tags: ['clue'], lootTable: [
    { itemId: 'book', weight: 26, min: 1, max: 3 }, { itemId: 'diary', weight: 12, min: 1, max: 1 },
    { itemId: 'water', weight: 8, min: 1, max: 1 }, { itemId: 'crackers', weight: 8, min: 1, max: 1 },
    { itemId: 'battery', weight: 10, min: 1, max: 2 }, { itemId: 'nothing', weight: 36, min: 0, max: 0 }
  ] },
  { id: 'waterside', name: '水边', emoji: '🏞️', risk: 2, cost: 1, desc: '可钓鱼、取水', tags: ['fish'], lootTable: [
    { itemId: 'dirty_water', weight: 20, min: 1, max: 2 }, { itemId: 'nothing', weight: 80, min: 0, max: 0 }
  ] },
  { id: 'parking_lot', name: '停车场内部', emoji: '🅿️', risk: 1, cost: 1, desc: '封闭空间，物资零散', tags: ['clue'], lootTable: [
    { itemId: 'water', weight: 14, min: 1, max: 2 }, { itemId: 'crackers', weight: 12, min: 1, max: 2 },
    { itemId: 'battery', weight: 12, min: 1, max: 2 }, { itemId: 'board', weight: 10, min: 1, max: 2 },
    { itemId: 'nails', weight: 10, min: 2, max: 4 }, { itemId: 'sheet', weight: 6, min: 1, max: 1 },
    { itemId: 'gas', weight: 8, min: 1, max: 1 }, { itemId: 'nothing', weight: 28, min: 0, max: 0 }
  ] }
];

window.ZONE_MAP = {};
window.ZONES.forEach(function (z) { window.ZONE_MAP[z.id] = z; });
