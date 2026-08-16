// 结局验证（开发用）：node js/debug/ending_test.js
global.window = global;
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const FILES = [
  'js/data/items.js', 'js/data/traits.js', 'js/data/characters.js', 'js/data/houses.js', 'js/data/zones.js', 'js/data/events.js',
  'js/core/state.js', 'js/core/save.js', 'js/core/combat.js', 'js/core/event.js', 'js/core/time.js', 'js/core/actions.js'
];
FILES.forEach(function (f) { eval(fs.readFileSync(path.join(ROOT, f), 'utf8')); });
global.localStorage = {
  _d: {},
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem: function (k, v) { this._d[k] = String(v); },
  removeItem: function (k) { delete this._d[k]; }
};

function godMode() {
  const st = Game.createState('ice', 'lucky', 'house');
  st.attrs.hunger = 100; st.attrs.thirst = 100; st.attrs.health = 100;
  st.attrs.spirit = 100; st.attrs.energy = 100; st.attrs.safety = 100;
  st.funds = 999999;
  for (let i = 0; i < 80; i++) {
    Game.addItem(st, 'water', 1, 'storage');
    Game.addItem(st, 'crackers', 1, 'storage');
    Game.addItem(st, 'can', 1, 'storage');
  }
  for (let i = 0; i < 20; i++) {
    Game.addItem(st, 'medkit', 1, 'storage');
    Game.addItem(st, 'alarm', 1, 'storage');
    Game.addItem(st, 'battery', 1, 'storage');
  }
  return st;
}

function loop(st, onRescue, maxDays) {
  let guard = 0;
  while (!st.ending && st.day < maxDays && guard++ < 2000) {
    if (st.pendingRescue) { st.pendingRescue = false; onRescue(st); continue; }
    if (st.pendingEvent) { const logs = []; Game.resolveEventOption(st, 0, logs); continue; }
    if (st.pendingCombat) { Game.doAction(st, 'combat', { zoneId: st.pendingCombat.zoneId, choice: 'flee' }); continue; }
    if (st.attrs.hunger < 60) { Game.doAction(st, 'use_item', { itemId: 'can' }); continue; }
    if (st.attrs.thirst < 60) { Game.doAction(st, 'use_item', { itemId: 'water' }); continue; }
    if (st.attrs.health < 60) { Game.doAction(st, 'use_item', { itemId: 'medkit' }); continue; }
    Game.doAction(st, 'sleep', {});
  }
  return Game.checkEnding(st) || { id: 'none', cause: '未触发' };
}

// 线1：第30天选择上车 → 迟来的救援
const s1 = godMode();
const e1 = loop(s1, function (st) { st.ending = { id: 'rescue', cause: '迟来的救援' }; }, 999);
console.log('结局2[迟来的救援]:', e1.id === 'rescue' && s1.day === 30 ? '✓ 第30天触发并通关' : '✗ day=' + s1.day + ' end=' + JSON.stringify(e1));

// 线2：第30天拒绝救援 → 废土余生（第42天）
const s2 = godMode();
const e2 = loop(s2, function (st) {
  st.flags.refusedRescue = true;
  st.flags.wasteland = true;
}, 999);
console.log('结局3[废土余生]:', e2.id === 'wasteland' && s2.day === 42 ? '✓ 第42天触发通关' : '✗ day=' + s2.day + ' end=' + JSON.stringify(e2));

// 线3：30天内集齐线索+车辆+汽油 → 逃出生天
let escaped = false;
for (let i = 0; i < 20 && !escaped; i++) {
  const st = godMode();
  st.flags.clue = true;
  st.vehicle = { owned: true, repaired: true, gas: 100 };
  st.attrs.health = 100; st.attrs.energy = 100; st.attrs.spirit = 100;
  Game.doAction(st, 'flee_city', {});
  if (st.ending && st.ending.id === 'escape') escaped = true;
}
console.log('结局4[逃出生天]:', escaped ? '✓ 连过3检定通关' : '✗ 20次尝试均未通过检定');

// 线4：死亡判定
const s4 = godMode();
s4.attrs.health = 0;
console.log('结局1[死亡]:', Game.checkEnding(s4).id === 'death' ? '✓ 健康归零判定生效' : '✗');
