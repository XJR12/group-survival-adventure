// 问题复现（开发用）：node js/debug/bug_repro.js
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
  page.on('dialog', d => d.dismiss());

  await page.goto(URL);
  await page.waitForTimeout(300);
  await page.click('text=开始新游戏');
  await page.waitForTimeout(200);
  // 选四川祥子（600元，最容易暴露负数问题）
  await page.locator('.char-card', { hasText: '四川祥子' }).locator('button', { hasText: '选择' }).click();
  await page.waitForTimeout(200);
  await page.click('text=接受词条');
  await page.waitForTimeout(200);
  await page.click('text=就是这里');
  await page.waitForTimeout(200);

  // 疯狂点饮用水 +
  const waterRow = page.locator('.shop-row').filter({ has: page.locator('button[onclick="UI.cartAdd(\'water\')"]') });
  for (let i = 0; i < 100; i++) {
    await waterRow.locator('button', { hasText: '+' }).click();
  }
  const qtyText = await waterRow.locator('.controls span').textContent();
  const fundsText = await page.textContent('.subtitle');
  console.log('饮用水购物车数量 =', qtyText);
  console.log('囤货页资金行 =', fundsText.replace(/\s+/g, ' '));

  await page.click('text=正式开始生存');
  await page.waitForTimeout(300);
  const dayline = await page.textContent('.dayline');
  const fundsMatch = dayline.match(/💰\s*([-\d,]+)/);
  console.log('开局后资金 =', fundsMatch ? fundsMatch[1] : '未找到', '| 天数行 =', dayline.replace(/\s+/g, ' '));

  await browser.close();
})().catch(e => { console.error('FATAL ' + e); process.exit(1); });
