# UI 目录

UI 逻辑挂在 `UI` 命名空间下。`render.js` 是主渲染文件，`backpack.js` 和 `portrait.js` 提供局部模块。

## render.js：主界面与交互

### 生命周期

| 方法 | 作用 |
|---|---|
| `UI.init` | 入口初始化，显示主菜单 |
| `UI.show` | 切换屏幕并重绘 |
| `UI.render` | 根据当前屏幕生成 HTML |
| `UI.log` | 把日志写入 `state.logs` |
| `UI.act` | 执行一次玩家行动并重绘 |

### 开局流程

| 方法 | 作用 |
|---|---|
| `UI.newGame` | 开始新游戏，清空临时状态 |
| `UI.resume` | 读取自动存档 |
| `UI.pickChar` | 选择角色或随机抽取 |
| `UI.rerollTrait` / `UI.acceptTrait` | 重抽词条 / 接受词条 |
| `UI.rerollHouse` / `UI.acceptHouse` | 重随机房屋 / 确认房屋 |
| `UI.shopPrice` | 计算商店单价 |
| `UI.storageUsedWithCart` | 计算购物车占用的储物 |
| `UI.cartAdd` / `UI.cartSub` / `UI.finishShop` | 囤货购物车加减与结算 |

### 游戏界面

| 方法 | 作用 |
|---|---|
| `UI.toMenu` | 返回主菜单 |
| `UI.toggleDrawer` | 开关背包抽屉 |
| `UI.dropItem` | 丢弃背包里的物品 |
| `UI.openZones` | 打开探索区域弹窗 |
| `UI.openItems` | 打开食物/饮品选择弹窗 |
| `UI.resolveEvent` | 结算当前事件选项 |
| `UI.rescueChoice` | 处理第 30 天救援选择 |
| `UI.openSave` / `UI.saveSlot` / `UI.loadSlot` | 打开存档页、保存、读取 |
| `UI.closeModals` | 关闭普通弹窗 |

### 商贩交易

| 方法 | 作用 |
|---|---|
| `UI.openTrade` / `UI.closeTrade` | 打开/关闭商贩弹窗 |
| `UI.tradeCartAdd` / `UI.tradeCartSub` | 购买/出售购物车加减 |
| `UI.tradeGivePick` / `UI.tradeGiveQty` | 以物易物：选择给出物品和数量 |
| `UI.tradeTakePick` | 以物易物：选择换取物品 |
| `UI.confirmTrade` | 确认交易 |

`render.js` 里还有 `menuHTML`、`charHTML`、`traitHTML`、`houseHTML`、`shopHTML`、`gameHTML`、`zoneModal`、`itemModal`、`eventModal`、`combatModal`、`saveModal`、`tradeModal`、`endingHTML` 等私有函数，只负责生成对应 HTML。

## backpack.js：背包抽屉

| 方法 | 作用 |
|---|---|
| `UI.drawerHTML` | 生成随身背包和房屋储物的抽屉 HTML |

## portrait.js：人物立绘

| 方法 | 作用 |
|---|---|
| `UI.portraitHTML` | 生成立绘区域，无图片时显示占位 |

## 弹窗状态

`UI` 上有一组布尔状态控制当前显示哪个弹窗：

| 状态 | 作用 |
|---|---|
| `UI.drawerOpen` | 背包抽屉是否打开 |
| `UI.zoneModalOpen` | 探索区域弹窗是否打开 |
| `UI.itemModalOpen` | 食物/饮品弹窗是否打开 |
| `UI.saveModalOpen` | 存档弹窗是否打开 |
| `UI.tradeOpen` | 商贩弹窗是否打开 |
