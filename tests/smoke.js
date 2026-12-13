// 无头浏览器冒烟测试：起一个本地静态服务器，开局、玩 30 秒、召唤首领、无尽模式、结算、排行榜、手机尺寸。
// Headless smoke test: serves the game locally, starts a run, plays ~30 s, then exercises bosses,
// endless mode, game-over, the leaderboard and a phone-sized viewport. Fails on any console error.
//
// 用法 / Usage:
//   npm i -D playwright && npx playwright install chromium
//   node tests/smoke.js [截图目录 screenshot-dir]
// 也可以用本机 Chrome / or use an installed Chrome:  CHROME_PATH=/path/to/chrome node tests/smoke.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'ember-vigil-smoke');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };

function serve() {
  const srv = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(ROOT, p === '/' ? 'index.html' : p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ chromiumSandbox: true, executablePath: process.env.CHROME_PATH || undefined });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  // 外部字体请求直接失败，验证离线也能玩 / block web fonts to prove the game works offline
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  pg.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.location().url || '')) errs.push('console: ' + m.text()); });
  await pg.goto(base + '#debug');
  await pg.waitForTimeout(500);
  await pg.click('#btnStart'); await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT + '/1-select.png' });

  // 标准模式：真实操作玩 30 秒，升级时选第一张卡
  await pg.click('#btnGo'); await pg.waitForTimeout(300);
  const dirs = ['KeyD', 'KeyS', 'KeyA', 'KeyW']; const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const k = dirs[Math.floor((Date.now() - t0) / 1500) % 4];
    await pg.keyboard.down(k); await pg.waitForTimeout(400); await pg.keyboard.up(k);
    const m = await pg.evaluate(() => window.__EV.S.modal);
    if (m === 'level') await pg.keyboard.press('1');
    if (m === 'chest') await pg.keyboard.press('Enter');
  }
  const run = await pg.evaluate(() => ({ t: Math.round(window.__EV.S.t), kills: window.__EV.P.kills, lv: window.__EV.P.lv, over: window.__EV.S.over }));
  console.log('played 30s', JSON.stringify(run));
  if (run.t < 5 || run.kills < 1) errs.push('game did not advance: ' + JSON.stringify(run));

  // 击杀数提前召唤首领
  await pg.evaluate(() => { window.__EV.P.kills = 460; });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const S = window.__EV.S; if (S.modal && S.modal !== 'over') { document.querySelectorAll('.modal').forEach((m) => (m.hidden = true)); S.modal = null; } });
  console.log('boss', await pg.evaluate(() => !!window.__EV.S.boss));
  await pg.screenshot({ path: OUT + '/2-game.png' });

  // 模拟通关
  await pg.evaluate(() => { const E = window.__EV; E.S.clearT = 432.7; E.S.bossKills = 3; E.endGame(true); });
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: OUT + '/3-over.png' });
  await pg.fill('#overName', '测试员'); await pg.dispatchEvent('#overName', 'change');
  await pg.click('#btnMenu'); await pg.waitForTimeout(300);

  // 无尽模式 + 深渊之主
  await pg.click('#btnStart'); await pg.waitForTimeout(200);
  await pg.click('#modeTabs button[data-m="end"]'); await pg.waitForTimeout(100);
  await pg.click('#btnGo'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { const E = window.__EV; E.S.t = 1000; E.S.bossIdx = 3; E.S.nextBossT = 1001; });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => { const S = window.__EV.S; document.querySelectorAll('.modal').forEach((m) => (m.hidden = true)); S.modal = null; });
  await pg.waitForTimeout(1200);
  console.log('endless', JSON.stringify(await pg.evaluate(() => ({ boss: window.__EV.S.boss && window.__EV.S.boss.type, cycle: window.__EV.S.cycle, n: window.__EV.enemies.length }))));
  await pg.screenshot({ path: OUT + '/4-endless.png' });
  await pg.evaluate(() => { window.__EV.P.hp = -1; window.__EV.endGame(false); });
  await pg.waitForTimeout(1800);
  await pg.screenshot({ path: OUT + '/5-endless-over.png' });

  // 排行榜（开源版只有本机榜）
  await pg.click('#btnMenu'); await pg.waitForTimeout(200);
  await pg.click('#btnBoard'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: OUT + '/6-board.png' });
  await pg.click('#boardCats button[data-c="fast"]'); await pg.waitForTimeout(200);
  console.log('local board keys', await pg.evaluate(() => Object.keys(window.__EV.META().board).join(',')));

  // 手机尺寸
  await pg.setViewportSize({ width: 390, height: 844 });
  await pg.click('[data-back]:visible'); await pg.click('#btnStart'); await pg.waitForTimeout(400);
  await pg.screenshot({ path: OUT + '/7-mobile-select.png' });
  if (await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) errs.push('horizontal scroll on mobile');

  await b.close(); srv.close();
  console.log('screenshots ->', OUT);
  if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
  console.log('NO ERRORS');
})();
