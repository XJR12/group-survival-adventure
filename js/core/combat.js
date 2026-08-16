// ============================================================
// 核心：统一检定系统（d100）与战斗结算
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};
  const DIFF = { simple: 75, normal: 60, hard: 45, extreme: 30 };

  Game.check = function (state, attrId, difficulty, opts) {
    opts = opts || {};
    const base = DIFF[difficulty] || 60;
    const attr = state.attrs[attrId] || 50;
    let target = base + Math.round((attr - 50) / 2) + Math.round(10 * Game.mod(state, 'luckBonus', 0));
    if (opts.social) target += Math.round(100 * Game.mod(state, 'socialBonus', 0));
    if (opts.combat) {
      target += Math.round(100 * Game.mod(state, 'combatBonus', 0));
      if (Game.mod(state, 'meleeDmg', 1) > 1) target += 15;
    }
    if (opts.stealth) target += Math.round(100 * Game.mod(state, 'stealthBonus', 0));
    if (opts.craft) target += Math.round(50 * (1 - Game.mod(state, 'craftSpeed', 0)));
    if (opts.escape) target += Math.round(100 * Game.mod(state, 'escapeBonus', 0));
    target += opts.mods || 0;
    target = Game.clamp(target, 5, 95);
    const roll = Game.rand(1, 100);
    const success = roll <= target;
    const degree = roll <= 5 ? 'crit' : (roll >= 96 ? 'fumble' : (success ? 'success' : 'fail'));
    return { success: success, roll: roll, target: target, degree: degree };
  };

  Game.encounterChance = function (state, zone) {
    let c = zone.risk * 7;
    c += Math.round(100 * Game.mod(state, 'zombieChance', 0));
    const h = Game.house(state);
    if (h.id === 'apartment' && state.day > 7) c += 20;
    if (h.id === 'dorm') c += 25;
    if (state.pet === 'dog_m') c = Math.round(c * 0.7);
    return Game.clamp(c, 0, 70);
  };

  // choice: fight / sneak / flee
  Game.resolveCombat = function (state, zone, choice, logs) {
    const energyCost = Math.max(0, 2 + Game.mod(state, 'combatEnergy', 0) + (state.pet === 'dog_l' ? -1 : 0)); // 大型犬协助战斗：精力-1
    state.attrs.energy = Game.clamp(state.attrs.energy - energyCost, 0, 100);
    let r;
    if (choice === 'sneak') {
      r = Game.check(state, 'energy', 'normal', { stealth: true });
      if (r.success) {
        logs.push({ text: '你屏息潜行，惊险地穿过了丧尸的视线。', cls: 'good' });
        return { success: true, loot: true };
      }
      logs.push({ text: '潜行失败，丧尸发现了你！', cls: 'bad' });
      choice = 'fight';
    }
    if (choice === 'flee') {
      r = Game.check(state, 'energy', 'simple', { escape: true });
      if (r.success) {
        logs.push({ text: '你转身就跑，甩掉了它们。', cls: 'good' });
        return { success: true, loot: false };
      }
      logs.push({ text: '逃跑失败，被迫迎战！', cls: 'bad' });
      choice = 'fight';
    }
    r = Game.check(state, 'health', 'normal', { combat: true });
    if (r.success) {
      logs.push({ text: r.degree === 'crit' ? '你大杀四方，干净利落地解决了战斗！' : '你击退了丧尸。', cls: 'good' });
      return { success: true, loot: true };
    }
    const dmg = 15 + Game.rand(0, 10);
    state.attrs.health = Game.clamp(state.attrs.health - dmg, 0, 100);
    state.attrs.spirit = Game.clamp(state.attrs.spirit - 5, 0, 100);
    logs.push({ text: '战斗失利，你受了重伤（健康-' + dmg + '）。', cls: 'bad' });
    return { success: false, loot: true };
  };

  // 搜刮掉落
  Game.scavengeLoot = function (state, zone, logs) {
    const h = Game.house(state);
    let mult = 1 + Game.mod(state, 'lootMult', 0);
    if (h.id === 'apartment' && state.day <= 7) mult += 0.5;
    if (state.characterId === 'zhubi') mult *= 0.9;
    if (zone.tags && zone.tags.indexOf('fish') >= 0) {
      const n = Math.max(1, Math.round(Game.rand(1, 2) * Game.mod(state, 'gatherMult', 1)));
      Game.addItem(state, 'crackers', n, 'backpack');
      logs.push({ text: '你在水边捕到了鱼，加工成食物 ×' + n + '。', cls: 'good' });
      return;
    }
    const table = zone.lootTable || [];
    const total = table.reduce(function (s, e) { return s + e.weight; }, 0);
    const r = Game.rand(1, total);
    let acc = 0, entry = null;
    for (let i = 0; i < table.length; i++) {
      acc += table[i].weight;
      if (r <= acc) { entry = table[i]; break; }
    }
    if (entry && entry.itemId !== 'nothing') {
      let qty = Math.max(0, Math.round(Game.rand(entry.min, entry.max) * mult));
      if (qty <= 0) {
        logs.push({ text: '这里被搜刮得很干净，一无所获。', cls: 'dim' });
      } else {
        if (state.characterId === 'zhubi' && (entry.itemId === 'game' || entry.itemId === 'battery')) qty += 1;
        if (entry.itemId === 'gas' && state.vehicle) {
          state.vehicle.gas = Math.min(100, state.vehicle.gas + 25 * qty);
          logs.push({ text: '你给车辆加了油（油量 ' + state.vehicle.gas + '/100）。', cls: 'good' });
        } else {
          if (Game.carryFree(state) <= 0) {
            logs.push({ text: '背包满了，只能眼睁睁看着物资留在这里……', cls: 'warn' });
          } else {
            Game.addItem(state, entry.itemId, qty, 'backpack');
            logs.push({ text: '你找到了 ' + Game.item(entry.itemId).name + ' ×' + qty + '。', cls: 'good' });
          }
        }
      }
    } else {
      logs.push({ text: '这里被搜刮得很干净，一无所获。', cls: 'dim' });
    }
    // 中型犬：嗅出隐藏物资
    if (state.pet === 'dog_m' && Math.random() < 0.25) {
      const hidden = Game.pick(['water', 'crackers', 'can', 'battery']);
      if (Game.carryFree(state) > 0) {
        Game.addItem(state, hidden, 1, 'backpack');
        logs.push({ text: '中型犬嗅出了藏起来的' + Game.item(hidden).name + '（获得×1）！', cls: 'good' });
      }
    }
    // 线索
    if (zone.tags && zone.tags.indexOf('clue') >= 0 && !state.flags.clue) {
      let chance = 0.08;
      if (Game.traitBool(state, 'foresight')) chance += 0.1;
      if (Math.random() < chance) {
        state.flags.clue = true;
        Game.addItem(state, 'clue_map', 1, 'backpack');
        logs.push({ text: '🗺️ 你在角落翻出一张泛黄的地图——安全区坐标？！', cls: 'good' });
      }
    }
    // 发现可修车辆
    if (!state.vehicle && (zone.id === 'residential' || zone.id === 'gas_station' || zone.id === 'parking_lot') && Math.random() < 0.15) {
      state.vehicle = { owned: true, repaired: false, gas: 0 };
      logs.push({ text: '🚗 你在废墟里发现一辆还能修的车！', cls: 'good' });
    }
    // 房车在加油站加满油
    if (state.houseId === 'rv' && zone.id === 'gas_station' && state.vehicle && state.vehicle.repaired) {
      state.vehicle.gas = 100;
      logs.push({ text: '房车在加油站把油加满了。', cls: 'good' });
    }
  };
})();
