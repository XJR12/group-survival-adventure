// ============================================================
// 核心：行动系统（所有玩家可执行操作）
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};

  Game.actionCost = function (state, base) {
    let c = base;
    const round = state.roundInDay + 1;
    if (round === 3) c += Game.mod(state, 'nightEnergy', 0);
    if (state.status.coffeeNext) { c -= 1; state.status.coffeeNext = false; }
    // 旧伤复发：当天一个行动轮额外消耗 1 精力；止痛药可无视一天
    if (state.flags.oldWoundToday && !state.flags.oldWoundUsed && state.flags.ignoreOldWound !== state.day) { c += 1; state.flags.oldWoundUsed = true; }
    // 图书馆·硬桌腰背：当天一个行动轮额外消耗 1 精力
    if (state.flags.backPainToday && !state.flags.backPainUsed) { c += 1; state.flags.backPainUsed = true; }
    return Math.max(0, c);
  };

  Game.spendEnergy = function (state, cost, logs) {
    state.attrs.energy = Game.clamp(state.attrs.energy - cost, 0, 100);
    if (cost > 0) logs.push({ text: '精力 -' + cost, cls: 'dim' });
  };

  // 物品是否可直接使用
  Game.itemUsable = function (state, item) {
    if (!item) return false;
    if (item.category === 'food' || item.category === 'drink') return true;
    if (item.category === 'medical') return true;
    if (item.category === 'pet') return !state.pet;
    if (item.kind === 'build' || item.kind === 'alarm') return true;
    if (item.kind === 'gas') return !!(state.vehicle && state.vehicle.repaired && state.vehicle.gas < 100);
    if (item.id === 'book') return true;
    if (item.id === 'game') return Game.hasItem(state, 'battery');
    if (item.id === 'cigarette') return true;
    if (item.id === 'diary') return true;
    if (item.id === 'psych_drug') return true;
    return false;
  };

  Game.findItem = function (state, itemId) {
    let f = state.backpack.find(function (i) { return i.itemId === itemId; });
    if (f) return { f: f, where: 'backpack' };
    f = state.storage.find(function (i) { return i.itemId === itemId; });
    if (f) return { f: f, where: 'storage' };
    return null;
  };

  Game.useItem = function (state, itemId, logs) {
    const found = Game.findItem(state, itemId);
    if (!found) { logs.push({ text: '没有这个物品。', cls: 'warn' }); return; }
    const item = Game.item(itemId);
    if (!Game.itemUsable(state, item)) { logs.push({ text: item.name + ' 不能直接使用。', cls: 'warn' }); return; }
    const where = found.where;
    const quality = found.f.quality;
    const qMult = quality ? 1.2 : 1;

    // 消耗品
    const consumable = item.category === 'food' || item.category === 'drink' || item.category === 'medical' ||
      item.kind === 'build' || item.kind === 'alarm' || item.id === 'cigarette' || item.kind === 'gas' || item.category === 'pet';

    // 特殊处理
    if (item.kind === 'expired' && !Game.traitBool(state, 'ironStomach') && Math.random() < 0.3) {
      state.attrs.health = Game.clamp(state.attrs.health - 10, 0, 100);
      logs.push({ text: '过期食品让你食物中毒了（健康-10）！', cls: 'bad' });
    }
    // 脏水：40% 腹泻（铁胃可免疫）
    if (item.kind === 'unclean' && !Game.traitBool(state, 'ironStomach') && Math.random() < 0.4) {
      state.attrs.health = Game.clamp(state.attrs.health - 5, 0, 100);
      state.attrs.energy = Game.clamp(state.attrs.energy - 10, 0, 100);
      logs.push({ text: '不干净的水让你腹泻不止（健康-5，精力-10）！', cls: 'bad' });
    }
    if (item.id === 'candy' || item.id === 'chocolate') state.status.lastSweetDay = state.day;
    if (item.id === 'game') {
      state.status.lastGameDay = state.day;
      if (state.characterId === 'zhubi') logs.push({ text: '电子薄荷：打游戏让你无比满足！', cls: 'good' });
    }
    if (item.id === 'coffee') { state.status.coffeeNext = true; logs.push({ text: '咖啡因生效：下次行动精力消耗-1。', cls: 'good' }); }
    if (item.id === 'alcohol') {
      state.status.alcohol = (state.status.alcohol || 0) + 1;
      if (state.status.alcohol >= 3) { state.status.alcoholDep = true; logs.push({ text: '连喝三天酒，你开始离不开它了……', cls: 'bad' }); }
    }
    if (item.id === 'cigarette' && Math.random() < 0.2) { state.status.smokeAddict = true; logs.push({ text: '你发现自己已经戒不掉烟了。', cls: 'warn' }); }
    if (item.id === 'painkiller') state.flags.ignoreOldWound = state.day;
    if (item.id === 'vitamins') state.flags.diseaseResistDay = state.day;
    if (item.id === 'psych_drug') { state.status.halfDay = true; logs.push({ text: '药劲上来，你昏昏欲睡……', cls: 'dim' }); }
    if (item.kind === 'heal' && item.cureInfection && state.status.infected) {
      state.status.infected = false;
      logs.push({ text: '感染被治愈了！', cls: 'good' });
    }
    if (item.kind === 'heal' && state.status.disease) {
      state.status.disease = false;
      logs.push({ text: '病情缓解了。', cls: 'good' });
    }
    if (item.kind === 'build' || item.kind === 'alarm') {
      state.attrs.safety = Game.clamp(state.attrs.safety + (item.safetyAdd || 0), 0, 100);
      logs.push({ text: '你加固了防御（安全度+' + (item.safetyAdd || 0) + '）。', cls: 'good' });
    }
    if (item.kind === 'gas' && state.vehicle) {
      const add = Math.min(25, 100 - state.vehicle.gas);
      state.vehicle.gas += add;
      logs.push({ text: '车辆油量 +' + add + '（' + state.vehicle.gas + '/100）。', cls: 'good' });
    }
    if (item.category === 'pet') {
      state.pet = item.id;
      logs.push({ text: item.name + '加入了你的队伍。', cls: 'good' });
    }
    if (item.kind === 'read' || item.id === 'book') {
      const r = Math.round(15 * (1 + Game.mod(state, 'readBonus', 0)));
      state.attrs.spirit = Game.clamp(state.attrs.spirit + r, 0, Game.maxAttr(state, 'spirit'));
      logs.push({ text: '你读了一会儿书（精神+' + r + '）。', cls: 'good' });
      if (Math.random() < 0.12 && (Game.traitBool(state, 'paperStack') || Game.traitBool(state, 'bookworm'))) {
        state.attrs.spirit = Game.clamp(state.attrs.spirit + 5, 0, 100);
        logs.push({ text: '📝 你在书页夹层里发现了一页手记（精神+5）。', cls: 'good' });
      }
    }
    if (item.id === 'game') {
      let g = 25;
      if (state.characterId === 'zhubi') g = Math.round(g * 1.4);
      g = Math.round(g * (1 + Game.mod(state, 'entBonus', 0)));
      state.attrs.spirit = Game.clamp(state.attrs.spirit + g, 0, Game.maxAttr(state, 'spirit'));
      logs.push({ text: '你打了一局游戏（精神+' + g + '）。', cls: 'good' });
      if (Game.hasItem(state, 'battery', 'backpack')) Game.removeItem(state, 'battery', 1, 'backpack');
      else Game.removeItem(state, 'battery', 1, 'storage');
    }
    if (item.id === 'diary') {
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 10, 0, 100);
      logs.push({ text: '你写下今天的经历，心里平静了一些（精神+10）。', cls: 'good' });
    }

    // 属性效果
    if (item.effects) {
      let mult = 1;
      if (item.category === 'food' && item.effects.hunger) mult *= (1 + Game.mod(state, 'foodMult', 0));
      if (item.category === 'drink' && item.effects.thirst) mult *= (1 + Game.mod(state, 'drinkMult', 0));
      if (item.kind === 'heal') mult *= (1 + Game.mod(state, 'healMult', 0));
      Object.keys(item.effects).forEach(function (k) {
        let v = Math.round(item.effects[k] * qMult * mult);
        if (k === 'spirit') {
          const max = Game.maxAttr(state, 'spirit');
          state.attrs.spirit = Game.clamp(state.attrs.spirit + v, 0, max);
        } else {
          state.attrs[k] = Game.clamp((state.attrs[k] || 0) + v, 0, 100);
        }
        if (v !== 0) logs.push({ text: Game.attrName(k) + (v > 0 ? '+' : '') + v, cls: v > 0 ? 'good' : 'bad' });
      });
    }
    logs.push({ text: '使用了 ' + (quality ? '优质·' : '') + item.name + '。', cls: 'info' });

    // 消耗
    if (consumable) {
      const medkitFree = item.id === 'medkit' && Game.traitBool(state, 'noMedkit');
      if (!medkitFree) Game.removeItem(state, itemId, 1, where);
      else logs.push({ text: '战地医术：急救包没有消耗！', cls: 'good' });
    }
  };

  Game.canFlee = function (state) {
    return !!(state.flags.clue && state.vehicle && state.vehicle.owned && state.vehicle.repaired && state.vehicle.gas >= 100);
  };

  // ---------- 可用行动列表 ----------
  Game.availableActions = function (state) {
    const acts = [];
    const h = Game.house(state);
    const energy = state.attrs.energy;
    const food = state.backpack.concat(state.storage).filter(function (i) { return Game.item(i.itemId).category === 'food' && i.qty > 0; });
    const drink = state.backpack.concat(state.storage).filter(function (i) { return Game.item(i.itemId).category === 'drink' && i.qty > 0; });
    const usable = state.backpack.concat(state.storage).filter(function (i) { return i.qty > 0 && Game.itemUsable(state, Game.item(i.itemId)); });
    acts.push({ id: 'rest', label: '😌 休息（恢复精力）', cost: 0, risk: '' });
    acts.push({ id: 'scavenge', label: '🧭 外出搜刮', cost: '精力 1+' + (1 + Game.mod(state, 'scavengeCost', 0) + Game.mod(state, 'scavengeEnergy', 0)), risk: '可能遭遇丧尸', disabled: energy < 2 });
    // 独立进食/饮水按钮暂时注释，统一走“使用物品”
    // if (food.length) acts.push({ id: 'use_food', label: '🍽️ 进食', cost: '', risk: '', params: { category: 'food' } });
    // if (drink.length) acts.push({ id: 'use_drink', label: '💧 饮水', cost: '', risk: '', params: { category: 'drink' } });
    if (usable.length) acts.push({ id: 'open_bag', label: '🎒 使用物品', cost: '', risk: '' });
    if (Game.hasItem(state, 'book')) acts.push({ id: 'read', label: '📖 阅读', cost: '', risk: '' });
    if (Game.hasItem(state, 'game') && Game.hasItem(state, 'battery')) acts.push({ id: 'play', label: '🎮 打游戏', cost: '电池', risk: '' });
    if ((h.mods && (h.mods.waterSource === 'river' || h.mods.waterSource === 'condenser')) || state.houseId === 'boat') acts.push({ id: 'purify', label: '🫖 净化/取水', cost: '耗一行动轮', risk: '' });
    if (h.mods && h.mods.fish) acts.push({ id: 'fish', label: '🎣 捕鱼', cost: '耗一行动轮+精力2', risk: '' });
    if (state.vehicle && !state.vehicle.repaired) acts.push({ id: 'repair_vehicle', label: '🔧 修理车辆', cost: '耗一行动轮+精力2', risk: '检定失败' });
    if (state.vehicle && state.vehicle.repaired && state.vehicle.gas < 100 && Game.countItem(state, 'gas', 'storage') + Game.countItem(state, 'gas', 'backpack') > 0) acts.push({ id: 'fill_gas', label: '⛽ 给车加油', cost: '', risk: '' });
    if (state.girlfriend) acts.push({ id: 'interact_gf', label: '💑 陪女友', cost: '精力1', risk: '', disabled: energy < 1 });
    if (state.roommates) acts.push({ id: 'interact_room', label: '👥 和室友相处', cost: '精力1', risk: '', disabled: energy < 1 });
    acts.push({ id: 'watch', label: '🛡️ 安排守夜', cost: '耗一行动轮', risk: '', disabled: state.actionsLeft <= 1 ? false : false });
    acts.push({ id: 'sleep', label: '🌙 睡觉（结束今天）', cost: '按一轮结算', risk: '' });
    if (Game.canFlee(state)) acts.push({ id: 'flee_city', label: '🚗 驱车逃离城市！', cost: '耗一行动轮', risk: '连过3次高危检定' });
    return acts;
  };

  // ---------- 执行行动 ----------
  Game.doAction = function (state, actionId, params) {
    params = params || {};
    state.flags.lastAction = actionId;
    const logs = [];
    const h = Game.house(state);
    const actionsLeftBefore = state.actionsLeft;
    let ended = false;

    if (actionId === 'rest') {
      const rec = 30 + Game.mod(state, 'morningEnergy', 0);
      state.attrs.energy = Game.clamp(state.attrs.energy + rec, 0, 100);
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 3, 0, Game.maxAttr(state, 'spirit'));
      logs.push({ text: '你坐下来休息了一会儿（精力+' + rec + '，精神+3）。', cls: 'good' });
      Game.endRound(state, logs);
    }
    else if (actionId === 'use_item' || actionId === 'use_food' || actionId === 'use_drink') {
      Game.useItem(state, params.itemId, logs);
    }
    else if (actionId === 'read') {
      Game.useItem(state, 'book', logs);
    }
    else if (actionId === 'play') {
      Game.useItem(state, 'game', logs);
    }
    else if (actionId === 'scavenge') {
      const zone = Game.zone(params.zoneId);
      if (!zone) { logs.push({ text: '请先选择要搜索的区域。', cls: 'warn' }); return { logs: logs, ended: false }; }
      const lostTrip = Game.traitBool(state, 'lost') && !Game.traitBool(state, 'senseDir');
      let cost = 1 + zone.cost + Game.mod(state, 'scavengeCost', 0) + Game.mod(state, 'scavengeEnergy', 0);
      cost = Game.actionCost(state, cost);
      const typhoon = !!(state.flags.typhoon && state.day <= (state.flags.typhoonEndDay || 0));
      if (typhoon) {
        if (state.attrs.energy < cost + 6) { logs.push({ text: '台风天体力消耗太大，无法出发。', cls: 'warn' }); return { logs: logs, ended: false }; }
        state.attrs.energy = Game.clamp(state.attrs.energy - 6, 0, 100);
        state.attrs.health = Game.clamp(state.attrs.health - 6, 0, 100);
        logs.push({ text: '台风天外出：狂风骤雨，体力流失严重（精力-6，健康-6）。', cls: 'bad' });
      }
      if (state.attrs.energy < cost) { logs.push({ text: '精力不足，无法出发。', cls: 'warn' }); return { logs: logs, ended: false }; }
      Game.spendEnergy(state, cost, logs);
      logs.push({ text: '你前往' + zone.name + '……', cls: 'info' });
      // 健忘
      if (Game.traitBool(state, 'forgetful') && Math.random() < 0.1 && state.backpack.length) {
        const i = Game.pick(state.backpack);
        i.qty--;
        if (i.qty <= 0) state.backpack.splice(state.backpack.indexOf(i), 1);
        logs.push({ text: '健忘：出门才发现忘了带' + Game.item(i.itemId).name + '！', cls: 'bad' });
      }
      if (Math.random() * 100 < Game.encounterChance(state, zone)) {
        state.pendingCombat = { zoneId: zone.id };
        logs.push({ text: '🧟 你在' + zone.name + '遭遇了丧尸！', cls: 'bad' });
        Game.autoSave(state);
        return { logs: logs, ended: false, combat: true };
      }
      Game.scavengeLoot(state, zone, logs);
      if (lostTrip) {
        state.attrs.energy = Game.clamp(state.attrs.energy - 1, 0, 100);
        logs.push({ text: '路痴：回程绕了远路（精力-1）。', cls: 'warn' });
      }
      Game.endRound(state, logs);
    }
    else if (actionId === 'combat') {
      const zone = Game.zone(params.zoneId);
      state.pendingCombat = null;
      if (zone) {
        const res = Game.resolveCombat(state, zone, params.choice || 'fight', logs);
        if (res.loot) Game.scavengeLoot(state, zone, logs);
        if (Game.traitBool(state, 'lost') && !Game.traitBool(state, 'senseDir')) {
          state.attrs.energy = Game.clamp(state.attrs.energy - 1, 0, 100);
          logs.push({ text: '路痴：回程绕了远路（精力-1）。', cls: 'warn' });
        }
      }
      Game.endRound(state, logs);
    }
    else if (actionId === 'purify') {
      const cost = Game.actionCost(state, 1);
      Game.spendEnergy(state, cost, logs);
      if (Game.hasItem(state, 'dirty_water', 'storage') || Game.hasItem(state, 'dirty_water', 'backpack')) {
        Game.removeItem(state, 'dirty_water', 1, 'storage');
        Game.addItem(state, 'water', 1, 'storage');
        logs.push({ text: '你把一壶不干净的水煮沸净化成了饮用水。', cls: 'good' });
      } else {
        Game.addItem(state, 'water', 1, 'storage');
        logs.push({ text: '你从水源取水并净化，获得饮用水×1。', cls: 'good' });
      }
      Game.endRound(state, logs);
    }
    else if (actionId === 'fish') {
      const cost = Game.actionCost(state, 2);
      Game.spendEnergy(state, cost, logs);
      const n = Math.max(1, Math.round(Game.rand(1, 2) * Game.mod(state, 'gatherMult', 1)));
      Game.addItem(state, 'crackers', n, 'storage');
      logs.push({ text: '你钓上来几条鱼，加工成食物×' + n + '。', cls: 'good' });
      Game.endRound(state, logs);
    }
    else if (actionId === 'repair_vehicle') {
      const cost = Game.actionCost(state, 2 + Game.mod(state, 'craftEnergy', 0));
      Game.spendEnergy(state, cost, logs);
      const r = Game.check(state, 'energy', 'hard', { craft: true, mods: Game.hasItem(state, 'knife') ? 10 : 0 });
      logs.push({ text: '检定 d100=' + r.roll + ' / 目标 ' + r.target, cls: r.success ? 'good' : 'bad' });
      if (r.success) {
        state.vehicle.repaired = true;
        logs.push({ text: '车辆修好了！', cls: 'good' });
      } else {
        logs.push({ text: '修理失败，车还趴窝着。', cls: 'bad' });
      }
      Game.endRound(state, logs);
    }
    else if (actionId === 'fill_gas') {
      Game.useItem(state, 'gas', logs);
    }
    else if (actionId === 'interact_gf') {
      Game.spendEnergy(state, 1, logs);
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 8, 0, 100);
      state.girlfriend.mood = Game.clamp(state.girlfriend.mood + 5, 0, 100);
      Game.recordContact(state);
      logs.push({ text: '你们聊了很久（精神+8，女友心情+5）。', cls: 'good' });
      Game.endRound(state, logs);
    }
    else if (actionId === 'interact_room') {
      Game.spendEnergy(state, 1, logs);
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 5, 0, 100);
      state.roommates.mood = Game.clamp(state.roommates.mood + 5, 0, 100);
      Game.recordContact(state);
      logs.push({ text: '你和室友们说说笑笑（精神+5）。', cls: 'good' });
      if (Math.random() < 0.3) {
        state.attrs.safety = Game.clamp(state.attrs.safety + 3, 0, 100);
        logs.push({ text: '室友顺手把门口加固了一下（安全度+3）。', cls: 'good' });
      }
      Game.endRound(state, logs);
    }
    else if (actionId === 'watch') {
      state.flags.watch = true;
      logs.push({ text: '你安排好了今晚的守夜。', cls: 'info' });
      Game.endRound(state, logs);
    }
    else if (actionId === 'sleep') {
      logs.push({ text: '你决定提前睡下，结束今天。', cls: 'info' });
      Game.roundDecay(state, logs);
      state.actionsLeft = Math.max(0, state.actionsLeft - 1);
      const end = Game.checkEnding(state);
      if (end) {
        state.ending = end;
        ended = true;
      } else {
        Game.nightPhase(state, logs);
      }
    }
    else if (actionId === 'flee_city') {
      const checks = [
        Game.check(state, 'health', 'hard', { combat: true }),
        Game.check(state, 'energy', 'hard'),
        Game.check(state, 'spirit', 'extreme')
      ];
      checks.forEach(function (r) {
        logs.push({ text: '检定 d100=' + r.roll + ' / 目标 ' + r.target, cls: r.success ? 'good' : 'bad' });
      });
      if (checks.every(function (r) { return r.success; })) {
        state.ending = { id: 'escape', cause: '逃出生天' };
        logs.push({ text: '你驾车冲出重围，一路向北！前方，是安全区的灯火。', cls: 'good' });
        ended = true;
      } else {
        state.attrs.health = Game.clamp(state.attrs.health - 30, 0, 100);
        state.vehicle = null;
        state.flags.clue = false;
        state.flags.escaped = false;
        logs.push({ text: '冲出城门的尝试失败了！车辆报废，你重伤爬了回来……', cls: 'bad' });
        Game.endRound(state, logs);
      }
    }

    const end = Game.checkEnding(state);
    if (end && !state.ending) state.ending = end;
    if (state.ending) ended = true;

    // 突发事件只在“消耗了行动轮”的行动后触发，使用物品等免费行动不再乱刷事件
    if (state.actionsLeft < actionsLeftBefore && !state.ending && !state.pendingEvent && !state.pendingCombat && !state.pendingRescue && Math.random() < Game.randomEventChance(state)) {
      const ev = Game.rollEvent(state);
      if (ev) {
        logs.push({ text: '—— 突发 ——', cls: 'title-line' });
        Game.triggerEvent(state, ev);
      }
    }
    Game.autoSave(state);
    return { logs: logs, ended: ended };
  };
})();
