// 小克（Claude Code 官方像素形象 Clawd）角色库
// 外形：按 Claude Code 里的官方像素形象（终端字形 + 方像素图）绘制，一个像素不改。
// 注意：该形象归 Anthropic 所有，不在本仓库 MIT 许可范围内，这里属同人致敬（见 README「许可」）。
// 眼睛、手臂动作、特效为本项目原创。
// 坐标单位 SU = 官方 1 像素的一半（便于眼睛做细节）。身体 26×16 SU，含手臂宽 34 SU，含脚高 20 SU。
(function (G) {
  const BODY = '#D77757', DARK = '#141414';
  const PAL = {
    o: BODY, k: DARK, w: '#FFF6EA', r: '#FF4F6E', R: '#B8233F', y: '#FFD54A', Y: '#FFF2A6',
    b: '#8AD8FF', B: '#3E9BD6', p: '#F7A994', d: '#A9553E', g: '#9AA3AD', G: '#5F6B7A', s: '#5A6FA8', e: '#FF8A3D',
  };

  // ———— 官方终端字形（Claude Code 原样）及解码 ————
  const OFFICIAL_GLYPHS = {
    默认: [' ▐▛███▛█', '▝▜██████▀', ' ▝▝   ▝▝ '],
    向左看: [' ▐▟███▟█', '▝▜██████▀', ' ▝▝   ▝▝ '],
    向右看: [' ▐█▟███▟', '▝▜██████▀', ' ▝▝   ▝▝ '],
    举手: ['▗▟▛███▛█▄', ' ▜██████▘', ' ▝▝   ▝▝ '],
    眨眼: [' ▐L███L█', '▝▜██████▀', ' ▝▝   ▝▝ '],   // L = ▂ 眼皮
    抬脚: [' ▐▛███▛█', '▝▜██████▀', ' ▝▝      '],
  };
  const QUAD = { ' ': 0, '▘': 1, '▝': 2, '▀': 3, '▖': 4, '▌': 5, '▞': 6, '▛': 7, '▗': 8, '▚': 9, '▐': 10, '▜': 11, '▄': 12, '▙': 13, '▟': 14, '█': 15 };
  // 一个终端象限 = 官方 1 像素宽 × 2 像素高（终端字符格是 1:2 的竖长格）。返回官方像素网格（17×10），'o' 身体 'k' 眼洞 '.' 空。
  function decodeOfficial(rows) {
    const W = 17, H = 10, g = Array.from({ length: H }, () => Array(W).fill('.'));
    rows.forEach((row, r) => Array.from(row).forEach((ch, c) => {
      if (ch === 'L') { // ▂ 眼皮：整格身体色，底部 1/4 深色
        for (let qx = 0; qx < 2; qx++) for (let yy = 0; yy < 4; yy++) {
          const x = c * 2 + qx - 1, y = r * 4 + yy; if (x >= 0 && x < W && y < H) g[y][x] = yy === 3 ? 'k' : 'o';
        } return;
      }
      const m = QUAD[ch] || 0;
      [[0, 0, 1], [1, 0, 2], [0, 1, 4], [1, 1, 8]].forEach(([qx, qy, bit]) => {
        if (!(m & bit)) return; const x = c * 2 + qx - 1;
        for (let yy = 0; yy < 2; yy++) { const y = r * 4 + qy * 2 + yy; if (x >= 0 && x < W && y < H) g[y][x] = 'o'; }
      });
    }));
    for (let y = 0; y < 8; y++) { // 身体内部被左右身体夹住的空格 = 眼洞（终端里显示为黑底）
      const row = g[y]; const xs = row.map((v, i) => v === 'o' ? i : -1).filter(i => i >= 0);
      if (!xs.length) continue; for (let x = xs[0]; x <= xs[xs.length - 1]; x++) if (row[x] === '.') row[x] = 'k';
    }
    for (let x = 0; x < W; x++) if (g[0][x] === '.' && g[1][x] === 'o' && g[2][x] === 'o') g[0][x] = 'k'; // 顶边缺口（官方向左/右看时眼睛顶到上边）
    return g;
  }

  // ———— 眼睛图案库（SU；左眼写法，右眼自动镜像）————
  const EYES = {
    open: ['kk', 'kk', 'kk', 'kk'],                       // 官方原样：竖条眼
    half: ['kk', 'kk'],
    closed: ['kkkk', 'kkkk'],                              // 官方眨眼：一条眼皮线
    tall: ['kk', 'kk', 'kk', 'kk', 'kk', 'kk'],            // 竖条拉长：兴奋/接活
    tallglint: ['kw', 'kk', 'kk', 'kk', 'kk', 'kk'],
    dot: ['kk', 'kk'],                                     // 呆住：缩成小点
    shock: ['.wwww.', 'wwwwww', 'wwkkww', 'wwkkww', 'wwwwww', '.wwww.'], // 瞳孔地震
    shockL: ['.wwww.', 'wwwwww', 'wkkwww', 'wkkwww', 'wwwwww', '.wwww.'],
    shockR: ['.wwww.', 'wwwwww', 'wwwkkw', 'wwwkkw', 'wwwwww', '.wwww.'],
    happy: ['.kk.', 'k..k', 'k..k'],                       // ∩∩ 笑眼
    content: ['k..k', '.kk.'],                             // ∪∪ 满足
    focus: ['k..', 'kk.', 'kkk', 'kkk'],                   // 专注/斗志：内眼角压低
    flat: ['kkkk'],                                        // 死鱼眼
    deadlid: ['oooo', 'kkkk', 'kkkk'],
    squeeze: ['kk..', '.kk.', '..kk', '.kk.', 'kk..'],     // > <
    x: ['k..k', '.kk.', '.kk.', 'k..k'],
    sparkle: ['...k...', '..kwk..', '.kwywk.', 'kwyyywk', '.kwywk.', '..kwk..', '...k...'], // 灵光：星星眼
    sparkle2: ['.......', '...k...', '..kwk..', '.kwYwk.', '..kwk..', '...k...', '.......'],
    heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    heart2: ['.......', '.rr.rr.', 'rwrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    teary: ['kk', 'kw', 'kk', 'kk', 'bb'],                 // 感动含泪
    tired: ['oo', 'kk', 'kk'],
    look: ['kk', 'kk', 'kk', 'kk'],
  };
  const BROWS = {
    angry: ['kk..', '.kk.', '..kk'],
    worried: ['..kk', '.kk.', 'kk..'],
    up: ['.kk.', 'k..k'],
  };
  const GLASSES = [ // 墨镜（22×4）
    'kkkkkkkkkkkkkkkkkkkkkk',
    '.kkkkwwkk....kkkkwwkk.',
    '.kkkkkwkk....kkkkkwkk.',
    '..kkkkkk......kkkkkk..',
  ];

  // ———— 精灵绘制（先画到小画布，再最近邻放大，保证像素锐利）————
  const OFF = { w: 96, h: 80, ax: 48, ay: 64 };
  const off = document.createElement('canvas'); off.width = OFF.w; off.height = OFF.h;
  const oc = off.getContext('2d');
  // 自定义手臂形状（左手写法，[x, y, 宽, 高]）：斜举的「万岁」、斜下垂的「泄气」
  const ARM_SHAPE = {
    high: [[0, 8, 4, 4], [-2, 4, 4, 4], [-4, 0, 4, 4]],
    wave: [[0, 6, 4, 4], [-2, 2, 4, 4]],
    droop: [[2, 8, 2, 4], [0, 11, 4, 4], [-1, 14, 3, 2]],
  };
  const ARM_PRESET = { out: [0, 0], up: [-4, 0], high: [-8, 0], half: [-2, 0], low: [2, 0], down: [4, -2], droop: [6, -2], reach: [0, 3], tuck: [0, -2], none: null };

  function drawKe(ctx, st) {
    const s = st.s || 20, cols = Object.assign({}, PAL, st.colors || {});
    oc.clearRect(0, 0, OFF.w, OFF.h);
    const ox = OFF.ax - 17, oy = OFF.ay - 20;
    const px = (x, y, c) => { oc.fillStyle = cols[c] || c; oc.fillRect(ox + x, oy + y, 1, 1); };
    const rect = (x0, y0, w, h, c) => { oc.fillStyle = cols[c] || c; oc.fillRect(ox + x0, oy + y0, w, h); };
    // 身体（官方：13×8 官方像素）
    rect(4, 0, 26, 16, 'o');
    // 手臂：[抬高 h, 外伸 e]，左右可分别设
    const arm = (spec, side) => {
      if (spec === null || ARM_PRESET[spec] === null) return;
      const cells = [];
      if (ARM_SHAPE[spec]) { ARM_SHAPE[spec].forEach(([x0, y0, w, h]) => { for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + h; y++) cells.push([x, y]); });
        cells.forEach(([x, y]) => px(side < 0 ? x : 33 - x, y, 'o')); return; }
      let [h, e] = typeof spec === 'string' ? (ARM_PRESET[spec] || [0, 0]) : spec; h = Math.round(h); e = Math.round(e);
      const bx0 = -e, by0 = 8 + h;
      for (let x = bx0; x <= 3; x++) for (let y = by0; y < by0 + 4; y++) cells.push([x, y]);
      for (let x = 2; x <= 3; x++) for (let y = Math.min(8, by0); y <= Math.max(11, by0 + 3); y++) cells.push([x, y]);
      cells.forEach(([x, y]) => px(side < 0 ? x : 33 - x, y, 'o'));
    };
    const arms = st.arms || {}; arm(arms.L === undefined ? 'out' : arms.L, -1); arm(arms.R === undefined ? 'out' : arms.R, 1);
    // 脚：4 只，每只长度 0–4 SU（官方 4）
    const legs = st.legs || [4, 4, 4, 4];
    [4, 8, 24, 28].forEach((x, i) => { const l = Math.max(0, Math.round(legs[i])); if (l) rect(x, 16, 2, l, 'o'); });
    // 眼睛
    const E = st.eyes || {};
    const eye = (side) => {
      const name = side < 0 ? (E.L || E.p || 'open') : (E.R || E.p || 'open'); const pat = EYES[name]; if (!pat) return;
      const w = pat[0].length, h = pat.length, dx = (E.dx || 0) + (side < 0 ? (E.dxL || 0) : (E.dxR || 0)), dy = (E.dy || 0) + (side < 0 ? (E.dyL || 0) : (E.dyR || 0));
      const sy = E.sy || 1; // 竖向缩放（眨眼过渡用）
      const x0L = Math.round(9 - w / 2 + (side < 0 ? dx : -dx)), y0 = Math.round(6 - h * sy / 2 + dy);
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
        const ch = pat[r][c]; if (ch === '.') continue;
        const xL = x0L + c; const x = side < 0 ? xL : 33 - xL;
        const yy = y0 + Math.floor(r * sy); px(x, yy, ch);
      }
    };
    eye(-1); eye(1);
    if (st.brows) { const pat = BROWS[st.brows]; const by = (st.browY || 0);
      [-1, 1].forEach(side => pat.forEach((row, r) => Array.from(row).forEach((ch, c) => { if (ch === '.') return; const xL = 7 + c + (E.dx || 0) * (side); px(side < 0 ? xL : 33 - xL, -1 + r + by, ch); }))); }
    if (st.blush) { const a = oc.globalAlpha; oc.globalAlpha = st.blush; [[5, 9], [6, 9], [7, 9], [5, 10], [6, 10], [7, 10]].forEach(([x, y]) => { px(x, y, 'p'); px(33 - x, y, 'p'); }); oc.globalAlpha = a; }
    if (st.bags) { [[8, 8], [9, 8]].forEach(([x, y]) => { px(x, y, 'd'); px(33 - x, y, 'd'); }); }
    if (st.glasses !== undefined && st.glasses !== null) GLASSES.forEach((row, r) => Array.from(row).forEach((ch, c) => { if (ch !== '.') px(6 + c, Math.round(3 + r + st.glasses), ch); }));
    // 放大到主画布
    const X = st.x, Y = st.y, sq = st.sq || 1, sx = (st.sx || 1) * (1 + (1 - sq) * 0.6), rot = st.rot || 0;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = st.alpha === undefined ? 1 : st.alpha;
    ctx.translate(Math.round(X), Math.round(Y)); if (rot) ctx.rotate(rot); ctx.scale(s * sx, s * sq);
    ctx.drawImage(off, -OFF.ax, -OFF.ay);
    ctx.restore();
  }
  // 精灵坐标(SU) → 屏幕像素（不计旋转/挤压）
  const su = (st, u, v) => [st.x + (u - 17) * st.s, st.y + (v - 20) * st.s];

  // ———— 像素图案 / 特效 ————
  function pat(ctx, rows, x, y, s, alpha = 1, map = {}) {
    ctx.save(); ctx.globalAlpha *= alpha;
    rows.forEach((row, r) => Array.from(row).forEach((ch, c) => { if (ch === '.') return; ctx.fillStyle = map[ch] || PAL[ch] || ch; ctx.fillRect(Math.round(x + c * s), Math.round(y + r * s), Math.ceil(s), Math.ceil(s)); }));
    ctx.restore();
  }
  const FX = {
    excl: ['.yy.', '.yy.', '.yy.', '.yy.', '.yy.', '....', '.yy.'],
    exclK: ['kyyk', 'kyyk', 'kyyk', 'kyyk', 'kyyk', '.kk.', 'kyyk'],
    q: ['.www.', 'ww.ww', '...ww', '..ww.', '..w..', '.....', '..w..'],
    sweat: ['..b..', '.bbb.', 'bbwbb', 'bbbbb', '.bbb.'],
    puff: ['.gg.', 'gggg', 'gggg', '.gg.'],
    puffS: ['gg', 'gg'],
    vein: ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr'],
    bulb: ['..yyy..', '.yYYYy.', 'yYYwYYy', 'yYYYYYy', 'yYYYYYy', '.yYYYy.', '..yyy..', '..ggg..', '..GGG..', '...G...'],
    star4: ['..w..', '..w..', 'wwYww', '..w..', '..w..'],
    star4s: ['.w.', 'wYw', '.w.'],
    heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    heartS: ['r.r', 'rrr', '.r.'],
    tear: ['b', 'b', 'B'],
    note: ['..ww', '..w.', '..w.', 'www.', 'ww..'],
  };
  // Claude Code 风格的思考星号 ✻（8 瓣，转动并呼吸）
  function spinner(ctx, cx, cy, s, t, color = BODY) {
    const R = 3 + Math.round((Math.sin(t * 9) + 1) * 0.9), ang = Math.floor(t * 8) * (Math.PI / 8);
    ctx.fillStyle = color;
    const set = new Set();
    for (let k = 0; k < 8; k++) { const a = ang + k * Math.PI / 4; for (let r = 1; r <= R; r++) set.add(Math.round(Math.cos(a) * r) + ',' + Math.round(Math.sin(a) * r)); }
    set.add('0,0');
    set.forEach(key => { const [u, v] = key.split(',').map(Number); ctx.fillRect(Math.round(cx + u * s - s / 2), Math.round(cy + v * s - s / 2), s, s); });
  }
  function loadingRing(ctx, cx, cy, s, t) { // 卡住时的转圈
    const n = 12, R = 4.5, head = Math.floor(t * 14) % n;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; const d = (head - i + n) % n; const al = d < 5 ? 1 - d / 5 : 0.12;
      ctx.globalAlpha = al; ctx.fillStyle = '#E8E2DA'; ctx.fillRect(Math.round(cx + Math.cos(a) * R * s - s / 2), Math.round(cy + Math.sin(a) * R * s - s / 2), s, s); }
    ctx.globalAlpha = 1;
  }
  function shadow(ctx, x, y, s, k = 1) { // 像素椭圆地影
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.38)'; const w = Math.round(30 * k), h = 2;
    for (let r = 0; r < h; r++) { const ww = r === 0 ? w - 4 : w; ctx.fillRect(Math.round(x - ww * s / 2), Math.round(y + r * s), ww * s, s); }
    ctx.restore();
  }

  // ———— 文字（像素字体，带像素描边）————
  let fontReady = null;
  function loadFont(base = '') {
    if (fontReady) return fontReady;
    const f = new FontFace('FPX', `url(${base}fonts/fusion-pixel-12px-zh_hans.woff2)`);
    fontReady = f.load().then(ff => { document.fonts.add(ff); return true; }).catch(() => false);
    return fontReady;
  }
  function text(ctx, str, x, y, size, color = '#FFF6EA', opt = {}) {
    ctx.save(); ctx.font = `${size}px FPX, "PingFang SC", sans-serif`; ctx.textAlign = opt.align || 'center'; ctx.textBaseline = 'middle';
    if (opt.alpha !== undefined) ctx.globalAlpha = opt.alpha;
    const o = opt.outline === undefined ? Math.max(2, Math.round(size / 12)) : opt.outline;
    if (o) { ctx.fillStyle = opt.outlineColor || DARK; for (let dx = -o; dx <= o; dx += o) for (let dy = -o; dy <= o; dy += o) if (dx || dy) ctx.fillText(str, Math.round(x + dx), Math.round(y + dy)); }
    ctx.fillStyle = color; ctx.fillText(str, Math.round(x), Math.round(y)); ctx.restore();
  }

  // ———— 动画小工具 ————
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const E = {
    out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x, io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    elastic: x => x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  const hop = (t, t0, d, h) => { const k = (t - t0) / d; return k > 0 && k < 1 ? -4 * h * k * (1 - k) : 0; };
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // 自动眨眼：在给定时刻眨一次（0.16 秒：半闭→闭→半闭）
  function blink(t, times) { for (const b of times) { const k = t - b; if (k >= 0 && k < 0.05) return 'half'; if (k >= 0.05 && k < 0.11) return 'closed'; if (k >= 0.11 && k < 0.16) return 'half'; } return null; }

  G.XK = { BODY, DARK, PAL, EYES, FX, OFFICIAL_GLYPHS, decodeOfficial, drawKe, su, pat, spinner, loadingRing, shadow, loadFont, text, clamp, seg, E, lerp, hop, rnd, blink };
})(window);
