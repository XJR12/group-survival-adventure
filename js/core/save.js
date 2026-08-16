// ============================================================
// 核心：存档（localStorage，自动 + 多槽手动，版本迁移）
// ============================================================
(function () {
  const Game = window.Game = window.Game || {};
  const KEY = 'djs_save_v1';

  Game.migrate = function (state) {
    if (!state || typeof state !== 'object') return null;
    if (!state.schemaVersion) state.schemaVersion = 1;
    state.attrs = state.attrs || { spirit: 100, hunger: 100, thirst: 100, health: 100, energy: 100, safety: 50 };
    state.backpack = state.backpack || [];
    state.storage = state.storage || [];
    state.flags = state.flags || {};
    state.status = state.status || {};
    state.logs = state.logs || [];
    if (state.pendingEvent && state.pendingEvent.id) {
      const ev = window.EVENTS.find(function (e) { return e.id === state.pendingEvent.id; });
      if (ev) {
        state.pendingEvent._ev = ev;
        state.pendingEvent.options = ev.options.map(function (o) {
          return { label: o.label, needs: !!o.needs, hasCheck: !!o.check };
        });
      }
    }
    state.roundInDay = state.roundInDay || 0;
    if (typeof state.actionsLeft !== 'number') state.actionsLeft = 3;
    return state;
  };

  Game.save = function (state, slot) {
    slot = slot || 'auto';
    try {
      const all = Game.loadAll();
      all[slot] = { version: 1, savedAt: Date.now(), state: JSON.parse(JSON.stringify(state)) };
      localStorage.setItem(KEY, JSON.stringify(all));
      return true;
    } catch (e) { return false; }
  };
  Game.load = function (slot) {
    const all = Game.loadAll();
    const d = all[slot || 'auto'];
    if (!d || !d.state) return null;
    return Game.migrate(d.state);
  };
  Game.loadAll = function () {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  };
  Game.hasSave = function () {
    const all = Game.loadAll();
    return !!(all.auto && all.auto.state);
  };
  Game.autoSave = function (state) { Game.save(state, 'auto'); };
  Game.clearSlot = function (slot) {
    const all = Game.loadAll();
    delete all[slot];
    localStorage.setItem(KEY, JSON.stringify(all));
  };
})();
