# 末日生存文字游戏

一个纯前端、离线的文字生存游戏。双击 `index.html` 即可游玩，不需要安装依赖，也不需要联网。

## 快速开始

- 游玩：双击 `index.html`
- 冒烟模拟：`node js/debug/sim.js 2`
- 结局验证：`node js/debug/ending_test.js`

## 玩法要点

玩家需要管理精神、饥饿、口渴、健康、精力、安全度六个属性。每天有早/午/晚 3 个行动轮，通过休息、进食饮水、搜刮、战斗、守夜、社交等方式活下去，直到救援抵达或达成其他结局。

详细规则见[游戏玩法.md](游戏玩法.md)。

## 目录导航

| 目录/文件 | 作用 | 详情 |
|---|---|---|
| `index.html` | 游戏入口，按顺序加载所有 JS | |
| `css/` | 深色末日风样式 | [css/README.md](css/README.md) |
| `assets/` | 人物立绘等静态资源 | [assets/README.md](assets/README.md) |
| `docs/` | 策划、实现方案、内容编辑指南 | [docs/README.md](docs/README.md) |
| `js/` | 全部游戏源代码 | [js/README.md](js/README.md) |
| `待修复bug.md` | 已知问题与待确认 bug 清单 | |

## 当前状态

已知问题记录在[待修复bug.md](待修复bug.md)，修复前请先确认预期行为。
