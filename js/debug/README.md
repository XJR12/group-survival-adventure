# 开发调试脚本

这些脚本是开发用的，不会被 `index.html` 加载，也不会进入正式游戏。

| 文件 | 用途 | 运行方式 |
|---|---|---|
| `sim.js` | 无 UI 自动模拟 N 局，统计结局分布和平均存活天数 | `node js/debug/sim.js 100` |
| `ending_test.js` | 验证 4 个结局是否都能触发 | `node js/debug/ending_test.js` |
| `ui_smoke.js` | 浏览器页面冒烟测试 | 需要 Playwright 和 Edge |
| `bug_repro.js` | 复现囤货页资金负数问题 | 需要 Playwright 和 Edge |
| `trade_repro.js` | 复现商贩交易资金问题 | 需要 Playwright 和 Edge |

## 注意

`ui_smoke.js`、`bug_repro.js`、`trade_repro.js` 里仍硬编码了旧机器路径 `C:/Users/帕宝机器人/...` 和 `E:/群友生存大冒险/...`，迁移到当前目录后需要先改成当前项目路径再运行。
