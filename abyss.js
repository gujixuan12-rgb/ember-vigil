// 余烬守夜 · 无尽模式专属首领（深渊之主）：数据、静态造型与实时动画层
window.ABYSS = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const { rgba, shade } = window.GFX;

  // 招式说明见 engine.js 的 startPattern
  const BOSSES = {
    chron: { name: '时之审判者', title: '深渊之主 · 壹', hp: 18000, r: 56, speed: 46, dmg: 30, color: '#1a1f3a', accent: '#ffd36b', abyss: true,
      patterns: ['clock', 'timestop', 'echo', 'clock', 'nova'], summon: 'wraith', desc: '统御钟楼的古老机械，能停滞时间、让你的足迹化为杀机。' },
    eye: { name: '深渊之眼', title: '深渊之主 · 贰', hp: 18000, r: 54, speed: 40, dmg: 30, color: '#2a0f3a', accent: '#d36bff', abyss: true,
      patterns: ['gaze', 'tentacle', 'blink', 'pull', 'gaze', 'tentacle'], summon: 'ghost', desc: '注视即是诅咒。光束追踪不休，触手自地底翻涌。' },
    blade: { name: '万刃君主', title: '深渊之主 · 叁', hp: 18000, r: 52, speed: 60, dmg: 32, color: '#2a3040', accent: '#cfe0ff', abyss: true,
      patterns: ['swords', 'whirl', 'cross', 'swords', 'whirl'], summon: 'skel', desc: '背负千剑的堕落君王，剑阵交错，旋身突进。' },
    void: { name: '虚空吞噬者', title: '深渊之主 · 肆', hp: 18000, r: 60, speed: 36, dmg: 34, color: '#0c0614', accent: '#8a3dff', abyss: true,
      patterns: ['hole', 'walls', 'rift', 'hole', 'walls'], summon: 'wraith', desc: '吞没光与物质的奇点。黑洞撕扯一切，弹墙只留一线生机。' },
  };
  const ORDER = ['chron', 'eye', 'blade', 'void'];
  const PATTERN_NAMES = { clock: '时针扫射', timestop: '时停', echo: '时之回响', gaze: '凝视', tentacle: '触手潮', blink: '闪现', pull: '引力漩涡', swords: '万剑齐射', whirl: '旋刃冲锋', cross: '十字剑阵', hole: '黑洞', walls: '缺口弹墙', rift: '虚空裂隙' };

  // ---------- 工具 ----------
  const OL = 'rgba(8,4,14,0.92)';
  function fo(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || 2; g.strokeStyle = OL; g.stroke(); }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }
  function rg(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
  function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
  function glow(g, x, y, r, c, a) { g.save(); g.globalAlpha *= a; g.fillStyle = rg(g, x, y, 0, r, [c, rgba(c, 0)]); circ(g, x, y, r); g.fill(); g.restore(); }

  // ---------- 静态造型 ----------
  function drawChron(g, r, d) {
    // 齿轮翼
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * r * 0.95, -r * 0.2);
      g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k * TAU) / 24, rr = k % 2 ? r * 0.42 : r * 0.34; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
      fo(g, lg(g, -r * 0.4, -r * 0.4, r * 0.4, r * 0.4, ['#ffe9a0', '#b8862a', '#5a3a10']));
      g.fillStyle = '#1a1f3a'; circ(g, 0, 0, r * 0.14); g.fill();
      g.restore();
    }
    // 沙漏躯干
    g.beginPath(); g.moveTo(-r * 0.5, r * 0.25); g.lineTo(r * 0.5, r * 0.25); g.lineTo(r * 0.08, r * 0.62); g.lineTo(r * 0.5, r * 1.0); g.lineTo(-r * 0.5, r * 1.0); g.lineTo(-r * 0.08, r * 0.62); g.closePath();
    fo(g, 'rgba(160,200,255,0.25)');
    g.fillStyle = '#ffd36b'; g.beginPath(); g.moveTo(-r * 0.3, r * 1.0 - 2); g.lineTo(r * 0.3, r * 1.0 - 2); g.lineTo(0, r * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#b8862a'; g.fillRect(-r * 0.58, r * 0.2, r * 1.16, r * 0.1); g.fillRect(-r * 0.58, r * 0.98, r * 1.16, r * 0.1);
    // 钟面
    circ(g, 0, -r * 0.15, r * 0.78); fo(g, lg(g, -r, -r, r, r, ['#fff1b8', '#ffd36b', '#8a5a14']), 3);
    circ(g, 0, -r * 0.15, r * 0.66); fo(g, rg(g, 0, -r * 0.15, 0, r * 0.66, ['#2a3468', '#141a38', '#0a0c1c']), 2);
    g.fillStyle = '#ffe9a0';
    for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12; const x = Math.cos(a) * r * 0.56, y = -r * 0.15 + Math.sin(a) * r * 0.56; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.fillRect(-1.5, -(k % 3 ? 3 : 6), 3, k % 3 ? 6 : 12); g.restore(); }
    // 王冠尖
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * r * 0.18 - 6, -r * 0.88); g.lineTo(k * r * 0.18, -r * (1.12 + (k === 0 ? 0.18 : 0) - Math.abs(k) * 0.03)); g.lineTo(k * r * 0.18 + 6, -r * 0.88); g.closePath(); fo(g, '#ffd36b', 1.5); }
  }
  function drawEye(g, r, d) {
    // 触手
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + 0.2; g.save(); g.rotate(a);
      g.beginPath(); g.moveTo(r * 0.7, -r * 0.16); g.bezierCurveTo(r * 1.1, -r * 0.3, r * 1.3, r * 0.2, r * 1.55, r * 0.05); g.bezierCurveTo(r * 1.25, r * 0.35, r * 1.0, r * 0.15, r * 0.7, r * 0.16); g.closePath();
      fo(g, lg(g, r * 0.7, 0, r * 1.55, 0, ['#4a1a5a', '#7a2a8a', '#d36bff']));
      g.fillStyle = 'rgba(255,180,255,0.6)'; for (let j = 0; j < 3; j++) { circ(g, r * (0.85 + j * 0.2), r * 0.06, 2.2); g.fill(); }
      g.restore();
    }
    // 眼睑
    circ(g, 0, 0, r * 0.92); fo(g, rg(g, -r * 0.3, -r * 0.3, 0, r, ['#6a2a7a', '#3a1048', '#1a0620']), 3);
    // 眼白
    g.beginPath(); g.ellipse(0, 0, r * 0.78, r * 0.6, 0, 0, TAU); fo(g, rg(g, 0, 0, r * 0.2, r * 0.8, ['#fff6f0', '#f0d8d8', '#c88a9a']), 2);
    g.strokeStyle = 'rgba(200,30,60,0.6)'; g.lineWidth = 1.2;
    for (let k = 0; k < 10; k++) { const a = (k * TAU) / 10; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.56); g.quadraticCurveTo(Math.cos(a + 0.2) * r * 0.55, Math.sin(a + 0.2) * r * 0.42, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.32); g.stroke(); }
  }
  function drawBlade(g, r, d) {
    // 披风
    g.beginPath(); g.moveTo(-r * 0.5, -r * 0.3); g.quadraticCurveTo(-r * 0.95, r * 0.6, -r * 0.8, r * 1.05); g.lineTo(r * 0.8, r * 1.05); g.quadraticCurveTo(r * 0.95, r * 0.6, r * 0.5, -r * 0.3); g.closePath();
    fo(g, lg(g, 0, -r * 0.3, 0, r, ['#3a4a7a', '#1a2040', '#0c1020']));
    g.strokeStyle = '#cfe0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 0.8, r * 1.0); g.lineTo(r * 0.8, r * 1.0); g.stroke();
    // 胸甲
    g.beginPath(); g.moveTo(-r * 0.48, -r * 0.35); g.lineTo(r * 0.48, -r * 0.35); g.lineTo(r * 0.4, r * 0.55); g.lineTo(0, r * 0.75); g.lineTo(-r * 0.4, r * 0.55); g.closePath();
    fo(g, lg(g, -r * 0.5, -r * 0.4, r * 0.5, r * 0.6, ['#e8eef8', '#8a96b0', '#3a4258']), 2.5);
    g.strokeStyle = '#cfe0ff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -r * 0.3); g.lineTo(0, r * 0.65); g.stroke();
    g.fillStyle = '#7ae8ff'; g.beginPath(); g.moveTo(0, -r * 0.05); g.lineTo(r * 0.1, r * 0.12); g.lineTo(0, r * 0.3); g.lineTo(-r * 0.1, r * 0.12); g.closePath(); g.fill();
    // 肩甲
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.55, -r * 0.3, r * 0.3, r * 0.2, s * 0.3, 0, TAU); fo(g, lg(g, s * r * 0.3, -r * 0.5, s * r * 0.8, -r * 0.1, ['#ffffff', '#8a96b0', '#3a4258'])); }
    // 头盔
    g.beginPath(); g.arc(0, -r * 0.62, r * 0.34, Math.PI, 0); g.lineTo(r * 0.34, -r * 0.38); g.lineTo(-r * 0.34, -r * 0.38); g.closePath();
    fo(g, lg(g, -r * 0.3, -r, r * 0.3, -r * 0.4, ['#ffffff', '#9aa6c0', '#4a5268']), 2.5);
    g.fillStyle = '#0a0c18'; g.fillRect(-r * 0.26, -r * 0.6, r * 0.52, r * 0.09);
    // 冠
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * r * 0.13 - 4, -r * 0.92); g.lineTo(k * r * 0.13, -r * (1.12 - Math.abs(k) * 0.05)); g.lineTo(k * r * 0.13 + 4, -r * 0.92); g.closePath(); fo(g, '#cfe0ff', 1.5); }
  }
  function drawVoid(g, r, d) {
    // 吸积盘（后半）
    g.save(); g.scale(1, 0.32);
    g.lineWidth = r * 0.22; g.strokeStyle = lg(g, -r * 1.5, 0, r * 1.5, 0, ['#ff7a2e', '#ffd36b', '#ff3b1f', '#8a3dff']);
    g.beginPath(); g.arc(0, 0, r * 1.2, Math.PI, TAU); g.stroke(); g.restore();
    // 奇点本体
    circ(g, 0, 0, r * 0.8); fo(g, rg(g, 0, 0, r * 0.2, r * 0.8, ['#000000', '#05020a', '#2a0a4a']), 3);
    // 巨口
    g.beginPath(); g.ellipse(0, r * 0.12, r * 0.5, r * 0.3, 0, 0, TAU); g.fillStyle = '#1a0010'; g.fill();
    g.fillStyle = '#f0e6ff';
    for (let k = 0; k < 9; k++) { const x = -r * 0.42 + k * r * 0.105; g.beginPath(); g.moveTo(x - 4, r * -0.12); g.lineTo(x, r * 0.06); g.lineTo(x + 4, r * -0.12); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - 4, r * 0.38); g.lineTo(x + 1, r * 0.2); g.lineTo(x + 5, r * 0.38); g.closePath(); g.fill(); }
    // 眼
    for (const s of [-1, 1]) { g.save(); g.shadowColor = '#d36bff'; g.shadowBlur = 12; g.fillStyle = '#e0b0ff'; g.beginPath(); g.ellipse(s * r * 0.3, -r * 0.32, r * 0.12, r * 0.05, s * -0.4, 0, TAU); g.fill(); g.restore(); }
    // 吸积盘（前半）
    g.save(); g.scale(1, 0.32);
    g.lineWidth = r * 0.22; g.strokeStyle = lg(g, -r * 1.5, 0, r * 1.5, 0, ['#8a3dff', '#ff3b1f', '#ffd36b', '#ff7a2e']);
    g.beginPath(); g.arc(0, 0, r * 1.2, 0, Math.PI); g.stroke(); g.restore();
  }
  const DRAW = { chron: drawChron, eye: drawEye, blade: drawBlade, void: drawVoid };
  function sprite(id) {
    const d = BOSSES[id]; const r = d.r; const size = Math.ceil(r * 3.4 + 12), sc = 2;
    const c = document.createElement('canvas'); c.width = c.height = size * sc;
    const g = c.getContext('2d'); g.scale(sc, sc); g.translate(size / 2, size / 2); g.lineJoin = 'round'; DRAW[id](g, r, d);
    const f = document.createElement('canvas'); f.width = f.height = c.width;
    const fg = f.getContext('2d'); fg.drawImage(c, 0, 0); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = '#ffffff'; fg.fillRect(0, 0, f.width, f.height);
    return { c, f, size };
  }

  // ---------- 实时动画层（在精灵之上绘制，坐标为世界坐标） ----------
  function overlay(g, e, t, P) {
    const r = e.r; const id = e.type;
    g.save(); g.translate(e.x, e.y);
    if (id === 'chron') {
      const cy = -r * 0.15; const fast = e.act && (e.act.k === 'clock' || e.act.k === 'timestop') ? 6 : 1;
      g.lineCap = 'round';
      g.strokeStyle = '#ffe9a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(t * 0.5 * fast) * r * 0.36, cy + Math.sin(t * 0.5 * fast) * r * 0.36); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(t * 3 * fast) * r * 0.52, cy + Math.sin(t * 3 * fast) * r * 0.52); g.stroke();
      g.globalCompositeOperation = 'lighter'; glow(g, 0, cy, r * 0.25, '#ffd36b', 0.8);
      g.fillStyle = '#fff6d0'; circ(g, 0, cy, 4); g.fill();
    } else if (id === 'eye') {
      const a = Math.atan2(P.y - e.y, P.x - e.x), dd = Math.min(r * 0.22, Math.hypot(P.x - e.x, P.y - e.y) * 0.05);
      const ix = Math.cos(a) * dd, iy = Math.sin(a) * dd * 0.8;
      g.fillStyle = rg(g, ix, iy, 0, r * 0.3, ['#ff8aff', '#a020c0', '#3a0050']); circ(g, ix, iy, r * 0.3); g.fill();
      const open = e.act && e.act.k === 'gaze' ? 0.16 : 0.07;
      g.fillStyle = '#0a0010'; g.beginPath(); g.ellipse(ix, iy, r * open, r * 0.24, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; circ(g, ix - r * 0.1, iy - r * 0.1, r * 0.06); g.fill();
      if (e.act && e.act.k === 'gaze') { g.globalCompositeOperation = 'lighter'; glow(g, ix, iy, r * 0.6, '#ff3bff', 0.7); }
      // 眨眼
      const bl = (t % 5) > 4.85; if (bl) { g.fillStyle = '#3a1048'; g.beginPath(); g.ellipse(0, 0, r * 0.8, r * 0.62, 0, 0, TAU); g.fill(); }
    } else if (id === 'blade') {
      const n = 8, R = r * 1.25, spin = t * (e.act && e.act.k === 'whirl' ? 9 : 0.6);
      for (let k = 0; k < n; k++) {
        if (e.swordsOut && k < e.swordsOut) continue;
        const a = spin + (k * TAU) / n; g.save(); g.translate(Math.cos(a) * R, Math.sin(a) * R * 0.75 - r * 0.2); g.rotate(a + Math.PI / 2);
        g.fillStyle = lg(g, -3, 0, 3, 0, ['#ffffff', '#9aa6c0']); g.beginPath(); g.moveTo(-3, 8); g.lineTo(-3, -12); g.lineTo(0, -18); g.lineTo(3, -12); g.lineTo(3, 8); g.closePath(); g.fill();
        g.fillStyle = '#cfe0ff'; g.fillRect(-6, 8, 12, 2.5); g.fillStyle = '#3a4258'; g.fillRect(-1.5, 10, 3, 6);
        g.globalCompositeOperation = 'lighter'; glow(g, 0, -4, 12, '#7ae8ff', 0.35); g.restore();
      }
      g.globalCompositeOperation = 'lighter'; g.fillStyle = '#7ae8ff'; g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); g.fillRect(-r * 0.24, -r * 0.6, r * 0.48, r * 0.07);
    } else if (id === 'void') {
      g.globalCompositeOperation = 'lighter';
      glow(g, 0, 0, r * 1.6, '#8a3dff', 0.35 + 0.15 * Math.sin(t * 2));
      for (let k = 0; k < 14; k++) { const a = -t * 1.4 + (k * TAU) / 14; const x = Math.cos(a) * r * 1.2, y = Math.sin(a) * r * 0.38; glow(g, x, y, 7, k % 2 ? '#ffb347' : '#d36bff', 0.7); }
    }
    g.restore();
  }
  return { BOSSES, ORDER, PATTERN_NAMES, sprite, overlay };
})();
