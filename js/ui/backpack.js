// ============================================================
// UI：背包抽屉
// ============================================================
(function () {
  const UI = window.UI = window.UI || {};
  UI.drawerHTML = function (state) {
    const rows = [];
    const groups = [
      { title: '🎒 随身背包（' + Game.carriedSize(state) + '/' + Game.carryCapacity(state) + '）', arr: state.backpack },
      { title: '🏠 房屋储物（' + Game.storageUsed(state) + '/' + Game.storageCapacity(state) + '）', arr: state.storage }
    ];
    groups.forEach(function (g) {
      rows.push('<div class="muted" style="padding:8px 4px 4px">' + g.title + '</div>');
      if (!g.arr.length) rows.push('<div class="muted" style="padding:4px 6px 8px">空空如也</div>');
      g.arr.forEach(function (i) {
        const it = Game.item(i.itemId);
        if (!it) return;
        const usable = Game.itemUsable(state, it);
        const isBackpack = g.title.indexOf('背包') >= 0;
        rows.push('<div class="item-row"><span class="nm">' + it.emoji + ' ' + (i.quality ? '优质·' : '') + it.name + '<br><span class="muted" style="font-size:11px">' + it.desc + '</span></span>'
          + '<span class="qty">×' + i.qty + '</span>'
          + (usable ? '<button class="btn small" style="width:auto;margin:0" onclick="UI.act(\'use_item\',{itemId:\'' + i.itemId + '\'})">使用</button>' : '')
          + (isBackpack ? '<button class="btn small danger" style="width:auto;margin:0 0 0 4px" onclick="UI.dropItem(\'' + i.itemId + '\')">丢</button>' : '')
          + '</div>');
      });
    });
    return '<div class="drawer"><div class="drawer-head"><b>📦 物品</b><button class="btn small" style="width:auto;margin:0" onclick="UI.toggleDrawer()">✕ 关闭</button></div>'
      + '<div class="drawer-body">' + rows.join('') + '</div></div>';
  };
})();
