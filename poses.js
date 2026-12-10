// 小克表情动作库：pose(名字, t) → { st: 精灵参数, fx(ctx, st, t, layer) }
// 设计/动画共用，保证游戏和视频里是同一个小克。
(function (G) {
  const { PAL, FX, pat, spinner, loadingRing, text, rnd, blink, hop, E, seg, drawKe } = XK;
  const T = (st, u, v) => XK.su(st, u, v);
  XK.EYES.happy = ['.kkkk.', 'kk..kk', 'k....k'];
  XK.EYES.lookdown = ['kk', 'kk', 'kk'];

  // —— 特效 ——
  function steam(ctx, st, t, n = 6, strength = 1) {
    const s = st.s; for (let i = 0; i < n; i++) {
      const ph = (t * (0.9 + rnd(i) * 0.5) + rnd(i + 9)) % 1; const [x, y] = T(st, 9 + rnd(i + 3) * 16, -1);
      const sz = ph < 0.5 ? FX.puff : FX.puffS; pat(ctx, sz, x + Math.sin(ph * 6 + i) * s * 1.2, y - ph * s * 16 * strength, s, (1 - ph) * 0.75);
    }
  }
  function embers(ctx, st, t, n = 14) {
    const s = st.s; for (let i = 0; i < n; i++) {
      const ph = (t * (0.8 + rnd(i) * 0.9) + rnd(i + 21)) % 1; const [x, y] = T(st, 5 + rnd(i + 5) * 24, 0);
      if (((t * 20 + i) | 0) % 5 === 0) continue; // 闪烁
      ctx.globalAlpha = 1 - ph; ctx.fillStyle = ph < 0.35 ? PAL.y : ph < 0.7 ? PAL.e : '#C2412D';
      const z = ph < 0.4 ? s : s * 0.5;
      ctx.fillRect(Math.round(x + Math.sin(ph * 9 + i * 2) * s * 1.5), Math.round(y - ph * s * 18), Math.ceil(z), Math.ceil(z)); ctx.globalAlpha = 1;
    }
  }
  function smoke(ctx, st, t, n = 5) {
    const s = st.s; for (let i = 0; i < n; i++) {
      const ph = (t * 1.3 + rnd(i + 40)) % 1; const [x, y] = T(st, 7 + rnd(i + 2) * 20, -1);
      pat(ctx, FX.puff, x + Math.sin(ph * 5 + i) * s, y - ph * s * 12, s * (1 + ph * 0.6), (1 - ph) * 0.5, { g: '#4A4442' });
    }
  }
  const CODE = ['{ }', '</>', '=>', '( )', ';', 'fn', 'if', '01', '[ ]', '++'];
  function codeFly(ctx, st, t, n = 8) {
    for (let i = 0; i < n; i++) {
      const ph = (t * 1.6 + rnd(i + 70)) % 1, side = i % 2 ? 1 : -1; const [x, y] = T(st, 17 + side * 14, 6);
      const px = x + side * ph * 13 * st.s * (0.7 + rnd(i) * 0.6), py = y - Math.sin(ph * Math.PI) * 9 * st.s * (0.5 + rnd(i + 1)) + ph * 3 * st.s;
      text(ctx, CODE[(i + ((t * 1.6 + rnd(i + 70)) | 0) * 3) % CODE.length], px * 1, py, Math.round(st.s * 0.2) * 12, i % 3 ? '#FFF6EA' : PAL.o, { alpha: 1 - ph * ph, outline: 4 });
    }
  }
  function typingLines(ctx, st, t) {
    const s = st.s; ctx.fillStyle = '#FFF6EA';
    [[-1, 0], [35, 0]].forEach(([u], k) => { const on = ((t * 20) | 0) % 2 === k; if (!on) return; const [x, y] = T(st, u, 14);
      ctx.globalAlpha = 0.8; ctx.fillRect(x - (k ? 0 : 2 * s), y, 2 * s, s * 0.5); ctx.fillRect(x - (k ? -s : 3 * s), y + s * 1.6, 2 * s, s * 0.5); ctx.globalAlpha = 1; });
  }
  function sparkles(ctx, st, t, n = 6, spread = 1) {
    for (let i = 0; i < n; i++) {
      const ph = (t * 1.2 + rnd(i + 90)) % 1; if (ph > 0.6) continue; const k = Math.sin(ph / 0.6 * Math.PI);
      const a = rnd(i + 3) * Math.PI * 2, r = (19 + rnd(i + 8) * 6) * spread; const [x, y] = T(st, 17 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.7);
      pat(ctx, k > 0.6 ? FX.star4 : FX.star4s, x - (k > 0.6 ? 2.5 : 1.5) * st.s, y - (k > 0.6 ? 2.5 : 1.5) * st.s, st.s, k);
    }
  }
  function floatHearts(ctx, st, t, n = 5) {
    for (let i = 0; i < n; i++) { const ph = (t * 0.7 + rnd(i + 50)) % 1; const [x, y] = T(st, 17 + (rnd(i) - 0.5) * 40, 2);
      pat(ctx, ph < 0.5 ? FX.heart : FX.heartS, x + Math.sin(ph * 8 + i) * st.s * 1.5, y - ph * st.s * 22, st.s * (ph < 0.5 ? 0.8 : 1), 1 - ph); }
  }
  function gloom(ctx, st, t, k = 1) {
    const s = st.s; for (let i = 0; i < 9; i++) { const [x, y] = T(st, 5 + i * 3, -2);
      const len = (6 + rnd(i) * 8) * k; ctx.fillStyle = 'rgba(110,128,200,0.55)'; ctx.fillRect(Math.round(x), Math.round(y - (16 - len) * s - len * s + Math.sin(t * 3 + i) * s * 0.3), Math.ceil(s * 0.6), Math.round(len * s)); }
  }
  function card(ctx, x, y, w, h, str, rot = 0, s = 6, sub, border = PAL.o) { // 新需求卡片（终端窗口样式）
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot);
    ctx.fillStyle = '#000'; ctx.globalAlpha = 0.35; ctx.fillRect(-w / 2 + s, -h / 2 + s, w, h); ctx.globalAlpha = 1;
    ctx.fillStyle = '#26221F'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = border; ctx.fillRect(-w / 2, -h / 2, w, s); ctx.fillRect(-w / 2, h / 2 - s, w, s); ctx.fillRect(-w / 2, -h / 2, s, h); ctx.fillRect(w / 2 - s, -h / 2, s, h);
    ctx.fillStyle = '#3A3430'; ctx.fillRect(-w / 2 + s, -h / 2 + s, w - 2 * s, s * 5);
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-w / 2 + s * (3 + i * 4), -h / 2 + s * 2.5, s * 2, s * 2); });
    text(ctx, str, -w / 2 + s * 4, sub ? -s * 0.5 + s * 2 : s * 3, 48, '#FFF6EA', { align: 'left', outline: 0 });
    if (sub) text(ctx, sub, -w / 2 + s * 4, s * 10, 36, '#9A918A', { align: 'left', outline: 0 });
    ctx.restore();
  }
  function bubble(ctx, x, y, str, size = 60, tail = -1) { // 说话气泡（白底像素框）
    ctx.save(); ctx.font = `${size}px FPX`; const w = Math.round(ctx.measureText(str).width + size * 1.2), h = Math.round(size * 1.9), s = 6;
    const x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
    ctx.fillStyle = '#141414'; ctx.fillRect(x0 - s, y0, w + 2 * s, h); ctx.fillRect(x0, y0 - s, w, h + 2 * s);
    ctx.fillStyle = '#FFF6EA'; ctx.fillRect(x0, y0, w, h);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#141414'; ctx.fillRect(x + tail * (w * 0.25) - s + tail * i * s * 1.5, y0 + h + i * s, s * (5 - i) + 2 * s, s); ctx.fillStyle = '#FFF6EA'; ctx.fillRect(x + tail * (w * 0.25) + tail * i * s * 1.5, y0 + h + i * s - s, s * (5 - i), s); }
    ctx.restore(); text(ctx, str, x, y + 2, size, '#141414', { outline: 0 });
  }
  function soul(ctx, st, k, t) { // 灵魂出窍：半透明白色小克飘出
    const [x, y] = T(st, 17, 2); const sy = y - k * 19 * st.s, sx = x + Math.sin(t * 3) * 1.5 * st.s;
    drawKe(ctx, { x: sx, y: sy, s: Math.round(st.s * 0.55), colors: { o: '#F6F4FF' }, eyes: { p: 'flat' }, arms: { L: 'wave', R: 'wave' }, legs: [0, 0, 0, 0], alpha: 0.88 * Math.min(1, k * 4) });
    const s = Math.round(st.s * 0.55); ctx.globalAlpha = 0.7 * Math.min(1, k * 4); ctx.fillStyle = '#F6F4FF';
    for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(sx + Math.sin(t * 6 + i * 0.9) * s * 1.5 - s), Math.round(sy + (i - 4) * s), s * 2, s);
    ctx.globalAlpha = 1;
  }
  function rays(ctx, cx, cy, s, t, r0 = 7, n = 8) { ctx.fillStyle = PAL.Y; const on = ((t * 10) | 0) % 2;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + (on ? 0.2 : 0); for (let r = r0; r < r0 + 3; r++) ctx.fillRect(Math.round(cx + Math.cos(a) * r * s - s / 2), Math.round(cy + Math.sin(a) * r * s - s / 2), s, s); } }

  // —— 表情动作 ——
  const BL = [0.7, 2.9, 4.4, 6.6, 8.1];
  const P = {
    待机(t) {
      const b = blink(t, BL); const look = ((t % 6) > 3.6 && (t % 6) < 4.6) ? 2 : 0;
      return { st: { eyes: { p: b || 'open', dx: look }, dy: Math.round(Math.sin(t * 2.4) * 0.6) * 0.5, legs: (t % 3) < 0.25 ? [4, 4, 4, 2] : [4, 4, 4, 4] } };
    },
    接到任务(t) {
      const f = ((t * 7) | 0) % 2;
      return { st: { eyes: { p: 'tallglint', dy: -1 }, arms: { L: f ? 'high' : 'up', R: f ? 'up' : 'high' }, dy: hop(t % 0.42, 0, 0.42, 3), legs: (t % 0.42) > 0.05 && (t % 0.42) < 0.37 ? [3, 3, 3, 3] : [4, 4, 4, 4] },
        fx(ctx, st, t, L) { if (L !== 'front') return; const [x, y] = T(st, 17, -6); const k = E.back(Math.min(1, (t % 10) / 0.25)); pat(ctx, FX.exclK, x - 2 * st.s * k, y - 7 * st.s * k, st.s * k); } };
    },
    思考(t) {
      const b = blink(t, [1.3, 3.1]); const sway = Math.sin(t * 2.2);
      return { st: { eyes: { p: b || 'open', dx: -2, dy: -1 }, arms: { L: 'out', R: [-3, -2] }, rot: sway * 0.035, dx: sway * 6 },
        fx(ctx, st, t, L) { if (L !== 'front') return; const [x, y] = T(st, 4, -9); spinner(ctx, x, y, st.s, t); text(ctx, '琢磨中' + '...'.slice(0, 1 + ((t * 3) | 0) % 3), x + 6.5 * st.s, y, Math.round(st.s * 0.2) * 12, XK.BODY, { align: 'left', outline: 4 }); } };
    },
    埋头干活(t) {
      const f = ((t * 14) | 0) % 2;
      return { st: { eyes: { p: 'lookdown', dy: 2 }, arms: { L: f ? [2, 1] : [-1, 0], R: f ? [-1, 0] : [2, 1] }, dx: (f ? 1 : -1) * 2, legs: [4, 4, 4, 4] },
        fx(ctx, st, t, L) { if (L === 'back') { steam(ctx, st, t, 7, 1.1); codeFly(ctx, st, t); } else typingLines(ctx, st, t); } };
    },
    卡住(t) {
      const glitch = ((t * 3) % 1) > 0.9;
      return { st: { eyes: { p: 'dot', dx: glitch ? 1 : 0 }, arms: { L: 'out', R: 'out' }, dx: glitch ? 8 : 0 },
        fx(ctx, st, t, L) { if (L !== 'front') return; const s = st.s; const ph = (t * 0.55) % 1; const [x, y] = T(st, 31, 1 + ph * 9); pat(ctx, FX.sweat, x, y, s, ph < 0.85 ? 1 : (1 - ph) / 0.15);
          const [qx, qy] = T(st, 17, -8); loadingRing(ctx, qx, qy, s, t); pat(ctx, FX.q, qx + 9 * s, qy - 9 * s, s, ((t * 2) % 1) < 0.75 ? 1 : 0.3); } };
    },
    抓狂(t) {
      const f = ((t * 12) | 0) % 2, g = ((t * 9) | 0) % 2;
      return { st: { eyes: { p: 'squeeze' }, arms: { L: f ? 'high' : 'down', R: f ? 'down' : 'high' }, dx: (g ? 1 : -1) * 7 * (0.6 + rnd((t * 30) | 0) * 0.6), dy: f ? -0.6 : 0, legs: f ? [2, 2, 4, 4] : [4, 4, 2, 2] },
        fx(ctx, st, t, L) { if (L === 'back') { smoke(ctx, st, t); embers(ctx, st, t, 16); } else { const [x, y] = T(st, 27, -6); const k = 1 + (((t * 6) | 0) % 2) * 0.25; pat(ctx, FX.vein, x - (k - 1) * 2.5 * st.s, y - (k - 1) * 2.5 * st.s, st.s * k); } } };
    },
    灵光一现(t) {
      const tw = ((t * 6) | 0) % 2;
      return { st: { eyes: { p: tw ? 'sparkle' : 'sparkle2' }, arms: { L: 'high', R: 'high' }, dy: hop(t % 1.2, 0, 0.5, 4) },
        fx(ctx, st, t, L) { if (L !== 'front') return; const [x, y] = T(st, 17, -10); const k = E.back(Math.min(1, (t % 10) / 0.3)); rays(ctx, x, y, st.s, t, 7, 10); pat(ctx, FX.bulb, x - 3.5 * st.s * k, y - 5 * st.s * k, st.s * k); } };
    },
    骄傲(t) {
      const bob = Math.abs(Math.sin(t * 4.2));
      return { st: { eyes: { p: 'happy', dy: -1 }, arms: { L: 'up', R: 'up' }, blush: 0.9, rot: -0.05, dy: -bob * 0.8 },
        fx(ctx, st, t, L) { if (L === 'front') sparkles(ctx, st, t, 7); } };
    },
    超得意(t) {
      return { st: { eyes: { p: 'open' }, glasses: 0, arms: { L: 'tuck', R: [-3, 1] }, rot: -0.07, blush: 0 },
        fx(ctx, st, t, L) { if (L !== 'front') return; const ph = (t * 0.8) % 1; if (ph < 0.3) { const [x, y] = T(st, 10 + ph * 40, 4); pat(ctx, FX.star4, x, y - 2 * st.s, st.s, Math.sin(ph / 0.3 * Math.PI)); } } };
    },
    被夸(t) {
      const pulse = ((t * 4) | 0) % 2;
      return { st: { eyes: { p: pulse ? 'heart' : 'heart2' }, arms: { L: 'half', R: 'half' }, blush: 1, rot: Math.sin(t * 3.4) * 0.07, dy: -Math.abs(Math.sin(t * 3.4)) * 0.5 },
        fx(ctx, st, t, L) { if (L === 'back') floatHearts(ctx, st, t, 6); } };
    },
    又来活了(t) {
      const b = blink(t, [1.6]);
      return { st: { eyes: { p: b ? 'closed' : 'deadlid', dy: 1 }, arms: { L: 'droop', R: 'droop' }, sq: 0.93, bags: true, legs: [4, 4, 4, 4] },
        fx(ctx, st, t, L) { if (L === 'front') { gloom(ctx, st, t); const s = st.s; const ph = (t * 0.7) % 1; const [x, y] = T(st, 24, 8 + ph * 7); pat(ctx, FX.tear, x, y, s, 1 - ph * 0.6); } } };
    },
    震惊(t) {
      const j = ((t * 18) | 0) % 2;
      return { st: { eyes: { p: j ? 'shockL' : 'shockR' }, arms: { L: 'up', R: 'up' }, dy: -0.5, sx: 1, legs: [3, 4, 4, 3] },
        fx(ctx, st, t, L) { if (L !== 'front') return; const s = st.s; ctx.fillStyle = '#FFF6EA';
          [[-3, 2, -1], [37, 2, 1], [-4, 7, -1], [38, 7, 1]].forEach(([u, v, d], i) => { const [x, y] = T(st, u, v); if (((t * 8) | 0) % 2 === i % 2) ctx.fillRect(Math.round(x - (d < 0 ? 3 * s : 0)), Math.round(y), 3 * s, Math.round(s * 0.6)); }); } };
    },
    犯困(t) {
      const nod = (t % 2.4) / 2.4, drop = nod > 0.6 ? Math.sin((nod - 0.6) / 0.4 * Math.PI) : 0;
      return { st: { eyes: { p: drop > 0.5 ? 'closed' : 'tired', dy: 1 }, bags: true, arms: { L: 'low', R: 'low' }, rot: Math.sin(t * 1.3) * 0.04, dy: drop * 0.8 },
        fx(ctx, st, t, L) { if (L !== 'front') return; for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; const [x, y] = T(st, 30 + ph * 8, -2 - ph * 10); XK.text(ctx, 'Z', x, y, Math.max(24, Math.round(st.s * (0.15 + ph * 0.15)) * 12), '#C9D3FF', { alpha: Math.sin(ph * Math.PI), outline: 3 }); } } };
    },
    委屈(t) {
      const w = ((t * 10) | 0) % 2;
      return { st: { eyes: { p: 'teary', dy: 1, dx: w ? 0.4 : 0 }, brows: 'worried', browY: 2, arms: { L: 'tuck', R: 'tuck' }, sq: 0.97, dx: w ? 1 : -1 },
        fx(ctx, st, t, L) { if (L !== 'front') return; const s = st.s; [[9, -1], [25, 1]].forEach(([u, d], i) => { for (let k = 0; k < 4; k++) { const ph = (t * 1.4 + k / 4 + i * 0.13) % 1; const [x, y] = T(st, u + d * ph * 3, 9 + ph * 9); XK.pat(ctx, ['b'], x - s / 2, y, s, 1 - ph); } }); } };
    },
    灵魂出窍(t) {
      return { st: { eyes: { p: 'x' }, arms: { L: 'droop', R: 'droop' }, sq: 0.9, rot: 0.04 },
        fx(ctx, st, t, L) { if (L === 'front' && st.soulK !== -1) soul(ctx, st, (st.soulK || 0.55) + Math.sin(t * 1.5) * 0.04, t); } };
    },
  };

  // 把 pose 套到位置上：base = {x, y, s}
  function stage(name, t, base, over = {}) {
    const p = P[name](t); const st = Object.assign({ s: base.s }, p.st, over);
    st.x = base.x + (st.dx || 0) + (over.ox || 0); st.y = base.y + (st.dy || 0) * base.s + (over.oy || 0);
    return { st, fx: p.fx || (() => { }) };
  }
  function render(ctx, name, t, base, over = {}, withShadow = true) {
    const { st, fx } = stage(name, t, base, over);
    if (withShadow) XK.shadow(ctx, base.x, base.y + 0.5 * base.s, base.s, 1 - Math.min(0.5, Math.max(0, base.y - st.y) / (base.s * 12)));
    fx(ctx, st, t, 'back'); drawKe(ctx, st); fx(ctx, st, t, 'front'); return st;
  }
  G.XKP = { P, stage, render, card, bubble, soul, steam, embers, sparkles, gloom, rays, floatHearts, codeFly };
})(window);
