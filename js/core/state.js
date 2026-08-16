// ============================================================
// 核心：游戏状态与工具函数
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};

  // ---------- 基础工具 ----------
  Game.rand = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  Game.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  Game.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  Game.item = function (id) { return window.ITEM_MAP[id]; };
  Game.trait = function (id) { return window.TRAIT_MAP[id]; };
  Game.character = function (id) { return window.CHARACTER_MAP[id]; };
  Game.house = function (s) { return typeof s === 'string' ? window.HOUSE_MAP[s] : window.HOUSE_MAP[s.houseId]; };
  Game.zone = function (id) { return window.ZONE_MAP[id]; };
  Game.event = function (id) { return window.EVENTS.find(function (e) { return e.id === id; }); };

  // ---------- 修正器 ----------
  Game.mod = function (state, key, def) {
    let v = def || 0;
    const t = Game.trait(state.traitId);
    const h = Game.house(state);
    const c = Game.character(state.characterId);
    if (t && t.effects && typeof t.effects[key] === 'number') v += t.effects[key];
    if (h && h.mods && typeof h.mods[key] === 'number') v += h.mods[key];
    if (c && c.mods && typeof c.mods[key] === 'number') v += c.mods[key];
    if (state.extraMods && typeof state.extraMods[key] === 'number') v += state.extraMods[key];
    return v;
  };
  Game.traitBool = function (state, key) {
    const t = Game.trait(state.traitId);
    return !!(t && t.effects && t.effects[key]);
  };
  Game.maxAttr = function (state, attr) {
    if (attr === 'spirit') return Math.round(100 * (1 + Game.mod(state, 'spiritMaxMult', 0)));
    return 100;
  };
  // 照片被动：携带时每日精神自然下降减缓 10%（怀旧词条翻倍）
  Game.spiritDecayMult = function (state) {
    if (!Game.hasItem(state, 'photo')) return 1;
    const m = Game.mod(state, 'photoMult', 1);
    return Math.max(0.5, 1 - 0.1 * m);
  };

  // ---------- 物品工具 ----------
  Game.hasItem = function (state, id, where) {
    const arr = where === 'storage' ? state.storage : state.backpack;
    return arr.some(function (i) { return i.itemId === id && i.qty > 0; });
  };
  Game.countItem = function (state, id, where) {
    const arr = where === 'storage' ? state.storage : state.backpack;
    const f = arr.find(function (i) { return i.itemId === id; });
    return f ? f.qty : 0;
  };
  Game.addItem = function (state, id, qty, where) {
    qty = qty || 1;
    where = where || 'storage';
    const arr = where === 'storage' ? state.storage : state.backpack;
    const it = Game.item(id);
    const f = arr.find(function (i) { return i.itemId === id && i.quality === false; });
    if (f) f.qty += qty; else arr.push({ itemId: id, qty: qty, quality: false });
    if (it && it.kind === 'clue') state.flags.clue = true;
  };
  Game.removeItem = function (state, id, qty, where) {
    qty = qty || 1;
    where = where || 'backpack';
    const arr = where === 'storage' ? state.storage : state.backpack;
    const f = arr.find(function (i) { return i.itemId === id; });
    if (!f) return false;
    f.qty -= qty;
    if (f.qty <= 0) arr.splice(arr.indexOf(f), 1);
    return true;
  };
  Game.loseRandomItem = function (state, category, qty, where) {
    where = where || 'backpack';
    let arr = where === 'storage' ? state.storage : state.backpack;
    arr = arr.filter(function (i) {
      const it = Game.item(i.itemId);
      return it && (!category || it.category === category);
    });
    for (let n = 0; n < qty && arr.length; n++) {
      const i = Game.pick(arr);
      i.qty--;
      if (i.qty <= 0) { arr.splice(arr.indexOf(i), 1); state[where === 'storage' ? 'storage' : 'backpack'].splice(state[where === 'storage' ? 'storage' : 'backpack'].indexOf(i), 1); }
    }
  };
  Game.carryCapacity = function (state) {
    let cap = 10;
    if (Game.hasItem(state, 'backpack')) cap += 5;
    cap = Math.round(cap * (1 + Game.mod(state, 'carryMult', 0)));
    return cap;
  };
  Game.storageCapacity = function (state) {
    return Math.round(Game.house(state).storage * (1 + Game.mod(state, 'storageMult', 0)));
  };
  Game.carriedSize = function (state) {
    return state.backpack.reduce(function (s, i) { return s + (Game.item(i.itemId) ? Game.item(i.itemId).size * i.qty : 0); }, 0);
  };
  Game.storageUsed = function (state) {
    return state.storage.reduce(function (s, i) { return s + (Game.item(i.itemId) ? Game.item(i.itemId).size * i.qty : 0); }, 0);
  };
  Game.carryFree = function (state) { return Game.carryCapacity(state) - Game.carriedSize(state); };

  // ---------- 词条抽取 ----------
  Game.rollTrait = function (forceNonDoom) {
    const rarities = [];
    [{ k: 'legendary', n: 1 }, { k: 'epic', n: 4 }, { k: 'rare', n: 15 }, { k: 'common', n: 70 }, { k: 'doom', n: 10 }].forEach(function (r) {
      for (let i = 0; i < r.n; i++) rarities.push(r.k);
    });
    let rarity = Game.pick(rarities);
    if (forceNonDoom && rarity === 'doom') rarity = Game.pick(rarities.filter(function (r) { return r !== 'doom'; }));
    const pool = window.TRAITS.filter(function (t) { return t.rarity === rarity; });
    return Game.pick(pool);
  };
  Game.rollHouse = function (characterId) {
    const ch = Game.character(characterId);
    if (ch && ch.houseLock) return window.HOUSE_MAP[ch.houseLock];
    return Game.pick(window.HOUSES);
  };

  // ---------- 新建游戏 ----------
  Game.createState = function (characterId, traitId, houseId) {
    const ch = Game.character(characterId);
    const h = Game.house(houseId);
    const tr = Game.trait(traitId);
    let funds = Math.round(1000 * (ch.fundsMult || 1));
    if (tr && tr.special === 'windfall') funds = 5000000;

    const state = {
      schemaVersion: 1,
      characterId: characterId, traitId: traitId, houseId: houseId,
      day: 1, roundInDay: 0, actionsLeft: 3,
      attrs: { spirit: 100, hunger: 100, thirst: 100, health: 100, energy: 100, safety: h.safety },
      funds: funds,
      backpack: [], storage: [],
      pet: null, vehicle: null, girlfriend: null, roommates: null, teammate: null,
      flags: {}, status: { disease: false, infected: false, alcohol: 0, smoke: 0, alcoholDep: false, smokeAddict: false, lastGameDay: 1, lastSweetDay: 1 },
      ending: null, logs: [], pendingEvent: null, pendingRescue: false,
      extraMods: {}
    };
    state.actionsLeft = Math.max(1, 3 + Game.mod(state, 'day1Actions', 0));

    // 开局自带物资
    (h.startingStock || []).forEach(function (s) { Game.addItem(state, s.itemId, s.qty, 'storage'); });
    const sw = Game.mod(state, 'startWater', 0);
    if (sw > 0) Game.addItem(state, 'water', Math.round(sw), 'storage');

    // 角色特殊开局
    if (ch.girlfriend) state.girlfriend = { mood: 60 };
    if (h.mods && h.mods.roommates) state.roommates = { count: ch.roommates || 2, mood: 70 };
    if (h.mods && h.mods.teammate) state.teammate = true;
    if (h.mods && h.mods.vehicle) state.vehicle = { owned: true, repaired: true, gas: 50 };
    state.flags.lastContactDay = 1;
    return state;
  };

  // ---------- 结局判定 ----------
  Game.checkEnding = function (state) {
    const a = state.attrs;
    if (state.ending) return state.ending;
    if (state.characterId === 'xiangzi' && state.flags.richKilled && state.flags.yangKilled && state.flags.iceKilled && state.flags.aimaKilled) {
      return { id: 'xiangzi_mad', cause: '疯魔' };
    }
    if (a.health <= 0) {
      let cause = '伤势过重';
      if (a.hunger <= 0) cause = '饥饿而死';
      else if (a.thirst <= 0) cause = '渴死';
      else if (state.status.disease) cause = '病逝';
      else if (state.status.infected) cause = '感染恶化';
      return { id: 'death', cause: cause };
    }
    if (a.spirit <= 0) return { id: 'death', cause: '精神崩溃' };
    if (a.safety <= 0) return { id: 'death', cause: '基地沦陷' };
    if (state.flags.refusedRescue && state.day >= 42) return { id: 'wasteland', cause: '废土余生' };
    return null;
  };

  // 距上次与活人接触的天数（大别墅孤独事件）
  Game.daysNoContact = function (state) {
    return Math.max(0, state.day - (state.flags.lastContactDay || state.day));
  };
  Game.recordContact = function (state) { state.flags.lastContactDay = state.day; };
})();
