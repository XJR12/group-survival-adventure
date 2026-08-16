# 核心逻辑目录

核心逻辑全部挂在 `Game` 命名空间下，按职责拆成 6 个文件。

## state.js：状态与通用工具

| 方法 | 作用 |
|---|---|
| `Game.rand` / `Game.pick` / `Game.clamp` | 随机数、随机取元素、数值夹取 |
| `Game.item` / `Game.trait` / `Game.character` / `Game.house` / `Game.zone` / `Game.event` | 按 id 读取数据 |
| `Game.mod` | 汇总词条、房屋、角色、临时修正器 |
| `Game.traitBool` | 判断词条是否带某个布尔效果 |
| `Game.maxAttr` | 属性上限（目前只有精神上限可被修正） |
| `Game.hasItem` / `Game.countItem` / `Game.addItem` / `Game.removeItem` / `Game.loseRandomItem` | 物品增删查 |
| `Game.carryCapacity` / `Game.storageCapacity` / `Game.carriedSize` / `Game.storageUsed` / `Game.carryFree` | 背包与储物容量计算 |
| `Game.rollTrait` / `Game.rollHouse` | 随机词条 / 随机房屋 |
| `Game.createState` | 创建一局新游戏的状态对象 |
| `Game.checkEnding` | 判定是否进入结局 |
| `Game.daysNoContact` / `Game.recordContact` | 记录与活人的接触天数 |

## combat.js：检定与战斗

| 方法 | 作用 |
|---|---|
| `Game.check` | d100 统一检定，含难度、属性修正、词条修正、大成功/大失败 |
| `Game.encounterChance` | 计算探索区域遭遇丧尸概率 |
| `Game.resolveCombat` | 处理正面战斗/潜行/逃跑三种战斗选择 |
| `Game.scavengeLoot` | 根据区域掉落表结算搜刮结果 |

## event.js：事件引擎

| 方法 | 作用 |
|---|---|
| `Game.attrName` | 属性 key 转中文名 |
| `Game.applyEffects` | 按事件效果数组执行 `op` 操作 |
| `Game.rollEvent` | 从事件池按条件、权重随机抽事件 |
| `Game.triggerFixedEvents` | 触发每日清晨/夜间的固定事件 |
| `Game.triggerEvent` | 把事件挂到 `pendingEvent`，等待玩家选择 |
| `Game.resolveEventOption` | 结算玩家选择，包括检定、连锁事件 |
| `Game.randomEventChance` | 计算每次行动后刷随机事件的概率 |

## time.js：时间与每日结算

| 方法 | 作用 |
|---|---|
| `Game.roundDecay` | 每个行动轮结束后的属性衰减 |
| `Game.endRound` | 结束一个行动轮，行动点不足时进入夜间 |
| `Game.nightPhase` | 夜间结算：固定事件、宠物喂食、伴侣、睡眠恢复、夜袭、次日清晨 |
| `Game.companionNightLogs` | 女友/室友/队友的夜间随机小事 |
| `Game.nightAttack` | 夜袭判定与伤害结算 |
| `Game.dailyMorning` | 每天清晨的固定事件、词条奖励、状态效果 |

## actions.js：玩家行动

| 方法 | 作用 |
|---|---|
| `Game.actionCost` | 计算一次行动的实际精力消耗 |
| `Game.spendEnergy` | 扣精力和写日志 |
| `Game.itemUsable` | 判断物品当前是否可用 |
| `Game.findItem` | 在背包和储物里找物品 |
| `Game.useItem` | 使用物品：吃东西、喝水、医疗、阅读、游戏、建材等 |
| `Game.canFlee` | 判断是否满足开车逃离条件 |
| `Game.availableActions` | 根据当前状态生成可执行行动列表 |
| `Game.doAction` | 统一入口：休息、进食、搜刮、战斗、净化、钓鱼、修车、社交、守夜、睡觉、逃离 |

## save.js：存档

| 方法 | 作用 |
|---|---|
| `Game.migrate` | 旧档字段迁移和补默认值 |
| `Game.save` | 保存到指定槽位 |
| `Game.load` | 读取指定槽位 |
| `Game.loadAll` | 读取全部存档 |
| `Game.hasSave` | 判断自动存档是否存在 |
| `Game.autoSave` | 保存到自动槽位 |
| `Game.clearSlot` | 清空指定槽位 |

## 核心调用链

```text
Game.doAction
  -> Game.useItem / Game.resolveCombat / Game.scavengeLoot
  -> Game.endRound
       -> Game.roundDecay
       -> Game.nightPhase
            -> Game.triggerFixedEvents
            -> Game.nightAttack
            -> Game.dailyMorning
  -> Game.rollEvent / Game.triggerEvent
```
