// 余烬守夜 · 彩蛋外观「小克」（伊格第 5 套外观，皮肤 id pyro_xiaoke）
// 和宣传片里的小克是同一个：
//   小克本体由 xiaoke.js / poses.js 原样绘制（Claude Code 官方像素形象，身体 13×8、竖条眼，#D77757），只做整数倍放大，不改造型。
// 这里只决定「什么时候用哪种眼睛、手臂、冒什么烟」：
//   走路：四只脚交替抬起，眼睛看向移动方向
//   打得爽（每秒击杀多）：竖条眼拉长 → ∩∩ 笑眼 + 万岁举手；头顶冒烟，再爽冒火星
//   挨打：> < 眼；首领出现：瞳孔地震，之后斗志眼 + 怒眉；升级 / 进化：星星眼；残血：担心眉
//   余烬熄灭：× 眼、手垂下、冒烟
// 战斗状态由 engine.js 通过 HEROES.gameState() 提供只读快照（只在主战场画布上用）。
(() => {
  'use strict';
  const XK = window.XK, XKP = window.XKP;
  if (!XK || !XKP) return;
  const WORLD_SU = 1.5; // 1 SU（官方半像素）= 1.5 游戏单位
  const st = { hype: 0, kills: [], rate: 0, lastT: 0, lv: 0, lvT: -9, boss: false, bossT: -9, evo: 0, evoT: -9 };

  function gameState(g) {
    const H = window.HEROES; if (!H || !H.gameState || !g.canvas || g.canvas.id !== 'game') return null;
    const s = H.gameState(); if (!s) return null;
    if (s.t < st.lastT - 0.5) { st.kills = []; st.rate = 0; st.hype = 0; st.lv = 0; st.evo = 0; st.boss = false; st.lvT = st.bossT = st.evoT = -9; } // 新的一局
    st.lastT = s.t; st.kills.push([s.t, s.kills]);
    while (st.kills.length > 2 && s.t - st.kills[0][0] > 1.0) st.kills.shift();
    const k0 = st.kills[0], dt = s.t - k0[0];
    const raw = dt > 0.2 ? (s.kills - k0[1]) / dt : st.rate;
    st.rate += (raw - st.rate) * 0.08;
    if (s.lv > st.lv) { if (st.lv) st.lvT = s.t; st.lv = s.lv; }
    if (s.evo > st.evo) st.evoT = s.t; st.evo = s.evo;
    if (s.boss && !st.boss) st.bossT = s.t; st.boss = s.boss;
    return s;
  }

  function pose(t, face, moving, s) {
    const p = { eyes: { p: 'open', dx: 0 }, arms: { L: 'out', R: 'out' }, legs: [4, 4, 4, 4], lift: 0, fx: [] };
    const step = Math.floor(t * 9) % 2;
    if (moving) {
      p.legs = step ? [4, 2, 4, 2] : [2, 4, 2, 4];
      p.arms = step ? { L: 'half', R: 'low' } : { L: 'low', R: 'half' };
      p.eyes.dx = face < 0 ? -2 : 2;
      p.lift = step ? 1 : 0;
    }
    const bk = t % 3.2; if (bk < 0.16) p.eyes.p = bk < 0.05 || bk >= 0.11 ? 'half' : 'closed'; // 自动眨眼
    if (!s) return p;
    const now = s.t, r = st.rate;
    // 「爽度」三档，带回差：0 平常 / 1 忙（竖条眼拉长 + 冒烟）/ 2 爽（笑眼 + 万岁 + 冒烟冒火星）
    const up = [12, 24], down = [8, 18];
    if (st.hype < 2 && r > up[st.hype]) st.hype++;
    else if (st.hype > 0 && r < down[st.hype - 1]) st.hype--;
    if (st.hype >= 1) { if (p.eyes.p === 'open') p.eyes.p = 'tall'; p.fx.push('steam'); }
    if (st.hype >= 2) {
      p.eyes = { p: 'happy', dx: 0, dy: -1 };
      const k = Math.floor(t * 6) % 2; p.arms = k ? { L: 'high', R: 'up' } : { L: 'up', R: 'high' };
      p.fx = ['steam', 'embers'];
    }
    if (s.boss && st.hype < 2) { p.eyes = { p: 'focus', dx: p.eyes.dx }; p.brows = 'angry'; }
    if (now - st.bossT < 0.9) { p.eyes = { p: 'shock', dx: 0 }; p.arms = { L: 'high', R: 'high' }; p.brows = null; }
    if (now - st.lvT < 0.8 || now - st.evoT < 1.6) { p.eyes = { p: (Math.floor(t * 8) % 2) ? 'sparkle' : 'sparkle2', dx: 0 }; p.fx.push('sparkles'); }
    if (s.hp < s.maxHp * 0.35 && st.hype < 2 && s.hp > 0) p.brows = 'worried';
    if (s.hurt) { p.eyes = { p: 'squeeze', dx: 0 }; p.brows = null; }
    if (s.over && s.hp <= 0) { p.eyes = { p: 'x', dx: 0 }; p.brows = null; p.arms = { L: 'droop', R: 'droop' }; p.legs = [4, 4, 4, 4]; p.lift = 0; p.fx = ['steam']; }
    return p;
  }

  // 由 heroes.js 的 drawHero 调用；返回 true 表示已画完（替代原角色绘制）
  window.XK_HERO = function (g, sk, x, y, t, face, moving, scale, plain) {
    const s = gameState(g);
    const m = g.getTransform();
    const k = (scale || 1) / 1.08; // 游戏内主角 scale=1.08 为基准
    const px = Math.max(1, Math.round(m.a * WORLD_SU * k)); // 每 SU 的屏幕像素取整数，像素锐利
    const p = pose(t, face, moving, s);
    const dev = new DOMPoint(x, y + 12 * k).matrixTransform(m); // 脚底中心（设备坐标取整）
    const base = { x: Math.round(dev.x), y: Math.round(dev.y), s: px };
    const ks = { x: base.x, y: base.y - p.lift * px, s: px, eyes: p.eyes, arms: p.arms, legs: p.legs, brows: p.brows, alpha: g.globalAlpha };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (!plain) XK.shadow(g, base.x, base.y - px, px, 1);
    const ft = s ? s.t : t;
    if (!plain && p.fx.includes('steam')) XKP.steam(g, ks, ft, 6, 1.1);
    if (!plain && p.fx.includes('embers')) XKP.embers(g, ks, ft, 16);
    XK.drawKe(g, ks);
    if (!plain && p.fx.includes('sparkles')) XKP.sparkles(g, ks, ft, 6, 1);
    g.restore();
    return true;
  };
})();
