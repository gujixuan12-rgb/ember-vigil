// 余烬守夜 · 角色皮肤与角色绘制
// 每个角色 4 套外观：原装 / 金币购买 / 成就解锁 / 传说（带专属粒子特效）
window.HEROES = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const { shade, rgba } = window.GFX;

  // ---------- 皮肤数据 ----------
  // body: armor 铠甲 / tunic 短衣 / robe 长袍 / coat 长外套
  // head: 头部造型；hair: 头发样式；prop: 手持物；back: 背饰；fx: 粒子特效
  // pal: 配色 —— main 主色 / dark 暗部 / body 躯干 / trim 镶边 / metal 金属 / skin 肤色 / hair 发色 / eye 眼睛 / glow 发光 / pants 裤 / boot 靴
  // req: 解锁条件 { cost } 金币，{ win: 地图 } 任意角色通关，{ winc: true } 用该角色通关任意地图，{ winm: [地图, 角色] }，
  //      { endless: 秒 } 无尽模式坚持时长，{ bosses: n } 累计击败首领，{ wonAll: true } 通关全部地图，{ earned: n } 累计获得金币
  const base = { skin: '#f2d4b8', eye: '#1a1020', pants: '#2a2234', boot: '#1c1420' };
  const P = (o) => Object.assign({}, base, o);

  const SKINS = {
    knight: [
      { id: 'knight', name: '铁誓', desc: '久经沙场的制式板甲。', tier: 0, body: 'armor', head: 'helm', prop: 'sword', back: 'cape',
        pal: P({ main: '#ffb347', dark: '#8a4f12', body: '#9aa3b2', trim: '#ffb347', metal: '#c9ced8', glow: '#ffd38a' }) },
      { id: 'knight_obsidian', name: '黑曜骑士', desc: '熔铸自火山玻璃的黑甲，面甲下透出赤光。', tier: 1, req: { cost: 350 }, body: 'armor', head: 'horned', prop: 'greatsword', back: 'cape',
        pal: P({ main: '#c7262f', dark: '#5a0d14', body: '#2a2630', trim: '#ff4a3d', metal: '#3c3744', glow: '#ff3b2f', eye: '#ff3b2f', boot: '#121016', pants: '#1a1620' }) },
      { id: 'knight_sakura', name: '樱武者', desc: '东国剑客的漆甲与太刀，身后樱瓣纷飞。', tier: 2, req: { winc: true }, body: 'armor', head: 'kabuto', prop: 'katana', back: 'scarf', fx: 'petals',
        pal: P({ main: '#ff8fb8', dark: '#9c2f5a', body: '#3a2236', trim: '#ffd36b', metal: '#4a2a40', glow: '#ffc2d8', pants: '#2a1828' }) },
      { id: 'knight_sun', name: '日冕之王', desc: '传说：头戴日冕的黄金君王，背负旋转的日轮，所到之处余烬升腾。', tier: 3, req: { endless: 900 }, body: 'armor', head: 'crown', hair: 'short', prop: 'greatsword', back: 'cape', fx: 'embers', aura: '#ffb347', legend: 'sun',
        pal: P({ main: '#b3202c', dark: '#5a0a12', body: '#f0b840', trim: '#fff1b8', metal: '#ffd36b', glow: '#ffe38a', hair: '#f6e2a0', boot: '#5a1a10', pants: '#4a1a12' }) },
    ],
    ranger: [
      { id: 'ranger', name: '风行', desc: '林间游侠的轻便皮装。', tier: 0, body: 'tunic', head: 'hood', prop: 'bow', back: 'scarf',
        pal: P({ main: '#3fae6e', dark: '#1d5a38', body: '#6b4a2e', trim: '#7dffb0', metal: '#b08a5a', glow: '#7dffb0', hair: '#7a4a24' }) },
      { id: 'ranger_autumn', name: '秋叶猎手', desc: '与落叶同色的斗篷，最适合在暮色里潜行。', tier: 1, req: { cost: 300 }, body: 'tunic', head: 'hood', prop: 'bow', back: 'scarf', fx: 'leaves',
        pal: P({ main: '#d9732b', dark: '#7a3412', body: '#5a3a22', trim: '#ffc86b', metal: '#a0703a', glow: '#ffb347', hair: '#4a2a14' }) },
      { id: 'ranger_fox', name: '雪狐', desc: '冰原猎人的狐皮风帽与狐尾。', tier: 2, req: { win: 'ice' }, body: 'tunic', head: 'foxhood', prop: 'bow', back: 'tails',
        pal: P({ main: '#eef6ff', dark: '#9db4cc', body: '#5a7a9a', trim: '#7ae8ff', metal: '#cfe6ff', glow: '#bff4ff', hair: '#e6f0ff', pants: '#34485e' }) },
      { id: 'ranger_star', name: '星穹游侠', desc: '传说：披着星云的旅人，群星绕身连成星座。', tier: 3, req: { endless: 600 }, body: 'tunic', head: 'hood', prop: 'starbow', back: 'cape', fx: 'stars', aura: '#8fb6ff', legend: 'stars',
        pal: P({ nebula: true, main: '#1c2458', dark: '#0c1030', body: '#2a3470', trim: '#cfe0ff', metal: '#e8eeff', glow: '#bcd2ff', hair: '#cfe0ff', pants: '#141a40', boot: '#0c1030', stars: true }) },
    ],
    pyro: [
      { id: 'pyro', name: '焚火', desc: '火焰教团的赤色法袍。', tier: 0, body: 'robe', head: 'witch', hair: 'short', prop: 'flamestaff', back: 'none',
        pal: P({ main: '#c2382a', dark: '#6a1a14', body: '#d24a32', trim: '#ffb347', metal: '#8a5a3a', glow: '#ffb347', hair: '#3a1a14' }) },
      { id: 'pyro_blue', name: '苍焰', desc: '火焰烧到极致会转为幽蓝。', tier: 1, req: { cost: 300 }, body: 'robe', head: 'witch', hair: 'short', prop: 'flamestaff', back: 'none', fx: 'bluefire',
        pal: P({ main: '#2a4ac2', dark: '#121e5a', body: '#3456c8', trim: '#7af7ff', metal: '#5a6a8a', glow: '#7ad8ff', hair: '#e8f0ff' }) },
      { id: 'pyro_magma', name: '熔心', desc: '在火山口闭关的术士，袍上熔岩纹路不熄。', tier: 2, req: { win: 'lava' }, body: 'robe', head: 'horns', hair: 'long', prop: 'flamestaff', back: 'none', fx: 'embers',
        pal: P({ main: '#1e1416', dark: '#0c0808', body: '#2a1a18', trim: '#ff7a2e', metal: '#3a2a26', glow: '#ff7a2e', hair: '#141010', magma: true }) },
      { id: 'pyro_phoenix', name: '不死鸟', desc: '传说：浴火重生者，焰羽之翼每一次扇动都洒下火星。', tier: 3, req: { bosses: 30 }, body: 'robe', head: 'circlet', hair: 'long', prop: 'flamestaff', back: 'wings', wing: 'flame', fx: 'phoenix', aura: '#ff7a2e', legend: 'flame',
        pal: P({ main: '#ff5a1f', dark: '#6a0c08', body: '#b3202c', trim: '#ffcf4a', metal: '#ffd36b', glow: '#ffb347', hair: '#ff7a2e', wing1: '#ff2a12', wing2: '#fff1a0' }) },
    ],
    storm: [
      { id: 'storm', name: '雷鸣', desc: '神殿祭司的白袍与雷环。', tier: 0, body: 'robe', head: 'whitehood', prop: 'orbstaff', back: 'none',
        pal: P({ main: '#e8eefc', dark: '#9aa6c8', body: '#5a76b8', trim: '#8fb6ff', metal: '#cfd8ee', glow: '#8fb6ff', hair: '#e8eefc' }) },
      { id: 'storm_violet', name: '紫电', desc: '紫色的雷霆更加狂暴。', tier: 1, req: { cost: 300 }, body: 'robe', head: 'whitehood', prop: 'orbstaff', back: 'none', fx: 'sparks',
        pal: P({ main: '#2a1a40', dark: '#120a20', body: '#5a2a8a', trim: '#d08bff', metal: '#8a6aaa', glow: '#d08bff', hair: '#d0b0ff' }) },
      { id: 'storm_thunder', name: '雷神', desc: '翼盔与战锤，北地雷神的化身。', tier: 2, req: { winc: true }, body: 'armor', head: 'wingedhelm', hair: 'long', prop: 'hammer', back: 'cape', fx: 'sparks',
        pal: P({ main: '#c2382a', dark: '#5a140e', body: '#7a8494', trim: '#ffd36b', metal: '#c9ced8', glow: '#a8c8ff', hair: '#f0c860' }) },
      { id: 'storm_sky', name: '天穹', desc: '传说：符文绕身旋转，彼此以雷弧相连。', tier: 3, req: { wonAll: true }, body: 'robe', head: 'halo', hair: 'long', prop: 'orbstaff', back: 'cape', fx: 'sparks', aura: '#8fd8ff', legend: 'runes',
        pal: P({ main: '#1e3a8a', dark: '#0c1a4a', body: '#f4ecd8', trim: '#ffd36b', metal: '#ffe9a0', glow: '#bfe6ff', hair: '#f4f8ff' }) },
    ],
    paladin: [
      { id: 'paladin', name: '晨光', desc: '圣殿骑士团的金饰重甲。', tier: 0, body: 'armor', head: 'goldhelm', prop: 'shield', back: 'cape',
        pal: P({ main: '#ffe58a', dark: '#a08030', body: '#d8dde6', trim: '#ffe58a', metal: '#f0d27a', glow: '#fff3c4' }) },
      { id: 'paladin_moon', name: '银月', desc: '月下宣誓的银甲骑士。', tier: 1, req: { cost: 400 }, body: 'armor', head: 'goldhelm', prop: 'shield', back: 'cape', fx: 'moon',
        pal: P({ main: '#5a7ac8', dark: '#22346a', body: '#dfe6f2', trim: '#cfe0ff', metal: '#e8eef8', glow: '#cfe0ff' }) },
      { id: 'paladin_judge', name: '审判者', desc: '黑金铠甲，头悬审判之环。', tier: 2, req: { winc: true }, body: 'armor', head: 'judgehelm', prop: 'shield', back: 'cape',
        pal: P({ main: '#1e1a24', dark: '#0c0a10', body: '#2c2834', trim: '#ffd36b', metal: '#3a3442', glow: '#ffd36b', eye: '#ffd36b' }) },
      { id: 'paladin_seraph', name: '炽天使', desc: '传说：白金圣甲，两对圣光羽翼，光环放射金芒。', tier: 3, req: { bosses: 50 }, body: 'armor', head: 'halo', hair: 'long', prop: 'shield', back: 'wings', wing: 'holy', fx: 'holy', aura: '#ffe58a', legend: 'holy',
        pal: P({ main: '#3a6ad8', dark: '#1a2a6a', body: '#f4f6fb', trim: '#ffcf4a', metal: '#e8eef8', glow: '#fff3c4', hair: '#ffe9a0', wing1: '#cfe0ff', wing2: '#ffffff' }) },
    ],
    shade: [
      { id: 'shade', name: '影刃', desc: '暗影会刺客的夜行装束。', tier: 0, body: 'tunic', head: 'mask', prop: 'dagger', back: 'scarf',
        pal: P({ main: '#c58bff', dark: '#4a2a6a', body: '#2a1e3a', trim: '#c58bff', metal: '#d0d0e0', glow: '#c58bff', pants: '#1a1424', boot: '#100c18' }) },
      { id: 'shade_blood', name: '血月', desc: '血月之夜出没的猎手。', tier: 1, req: { cost: 400 }, body: 'tunic', head: 'mask', prop: 'dagger', back: 'scarf', fx: 'blood',
        pal: P({ main: '#e0283c', dark: '#5a0a16', body: '#24141a', trim: '#ff5a6a', metal: '#e0d0d0', glow: '#ff3b5c', pants: '#180c10', boot: '#100608' }) },
      { id: 'shade_kitsune', name: '狐面', desc: '戴狐面的神社守夜人，九尾初现。', tier: 2, req: { winc: true }, body: 'tunic', head: 'foxmask', hair: 'long', prop: 'dagger', back: 'tails',
        pal: P({ main: '#ffffff', dark: '#b8b0c0', body: '#c2283a', trim: '#ffd36b', metal: '#e8e8f0', glow: '#ff8a5a', hair: '#1a1020', pants: '#f0e8e0', boot: '#2a1a20' }) },
      { id: 'shade_void', name: '虚空行者', desc: '传说：半身已溶于虚空，紫色残影如影随形。', tier: 3, req: { endless: 1200 }, body: 'tunic', head: 'mask', prop: 'dagger', back: 'scarf', fx: 'void', aura: '#a04dff', legend: 'void',
        pal: P({ main: '#14081e', dark: '#05020a', body: '#0c0614', trim: '#b46bff', metal: '#d6b0ff', glow: '#b46bff', eye: '#e0b0ff', pants: '#08040e', boot: '#05020a', voidy: true }) },
    ],
    frost: [
      { id: 'frost', name: '霜语', desc: '冰霜学派的雪白长袍。', tier: 0, body: 'robe', head: 'icehood', prop: 'crystalwand', back: 'none',
        pal: P({ main: '#e6f6ff', dark: '#8fb0c8', body: '#a8d8f0', trim: '#7ae8ff', metal: '#cfefff', glow: '#7ae8ff', hair: '#e6f6ff' }) },
      { id: 'frost_aurora', name: '极光', desc: '极夜里流转的绿与紫。', tier: 1, req: { cost: 400 }, body: 'robe', head: 'icehood', prop: 'crystalwand', back: 'scarf', fx: 'aurora',
        pal: P({ main: '#1e3a4a', dark: '#0c1a24', body: '#2a6a6a', trim: '#5dffc8', metal: '#a0ffe0', glow: '#5dffc8', hair: '#d0fff0', grad: ['#5dffc8', '#c58bff'] }) },
      { id: 'frost_queen', name: '冰之女王', desc: '统御永冬王庭的女王，银发及腰。', tier: 2, req: { winm: ['ice', 'frost'] }, body: 'robe', head: 'tiara', hair: 'long', prop: 'crystalwand', back: 'cape',
        pal: P({ main: '#3a7ab0', dark: '#1a3a5a', body: '#cfe6ff', trim: '#ffffff', metal: '#e6f6ff', glow: '#bff4ff', hair: '#e8f0ff' }) },
      { id: 'frost_eternal', name: '永冬', desc: '传说：冰晶之翼折射寒光，碎冰环绕不坠。', tier: 3, req: { endless: 900, map: 'ice' }, body: 'robe', head: 'icehood', prop: 'crystalwand', back: 'wings', wing: 'ice', fx: 'snow', aura: '#7ae8ff', legend: 'ice',
        pal: P({ main: '#f0faff', dark: '#6a9ac0', body: '#bfe6ff', trim: '#2a8aff', metal: '#ffffff', glow: '#9ff0ff', hair: '#ffffff', grad: ['#e6f6ff', '#5ab0ff'] }) },
    ],
    alch: [
      { id: 'alch', name: '疯狂', desc: '实验室里炸过三次的工作服。', tier: 0, body: 'coat', head: 'tophat', prop: 'flask', back: 'none',
        pal: P({ main: '#5a3a2a', dark: '#2a1a12', body: '#6a5a3a', trim: '#a6ff4d', metal: '#b08a5a', glow: '#a6ff4d', hair: '#8a8a8a' }) },
      { id: 'alch_plague', name: '瘟疫医生', desc: '鸟嘴面具里塞满了香草。', tier: 1, req: { cost: 400 }, body: 'coat', head: 'plague', prop: 'flask', back: 'none', fx: 'toxic',
        pal: P({ main: '#1a1a20', dark: '#0a0a0e', body: '#22222a', trim: '#7a6a4a', metal: '#e8dcc0', glow: '#a6ff4d', pants: '#16161c', boot: '#0e0e12' }) },
      { id: 'alch_steam', name: '蒸汽学者', desc: '黄铜护目镜与齿轮背包，咔嗒作响。', tier: 2, req: { winc: true }, body: 'coat', head: 'goggles', hair: 'messy', prop: 'flask', back: 'gearpack', fx: 'steam',
        pal: P({ main: '#8a5a2a', dark: '#4a2a12', body: '#a0703a', trim: '#ffcf6b', metal: '#d8a040', glow: '#ffb347', hair: '#c86a2a' }) },
      { id: 'alch_gold', name: '点金圣手', desc: '传说：完成大业的炼金师，金币与炼成阵绕身流转。', tier: 3, req: { earned: 30000 }, body: 'coat', head: 'tophat', prop: 'flask', back: 'cape', fx: 'gold', aura: '#ffd36b', legend: 'gold',
        pal: P({ main: '#1e1418', dark: '#0c080a', body: '#2a2026', trim: '#ffd36b', metal: '#ffd36b', glow: '#ffe38a', hair: '#e8d8b0', pants: '#1a1216', boot: '#0c080a' }) },
    ],
  };
  const TIER = [
    { name: '原装', color: '#9aa0b4' },
    { name: '精制', color: '#5dc8ff' },
    { name: '史诗', color: '#c58bff' },
    { name: '传说', color: '#ffd36b' },
  ];
  // 彩蛋外观「小克」：宣传片里的小克（Claude Code 官方像素形象）。被打趴一次（余烬熄灭）解锁——Claude 第一把也没打过。绘制交给 xk-hero.js
  SKINS.pyro.push({ id: 'pyro_xiaoke', name: '小克', desc: '彩蛋：从终端里跑出来的小家伙，守着一团余烬打了一整夜。', tier: 3, req: { fell: 1 }, egg: true, xiaoke: true, body: 'robe', head: 'hood', prop: 'staff', back: 'none',
    pal: P({ main: '#D77757', dark: '#8a4a33', body: '#D77757', trim: '#ffd36b', metal: '#ffd36b', glow: '#ffb347' }) });
  const BYID = {}; for (const k in SKINS) for (const s of SKINS[k]) { s.char = k; BYID[s.id] = s; }

  // ---------- 绘制工具 ----------
  const OL = 'rgba(12,7,18,0.9)';
  function fo(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || 1; g.strokeStyle = OL; g.stroke(); }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }
  function ellp(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }
  function vgrad(g, y0, y1, c0, c1) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; }
  function lgrad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
  function glowDot(g, x, y, r, c, a) { g.save(); g.globalAlpha *= a == null ? 1 : a; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
  function star4(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, rr = k % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

  // ---------- 羽翼 ----------
  const WING = {
    holy: { c0: '#ffffff', c1: '#dfe9ff', rim: '#ffd36b', glow: '#fff3c4' },
    flame: { c0: '#fff1a0', c1: '#ff2a12', rim: '#fff6d0', glow: '#ff7a2e', flame: true },
    ice: { c0: 'rgba(235,250,255,0.95)', c1: 'rgba(90,170,255,0.55)', rim: '#ffffff', glow: '#7ae8ff', crystal: true },
  };
  // 翼骨从肩胛（原点）向后上方伸出，羽毛分三层（飞羽 / 次级飞羽 / 覆羽）从骨上垂下
  const LAYERS = [
    { n: 8, u0: 0.24, u1: 1, L0: 9.5, L1: 19, a0: 1.75, a1: 2.8, w: 3.9, tone: 0 },
    { n: 7, u0: 0.12, u1: 0.88, L0: 6, L1: 10.5, a0: 1.65, a1: 2.45, w: 3.4, tone: 0.1 },
    { n: 7, u0: 0.03, u1: 0.8, L0: 3.6, L1: 5.6, a0: 1.55, a1: 2.15, w: 3, tone: 0.22 },
  ];
  function bone(u) { const a = 1 - u; return [2 * a * u * -5 + u * u * -18, 2 * a * u * -14 + u * u * -15]; }
  function featherWing(g, t, o, kind) {
    g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.scale(o.s, o.s);
    g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, -11, -6, o.small ? 12 : 22, o.glow, (0.3 + 0.12 * Math.sin(t * 4)) * (1 - o.dim)); g.restore();
    const layers = o.small ? LAYERS.slice(0, 2) : LAYERS;
    // 翼面底衬：沿翼骨到飞羽尖端围成实心轮廓，填满羽毛间的空隙
    { const Ly = LAYERS[0]; g.beginPath(); g.moveTo(0, 0);
      for (let k = 0; k <= 8; k++) { const q = bone(k / 8); g.lineTo(q[0], q[1]); }
      for (let i = Ly.n - 1; i >= 0; i--) { const k = i / (Ly.n - 1), u = Ly.u0 + (Ly.u1 - Ly.u0) * k; const [ax, ay] = bone(u); const L = (Ly.L0 + (Ly.L1 - Ly.L0) * k) * 0.82, a = Ly.a0 + (Ly.a1 - Ly.a0) * k; g.lineTo(ax + Math.cos(a) * L, ay + Math.sin(a) * L); }
      g.closePath(); g.fillStyle = lgrad(g, -4, -12, -12, 10, [shadeAny(o.c0, -0.08 - o.dim), shadeAny(o.c1, -0.18 - o.dim)]); g.fill();
      g.lineWidth = 0.6; g.strokeStyle = o.crystal ? 'rgba(20,40,80,0.4)' : OL; g.stroke(); }
    for (const Ly of layers) {
      for (let i = 0; i < Ly.n; i++) {
        const k = i / (Ly.n - 1), u = Ly.u0 + (Ly.u1 - Ly.u0) * k;
        const [ax, ay] = bone(u);
        let L = Ly.L0 + (Ly.L1 - Ly.L0) * k; const a = Ly.a0 + (Ly.a1 - Ly.a0) * k + Math.sin(t * 5 + i * 0.7) * 0.035;
        if (o.flame) L += Math.sin(t * 15 + i * 1.9 + Ly.tone * 9) * 1.3;
        const tx = ax + Math.cos(a) * L, ty = ay + Math.sin(a) * L;
        const px = -Math.sin(a), py = Math.cos(a), mx = (ax + tx) / 2, my = (ay + ty) / 2, w = Ly.w;
        g.beginPath();
        if (o.crystal) { g.moveTo(ax, ay); g.lineTo(mx + px * w * 0.9, my + py * w * 0.9); g.lineTo(tx, ty); g.lineTo(mx - px * w * 0.5, my - py * w * 0.5); g.closePath(); }
        else { g.moveTo(ax, ay); g.quadraticCurveTo(mx + px * w * 1.3, my + py * w * 1.3, tx, ty); g.quadraticCurveTo(mx - px * w * 0.5, my - py * w * 0.5, ax, ay); }
        const c0 = shadeAny(o.c0, Ly.tone - o.dim), c1 = shadeAny(o.c1, Ly.tone * 0.5 - o.dim);
        g.fillStyle = lgrad(g, ax, ay, tx, ty, [c0, c1]); g.fill();
        g.lineWidth = 0.55; g.strokeStyle = o.crystal ? 'rgba(20,40,80,0.55)' : OL; g.stroke();
        // 羽缘高光
        g.strokeStyle = rgba(o.rim, (o.crystal ? 0.9 : 0.55) * (1 - o.dim)); g.lineWidth = 0.5;
        g.beginPath(); g.moveTo(ax + px * 0.4, ay + py * 0.4); g.quadraticCurveTo(mx + px * w * 1.05, my + py * w * 1.05, tx, ty); g.stroke();
        if (o.flame && Ly.tone === 0) { g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, tx, ty, 3.2, '#ffb347', 0.8 * (1 - o.dim)); g.restore(); }
        if (o.crystal && Ly.tone === 0 && (i + Math.floor(t * 2)) % 4 === 0) star4(g, tx, ty, 1.6, 'rgba(255,255,255,0.95)');
      }
    }
    // 翼骨
    g.strokeStyle = rgba(o.rim, 0.85 * (1 - o.dim)); g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -14, -18, -15); g.stroke();
    g.restore();
  }
  function shadeAny(c, amt) {
    if (c[0] === '#') return shade(c, amt);
    const m = c.match(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/); if (!m) return c;
    const f = (v) => Math.round(Math.min(255, Math.max(0, amt >= 0 ? +v + (255 - v) * amt : v * (1 + amt))));
    return 'rgba(' + f(m[1]) + ',' + f(m[2]) + ',' + f(m[3]) + ',' + m[4] + ')';
  }

  // ---------- 传说特效层 ----------
  function orbit(t, n, R, spd, front, fn) {
    for (let i = 0; i < n; i++) { const a = t * spd + (i * TAU) / n, z = Math.sin(a); if ((z >= 0) !== front) continue; fn(Math.cos(a) * R, -3 + z * R * 0.3, z, i); }
  }
  function groundSigil(g, sk, t) {
    const c = sk.aura; const gold = sk.legend === 'gold';
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(0, 13);
    const pulse = 0.55 + 0.25 * Math.sin(t * 3);
    g.globalAlpha = pulse; g.strokeStyle = c; g.lineWidth = 0.9;
    g.beginPath(); g.ellipse(0, 0, 17, 5.2, 0, 0, TAU); g.stroke();
    g.globalAlpha = pulse * 0.7; g.beginPath(); g.ellipse(0, 0, 12.5, 3.8, 0, 0, TAU); g.stroke();
    // 旋转符文刻度
    g.globalAlpha = pulse; g.fillStyle = c;
    for (let i = 0; i < 12; i++) { const a = t * 0.8 + (i * TAU) / 12; const x = Math.cos(a) * 14.8, y = Math.sin(a) * 4.5; g.fillRect(x - 0.6, y - 0.9, 1.2, 1.8); }
    // 内部图形：六芒星 / 炼成三角
    g.globalAlpha = pulse * 0.6; g.beginPath();
    const pts = gold ? 3 : 6;
    for (let k = 0; k < (gold ? 1 : 2); k++) for (let i = 0; i <= pts / (gold ? 1 : 2); i++) { const a = -t * 0.5 + k * (TAU / 6) + (i * TAU) / (gold ? 3 : 3); const x = Math.cos(a) * 12.5, y = Math.sin(a) * 3.8; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
    glowDot(g, 0, 0, 16, c, 0.25 * pulse);
    g.restore();
  }
  function legendBack(g, sk, t) {
    const p = sk.pal;
    switch (sk.legend) {
      case 'sun': {
        g.save(); g.translate(1, -11); g.globalCompositeOperation = 'lighter';
        glowDot(g, 0, 0, 17, '#ffb347', 0.55);
        g.rotate(t * 0.6); g.fillStyle = rgba('#ffd36b', 0.75);
        for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-1.4, -10); g.lineTo(0, -16.5 - (i % 2) * 2.5); g.lineTo(1.4, -10); g.closePath(); g.fill(); }
        g.restore();
        g.save(); g.translate(1, -11); g.strokeStyle = '#fff1b8'; g.lineWidth = 1.1; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.stroke(); g.restore();
        break;
      }
      case 'holy': {
        g.save(); g.translate(1, -21 + Math.sin(t * 2.5) * 0.8); g.globalCompositeOperation = 'lighter'; g.rotate(-t * 0.4);
        g.fillStyle = rgba('#fff3c4', 0.5);
        for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.beginPath(); g.moveTo(-0.7, -3); g.lineTo(0, -9 - (i % 2) * 4); g.lineTo(0.7, -3); g.closePath(); g.fill(); }
        g.restore();
        break;
      }
      case 'void': {
        // 两道错开的紫色残影
        for (let k = 2; k >= 1; k--) {
          ghostPaint(sk, t - k * 0.09);
          g.save(); g.globalAlpha = 0.32 / k; g.globalCompositeOperation = 'lighter';
          g.drawImage(GHOST, -32 - k * 5.5, -40 + Math.sin(t * 6 + k) * 0.8, 64, 64); g.restore();
        }
        // 虚空触须
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#b46bff', 0.6); g.lineWidth = 1;
        for (let i = 0; i < 3; i++) { const ph = t * 3 + i * 2.1; g.beginPath(); g.moveTo(-3, 6); g.bezierCurveTo(-8, 8 + Math.sin(ph) * 3, -12, 3 + Math.cos(ph) * 4, -16 - i * 2, 6 + Math.sin(ph * 1.3) * 4); g.stroke(); }
        g.restore();
        break;
      }
    }
    orbiters(g, sk, t, false);
  }
  function legendFront(g, sk, t) { orbiters(g, sk, t, true); }
  function orbiters(g, sk, t, front) {
    switch (sk.legend) {
      case 'stars': {
        const pos = [];
        orbit(t, 5, 15, 0.9, front, (x, y, z, i) => { pos.push([x, y]); g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, x, y, 4, '#8fb6ff', 0.6 + z * 0.2); g.restore(); star4(g, x, y, 1.6 + 0.4 * Math.sin(t * 5 + i), '#ffffff'); });
        if (pos.length > 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#cfe0ff', 0.35); g.lineWidth = 0.4; g.beginPath(); g.moveTo(pos[0][0], pos[0][1]); for (const q of pos.slice(1)) g.lineTo(q[0], q[1]); g.stroke(); g.restore(); }
        break;
      }
      case 'runes': {
        const pos = [];
        orbit(t, 4, 14, 1.3, front, (x, y, z, i) => {
          pos.push([x, y]);
          g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, x, y, 4.5, '#8fd8ff', 0.7); g.restore();
          g.save(); g.translate(x, y); g.fillStyle = '#ffffff'; g.strokeStyle = '#1e3a8a'; g.lineWidth = 0.4;
          poly(g, [0, -2.6, 1.8, 0, 0, 2.6, -1.8, 0]); g.fill(); g.stroke();
          g.strokeStyle = '#1e5ad8'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-0.7, -1); g.lineTo(0.7, 0); g.lineTo(-0.7, 1); g.stroke(); g.restore();
        });
        if (front && Math.sin(t * 9) > 0.2) { const a = t * 1.3, b = a + Math.PI / 2; const P1 = [Math.cos(a) * 14, -3 + Math.sin(a) * 4.2], P2 = [Math.cos(b) * 14, -3 + Math.sin(b) * 4.2];
          g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#dff4ff'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(P1[0], P1[1]);
          for (let k = 1; k < 5; k++) { const u = k / 5; g.lineTo(P1[0] + (P2[0] - P1[0]) * u + Math.sin(t * 40 + k) * 2, P1[1] + (P2[1] - P1[1]) * u + Math.cos(t * 37 + k) * 2); } g.lineTo(P2[0], P2[1]); g.stroke(); g.restore(); }
        break;
      }
      case 'ice':
        orbit(t, 6, 15, 0.8, front, (x, y, z, i) => {
          g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 3.5, '#7ae8ff', 0.5); g.globalCompositeOperation = 'source-over';
          poly(g, [0, -2.8, 1.1, 0, 0, 2.8, -1.1, 0]); g.fillStyle = 'rgba(220,248,255,0.9)'; g.fill(); g.strokeStyle = 'rgba(40,90,160,0.7)'; g.lineWidth = 0.35; g.stroke(); g.restore();
        });
        break;
      case 'gold':
        orbit(t, 5, 14, 1.1, front, (x, y, z, i) => {
          g.save(); g.translate(x, y); g.scale(Math.abs(Math.cos(t * 4 + i)) * 0.8 + 0.2, 1);
          circ(g, 0, 0, 2.2); fo(g, lgrad(g, -2, -2, 2, 2, ['#fff6c8', '#ffd36b', '#a07018']), 0.4);
          g.fillStyle = '#a07018'; g.fillRect(-0.3, -1.2, 0.6, 2.4); g.restore();
        });
        break;
      case 'flame':
        if (front) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; glowDot(g, Math.cos(a) * 8, -6 + Math.sin(a * 1.3) * 5, 3, '#ffb347', 0.5); } g.restore(); }
        break;
    }
  }
  // 残影：把角色画到离屏画布再整体染成紫色
  const GHOST = document.createElement('canvas'); GHOST.width = GHOST.height = 128;
  function ghostPaint(sk, t) {
    const gg = GHOST.getContext('2d'); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalCompositeOperation = 'source-over'; gg.globalAlpha = 1; gg.clearRect(0, 0, 128, 128);
    drawHero(gg, sk, 64, 80, t, 1, true, 2, true);
    gg.globalCompositeOperation = 'source-in'; gg.fillStyle = '#8a3dff'; gg.fillRect(0, 0, 128, 128); gg.globalCompositeOperation = 'source-over';
  }

  // ---------- 部件：背饰 ----------
  function drawBack(g, sk, t, moving) {
    const p = sk.pal, fl = moving ? 1 : 0.35;
    const w1 = Math.sin(t * 9) * 2.2 * fl, w2 = Math.sin(t * 9 + 1.6) * 2.4 * fl;
    switch (sk.back) {
      case 'cape': {
        g.beginPath(); g.moveTo(-5, -4); g.bezierCurveTo(-11 - 3 * fl, 0, -13 - 4 * fl + w1, 8, -12 - 4 * fl + w2, 14);
        g.quadraticCurveTo(-7 + w1 * 0.5, 12.5, -3, 14.5); g.quadraticCurveTo(1, 13, 4, 13); g.lineTo(5, -4); g.closePath();
        fo(g, p.nebula ? lgrad(g, 4, -4, -12, 14, ['#3a1a7a', '#1c2a6a', '#0c5a7a']) : lgrad(g, 4, -4, -12, 14, [shade(p.main, -0.05), p.main, shade(p.main, -0.35)]));
        if (p.nebula) { g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; glowDot(g, -7 + Math.sin(t) * 1.5, 5, 7, '#c58bff', 0.35); glowDot(g, -2, 10, 6, '#5dc8ff', 0.3); g.restore(); }
        g.beginPath(); g.moveTo(-5, -3); g.bezierCurveTo(-9 - 2 * fl, 1, -10 - 3 * fl + w1, 8, -9 - 3 * fl + w2, 12.5); g.lineTo(-6, 12); g.quadraticCurveTo(-6, 4, -3, -3); g.closePath();
        g.fillStyle = shade(p.main, -0.45); g.fill();
        if (p.stars) { g.save(); for (let i = 0; i < 7; i++) { const sx = -4 - ((i * 37) % 9), sy = -1 + ((i * 53) % 13); star4(g, sx, sy, 0.9 + (i % 3) * 0.35, rgba('#ffffff', 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7))); } g.restore(); }
        // 镶边
        g.strokeStyle = p.trim; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-12 - 4 * fl + w2, 13.6); g.quadraticCurveTo(-7 + w1 * 0.5, 12.1, -3, 14.1); g.quadraticCurveTo(1, 12.6, 4, 12.6); g.stroke();
        break;
      }
      case 'scarf': {
        const sw = moving ? 1 : 0.4;
        for (let k = 0; k < 2; k++) {
          const o = k * 3, ph = t * 11 + k * 1.3;
          g.beginPath(); g.moveTo(-3, -4 + k);
          g.bezierCurveTo(-8, -5 + o + Math.sin(ph) * 2 * sw, -12, -3 + o + Math.sin(ph + 1) * 3 * sw, -16 - 2 * sw + k, -2 + o + Math.sin(ph + 2) * 3.5 * sw);
          g.lineTo(-15 - 2 * sw + k, 1 + o + Math.sin(ph + 2) * 3.5 * sw);
          g.bezierCurveTo(-11, 0 + o + Math.sin(ph + 1) * 3 * sw, -7, -2 + o, -3, -1 + k);
          g.closePath(); fo(g, k ? shade(p.main, -0.3) : p.main, 0.9);
        }
        break;
      }
      case 'tails': {
        const n = sk.char === 'shade' ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const a = -0.5 + i * 0.45 + Math.sin(t * 3 + i) * 0.12;
          g.save(); g.translate(-4, 6); g.rotate(a - 0.6);
          g.beginPath(); g.moveTo(0, -2.2); g.bezierCurveTo(-7, -6, -13, -4, -16, -9); g.bezierCurveTo(-14, -1, -9, 3, 0, 2.2); g.closePath();
          fo(g, lgrad(g, 0, 0, -16, -8, [shade(p.main, -0.2), p.main, '#ffffff']), 0.9);
          g.fillStyle = sk.char === 'shade' ? '#ff8a5a' : '#ffffff'; g.beginPath(); g.moveTo(-16, -9); g.quadraticCurveTo(-13, -5, -11.5, -4.5); g.quadraticCurveTo(-14, -6.5, -16, -9); g.fill();
          g.restore();
        }
        break;
      }
      case 'wings': {
        const kind = sk.wing || 'holy';
        const flap = Math.sin(t * (moving ? 7.5 : 3.2));
        const W = WING[kind];
        // 远侧翅膀（更暗、更立）、近侧翅膀；炽天使额外一对小翼
        featherWing(g, t, Object.assign({}, W, { x: 0, y: -4.5, rot: 0.92 - flap * 0.12, s: 0.8, dim: 0.3, p }), kind);
        if (kind === 'holy') featherWing(g, t, Object.assign({}, W, { x: -2, y: 1, rot: -0.55 + flap * 0.08, s: 0.5, dim: 0.12, p, small: true }), kind);
        featherWing(g, t, Object.assign({}, W, { x: -2.5, y: -3.2, rot: 0.5 + flap * 0.16, s: 0.92, dim: 0, p }), kind);
        break;
      }
      case 'gearpack': {
        g.beginPath(); g.rect(-9, -4, 6, 10); fo(g, vgrad(g, -4, 6, p.metal, shade(p.metal, -0.4)));
        g.save(); g.translate(-8, -6); g.rotate(t * 2);
        g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k * TAU) / 16, rr = k % 2 ? 3.4 : 2.5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); fo(g, p.trim, 0.7);
        g.fillStyle = shade(p.metal, -0.5); circ(g, 0, 0, 1); g.fill(); g.restore();
        g.beginPath(); g.rect(-8.5, -12, 2, 5); fo(g, shade(p.metal, -0.3), 0.7);
        break;
      }
    }
  }

  // ---------- 部件：腿 ----------
  function leg(g, x, sw, p, robe) {
    g.save(); g.translate(x, 5.5); g.rotate(sw * 0.4);
    if (!robe) { g.beginPath(); g.rect(-2.1, 0, 4.2, 5.5); fo(g, p.pants, 0.8); }
    g.beginPath(); g.moveTo(-2.5, 4.6); g.lineTo(2.4, 4.6); g.quadraticCurveTo(4.6, 5.2, 4.4, 7.6); g.lineTo(-2.5, 7.6); g.closePath(); fo(g, p.boot, 0.8);
    g.fillStyle = rgba('#ffffff', 0.12); g.fillRect(-2, 5, 4, 0.9);
    g.restore();
  }

  // ---------- 部件：身体 ----------
  function drawBody(g, sk, t) {
    const p = sk.pal;
    switch (sk.body) {
      case 'armor': {
        poly(g, [-6.5, -4, 6.5, -4, 7.2, 6.5, -7.2, 6.5]); fo(g, lgrad(g, -6, -4, 6, 6, [shade(p.body, 0.25), p.body, shade(p.body, -0.35)]));
        // 胸甲高光与中线
        g.strokeStyle = rgba('#ffffff', 0.35); g.lineWidth = 0.8; g.beginPath(); g.moveTo(-3.5, -2.5); g.quadraticCurveTo(0, -0.5, 3.5, -2.5); g.stroke();
        g.strokeStyle = rgba('#000000', 0.25); g.beginPath(); g.moveTo(1, -3); g.lineTo(1, 3.5); g.stroke();
        // 腰带
        g.beginPath(); g.rect(-7, 3, 14.2, 2.6); fo(g, p.trim, 0.8); g.beginPath(); g.rect(0, 2.7, 2.6, 3.2); fo(g, shade(p.metal, 0.2), 0.7);
        // 裙甲
        poly(g, [-7.2, 5.6, 7.2, 5.6, 6.4, 9, -6.4, 9]); fo(g, shade(p.body, -0.2), 0.8);
        g.strokeStyle = rgba('#000000', 0.3); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-2.2, 5.8); g.lineTo(-2.2, 8.8); g.moveTo(2.6, 5.8); g.lineTo(2.6, 8.8); g.stroke();
        break;
      }
      case 'tunic': {
        poly(g, [-6, -4, 6, -4, 7, 7, -7, 7]); fo(g, lgrad(g, -6, -4, 6, 7, [shade(p.body, 0.2), p.body, shade(p.body, -0.3)]));
        g.fillStyle = shade(p.body, -0.35); poly(g, [-2, -4, 4, -4, 1, 1]); g.fill();
        g.beginPath(); g.rect(-6.7, 3, 13.6, 2.2); fo(g, shade(p.metal, -0.2), 0.8);
        g.fillStyle = p.trim; g.fillRect(0.2, 3.2, 2, 1.8);
        g.fillStyle = p.trim; g.globalAlpha *= 0.8; g.fillRect(-6.6, 6, 13.4, 0.9); g.globalAlpha /= 0.8;
        break;
      }
      case 'robe': case 'coat': {
        const coat = sk.body === 'coat';
        const hem = coat ? 10.5 : 12.6, fw = coat ? 8.6 : 9.6;
        const fill = p.grad ? lgrad(g, -6, -4, 6, hem, [p.grad[0], p.body, p.grad[1]]) : lgrad(g, -6, -4, 6, hem, [shade(p.body, 0.22), p.body, shade(p.body, -0.32)]);
        g.beginPath(); g.moveTo(-6, -4); g.lineTo(6, -4); g.quadraticCurveTo(7.5, 5, fw, hem); g.quadraticCurveTo(0, hem + 1.6, -fw, hem); g.quadraticCurveTo(-7.5, 5, -6, -4); g.closePath(); fo(g, fill);
        if (p.magma) { g.save(); g.shadowColor = p.glow; g.shadowBlur = 4; g.strokeStyle = p.glow; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -1); g.lineTo(-2, 3); g.lineTo(-5, 7); g.lineTo(-3, 11); g.moveTo(4, 0); g.lineTo(2, 5); g.lineTo(5, 9); g.moveTo(-2, 3); g.lineTo(1, 6); g.stroke(); g.restore(); }
        // 前襟与镶边
        g.strokeStyle = p.trim; g.lineWidth = 1.1; g.beginPath(); g.moveTo(1.5, -3.6); g.lineTo(2.2, hem + 0.6); g.stroke();
        g.beginPath(); g.moveTo(-fw + 0.6, hem - 0.6); g.quadraticCurveTo(0, hem + 1, fw - 0.6, hem - 0.6); g.stroke();
        // 腰封
        g.beginPath(); g.rect(-6.6, 2.4, 13.6, 2.4); fo(g, coat ? shade(p.metal, -0.25) : p.trim, 0.8);
        if (coat) { g.fillStyle = p.trim; circ(g, 4, -1, 0.8); g.fill(); circ(g, 4, 6.5, 0.8); g.fill(); g.fillStyle = shade(p.body, -0.4); poly(g, [-1, -4, 4, -4, 1.5, 0.5]); g.fill(); }
        else { g.fillStyle = p.glow; circ(g, 1.4, 3.6, 1.1); g.fill(); }
        break;
      }
    }
    // 肩甲
    if (sk.body === 'armor') {
      for (const sx of [-5.6, 5.8]) { ellp(g, sx, -3, 3.4, 2.6); fo(g, lgrad(g, sx - 3, -5, sx + 3, -1, [shade(p.metal, 0.3), p.metal, shade(p.metal, -0.35)]), 0.8); g.strokeStyle = p.trim; g.lineWidth = 0.6; g.beginPath(); g.ellipse(sx, -2.4, 3, 2, 0, 0.2, Math.PI - 0.2); g.stroke(); }
    }
  }

  // ---------- 部件：头发 ----------
  function drawHairBack(g, sk) {
    const p = sk.pal;
    if (sk.hair === 'long') {
      g.beginPath(); g.moveTo(-5, -14); g.quadraticCurveTo(-9.5, -6, -8, 3); g.quadraticCurveTo(-4, 4.5, -1, 1); g.quadraticCurveTo(-1, -6, 1, -13); g.closePath();
      fo(g, lgrad(g, -8, -14, -2, 3, [shade(p.hair, 0.15), p.hair, shade(p.hair, -0.3)]), 0.9);
    }
  }
  function drawHairFront(g, sk) {
    const p = sk.pal;
    if (!sk.hair) return;
    g.beginPath();
    if (sk.hair === 'messy') {
      g.moveTo(-6.4, -8); g.lineTo(-7.5, -13); g.lineTo(-4.5, -12.5); g.lineTo(-4, -17); g.lineTo(-0.5, -14.5); g.lineTo(2, -18); g.lineTo(4, -14.5); g.lineTo(8, -15.5); g.lineTo(7.5, -11); g.lineTo(9, -9.5); g.lineTo(5, -11); g.lineTo(2, -12); g.lineTo(-2, -11); g.lineTo(-4, -8);
    } else {
      g.arc(1, -10.4, 7.5, Math.PI * 0.92, Math.PI * 1.98); g.quadraticCurveTo(7, -11, 5.5, -12.2); g.quadraticCurveTo(3.5, -9.8, 1.5, -12); g.quadraticCurveTo(-1, -9.5, -3.5, -10.5); g.quadraticCurveTo(-5, -7, -6.4, -7.5);
    }
    g.closePath(); fo(g, lgrad(g, -6, -18, 6, -8, [shade(p.hair, 0.25), p.hair, shade(p.hair, -0.25)]), 0.9);
    g.strokeStyle = rgba('#ffffff', 0.3); g.lineWidth = 0.7; g.beginPath(); g.arc(0, -12, 4.5, Math.PI * 1.15, Math.PI * 1.55); g.stroke();
  }

  // ---------- 部件：脸 ----------
  function drawFace(g, sk, t, opts) {
    const p = sk.pal;
    circ(g, 1, -10, 7); fo(g, lgrad(g, -5, -16, 6, -4, [shade(p.skin, 0.12), p.skin, shade(p.skin, -0.12)]), 1);
    if (opts && opts.noEyes) return;
    const blinkT = (t * 0.7) % 4; const bl = blinkT > 3.86 ? 0.25 : 1;
    g.fillStyle = p.eye; ellp(g, 4, -10, 1.05, 1.5 * bl); g.fill(); ellp(g, 0.2, -10, 0.95, 1.4 * bl); g.fill();
    if (bl === 1) { g.fillStyle = '#ffffff'; circ(g, 4.35, -10.6, 0.45); g.fill(); circ(g, 0.5, -10.6, 0.4); g.fill(); }
    g.fillStyle = 'rgba(255,120,130,0.35)'; ellp(g, 5.3, -7.6, 1.3, 0.8); g.fill(); ellp(g, -1.3, -7.6, 1.1, 0.7); g.fill();
    g.strokeStyle = shade(p.skin, -0.45); g.lineWidth = 0.6; g.beginPath(); g.arc(3, -7.3, 1, 0.3, Math.PI - 0.3); g.stroke();
  }

  // ---------- 部件：头部造型 ----------
  function helmBase(g, p, fillTop) {
    circ(g, 1, -10.2, 7.8); fo(g, lgrad(g, -6, -18, 8, -3, [shade(fillTop || p.metal, 0.35), fillTop || p.metal, shade(fillTop || p.metal, -0.4)]));
    g.strokeStyle = rgba('#ffffff', 0.45); g.lineWidth = 0.8; g.beginPath(); g.arc(0, -12, 5, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
  }
  function visor(g, p, glowC) {
    g.beginPath(); g.rect(-0.5, -11.2, 9, 2.2); fo(g, '#120c18', 0.6);
    if (glowC) { g.save(); g.shadowColor = glowC; g.shadowBlur = 5; g.fillStyle = glowC; g.fillRect(2, -10.7, 2.2, 1.1); g.fillRect(5.5, -10.7, 2.2, 1.1); g.restore(); }
    g.strokeStyle = rgba('#000000', 0.35); g.lineWidth = 0.6; g.beginPath(); g.moveTo(4, -8.6); g.lineTo(4, -4.4); g.stroke();
    g.fillStyle = rgba('#000000', 0.4); for (let i = 0; i < 3; i++) g.fillRect(5 + i * 1.2, -7, 0.6, 1.6);
  }
  function hoodShape(g, p, col, pointy) {
    g.beginPath(); g.moveTo(8.6, -5); g.quadraticCurveTo(9.6, -17, 1, -18.2);
    if (pointy) g.quadraticCurveTo(-6, -18, -10, -12.5 + pointy); else g.quadraticCurveTo(-7.5, -17.5, -8, -9);
    g.quadraticCurveTo(-8.5, -3, -5, -2); g.lineTo(6, -2); g.closePath();
    fo(g, lgrad(g, -8, -18, 8, -2, [shade(col, 0.2), col, shade(col, -0.35)]));
  }
  function hoodOpening(g, sk, t, opts) {
    g.save(); g.beginPath(); g.ellipse(3, -9.5, 5.8, 6.4, 0, 0, TAU); g.clip();
    g.fillStyle = '#120c18'; g.fillRect(-4, -17, 14, 14);
    g.translate(0.8, 0.4); drawFace(g, sk, t, opts);
    g.restore();
    g.strokeStyle = shade(sk.pal.main, -0.5); g.lineWidth = 0.8; g.beginPath(); g.ellipse(3, -9.5, 5.8, 6.4, 0, 0, TAU); g.stroke();
  }
  function plume(g, col, t) {
    const w = Math.sin(t * 6) * 0.8;
    g.beginPath(); g.moveTo(1, -17.5); g.bezierCurveTo(-3, -24, -10, -23 + w, -13, -14 + w); g.bezierCurveTo(-9, -18 + w, -5, -18, 1, -16); g.closePath();
    fo(g, lgrad(g, 1, -20, -13, -14, [shade(col, 0.2), col, shade(col, -0.3)]), 0.9);
  }

  function drawHead(g, sk, t) {
    const p = sk.pal;
    switch (sk.head) {
      case 'helm':
        helmBase(g, p); visor(g, p); plume(g, p.main, t); break;
      case 'goldhelm':
        helmBase(g, p, p.metal); visor(g, p);
        g.fillStyle = p.glow; g.fillRect(0, -21, 2, 6); g.fillRect(-2, -19, 6, 2);
        glowDot(g, 1, -18, 5, p.glow, 0.5); break;
      case 'horned':
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1 + s * 4, -15); g.quadraticCurveTo(1 + s * 10, -17, 1 + s * 9, -24); g.quadraticCurveTo(1 + s * 7, -18, 1 + s * 1.5, -16.5); g.closePath(); fo(g, lgrad(g, 0, -24, 0, -15, ['#f0e6d0', '#8a7a6a']), 0.9); }
        helmBase(g, p); visor(g, p, p.eye);
        g.strokeStyle = p.trim; g.lineWidth = 0.8; g.beginPath(); g.arc(1, -10.2, 7.2, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); break;
      case 'kabuto':
        helmBase(g, p, p.metal);
        g.beginPath(); g.moveTo(-6.5, -8); g.quadraticCurveTo(-10, -5, -9.5, -1.5); g.lineTo(-4, -4); g.closePath(); fo(g, shade(p.metal, -0.15), 0.8);
        g.beginPath(); g.rect(-0.5, -11, 9, 1.8); fo(g, '#120c18', 0.6);
        g.beginPath(); g.moveTo(-2, -16); g.quadraticCurveTo(1, -26, 11, -24); g.quadraticCurveTo(4, -22, 2, -16); g.closePath(); fo(g, lgrad(g, -2, -26, 11, -16, ['#fff3c4', p.trim, shade(p.trim, -0.3)]), 0.8);
        g.beginPath(); g.moveTo(4, -16); g.quadraticCurveTo(-1, -26, -9, -23); g.quadraticCurveTo(-3, -22, 0, -16); g.closePath(); fo(g, lgrad(g, 4, -26, -9, -16, ['#fff3c4', p.trim, shade(p.trim, -0.3)]), 0.8);
        g.fillStyle = p.main; circ(g, 1.2, -16.5, 1.5); g.fill(); break;
      case 'crown':
        drawHairBack(g, sk); drawFace(g, sk, t); drawHairFront(g, sk);
        g.beginPath(); g.moveTo(-5.5, -14); g.lineTo(-6.5, -21); g.lineTo(-3, -17.5); g.lineTo(1, -23); g.lineTo(5, -17.5); g.lineTo(8.5, -21); g.lineTo(7.5, -14); g.closePath();
        fo(g, lgrad(g, -6, -23, 8, -14, ['#fff6c8', p.metal, shade(p.metal, -0.35)]), 0.9);
        g.fillStyle = '#ff3b5c'; circ(g, 1, -16, 1.3); g.fill(); g.fillStyle = '#5dc8ff'; circ(g, -3.5, -15.6, 0.9); g.fill(); circ(g, 5.6, -15.6, 0.9); g.fill();
        glowDot(g, 1, -23, 4, p.glow, 0.6 + 0.3 * Math.sin(t * 4)); break;
      case 'hood':
        hoodShape(g, p, p.main, 0); hoodOpening(g, sk, t);
        if (sk.pal.stars) { star4(g, -4, -14, 1.2, rgba('#ffffff', 0.7 + 0.3 * Math.sin(t * 4))); star4(g, -6, -9, 0.8, 'rgba(255,255,255,0.6)'); } break;
      case 'foxhood':
        for (const [x, s] of [[-3.5, -1], [4.5, 1]]) { poly(g, [x - 3, -15, x + s * 1.2, -23.5, x + 3, -15]); fo(g, p.main, 0.9); g.fillStyle = '#ffb8c8'; poly(g, [x - 1.4, -16, x + s * 0.8, -21, x + 1.4, -16]); g.fill(); }
        hoodShape(g, p, p.main, 0);
        g.strokeStyle = rgba('#ffffff', 0.9); g.lineWidth = 2.2; g.beginPath(); g.ellipse(3, -9.5, 6.3, 6.9, 0, 0, TAU); g.stroke();
        hoodOpening(g, sk, t); break;
      case 'witch': {
        drawFace(g, sk, t); drawHairFront(g, sk);
        ellp(g, 1.5, -14.5, 11, 2.8, -0.08); fo(g, shade(p.main, -0.25));
        g.beginPath(); g.moveTo(-5, -15.5); g.quadraticCurveTo(-1, -22, 1.5, -28); g.quadraticCurveTo(5, -31, 9, -27 + Math.sin(t * 3) * 0.6); g.quadraticCurveTo(5.5, -27, 4.5, -24); g.quadraticCurveTo(7, -19, 8, -15.5); g.closePath();
        fo(g, lgrad(g, -5, -28, 8, -15, [shade(p.main, 0.2), p.main, shade(p.main, -0.35)]));
        g.beginPath(); g.moveTo(-5, -16.6); g.quadraticCurveTo(1.5, -18.4, 8, -16.6); g.lineTo(7.8, -15.2); g.quadraticCurveTo(1.5, -17, -5, -15.2); g.closePath(); fo(g, p.trim, 0.6);
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.fillStyle = p.glow; circ(g, 9, -27 + Math.sin(t * 3) * 0.6, 1.6); g.fill(); g.restore();
        break;
      }
      case 'horns':
        drawHairBack(g, sk); drawFace(g, sk, t); drawHairFront(g, sk);
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1 + s * 3, -15.5); g.bezierCurveTo(1 + s * 8, -19, 1 + s * 6, -24, 1 + s * 9.5, -25); g.bezierCurveTo(1 + s * 4, -24, 1 + s * 4, -19, 1 + s * 0.5, -16.5); g.closePath(); fo(g, lgrad(g, 0, -25, 0, -15, [p.glow, '#2a1a18']), 0.9); }
        glowDot(g, 1, -14, 5, p.glow, 0.25); break;
      case 'circlet':
        drawHairBack(g, sk); drawFace(g, sk, t); drawHairFront(g, sk);
        g.strokeStyle = p.metal; g.lineWidth = 1.3; g.beginPath(); g.arc(1, -10.4, 7.2, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.fillStyle = '#ff3b1f'; poly(g, [1, -19.6, 2.5, -17.3, 1, -15.4, -0.5, -17.3]); g.fill(); g.restore();
        // 火焰羽冠：三束向后上方飘动的焰羽
        for (let k = 2; k >= 0; k--) { const fl = Math.sin(t * 9 + k * 1.7) * 1.2; g.beginPath(); g.moveTo(2 - k * 2.5, -16); g.quadraticCurveTo(-1 - k * 4, -22 - k + fl, -6 - k * 4.5, -25 + k * 2.5 + fl); g.quadraticCurveTo(-2 - k * 3, -19 - k * 0.5, -1 - k * 2, -14.5); g.closePath(); fo(g, lgrad(g, 0, -15, -8 - k * 4, -25, [p.wing1 || p.main, p.wing2 || p.glow]), 0.8); }
        glowDot(g, -3, -20, 7, p.glow, 0.35);
        break;
      case 'whitehood':
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 8; g.strokeStyle = p.glow; g.lineWidth = 1.6; g.beginPath(); g.ellipse(1, -20, 7.5, 2.2, 0, 0, TAU); g.stroke(); g.restore();
        hoodShape(g, p, p.main, 0); hoodOpening(g, sk, t);
        g.strokeStyle = p.trim; g.lineWidth = 0.9; g.beginPath(); g.moveTo(7.8, -6); g.quadraticCurveTo(9, -16, 1, -17.4); g.stroke(); break;
      case 'wingedhelm':
        drawHairBack(g, sk); drawFace(g, sk, t);
        g.beginPath(); g.arc(1, -10.6, 7.8, Math.PI, 0); g.lineTo(8.8, -9.5); g.lineTo(-6.8, -9.5); g.closePath(); fo(g, lgrad(g, -6, -18, 8, -9, [shade(p.metal, 0.35), p.metal, shade(p.metal, -0.35)]));
        g.beginPath(); g.rect(-6.8, -11, 15.6, 1.8); fo(g, p.trim, 0.7);
        for (const [x, s] of [[-6, -1], [8, 1]]) { g.save(); g.translate(x, -13); g.scale(s, 1);
          for (let f = 0; f < 3; f++) { g.save(); g.rotate(-0.9 - f * 0.35); ellp(g, 4.5, 0, 4.8 - f * 0.8, 1.4); fo(g, '#ffffff', 0.7); g.restore(); } g.restore(); }
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.fillStyle = p.glow; poly(g, [1.5, -21, -0.2, -16.8, 1.6, -16.8, 0.2, -13.8, 3.2, -18, 1.4, -18, 2.8, -21]); g.fill(); g.restore(); break;
      case 'judgehelm':
        helmBase(g, p); visor(g, p, p.eye);
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 8; g.strokeStyle = p.glow; g.lineWidth = 1.2; g.beginPath(); g.arc(1, -10, 11.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * 0.175); g.beginPath(); g.moveTo(1 + Math.cos(a) * 11.5, -10 + Math.sin(a) * 11.5); g.lineTo(1 + Math.cos(a) * 14, -10 + Math.sin(a) * 14); g.stroke(); }
        g.restore(); break;
      case 'halo': {
        drawHairBack(g, sk); drawFace(g, sk, t); drawHairFront(g, sk);
        const hy = -21 + Math.sin(t * 2.5) * 0.8;
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 10; g.strokeStyle = p.glow; g.lineWidth = 1.8; g.beginPath(); g.ellipse(1, hy, 7, 2, 0, 0, TAU); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 0.7; g.stroke();
        if (p.runes) { g.fillStyle = p.glow; for (let k = 0; k < 6; k++) { const a = t * 1.2 + (k * TAU) / 6; const rx = 1 + Math.cos(a) * 11, ry = -12 + Math.sin(a) * 4; if (Math.sin(a) < 0) { g.globalAlpha = 0.85; g.fillRect(rx - 0.8, ry - 1.2, 1.6, 2.4); } } g.globalAlpha = 1; }
        g.restore(); break;
      }
      case 'mask':
        hoodShape(g, p, p.dark, 0); hoodOpening(g, sk, t);
        g.save(); g.beginPath(); g.ellipse(3, -9.5, 5.8, 6.4, 0, 0, TAU); g.clip(); g.fillStyle = p.main; g.globalAlpha = 0.95; g.fillRect(-4, -8.3, 14, 8); g.globalAlpha = 1;
        g.fillStyle = shade(p.main, -0.35); g.fillRect(-4, -8.3, 14, 0.8); g.restore();
        if (p.voidy) { g.save(); g.shadowColor = p.eye; g.shadowBlur = 6; g.fillStyle = p.eye; g.fillRect(3.2, -11, 1.8, 1.2); g.fillRect(-0.4, -11, 1.6, 1.2); g.restore(); }
        break;
      case 'foxmask':
        drawHairBack(g, sk); drawFace(g, sk, t, { noEyes: true }); drawHairFront(g, sk);
        g.beginPath(); g.moveTo(-3, -14); g.lineTo(-2.5, -18.5); g.lineTo(0.5, -15); g.lineTo(4.5, -15); g.lineTo(7, -18.5); g.lineTo(7.6, -13.5); g.quadraticCurveTo(10, -9, 11.8, -7.4); g.quadraticCurveTo(7, -5, 3, -5.2); g.quadraticCurveTo(-2.8, -7, -3, -14); g.closePath();
        fo(g, lgrad(g, -3, -18, 11, -5, ['#ffffff', '#f2eef6', '#d0c8d8']), 0.9);
        g.strokeStyle = '#d0283a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(1.5, -11.5); g.quadraticCurveTo(3, -12.8, 5, -11.5); g.moveTo(6, -11.5); g.quadraticCurveTo(7.5, -12.6, 9, -11); g.stroke();
        g.fillStyle = '#d0283a'; circ(g, 3, -15, 0.8); g.fill(); g.fillStyle = '#1a1020'; circ(g, 11.4, -7.5, 0.7); g.fill();
        g.fillStyle = '#d0283a'; poly(g, [-2.2, -17.5, -1.4, -15, -0.5, -15.5]); g.fill(); poly(g, [6.8, -17.5, 6.5, -15, 5.6, -15.3]); g.fill();
        break;
      case 'icehood':
        hoodShape(g, p, p.main, 0); hoodOpening(g, sk, t);
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 8;
        for (let i = -1; i <= 1; i++) { poly(g, [1 + i * 4 - 1.7, -16.5, 1 + i * 4, -24 + Math.abs(i) * 2.5, 1 + i * 4 + 1.7, -16.5]); fo(g, lgrad(g, 0, -24, 0, -16, ['#ffffff', p.glow]), 0.6); }
        g.restore(); break;
      case 'tiara':
        drawHairBack(g, sk); drawFace(g, sk, t); drawHairFront(g, sk);
        g.save(); g.shadowColor = p.glow; g.shadowBlur = 6;
        g.beginPath(); g.moveTo(-5, -15); g.lineTo(-4.5, -18); g.lineTo(-2, -16.5); g.lineTo(1, -21.5); g.lineTo(4, -16.5); g.lineTo(6.5, -18); g.lineTo(7, -15); g.quadraticCurveTo(1, -16.4, -5, -15); g.closePath();
        fo(g, lgrad(g, 0, -21, 0, -15, ['#ffffff', p.glow]), 0.7); g.fillStyle = '#5dc8ff'; circ(g, 1, -17.3, 1); g.fill(); g.restore(); break;
      case 'tophat':
        drawFace(g, sk, t);
        g.fillStyle = p.hair; ellp(g, -5.5, -8, 2, 3); g.fill();
        ellp(g, 1, -15, 9, 2.2); fo(g, shade(p.main, -0.2));
        g.beginPath(); g.rect(-5, -24, 12, 9); fo(g, lgrad(g, -5, 0, 7, 0, [shade(p.main, 0.2), p.main, shade(p.main, -0.4)]));
        g.beginPath(); g.rect(-5, -18.5, 12, 2); fo(g, p.trim, 0.6);
        g.beginPath(); g.rect(-3.5, -11.2, 11, 2.6); fo(g, shade(p.metal, -0.3), 0.6);
        g.fillStyle = p.trim; circ(g, 0.2, -9.9, 2); g.fill(); circ(g, 5.2, -9.9, 2); g.fill();
        g.fillStyle = rgba('#ffffff', 0.6); circ(g, 5.8, -10.5, 0.7); g.fill(); circ(g, 0.8, -10.5, 0.7); g.fill();
        break;
      case 'plague':
        drawFace(g, sk, t, { noEyes: true });
        g.beginPath(); g.moveTo(3, -12.5); g.quadraticCurveTo(10, -12, 15, -4.5); g.quadraticCurveTo(9, -6, 4, -5.5); g.closePath(); fo(g, lgrad(g, 3, -12, 15, -5, ['#fff6e0', p.metal, shade(p.metal, -0.35)]), 0.9);
        circ(g, 1, -9.5, 6.4); fo(g, lgrad(g, -5, -16, 6, -3, [p.metal, shade(p.metal, -0.25)]), 0.9);
        g.fillStyle = '#120c18'; circ(g, 4, -10.5, 1.9); g.fill(); circ(g, 0, -10.5, 1.6); g.fill();
        g.fillStyle = rgba(p.glow, 0.85); circ(g, 4, -10.5, 1.1); g.fill(); circ(g, 0, -10.5, 0.9); g.fill();
        ellp(g, 1, -15.3, 10, 2.4); fo(g, p.main);
        g.beginPath(); g.moveTo(-5, -15.5); g.lineTo(-4, -21); g.lineTo(6, -21); g.lineTo(7, -15.5); g.closePath(); fo(g, lgrad(g, -5, 0, 7, 0, [shade(p.main, 0.25), p.main]));
        g.beginPath(); g.rect(-4.6, -17.6, 11.2, 1.6); fo(g, p.trim, 0.6); break;
      case 'goggles':
        drawFace(g, sk, t); drawHairFront(g, sk);
        g.beginPath(); g.rect(-6.5, -15.5, 15, 2); fo(g, '#3a2a1a', 0.6);
        for (const x of [0, 5.5]) { circ(g, x, -15, 2.6); fo(g, p.metal, 0.8); circ(g, x, -15, 1.6); fo(g, lgrad(g, x - 2, -17, x + 2, -13, ['#ffe9a0', p.glow, '#8a4a10']), 0.5); g.fillStyle = 'rgba(255,255,255,0.7)'; circ(g, x - 0.6, -15.6, 0.5); g.fill(); }
        break;
      default:
        drawFace(g, sk, t);
    }
  }

  // ---------- 部件：手持物 ----------
  function arm(g, x, y, ang, p, sk) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const sleeve = sk.body === 'armor' ? p.metal : sk.body === 'robe' || sk.body === 'coat' ? p.body : p.body;
    g.beginPath(); g.rect(-1.7, 0, 3.4, 6); fo(g, shade(sleeve, -0.08), 0.8);
    circ(g, 0, 7, 1.9); fo(g, sk.body === 'armor' ? shade(p.metal, -0.15) : p.skin, 0.8);
    g.restore();
  }
  function handPos(ang) { return [6.5 - Math.sin(ang) * 7, -2 + Math.cos(ang) * 7]; }

  function drawProp(g, sk, t, hx, hy, moving) {
    const p = sk.pal;
    g.save(); g.translate(hx, hy);
    switch (sk.prop) {
      case 'sword': case 'greatsword': case 'katana': {
        const big = sk.prop === 'greatsword', kat = sk.prop === 'katana';
        g.rotate(0.38 + (moving ? Math.sin(t * 12) * 0.08 : 0));
        const L = big ? 19 : kat ? 17 : 14, Wd = big ? 2.4 : kat ? 1.3 : 1.8;
        g.beginPath(); g.rect(-0.9, -1, 1.8, 4.5); fo(g, kat ? '#2a1a20' : '#5a3a22', 0.7);
        g.beginPath(); g.rect(-3.4, -2.3, 6.8, 1.6); fo(g, kat ? p.trim : p.trim, 0.7);
        g.beginPath();
        if (kat) { g.moveTo(-Wd, -2.3); g.quadraticCurveTo(-Wd - 1.2, -L * 0.6, 0.5, -L); g.quadraticCurveTo(Wd - 0.4, -L * 0.55, Wd, -2.3); }
        else { g.moveTo(-Wd, -2.3); g.lineTo(-Wd, -L + 3); g.lineTo(0, -L); g.lineTo(Wd, -L + 3); g.lineTo(Wd, -2.3); }
        g.closePath(); fo(g, lgrad(g, -Wd, 0, Wd, 0, ['#ffffff', big && sk.id === 'knight_obsidian' ? '#4a3a50' : '#c9d2e0', '#7a8496']), 0.8);
        if (sk.id === 'knight_obsidian') { g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.strokeStyle = p.glow; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -L + 2); g.stroke(); g.restore(); }
        if (sk.id === 'knight_sun') { glowDot(g, 0, -L * 0.6, 9, p.glow, 0.45 + 0.2 * Math.sin(t * 5)); }
        if (kat) { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-0.3, -3); g.quadraticCurveTo(-1.3, -L * 0.6, 0.4, -L + 0.8); g.stroke(); }
        break;
      }
      case 'bow': case 'starbow': {
        g.rotate(0.12);
        const c = sk.prop === 'starbow' ? p.glow : shade(p.metal, -0.15);
        g.lineWidth = 2.2; g.strokeStyle = OL; g.beginPath(); g.arc(-3, 0, 10, -1.15, 1.15); g.stroke();
        g.lineWidth = 1.3; g.strokeStyle = c; g.stroke();
        if (sk.prop === 'starbow') { g.save(); g.shadowColor = p.glow; g.shadowBlur = 8; g.stroke(); g.restore(); star4(g, 1.2, -9.1, 1.6, '#ffffff'); star4(g, 1.2, 9.1, 1.6, '#ffffff'); }
        g.strokeStyle = 'rgba(240,240,255,0.85)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(1.1, -9.1); g.lineTo(-1, 0); g.lineTo(1.1, 9.1); g.stroke();
        break;
      }
      case 'flamestaff': case 'orbstaff': {
        g.rotate(0.12);
        g.beginPath(); g.rect(-0.9, -17, 1.8, 26); fo(g, lgrad(g, -1, 0, 1, 0, [shade(p.metal, 0.2), shade(p.metal, -0.3)]), 0.8);
        if (sk.prop === 'flamestaff') {
          g.beginPath(); g.moveTo(-2.6, -16); g.quadraticCurveTo(0, -19, 2.6, -16); g.lineTo(1.6, -14.5); g.lineTo(-1.6, -14.5); g.closePath(); fo(g, p.trim, 0.7);
          const f = Math.sin(t * 14) * 0.6;
          glowDot(g, 0, -20, 9, p.glow, 0.7);
          g.fillStyle = p.glow; g.beginPath(); g.moveTo(-3, -17); g.quadraticCurveTo(-3.5, -21, 0 + f, -25.5); g.quadraticCurveTo(3.5, -21, 3, -17); g.closePath(); g.fill();
          g.fillStyle = '#fff6d0'; g.beginPath(); g.moveTo(-1.5, -17); g.quadraticCurveTo(-1.5, -20, 0 - f * 0.5, -22); g.quadraticCurveTo(1.5, -20, 1.5, -17); g.closePath(); g.fill();
        } else {
          g.strokeStyle = p.trim; g.lineWidth = 1; g.beginPath(); g.arc(0, -20, 3.8, Math.PI * 0.6, Math.PI * 2.4); g.stroke();
          glowDot(g, 0, -20, 8, p.glow, 0.6 + 0.25 * Math.sin(t * 7));
          circ(g, 0, -20, 2.6); fo(g, lgrad(g, -2, -22, 2, -18, ['#ffffff', p.glow]), 0.6);
          if (Math.sin(t * 17) > 0.6) { g.strokeStyle = '#ffffff'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -20); g.lineTo(3, -24); g.lineTo(2, -26); g.stroke(); }
        }
        break;
      }
      case 'hammer':
        g.rotate(-0.4);
        g.beginPath(); g.rect(-0.8, -12, 1.6, 15); fo(g, '#5a3a22', 0.7);
        g.beginPath(); g.rect(-5, -17, 10, 6); fo(g, lgrad(g, -5, -17, 5, -11, [shade(p.metal, 0.35), p.metal, shade(p.metal, -0.4)]), 0.9);
        g.fillStyle = p.trim; g.fillRect(-5, -14.6, 10, 1.2);
        if (Math.sin(t * 13) > 0.3) { g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.strokeStyle = p.glow; g.lineWidth = 0.7; g.beginPath(); g.moveTo(5, -16); g.lineTo(8, -18); g.lineTo(7, -20); g.lineTo(10, -22); g.stroke(); g.restore(); }
        break;
      case 'shield': {
        g.translate(1, -3);
        g.beginPath(); g.moveTo(-1, -5); g.lineTo(8, -5); g.lineTo(8, 4); g.quadraticCurveTo(7, 9, 3.5, 11); g.quadraticCurveTo(0, 9, -1, 4); g.closePath();
        fo(g, lgrad(g, -1, -5, 8, 11, [shade(p.body, 0.25), p.body, shade(p.body, -0.3)]), 1);
        g.strokeStyle = p.trim; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -4); g.lineTo(7, -4); g.lineTo(7, 4); g.quadraticCurveTo(6, 8.2, 3.5, 9.8); g.quadraticCurveTo(1, 8.2, 0, 4); g.closePath(); g.stroke();
        g.fillStyle = p.main === '#ffffff' ? p.trim : p.main; g.fillRect(2.7, -3, 1.6, 10); g.fillRect(0.5, -0.5, 6, 1.6);
        if (sk.fx === 'moon') { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(3.5, 2.5, 2.4, 0, TAU); g.fill(); g.fillStyle = p.body; g.beginPath(); g.arc(4.5, 1.9, 2, 0, TAU); g.fill(); }
        break;
      }
      case 'dagger':
        g.rotate(2.3 + (moving ? Math.sin(t * 12) * 0.1 : 0));
        g.beginPath(); g.rect(-0.8, -1, 1.6, 3.5); fo(g, '#2a1a2a', 0.6);
        g.beginPath(); g.rect(-2.4, -1.9, 4.8, 1.2); fo(g, p.trim, 0.6);
        g.beginPath(); g.moveTo(-1.2, -1.9); g.lineTo(0, -9.5); g.lineTo(1.2, -1.9); g.closePath(); fo(g, lgrad(g, -1, 0, 1, 0, ['#ffffff', p.metal]), 0.7);
        if (p.voidy || sk.id === 'shade_blood') { g.save(); g.shadowColor = p.glow; g.shadowBlur = 6; g.strokeStyle = p.glow; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, -2.5); g.lineTo(0, -8.5); g.stroke(); g.restore(); }
        break;
      case 'crystalwand':
        g.rotate(0.15);
        g.beginPath(); g.rect(-0.8, -8, 1.6, 14); fo(g, shade(p.metal, -0.3), 0.7);
        glowDot(g, 0, -12, 7, p.glow, 0.6 + 0.2 * Math.sin(t * 5));
        poly(g, [0, -17.5, 2.6, -12, 0, -8, -2.6, -12]); fo(g, lgrad(g, -2, -17, 2, -8, ['#ffffff', p.glow, shade(p.glow, -0.3)]), 0.7);
        g.save(); g.rotate(t * 1.5); g.strokeStyle = rgba(p.glow, 0.7); g.lineWidth = 0.5; g.beginPath(); g.ellipse(0, 0, 4.5, 1.4, 0, 0, TAU); g.translate(0, -12); g.restore();
        break;
      case 'flask':
        g.rotate(0.2 + Math.sin(t * 4) * 0.1);
        g.beginPath(); g.moveTo(-1.3, -6); g.lineTo(1.3, -6); g.lineTo(1.3, -3.4); g.quadraticCurveTo(4.4, -1.6, 4, 1.6); g.quadraticCurveTo(3.5, 4.6, 0, 4.6); g.quadraticCurveTo(-3.5, 4.6, -4, 1.6); g.quadraticCurveTo(-4.4, -1.6, -1.3, -3.4); g.closePath();
        fo(g, 'rgba(220,240,255,0.55)', 0.8);
        g.save(); g.clip(); g.fillStyle = p.glow; g.fillRect(-5, -0.3 + Math.sin(t * 6) * 0.4, 10, 6); g.restore();
        glowDot(g, 0, 1.6, 7, p.glow, 0.55);
        g.beginPath(); g.rect(-1.6, -7.4, 3.2, 1.6); fo(g, '#8a5a3a', 0.6);
        g.fillStyle = 'rgba(255,255,255,0.8)'; circ(g, -1.8, 0.4, 0.7); g.fill();
        break;
    }
    g.restore();
  }

  // ---------- 主绘制 ----------
  // skin 可为皮肤对象，也可为角色对象（兼容旧调用，使用原装皮肤）
  function resolve(x) { if (!x) return SKINS.knight[0]; if (x.pal) return x; return BYID[x.skin] || SKINS[x.id][0]; }
  function drawHero(g, skin, x, y, t, face, moving, scale, plain) {
    const sk = resolve(skin), p = sk.pal;
    if (sk.xiaoke && window.XK_HERO && window.XK_HERO(g, sk, x, y, t, face, moving, scale, plain)) return; // 彩蛋外观：小克
    const s = scale || 1;
    const ph = t * 12;
    const bob = moving ? Math.abs(Math.sin(ph)) * 1.8 : Math.sin(t * 3) * 0.7;
    g.save(); g.translate(x, y); g.scale(s * (face < 0 ? -1 : 1), s);
    g.lineJoin = 'round'; g.lineCap = 'round';
    // 光环与影子
    if (sk.aura && !plain) { g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 4, 24, sk.aura, 0.26 + 0.1 * Math.sin(t * 3)); g.restore(); }
    if (sk.tier === 3 && !plain) groundSigil(g, sk, t);
    g.fillStyle = 'rgba(0,0,0,0.35)'; ellp(g, 0, 13, 10.5, 3.6); g.fill();
    const sw = moving ? Math.sin(ph) : 0;
    const robe = sk.body === 'robe';
    // 后腿（长袍只露靴尖）
    if (!robe) leg(g, -2.6, -sw, Object.assign({}, p, { pants: shade(p.pants, -0.25), boot: shade(p.boot, -0.2) }), false);
    g.translate(0, -bob);
    if (sk.legend && !plain) legendBack(g, sk, t);
    drawBack(g, sk, t, moving);
    drawHairBack(g, sk);
    // 后臂
    arm(g, -5, -3, 0.25 + sw * 0.5, Object.assign({}, p, { body: shade(p.body, -0.25), metal: shade(p.metal, -0.25), skin: shade(p.skin, -0.12) }), sk);
    g.translate(0, bob);
    if (robe) { const k = moving ? 1 : 0; leg(g, -2.4 - sw * 1.2 * k, 0, p, true); leg(g, 2.6 + sw * 1.2 * k, 0, p, true); }
    else leg(g, 2.4, sw, p, false);
    g.translate(0, -bob);
    drawBody(g, sk, t);
    drawHead(g, sk, t);
    // 前臂 + 手持物
    const fa = sk.prop === 'shield' ? -0.4 : -0.35 - sw * 0.45;
    if (sk.prop === 'shield') { arm(g, 5.8, -3, fa, p, sk); const [hx, hy] = handPos(fa); drawProp(g, sk, t, hx, hy, moving); }
    else { const [hx, hy] = handPos(fa); drawProp(g, sk, t, hx, hy, moving); arm(g, 5.8, -3, fa, p, sk); }
    if (sk.fx === 'void' && !plain) { g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, 2, -2, 14, '#5a1aa0', 0.25 + 0.1 * Math.sin(t * 9)); g.restore(); }
    if (sk.legend && !plain) legendFront(g, sk, t);
    g.restore();
  }

  // ---------- 拖尾粒子定义（引擎调用 part）----------
  // type: 1 发光点 / 4 花瓣叶片 / 5 星芒
  const FX = {
    petals: { rate: 9, cols: ['#ffb8d0', '#ff8fb8', '#ffe0ec'], type: 4, vy: [10, 35], vx: [-30, 10], grav: 25, size: [2.2, 3.4], life: [1.1, 1.8], spread: 14 },
    leaves: { rate: 7, cols: ['#ff9a3d', '#d9732b', '#ffc86b', '#a0451a'], type: 4, vy: [10, 30], vx: [-25, 15], grav: 30, size: [2.2, 3.2], life: [1, 1.6], spread: 12 },
    embers: { rate: 16, cols: ['#ffb347', '#ff7a2e', '#ffe08a'], type: 1, vy: [-70, -30], vx: [-15, 15], grav: -10, size: [1.2, 2.6], life: [0.5, 1], spread: 10 },
    bluefire: { rate: 14, cols: ['#7ad8ff', '#3a8aff', '#d8f6ff'], type: 1, vy: [-60, -25], vx: [-12, 12], grav: -10, size: [1.2, 2.4], life: [0.4, 0.9], spread: 10 },
    phoenix: { rate: 22, cols: ['#ffcf4a', '#ff5a1f', '#ff3b1f', '#fff1b8'], type: 1, vy: [-80, -30], vx: [-30, 30], grav: -20, size: [1.5, 3.2], life: [0.5, 1.1], spread: 14 },
    stars: { rate: 8, cols: ['#ffffff', '#cfe0ff', '#8fb6ff'], type: 5, vy: [-15, 5], vx: [-12, 12], grav: 0, size: [2, 3.4], life: [0.7, 1.3], spread: 16 },
    sparks: { rate: 10, cols: ['#cfe0ff', '#8fb6ff', '#ffffff'], type: 2, vy: [-90, 90], vx: [-90, 90], grav: 0, size: [1.2, 2], life: [0.12, 0.25], spread: 12 },
    holy: { rate: 12, cols: ['#fff3c4', '#ffe58a', '#ffffff'], type: 5, vy: [-50, -20], vx: [-10, 10], grav: -8, size: [1.6, 3], life: [0.7, 1.3], spread: 16 },
    moon: { rate: 5, cols: ['#cfe0ff', '#ffffff'], type: 5, vy: [-25, -5], vx: [-8, 8], grav: 0, size: [1.4, 2.4], life: [0.6, 1.1], spread: 14 },
    blood: { rate: 7, cols: ['#ff3b5c', '#a0101e'], type: 1, vy: [-10, 20], vx: [-10, 10], grav: 40, size: [1.2, 2.2], life: [0.4, 0.8], spread: 8 },
    void: { rate: 18, cols: ['#8a3dff', '#3a0a6a', '#d6b0ff'], type: 3, vy: [-30, -5], vx: [-20, 20], grav: -5, size: [2.5, 5], life: [0.5, 1], spread: 12, ghost: true },
    aurora: { rate: 9, cols: ['#5dffc8', '#c58bff', '#7ae8ff'], type: 1, vy: [-30, -10], vx: [-10, 10], grav: -5, size: [1.4, 2.6], life: [0.7, 1.2], spread: 14 },
    snow: { rate: 12, cols: ['#ffffff', '#cfefff', '#7ae8ff'], type: 5, vy: [-10, 20], vx: [-20, 20], grav: 6, size: [1.6, 3], life: [0.9, 1.6], spread: 18 },
    toxic: { rate: 8, cols: ['#a6ff4d', '#5dff7a'], type: 1, vy: [-30, -8], vx: [-8, 8], grav: -6, size: [1.4, 2.6], life: [0.6, 1.1], spread: 10 },
    steam: { rate: 6, cols: ['#d8d0c8', '#a8a098'], type: 3, vy: [-40, -20], vx: [-12, 4], grav: -6, size: [2.5, 4], life: [0.6, 1.1], spread: 4, ox: -8, oy: -12 },
    gold: { rate: 11, cols: ['#ffd36b', '#fff1a0', '#ffb347'], type: 5, vy: [-35, -10], vx: [-12, 12], grav: 30, size: [1.6, 3], life: [0.6, 1.2], spread: 14 },
  };

  // ---------- 解锁判定 ----------
  // st: { wins, chars(已拥有), stat: {bosses, earned, endless:{map:秒}} }
  function reqText(r) {
    if (!r) return '默认拥有';
    if (r.cost) return r.cost + ' 金币';
    const MN = { forest: '幽影林地', lava: '熔岩荒原', ice: '冰封废墟' };
    if (r.win) return '通关 ' + MN[r.win];
    if (r.winc) return '使用该角色通关任意地图';
    if (r.winm) return '使用该角色通关 ' + MN[r.winm[0]];
    if (r.endless) return '无尽模式' + (r.map ? '（' + MN[r.map] + '）' : '') + '坚持 ' + Math.round(r.endless / 60) + ' 分钟';
    if (r.bosses) return '累计击败 ' + r.bosses + ' 名首领';
    if (r.wonAll) return '通关全部三张地图';
    if (r.earned) return '累计获得 ' + r.earned + ' 金币';
    if (r.fell) return 'Claude 第一把也没打过';
    return '';
  }
  function reqMet(sk, M, run) { // run：本局结果（结算时传入），{ fell: 真被打死、不是撤离 }
    const r = sk.req; if (!r) return true; if (r.cost) return false;
    const st = M.stat || {}; const en = st.endless || {};
    const anyWin = (map) => Object.keys(M.wins || {}).some((k) => k.split(':')[0] === map);
    if (r.win) return anyWin(r.win);
    if (r.winc) return Object.keys(M.wins || {}).some((k) => k.split(':')[1] === sk.char);
    if (r.winm) return !!(M.wins || {})[r.winm[0] + ':' + r.winm[1]];
    if (r.endless) return r.map ? (en[r.map] || 0) >= r.endless : Object.values(en).some((v) => v >= r.endless);
    if (r.bosses) return (st.bosses || 0) >= r.bosses;
    if (r.wonAll) return ['forest', 'lava', 'ice'].every(anyWin);
    if (r.earned) return (st.earned || 0) >= r.earned;
    if (r.fell) return !!(run && run.fell); // 彩蛋「小克」：被打趴一次（余烬熄灭 / 长夜吞没）就解锁，不新增存档字段
    return false;
  }

  return { SKINS, BYID, TIER, FX, drawHero, reqText, reqMet };
})();
