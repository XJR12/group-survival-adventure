// ============================================================
// UI：主渲染（菜单 / 开局 / 游戏 / 结算）
// ============================================================
(function () {
  const UI = window.UI = window.UI || {};
  UI.state = null;
  UI.screen = 'menu';
  UI.tmp = {};
  UI.drawerOpen = false;

  const ATTRS = [
    ['spirit', '🧠', '精神'], ['hunger', '🍗', '饥饿'], ['thirst', '💧', '口渴'],
    ['health', '❤️', '健康'], ['energy', '⚡', '精力'], ['safety', '🛡️', '安全度']
  ];
  const PHASE = ['早', '午', '晚'];

  UI.init = function () { UI.show('menu'); };
  UI.show = function (screen) { UI.screen = screen; UI.render(); };

  UI.log = function (state, arr) {
    (arr || []).forEach(function (l) { state.logs.push(l); });
    if (state.logs.length > 220) state.logs = state.logs.slice(-220);
  };

  UI.act = function (actionId, params) {
    const st = UI.state;
    if (!st) return;
    const r = Game.doAction(st, actionId, params || {});
    UI.log(st, r.logs);
    if (actionId === 'scavenge') UI.zoneModalOpen = false;
    const itemActions = ['use_item', 'use_food', 'use_drink', 'read', 'play', 'fill_gas'];
    if (itemActions.indexOf(actionId) >= 0) {
      UI.itemModalOpen = false;
      UI.drawerOpen = false;
    }
    if (st.ending) { UI.drawerOpen = false; UI.show('ending'); return; }
    UI.render();
  };

  UI.render = function () {
    const app = document.getElementById('app');
    if (!app) return;
    let html = '';
    if (UI.screen === 'menu') html = menuHTML();
    else if (UI.screen === 'char') html = charHTML();
    else if (UI.screen === 'trait') html = traitHTML();
    else if (UI.screen === 'house') html = houseHTML();
    else if (UI.screen === 'shop') html = shopHTML();
    else if (UI.screen === 'game') html = gameHTML();
    else if (UI.screen === 'ending') html = endingHTML();
    app.innerHTML = html;
    const lg = document.getElementById('log');
    if (lg) lg.scrollTop = lg.scrollHeight;
  };

  // ================= 主菜单 =================
  function menuHTML() {
    const cont = Game.hasSave() ? '<button class="btn" onclick="UI.resume()">▶️ 继续游戏</button>' : '';
    return '<div class="screen"><div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:24px">'
      + '<div class="title">☠️ 末日生存</div>'
      + '<div class="subtitle">群友生存大冒险 · 单机离线版<br>活下去，直到救援来临</div>'
      + '<div class="panel">'
      + '<button class="btn primary" onclick="UI.newGame()">🆕 开始新游戏</button>' + cont
      + '<button class="btn" onclick="UI.about()">📖 游戏说明</button>'
      + '</div></div></div>';
  }
  UI.newGame = function () { UI.tmp = {}; UI.drawerOpen = false; UI.show('char'); };
  UI.resume = function () {
    const s = Game.load('auto');
    if (s) { UI.state = s; UI.show('game'); }
    else alert('没有找到存档');
  };
  UI.about = function () {
    alert('末日生存文字游戏\n\n单机离线版：双击 index.html 即可游玩。\n\n选择角色与房屋，在末日中管理精神/饥饿/口渴/健康/精力/安全度，外出搜刮、应对事件、守住基地，撑到第 30 天等来救援——或者找到地图和车辆，主动逃出生天。\n\n内容增改方法见 docs/内容编辑指南.md');
  };

  // ================= 选角色 =================
  function charHTML() {
    const cards = window.CHARACTERS.map(function (c) {
      return '<div class="panel char-card"><div class="char-thumb"><div class="big">' + c.emoji + '</div>'
        + '<img class="char-portrait" src="assets/portraits/full/' + c.id + '.png" alt="' + c.name + '" onerror="this.remove();"></div>'
        + '<div style="flex:1"><b>' + c.name + '</b>'
        + '<div class="muted" style="margin-top:4px">' + c.desc + '</div>'
        + '<button class="btn small primary" style="margin-top:8px" onclick="UI.pickChar(\'' + c.id + '\')">选择</button></div></div>';
    }).join('');
    return '<div class="screen"><div class="title">选择角色</div><div class="subtitle">都是群友，谁也别想跑</div>'
      + '<div class="opening">' + cards + '<button class="btn primary" onclick="UI.pickChar(\'random\')">🎲 随机抽取</button></div></div>';
  }
  UI.pickChar = function (id) {
    const ch = id === 'random' ? Game.pick(window.CHARACTERS) : Game.character(id);
    UI.tmp.characterId = ch.id;
    UI.tmp.trait = Game.rollTrait(false);
    UI.tmp.traitRerolled = false;
    const isWindfall = UI.tmp.trait.special === 'windfall';
    UI.tmp.funds = isWindfall ? 5000000 : Math.round(1000 * (ch.fundsMult || 1));
    UI.show('trait');
  };

  // ================= 抽词条 =================
  function traitHTML() {
    const t = UI.tmp.trait;
    const rarityName = { legendary: '传说 1%', epic: '史诗 4%', rare: '稀有 15%', common: '普通 70%', doom: '厄运 10%' }[t.rarity];
    const funds = UI.tmp.funds;
    const rerollBtn = (!UI.tmp.traitRerolled && funds >= 100)
      ? '<button class="btn" onclick="UI.rerollTrait()">🎲 重Roll一次（100元）' + (t.rarity === 'doom' ? '【厄运】' : '') + '</button>'
      : '<div class="muted" style="text-align:center">' + (UI.tmp.traitRerolled ? '已重Roll过一次' : '资金不足') + '</div>';
    return '<div class="screen"><div class="title">抽取词条</div><div class="subtitle">资金：' + funds.toLocaleString() + ' 元</div>'
      + '<div class="opening"><div class="trait-card ' + t.rarity + '"><div class="nm">' + t.emoji + ' ' + t.name + '</div>'
      + '<span class="badge ' + (t.rarity === 'doom' ? 'bad' : t.rarity === 'common' ? '' : 'warn') + '">' + rarityName + '</span>'
      + '<p class="muted" style="margin-top:8px">' + t.desc + '</p></div>'
      + '<button class="btn primary" onclick="UI.acceptTrait()">✅ 接受词条</button>' + rerollBtn + '</div></div>';
  }
  UI.rerollTrait = function () {
    if (UI.tmp.traitRerolled || UI.tmp.funds < 100) return;
    UI.tmp.funds -= 100;
    UI.tmp.trait = Game.rollTrait(true);
    if (UI.tmp.trait.special === 'windfall') UI.tmp.funds = 5000000;
    UI.tmp.traitRerolled = true;
    UI.render();
  };
  UI.acceptTrait = function () {
    UI.tmp.house = Game.rollHouse(UI.tmp.characterId);
    UI.tmp.houseRerolled = false;
    UI.show('house');
  };

  // ================= 选房屋 =================
  function houseHTML() {
    const h = UI.tmp.house;
    const stock = (h.startingStock || []).map(function (s) { return Game.item(s.itemId).name + '×' + s.qty; }).join('、') || '无';
    return '<div class="screen"><div class="title">你的开局房屋</div><div class="subtitle">随机抽取</div>'
      + '<div class="opening"><div class="trait-card"><div class="nm">' + h.emoji + ' ' + h.name + '</div>'
      + '<span class="badge good">储物 ' + h.storage + '</span><span class="badge warn">初始安全度 ' + h.safety + '</span>'
      + '<p class="muted" style="margin-top:8px">' + h.desc + '</p>'
      + '<p style="margin-top:8px"><span class="muted">设施：</span>' + (h.facilities || []).join('、') + '</p>'
      + '<p style="margin-top:4px"><span class="muted">自带物资：</span>' + stock + '</p></div>'
      + '<button class="btn primary" onclick="UI.acceptHouse()">🏠 就是这里</button>'
      + (UI.tmp.houseRerolled ? '<div class="muted" style="text-align:center">已重新随机过一次</div>' : '<button class="btn" onclick="UI.rerollHouse()">🎲 重新随机（仅一次）</button>')
      + '</div></div>';
  }
  UI.rerollHouse = function () {
    if (UI.tmp.houseRerolled) return;
    UI.tmp.house = Game.rollHouse(UI.tmp.characterId);
    UI.tmp.houseRerolled = true;
    UI.render();
  };
  UI.acceptHouse = function () {
    UI.tmp.cart = {};
    UI.show('shop');
  };

  // ================= 囤货 =================
  function shopItems() {
    const ch = Game.character(UI.tmp.characterId);
    let list = window.ITEMS.filter(function (it) {
      return (it.category === 'drink' || it.category === 'food' || it.category === 'medical' || it.category === 'tool' || it.category === 'building')
        && it.kind !== 'clue' && it.kind !== 'gas' && it.kind !== 'backpack' && it.kind !== 'flashlight';
    });
    if (ch.shopLuxury) {
      ['game', 'radio', 'chocolate', 'photo', 'alcohol'].forEach(function (id) {
        const it = Game.item(id);
        if (it && list.indexOf(it) < 0) list.push(it);
      });
    }
    return list;
  }
  UI.shopPrice = function (state, item) {
    const disc = state ? Game.mod(state, 'tradeDiscount', 0) : 0;
    return Math.round(item.value * 2 * (1 - disc));
  };
  function shopHTML() {
    const ch = Game.character(UI.tmp.characterId);
    const trait = UI.tmp.trait;
    const st = Game.createState(UI.tmp.characterId, trait.id, UI.tmp.house.id);
    st.funds = UI.tmp.funds;
    const cart = UI.tmp.cart || {};
    const rows = shopItems().map(function (it) {
      const price = UI.shopPrice(st, it);
      const qty = cart[it.id] || 0;
      return '<div class="shop-row"><div class="info">' + it.emoji + ' ' + it.name + '<br><span class="muted" style="font-size:11px">' + it.desc + ' · 占' + it.size + '格</span></div>'
        + '<div class="muted" style="font-size:12px">' + price + '元</div>'
        + '<div class="controls"><button onclick="UI.cartAdd(\'' + it.id + '\')">+</button><span style="min-width:22px;text-align:center">' + qty + '</span><button onclick="UI.cartSub(\'' + it.id + '\')">-</button></div></div>';
    }).join('');
    const used = UI.storageUsedWithCart(st, cart);
    const cap = Game.storageCapacity(st);
    const cartTotal = Object.keys(cart).reduce(function (s, id) { const qty = cart[id]; return s + (qty > 0 ? qty * UI.shopPrice(st, Game.item(id)) : 0); }, 0);
    const remain = Math.max(0, st.funds - cartTotal);
    return '<div class="screen"><div class="title">囤货阶段</div>'
      + '<div class="subtitle">剩余资金 <b style="color:var(--accent)">' + remain.toLocaleString() + '</b> 元 · 购物车已选 ' + cartTotal.toLocaleString() + ' 元 · 储物 ' + used + '/' + cap + ' 格</div>'
      + '<div class="opening" id="shop-scroll" style="flex:1">' + rows
      + '<button class="btn primary" style="margin-top:10px" onclick="UI.finishShop()">🚪 正式开始生存</button></div></div>';
  }
  UI.storageUsedWithCart = function (st, cart) {
    let used = Game.storageUsed(st);
    Object.keys(cart).forEach(function (id) {
      const qty = cart[id];
      if (qty <= 0) return;
      const it = Game.item(id);
      const has = Game.countItem(st, id, 'storage');
      used += Math.max(0, qty - has) * it.size;
    });
    return used;
  };
  UI.cartAdd = function (id) {
    const sc = document.getElementById('shop-scroll');
    const top = sc ? sc.scrollTop : 0;
    const it = Game.item(id);
    const st = Game.createState(UI.tmp.characterId, UI.tmp.trait.id, UI.tmp.house.id);
    st.funds = UI.tmp.funds;
    const price = UI.shopPrice(st, it);
    const cart = UI.tmp.cart || (UI.tmp.cart = {});
    const qty = cart[id] || 0;
    if (qty * it.size >= it.stack * it.size && it.stack > 0) { alert('已到堆叠上限'); return; }
    if (UI.storageUsedWithCart(st, cart) + it.size > Game.storageCapacity(st)) { alert('储物空间不足'); return; }
    if (st.funds - qty * price < price) { alert('资金不足'); return; }
    cart[id] = qty + 1;
    UI.render();
    const sc2 = document.getElementById('shop-scroll');
    if (sc2) sc2.scrollTop = top;
  };
  UI.cartSub = function (id) {
    const sc = document.getElementById('shop-scroll');
    const top = sc ? sc.scrollTop : 0;
    const cart = UI.tmp.cart || (UI.tmp.cart = {});
    if ((cart[id] || 0) > 0) cart[id]--;
    UI.render();
    const sc2 = document.getElementById('shop-scroll');
    if (sc2) sc2.scrollTop = top;
  };
  UI.finishShop = function () {
    const trait = UI.tmp.trait;
    const st = Game.createState(UI.tmp.characterId, trait.id, UI.tmp.house.id);
    st.funds = UI.tmp.funds;
    const cart = UI.tmp.cart || {};
    Object.keys(cart).forEach(function (id) {
      const qty = cart[id];
      if (qty <= 0) return;
      const it = Game.item(id);
      const price = UI.shopPrice(st, it);
      const has = Game.countItem(st, id, 'storage');
      const add = qty - has;
      if (add > 0 && st.funds >= add * price) {
        st.funds -= add * price;
        Game.addItem(st, id, add, 'storage');
      }
    });
    st.logs = [
      { text: '—— 第 1 天 · ' + Game.house(st).name + ' ——', cls: 'title-line' },
      { text: '你睁开眼睛。窗外是死寂的城市，但你还活着。', cls: 'info' },
      { text: '角色：' + Game.character(st.characterId).name + ' · 词条：' + Game.trait(st.traitId).name + ' · 资金 ' + st.funds.toLocaleString() + ' 元', cls: 'dim' }
    ];
    if (Game.traitBool(st, 'foresight')) {
      st.logs.push({ text: '🕰️ 重生者记忆：未来三天这一带高危事件频发，外出务必谨慎。', cls: 'warn' });
    }
    UI.state = st;
    UI.drawerOpen = false;
    Game.triggerFixedEvents(st, 'start');
    Game.autoSave(st);
    UI.show('game');
  };

  // ================= 游戏主界面 =================
  function statbarHTML(st) {
    const cells = ATTRS.map(function (a) {
      const v = Math.round(st.attrs[a[0]]);
      const cls = v < 25 ? 'bad' : v < 50 ? 'warn' : '';
      return '<div class="stat"><div class="row"><span>' + a[1] + a[2] + '</span><span class="val">' + v + '</span></div>'
        + '<div class="bar"><i class="' + cls + '" style="width:' + v + '%"></i></div></div>';
    }).join('');
    return '<div class="statbar">' + cells + '</div>';
  }
  function daylineHTML(st) {
    const ch = Game.character(st.characterId);
    const phase = PHASE[Math.min(2, st.roundInDay)];
    return '<div class="dayline"><span>📅 第 <b>' + st.day + '</b> 天 · ' + phase + '</span>'
      + '<span>行动 <b>' + st.actionsLeft + '</b>/3</span>'
      + '<span>💰 ' + st.funds.toLocaleString() + '</span>'
      + '<span>' + ch.emoji + ' ' + ch.name + '</span></div>';
  }
  function logHTML(st) {
    const ls = st.logs.slice(-80).map(function (l) {
      return '<p class="' + (l.cls || 'info') + '">' + l.text + '</p>';
    }).join('');
    return '<div class="log" id="log">' + ls + '</div>';
  }
  function actionsHTML(st) {
    const acts = Game.availableActions(st);
    const btns = acts.map(function (a) {
      const disabled = a.disabled ? 'disabled' : '';
      let onclick = '';
      if (a.id === 'scavenge') onclick = "UI.openZones()";
      else if (a.id === 'use_food') onclick = "UI.openItems('food')";
      else if (a.id === 'use_drink') onclick = "UI.openItems('drink')";
      else if (a.id === 'open_bag') onclick = "UI.toggleDrawer()";
      else onclick = "UI.act('" + a.id + "')";
      const cost = a.cost ? '<span class="cost"> ' + a.cost + '</span>' : '';
      const risk = a.risk ? '<span class="risk"> ⚠' + a.risk + '</span>' : '';
      return '<button class="btn ' + (a.id === 'flee_city' ? 'primary' : '') + '" ' + disabled + ' onclick="' + onclick + '">' + a.label + cost + risk + '</button>';
    }).join('');
    return '<div class="actions">' + btns + '<button class="btn small" onclick="UI.toggleDrawer()">🎒 背包</button>'
      + '<button class="btn small" onclick="UI.openSave()">💾 存档</button>'
      + '<button class="btn small" onclick="UI.toMenu()">🏠 主菜单</button></div>';
  }
  function gameHTML() {
    const st = UI.state;
    const cls = [];
    if (st.attrs.spirit < 25) cls.push('low-spirit');
    if (st.attrs.health < 30) cls.push('hurt');
    let html = '<div class="screen game-screen' + (cls.length ? ' ' + cls.join(' ') : '') + '">'
      + statbarHTML(st) + UI.portraitHTML(st) + daylineHTML(st) + logHTML(st) + actionsHTML(st);
    if (UI.drawerOpen) html += UI.drawerHTML(st);
    if (st.pendingRescue) html += rescueModal();
    else if (st.pendingCombat) html += combatModal();
    else if (st.pendingEvent) html += eventModal();
    else if (UI.zoneModalOpen) html += zoneModal();
    else if (UI.itemModalOpen) html += itemModal(UI.itemModalCategory);
    else if (UI.saveModalOpen) html += saveModal();
    else if (UI.tradeOpen) html += tradeModal();
    return html + '</div>';
  }
  UI.toMenu = function () { UI.drawerOpen = false; UI.zoneModalOpen = false; UI.itemModalOpen = false; UI.saveModalOpen = false; UI.show('menu'); };
  UI.toggleDrawer = function () { UI.drawerOpen = !UI.drawerOpen; UI.zoneModalOpen = false; UI.itemModalOpen = false; UI.saveModalOpen = false; UI.render(); };
  UI.dropItem = function (id) {
    Game.removeItem(UI.state, id, 1, 'backpack');
    Game.autoSave(UI.state);
    UI.render();
  };

  // ================= 商人交易 =================
  UI.openTrade = function (mode) {
    UI.tradeOpen = true;
    UI.tradeMode = mode;
    UI.tradeCart = {};
    UI.tradeGive = { itemId: null, qty: 0 };
    UI.tradeTake = null;
    UI.render();
  };
  UI.closeTrade = function () {
    UI.tradeOpen = false;
    UI.tradeMode = null;
    UI.tradeCart = {};
    UI.tradeGive = { itemId: null, qty: 0 };
    UI.tradeTake = null;
    Game.autoSave(UI.state);
    UI.render();
  };
  UI.tradeCartAdd = function (id) {
    const cart = UI.tradeCart || (UI.tradeCart = {});
    if (UI.tradeMode === 'sell') {
      const owned = inventoryQty(UI.state, id);
      if ((cart[id] || 0) >= owned) { alert('没有更多可卖的了'); return; }
      cart[id] = (cart[id] || 0) + 1;
      tradeRerender();
      return;
    }
    if (UI.tradeMode === 'buy') {
      const st = UI.state;
      const it = Game.item(id);
      const has = Game.countItem(st, id, 'storage');
      if ((cart[id] || 0) + has >= it.stack) { alert('已到堆叠上限'); return; }
      let total = (cart[id] || 0) * it.value;
      let addSize = (cart[id] || 0) * it.size;
      Object.keys(cart).forEach(function (oid) {
        if (oid === id) return;
        const oit = Game.item(oid);
        total += cart[oid] * oit.value;
        addSize += cart[oid] * oit.size;
      });
      if (st.funds < total + it.value) { alert('资金不足'); return; }
      if (Game.storageUsed(st) + addSize + it.size > Game.storageCapacity(st)) { alert('储物空间不足'); return; }
    }
    cart[id] = (cart[id] || 0) + 1;
    tradeRerender();
  };
  UI.tradeCartSub = function (id) {
    const cart = UI.tradeCart || (UI.tradeCart = {});
    if ((cart[id] || 0) > 0) cart[id]--;
    if (!cart[id]) delete cart[id];
    tradeRerender();
  };
  UI.tradeGivePick = function (id) { UI.tradeGive = { itemId: id, qty: 1 }; tradeRerender(); };
  UI.tradeGiveQty = function (d) {
    const g = UI.tradeGive;
    if (!g.itemId) return;
    const owned = inventoryQty(UI.state, g.itemId);
    g.qty = Math.max(0, Math.min(owned, (g.qty || 0) + d));
    tradeRerender();
  };
  UI.tradeTakePick = function (id) { UI.tradeTake = id; tradeRerender(); };
  UI.confirmTrade = function () {
    const st = UI.state;
    const cart = UI.tradeCart || {};
    if (UI.tradeMode === 'buy') {
      let total = 0, addSize = 0;
      const plans = [];
      Object.keys(cart).forEach(function (id) {
        const it = Game.item(id);
        const has = Game.countItem(st, id, 'storage');
        const add = Math.max(0, Math.min(cart[id], it.stack - has));
        if (add <= 0) return;
        plans.push({ id: id, add: add });
        total += add * it.value;
        addSize += add * it.size;
      });
      if (!total) { alert('还没选要买的东西'); return; }
      if (st.funds < total) { alert('资金不足'); return; }
      if (Game.storageUsed(st) + addSize > Game.storageCapacity(st)) { alert('储物空间不足'); return; }
      st.funds = Math.max(0, st.funds - total);
      plans.forEach(function (p) { Game.addItem(st, p.id, p.add, 'storage'); });
      UI.log(st, [{ text: '你从商贩手里买了一批补给（支出 ' + total + ' 元）。', cls: 'good' }]);
      UI.closeTrade();
      return;
    }
    if (UI.tradeMode === 'sell') {
      let total = 0;
      Object.keys(cart).forEach(function (id) { total += cart[id] * Math.round(Game.item(id).value * 0.6); });
      if (!total) { alert('还没选要卖的东西'); return; }
      Object.keys(cart).forEach(function (id) { removeInventory(st, id, cart[id]); });
      st.funds += total;
      UI.log(st, [{ text: '你卖了一批物资给商贩（收入 ' + total + ' 元）。', cls: 'good' }]);
      UI.closeTrade();
      return;
    }
    const g = UI.tradeGive || {}, take = UI.tradeTake;
    if (!g.itemId || g.qty <= 0) { alert('请选择要给出的物品'); return; }
    if (!take) { alert('请选择要换取的物品'); return; }
    const git = Game.item(g.itemId), tit = Game.item(take);
    const giveVal = g.qty * git.value * 0.6;
    if (giveVal <= tit.value) { alert('给出的东西折算后不足以换取这件物品'); return; }
    if (Game.storageUsed(st) + tit.size > Game.storageCapacity(st)) { alert('储物空间不足'); return; }
    removeInventory(st, g.itemId, g.qty);
    Game.addItem(st, take, 1, 'storage');
    UI.log(st, [{ text: '你用' + git.name + '×' + g.qty + ' 换来了 ' + tit.name + '×1。', cls: 'good' }]);
    UI.closeTrade();
  };
  function inventoryRows() {
    const map = {};
    UI.state.backpack.concat(UI.state.storage).forEach(function (i) {
      if (!i.qty) return;
      map[i.itemId] = (map[i.itemId] || 0) + i.qty;
    });
    return Object.keys(map).map(function (id) { return { id: id, qty: map[id], it: Game.item(id) }; });
  }
  function inventoryQty(state, id) {
    const b = state.backpack.find(function (i) { return i.itemId === id; });
    const s = state.storage.find(function (i) { return i.itemId === id; });
    return (b ? b.qty : 0) + (s ? s.qty : 0);
  }
  function removeInventory(state, itemId, qty) {
    const fromStorage = Math.min(qty, Game.countItem(state, itemId, 'storage'));
    if (fromStorage > 0) Game.removeItem(state, itemId, fromStorage, 'storage');
    const rest = qty - fromStorage;
    if (rest > 0) Game.removeItem(state, itemId, rest, 'backpack');
  }
  function tradeRerender() {
    const el = document.getElementById('trade-scroll');
    const top = el ? el.scrollTop : 0;
    UI.render();
    const el2 = document.getElementById('trade-scroll');
    if (el2) el2.scrollTop = top;
  }
  function tradeModal() {
    const st = UI.state;
    const mode = UI.tradeMode;
    const head = { buy: '🛒 购买补给', sell: '💰 出售物资', barter: '🔄 以物易物' }[mode] || '交易';
    let body = '';
    if (mode === 'buy') {
      const rows = shopItems().map(function (it) {
        const qty = (UI.tradeCart || {})[it.id] || 0;
        return '<div class="shop-row"><div class="info">' + it.emoji + ' ' + it.name + '<br><span class="muted" style="font-size:11px">' + it.desc + ' · 单价 ' + it.value + '元</span></div>'
          + '<div class="controls"><button onclick="UI.tradeCartSub(\'' + it.id + '\')">-</button><span style="min-width:22px;text-align:center">' + qty + '</span><button onclick="UI.tradeCartAdd(\'' + it.id + '\')">+</button></div></div>';
      }).join('');
      const total = Object.keys(UI.tradeCart || {}).reduce(function (s, id) { return s + UI.tradeCart[id] * Game.item(id).value; }, 0);
      body = rows + '<div class="muted" style="text-align:center;margin:6px 0">合计 ' + total + ' 元</div>'
        + '<button class="btn primary" onclick="UI.confirmTrade()">✅ 确认买入</button>';
    } else if (mode === 'sell') {
      const rows = inventoryRows().map(function (r) {
        const qty = (UI.tradeCart || {})[r.id] || 0;
        return '<div class="shop-row"><div class="info">' + r.it.emoji + ' ' + r.it.name + ' ×' + r.qty + '<br><span class="muted" style="font-size:11px">' + r.it.desc + ' · 收购价 ' + Math.round(r.it.value * 0.6) + '元/件</span></div>'
          + '<div class="controls"><button onclick="UI.tradeCartSub(\'' + r.id + '\')">-</button><span style="min-width:22px;text-align:center">' + qty + '</span><button onclick="UI.tradeCartAdd(\'' + r.id + '\')">+</button></div></div>';
      }).join('') || '<div class="muted">没有可卖的物品</div>';
      const total = Object.keys(UI.tradeCart || {}).reduce(function (s, id) { return s + UI.tradeCart[id] * Math.round(Game.item(id).value * 0.6); }, 0);
      body = rows + '<div class="muted" style="text-align:center;margin:6px 0">预计收入 ' + total + ' 元</div>'
        + '<button class="btn primary" onclick="UI.confirmTrade()">✅ 确认出售</button>';
    } else if (mode === 'barter') {
      const giveRows = inventoryRows().map(function (r) {
        const sel = UI.tradeGive && UI.tradeGive.itemId === r.id;
        return '<button class="btn" style="' + (sel ? 'border-color:var(--accent)' : '') + '" onclick="UI.tradeGivePick(\'' + r.id + '\')">' + r.it.emoji + ' ' + r.it.name + ' ×' + r.qty + '<span class="cost"> 折算 ' + Math.round(r.it.value * 0.6) + '元/件</span></button>';
      }).join('') || '<div class="muted">没有可交换的物品</div>';
      const takeRows = shopItems().map(function (it) {
        const sel = UI.tradeTake === it.id;
        return '<button class="btn" style="' + (sel ? 'border-color:var(--accent)' : '') + '" onclick="UI.tradeTakePick(\'' + it.id + '\')">' + it.emoji + ' ' + it.name + '<span class="cost"> ' + it.value + '元</span></button>';
      }).join('');
      let info = '';
      if (UI.tradeGive && UI.tradeGive.itemId && UI.tradeGive.qty > 0 && UI.tradeTake) {
        const git = Game.item(UI.tradeGive.itemId), tit = Game.item(UI.tradeTake);
        const giveVal = UI.tradeGive.qty * git.value * 0.6;
        info = '<div class="muted" style="text-align:center;margin:6px 0">给出折算 ' + Math.round(giveVal) + ' 元 / 需 &gt; ' + tit.value + ' 元' + (giveVal > tit.value ? ' ✓' : ' ✗ 不够') + '</div>';
      }
      body = '<div class="muted">给出（选一件物品）</div>' + giveRows
        + (UI.tradeGive && UI.tradeGive.itemId ? '<div class="controls" style="justify-content:center;margin:6px 0"><button onclick="UI.tradeGiveQty(-1)">-</button><span style="min-width:22px;text-align:center">' + UI.tradeGive.qty + '</span><button onclick="UI.tradeGiveQty(1)">+</button></div>' : '')
        + '<div class="muted">换取（选一件）</div>' + takeRows + info
        + '<button class="btn primary" onclick="UI.confirmTrade()">🔄 确认交换</button>';
    }
    return '<div class="modal-mask"><div class="modal" id="trade-scroll"><h3>' + head + '</h3>'
      + '<p class="muted">资金 ' + st.funds.toLocaleString() + ' 元 · 储物 ' + Game.storageUsed(st) + '/' + Game.storageCapacity(st) + ' 格</p>'
      + body
      + '<button class="btn small" onclick="UI.closeTrade()">离开</button></div></div>';
  }

  UI.openZones = function () { UI.zoneModalOpen = true; UI.render(); };
  function zoneModal() {
    const st = UI.state;
    const rows = window.ZONES.map(function (z) {
      const cost = 1 + z.cost + Game.mod(st, 'scavengeCost', 0) + Game.mod(st, 'scavengeEnergy', 0);
      return '<button class="btn" onclick="UI.act(\'scavenge\',{zoneId:\'' + z.id + '\'})">' + z.emoji + ' ' + z.name
        + '<span class="cost"> 精力' + cost + ' · 风险' + z.risk + '</span></button>';
    }).join('');
    return '<div class="modal-mask"><div class="modal"><h3>🧭 去哪里搜刮？</h3>' + rows
      + '<button class="btn small" onclick="UI.closeModals()">取消</button></div></div>';
  }
  UI.openItems = function (cat) { UI.itemModalOpen = true; UI.itemModalCategory = cat; UI.render(); };
  function itemModal(cat) {
    const st = UI.state;
    const arr = st.backpack.concat(st.storage).filter(function (i) {
      return i.qty > 0 && Game.item(i.itemId).category === cat;
    });
    const rows = arr.map(function (i) {
      const it = Game.item(i.itemId);
      return '<button class="btn" onclick="UI.act(\'use_item\',{itemId:\'' + i.itemId + '\'})">' + it.emoji + ' ' + (i.quality ? '优质·' : '') + it.name + ' ×' + i.qty
        + '<span class="cost"> ' + it.desc + '</span></button>';
    }).join('') || '<div class="muted">没有可用的' + (cat === 'food' ? '食物' : '饮品') + '</div>';
    return '<div class="modal-mask"><div class="modal"><h3>' + (cat === 'food' ? '🍽️ 吃点什么' : '💧 喝点什么') + '</h3>' + rows
      + '<button class="btn small" onclick="UI.closeModals()">取消</button></div></div>';
  }
  function eventModal() {
    const pe = UI.state.pendingEvent;
    const ev = pe._ev;
    const opts = ev.options.map(function (o, i) {
      const unmet = o.needs && !o.needs(UI.state);
      const hasCheck = o.check ? ' <span class="risk">检定</span>' : '';
      return '<button class="btn" ' + (unmet ? 'disabled' : '') + ' onclick="UI.resolveEvent(' + i + ')">' + o.label + hasCheck + '</button>';
    }).join('');
    return '<div class="modal-mask"><div class="modal"><h3>💥 突发</h3><p style="line-height:1.7">' + pe.text + '</p><div style="margin-top:10px">' + opts + '</div></div></div>';
  }
  UI.resolveEvent = function (idx) {
    const st = UI.state;
    const logs = [];
    Game.resolveEventOption(st, idx, logs);
    UI.log(st, logs);
    if (st.ending) { UI.show('ending'); return; }
    if (st.flags.tradeBuy || st.flags.tradeSell || st.flags.tradeBarter) {
      const mode = st.flags.tradeBuy ? 'buy' : (st.flags.tradeSell ? 'sell' : 'barter');
      st.flags.tradeBuy = false;
      st.flags.tradeSell = false;
      st.flags.tradeBarter = false;
      UI.openTrade(mode);
      return;
    }
    Game.autoSave(st);
    UI.render();
  };
  function combatModal() {
    return '<div class="modal-mask"><div class="modal"><h3>🧟 战斗！</h3><p>选择你的应对方式：</p>'
      + '<button class="btn primary" onclick="UI.act(\'combat\',{choice:\'fight\',zoneId:\'' + UI.state.pendingCombat.zoneId + '\'})">⚔️ 正面战斗</button>'
      + '<button class="btn" onclick="UI.act(\'combat\',{choice:\'sneak\',zoneId:\'' + UI.state.pendingCombat.zoneId + '\'})">🤫 潜行绕过</button>'
      + '<button class="btn" onclick="UI.act(\'combat\',{choice:\'flee\',zoneId:\'' + UI.state.pendingCombat.zoneId + '\'})">🏃 逃跑</button></div></div>';
  }
  function rescueModal() {
    return '<div class="modal-mask"><div class="modal"><h3>🚁 救援抵达！</h3>'
      + '<p style="line-height:1.7">军方直升机就停在不远处，扩音器里催促着幸存者登机。你终于撑到了这一天。</p>'
      + '<button class="btn primary" onclick="UI.rescueChoice(\'board\')">🚁 上车撤离</button>'
      + '<button class="btn" onclick="UI.rescueChoice(\'stay\')">😔 选择留下（进入硬核模式）</button></div></div>';
  }
  UI.rescueChoice = function (choice) {
    const st = UI.state;
    st.pendingRescue = false;
    if (choice === 'board') {
      st.ending = { id: 'rescue', cause: '迟来的救援' };
      UI.show('ending');
      return;
    }
    st.flags.refusedRescue = true;
    st.flags.wasteland = true;
    UI.log(st, [{ text: '你拒绝了救援。城市的深处，还有你没做完的事。', cls: 'warn' }]);
    Game.autoSave(st);
    UI.render();
  };
  UI.openSave = function () { UI.saveModalOpen = true; UI.render(); };
  function saveModal() {
    let rows = '';
    for (let i = 1; i <= 3; i++) {
      const all = Game.loadAll();
      const has = !!(all['slot' + i] && all['slot' + i].state);
      const info = all['slot' + i] ? new Date(all['slot' + i].savedAt).toLocaleString() : '';
      rows += '<div class="shop-row"><div class="info">槽位 ' + i + (has ? '<br><span class="muted" style="font-size:11px">' + info + '</span>' : '') + '</div>'
        + '<button class="btn small" style="width:auto;margin:0" onclick="UI.saveSlot(' + i + ')">保存</button>'
        + (has ? '<button class="btn small" style="width:auto;margin:0" onclick="UI.loadSlot(' + i + ')">读取</button>' : '')
        + '</div>';
    }
    return '<div class="modal-mask"><div class="modal"><h3>💾 存档</h3><p class="muted">自动存档每次行动后更新</p>' + rows
      + '<button class="btn small" onclick="UI.closeModals()">关闭</button></div></div>';
  }
  UI.saveSlot = function (n) {
    Game.save(UI.state, 'slot' + n);
    UI.render();
  };
  UI.loadSlot = function (n) {
    const s = Game.load('slot' + n);
    if (s) { UI.state = s; UI.closeModals(); UI.show('game'); }
    else alert('该槽位为空');
  };
  UI.closeModals = function () { UI.zoneModalOpen = false; UI.itemModalOpen = false; UI.saveModalOpen = false; UI.render(); };

  // ================= 结算 =================
  function endingHTML() {
    const st = UI.state;
    const e = st.ending || { id: 'death', cause: '未知' };
    const icon = { death: '💀', rescue: '🚁', wasteland: '🏕️', escape: '🚗', xiangzi_mad: '🩸' }[e.id] || '💀';
    const title = { death: '死亡', rescue: '迟来的救援', wasteland: '废土余生', escape: '逃出生天', xiangzi_mad: '疯魔' }[e.id] || '结局';
    const desc = {
      death: '你没能撑到最后。' + (e.cause ? '死因：' + e.cause + '。' : ''),
      rescue: '你登上了军方的直升机。城市在机翼下远去，你活着离开了这里。',
      wasteland: '你拒绝了救援，靠着一身本事硬扛到了第 42 天。水电网早已断绝，但你活了下来——成为真正的末日独狼。',
      escape: '你集齐了地图、车辆和汽油，冲破了尸潮与路障。前方是安全区的灯火。',
      xiangzi_mad: '你把认识的人都杀光了。最后一个于艾玛，到死都以为你在开玩笑。城市安静下来后，你坐在空荡荡的庇护所里，突然想不起自己为什么要活下去。'
    }[e.id] || '';
    return '<div class="screen ending"><div class="icon">' + icon + '</div><h1>' + title + '</h1>'
      + '<p>' + desc + '</p>'
      + '<div class="stat-line">存活天数：' + st.day + ' 天</div>'
      + '<div class="stat-line">角色：' + Game.character(st.characterId).name + ' · 房屋：' + Game.house(st).name + '</div>'
      + '<div class="stat-line">词条：' + Game.trait(st.traitId).name + '</div>'
      + '<div style="margin-top:16px"><button class="btn primary" onclick="UI.newGame()">🔄 再来一局</button>'
      + '<button class="btn" onclick="UI.show(\'menu\')">🏠 主菜单</button></div></div>';
  }
})();
