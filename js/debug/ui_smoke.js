// 页面冒烟测试（开发用）：node js/debug/ui_smoke.js
const os = require('os');
const path = require('path');
const fs = require('fs');
const { chromium } = require('C:/Users/帕宝机器人/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const { pathToFileURL } = require('url');

const SHOT_DIR = path.join(os.tmpdir(), 'djs_shots');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const URL = pathToFileURL(path.join(__dirname, '..', '..', 'index.html')).href;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('✓ ' + name); }
  else { fail++; console.log('✗ ' + name + (extra ? ' | ' + extra : '')); }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));

  await page.goto(URL);
  await page.waitForTimeout(400);
  ok('主菜单渲染', (await page.textContent('#app')).indexOf('末日生存') >= 0);
  const layout = await page.evaluate(() => ({
    scrollW: document.body.scrollWidth, viewW: window.innerWidth,
    appH: document.getElementById('app').offsetHeight, viewH: window.innerHeight
  }));
  ok('无横向滚动（移动端布局）', layout.scrollW <= layout.viewW, JSON.stringify(layout));
  ok('App 铺满视口高度', layout.appH >= layout.viewH - 2, JSON.stringify(layout));
  await page.screenshot({ path: path.join(SHOT_DIR, '1_menu.png') });

  await page.click('text=开始新游戏');
  await page.waitForTimeout(250);
  const charCount = await page.locator('.char-card').count();
  ok('角色选择：5 个角色卡片', charCount === 5, 'count=' + charCount);

  await page.click('text=随机抽取');
  await page.waitForTimeout(250);
  ok('词条界面有稀有度徽章', await page.locator('.badge').count() >= 1);
  const traitName = (await page.textContent('.trait-card .nm')).trim();

  await page.click('text=接受词条');
  await page.waitForTimeout(250);
  ok('房屋界面显示房屋名', (await page.textContent('.trait-card .nm')).trim().length > 0);

  await page.click('text=就是这里');
  await page.waitForTimeout(250);
  ok('囤货界面有资金与储物', (await page.textContent('#app')).indexOf('资金') >= 0);
  const shopRows = await page.locator('.shop-row').count();
  ok('囤货列表有可买物品', shopRows > 5, 'rows=' + shopRows);
  await page.screenshot({ path: path.join(SHOT_DIR, '5_shop.png') });

  await page.click('text=正式开始生存');
  await page.waitForTimeout(400);
  const statCount = await page.locator('.stat').count();
  ok('游戏界面六属性栏', statCount === 6, 'count=' + statCount);
  ok('立绘占位区存在', await page.locator('.portrait-wrap').count() === 1);
  ok('行动按钮存在', await page.locator('.actions .btn').count() >= 6);
  ok('日志显示第1天', (await page.textContent('.log')).indexOf('第 1 天') >= 0);
  await page.screenshot({ path: path.join(SHOT_DIR, '6_game.png') });

  // 背包抽屉
  await page.click('text=背包');
  await page.waitForTimeout(200);
  ok('背包抽屉打开（随身背包+房屋储物）', await page.locator('.drawer').count() === 1);
  await page.click('.drawer-head button');
  await page.waitForTimeout(150);

  // 搜刮区域弹窗
  await page.click('text=外出搜刮');
  await page.waitForTimeout(200);
  const zoneCount = await page.locator('.modal .btn').count();
  ok('搜刮区域选择弹窗（8个区域）', zoneCount >= 8, 'count=' + zoneCount);
  await page.click('.modal .btn.small');
  await page.waitForTimeout(150);

  // 存/取档弹窗
  await page.click('text=存档');
  await page.waitForTimeout(200);
  ok('存档弹窗含3个槽位', await page.locator('.shop-row').count() === 3);
  await page.click('text=关闭');
  await page.waitForTimeout(150);

  // 执行休息行动
  const before = await page.textContent('.dayline');
  const mBefore = before.match(/行动 (\d)\/3/);
  const leftBefore = mBefore ? parseInt(mBefore[1], 10) : -1;
  await page.click('text=休息');
  await page.waitForTimeout(300);
  const after = await page.textContent('.dayline');
  ok('行动后进入午间且行动数-1', after.indexOf('午') >= 0 && after.indexOf((leftBefore - 1) + '/3') >= 0, before + ' -> ' + after);

  const realErrors = errors.filter(function (e) { return e.indexOf('ERR_FILE_NOT_FOUND') < 0; });
  ok('无意外页面错误', realErrors.length === 0, JSON.stringify(realErrors));
  console.log('词条示例：' + traitName);
  console.log('---');
  console.log('通过 ' + pass + ' / 失败 ' + fail);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL ' + e); process.exit(1); });
