# JS 源码目录

这里是游戏的全部逻辑代码。所有脚本都通过 `index.html` 的 `<script>` 标签按顺序加载，因此加载顺序就是依赖顺序。

## 加载顺序

1. 数据层：`data/items.js`、`data/traits.js`、`data/characters.js`、`data/houses.js`、`data/zones.js`、`data/events.js`
2. 核心逻辑：`core/state.js`、`core/save.js`、`core/combat.js`、`core/event.js`、`core/time.js`、`core/actions.js`
3. UI 层：`ui/portrait.js`、`ui/backpack.js`、`ui/render.js`
4. 入口：`main.js`

## 全局命名空间

| 全局对象 | 作用 |
|---|---|
| `Game` | 游戏核心逻辑，如状态、行动、战斗、时间、事件、存档 |
| `UI` | 界面渲染与玩家交互入口 |
| `ITEMS` / `ITEM_MAP` | 物品数据数组/按 id 索引 |
| `TRAITS` / `TRAIT_MAP` | 词条数据数组/按 id 索引 |
| `CHARACTERS` / `CHARACTER_MAP` | 角色数据数组/按 id 索引 |
| `HOUSES` / `HOUSE_MAP` | 房屋数据数组/按 id 索引 |
| `ZONES` / `ZONE_MAP` | 探索区域数据数组/按 id 索引 |
| `EVENTS` | 事件池数组 |

## 一次行动怎么跑起来

```text
玩家点击按钮
  -> UI.act(actionId, params)
  -> Game.doAction(state, actionId, params)
  -> Game.endRound(state, logs)  或 Game.nightPhase(state, logs)
  -> 可能触发事件 Game.rollEvent / Game.triggerEvent
  -> UI.render() 重新绘制页面
```

## 子目录

| 目录 | 作用 | 详情 |
|---|---|---|
| `data/` | 所有可编辑的游戏内容数据 | [data/README.md](data/README.md) |
| `core/` | 状态、行动、战斗、时间、事件、存档等核心逻辑 | [core/README.md](core/README.md) |
| `ui/` | 页面渲染、弹窗、背包、立绘 | [ui/README.md](ui/README.md) |
| `debug/` | 开发用模拟器和复现脚本，不进入 `index.html` | [debug/README.md](debug/README.md) |

## 找代码建议

- 改数值、加物品/事件：看 `data/` 和 `docs/内容编辑指南.md`。
- 改行动规则：看 `core/actions.js`。
- 改每日衰减和睡眠：看 `core/time.js`。
- 改事件效果结算：看 `core/event.js`。
- 改按钮和弹窗：看 `ui/render.js`。
