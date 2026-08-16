// ============================================================
// UI：人物立绘占位
// 将头像/半身图命名为 assets/portraits/{角色id}.png 即可自动显示
// ============================================================
(function () {
  const UI = window.UI = window.UI || {};
  UI.portraitHTML = function (state) {
    const ch = Game.character(state.characterId);
    const id = ch.portrait || ch.id;
    return '<div class="portrait-wrap">'
      + '<div class="portrait-fallback"><span class="big">' + ch.emoji + '</span><span>' + ch.name + '</span></div>'
      + '<img style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1" src="assets/portraits/' + id + '.png" alt="' + ch.name + '" onerror="this.remove();">'
      + '</div>';
  };
})();
