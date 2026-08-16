// ============================================================
// 核心：时间系统（属性衰减 / 夜间结算 / 每日清晨）
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};

  Game.roundDecay = function (state, logs) {
    // foodCost 是倍率（宿舍 2.5 = 独居的 2.5 倍消耗），直接取房屋配置值，默认 1
    const hMods = Game.house(state).mods;
    const foodCost = (hMods && typeof hMods.foodCost === 'number') ? hMods.foodCost : 1;
    const waste = state.flags.wasteland ? 2 : 1;
    const hd = Math.round(5 * foodCost * waste);
    let td = Math.round(8 * foodCost * waste);
    td = Math.round(td * (1 - Game.mod(state, 'thirstSlow', 0)));
    const hpBefore = state.attrs.health;
    state.attrs.hunger = Game.clamp(state.attrs.hunger - hd, 0, 100);
    state.attrs.thirst = Game.clamp(state.attrs.thirst - td, 0, 100);
    const parts = [];
    if (hd > 0) parts.push('饥饿-' + hd);
    if (td > 0) parts.push('口渴-' + td);
    if (parts.length) logs.push({ text: '时间流逝：' + parts.join(' '), cls: 'dim' });
    if (state.attrs.hunger <= 0) state.attrs.health = Game.clamp(state.attrs.health - 10 * waste, 0, 100);
    if (state.attrs.thirst <= 0) state.attrs.health = Game.clamp(state.attrs.health - 16 * waste, 0, 100);
    if (state.status.disease) {
      state.attrs.health = Game.clamp(state.attrs.health - 3, 0, 100);
      state.attrs.spirit = Game.clamp(state.attrs.spirit - 1, 0, 100);
      if (Math.random() < Game.mod(state, 'cureBonus', 0)) {
        state.status.disease = false;
        logs.push({ text: '战地医术：身体自愈能力发挥了作用，病好了！', cls: 'good' });
      }
    }
    if (state.status.infected) state.attrs.health = Game.clamp(state.attrs.health - 5, 0, 100);
    if (state.attrs.health < hpBefore) logs.push({ text: '健康 -' + (hpBefore - state.attrs.health), cls: 'bad' });
    // 恐黑症：无光源
    const hasLight = state.flags.light || Game.traitBool(state, 'nightVision') || (Game.hasItem(state, 'flashlight') && Game.hasItem(state, 'battery')) || (hMods && hMods.powerSource);
    if (Game.traitBool(state, 'nyctophobia') && !hasLight) {
      const spDrop = Math.round(2 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '恐黑症：黑暗让你难以忍受（精神-' + spDrop + '）。', cls: 'warn' });
    }
    if (state.status.halfDay) {
      state.status.halfDay = false;
      logs.push({ text: '药效上来，你昏睡过去，浪费了半天。', cls: 'dim' });
    }
  };

  Game.endRound = function (state, logs) {
    const halfDayActive = !!state.status.halfDay;
    Game.roundDecay(state, logs);
    // 沪羊羊·温室花朵
    if (Game.mod(state, 'spiritPenalty', 0) > 0 && (state.attrs.safety < 30 || state.flags.rain || state.flags.storm)) {
      const spDrop = Math.round(2 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '温室花朵：恶劣环境让你格外难受（精神-' + spDrop + '）。', cls: 'warn' });
    }
    const h = Game.house(state);
    if (h.mods && h.mods.spiritDrain) {
      const spDrop = Math.round(h.mods.spiritDrain / 3 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
    }
    state.roundInDay++;
    state.actionsLeft--;
    if (halfDayActive) state.actionsLeft--; // 精神类药物昏睡半天
    const end = Game.checkEnding(state);
    if (end) { state.ending = end; return; }
    if (state.actionsLeft <= 0) {
      Game.nightPhase(state, logs);
    }
  };

  Game.nightPhase = function (state, logs) {
    Game.triggerFixedEvents(state, 'night', logs);
    // 宠物喂食
    if (state.pet) {
      const pet = Game.item(state.pet);
      let need = pet.foodPerDay * (1 - Game.mod(state, 'petFoodMult', 0));
      let fed = false;
      const foods = state.storage.filter(function (i) { return Game.item(i.itemId).category === 'food'; });
      let avail = foods.reduce(function (s, i) { return s + i.qty; }, 0);
      if (avail >= need) {
        let left = need;
        for (const f of foods) {
          const take = Math.min(f.qty, Math.ceil(left));
          f.qty -= take; left -= take;
          if (f.qty <= 0) state.storage.splice(state.storage.indexOf(f), 1);
          if (left <= 0) break;
        }
        fed = true;
      }
      if (!fed) {
        state.pet = null;
        logs.push({ text: pet.name + '因为连续挨饿，悄悄离开了……', cls: 'bad' });
      } else {
        logs.push({ text: pet.name + '吃了今天的口粮。', cls: 'dim' });
      }
    }
    // 女友
    if (state.girlfriend) {
      // 女友每日消耗 1 份食物，饿肚子会大幅掉心情
      const gfFoods = state.storage.filter(function (i) { return Game.item(i.itemId).category === 'food'; });
      const gfAvail = gfFoods.reduce(function (s, i) { return s + i.qty; }, 0);
      if (gfAvail >= 1) {
        let left = 1;
        for (const f of gfFoods) {
          const take = Math.min(f.qty, Math.ceil(left));
          f.qty -= take; left -= take;
          if (f.qty <= 0) state.storage.splice(state.storage.indexOf(f), 1);
          if (left <= 0) break;
        }
        logs.push({ text: '女友吃了今天的口粮。', cls: 'dim' });
        state.girlfriend.mood = Game.clamp(state.girlfriend.mood - 1, 0, 100);
      } else {
        state.girlfriend.mood = Game.clamp(state.girlfriend.mood - 9, 0, 100);
        logs.push({ text: '家里没有吃的了，女友饿着肚子，脸色很差（女友心情-9）。', cls: 'bad' });
      }
      if (Math.random() < 0.3) {
        state.attrs.energy = Game.clamp(state.attrs.energy - 1, 0, 100);
        logs.push({ text: '感情日常：陪女友聊了会儿天（精力-1）。', cls: 'dim' });
      }
      if (state.girlfriend.mood <= 0) {
        state.girlfriend = null;
        logs.push({ text: '女友的忍耐到了极限，她离开了你。', cls: 'bad' });
      } else if (state.girlfriend.mood <= 20) {
        logs.push({ text: '女友的情绪低到谷底……再这样下去她会离开的。', cls: 'warn' });
      }
    }
    // 室友
    if (state.roommates) {
      state.roommates.mood = Game.clamp(state.roommates.mood - 1, 0, 100);
      if (state.roommates.mood <= 0) {
        logs.push({ text: '室友们精神崩溃，抢了些物资离开了。', cls: 'bad' });
        Game.loseRandomItem(state, 'food', 2, 'storage');
        state.roommates = null;
      }
    }
    const watch = state.flags.watch || state.girlfriend || state.roommates || state.teammate;
    // 睡眠恢复
    let er = 40 * (1 + Game.mod(state, 'energyRecoveryMult', 0));
    if (Game.hasItem(state, 'sleepbag')) er *= 1.15;
    if (Game.traitBool(state, 'mosquito') && (state.flags.rain || state.houseId === 'boat')) er *= 0.5;
    if (state.flags.storm) er *= 0.6;
    if (state.flags.darkNight && !Game.traitBool(state, 'nightVision')) er *= 0.85;
    if (state.flags.watch) er *= 0.9;
    if (state.flags.coldNight === state.day) er *= 0.5;
    state.attrs.energy = Game.clamp(state.attrs.energy + Math.round(er), 0, 100);
    // 精神恢复
    let sp = Math.round(state.attrs.safety / 20 * (1 + Game.mod(state, 'spiritRecoveryMult', 0)));
    if (state.girlfriend) sp = Math.round(sp * 1.15); // 精神支柱：精神恢复+15%
    state.attrs.spirit = Game.clamp(state.attrs.spirit + sp, 0, Game.maxAttr(state, 'spirit'));
    if (state.girlfriend) logs.push({ text: '精神支柱：女友在身边，你睡得安稳多了（精神恢复+15%）。', cls: 'good' });
    if (state.roommates) {
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 5, 0, 100);
    }
    if (state.pet) {
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 5, 0, 100);
      logs.push({ text: Game.item(state.pet).name + '卧在你脚边，心里暖了一些（精神+5）。', cls: 'good' });
      if (state.pet === 'cat' && Math.random() < 0.15) {
        Game.addItem(state, 'crackers', 1, 'storage');
        logs.push({ text: '猫叼回一只老鼠，你把它处理成了口粮（食物+1）。', cls: 'good' });
      }
      if (state.pet === 'dog_l') {
        const add = Math.round(state.attrs.safety * 0.15);
        state.attrs.safety = Game.clamp(state.attrs.safety + add, 0, 100);
        if (add > 0) logs.push({ text: '大型犬警觉地绕着营地巡逻（安全度+' + add + '）。', cls: 'good' });
      }
    }
    if (Game.hasItem(state, 'photo')) logs.push({ text: '照片里的人在静静地看着你（精神自然衰减-10%）。', cls: 'dim' });
    if (Game.hasItem(state, 'radio') && Game.hasItem(state, 'battery')) {
      state.attrs.spirit = Game.clamp(state.attrs.spirit + 5, 0, 100);
      logs.push({ text: '收音机里的沙沙声陪你入睡（精神+5）。', cls: 'good' });
    }
    // 夜袭
    Game.companionNightLogs(state, logs);
    Game.nightAttack(state, logs, watch);
    state.attrs.safety = Game.clamp(state.attrs.safety + 1, 0, 100);
    // 新的一天
    state.day++;
    state.roundInDay = 0;
    state.actionsLeft = 3;
    state.flags.rain = false;
    state.flags.storm = false;
    state.flags.darkNight = false;
    state.flags.watch = false;
    state.flags.light = false;
    Game.dailyMorning(state, logs);
  };

  Game.companionNightLogs = function (state, logs) {
    if (state.girlfriend) {
      const acts = [
        { t: '女友替你守了半夜，你睡得很沉（精力+3）。', ef: [{ op: 'attr', attr: 'energy', val: 3, silent: true }] },
        { t: '女友把屋里收拾得干干净净（精神+2）。', ef: [{ op: 'attr', attr: 'spirit', val: 2, silent: true }] },
        { t: '女友心情不错，靠着你聊到深夜（精神+4，女友心情+3）。', ef: [{ op: 'attr', attr: 'spirit', val: 4, silent: true }, { op: 'gfMood', val: 3 }] },
        { t: '女友和你拌了几句嘴，气氛有点僵（精神-2，女友心情-3）。', ef: [{ op: 'attr', attr: 'spirit', val: -2, silent: true }, { op: 'gfMood', val: -3 }] }
      ];
      const a = Game.pick(acts);
      Game.applyEffects(state, a.ef, logs);
      logs.push({ text: a.t, cls: 'dim' });
    }
    if (state.roommates) {
      const acts = [
        { t: '室友们轮流守夜，你睡得很踏实（精力+2）。', ef: [{ op: 'attr', attr: 'energy', val: 2, silent: true }] },
        { t: '室友顺手加固了一下门窗（安全度+2）。', ef: [{ op: 'attr', attr: 'safety', val: 2, silent: true }] },
        { t: '室友煮了锅热水，大家喝了口热的（精神+2）。', ef: [{ op: 'attr', attr: 'spirit', val: 2, silent: true }] },
        { t: '室友为谁洗碗吵了一架，闹得你头疼（精神-2）。', ef: [{ op: 'attr', attr: 'spirit', val: -2, silent: true }] }
      ];
      const a = Game.pick(acts);
      Game.applyEffects(state, a.ef, logs);
      logs.push({ text: a.t, cls: 'dim' });
    }
    if (state.teammate) {
      const acts = [
        { t: '队友巡逻时清掉了几只游荡的丧尸（安全度+3）。', ef: [{ op: 'attr', attr: 'safety', val: 3, silent: true }] },
        { t: '队友检修了设备，顺手修好了松动的门闩（安全度+2）。', ef: [{ op: 'attr', attr: 'safety', val: 2, silent: true }] },
        { t: '队友提醒你注意南边传来的可疑动静（精神+2）。', ef: [{ op: 'attr', attr: 'spirit', val: 2, silent: true }] },
        { t: '队友昨晚值守时打了瞌睡，你有点不放心（安全度-2）。', ef: [{ op: 'attr', attr: 'safety', val: -2, silent: true }] }
      ];
      const a = Game.pick(acts);
      Game.applyEffects(state, a.ef, logs);
      logs.push({ text: a.t, cls: 'dim' });
    }
  };

  Game.nightAttack = function (state, logs, watch) {
    const alarm = Game.hasItem(state, 'alarm') && Game.hasItem(state, 'battery');
    let chance = 26 - Math.round(state.attrs.safety / 4);
    if (alarm) chance -= 25;
    if (watch) chance = Math.round(chance * 0.4);
    if (state.pet === 'cat') chance = Math.round(chance * 0.9); // 猫：夜间安全感知+10%
    const hMods = Game.house(state).mods;
    if (hMods && hMods.safeMove) chance = Math.round(chance * 0.8); // 房车：移动避风，夜袭概率降低
    chance -= Math.round(20 * Game.mod(state, 'sleepPerception', 0));
    chance = Game.clamp(chance, 3, 40);
    if (Math.random() * 100 < chance) {
      logs.push({ text: alarm ? '🚨 警报器尖叫起来：夜袭！' : '深夜，有什么东西在撞门！', cls: 'bad' });
      const r = Game.check(state, 'health', 'hard', { combat: true });
      if (r.success) {
        logs.push({ text: '你惊醒了，及时击退了来犯之敌。', cls: 'good' });
      } else {
        state.attrs.health = Game.clamp(state.attrs.health - 18, 0, 100);
        state.attrs.safety = Game.clamp(state.attrs.safety - 8, 0, 100);
        logs.push({ text: '夜袭得手，你受了重伤，安全度下降。', cls: 'bad' });
      }
    }
  };

  Game.dailyMorning = function (state, logs) {
    logs.push({ text: '—— 第 ' + state.day + ' 天 ——', cls: 'title-line' });
    Game.triggerFixedEvents(state, 'morning', logs);
    if (state.flags.typhoon) {
      if (state.day > (state.flags.typhoonEndDay || 0)) {
        state.flags.typhoon = false;
        logs.push({ text: '台风过去了，天空重新放晴。', cls: 'good' });
      } else {
        state.attrs.safety = Game.clamp(state.attrs.safety - 6, 0, 100);
        logs.push({ text: '台风仍在肆虐，庇护所安全度下降（安全度-6）。', cls: 'bad' });
      }
    }
    state.flags.oldWoundToday = Game.traitBool(state, 'oldWound') && Math.random() < 0.15;
    state.flags.oldWoundUsed = false;
    const hMods2 = Game.house(state).mods || {};
    state.flags.backPainToday = !!hMods2.backPain && Math.random() < 0.15;
    state.flags.backPainUsed = false;
    // 超市仓库：前 3 周偶尔还能翻出存货
    if (hMods2.richStock && state.day <= 21 && Math.random() < 0.3) {
      const it = Game.pick(['water', 'crackers', 'can']);
      Game.addItem(state, it, 1, 'storage');
      logs.push({ text: '仓库深处还有没清点过的存货（' + Game.item(it).name + ' ×1）。', cls: 'good' });
    }
    if (Game.traitBool(state, 'dailyReward')) {
      const pool = ['water', 'crackers', 'can', 'bandage', 'battery', 'board', 'candy', 'chocolate'];
      const it = Game.pick(pool);
      Game.addItem(state, it, 1, 'storage');
      logs.push({ text: '签到系统：清晨自动获得 ' + Game.item(it).name + ' ×1。', cls: 'good' });
    }
    if (Game.traitBool(state, 'greenThumb') && state.day % 3 === 0) {
      Game.addItem(state, 'can', 1, 'storage');
      logs.push({ text: '绿拇指：你种的蔬菜成熟了（罐头×1）。', cls: 'good' });
    }
    if (state.flags.hiddenCache && state.day % 3 === 0) {
      Game.addItem(state, 'water', 2, 'storage');
      Game.addItem(state, 'crackers', 2, 'storage');
      logs.push({ text: '秘密物资点：你取回了补给。', cls: 'good' });
    }
    if (Game.traitBool(state, 'sweetDependency') && state.day - state.status.lastSweetDay >= 3) {
      const spDrop = Math.round(5 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '甜食依赖：没吃到甜的，你浑身难受（精神-' + spDrop + '）。', cls: 'bad' });
    }
    if (state.characterId === 'zhubi') {
      const gap = state.day - state.status.lastGameDay;
      if (gap > 2) {
        const dec = Math.round(Math.min(10, 2 + (gap - 2) * 2) * Game.spiritDecayMult(state));
        state.attrs.spirit = Game.clamp(state.attrs.spirit - dec, 0, 100);
        logs.push({ text: '戒断反应：太久没打游戏，你烦躁不已（精神-' + dec + '）。', cls: 'bad' });
      }
    }
    if (state.status.alcoholDep) {
      const spDrop = Math.round(3 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '酒精依赖发作，你手抖得厉害（精神-' + spDrop + '）。', cls: 'bad' });
    }
    if (state.status.smokeAddict) {
      state.attrs.health = Game.clamp(state.attrs.health - 2, 0, 100);
      logs.push({ text: '烟瘾让你咳个不停（健康-2）。', cls: 'bad' });
    }
    if (state.houseId === 'villa_suburb' && Game.daysNoContact(state) >= 3) {
      const spDrop = Math.round(5 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '大房子里只剩下回声，孤独感蔓延（精神-' + spDrop + '）。', cls: 'warn' });
    }
    const h = Game.house(state);
    if (h.mods && h.mods.darkBase) {
      const hasLight = Game.hasItem(state, 'flashlight') && Game.hasItem(state, 'battery');
      if (!hasLight) {
        const spDrop = Math.round(3 * Game.spiritDecayMult(state));
        state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
        logs.push({ text: '地下没有一丝自然光，黑暗压得人喘不过气（精神-' + spDrop + '）。', cls: 'warn' });
      } else {
        Game.removeItem(state, 'battery', 1, 'storage');
        logs.push({ text: '手电筒陪你熬过黑夜（电池-1）。', cls: 'dim' });
      }
    }
    if (state.flags.raided && state.day - (state.flags.raidedDay || 999) <= 5) {
      const spDrop = Math.round(5 * Game.spiritDecayMult(state));
      state.attrs.spirit = Game.clamp(state.attrs.spirit - spDrop, 0, 100);
      logs.push({ text: '被抢的阴影挥之不去（精神-' + spDrop + '）。', cls: 'warn' });
    }
    if (state.flags.refusedRescue && state.day >= 31) {
      logs.push({ text: '水电网早已彻底中断，每一天都在加倍消耗。', cls: 'bad' });
    }
    if (state.day === 30 && !state.flags.rescueOffered && !state.flags.refusedRescue) {
      state.flags.rescueOffered = true;
      state.pendingRescue = true;
      logs.push({ text: '🚁 远方传来直升机的轰鸣！军方救援到了！', cls: 'good' });
    }
    if (state.flags.refusedRescue && state.day >= 42) {
      state.ending = { id: 'wasteland', cause: '废土余生' };
    }
  };
})();
