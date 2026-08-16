// 交易负钱复现（开发用）：node js/debug/trade_repro.js
const path = require('path');
const { chromium } = require('C:/Users/帕宝机器人/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core');
const { pathToFileURL } = require('url');
const URL = pathToFileURL(path.join(__dirname, '..', '..', 'index.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const alerts = [];
  page.on('dialog', d => { alerts.push(d.message()); d.dismiss(); });

  await page.goto(URL);
  await page.waitForTimeout(300);
  await page.click('text=开始新游戏');
  await page.waitForTimeout(200);
  await page.locator('.char-card', { hasText: '四川祥子' }).locator('button', { hasText: '选择' }).click();
  await page.waitForTimeout(200);
  await page.click('text=接受词条');
  await page.waitForTimeout(200);
  await page.click('text=就是这里');
  await page.waitForTimeout(200);
  await page.click('text=正式开始生存');
  await page.waitForTimeout(300);

  // 先清掉可能存在的剧情事件，再打开商贩购买
  for (let i = 0; i < 5; i++) {
    const evModal = page.locator('.modal h3', { hasText: '突发' });
    if (await evModal.count()) {
      await page.locator('.modal button').first().click();
      await page.waitForTimeout(200);
    } else break;
  }
  await page.evaluate(() => {
    UI.state.funds = 60;
    UI.openTrade('buy');
  });
  await page.waitForTimeout(200);

  const modalCount = await page.locator('.modal').count();
  console.log('交易弹窗数 =', modalCount);
  if (!modalCount) {
    console.log('页面内容前120字 =', (await page.textContent('#app')).slice(0, 120));
    await browser.close();
    return;
  }
  const rowCount = await page.locator('.modal .shop-row').count();
  const htmlSample = await page.locator('.modal').evaluate(el => el.innerHTML.slice(0, 600));
  console.log('交易行数 =', rowCount);
  console.log('弹窗HTML前600字 =', htmlSample);
  const waterRow = page.locator('.modal .shop-row').filter({
    has: page.locator('button[onclick="UI.tradeCartAdd(\'water\')"]')
  });
  console.log('waterRow 数量 =', await waterRow.count());
  for (let i = 0; i < 20; i++) {
    await waterRow.locator('button', { hasText: '+' }).click();
  }
  const totalText = await page.textContent('.modal');
  const m = totalText.match(/合计\s*(\d+)/);
  console.log('购物车合计(预期60，单价20×3) =', m ? m[1] : '?');

  await page.click('text=确认买入');
  await page.waitForTimeout(300);
  const dayline = await page.textContent('.dayline');
  const fm = dayline.match(/💰\s*([-\d,]+)/);
  console.log('买入后资金 =', fm ? fm[1] : '?', '| 弹窗提示 =', JSON.stringify(alerts));
  console.log('天数行 =', dayline.replace(/\s+/g, ' '));
  await browser.close();
})().catch(e => { console.error('FATAL ' + e); process.exit(1); });
