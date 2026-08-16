// ============================================================
// 自动模拟器（无 UI 冒烟测试）：node js/debug/sim.js [局数]
// 用法：node js/debug/sim.js 2
// ============================================================
global.window = global;
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const FILES = [
  'js/data/items.js', 'js/data/traits.js', 'js/data/characters.js', 'js/data/houses.js', 'js/data/zones.js', 'js/data/events.js',
  'js/core/state.js', 'js/core/save.js', 'js/core/combat.js', 'js/core/event.js', 'js/core/time.js', 'js/core/actions.js'
];
FILES.forEach(function (f) {
  const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
  eval(code);
});

global.localStorage = {
  _d: {},
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem: function (k, v) { this._d[k] = String(v); },
  removeItem: function (k) { delete this._d[k]; }
};

const N = Math.max(1, parseInt(process.argv[2] || '2', 10));

function shopBuy(state) {
  const list = [['water', 6], ['crackers', 6], ['bandage', 2], ['battery', 2]];
  list.forEach(function (pair) {
    const id = pair[0], qty = pair[1];
    const it = Game.item(id);
    const price = Math.round(it.value * 2 * (1 - Game.mod(state, 'tradeDiscount', 0)));
    for (let i = 0; i < qty; i++) {
      if (state.funds < price) break;
      if (Game.storageUsed(state) + it.size > Game.storageCapacity(state)) break;
      state.funds -= price;
      Game.addItem(state, id, 1, 'storage');
    }
  });
}

function pickEventOption(state) {
  const pe = state.pendingEvent;
  const ev = pe._ev;
  const DIFF = { simple: 75, normal: 60, hard: 45, extreme: 30 };
  let best = -1, bestScore = -Infinity;
  for (let i = 0; i < ev.options.length; i++) {
    const o = ev.options[i];
    if (o.needs && !o.needs(state)) continue;
    let score = 0;
    if (o.check) {
      const base = DIFF[o.check.difficulty] || 60;
      const attr = state.attrs[o.check.attr || 'spirit'] || 50;
      score = (base + Math.round((attr - 50) / 2) + 10 * Game.mod(state, 'luckBonus', 0)) / 100;
    } else {
      (o.effects || []).forEach(function (ef) {
        if (ef.op === 'attr') score += (ef.val || 0) / 100;
        if (ef.op === 'item') score += 0.15;
        if (ef.op === 'funds') score += 0.05;
        if (ef.op === 'ending') score -= 10;
        if (ef.op === 'lose_item') score -= 0.3;
      });
    }
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return best >= 0 ? best : 0;
}

function bestItem(state, category, key, skipFn) {
  const arr = state.backpack.concat(state.storage).filter(function (i) {
    const it = Game.item(i.itemId);
    return it && it.category === category && i.qty > 0 && (!skipFn || !skipFn(it));
  });
  let best = null, bestV = -Infinity;
  arr.forEach(function (i) {
    const it = Game.item(i.itemId);
    const v = (it.effects && it.effects[key]) || 0;
    if (v > bestV) { bestV = v; best = i.itemId; }
  });
  return best;
}

function runGame() {
  const ch = Game.pick(window.CHARACTERS);
  const tr = Game.rollTrait(false);
  const house = Game.rollHouse(ch.id);
  const state = Game.createState(ch.id, tr.id, house.id);
  shopBuy(state);
  state.logs = [{ text: '模拟开始：' + ch.name + ' / ' + tr.name + ' / ' + house.name, cls: 'dim' }];
  let guard = 0;
  while (!state.ending && guard++ < 600) {
    if (state.pendingRescue) {
      state.pendingRescue = false;
      if (Math.random() < 0.5) {
        state.ending = { id: 'rescue', cause: '迟来的救援' };
      } else {
        state.flags.refusedRescue = true;
        state.flags.wasteland = true;
        state.logs.push({ text: '模拟选择留下（进入废土余生线）', cls: 'dim' });
      }
      continue;
    }
    if (state.pendingEvent) {
      const idx = pickEventOption(state);
      const logs = [];
      Game.resolveEventOption(state, idx, logs);
      state.logs = state.logs.concat(logs);
      continue;
    }
    if (state.pendingCombat) {
      const z = state.pendingCombat.zoneId;
      const choice = Math.random() < 0.4 ? 'fight' : (Math.random() < 0.5 ? 'sneak' : 'flee');
      const r = Game.doAction(state, 'combat', { zoneId: z, choice: choice });
      state.logs = state.logs.concat(r.logs);
      continue;
    }
    if (Game.canFlee(state)) {
      const r = Game.doAction(state, 'flee_city', {});
      state.logs = state.logs.concat(r.logs);
      continue;
    }
    let chosen = null;
    if (state.attrs.energy < 15) {
      chosen = { id: 'rest' };
    } else if (state.attrs.hunger < 60) {
      const it = bestItem(state, 'food', 'hunger', function (x) { return x.kind === 'expired'; });
      if (it) chosen = { id: 'use_item', itemId: it };
    } else if (state.attrs.thirst < 60) {
      const it = bestItem(state, 'drink', 'thirst');
      if (it) chosen = { id: 'use_item', itemId: it };
    } else if (state.attrs.spirit < 35 && Game.hasItem(state, 'book')) {
      chosen = { id: 'read' };
    } else {
      const z = Game.pick(window.ZONES).id;
      chosen = { id: 'scavenge', zoneId: z };
    }
    if (!chosen) chosen = { id: 'rest' };
    const r = Game.doAction(state, chosen.id, chosen.zoneId ? { zoneId: chosen.zoneId } : { itemId: chosen.itemId });
    state.logs = state.logs.concat(r.logs);
  }
  const end = Game.checkEnding(state) || { id: guard >= 600 ? 'timeout' : 'unknown', cause: '' };
  return {
    days: state.day, ending: end.id, cause: end.cause || '',
    char: state.characterId, trait: state.traitId, house: state.houseId,
    hp: Math.round(state.attrs.health), spirit: Math.round(state.attrs.spirit), funds: state.funds
  };
}

const results = [];
for (let i = 1; i <= N; i++) {
  const r = runGame();
  results.push(r);
  console.log('局' + i + ': ' + r.char + '/' + r.trait + '/' + r.house + ' → ' + r.ending + '（' + r.cause + '）存活' + r.days + '天');
}
const byEnd = {};
results.forEach(function (r) { byEnd[r.ending] = (byEnd[r.ending] || 0) + 1; });
console.log('---');
console.log('结局分布:', JSON.stringify(byEnd));
console.log('平均存活天数:', (results.reduce(function (s, r) { return s + r.days; }, 0) / results.length).toFixed(1));
console.log('冒烟测试通过：' + N + ' 局完成，无崩溃。');
