// ============================================================
// 核心：事件引擎（效果结算 / 事件池抽取 / 事件链）
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};

  Game.attrName = function (k) {
    return { spirit: '精神', hunger: '饥饿', thirst: '口渴', health: '健康', energy: '精力', safety: '安全度' }[k] || k;
  };

  Game.applyEffects = function (state, effects, logs) {
    (effects || []).forEach(function (ef) {
      switch (ef.op) {
        case 'attr': {
          const max = Game.maxAttr(state, ef.attr);
          const before = state.attrs[ef.attr] || 0;
          state.attrs[ef.attr] = Game.clamp(before + (ef.val || 0), 0, max);
          const delta = state.attrs[ef.attr] - before;
          if (delta !== 0 && !ef.silent) logs.push({ text: Game.attrName(ef.attr) + (delta > 0 ? '+' : '') + delta, cls: delta > 0 ? 'good' : 'bad' });
          break;
        }
        case 'item': {
          const it = Game.item(ef.itemId);
          if (!it) break;
          Game.addItem(state, ef.itemId, ef.qty || 1, ef.where || 'storage');
          logs.push({ text: '获得 ' + it.name + ' ×' + (ef.qty || 1), cls: 'good' });
          break;
        }
        case 'funds': {
          state.funds = Math.max(0, state.funds + (ef.val || 0));
          if (ef.val) logs.push({ text: (ef.val > 0 ? '收入 ' : '支出 ') + Math.abs(ef.val) + ' 元', cls: ef.val > 0 ? 'good' : 'warn' });
          break;
        }
        case 'flag':
          state.flags[ef.key] = ef.val;
          if (ef.key === 'raided' && ef.val) state.flags.raidedDay = state.day;
          break;
        case 'ending': state.ending = { id: ef.id, cause: ef.cause || '' }; break;
        case 'disease': state.status.disease = true; logs.push({ text: '你病倒了！', cls: 'bad' }); break;
        case 'cure': state.status.disease = false; state.status.infected = false; logs.push({ text: '病情被控制住了。', cls: 'good' }); break;
        case 'gfMood': if (state.girlfriend) state.girlfriend.mood = Game.clamp(state.girlfriend.mood + (ef.val || 0), 0, 100); break;
        case 'clue': {
          if (!state.flags.clue && Math.random() < (ef.chance || 1)) {
            state.flags.clue = true;
            Game.addItem(state, 'clue_map', 1, 'backpack');
            logs.push({ text: '🗺️ 你找到了安全区坐标地图！', cls: 'good' });
          }
          break;
        }
        case 'lose_item': {
          const before = state[ef.where === 'backpack' ? 'backpack' : 'storage'].length;
          Game.loseRandomItem(state, ef.category, ef.qty || 1, ef.where || 'storage');
          const after = state[ef.where === 'backpack' ? 'backpack' : 'storage'].length;
          if (before !== after) logs.push({ text: '损失了一些物资……', cls: 'bad' });
          break;
        }
        case 'work': {
          const bonus = Game.mod(state, 'workBonus', 1);
          const pay = Math.round(20 * bonus);
          state.funds += pay;
          state.attrs.energy = Game.clamp(state.attrs.energy - 8, 0, 100);
          logs.push({ text: '你干完活，赚了 ' + pay + ' 元（精力-8）。', cls: 'good' });
          break;
        }
        case 'log': logs.push({ text: ef.text, cls: ef.cls || 'info' }); break;
        case 'dayFlag': state.flags[ef.key] = state.day; break;
        case 'spendRound': Game.endRound(state, logs); break;
        case 'chance': if (Math.random() < (ef.chance || 0.5)) Game.applyEffects(state, ef.effects || [], logs); break;
      }
    });
  };

  Game.rollEvent = function (state) {
    const noNeg = Game.traitBool(state, 'noNegative');
    const h = Game.house(state);
    const pool = window.EVENTS.filter(function (e) {
      if (e.forced) return false;
      if (noNeg && e.negative) return false;
      if (e.condition && !e.condition(state)) return false;
      if (e.chain) {
        const cur = state.flags['chain_' + e.chain] || 0;
        if ((e.stage || 1) !== cur + 1) return false;
      }
      return true;
    });
    if (!pool.length) return null;
    const weighted = pool.map(function (e) {
      let w = e.weight;
      // 患病事件权重：房屋疾病概率 / 卫生下降速度提高，维生素片三天内降低 20%
      if (e.id === 'get_sick') {
        w = w * (1 + Game.mod(state, 'diseaseChance', 0));
        if (h.mods && h.mods.hygieneRate) w = w * h.mods.hygieneRate;
        const resistDay = state.flags.diseaseResistDay || 0;
        if (state.day - resistDay < 3) w = w * 0.8;
      }
      // 超市仓库被抢事件：raidChance 提高袭击概率
      if (e.id === 'supermarket_raid' && h.mods && h.mods.raidChance) w = w * (1 + h.mods.raidChance);
      return { e: e, w: Math.max(1, Math.round(w)) };
    });
    const total = weighted.reduce(function (s, x) { return s + x.w; }, 0);
    let r = Game.rand(1, total), acc = 0;
    for (let i = 0; i < weighted.length; i++) {
      acc += weighted[i].w;
      if (r <= acc) return weighted[i].e;
    }
    return null;
  };

  Game.triggerFixedEvents = function (state, time, logs) {
    const pool = window.EVENTS.filter(function (e) {
      if (!e.forced || e.time !== time) return false;
      if (e.day && e.day !== state.day) return false;
      if (e.interval && state.day % e.interval !== 0) return false;
      if (e.condition && !e.condition(state)) return false;
      return true;
    });
    if (!pool.length) return;
    state.fixedQueue = state.fixedQueue || [];
    pool.forEach(function (e) { state.fixedQueue.push(e.id); });
    if (!state.pendingEvent && state.fixedQueue.length) {
      const id = state.fixedQueue.shift();
      const ne = Game.event(id);
      if (ne) Game.triggerEvent(state, ne);
    }
  };

  Game.triggerEvent = function (state, ev) {
    state.pendingEvent = {
      id: ev.id, chain: ev.chain, stage: ev.stage,
      text: ev.text,
      options: ev.options.map(function (o) {
        return { label: o.label, needs: !!o.needs, hasCheck: !!o.check };
      }),
      _ev: ev
    };
  };

  Game.resolveEventOption = function (state, idx, logs) {
    const pe = state.pendingEvent;
    const ev = pe && pe._ev;
    state.pendingEvent = null;
    if (!ev || !ev.options[idx]) return;
    const opt = ev.options[idx];
    if (opt.needs && !opt.needs(state)) return;
    if (ev.chain) state.flags['chain_' + ev.chain] = (ev.stage || 1);
    if (opt.check) {
      const ck = opt.check;
      const r = Game.check(state, ck.attr || 'spirit', ck.difficulty || 'normal', {
        social: ck.social, combat: ck.combat, stealth: ck.stealth, craft: ck.craft, mods: typeof ck.mods === 'function' ? ck.mods(state) : (ck.mods || 0)
      });
      logs.push({ text: '检定 d100=' + r.roll + ' / 目标 ' + r.target + (r.degree === 'crit' ? '（大成功！）' : r.degree === 'fumble' ? '（大失败！）' : ''), cls: r.success ? 'good' : 'bad' });
      const effs = cruelEffects(state, opt, r.success ? (ck.success || []) : (ck.fail || []));
      Game.applyEffects(state, effs, logs);
    } else {
      Game.applyEffects(state, cruelEffects(state, opt, opt.effects || []), logs);
    }
    if (opt.next) {
      const ne = Game.event(opt.next);
      if (ne) Game.triggerEvent(state, ne);
    } else if (state.fixedQueue && state.fixedQueue.length) {
      const qid = state.fixedQueue.shift();
      const qe = Game.event(qid);
      if (qe) Game.triggerEvent(state, qe);
    }
    const end = Game.checkEnding(state);
    if (end && !state.ending) state.ending = end;
  };

  function cruelEffects(state, opt, effects) {
    const mult = Game.mod(state, 'cruelPenalty', 1);
    if (!opt.cruel || mult <= 1) return effects;
    return effects.map(function (ef) {
      if (ef.op === 'attr' && (ef.val || 0) < 0) return Object.assign({}, ef, { val: Math.round(ef.val * mult) });
      return ef;
    });
  }

  Game.randomEventChance = function (state) {
    let c = 0.28;
    c += Game.mod(state, 'eventChance', 0);
    const h = Game.house(state);
    if (h.mods && h.mods.survivorEventChance) c += h.mods.survivorEventChance;
    return Game.clamp(c, 0, 0.7);
  };
})();
