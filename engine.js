// 余烬守夜 · 引擎
(() => {
  'use strict';
  const { CHARS, WEAPONS, PASSIVES, ENEMIES, BOSSES, MAPS, SHOP, RELICS } = window.GD;
  const { enemySprite, bossSprite, groundTile, decorSprites, rgba } = window.GFX;
  const ABYSS = window.ABYSS;
  const { SKINS, BYID: SKIN_BY_ID, TIER, FX: SKIN_FX, drawHero, reqText, reqMet } = window.HEROES;
  const $ = (s) => document.querySelector(s);
  const cvs = $('#game');
  const ctx = cvs.getContext('2d');
  const TAU = Math.PI * 2;
  let W = 0, H = 0, DPR = 1, Z = 1, VW = 0, VH = 0;

  // ---------- 工具 ----------
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  function pickW(obj) { let s = 0; for (const k in obj) s += obj[k]; let r = Math.random() * s; for (const k in obj) { r -= obj[k]; if (r <= 0) return k; } return Object.keys(obj)[0]; }
  function hash2(x, y) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function segDist2(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1; const l = dx * dx + dy * dy; let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0; t = clamp(t, 0, 1); const qx = x1 + dx * t - px, qy = y1 + dy * t - py; return qx * qx + qy * qy; }
  function sweep(arr) { let j = 0; for (let i = 0; i < arr.length; i++) { const o = arr[i]; if (!o.dead) arr[j++] = o; } arr.length = j; }
  const fmtTime = (t) => { t = Math.max(0, Math.floor(t)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
  const fmtClear = (t) => fmtTime(t) + '.' + String(Math.floor((t % 1) * 10));
  // 首领提前降临所需击杀数（标准与无尽通用）
  const BOSS_KQ = [450, 1500, 3000];
  const ENDLESS_WAVE = { pool: { brute: 3, boar: 3, archer: 3, bomber: 3, ghost: 3, golem: 3, pyre: 3, yeti: 2, crystal: 2, wolf: 3, wraith: 3, imp: 2 } };
  const ENDLESS_BOSSES = ['treant', 'colossus', 'batking', 'yetiKing', 'flamelord', 'witch', 'forestFinal', 'ashking', 'wyrm'];
  const BOARD_MAX = 10;
  // 无尽模式 · 夜之异变：每种异变持续 45 秒，有独立的玩法与画面色调
  const MUTS = {
    bloodmoon: { name: '血月', sub: '敌人狂暴加速，经验 ×1.8', tint: '#ff1f3d', w: 3 },
    fog: { name: '迷雾', sub: '浓雾吞没了视野', tint: '#4a3a6a', w: 3 },
    meteor: { name: '陨星雨', sub: '躲开坠落的陨星', tint: '#ff7a2e', w: 3 },
    barrage: { name: '弹幕之夜', sub: '所有敌人都会朝你射击', tint: '#c58bff', w: 3 },
    ring: { name: '灼热之环', sub: '火环正在收缩，留在环内', tint: '#ff5a1f', w: 2 },
    elites: { name: '精英狂潮', sub: '精英接连出现，宝箱也更多', tint: '#ffd36b', w: 2 },
    split: { name: '分裂之夜', sub: '敌人死后一分为二', tint: '#5dff7a', w: 2 },
    gold: { name: '黄金时刻', sub: '金币如雨，经验翻倍', tint: '#ffe38a', w: 1 },
  };
  // 无尽模式精英词缀
  const AFFIX = {
    swift: { name: '迅捷', color: '#6be4ff' },
    armored: { name: '坚甲', color: '#cfd8ee' },
    volatile: { name: '爆裂', color: '#ff7a2e' },
    gunner: { name: '弹幕', color: '#d36bff' },
    regen: { name: '再生', color: '#5dff7a' },
  };

  // ---------- 存档 ----------
  const SAVE_KEY = 'ember-vigil-v1';
  let META = { coins: 0, shop: {}, chars: {}, best: {}, wins: {}, settings: { sound: true, numbers: true, shake: true },
    name: '', skin: {}, skins: {}, stat: { bosses: 0, earned: 0, runs: 0, endless: {} }, board: {} };
  function loadMeta() {
    try { const s = localStorage.getItem(SAVE_KEY); if (s) { const o = JSON.parse(s); META = Object.assign(META, o); META.settings = Object.assign({ sound: true, numbers: true, shake: true }, o.settings || {}); } } catch (e) { /* 存储不可用时使用默认值 */ }
    for (const c of CHARS) if (c.cost === 0) META.chars[c.id] = 1;
    META.stat = Object.assign({ bosses: 0, earned: 0, runs: 0, endless: {} }, META.stat || {}); META.stat.endless = META.stat.endless || {};
    META.skin = META.skin || {}; META.skins = META.skins || {}; META.board = META.board || {}; if (typeof META.name !== 'string') META.name = '';
  }
  function saveMeta() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(META)); } catch (e) { /* 忽略 */ } }

  // ---------- 音效（WebAudio 合成）----------
  const AU = {
    ac: null, master: null, last: {}, noise: null,
    init() {
      if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
      try {
        this.ac = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ac.createGain(); this.master.gain.value = 0.32; this.master.connect(this.ac.destination);
        const len = this.ac.sampleRate * 0.6; this.noise = this.ac.createBuffer(1, len, this.ac.sampleRate);
        const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { this.ac = null; }
    },
    tone(f0, f1, dur, type, vol, delay) {
      const ac = this.ac, t = ac.currentTime + (delay || 0);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
    },
    nz(dur, vol, freq, delay) {
      const ac = this.ac, t = ac.currentTime + (delay || 0);
      const s = ac.createBufferSource(); s.buffer = this.noise;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(60, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.03);
    },
    play(n) {
      if (!this.ac || !META.settings.sound) return;
      const now = performance.now();
      const gap = { block: 45, hit: 40, gem: 35, shoot: 70, zap: 90, boom: 80, kill: 45, nova: 200, laser: 200, coin: 60 }[n] || 25;
      if (this.last[n] && now - this.last[n] < gap) return; this.last[n] = now;
      try {
        switch (n) {
          case 'hit': this.nz(0.05, 0.18, 3000); this.tone(260 + Math.random() * 80, 90, 0.05, 'square', 0.04); break;
          case 'crit': this.nz(0.08, 0.3, 5000); this.tone(900, 200, 0.08, 'sawtooth', 0.06); break;
          case 'kill': this.tone(500 + Math.random() * 200, 120, 0.07, 'triangle', 0.06); break;
          case 'gem': this.tone(1100 + Math.random() * 400, 1900, 0.05, 'sine', 0.06); break;
          case 'coin': this.tone(1300, 1300, 0.05, 'square', 0.04); this.tone(1900, 1900, 0.08, 'square', 0.04, 0.05); break;
          case 'shoot': this.tone(720, 280, 0.06, 'triangle', 0.035); break;
          case 'boom': this.nz(0.35, 0.45, 1000); this.tone(130, 38, 0.3, 'sine', 0.28); break;
          case 'zap': this.nz(0.12, 0.16, 7000); this.tone(1500, 180, 0.1, 'sawtooth', 0.04); break;
          case 'nova': this.tone(1800, 300, 0.35, 'sine', 0.09); this.nz(0.3, 0.1, 4000); break;
          case 'laser': this.tone(220, 880, 0.4, 'sawtooth', 0.05); break;
          case 'block': this.tone(2400 + Math.random() * 500, 1500, 0.07, 'square', 0.035); this.tone(3600, 3000, 0.05, 'sine', 0.03, 0.01); break;
          case 'hurt': this.tone(220, 60, 0.22, 'sawtooth', 0.18); this.nz(0.15, 0.25, 900); break;
          case 'level': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f * 1.01, 0.2, 'triangle', 0.13, i * 0.07)); break;
          case 'evo': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, f, 0.3, 'square', 0.07, i * 0.08)); this.nz(0.6, 0.15, 6000, 0.4); break;
          case 'chest': [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, f, 0.15, 'square', 0.06, i * 0.12)); break;
          case 'boss': this.tone(90, 40, 1.4, 'sawtooth', 0.22); this.tone(67, 30, 1.6, 'square', 0.12, 0.15); this.nz(1.2, 0.2, 400); break;
          case 'pick': this.tone(600, 1300, 0.12, 'square', 0.07); break;
          case 'heal': this.tone(500, 900, 0.25, 'sine', 0.1); break;
          case 'click': this.tone(520, 760, 0.04, 'square', 0.04); break;
          case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, f, 0.28, 'triangle', 0.12, i * 0.13)); break;
          case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.98, 0.4, 'triangle', 0.12, i * 0.2)); break;
          case 'warn': this.tone(440, 440, 0.12, 'square', 0.06); this.tone(440, 440, 0.12, 'square', 0.06, 0.2); break;
        }
      } catch (e) { /* 音频异常不影响游戏 */ }
    },
  };

  // ---------- 发光贴图缓存 ----------
  const glowCache = new Map();
  function glowSpr(color) {
    let c = glowCache.get(color);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, rgba(color, 1)); gr.addColorStop(0.25, rgba(color, 0.55)); gr.addColorStop(1, rgba(color, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); glowCache.set(color, c);
    }
    return c;
  }
  function glow(x, y, r, color, a) { ctx.globalAlpha = a; ctx.drawImage(glowSpr(color), x - r, y - r, r * 2, r * 2); }

  // ---------- 画布 ----------
  let vignette = null;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cvs.width = Math.floor(W * DPR); cvs.height = Math.floor(H * DPR); cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    Z = W < 700 ? clamp(Math.min(W, H) / 520, 0.6, 1) : clamp(Math.min(W, H) / 760, 0.7, 1.3);
    VW = W / Z; VH = H / Z;
    vignette = document.createElement('canvas'); vignette.width = Math.max(1, Math.floor(W / 2)); vignette.height = Math.max(1, Math.floor(H / 2));
    const g = vignette.getContext('2d'); const cx = vignette.width / 2, cy = vignette.height / 2;
    const gr = g.createRadialGradient(cx, cy, Math.min(cx, cy) * 0.45, cx, cy, Math.hypot(cx, cy));
    gr.addColorStop(0, 'rgba(5,3,10,0)'); gr.addColorStop(1, 'rgba(5,3,10,0.78)'); g.fillStyle = gr; g.fillRect(0, 0, vignette.width, vignette.height);
  }
  window.addEventListener('resize', resize);

  // ---------- 输入 ----------
  const keys = new Set();
  const joy = { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 };
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    keys.add(e.code);
    if (S.scene === 'game') {
      if ((e.code === 'Escape' || e.code === 'KeyP') && !S.modal) openPause();
      else if ((e.code === 'Escape' || e.code === 'KeyP') && S.modal === 'pause') closePause();
      if (S.modal === 'level') { const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) { const b = document.querySelectorAll('#lvChoices .choice')[n - 1]; if (b) b.click(); } }
      if (S.modal === 'chest' && (e.code === 'Space' || e.code === 'Enter')) $('#chestOk').click();
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && S.scene === 'game') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); if (S.scene === 'game' && !S.modal) openPause(); });
  cvs.addEventListener('pointerdown', (e) => {
    AU.init();
    if (S.scene !== 'game' || S.modal) return;
    joy.active = true; joy.id = e.pointerId; joy.ox = joy.x = e.clientX; joy.oy = joy.y = e.clientY;
    try { cvs.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
  });
  cvs.addEventListener('pointermove', (e) => { if (joy.active && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.active = false; joy.id = -1; } };
  cvs.addEventListener('pointerup', endJoy); cvs.addEventListener('pointercancel', endJoy);
  document.addEventListener('pointerdown', () => AU.init(), { once: false, passive: true });

  function inputVec() {
    let x = 0, y = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (joy.active) { const dx = joy.x - joy.ox, dy = joy.y - joy.oy; const d = Math.hypot(dx, dy); if (d > 6) { const k = Math.min(1, d / 50); x = (dx / d) * k; y = (dy / d) * k; } }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }

  // ---------- 游戏状态 ----------
  const S = { scene: 'menu', modal: null, t: 0, hitstop: 0, shake: 0, map: null, char: null, mapIdx: 0, charIdx: 0, hpMul: 1, spawnAcc: 0, nextElite: 55, evIdx: 0, bossIdx: 0, boss: null, freeze: 0, blizzard: 0, hz: 8, flashRed: 0, flashWhite: 0, delayed: [], over: false, dmgStats: {}, bossKills: 0, endless: false, mode: 'std', skin: null, clearT: 0, cycle: 0, curse: 0, fxAcc: 0, biome: null, mut: null, nextMut: 0, lastMut: '', mutAcc: 0, mutElite: 0, tstop: 0, pull: null, trail: [], trailT: 0 };
  let P = null;
  let enemies = [], projectiles = [], ebullets = [], pickups = [], effects = [], particles = [], texts = [], zones = [], telegraphs = [];
  const cam = { x: 0, y: 0 };
  let ground = null, decor = [], ambient = [];
  const SPR = {}; const BSPR = {};

  // ---------- 空间网格 ----------
  const CELL = 64; const grid = new Map();
  const gk = (cx, cy) => (cx + 30000) * 60000 + (cy + 30000);
  function gridBuild() {
    grid.clear();
    for (let i = 0; i < enemies.length; i++) { const e = enemies[i]; if (e.dead) continue; const k = gk(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = grid.get(k); if (!a) { a = []; grid.set(k, a); } a.push(e); }
  }
  function query(x, y, r, cb) {
    const m = 62;
    const x0 = Math.floor((x - r - m) / CELL), x1 = Math.floor((x + r + m) / CELL), y0 = Math.floor((y - r - m) / CELL), y1 = Math.floor((y + r + m) / CELL);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const a = grid.get(gk(cx, cy)); if (!a) continue;
      for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.dead) continue; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy <= rr * rr) { if (cb(e) === false) return; } }
    }
  }
  function nearestEnemies(x, y, n, maxD) {
    const res = []; const md2 = maxD * maxD;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]; if (e.dead) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d > md2) continue;
      if (res.length < n) { res.push([d, e]); res.sort((a, b) => a[0] - b[0]); } else if (d < res[n - 1][0]) { res[n - 1] = [d, e]; res.sort((a, b) => a[0] - b[0]); }
    }
    return res.map((r) => r[1]);
  }
  function enemiesInView() { const hw = VW / 2 + 20, hh = VH / 2 + 20; return enemies.filter((e) => !e.dead && Math.abs(e.x - cam.x) < hw && Math.abs(e.y - cam.y) < hh); }

  // ---------- 玩家属性 ----------
  const BASE = { maxHp: 0, maxHpPct: 0, regen: 0, armor: 0, moveSpeed: 0, might: 0, cooldown: 0, area: 0, amount: 0, projSpeed: 0, duration: 0, magnet: 0, crit: 0.05, critDmg: 0, luck: 0, growth: 0, greed: 0, revive: 0, reroll: 0 };
  function addStats(s, o, mul) { for (const k in o) s[k] = (s[k] || 0) + o[k] * (mul || 1); }
  function recalc() {
    const s = Object.assign({}, BASE);
    addStats(s, P.char.stats);
    for (const it of SHOP) { const l = META.shop[it.id] || 0; if (l) addStats(s, it.apply, l); }
    for (const id in P.passives) addStats(s, PASSIVES[id].apply, P.passives[id]);
    if (P.relics.sands) s.cooldown += 0.12;
    if (P.relics.echo) s.amount += 1;
    if (P.relics.greed) { s.greed += 0.6; s.growth += 0.25; }
    P.s = s;
    const oldMax = P.maxHp || 0;
    P.maxHp = Math.round((100 + s.maxHp) * (1 + s.maxHpPct));
    if (oldMax) P.hp = Math.min(P.maxHp, P.hp + Math.max(0, P.maxHp - oldMax));
    P.speed = 165 * (1 + s.moveSpeed);
    P.magnetR = 75 * (1 + s.magnet);
    P.critMul = 2 + s.critDmg;
    for (const w of P.weapons) w.st = wst(w);
    hudSlotsDirty = true;
  }
  function wst(w) {
    const d = WEAPONS[w.id]; const o = Object.assign({}, d.base);
    for (let i = 1; i < w.lv; i++) { const u = d.lv[i]; for (const k in u) if (k !== 't') o[k] = (o[k] || 0) + u[k]; }
    if (w.evo) for (const k in d.evo.bonus) o[k] = (o[k] || 0) + d.evo.bonus[k];
    const lb = w.lb || 0;
    if (lb) { o.area = (o.area || 1) * (1 + 0.04 * lb); if (o.cd) o.cd *= Math.pow(0.97, lb); if (o.amount) o.amount += Math.floor(lb / 4); }
    const s = P.s;
    return { dmg: o.dmg * (1 + s.might) * (1 + 0.15 * lb), cd: Math.max(0.08, o.cd * Math.max(0.35, 1 - s.cooldown)), amount: (o.amount || 1) + s.amount, area: (o.area || 1) * (1 + s.area), speed: (o.speed || 0) * (1 + s.projSpeed), pierce: o.pierce || 1, dur: (o.dur || 0) * (1 + s.duration), chain: o.chain || 0 };
  }
  const xpNeed = (lv) => Math.floor(6 + lv * 5.5 + Math.pow(lv, 1.65));

  // ---------- 粒子与特效 ----------
  const MAXP = 1400;
  function part(x, y, vx, vy, life, size, color, type, drag, grav) {
    if (particles.length >= MAXP) return;
    particles.push({ x, y, vx, vy, life, max: life, size, color, type: type || 0, drag: drag || 3, grav: grav || 0 });
  }
  function burst(x, y, color, n, spd, size, life, type) {
    for (let i = 0; i < n; i++) { const a = rnd(TAU), s = rnd(0.3, 1) * spd; part(x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(0.6, 1) * life, rnd(0.6, 1.2) * size, color, type === undefined ? 1 : type, 4); }
  }
  function ring(x, y, R, color, life, width) { effects.push({ k: 'ring', x, y, r: 0, R, life, max: life, color, w: width || 3 }); }
  function flashFx(x, y, R, color, life) { effects.push({ k: 'flash', x, y, R, life, max: life, color }); }
  function addShake(v) { if (META.settings.shake) S.shake = Math.min(1, S.shake + v); }
  function dmgText(x, y, v, crit, color) {
    if (!META.settings.numbers) return;
    if (texts.length > 140) texts.shift();
    texts.push({ x: x + rnd(-6, 6), y: y - 10, v: String(v), life: crit ? 0.9 : 0.65, max: crit ? 0.9 : 0.65, crit, color: color || (crit ? '#ffd36b' : '#ffffff'), vy: crit ? -70 : -50 });
  }
  function banner(title, sub, color) {
    const b = $('#banner'); b.innerHTML = '<div class="bt"></div><div class="bs"></div>';
    b.querySelector('.bt').textContent = title; b.querySelector('.bs').textContent = sub || '';
    b.style.setProperty('--bc', color || '#ff8a3d');
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  function later(t, fn) { S.delayed.push({ t, fn }); }

  // ---------- 伤害 ----------
  // 遗物伤害随战局强度成长
  function relicPow() { return (1 + P.s.might) * Math.sqrt(S.hpMul); }
  function hurtEnemy(e, base, wid, o) {
    if (e.dead) return 0;
    o = o || {};
    let dmg = base;
    if (P.relics.berserk && P.hp < P.maxHp * 0.5) dmg *= 1.4;
    const crit = !o.noCrit && Math.random() < P.s.crit;
    if (crit) dmg *= P.critMul;
    if (e.aff && e.aff.includes('armored')) dmg *= 0.5;
    dmg = Math.max(1, Math.round(dmg * rnd(0.9, 1.1)));
    e.hp -= dmg; e.flash = 0.09; e.squash = crit ? 0.35 : 0.22;
    S.dmgStats[wid] = (S.dmgStats[wid] || 0) + dmg;
    const kb = (o.kb || 0) * (1 - (e.d.kb || 0)) * (e.boss ? 0.05 : 1);
    if (kb && o.sx !== undefined) { const dx = e.x - o.sx, dy = e.y - o.sy, d = Math.hypot(dx, dy) || 1; e.kx += (dx / d) * kb * 4; e.ky += (dy / d) * kb * 4; }
    if (!o.quiet || crit) dmgText(e.x, e.y - e.r, dmg, crit);
    if (!o.noFx) { const c = o.color || '#ffffff'; for (let i = 0; i < (crit ? 6 : 3); i++) { const a = rnd(TAU); part(e.x, e.y, Math.cos(a) * rnd(80, 240), Math.sin(a) * rnd(80, 240), rnd(0.15, 0.3), rnd(1.5, 3), c, 2, 6); } }
    AU.play(crit ? 'crit' : 'hit');
    if (crit && e.boss) S.hitstop = Math.max(S.hitstop, 0.025);
    if (P.relics.execute && !e.boss && e.hp > 0 && e.hp < e.maxHp * 0.12) { e.hp = 0; dmgText(e.x, e.y - e.r - 8, '处决', true, '#ff3b5c'); burst(e.x, e.y, '#ff3b5c', 8, 200, 2, 0.3, 2); }
    if (crit && P.relics.thunder && wid !== 'thunder' && S.t > (P.thunderT || 0) && Math.random() < 0.12) { P.thunderT = S.t + 0.3; const x = e.x, y = e.y; effects.push({ k: 'bolt', pts: jag([{ x: x + rnd(-30, 30), y: y - 260 }, { x, y }]), life: 0.22, max: 0.22, color: '#fff27a' }); explode(x, y, 70, 28 * relicPow(), 'thunder', '#fff27a', false, false); }
    if (e.hp <= 0) killEnemy(e, crit);
    return dmg;
  }
  function killEnemy(e, crit) {
    if (e.dead) return; e.dead = true; P.kills++;
    const col = e.boss ? e.d.accent : (e.d.accent || e.d.color);
    burst(e.x, e.y, col, e.boss ? 80 : e.elite ? 30 : 10, e.boss ? 500 : 220, e.boss ? 5 : 3, e.boss ? 1.2 : 0.45);
    for (let i = 0; i < (e.elite ? 8 : 3); i++) part(e.x + rnd(-6, 6), e.y + rnd(-6, 6), rnd(-30, 30), rnd(-30, 30), rnd(0.4, 0.8), rnd(5, 9), '#1a1424', 3, 2);
    if (crit || e.elite) ring(e.x, e.y, e.r * 2.5, col, 0.3, 2);
    AU.play('kill');
    if (P.relics.vampire) { if (e.elite) heal(20); else if (Math.random() < 0.02) heal(3); }
    if (e.boss) { bossDeath(e); return; }
    dropGem(e.x, e.y, e.xp);
    const luck = 1 + P.s.luck;
    if (e.elite) {
      pickups.push(mkPick('chest', e.x, e.y));
      for (let i = 0; i < 5; i++) pickups.push(mkPick('coin', e.x + rnd(-25, 25), e.y + rnd(-25, 25), 5));
      S.hitstop = Math.max(S.hitstop, 0.06); addShake(0.3);
    } else {
      const r = Math.random();
      if (r < 0.025 * luck) pickups.push(mkPick('coin', e.x, e.y, Math.random() < 0.15 ? 10 : 1));
      else if (r < 0.025 * luck + 0.006 * luck) pickups.push(mkPick('heal', e.x, e.y));
      else if (r < 0.031 * luck + 0.0022 * luck) pickups.push(mkPick('magnet', e.x, e.y));
      else if (r < 0.0332 * luck + 0.0016 * luck) pickups.push(mkPick('bomb', e.x, e.y));
      else if (r < 0.0348 * luck + 0.0012 * luck) pickups.push(mkPick('freeze', e.x, e.y));
    }
    if (e.aff && e.aff.includes('volatile')) { for (let k = 0; k < 10; k++) eShoot(e.x, e.y, (k / 10) * TAU, 150, 8 * S.map.diff * (1 + S.curse * 0.2), '#ff7a2e', 6); flashFx(e.x, e.y, 80, '#ff7a2e', 0.3); }
    if (S.mut && S.mut.id === 'gold' && Math.random() < 0.3) pickups.push(mkPick('coin', e.x, e.y, Math.random() < 0.2 ? 10 : 1));
    if (S.mut && S.mut.id === 'split' && !e.child && !e.elite && !e.d.split && enemies.length < 480) {
      for (let i = 0; i < 2; i++) { const c = spawnEnemy(e.type, e.x + rnd(-10, 10), e.y + rnd(-10, 10)); c.child = true; c.hp = c.maxHp = c.maxHp * 0.45; c.xp = Math.max(1, Math.round(c.xp * 0.5)); c.kx = rnd(-180, 180); c.ky = rnd(-180, 180); c.spawnT = 0; }
      burst(e.x, e.y, '#5dff7a', 8, 160, 2.5, 0.35);
    }
    if (e.d.split) for (let i = 0; i < e.d.splitN; i++) { const s = spawnEnemy(e.d.split, e.x + rnd(-12, 12), e.y + rnd(-12, 12)); s.kx = rnd(-150, 150); s.ky = rnd(-150, 150); }
    if (e.d.explode && !e.exploded) { burst(e.x, e.y, '#ffb347', 14, 200, 3, 0.4); flashFx(e.x, e.y, 50, '#ff7a2e', 0.2); }
  }
  function explode(x, y, R, dmg, wid, color, evo, big) {
    query(x, y, R, (e) => { hurtEnemy(e, dmg, wid, { sx: x, sy: y, kb: big ? 160 : 110, color, quiet: false }); });
    ring(x, y, R, color, 0.35, big ? 6 : 4); flashFx(x, y, R * 1.3, color, 0.25);
    burst(x, y, color, big ? 36 : 20, big ? 420 : 300, big ? 4 : 3, 0.55);
    burst(x, y, '#fff3c4', big ? 12 : 6, 200, 2, 0.3);
    for (let i = 0; i < (big ? 10 : 5); i++) part(x + rnd(-R / 2, R / 2), y + rnd(-R / 2, R / 2), rnd(-20, 20), rnd(-40, -10), rnd(0.6, 1.1), rnd(8, 16), '#2a2030', 3, 1);
    addShake(big ? 0.35 : 0.15); AU.play('boom');
    if (evo) zones.push({ k: 'fire', x, y, r: R * 0.85, life: 2.5, max: 2.5, dmg: dmg * 0.18, tick: 0, wid, color: '#ff5a1f' });
  }
  function hurtPlayer(dmg) {
    if (P.iframes > 0 || S.over) return;
    if (P.shield > 0) { P.shield = 0; P.iframes = 0.5; ring(P.x, P.y - 4, 40, '#8fb6ff', 0.35, 4); burst(P.x, P.y, '#8fb6ff', 16, 220, 3, 0.4, 2); dmgText(P.x, P.y - 22, '护盾', false, '#8fb6ff'); AU.play('block'); return; }
    if (P.relics.greed) dmg *= 1.15;
    if (P.relics.mirror && P.mirrorT <= 0) { P.mirrorT = 8; query(P.x, P.y, 230, (e) => { if (!e.boss) e.frz = Math.max(e.frz, 2); }); ring(P.x, P.y, 230, '#7ae8ff', 0.5, 5); flashFx(P.x, P.y, 260, '#7ae8ff', 0.3); }
    dmg = Math.max(1, Math.round(dmg - P.s.armor));
    P.hp -= dmg; P.iframes = 0.6; P.hurtT = 0.25;
    S.flashRed = 0.35; addShake(0.35); S.hitstop = Math.max(S.hitstop, 0.04);
    dmgText(P.x, P.y - 20, dmg, false, '#ff4d6d');
    burst(P.x, P.y, '#ff3b5c', 10, 200, 3, 0.4);
    AU.play('hurt');
    if (P.hp <= 0 && P.relics.bulwark && P.bulwarkT <= 0) { P.hp = 1; P.iframes = 2; P.bulwarkT = 90; banner('不屈', '意志撑住了这一击', '#ffffff'); ring(P.x, P.y, 120, '#ffffff', 0.5, 6); return; }
    if (P.hp <= 0) {
      if (P.revive > 0) {
        P.revive--; P.hp = P.maxHp * 0.6; P.iframes = 2.5;
        banner('复生', '余烬再度燃起', '#ffd36b'); AU.play('evo');
        query(P.x, P.y, 300, (e) => { if (!e.boss) hurtEnemy(e, 99999, 'revive', { noCrit: true, quiet: true }); else { e.kx += 0; } });
        ring(P.x, P.y, 320, '#ffd36b', 0.6, 8); flashFx(P.x, P.y, 360, '#ffd36b', 0.5); addShake(0.6);
      } else { P.hp = 0; endGame(false); }
    }
  }
  function healMul() { return S.endless ? Math.max(0.35, 1 - S.curse * 0.13) : 1; }
  function heal(v) { if (P.hp >= P.maxHp) return; v *= healMul(); const before = P.hp; P.hp = Math.min(P.maxHp, P.hp + v); if (v >= 5) dmgText(P.x, P.y - 24, '+' + Math.round(P.hp - before), false, '#5dff7a'); }

  // ---------- 掉落物 ----------
  function gemTier(v) { return v < 3 ? 0 : v < 10 ? 1 : v < 30 ? 2 : 3; }
  function mkPick(k, x, y, v) { return { k, x, y, v: v || 1, tier: k === 'gem' ? gemTier(v || 1) : 0, mag: false, sp: 0, vx: rnd(-60, 60), vy: rnd(-60, 60), bob: rnd(TAU), dead: false }; }
  function dropGem(x, y, v) {
    let gems = 0; for (const p of pickups) if (p.k === 'gem') gems++;
    if (gems > 380) { for (let i = 0; i < 8; i++) { const g = pick(pickups); if (g && g.k === 'gem' && !g.mag) { g.v += v; g.tier = gemTier(g.v); return; } } }
    pickups.push(mkPick('gem', x, y, v));
  }
  function collect(p) {
    p.dead = true;
    switch (p.k) {
      case 'gem': addXp(p.v * (S.mut && S.mut.id === 'bloodmoon' ? 1.8 : S.mut && S.mut.id === 'gold' ? 2 : 1)); AU.play('gem'); break;
      case 'coin': { const v = Math.round(p.v * (1 + P.s.greed)); P.coins += v; AU.play('coin'); dmgText(P.x, P.y - 22, '+' + v, false, '#ffd36b'); break; }
      case 'heal': heal(30); AU.play('heal'); burst(P.x, P.y, '#5dff7a', 14, 160, 3, 0.6); break;
      case 'magnet': for (const g of pickups) if (g.k === 'gem' || g.k === 'coin') g.mag = true; AU.play('pick'); ring(P.x, P.y, 200, '#6be4ff', 0.5, 4); banner('引力爆发', '吸取全场经验', '#6be4ff'); break;
      case 'bomb': {
        AU.play('boom'); flashFx(P.x, P.y, 900, '#ffffff', 0.4); S.flashWhite = 0.4; addShake(0.7);
        for (const e of enemiesInView()) hurtEnemy(e, e.boss ? e.maxHp * 0.04 : 999999, 'bomb', { noCrit: true, quiet: !e.boss, sx: P.x, sy: P.y, kb: 200 });
        banner('圣火净化', '清除视野内的敌人', '#ffffff'); break;
      }
      case 'freeze': S.freeze = 5; AU.play('nova'); flashFx(P.x, P.y, 900, '#7ae8ff', 0.4); banner('时间冻结', '所有敌人静止 5 秒', '#7ae8ff'); break;
      case 'chest': openChest(p.boss); break;
    }
  }
  function addXp(v) {
    P.xp += v * (1 + P.s.growth);
    let gained = 0;
    while (P.xp >= P.xpNext) { P.xp -= P.xpNext; P.lv++; P.xpNext = xpNeed(P.lv); P.pendingLv++; gained++; }
    if (gained) levelUpFx();
  }
  function levelUpFx() {
    AU.play('level'); ring(P.x, P.y, 240, '#ffd36b', 0.5, 6); flashFx(P.x, P.y, 160, '#ffd36b', 0.4);
    burst(P.x, P.y, '#ffd36b', 30, 360, 3, 0.7);
    query(P.x, P.y, 240, (e) => { if (!e.boss) { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; e.kx += (dx / d) * 900; e.ky += (dy / d) * 900; } });
    if (!S.modal) later(0.18, () => { if (!S.modal && !S.over && P.pendingLv > 0) openLevelUp(); });
  }

  // ---------- 敌人 ----------
  function spawnEnemy(type, x, y, opts) {
    opts = opts || {};
    const d = ENEMIES[type];
    if (!SPR[type]) SPR[type] = enemySprite(d);
    const el = !!opts.elite;
    const hp = d.hp * S.hpMul * (el ? 14 : 1);
    const e = { type, d, x, y, kx: 0, ky: 0, hp, maxHp: hp, r: d.r * (el ? 1.6 : 1), speed: d.speed * (el ? 0.9 : 1) * rnd(0.88, 1.12) * (opts.rush ? 1.7 : 1) * (1 + Math.min(0.5, S.curse * 0.06)),
      dmg: d.dmg * (1 + S.t / 500) * S.map.diff * (el ? 1.5 : 1) * (1 + S.curse * 0.22) * (S.endless ? 1.15 : 1), xp: d.xp * (el ? 10 : 1), flash: 0, squash: 0, slowT: 0, slowA: 0, frz: 0, hit: {}, elite: el,
      st: 0, ai: rnd(1, 3), cd: d.ranged ? rnd(1, d.ranged.cd) : 0, wob: rnd(TAU), fx: 1, rushT: opts.rush ? 7 : 0, dead: false, spawnT: 0.25, sprite: SPR[type] };
    enemies.push(e); return e;
  }
  function spawnPos(extra) {
    let a = rnd(TAU);
    if ((P.vx || P.vy) && Math.random() < 0.5) a = Math.atan2(P.vy, P.vx) + rnd(-1.1, 1.1);
    const R = Math.hypot(VW, VH) / 2 + 50 + (extra || 0);
    return [P.x + Math.cos(a) * R, P.y + Math.sin(a) * R];
  }
  function eShoot(x, y, a, spd, dmg, color, r) { ebullets.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: r || 6, dmg, color, life: 6, dead: false }); }

  function spawner(dt) {
    const t = S.t, map = S.map;
    S.hpMul = (1 + t / 110 + Math.pow(t / 360, 2)) * map.diff * (S.endless ? 1.2 * (t > 420 ? 1 + Math.pow((t - 420) / 200, 1.5) : 1) : 1);
    const cap = Math.min(S.endless ? 430 + Math.min(80, S.curse * 20) : 430, 30 + t * 0.75);
    const rate = Math.min(S.endless ? 26 + S.curse * 2.5 : 26, 1.6 + t / 14) * (S.boss ? 0.55 : 1);
    let wave = map.waves[0]; for (const w of map.waves) if (w.t <= t) wave = w;
    if (S.endless && t > 720) wave = ENDLESS_WAVE;
    if (S.endless) {
      const c = t < 480 ? 0 : 1 + Math.floor((t - 480) / 240);
      if (c > S.curse) { S.curse = c; shiftBiome(); }
      updateMutation(dt);
    }
    S.spawnAcc += dt * rate;
    while (S.spawnAcc >= 1) { S.spawnAcc -= 1; if (enemies.length >= cap) { S.spawnAcc = 0; break; } const p = spawnPos(); spawnEnemy(pickW(wave.pool), p[0], p[1]); }
    if (t >= S.nextElite) {
      S.nextElite += S.endless && t > 480 ? Math.max(14, 32 - S.curse * 4) : 55;
      spawnElite(wave);
      banner('精英出现', '击败它获得宝箱', '#ffd36b');
    }
    // 事件：无尽模式下循环出现并逐轮加码
    for (;;) {
      const L = map.events.length, cyc = Math.floor(S.evIdx / L), ev = map.events[S.evIdx % L];
      if (cyc > 0 && !S.endless) break;
      if (ev.t + cyc * 540 > t) break;
      S.evIdx++; runEvent(cyc ? Object.assign({}, ev, { n: Math.round(ev.n * (1 + 0.35 * cyc)) }) : ev);
    }
    // 首领：到时间，或击杀数达标且场上没有首领时提前降临（击杀越快通关越快）
    while (S.bossIdx < map.bosses.length) {
      const b = map.bosses[S.bossIdx];
      if (!(b.t <= t || (!S.boss && P.kills >= BOSS_KQ[S.bossIdx]))) break;
      if (S.endless && S.boss) break;
      S.bossIdx++; S.nextBossT = t + 130; spawnBoss(b.id, b.final && !S.endless);
    }
    if (S.endless && S.bossIdx >= map.bosses.length && !S.boss && t >= S.nextBossT) {
      S.cycle++; S.nextBossT = t + 130;
      const id = ABYSS.ORDER[(S.cycle - 1) % ABYSS.ORDER.length];
      spawnBoss(id, false, 1 + 0.8 * S.cycle);
    }
  }
  function spawnElite(wave, quiet) {
    const pool = Object.assign({}, wave.pool); delete pool.bat; delete pool.slimelet;
    const p = spawnPos(); const e = spawnEnemy(pickW(pool), p[0], p[1], { elite: true });
    if (S.endless) {
      const n = 1 + (S.curse >= 2 ? 1 : 0) + (S.curse >= 4 ? 1 : 0); const keys = Object.keys(AFFIX); e.aff = [];
      while (e.aff.length < n) { const k = pick(keys); if (!e.aff.includes(k)) e.aff.push(k); }
      e.affCol = AFFIX[e.aff[0]].color; e.affName = e.aff.map((k) => AFFIX[k].name).join('·'); e.gunT = 2;
      if (e.aff.includes('swift')) e.speed *= 1.6;
    }
    if (!quiet) banner('精英出现', e.affName ? '词缀：' + e.affName : '击败它获得宝箱', e.affCol || '#ffd36b');
    return e;
  }
  // 裂隙转移：诅咒加深时战场换成另一张地图的地形与天灾
  function shiftBiome() {
    const nb = MAPS[(MAPS.indexOf(S.map) + S.curse) % MAPS.length];
    S.biome = nb; ground = groundTile(nb); decor = decorSprites(nb); ambient = []; S.hz = 6; S.blizzard = 0;
    S.flashWhite = 0.7; addShake(0.5); AU.play('boss');
    for (let i = 0; i < 40; i++) { const a = rnd(TAU), r = rnd(30, 260); part(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 0, rnd(-80, -20), rnd(0.6, 1.2), rnd(3, 6), nb.accent, 1, 1); }
    ring(P.x, P.y, 600, nb.accent, 0.8, 8);
    banner('诅咒 ' + roman(S.curse) + ' · 裂隙转移', '战场化为' + nb.name + '，治疗效果 -' + Math.round((1 - healMul()) * 100) + '%', '#c58bff');
  }
  // ---------- 夜之异变 ----------
  function updateMutation(dt) {
    const t = S.t;
    if (!S.mut) {
      if (t < S.nextMut) return;
      const pool = {}; for (const k in MUTS) if (k !== S.lastMut) pool[k] = MUTS[k].w;
      const id = pickW(pool); S.lastMut = id; S.mutAcc = 0; S.mutElite = t + 2;
      S.mut = { id, t: 0, dur: 45 };
      if (id === 'ring') { S.mut.x = P.x; S.mut.y = P.y; S.mut.R0 = Math.min(460, Math.max(VW, VH) * 0.55); S.mut.R1 = 190; S.mut.R = S.mut.R0; S.mut.burn = 0; }
      const m = MUTS[id]; banner('夜之异变 · ' + m.name, m.sub, m.tint); AU.play('warn'); addShake(0.3);
      return;
    }
    const M = S.mut, d = MUTS[M.id]; M.t += dt; S.mutAcc += dt;
    if (M.t >= M.dur) { S.mut = null; S.nextMut = t + Math.max(22, 50 - S.curse * 5); banner('异变平息', d.name + '退去了', '#a69bc8'); return; }
    const pow = 1 + S.curse * 0.2;
    switch (M.id) {
      case 'meteor': {
        const gap = Math.max(0.3, 0.65 - S.curse * 0.05);
        while (S.mutAcc >= gap) {
          S.mutAcc -= gap;
          const x = P.x + P.vx * 0.7 + rnd(-170, 170), y = P.y + P.vy * 0.7 + rnd(-140, 140), Rr = 58;
          telegraphs.push({ kind: 'circle', x, y, r: Rr, t: 0, dur: 1.15, color: '#ff9a3d', onEnd: () => {
            if (Math.hypot(P.x - x, P.y - y) < Rr + P.r) hurtPlayer(11 * S.map.diff * pow);
            query(x, y, Rr, (e) => hurtEnemy(e, 40 * S.hpMul, 'meteor-ev', { sx: x, sy: y, kb: 140, noCrit: true, quiet: true, color: '#ffb347' }));
            for (let k = 0; k < 22; k++) { const a = rnd(TAU), sp = rnd(80, 320); part(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 100, rnd(0.4, 0.9), rnd(2, 4), pick(['#ff7a2e', '#ffd36b', '#c58bff']), 1, 2, 350); }
            flashFx(x, y, Rr * 1.5, '#ffb347', 0.25); ring(x, y, Rr, '#ffd36b', 0.3, 4); addShake(0.1); AU.play('boom');
          } });
          // 陨星下落的拖尾
          effects.push({ k: 'fall', x, y, life: 1.15, max: 1.15 });
        }
        break;
      }
      case 'barrage': {
        const gap = Math.max(0.14, 0.32 - S.curse * 0.03);
        while (S.mutAcc >= gap) {
          S.mutAcc -= gap;
          const vis = enemiesInView(); if (!vis.length) break;
          const e = pick(vis); if (e.boss) break;
          const a = Math.atan2(P.y - e.y, P.x - e.x) + rnd(-0.12, 0.12);
          eShoot(e.x, e.y, a, 175, 6 * S.map.diff * pow, '#d36bff', 5);
          flashFx(e.x, e.y, 16, '#d36bff', 0.12);
        }
        break;
      }
      case 'ring': {
        M.R = M.R0 + (M.R1 - M.R0) * Math.min(1, M.t / (M.dur * 0.75));
        const out = Math.hypot(P.x - M.x, P.y - M.y) > M.R - P.r;
        M.burn = Math.max(0, M.burn - dt);
        if (out) {
          if (M.burn <= 0) { M.burn = 0.5; hurtPlayer(9 * S.map.diff * pow); }
          if (Math.random() < dt * 30) part(P.x + rnd(-8, 8), P.y + rnd(-10, 8), rnd(-20, 20), rnd(-90, -40), 0.4, rnd(2, 4), pick(['#ff5a1f', '#ffb347']), 1, 1);
        }
        break;
      }
      case 'elites':
        if (t >= S.mutElite) { S.mutElite = t + Math.max(3.5, 6 - S.curse * 0.4); let wave = S.map.waves[0]; for (const w of S.map.waves) if (w.t <= t) wave = w; spawnElite(t > 720 ? ENDLESS_WAVE : wave, true); }
        break;
    }
  }
  function runEvent(ev) {
    banner(ev.text, ev.type === 'ring' ? '敌人正在包围你' : '一大群敌人正在逼近', '#ff3b5c'); AU.play('warn');
    if (ev.type === 'swarm') {
      const p = spawnPos(40);
      for (let i = 0; i < ev.n; i++) spawnEnemy(ev.enemy, p[0] + rnd(-70, 70), p[1] + rnd(-70, 70), { rush: true });
    } else {
      const R = Math.min(Math.max(VW, VH) / 2 + 30, 520);
      for (let i = 0; i < ev.n; i++) { const a = (i / ev.n) * TAU; spawnEnemy(ev.enemy, P.x + Math.cos(a) * R, P.y + Math.sin(a) * R); }
    }
  }

  function affixTick(e, dt, dist) {
    if (e.aff.includes('regen') && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03 * dt);
    if (e.aff.includes('gunner') && dist < 520) { e.gunT -= dt; if (e.gunT <= 0) { e.gunT = 2.2; const a = Math.atan2(P.y - e.y, P.x - e.x); for (let k = -1; k <= 1; k++) eShoot(e.x, e.y, a + k * 0.25, 160, 7 * S.map.diff * (1 + S.curse * 0.2), '#d36bff', 6); flashFx(e.x, e.y, 30, '#d36bff', 0.15); } }
  }
  function updateEnemies(dt) {
    const frozen = S.freeze > 0;
    const farR = Math.hypot(VW, VH) * 0.85;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]; if (e.dead) continue;
      e.flash -= dt; e.squash *= Math.pow(0.001, dt); e.spawnT -= dt;
      if (e.slowT > 0) e.slowT -= dt; else e.slowA = 0;
      e.kx -= e.kx * Math.min(1, dt * 9); e.ky -= e.ky * Math.min(1, dt * 9);
      const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1;
      if (e.boss) { if (!frozen) bossAI(e, dt, dx, dy, dist); }
      else if (dist > farR) { const p = spawnPos(); e.x = p[0]; e.y = p[1]; continue; }
      let mx = dx / dist, my = dy / dist;
      let sp = e.speed * (1 - e.slowA) * (S.blizzard > 0 ? 0.7 : 1) * (S.mut && S.mut.id === 'bloodmoon' && !e.boss ? 1.35 : 1);
      if (e.aff && !e.dead) affixTick(e, dt, dist);
      if (e.rushT > 0) { e.rushT -= dt; if (e.rushT <= 0) e.speed /= 1.7; }
      if (e.frz > 0 || frozen) { if (e.frz > 0) e.frz -= dt; sp = 0; }
      else if (!e.boss) {
        const d = e.d;
        if (d.charge) {
          if (e.st === 0) { e.ai -= dt; if (e.ai <= 0 && dist < 380) { e.st = 1; e.ai = 0.55; e.lx = mx; e.ly = my; } }
          else if (e.st === 1) { sp = 0; e.ai -= dt; e.wob += dt * 40; if (e.ai <= 0) { e.st = 2; e.ai = d.charge.dur; } }
          else { mx = e.lx; my = e.ly; sp = d.charge.speed * (1 - e.slowA); e.ai -= dt; if (Math.random() < 0.5) part(e.x, e.y, -mx * 60, -my * 60, 0.3, 4, '#8a7060', 3, 2); if (e.ai <= 0) { e.st = 0; e.ai = d.charge.cd; } }
        }
        if (d.ranged) {
          const R = d.ranged.range;
          if (dist < R * 0.55) { mx = -mx * 0.7; my = -my * 0.7; }
          else if (dist < R * 0.85) { const px = -my, py = mx; mx = px * 0.5 * (e.wob > Math.PI ? 1 : -1); my = py * 0.5 * (e.wob > Math.PI ? 1 : -1); }
          e.cd -= dt;
          if (e.cd <= 0 && dist < R) {
            e.cd = d.ranged.cd * rnd(0.85, 1.15);
            const a = Math.atan2(dy, dx); const n = d.ranged.spread || 1;
            for (let k = 0; k < n; k++) eShoot(e.x, e.y, a + (k - (n - 1) / 2) * 0.22, d.ranged.speed, d.ranged.dmg * (1 + S.t / 500) * S.map.diff, d.ranged.color, 5);
            flashFx(e.x, e.y, 18, d.ranged.color, 0.15);
          }
        }
        if (d.explode) {
          if (!e.fuse && dist < e.r + P.r + 26) e.fuse = 0.4;
          if (e.fuse) { e.fuse -= dt; sp *= 0.25; if (e.fuse <= 0) { e.exploded = true; const R = d.explode.r; if (dist < R + P.r) hurtPlayer(d.explode.dmg * S.map.diff); burst(e.x, e.y, '#ff7a2e', 18, 260, 3, 0.4); ring(e.x, e.y, R, '#ff3b3b', 0.25, 3); flashFx(e.x, e.y, R, '#ff5a1f', 0.2); AU.play('boom'); e.dead = true; continue; } }
        }
      }
      if (e.boss && e.act && e.act.k === 'charge' && e.act.t > 0.8) sp = 0; // 冲锋时由 bossAI 驱动
      e.x += (mx * sp + e.kx) * dt; e.y += (my * sp + e.ky) * dt;
      if (Math.abs(dx) > 2) e.fx = dx < 0 ? -1 : 1;
      if (!e.d.ghost && !e.boss) {
        query(e.x, e.y, e.r * 0.9, (o) => {
          if (o === e || o.d.ghost) return;
          const ox = e.x - o.x, oy = e.y - o.y, dd = ox * ox + oy * oy, rr = (e.r + o.r) * 0.9;
          if (dd < rr * rr && dd > 0.01) { const dl = Math.sqrt(dd); const push = ((rr - dl) / dl) * (o.boss ? 0.9 : 0.35); e.x += ox * push; e.y += oy * push; }
        });
      }
      if (dist < e.r + P.r - 2 && e.spawnT <= 0) hurtPlayer(e.dmg);
    }
  }

  // ---------- 首领 ----------
  function spawnBoss(id, final, mul) {
    const d = BOSSES[id] || ABYSS.BOSSES[id];
    if (!BSPR[id]) BSPR[id] = d.abyss ? ABYSS.sprite(id) : bossSprite(d);
    const p = spawnPos(-80);
    const hp = d.hp * S.map.diff * (mul || 1) * (S.endless ? 1 + S.curse * 0.35 : 1);
    const e = { type: id, d: Object.assign({ kb: 0.95 }, d), x: p[0], y: p[1], kx: 0, ky: 0, hp, maxHp: hp, r: d.r, speed: d.speed, dmg: d.dmg * S.map.diff * (1 + S.curse * 0.2), xp: 0, flash: 0, squash: 0,
      slowT: 0, slowA: 0, frz: 0, hit: {}, boss: true, final: !!final, pat: 0, patT: 2.5, act: null, fx: 1, wob: 0, dead: false, spawnT: 1, sprite: BSPR[id] };
    if (d.abyss && S.cycle > ABYSS.ORDER.length) e.awake = true;
    enemies.push(e); S.boss = e;
    banner(final ? '最终首领' : d.abyss ? d.title + ' · 第 ' + S.cycle + ' 轮' : '首领降临', d.name + (e.awake ? ' · 觉醒' : ''), d.accent); AU.play('boss'); addShake(0.6);
    $('#bossname').textContent = d.name + (e.awake ? ' · 觉醒' : ''); $('#bossbar').hidden = false;
    for (let i = 0; i < 30; i++) part(e.x + rnd(-60, 60), e.y + rnd(-60, 60), rnd(-40, 40), rnd(-80, -20), rnd(0.8, 1.4), rnd(10, 20), '#140c1c', 3, 1);
  }
  function bossAI(e, dt, dx, dy, dist) {
    const ph2 = e.hp < e.maxHp * 0.5 || !!e.awake; const enr = S.t > 600 ? 1.6 : 1;
    e.wob += dt;
    if (e.act) {
      const a = e.act; a.t += dt;
      if (a.k === 'spiral') {
        e.x += (dx / dist) * e.speed * 0.25 * dt; e.y += (dy / dist) * e.speed * 0.25 * dt;
        a.cd -= dt;
        if (a.cd <= 0) { a.cd = ph2 ? 0.07 : 0.1; const arms = ph2 ? 4 : 3; for (let i = 0; i < arms; i++) eShoot(e.x, e.y, a.ang + (i * TAU) / arms, 165, e.dmg * 0.55, e.d.accent, 7); a.ang += 0.21 * a.dir; }
        if (a.t > 3.2) e.act = null;
      } else if (a.k === 'charge') {
        if (a.t < 0.8) { e.wob += dt * 30; }
        else if (a.t < 1.45) {
          e.x += Math.cos(a.ang) * 640 * enr * dt; e.y += Math.sin(a.ang) * 640 * enr * dt;
          if (Math.random() < 0.8) part(e.x + rnd(-20, 20), e.y + rnd(-20, 20), -Math.cos(a.ang) * 100, -Math.sin(a.ang) * 100, 0.4, rnd(6, 12), e.d.accent, 1, 3);
        } else { e.act = null; if (ph2 && !a.second) { startPattern(e, 'charge', ph2); e.act.second = true; } }
      } else if (a.k === 'hold') { if (a.t > a.dur) e.act = null; }
      else if (a.k === 'whirl') {
        const ph = a.t % 1.0;
        if (ph < 0.45) { if (!a.aimed) { a.aimed = true; a.ang = Math.atan2(P.y - e.y, P.x - e.x); telegraphs.push({ kind: 'line', x: e.x, y: e.y, ang: a.ang, len: 380 + e.r, w: e.r * 1.6, t: 0, dur: 0.45, color: '#cfe0ff', follow: e }); AU.play('warn'); } }
        else {
          a.aimed = false; e.x += Math.cos(a.ang) * 760 * dt; e.y += Math.sin(a.ang) * 760 * dt;
          a.cd -= dt; if (a.cd <= 0) { a.cd = 0.06; const pa = a.ang + Math.PI / 2; eShoot(e.x, e.y, pa, 110, e.dmg * 0.45, '#cfe0ff', 6); eShoot(e.x, e.y, pa + Math.PI, 110, e.dmg * 0.45, '#cfe0ff', 6); }
          if (Math.random() < 0.8) part(e.x + rnd(-20, 20), e.y + rnd(-20, 20), -Math.cos(a.ang) * 120, -Math.sin(a.ang) * 120, 0.35, rnd(6, 10), '#cfe0ff', 1, 3);
        }
        if (a.t >= a.n) e.act = null;
      } else e.act = null;
      return;
    }
    e.patT -= dt * (ph2 ? 1.35 : 1) * enr;
    if (e.patT <= 0) { const pats = e.d.patterns; const k = pats[e.pat++ % pats.length]; e.patT = ph2 ? 2.3 : 3.1; startPattern(e, k, ph2); }
  }
  function startPattern(e, k, ph2) {
    const acc = e.d.accent;
    const toP = Math.atan2(P.y - e.y, P.x - e.x);
    switch (k) {
      case 'nova': {
        const fire = (off) => { const n = ph2 ? 26 : 18; for (let i = 0; i < n; i++) eShoot(e.x, e.y, off + (i * TAU) / n, 150, e.dmg * 0.6, acc, 8); ring(e.x, e.y, e.r * 2, acc, 0.3, 4); AU.play('nova'); };
        fire(0); later(0.4, () => { if (!e.dead) fire(Math.PI / (ph2 ? 26 : 18)); }); if (ph2) later(0.8, () => { if (!e.dead) fire(0); });
        break;
      }
      case 'spiral': e.act = { k: 'spiral', t: 0, cd: 0, ang: rnd(TAU), dir: Math.random() < 0.5 ? 1 : -1 }; break;
      case 'charge': {
        e.act = { k: 'charge', t: 0, ang: toP };
        telegraphs.push({ kind: 'line', x: e.x, y: e.y, ang: toP, len: 640 * 0.65 + e.r, w: e.r * 1.8, t: 0, dur: 0.8, color: '#ff3b5c', follow: e });
        AU.play('warn');
        break;
      }
      case 'slam': {
        const n = ph2 ? 6 : 4;
        for (let i = 0; i < n; i++) {
          const x = P.x + (i ? rnd(-170, 170) : P.vx * 0.5), y = P.y + (i ? rnd(-170, 170) : P.vy * 0.5); const R = 78;
          telegraphs.push({ kind: 'circle', x, y, r: R, t: 0, dur: 1.0 + i * 0.12, color: '#ff3b5c', onEnd: () => {
            if (Math.hypot(P.x - x, P.y - y) < R + P.r) hurtPlayer(e.dmg * 1.2);
            burst(x, y, acc, 22, 320, 4, 0.5); ring(x, y, R, acc, 0.3, 5); flashFx(x, y, R * 1.2, acc, 0.2); addShake(0.25); AU.play('boom');
          } });
        }
        break;
      }
      case 'summon': {
        const n = ph2 ? 10 : 6;
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const x = e.x + Math.cos(a) * (e.r + 40), y = e.y + Math.sin(a) * (e.r + 40); spawnEnemy(e.d.summon, x, y); burst(x, y, acc, 8, 120, 3, 0.4); }
        ring(e.x, e.y, e.r * 2.5, acc, 0.4, 4);
        break;
      }
      // ---------- 深渊之主专属招式 ----------
      case 'clock': {
        const n = ph2 ? 3 : 2, dir = Math.random() < 0.5 ? 1 : -1, dur = ph2 ? 5 : 4.2;
        for (let i = 0; i < n; i++) effects.push({ k: 'bbeam', boss: e, ang: toP + Math.PI / 2 + (i * TAU) / n, rot: (ph2 ? 0.95 : 0.75) * dir, len: 900, w: 20, life: dur, max: dur, warm: 0.9, dmg: e.dmg * 0.9, color: acc });
        e.act = { k: 'hold', t: 0, dur }; AU.play('laser');
        break;
      }
      case 'timestop': {
        S.tstop = 1.5; AU.play('warn');
        const rings = ph2 ? [[230, 1.3], [330, 1.9]] : [[240, 1.4]];
        for (const [Rr, wait] of rings) {
          const n = 30, gap = (Math.random() * n) | 0;
          for (let i = 0; i < n; i++) {
            if ((i - gap + n) % n < 4) continue;
            const a = (i / n) * TAU, x = P.x + Math.cos(a) * Rr, y = P.y + Math.sin(a) * Rr;
            ebullets.push({ x, y, vx: -Math.cos(a) * 150, vy: -Math.sin(a) * 150, r: 7, dmg: e.dmg * 0.6, color: acc, life: 6, wait, dead: false });
          }
        }
        ring(P.x, P.y, 260, acc, 0.5, 4);
        break;
      }
      case 'echo': {
        const pts = S.trail.slice(-12);
        pts.forEach((q, i) => telegraphs.push({ kind: 'circle', x: q.x, y: q.y, r: 62, t: 0, dur: 0.8 + i * 0.13, color: acc, onEnd: () => {
          if (Math.hypot(P.x - q.x, P.y - q.y) < 62 + P.r) hurtPlayer(e.dmg);
          burst(q.x, q.y, acc, 14, 260, 3, 0.4); ring(q.x, q.y, 62, acc, 0.3, 4); AU.play('boom');
        } }));
        if (ph2) startPattern(e, 'nova', false);
        break;
      }
      case 'gaze': {
        const dur = ph2 ? 4.2 : 3.2;
        effects.push({ k: 'bbeam', boss: e, ang: toP, rot: 0, track: ph2 ? 1.25 : 0.9, len: 1000, w: 26, life: dur, max: dur, warm: 0.9, dmg: e.dmg, color: '#ff3bff' });
        e.act = { k: 'hold', t: 0, dur }; AU.play('laser');
        break;
      }
      case 'tentacle': {
        const lines = ph2 ? [-0.45, 0, 0.45] : [0];
        for (const off of lines) for (let i = 0; i < 9; i++) {
          const a = toP + off, x = e.x + Math.cos(a) * (e.r + 40 + i * 62), y = e.y + Math.sin(a) * (e.r + 40 + i * 62);
          telegraphs.push({ kind: 'circle', x, y, r: 46, t: 0, dur: 0.6 + i * 0.1, color: acc, onEnd: () => {
            if (Math.hypot(P.x - x, P.y - y) < 46 + P.r) hurtPlayer(e.dmg * 0.9);
            effects.push({ k: 'spike', x, y, life: 0.5, max: 0.5, color: acc });
            query(x, y, 46, () => {}); addShake(0.05);
          } });
        }
        AU.play('warn');
        break;
      }
      case 'blink': {
        const a = rnd(TAU), x = P.x + Math.cos(a) * 210, y = P.y + Math.sin(a) * 210;
        telegraphs.push({ kind: 'circle', x, y, r: e.r * 1.2, t: 0, dur: 0.7, color: acc, onEnd: () => {
          if (e.dead) return; burst(e.x, e.y, acc, 30, 300, 4, 0.5); e.x = x; e.y = y; flashFx(x, y, 160, acc, 0.35); addShake(0.3);
          const fire = (o) => { const n = ph2 ? 24 : 18; for (let i = 0; i < n; i++) eShoot(e.x, e.y, o + (i * TAU) / n, 160, e.dmg * 0.6, acc, 8); AU.play('nova'); };
          fire(0); later(0.35, () => { if (!e.dead) fire(Math.PI / 18); });
        } });
        e.act = { k: 'hold', t: 0, dur: 1.1 };
        break;
      }
      case 'pull': {
        S.pull = { boss: e, t: ph2 ? 3.2 : 2.6, str: ph2 ? 150 : 115 };
        e.act = { k: 'spiral', t: ph2 ? -0.2 : 0.4, cd: 0, ang: rnd(TAU), dir: 1 };
        ring(e.x, e.y, 300, acc, 0.6, 5); AU.play('warn');
        break;
      }
      case 'swords': {
        const n = ph2 ? 12 : 8; e.swordsOut = n;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rnd(-0.1, 0.1), x = P.x + Math.cos(a) * 290, y = P.y + Math.sin(a) * 290, ang = a + Math.PI;
          telegraphs.push({ kind: 'line', x, y, ang, len: 600, w: 16, t: 0, dur: 0.9 + i * (ph2 ? 0.12 : 0.18), color: '#cfe0ff', onEnd: () => {
            ebullets.push({ x, y, vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640, r: 8, dmg: e.dmg * 0.75, color: '#cfe0ff', life: 1.5, sword: true, dead: false });
            if (e.swordsOut > 0) e.swordsOut--; AU.play('shoot');
          } });
        }
        later(0.9 + n * 0.2, () => { e.swordsOut = 0; });
        break;
      }
      case 'whirl': e.act = { k: 'whirl', t: 0, n: ph2 ? 4 : 3, cd: 0, ang: toP, aimed: false }; break;
      case 'cross': {
        const sets = ph2 ? [0, Math.PI / 4] : [0];
        sets.forEach((base, si) => later(si * 0.9, () => {
          if (e.dead) return;
          for (let k = 0; k < 4; k++) {
            const ang = base + (k * Math.PI) / 2, off = (k % 2 ? 1 : -1) * 0;
            const cx = P.x + off, cy = P.y;
            for (const sh of [-150, 150]) {
              const px = cx + Math.cos(ang + Math.PI / 2) * sh, py = cy + Math.sin(ang + Math.PI / 2) * sh;
              const sx = px - Math.cos(ang) * 800, sy = py - Math.sin(ang) * 800;
              if (k > 1) continue;
              telegraphs.push({ kind: 'line', x: sx, y: sy, ang, len: 1600, w: 24, t: 0, dur: 1.1, color: '#cfe0ff', onEnd: () => {
                effects.push({ k: 'blaser', x: sx, y: sy, ang, len: 1600, w: 24, life: 0.4, max: 0.4, color: '#cfe0ff', dmg: e.dmg }); addShake(0.15); AU.play('laser');
              } });
            }
          }
        }));
        break;
      }
      case 'hole': {
        const x = P.x + rnd(-90, 90), y = P.y + rnd(-90, 90);
        effects.push({ k: 'hole', x, y, life: ph2 ? 4.5 : 4, max: ph2 ? 4.5 : 4, R: 170, str: ph2 ? 170 : 130, dmg: e.dmg * 1.4, boss: e });
        AU.play('boss');
        break;
      }
      case 'walls': {
        const waves = ph2 ? 5 : 3;
        for (let w = 0; w < waves; w++) later(w * 0.75, () => {
          if (e.dead) return;
          const n = 44, gapC = Math.atan2(P.y - e.y, P.x - e.x) + rnd(-1.4, 1.4);
          for (let i = 0; i < n; i++) { const a = (i / n) * TAU; let d = Math.abs(a - ((gapC % TAU) + TAU) % TAU); d = Math.min(d, TAU - d); if (d < 0.36) continue; eShoot(e.x, e.y, a, 135, e.dmg * 0.6, acc, 7); }
          ring(e.x, e.y, e.r * 2, acc, 0.3, 4); AU.play('nova');
        });
        break;
      }
      case 'rift': {
        const n = ph2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const ang = rnd(Math.PI), px = P.x + rnd(-140, 140), py = P.y + rnd(-140, 140), sx = px - Math.cos(ang) * 700, sy = py - Math.sin(ang) * 700;
          telegraphs.push({ kind: 'line', x: sx, y: sy, ang, len: 1400, w: 30, t: 0, dur: 1.2 + i * 0.25, color: acc, onEnd: () => {
            effects.push({ k: 'bbeam', boss: null, x: sx, y: sy, ang, rot: 0, len: 1400, w: 30, life: 2.6, max: 2.6, warm: 0, dmg: e.dmg * 0.8, color: acc });
            addShake(0.2); AU.play('laser');
          } });
        }
        break;
      }
      case 'laser': {
        const n = ph2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const ang = toP + (i - (n - 1) / 2) * (ph2 ? 0.55 : 0.7);
          telegraphs.push({ kind: 'line', x: e.x, y: e.y, ang, len: 1000, w: 28, t: 0, dur: 1.05, color: acc, follow: e, onEnd: () => {
            effects.push({ k: 'blaser', x: e.x, y: e.y, ang, len: 1000, w: 28, life: 0.4, max: 0.4, color: acc, dmg: e.dmg * 1.1 });
            addShake(0.2); AU.play('laser');
          } });
        }
        break;
      }
    }
  }
  function bossDeath(e) {
    S.boss = null; S.bossKills++; $('#bossbar').hidden = true;
    S.hitstop = 0.25; addShake(1); S.flashWhite = 0.5; AU.play('boom');
    for (let i = 0; i < 6; i++) later(i * 0.12, () => { burst(e.x + rnd(-50, 50), e.y + rnd(-50, 50), e.d.accent, 30, 400, 4, 0.8); ring(e.x, e.y, 100 + i * 60, e.d.accent, 0.5, 6); AU.play('boom'); });
    for (let i = 0; i < 30; i++) { const a = rnd(TAU), r = rnd(10, 90); pickups.push(mkPick('gem', e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 20)); }
    for (let i = 0; i < 15; i++) pickups.push(mkPick('coin', e.x + rnd(-80, 80), e.y + rnd(-80, 80), 10));
    const c = mkPick('chest', e.x, e.y); c.boss = true; pickups.push(c);
    pickups.push(mkPick('heal', e.x + 30, e.y));
    banner(e.final ? '最终首领已击败' : '首领已击败', e.d.name, '#ffd36b');
    if (e.final) { S.clearT = S.t; later(3.2, () => endGame(true)); }
  }

  // ---------- 武器 ----------
  const WFIRE = {
    bolt(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const ts = nearestEnemies(P.x, P.y, st.amount, 720); if (!ts.length) { w.cd = 0.2; return; }
      for (let i = 0; i < st.amount; i++) {
        const t = ts[i % ts.length]; const a = Math.atan2(t.y - P.y, t.x - P.x) + (i >= ts.length ? rnd(-0.35, 0.35) : 0);
        projectiles.push({ k: 'bolt', wid: 'bolt', x: P.x, y: P.y - 6, vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed, r: 6 * Math.sqrt(st.area), dmg: st.dmg, pierce: st.pierce, life: st.dur || 1.8, hit: new Set(), target: w.evo ? t : null, color: w.evo ? '#ff8dff' : '#b48cff', kb: 50 });
      }
      AU.play('shoot');
    },
    blades(w, st, dt) {
      w.ang = (w.ang || 0) + dt * st.speed;
      const R = 74 * st.area, br = 14 * Math.sqrt(st.area) * (w.evo ? 1.35 : 1), n = st.amount;
      w.pos = []; w.br = br;
      for (let i = 0; i < n; i++) {
        const a = w.ang + (i * TAU) / n; const R2 = w.evo ? R * (1 + 0.32 * Math.sin(S.t * 2.6 + i * 0.9)) : R;
        const x = P.x + Math.cos(a) * R2, y = P.y + Math.sin(a) * R2; w.pos.push({ x, y, a });
        query(x, y, br, (e) => { if ((e.hit.blades || 0) <= S.t) { e.hit.blades = S.t + st.cd; hurtEnemy(e, st.dmg, 'blades', { sx: P.x, sy: P.y, kb: 90, color: '#ffcf6b' }); } });
      }
    },
    fireball(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const ts = nearestEnemies(P.x, P.y, 8, 650); if (!ts.length) { w.cd = 0.2; return; }
      for (let i = 0; i < st.amount; i++) {
        const t = pick(ts); const a = Math.atan2(t.y - P.y, t.x - P.x) + rnd(-0.08, 0.08);
        projectiles.push({ k: 'fireball', wid: 'fireball', x: P.x, y: P.y, vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed, r: 9 * Math.sqrt(st.area), dmg: st.dmg, pierce: 1, life: 2.2, hit: new Set(), boom: 58 * st.area, evo: w.evo, color: w.evo ? '#ff3b1f' : '#ff7a2e' });
      }
      AU.play('shoot');
    },
    lightning(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      let any = false;
      for (let s = 0; s < st.amount; s++) {
        const cands = nearestEnemies(P.x, P.y, 10, 520); if (!cands.length) break; any = true;
        let cur = pick(cands); const hit = new Set(); const pts = [{ x: P.x, y: P.y - 14 }]; let n = st.chain + 1; const jr = 190 * Math.sqrt(st.area);
        while (cur && n-- > 0) {
          hit.add(cur); const prev = pts[pts.length - 1]; pts.push({ x: cur.x, y: cur.y });
          hurtEnemy(cur, st.dmg, 'lightning', { sx: prev.x, sy: prev.y, kb: 40, color: '#cfe0ff' });
          if (w.evo) { const cx = cur.x, cy = cur.y; query(cx, cy, 55, (e2) => { if (e2 !== cur) hurtEnemy(e2, st.dmg * 0.5, 'lightning', { quiet: true, noFx: true }); }); flashFx(cx, cy, 70, '#fff27a', 0.2); }
          let best = null, bd = jr * jr;
          query(cur.x, cur.y, jr, (e2) => { if (hit.has(e2)) return; const d = (e2.x - cur.x) ** 2 + (e2.y - cur.y) ** 2; if (d < bd) { bd = d; best = e2; } });
          cur = best;
        }
        effects.push({ k: 'bolt', pts: jag(pts), life: 0.25, max: 0.25, color: w.evo ? '#fff27a' : '#8fb6ff' });
      }
      if (any) { AU.play('zap'); addShake(0.05); } else w.cd = 0.25;
    },
    aura(w, st, dt) {
      w.cd -= dt; w.R = 85 * st.area; w.pulse = Math.max(0, (w.pulse || 0) - dt * 3);
      if (w.cd > 0) return; w.cd = st.cd; let n = 0;
      query(P.x, P.y, w.R, (e) => { hurtEnemy(e, st.dmg, 'aura', { sx: P.x, sy: P.y, kb: w.evo ? 45 : 20, quiet: true, color: '#ffe58a' }); e.slowT = Math.max(e.slowT, 0.5); e.slowA = Math.max(e.slowA, w.evo ? 0.45 : 0.25); n++; });
      if (w.evo && n) heal(Math.min(1.5, n * 0.12));
      w.pulse = 1;
    },
    knives(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const dirs = w.evo ? 8 : 1; const base = Math.atan2(P.face.y, P.face.x);
      for (let d = 0; d < dirs; d++) {
        const a0 = base + (d * TAU) / dirs;
        for (let i = 0; i < st.amount; i++) {
          const off = i - (st.amount - 1) / 2; const a = a0 + off * 0.07;
          projectiles.push({ k: 'knife', wid: 'knives', x: P.x - Math.sin(a0) * off * 9, y: P.y + Math.cos(a0) * off * 9, vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed, r: 5, dmg: st.dmg, pierce: st.pierce, life: 0.85, hit: new Set(), color: '#e6ccff', kb: 45 });
        }
      }
      AU.play('shoot');
    },
    nova(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      effects.push({ k: 'nova', x: P.x, y: P.y, r: 0, R: 150 * st.area, life: 0.5, max: 0.5, hit: new Set(), dmg: st.dmg, evo: w.evo });
      AU.play('nova');
    },
    boomerang(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const ts = nearestEnemies(P.x, P.y, st.amount, 600);
      for (let i = 0; i < st.amount; i++) {
        const a = ts[i] ? Math.atan2(ts[i].y - P.y, ts[i].x - P.x) : Math.atan2(P.face.y, P.face.x) + (i * TAU) / st.amount;
        projectiles.push({ k: 'axe', wid: 'boomerang', x: P.x, y: P.y, vx: Math.cos(a) * st.speed, vy: Math.sin(a) * st.speed, r: 15 * Math.sqrt(st.area), dmg: st.dmg, pierce: 9999, life: w.evo ? 4.2 : 2.8, t: 0, spin: 0, color: '#ffd36b', kb: 80, evo: w.evo, bounces: w.evo ? 2 : 0 });
      }
      AU.play('shoot');
    },
    poison(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const ts = nearestEnemies(P.x, P.y, 14, 460);
      for (let i = 0; i < st.amount; i++) {
        let tx, ty; const t = ts.length ? pick(ts) : null;
        if (t) { tx = t.x + rnd(-20, 20); ty = t.y + rnd(-20, 20); } else { const a = rnd(TAU); tx = P.x + Math.cos(a) * 150; ty = P.y + Math.sin(a) * 150; }
        projectiles.push({ k: 'flask', wid: 'poison', sx: P.x, sy: P.y, tx, ty, x: P.x, y: P.y, t: 0, dur: 0.55 + i * 0.05, r: 6, dmg: st.dmg, area: st.area, pdur: st.dur, evo: w.evo, life: 2 });
      }
    },
    laser(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const t = nearestEnemies(P.x, P.y, 1, 700)[0]; const base = t ? Math.atan2(t.y - P.y, t.x - P.x) : Math.atan2(P.face.y, P.face.x);
      for (let i = 0; i < st.amount; i++) {
        const a = w.evo ? base + (i * TAU) / st.amount : base + (i - (st.amount - 1) / 2) * 0.35;
        effects.push({ k: 'laser', beams: st.amount, ang: a, rot: w.evo ? 1.7 : 0, life: st.dur, max: st.dur, w: 14 * st.area, len: 580, dmg: st.dmg, tick: 0, color: w.evo ? '#fff6a0' : '#7af7ff' });
      }
      AU.play('laser');
    },
    meteor(w, st, dt) {
      w.cd -= dt; if (w.cd > 0) return; w.cd = st.cd;
      const vis = enemiesInView();
      for (let i = 0; i < st.amount; i++) {
        let x, y; if (vis.length) { const e = pick(vis); x = e.x + rnd(-15, 15); y = e.y + rnd(-15, 15); } else { x = P.x + rnd(-260, 260); y = P.y + rnd(-200, 200); }
        const R = 85 * st.area, dmg = st.dmg;
        telegraphs.push({ kind: 'circle', x, y, r: R, t: 0, dur: 0.6 + i * 0.09, color: '#ffb347', friendly: true, meteor: true, onEnd: () => explode(x, y, R, dmg, 'meteor', '#ffb347', false, true) });
      }
    },
  };
  function jag(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]; const seg = 4;
      for (let k = 1; k < seg; k++) { const t = k / seg; const nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; const o = rnd(-14, 14); out.push({ x: lerp(a.x, b.x, t) + (nx / l) * o, y: lerp(a.y, b.y, t) + (ny / l) * o }); }
      out.push(b);
    }
    return out;
  }

  // ---------- 更新 ----------
  function update(dt) {
    S.t += dt;
    // 延迟回调
    for (let i = S.delayed.length - 1; i >= 0; i--) { const d = S.delayed[i]; d.t -= dt; if (d.t <= 0) { S.delayed.splice(i, 1); d.fn(); } }
    if (S.freeze > 0) S.freeze -= dt;
    updatePlayer(dt);
    gridBuild();
    spawner(dt);
    hazards(dt);
    for (const w of P.weapons) WFIRE[w.id](w, w.st, dt);
    updateProjectiles(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updateTelegraphs(dt);
    updateZones(dt);
    updatePickups(dt);
    updateEffects(dt);
    sweep(enemies); sweep(projectiles); sweep(ebullets); sweep(pickups); sweep(effects); sweep(zones); sweep(telegraphs);
    if (S.boss && S.boss.dead) S.boss = null;
  }
  function updatePlayer(dt) {
    const v = inputVec();
    const sp = P.speed * (S.blizzard > 0 ? 0.85 : 1) * (P.relics.berserk && P.hp < P.maxHp * 0.5 ? 1.15 : 1);
    P.vx = lerp(P.vx, v.x * sp, Math.min(1, dt * 14)); P.vy = lerp(P.vy, v.y * sp, Math.min(1, dt * 14));
    P.x += P.vx * dt; P.y += P.vy * dt;
    P.moving = Math.abs(v.x) + Math.abs(v.y) > 0.05;
    if (P.moving) { P.face.x = v.x; P.face.y = v.y; const l = Math.hypot(P.face.x, P.face.y); P.face.x /= l; P.face.y /= l; if (Math.abs(v.x) > 0.1) P.fx = v.x < 0 ? -1 : 1; }
    if (P.moving && Math.random() < dt * 14) part(P.x + rnd(-5, 5), P.y + 12, rnd(-15, 15), rnd(-20, -5), 0.4, rnd(3, 5), S.biome.speck, 3, 2);
    P.iframes -= dt; P.hurtT -= dt;
    relicTick(dt);
    S.trailT -= dt; if (S.trailT <= 0) { S.trailT = 0.25; S.trail.push({ x: P.x, y: P.y }); if (S.trail.length > 16) S.trail.shift(); }
    if (S.tstop > 0) S.tstop -= dt;
    if (S.pull) { const b = S.pull.boss; S.pull.t -= dt; if (S.pull.t <= 0 || b.dead) S.pull = null; else { const dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; P.x += (dx / d) * S.pull.str * dt; P.y += (dy / d) * S.pull.str * dt; if (Math.random() < dt * 40) part(P.x + rnd(-200, 200), P.y + rnd(-200, 200), dx / d * 200, dy / d * 200, 0.5, 2, b.d.accent, 2, 0); } }
    if (P.s.regen > 0) heal(P.s.regen * dt);
    P.anim += dt;
    skinTrail(dt);
    cam.x = lerp(cam.x, P.x, Math.min(1, dt * 8)); cam.y = lerp(cam.y, P.y, Math.min(1, dt * 8));
  }
  function relicTick(dt) {
    const R = P.relics; if (!R) return;
    P.mirrorT -= dt; P.bulwarkT -= dt;
    if (R.aegis && P.shield <= 0) { P.shieldT += dt; if (P.shieldT >= 16) { P.shieldT = 0; P.shield = 1; ring(P.x, P.y - 4, 30, '#8fb6ff', 0.4, 3); } }
    if (R.ember) { P.emberT -= dt; if (P.emberT <= 0) { P.emberT = 6; explode(P.x, P.y, 150 * (1 + P.s.area), 38 * relicPow(), 'ember', '#ff7a2e', false, true); } }
    if (R.comet) { P.cometT -= dt; if (P.cometT <= 0) { P.cometT = 8; const vis = enemiesInView(); const t = vis.length ? pick(vis) : null; const x = t ? t.x : P.x + rnd(-200, 200), y = t ? t.y : P.y + rnd(-150, 150); const Rr = 120 * (1 + P.s.area), dmg = 80 * relicPow();
      telegraphs.push({ kind: 'circle', x, y, r: Rr, t: 0, dur: 0.8, color: '#ffb347', friendly: true, meteor: true, onEnd: () => explode(x, y, Rr, dmg, 'comet', '#ffb347', false, true) }); effects.push({ k: 'fall', x, y, life: 0.8, max: 0.8 }); } }
  }
  function skinTrail(dt) {
    const fx = S.skin && SKIN_FX[S.skin.fx]; if (!fx) return;
    S.fxAcc += dt * fx.rate * (P.moving ? 1.4 : 0.8);
    while (S.fxAcc >= 1) {
      S.fxAcc -= 1;
      const ox = (fx.ox || 0) * P.fx, oy = fx.oy || -4;
      part(P.x + ox + rnd(-fx.spread, fx.spread) * 0.6, P.y + oy + rnd(-fx.spread, fx.spread) * 0.6, rnd(fx.vx[0], fx.vx[1]) - P.vx * 0.15, rnd(fx.vy[0], fx.vy[1]), rnd(fx.life[0], fx.life[1]), rnd(fx.size[0], fx.size[1]), pick(fx.cols), fx.type, 1.2, fx.grav);
    }
  }
  function hazards(dt) {
    const hz = S.biome.hazard; if (!hz) return;
    if (S.blizzard > 0) S.blizzard -= dt;
    S.hz -= dt;
    if (S.hz > 0) return;
    if (hz === 'lava') {
      S.hz = rnd(4.5, 7.5);
      const n = 2 + (S.t > 240 ? 1 : 0) + (S.t > 420 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = P.x + (i === 0 ? rnd(-40, 40) : rnd(-280, 280)), y = P.y + (i === 0 ? rnd(-40, 40) : rnd(-220, 220)), R = 66;
        telegraphs.push({ kind: 'circle', x, y, r: R, t: 0, dur: 1.3, color: '#ff5a1f', lava: true, onEnd: () => {
          if (Math.hypot(P.x - x, P.y - y) < R + P.r) hurtPlayer(12 * S.map.diff);
          query(x, y, R, (e) => hurtEnemy(e, 60 * S.hpMul, 'lava', { sx: x, sy: y, kb: 120, noCrit: true, color: '#ff7a2e' }));
          for (let k = 0; k < 26; k++) { const a = rnd(TAU), s = rnd(80, 340); part(x, y, Math.cos(a) * s, Math.sin(a) * s - 120, rnd(0.5, 1), rnd(2, 4), pick(['#ff5a1f', '#ffb347', '#ffe08a']), 1, 2, 400); }
          flashFx(x, y, R * 1.4, '#ff5a1f', 0.3); ring(x, y, R, '#ffb347', 0.3, 4); addShake(0.12); AU.play('boom');
        } });
      }
    } else if (hz === 'blizzard') {
      if (S.t < 40) { S.hz = 40 - S.t; return; }
      S.hz = rnd(60, 75); S.blizzard = 12;
      banner('暴风雪', '所有单位移速降低', '#cfe8ff'); AU.play('warn');
    }
  }
  function updateProjectiles(dt) {
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i]; if (p.dead) continue;
      if (p.k === 'flask') {
        p.t += dt; const k = Math.min(1, p.t / p.dur);
        p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k); p.h = Math.sin(k * Math.PI) * 70; p.rot = (p.rot || 0) + dt * 12;
        if (k >= 1) {
          p.dead = true; const R = 55 * p.area * (p.evo ? 1.2 : 1);
          zones.push({ k: 'poison', x: p.tx, y: p.ty, r: R, life: p.pdur, max: p.pdur, dmg: p.dmg, tick: 0, wid: 'poison', color: p.evo ? '#d36bff' : '#8dff4d' });
          burst(p.tx, p.ty, p.evo ? '#d36bff' : '#8dff4d', 14, 200, 3, 0.5); AU.play('hit');
        }
        continue;
      }
      if (p.k === 'axe') {
        p.t += dt; p.spin += dt * 18;
        if (p.t > 0.42) { const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d) * 1500 * dt; p.vy += (dy / d) * 1500 * dt; const v = Math.hypot(p.vx, p.vy), mx = 700; if (v > mx) { p.vx *= mx / v; p.vy *= mx / v; }
          if (p.t > 0.7 && d < 22) { if (p.bounces > 0) { p.bounces--; p.t = 0; const a = rnd(TAU); p.vx = Math.cos(a) * 420; p.vy = Math.sin(a) * 420; } else p.dead = true; } }
      }
      if (p.target) {
        if (p.target.dead) { const n = nearestEnemies(p.x, p.y, 1, 400)[0]; p.target = n || null; }
        if (p.target) { const want = Math.atan2(p.target.y - p.y, p.target.x - p.x); const cur = Math.atan2(p.vy, p.vx); let da = want - cur; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = cur + clamp(da, -9 * dt, 9 * dt); const v = Math.hypot(p.vx, p.vy); p.vx = Math.cos(na) * v; p.vy = Math.sin(na) * v; }
      }
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.k === 'fireball' && Math.random() < 0.7) part(p.x + rnd(-4, 4), p.y + rnd(-4, 4), rnd(-30, 30), rnd(-30, 30), 0.35, rnd(3, 6), pick(['#ff7a2e', '#ffb347', '#ff3b1f']), 1, 3);
      if (p.k === 'bolt' && Math.random() < 0.5) part(p.x, p.y, 0, 0, 0.25, 3, p.color, 1, 1);
      if (p.life <= 0) { p.dead = true; if (p.k === 'fireball') explode(p.x, p.y, p.boom, p.dmg, 'fireball', p.color, p.evo); continue; }
      query(p.x, p.y, p.r, (e) => {
        if (p.k === 'axe') { if ((e.hit.boomerang || 0) > S.t) return; e.hit.boomerang = S.t + 0.3; hurtEnemy(e, p.dmg, 'boomerang', { sx: p.x, sy: p.y, kb: p.kb, color: '#ffd36b' }); return; }
        if (p.hit.has(e)) return;
        if (p.k === 'fireball') { p.dead = true; explode(p.x, p.y, p.boom, p.dmg, 'fireball', p.color, p.evo); return false; }
        p.hit.add(e); hurtEnemy(e, p.dmg, p.wid, { sx: p.x - p.vx, sy: p.y - p.vy, kb: p.kb, color: p.color });
        p.pierce--; if (p.pierce <= 0) { p.dead = true; return false; }
      });
    }
  }
  // ---------- 弹幕格挡 ----------
  // 旋刃、回旋战斧、冰环波前、神圣庇护所可以挡下敌方弹幕；首领的重弹（半径 ≥ 7）每发只有一次 50% 的格挡判定。
  // 弹幕命中身体时，按护甲每点 4%（上限 28%）几率格挡。
  const blockers = [];
  function collectBlockers() {
    blockers.length = 0;
    for (const w of P.weapons) {
      if (w.id === 'blades' && w.pos) for (const b of w.pos) blockers.push({ k: 0, x: b.x, y: b.y, r: w.br + 2 });
      else if (w.id === 'aura' && w.evo && w.R) blockers.push({ k: 2, x: P.x, y: P.y, r: w.R });
    }
    for (const p of projectiles) if (p.k === 'axe') blockers.push({ k: 0, x: p.x, y: p.y, r: p.r + 2 });
    for (const f of effects) if (f.k === 'nova' && f.r > 8) blockers.push({ k: 1, x: f.x, y: f.y, r: f.r });
  }
  function blockFx(b, color, strong) {
    b.dead = true; S.blocks++;
    if (P.relics.parry) { const t = nearestEnemies(b.x, b.y, 1, 600)[0]; const a = t ? Math.atan2(t.y - b.y, t.x - b.x) : Math.atan2(-b.vy, -b.vx); projectiles.push({ k: 'bolt', wid: 'parry', x: b.x, y: b.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 6, dmg: 30 * relicPow(), pierce: 3, life: 1.4, hit: new Set(), target: t || null, color: '#cfe0ff', kb: 60 }); }
    burst(b.x, b.y, '#ffffff', strong ? 10 : 6, strong ? 260 : 190, 2, 0.22, 2);
    burst(b.x, b.y, color || b.color, 5, 120, 2.5, 0.3);
    flashFx(b.x, b.y, strong ? 34 : 22, '#ffffff', 0.12);
    AU.play('block');
  }
  function tryWeaponBlock(b) {
    for (const k of blockers) {
      const dx = b.x - k.x, dy = b.y - k.y, d2 = dx * dx + dy * dy;
      let hit;
      if (k.k === 0) hit = d2 < (k.r + b.r) ** 2;
      else if (k.k === 1) { const d = Math.sqrt(d2); hit = Math.abs(d - k.r) < 12 + b.r; }
      else hit = d2 < k.r * k.r;
      if (!hit) continue;
      if (b.r >= 7) { if (b.rolled) return false; b.rolled = true; if (Math.random() < 0.5) return false; }
      blockFx(b, k.k === 1 ? '#bff4ff' : k.k === 2 ? '#ffe58a' : '#ffcf6b', b.r >= 7);
      return true;
    }
    return false;
  }
  function updateBullets(dt) {
    collectBlockers();
    for (const b of ebullets) {
      if (S.freeze > 0) { b.life -= dt * 0.2; continue; }
      if (b.wait > 0) b.wait -= dt; else { b.x += b.vx * dt; b.y += b.vy * dt; } b.life -= dt; if (b.life <= 0) { b.dead = true; continue; }
      if (blockers.length && tryWeaponBlock(b)) continue;
      const dx = b.x - P.x, dy = b.y - P.y;
      if (dx * dx + dy * dy < (b.r + P.r - 3) ** 2) {
        if (P.iframes <= 0 && Math.random() < Math.min(P.relics.parry ? 0.38 : 0.28, P.s.armor * 0.04 + (P.relics.parry ? 0.1 : 0))) {
          blockFx(b, '#cfd8ee', true); ring(P.x, P.y - 4, 26, '#cfd8ee', 0.25, 2); dmgText(P.x, P.y - 22, '格挡', false, '#cfe0ff'); P.iframes = 0.15; continue;
        }
        b.dead = true; hurtPlayer(b.dmg); burst(b.x, b.y, b.color, 6, 120, 2, 0.3);
      }
    }
  }
  function updateTelegraphs(dt) {
    for (const t of telegraphs) {
      t.t += dt;
      if (t.follow) { if (t.follow.dead) { t.dead = true; continue; } if (t.t < t.dur) { t.x = t.follow.x; t.y = t.follow.y; } }
      if (t.lava && Math.random() < 0.3) part(t.x + rnd(-t.r, t.r) * 0.7, t.y + rnd(-t.r, t.r) * 0.7, 0, rnd(-60, -20), 0.6, rnd(2, 3), '#ff7a2e', 1, 1);
      if (t.t >= t.dur) { t.dead = true; if (t.onEnd) t.onEnd(); }
    }
  }
  function updateZones(dt) {
    for (const z of zones) {
      z.life -= dt; if (z.life <= 0) { z.dead = true; continue; }
      if (Math.random() < 0.4) part(z.x + rnd(-z.r, z.r) * 0.7, z.y + rnd(-z.r, z.r) * 0.7, 0, rnd(-40, -10), 0.7, rnd(2, 4), z.color, 1, 1);
      z.tick -= dt; if (z.tick > 0) continue; z.tick = 0.3;
      query(z.x, z.y, z.r, (e) => { hurtEnemy(e, z.dmg, z.wid, { quiet: true, noFx: true, noCrit: z.k === 'fire' }); if (z.k === 'poison') { e.slowT = Math.max(e.slowT, 0.4); e.slowA = Math.max(e.slowA, 0.25); } });
    }
  }
  function updatePickups(dt) {
    const mr = P.magnetR;
    for (const p of pickups) {
      p.bob += dt * 4;
      const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (!p.mag && d < mr && p.k !== 'chest') p.mag = true;
      if (p.k === 'chest' && d < 60) p.mag = true;
      if (p.mag) { p.sp = Math.min(1100, p.sp + 2200 * dt); p.x += (dx / d) * p.sp * dt; p.y += (dy / d) * p.sp * dt; }
      else { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.02, dt); p.vy *= Math.pow(0.02, dt); }
      if (d < P.r + 10) collect(p);
    }
  }
  function updateEffects(dt) {
    for (const f of effects) {
      f.life -= dt; if (f.life <= 0) { f.dead = true; continue; }
      if (f.k === 'ring') f.r = f.R * (1 - Math.pow(f.life / f.max, 2));
      else if (f.k === 'nova') {
        f.x = P.x; f.y = P.y; const k = 1 - f.life / f.max; f.r = f.R * (1 - Math.pow(1 - k, 3));
        query(f.x, f.y, f.r, (e) => {
          if (f.hit.has(e)) return; f.hit.add(e);
          hurtEnemy(e, f.dmg, 'nova', { sx: f.x, sy: f.y, kb: 70, color: '#bff4ff' });
          if (f.evo) { if (!e.boss) e.frz = Math.max(e.frz, 2.5); } else { e.slowT = Math.max(e.slowT, 2); e.slowA = Math.max(e.slowA, 0.5); if (!e.boss && Math.random() < 0.12) e.frz = 1.2; }
        });
      } else if (f.k === 'laser') {
        f.ang += f.rot * dt; f.tick -= dt;
        if (f.tick <= 0) {
          f.tick = 0.08; const x2 = P.x + Math.cos(f.ang) * f.len, y2 = P.y + Math.sin(f.ang) * f.len;
          for (const e of enemies) { if (e.dead) continue; const rr = f.w / 2 + e.r; if (segDist2(e.x, e.y, P.x, P.y, x2, y2) < rr * rr) hurtEnemy(e, f.dmg, 'laser', { quiet: true, noFx: Math.random() < 0.6, color: f.color }); }
        }
      } else if (f.k === 'blaser') {
        const x2 = f.x + Math.cos(f.ang) * f.len, y2 = f.y + Math.sin(f.ang) * f.len; const rr = f.w / 2 + P.r - 4;
        if (segDist2(P.x, P.y, f.x, f.y, x2, y2) < rr * rr) hurtPlayer(f.dmg);
      } else if (f.k === 'bbeam') {
        if (f.boss) { if (f.boss.dead) { f.life = 0; f.dead = true; continue; } f.x = f.boss.x; f.y = f.boss.y; }
        if (f.track) { const want = Math.atan2(P.y - f.y, P.x - f.x); let da = want - f.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; f.ang += clamp(da, -f.track * dt, f.track * dt); }
        f.ang += f.rot * dt;
        if (f.max - f.life > f.warm) {
          const x2 = f.x + Math.cos(f.ang) * f.len, y2 = f.y + Math.sin(f.ang) * f.len; const rr = f.w / 2 + P.r - 4;
          if (segDist2(P.x, P.y, f.x, f.y, x2, y2) < rr * rr) hurtPlayer(f.dmg);
          if (Math.random() < 0.5) { const u = Math.random(); part(f.x + Math.cos(f.ang) * f.len * u, f.y + Math.sin(f.ang) * f.len * u, rnd(-60, 60), rnd(-60, 60), 0.3, rnd(2, 4), f.color, 1, 3); }
        }
      } else if (f.k === 'hole') {
        const k = 1 - f.life / f.max; const R = f.R * Math.min(1, k * 3);
        const dx = f.x - P.x, dy = f.y - P.y, d = Math.hypot(dx, dy) || 1;
        if (d < 520) { const s = f.str * (1 - d / 600) * Math.min(1, k * 3); P.x += (dx / d) * s * dt; P.y += (dy / d) * s * dt; }
        if (d < 34) hurtPlayer(f.dmg * 0.4);
        query(f.x, f.y, R * 1.6, (e) => { if (e.boss) return; const ex = f.x - e.x, ey = f.y - e.y, ed = Math.hypot(ex, ey) || 1; e.x += (ex / ed) * 160 * dt; e.y += (ey / ed) * 160 * dt; });
        if (Math.random() < 0.9) { const a = rnd(TAU), rr = R * rnd(0.8, 1.6); part(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr, -Math.cos(a) * 200 + Math.sin(a) * 140, -Math.sin(a) * 200 - Math.cos(a) * 140, 0.5, rnd(2, 4), pick(['#8a3dff', '#d36bff', '#ffb347']), 1, 1); }
        if (f.life - dt <= 0) {
          if (d < f.R + P.r) hurtPlayer(f.dmg);
          query(f.x, f.y, f.R, (e) => { if (!e.boss) hurtEnemy(e, 99999, 'void', { noCrit: true, quiet: true }); });
          flashFx(f.x, f.y, f.R * 1.6, '#d36bff', 0.4); ring(f.x, f.y, f.R, '#d36bff', 0.5, 8); burst(f.x, f.y, '#d36bff', 50, 500, 4, 0.8); addShake(0.6); AU.play('boom'); S.flashWhite = 0.2;
        }
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt;
      if (p.life <= 0) { particles[i] = particles[particles.length - 1]; particles.pop(); continue; }
      const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.life -= dt; t.y += t.vy * dt; t.vy *= Math.pow(0.05, dt); if (t.life <= 0) texts.splice(i, 1); }
  }

  // ---------- 渲染 ----------
  function render(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    S.shake = Math.max(0, S.shake - dt * 1.8);
    const sh = S.shake * S.shake * 16;
    const shx = rnd(-sh, sh), shy = rnd(-sh, sh);
    ctx.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * (W / 2 - (cam.x + shx) * Z), DPR * (H / 2 - (cam.y + shy) * Z));
    const x0 = cam.x - VW / 2 - 40, x1 = cam.x + VW / 2 + 40, y0 = cam.y - VH / 2 - 40, y1 = cam.y + VH / 2 + 40;
    const inView = (x, y, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;

    // 地面
    const TS = 256;
    for (let tx = Math.floor(x0 / TS); tx * TS < x1; tx++) for (let ty = Math.floor(y0 / TS); ty * TS < y1; ty++) ctx.drawImage(ground, tx * TS, ty * TS, TS + 0.5, TS + 0.5);
    // 装饰
    const DG = 210;
    for (let cx = Math.floor((x0 - 80) / DG); cx * DG < x1 + 80; cx++) for (let cy = Math.floor((y0 - 80) / DG); cy * DG < y1 + 80; cy++) {
      const h = hash2(cx, cy); if (h > 0.42) continue;
      const s = decor[Math.floor(hash2(cx + 11, cy - 7) * decor.length)];
      const x = cx * DG + hash2(cx - 3, cy + 5) * 160, y = cy * DG + hash2(cx + 9, cy + 2) * 160;
      ctx.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h);
    }
    // 毒池 / 火海
    for (const z of zones) {
      const a = Math.min(1, z.life / 0.4) * Math.min(1, (z.max - z.life) / 0.15 + 0.2);
      ctx.globalAlpha = 0.28 * a; ctx.fillStyle = z.color; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = z.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.92 + Math.sin(S.t * 6) * 0.04), 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 预警
    for (const t of telegraphs) {
      const k = clamp(t.t / t.dur, 0, 1);
      if (t.kind === 'circle') {
        ctx.globalAlpha = 0.15 + 0.1 * Math.sin(S.t * 20); ctx.fillStyle = t.color; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * k, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.9; ctx.strokeStyle = t.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, TAU); ctx.stroke();
        if (t.meteor) {
          const mx = t.x - 260 * (1 - k), my = t.y - 420 * (1 - k);
          ctx.globalCompositeOperation = 'lighter';
          glow(mx, my, 40, '#ffb347', 0.9); glow(mx, my, 16, '#fff3c4', 1);
          for (let q = 1; q < 6; q++) glow(mx + 26 * q * 0.6, my + 42 * q * 0.6, 22 - q * 3, '#ff7a2e', 0.5 - q * 0.08);
          ctx.globalCompositeOperation = 'source-over';
        }
      } else {
        ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.ang);
        ctx.globalAlpha = 0.14 + 0.08 * Math.sin(S.t * 24); ctx.fillStyle = t.color; ctx.fillRect(0, -t.w / 2, t.len, t.w);
        ctx.globalAlpha = 0.45; ctx.fillRect(0, -t.w / 2 * k, t.len, t.w * k);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    // 掉落物
    ctx.globalCompositeOperation = 'lighter';
    const gemCol = ['#4fa8ff', '#5dff7a', '#ff3b5c', '#ffd36b'];
    for (const p of pickups) {
      if (!inView(p.x, p.y, 20)) continue;
      const y = p.y + Math.sin(p.bob) * 2;
      if (p.k === 'gem') glow(p.x, y, 12 + p.tier * 3, gemCol[p.tier], 0.55);
      else if (p.k === 'chest') glow(p.x, y, 50, '#ffd36b', 0.5 + Math.sin(S.t * 5) * 0.2);
      else glow(p.x, y, 20, p.k === 'coin' ? '#ffd36b' : p.k === 'heal' ? '#ff5d7a' : p.k === 'bomb' ? '#ffffff' : '#6be4ff', 0.5);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of pickups) {
      if (!inView(p.x, p.y, 20)) continue;
      const y = p.y + Math.sin(p.bob) * 2;
      drawPickup(p, p.x, y, gemCol);
    }
    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath();
    for (const e of enemies) { if (!inView(e.x, e.y, e.r)) continue; ctx.moveTo(e.x + e.r * 0.9, e.y + e.r * 0.8); ctx.ellipse(e.x, e.y + e.r * 0.8, e.r * 0.9, e.r * 0.32, 0, 0, TAU); }
    ctx.fill();
    // 光环（在敌人下方）
    for (const w of P.weapons) if (w.id === 'aura' && w.R) {
      const pul = w.pulse || 0; const col = w.evo ? '#fff3a0' : '#ffe58a';
      const gr = ctx.createRadialGradient(P.x, P.y, w.R * 0.2, P.x, P.y, w.R);
      gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.75, rgba(col, 0.08 + pul * 0.06)); gr.addColorStop(1, rgba(col, 0.28 + pul * 0.2));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(P.x, P.y, w.R, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(col, 0.5); ctx.lineWidth = 1.5; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -S.t * 30; ctx.beginPath(); ctx.arc(P.x, P.y, w.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    // 敌人
    for (const e of enemies) {
      if (!inView(e.x, e.y, e.r * 2)) continue;
      const spr = e.sprite; const scale = e.elite ? 1.6 : 1;
      const wob = Math.sin(S.t * 10 + e.wob) * 0.06;
      const sq = e.squash;
      const sx = scale * (1 + sq) * (1 + wob), sy = scale * (1 - sq * 0.6) * (1 - wob);
      const spawnA = e.spawnT > 0 ? 1 - e.spawnT / (e.boss ? 1 : 0.25) : 1;
      let shk = 0; if ((e.st === 1 && e.d.charge) || e.fuse || (e.boss && e.act && e.act.k === 'charge' && e.act.t < 0.8)) shk = rnd(-2, 2);
      ctx.save(); ctx.translate(e.x + shk, e.y + (e.d.ghost ? Math.sin(S.t * 3 + e.wob) * 3 : 0)); ctx.scale(sx * e.fx, sy);
      ctx.globalAlpha = clamp(spawnA, 0, 1) * (e.d.ghost ? 0.85 : 1);
      if (e.elite || e.boss) { ctx.globalCompositeOperation = 'lighter'; glow(0, 0, e.r / scale * 2.2, e.boss ? e.d.accent : e.affCol || '#ffd36b', 0.35 + Math.sin(S.t * 4) * 0.1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = clamp(spawnA, 0, 1); }
      const sz = spr.size;
      ctx.drawImage(e.flash > 0 ? spr.f : spr.c, -sz / 2, -sz / 2, sz, sz);
      if (e.frz > 0) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#9feaff'; ctx.beginPath(); ctx.arc(0, 0, e.r / scale * 1.05, 0, TAU); ctx.fill(); }
      else if (e.slowA > 0) { ctx.globalAlpha = 0.22; ctx.fillStyle = '#7ae8ff'; ctx.beginPath(); ctx.arc(0, 0, e.r / scale, 0, TAU); ctx.fill(); }
      if (e.fuse) { ctx.globalAlpha = Math.sin(S.t * 40) > 0 ? 0.6 : 0; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, e.r, 0, TAU); ctx.fill(); }
      ctx.restore();
      if (e.d.abyss) { ctx.globalAlpha = 1; ABYSS.overlay(ctx, e, S.t, P); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      if (e.affName) { ctx.font = '700 11px ' + "'Noto Sans SC', sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(e.affName, e.x + 1, e.y - e.r - 15); ctx.fillStyle = e.affCol; ctx.fillText(e.affName, e.x, e.y - e.r - 16); }
      if (e.elite && e.hp < e.maxHp) { const w = e.r * 2; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - w / 2, e.y - e.r - 12, w, 4); ctx.fillStyle = '#ffd36b'; ctx.fillRect(e.x - w / 2, e.y - e.r - 12, w * (e.hp / e.maxHp), 4); }
    }
    ctx.globalAlpha = 1;
    if (S.mut && S.mut.id === 'ring') drawFireRing(S.mut);
    // 玩家
    const blink = P.iframes > 0 && Math.sin(S.t * 40) > 0;
    ctx.globalAlpha = blink ? 0.45 : 1;
    drawHero(ctx, S.skin, P.x, P.y, P.anim, P.fx, P.moving, 1.08);
    if (P.shield > 0) { ctx.globalCompositeOperation = 'lighter'; glow(P.x, P.y - 4, 34, '#8fb6ff', 0.25 + 0.1 * Math.sin(S.t * 5)); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(180,210,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.x, P.y - 4, 22, 0, TAU); ctx.stroke(); }
    if (P.hurtT > 0) { ctx.globalCompositeOperation = 'lighter'; glow(P.x, P.y - 4, 30, '#ff3b5c', P.hurtT * 2); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
    { const w = 34; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(P.x - w / 2 - 1, P.y + 18, w + 2, 5); ctx.fillStyle = P.hp / P.maxHp < 0.3 ? '#ff3b5c' : '#5dff7a'; ctx.fillRect(P.x - w / 2, P.y + 19, w * clamp(P.hp / P.maxHp, 0, 1), 3); }

    // 发光层：弹道、旋刃、特效
    ctx.globalCompositeOperation = 'lighter';
    for (const w of P.weapons) if (w.id === 'blades' && w.pos) {
      for (const b of w.pos) {
        glow(b.x, b.y, w.br * 2.4, w.evo ? '#ff9a3d' : '#ffcf6b', 0.55);
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + S.t * 14); ctx.globalAlpha = 1; ctx.fillStyle = w.evo ? '#ffe0b0' : '#fff3c4';
        ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4; ctx.lineTo(Math.cos(a) * w.br, Math.sin(a) * w.br); ctx.lineTo(Math.cos(a + 0.4) * w.br * 0.3, Math.sin(a + 0.4) * w.br * 0.3); } ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
    for (const z of zones) if (z.k === 'fire') glow(z.x, z.y, z.r * 1.2, '#ff5a1f', 0.25 * Math.min(1, z.life));
    for (const p of projectiles) {
      if (!inView(p.x, p.y, 30)) continue;
      ctx.globalAlpha = 1;
      if (p.k === 'bolt') {
        glow(p.x, p.y, p.r * 3.2, p.color, 0.8);
        ctx.strokeStyle = p.color; ctx.lineWidth = p.r * 0.9; ctx.lineCap = 'round'; const l = 0.035; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(p.x - p.vx * l, p.y - p.vy * l); ctx.lineTo(p.x, p.y); ctx.stroke();
        glow(p.x, p.y, p.r * 1.2, '#ffffff', 1);
      } else if (p.k === 'knife') {
        const a = Math.atan2(p.vy, p.vx); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a);
        ctx.globalAlpha = 0.35; ctx.fillStyle = '#c58bff'; ctx.fillRect(-26, -2, 26, 4);
        ctx.globalAlpha = 1; ctx.fillStyle = '#f4ecff'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-8, 0); ctx.lineTo(-4, 3.5); ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (p.k === 'fireball') {
        glow(p.x, p.y, p.r * 3.5, p.color, 0.85); glow(p.x, p.y, p.r * 1.4, '#fff3c4', 1);
      } else if (p.k === 'axe') {
        glow(p.x, p.y, p.r * 2.2, p.evo ? '#7af7ff' : '#ffd36b', 0.45);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-2, -p.r, 4, p.r * 2);
        ctx.fillStyle = p.evo ? '#cff8ff' : '#e8e2d0'; ctx.beginPath(); ctx.moveTo(2, -p.r); ctx.quadraticCurveTo(p.r * 1.1, -p.r * 0.6, p.r * 0.9, 0); ctx.quadraticCurveTo(p.r * 0.6, -p.r * 0.3, 2, -p.r * 0.3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-2, p.r); ctx.quadraticCurveTo(-p.r * 1.1, p.r * 0.6, -p.r * 0.9, 0); ctx.quadraticCurveTo(-p.r * 0.6, p.r * 0.3, -2, p.r * 0.3); ctx.fill();
        ctx.restore(); ctx.globalCompositeOperation = 'lighter';
      } else if (p.k === 'flask') {
        const y = p.y - p.h;
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6, 2.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); ctx.fillStyle = p.evo ? '#d36bff' : '#8dff4d'; ctx.beginPath(); ctx.arc(0, 2, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#d8f0ff'; ctx.fillRect(-2, -7, 4, 5); ctx.restore();
        ctx.globalCompositeOperation = 'lighter'; glow(p.x, y, 14, p.evo ? '#d36bff' : '#8dff4d', 0.5);
      }
    }
    for (const f of effects) {
      const k = f.life / f.max;
      if (f.k === 'ring') { ctx.globalAlpha = k; ctx.strokeStyle = f.color; ctx.lineWidth = f.w * k + 0.5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke(); }
      else if (f.k === 'flash') glow(f.x, f.y, f.R, f.color, k * 0.8);
      else if (f.k === 'bolt') {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const [lw, col, a] of [[9, f.color, 0.25], [4, f.color, 0.7], [1.6, '#ffffff', 1]]) { ctx.globalAlpha = a * k; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); f.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
        for (let i = 1; i < f.pts.length; i += 4) glow(f.pts[i].x, f.pts[i].y, 22, f.color, 0.4 * k);
      } else if (f.k === 'fall') {
        const k = 1 - f.life / f.max; const sx = f.x + 260 * (1 - k), sy = f.y - 420 * (1 - k);
        glow(sx, sy, 22, '#ffb347', 0.8); glow(sx, sy, 10, '#ffffff', 0.9);
        ctx.globalAlpha = 0.6; ctx.strokeStyle = '#ff7a2e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 70, sy - 110); ctx.stroke(); ctx.globalAlpha = 1;
      } else if (f.k === 'nova') {
        const col = f.evo ? '#dff8ff' : '#7ae8ff';
        ctx.globalAlpha = k * 0.9; ctx.strokeStyle = col; ctx.lineWidth = 10 * k + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke();
        ctx.globalAlpha = k * 0.15; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
        for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + S.t; glow(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r, 10, '#ffffff', k * 0.7); }
      } else if (f.k === 'laser') {
        const fade = Math.min(1, f.life / 0.12) * Math.min(1, (f.max - f.life) / 0.06);
        // 多束时射线变细、光晕变淡，避免满屏白光遮住敌人和弹幕
        const beams = f.beams || 1; const multi = beams > 1;
        const width = multi ? Math.min(f.w, 6) : f.w;
        ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(f.ang);
        if (multi) ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = (multi ? 0.14 : 0.35) * fade; ctx.fillStyle = f.color; ctx.fillRect(0, -f.w, f.len, f.w * 2);
        ctx.globalAlpha = (multi ? 0.5 : 0.8) * fade; ctx.fillRect(0, -width / 2, f.len, width);
        ctx.globalAlpha = (multi ? 0.65 : 1) * fade; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -width / 5, f.len, width / 2.5);
        ctx.restore(); glow(P.x, P.y, width * 3, f.color, 0.8 * fade / beams);
      } else if (f.k === 'bbeam') {
        const warm = f.max - f.life < f.warm; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
        if (warm) { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(S.t * 30); ctx.fillStyle = f.color; ctx.fillRect(0, -2, f.len, 4); }
        else { const fl = 0.85 + 0.15 * Math.sin(S.t * 40); const kk = Math.min(1, f.life * 3); ctx.globalAlpha = 0.45 * kk; ctx.fillStyle = f.color; ctx.fillRect(0, -f.w * fl, f.len, f.w * 2 * fl); ctx.globalAlpha = kk; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -f.w / 3, f.len, f.w / 1.5); }
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.k === 'hole') {
        const k = 1 - f.life / f.max; const R = f.R * Math.min(1, k * 3);
        glow(f.x, f.y, R * 2.2, '#8a3dff', 0.5); ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1; ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.arc(f.x, f.y, R * 0.55, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#d36bff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, R * 0.55, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(S.t * 10); ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(f.x, f.y, f.R, S.t * 2, S.t * 2 + TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      } else if (f.k === 'spike') {
        const k = f.life / f.max; const h = 46 * Math.min(1, (1 - k) * 4);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 2);
        ctx.fillStyle = '#4a1a5a'; ctx.strokeStyle = '#d36bff'; ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(f.x + i * 14 - 8, f.y + 6); ctx.quadraticCurveTo(f.x + i * 16, f.y - h * 0.5, f.x + i * 10, f.y - h * (i ? 0.7 : 1)); ctx.lineTo(f.x + i * 14 + 8, f.y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      } else if (f.k === 'blaser') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
        ctx.globalAlpha = 0.5 * k; ctx.fillStyle = f.color; ctx.fillRect(0, -f.w, f.len, f.w * 2);
        ctx.globalAlpha = k; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -f.w / 3, f.len, f.w / 1.5); ctx.restore();
      }
    }
    // 敌方子弹
    for (const b of ebullets) { if (!inView(b.x, b.y, 10)) continue; glow(b.x, b.y, b.r * 3, b.color, b.wait > 0 ? 0.35 + 0.3 * Math.sin(S.t * 20) : 0.75); }
    for (const b of ebullets) { if (!b.sword || !inView(b.x, b.y, 20)) continue; const a = Math.atan2(b.vy, b.vx); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(8, -4); ctx.lineTo(-14, -3); ctx.lineTo(-14, 3); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7ae8ff'; ctx.fillRect(-18, -7, 4, 14); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); for (const b of ebullets) { if (!inView(b.x, b.y, 10)) continue; ctx.moveTo(b.x + b.r * 0.6, b.y); ctx.arc(b.x, b.y, b.r * 0.6, 0, TAU); } ctx.fill();
    // 粒子
    for (const p of particles) {
      if (!inView(p.x, p.y, 20)) continue;
      const k = p.life / p.max;
      if (p.type === 3) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k * 0.5; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.5 - k * 0.5), 0, TAU); ctx.fill(); }
      else if (p.type === 4) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 2) * 0.9; ctx.fillStyle = p.color; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 5 + p.size); ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(p.life * 6))); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      else if (p.type === 5) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * (0.6 + 0.4 * Math.sin(p.life * 20)); glow(p.x, p.y, p.size * 2.4, p.color, k * 0.6); ctx.globalAlpha = k; ctx.fillStyle = '#ffffff'; const r = p.size * (0.6 + 0.6 * k); ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r * 0.22, p.y - r * 0.22); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x + r * 0.22, p.y + r * 0.22); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r * 0.22, p.y + r * 0.22); ctx.lineTo(p.x - r, p.y); ctx.lineTo(p.x - r * 0.22, p.y - r * 0.22); ctx.closePath(); ctx.fill(); }
      else if (p.type === 2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke(); }
      else { ctx.globalCompositeOperation = 'lighter'; glow(p.x, p.y, p.size * 2.2, p.color, k); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // 伤害数字
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const t of texts) {
      const k = t.life / t.max; const pop = t.crit ? 1 + Math.max(0, (k - 0.75) * 3) : 1;
      ctx.globalAlpha = Math.min(1, k * 2.5);
      ctx.font = (t.crit ? '700 ' : '600 ') + Math.round((t.crit ? 20 : 14) * pop) + 'px "Chakra Petch", monospace';
      ctx.fillStyle = 'rgba(10,6,16,0.8)'; ctx.fillText(t.v, t.x + 1.5, t.y + 1.5);
      ctx.fillStyle = t.color; ctx.fillText(t.v, t.x, t.y);
    }
    ctx.globalAlpha = 1;

    // 屏幕空间
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawAmbient(dt);
    if (S.blizzard > 0) { ctx.fillStyle = 'rgba(220,240,255,' + 0.12 * Math.min(1, S.blizzard / 2, (12 - S.blizzard) / 2 + 0.01) + ')'; ctx.fillRect(0, 0, W, H); }
    if (S.freeze > 0) { ctx.fillStyle = 'rgba(122,232,255,0.09)'; ctx.fillRect(0, 0, W, H); }
    if (S.mut) drawMutOverlay(S.mut);
    if (S.tstop > 0) { const k = Math.min(1, S.tstop * 2); ctx.fillStyle = 'rgba(200,200,230,' + 0.18 * k + ')'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; const cx = W / 2, cy = H / 2, rr = Math.min(W, H) * 0.42; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr * 0.92, cy + Math.sin(a) * rr * 0.92); ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.drawImage(vignette, 0, 0, W, H);
    const low = P.hp / P.maxHp;
    if (low < 0.3) { ctx.globalAlpha = (0.3 - low) * 2 * (0.6 + 0.4 * Math.sin(S.t * 6)); ctx.fillStyle = '#ff1f3d'; drawEdge(); ctx.globalAlpha = 1; }
    if (S.flashRed > 0) { S.flashRed -= dt; ctx.globalAlpha = S.flashRed; ctx.fillStyle = '#ff1f3d'; drawEdge(); ctx.globalAlpha = 1; }
    if (S.flashWhite > 0) { S.flashWhite -= dt; ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, S.flashWhite) + ')'; ctx.fillRect(0, 0, W, H); }
    if (joy.active) {
      ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 50, 0, TAU); ctx.stroke();
      const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), m = Math.min(d, 50);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(joy.ox + (d ? (dx / d) * m : 0), joy.oy + (d ? (dy / d) * m : 0), 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    // 首领方向指示
    if (S.boss && !S.boss.dead) {
      const b = S.boss; const sx = (b.x - cam.x) * Z + W / 2, sy = (b.y - cam.y) * Z + H / 2;
      if (sx < 0 || sx > W || sy < 0 || sy > H) {
        const a = Math.atan2(sy - H / 2, sx - W / 2); const px = clamp(sx, 30, W - 30), py = clamp(sy, 90, H - 30);
        ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = b.d.accent; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 8);
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
      }
    }
  }
  function drawMutOverlay(M) {
    const d = MUTS[M.id]; const fade = Math.min(1, M.t / 1.5, (M.dur - M.t) / 1.5);
    if (M.id === 'fog') {
      const cx = W / 2, cy = H / 2, r0 = 70 * Z, r1 = 260 * Z;
      const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1); g.addColorStop(0, 'rgba(12,8,22,0)'); g.addColorStop(1, 'rgba(12,8,22,' + 0.93 * fade + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      return;
    }
    ctx.globalAlpha = fade * 0.08; ctx.fillStyle = d.tint; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = fade * (0.3 + 0.12 * Math.sin(S.t * 3)); ctx.fillStyle = d.tint; drawEdge(); ctx.globalAlpha = 1;
    if (M.id === 'bloodmoon') {
      ctx.globalCompositeOperation = 'lighter'; const mx = W * 0.82, my = H * 0.16, mr = Math.min(W, H) * 0.07;
      glow(mx, my, mr * 4, '#ff1f3d', 0.45 * fade); ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = fade; ctx.fillStyle = '#c4122c'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(80,0,10,0.5)'; ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.25, 0, TAU); ctx.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.18, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  function drawFireRing(M) {
    const inView = (x, y, m) => Math.abs(x - cam.x) < VW / 2 + m && Math.abs(y - cam.y) < VH / 2 + m;
    ctx.save();
    // 环外压暗
    ctx.beginPath(); ctx.rect(cam.x - VW, cam.y - VH, VW * 2, VH * 2); ctx.arc(M.x, M.y, M.R, 0, TAU, true); ctx.fillStyle = 'rgba(60,8,4,0.35)'; ctx.fill('evenodd');
    ctx.globalCompositeOperation = 'lighter';
    const n = Math.round(M.R / 7);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, fl = 10 + 8 * Math.abs(Math.sin(S.t * 7 + i * 1.7));
      const x = M.x + Math.cos(a) * M.R, y = M.y + Math.sin(a) * M.R;
      if (!inView(x, y, 30)) continue;
      glow(x, y - fl * 0.4, fl * 1.6, i % 3 ? '#ff5a1f' : '#ffb347', 0.55);
    }
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(M.x, M.y, M.R, 0, TAU); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawEdge() {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) / 2);
    g.addColorStop(0, 'rgba(255,31,61,0)'); g.addColorStop(1, ctx.fillStyle); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function drawPickup(p, x, y, gemCol) {
    ctx.globalAlpha = 1;
    if (p.k === 'gem') {
      const s = 4 + p.tier * 1.5; ctx.fillStyle = gemCol[p.tier];
      ctx.beginPath(); ctx.moveTo(x, y - s * 1.4); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 1.4); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(x, y - s * 1.4); ctx.lineTo(x + s * 0.5, y - s * 0.3); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    } else if (p.k === 'coin') {
      const sx = Math.abs(Math.cos(p.bob * 0.8)); ctx.fillStyle = '#ffb81c'; ctx.beginPath(); ctx.ellipse(x, y, 6 * sx + 1, 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff0a0'; ctx.beginPath(); ctx.ellipse(x, y, 3.5 * sx + 0.5, 3.5, 0, 0, TAU); ctx.fill();
    } else if (p.k === 'heal') {
      ctx.fillStyle = '#c8553a'; ctx.beginPath(); ctx.ellipse(x - 2, y, 8, 6, -0.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x + 3, y - 1.5, 7, 3); ctx.beginPath(); ctx.arc(x + 10, y - 2, 2.2, 0, TAU); ctx.arc(x + 10, y + 2, 2.2, 0, TAU); ctx.fill();
    } else if (p.k === 'magnet') {
      ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 7, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#ff3b5c'; ctx.fillRect(x - 9, y, 4, 6); ctx.fillRect(x + 5, y, 4, 6); ctx.fillStyle = '#e8eefc'; ctx.fillRect(x - 9, y + 4, 4, 3); ctx.fillRect(x + 5, y + 4, 4, 3);
    } else if (p.k === 'bomb') {
      ctx.fillStyle = '#1a1424'; ctx.beginPath(); ctx.arc(x, y + 1, 7.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 3, y - 5); ctx.lineTo(x + 7, y - 10); ctx.stroke();
      ctx.fillStyle = Math.sin(S.t * 20) > 0 ? '#fff' : '#ffb347'; ctx.beginPath(); ctx.arc(x + 7, y - 10, 2.2, 0, TAU); ctx.fill();
    } else if (p.k === 'freeze') {
      ctx.strokeStyle = '#bff4ff'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); ctx.lineTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8); } ctx.stroke();
    } else if (p.k === 'chest') {
      const b = p.boss; ctx.fillStyle = b ? '#5a2a7a' : '#6a3a1a'; ctx.fillRect(x - 13, y - 6, 26, 15);
      ctx.fillStyle = b ? '#8a4ab0' : '#9a5a2a'; ctx.beginPath(); ctx.moveTo(x - 13, y - 6); ctx.quadraticCurveTo(x, y - 18, x + 13, y - 6); ctx.fill();
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(x - 13, y - 2, 26, 3); ctx.fillRect(x - 2.5, y - 5, 5, 8);
    }
  }
  function drawAmbient(dt) {
    const kind = S.biome ? S.biome.ambient : 'ember';
    const want = kind === 'snow' ? (S.blizzard > 0 ? 220 : 70) : 45;
    while (ambient.length < want) ambient.push({ x: rnd(W), y: rnd(H), z: rnd(0.3, 1), ph: rnd(TAU) });
    if (ambient.length > want) ambient.length = want;
    ctx.globalCompositeOperation = kind === 'snow' ? 'source-over' : 'lighter';
    for (const a of ambient) {
      a.ph += dt;
      if (kind === 'snow') { a.x += (-30 - (S.blizzard > 0 ? 220 : 0)) * a.z * dt; a.y += (50 + (S.blizzard > 0 ? 120 : 0)) * a.z * dt; }
      else if (kind === 'ember') { a.x += Math.sin(a.ph) * 15 * dt; a.y -= 35 * a.z * dt; }
      else { a.x += Math.sin(a.ph * 0.7) * 20 * dt; a.y += Math.cos(a.ph * 0.5) * 14 * dt; }
      if (S.scene === 'game' && P) { a.x -= P.vx * dt * a.z * 0.3 * Z; a.y -= P.vy * dt * a.z * 0.3 * Z; }
      if (a.x < -10) a.x += W + 20; if (a.x > W + 10) a.x -= W + 20; if (a.y < -10) a.y += H + 20; if (a.y > H + 10) a.y -= H + 20;
      if (kind === 'snow') { ctx.globalAlpha = 0.5 * a.z; ctx.fillStyle = '#eef6ff'; ctx.fillRect(a.x, a.y, 2 * a.z + 0.5, 2 * a.z + 0.5); }
      else if (kind === 'ember') glow(a.x, a.y, 5 * a.z, '#ff8a3d', (0.5 + 0.5 * Math.sin(a.ph * 3)) * a.z);
      else glow(a.x, a.y, 6 * a.z, '#c4ff5d', (0.5 + 0.5 * Math.sin(a.ph * 2)) * 0.7 * a.z);
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // 菜单背景
  const menuEmbers = [];
  function renderMenu(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0913'); g.addColorStop(1, '#1d1020');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    glow(W * 0.5, H * 1.05, Math.max(W, H) * 0.6, '#ff5a1f', 0.25);
    while (menuEmbers.length < 90) menuEmbers.push({ x: rnd(W), y: H + rnd(100), v: rnd(20, 70), s: rnd(1, 4), ph: rnd(TAU) });
    for (const m of menuEmbers) { m.y -= m.v * dt; m.ph += dt * 2; m.x += Math.sin(m.ph) * 12 * dt; if (m.y < -20) { m.y = H + 10; m.x = rnd(W); } glow(m.x, m.y, m.s * 3, '#ff8a3d', 0.4 + 0.4 * Math.sin(m.ph * 2)); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // ---------- 主循环 ----------
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.scene === 'game') {
      if (!S.modal) { if (S.hitstop > 0) S.hitstop -= dt; else update(dt); }
      render(S.modal ? 0 : dt);
      updateHud();
    } else { renderMenu(dt); if (!$('#scr-select').hidden) renderPreview(dt); }
  }

  // ---------- 开局 ----------
  function startRun() {
    const ch = CHARS[S.charIdx], map = MAPS[S.mapIdx];
    S.skin = curSkin(ch); S.endless = S.mode === 'end'; S.clearT = 0; S.cycle = 0; S.curse = 0; S.fxAcc = 0; S.nextBossT = 0;
    S.char = ch; S.map = map; S.t = 0; S.modal = null; S.hitstop = 0; S.shake = 0; S.spawnAcc = 0; S.nextElite = 55; S.evIdx = 0; S.bossIdx = 0; S.boss = null; S.freeze = 0; S.blizzard = 0; S.hz = 8; S.delayed = []; S.over = false; S.dmgStats = {}; S.bossKills = 0; S.blocks = 0; S.flashRed = 0; S.flashWhite = 0; S.hpMul = map.diff;
    enemies = []; projectiles = []; ebullets = []; pickups = []; effects = []; particles = []; texts = []; zones = []; telegraphs = []; ambient = [];
    ground = groundTile(map); decor = decorSprites(map); S.biome = map; S.mut = null; S.nextMut = 180; S.tstop = 0; S.pull = null; S.trail = []; S.trailT = 0; S.lastMut = ''; S.mutAcc = 0;
    P = { char: ch, x: 0, y: 0, vx: 0, vy: 0, r: 12, face: { x: 1, y: 0 }, fx: 1, moving: false, anim: 0, hp: 1, maxHp: 0, iframes: 1, hurtT: 0, lv: 1, xp: 0, xpNext: xpNeed(1), pendingLv: 0, weapons: [], passives: {}, relics: {}, kills: 0, coins: 0, s: null, shield: 0, shieldT: 0, mirrorT: 0, bulwarkT: 0, emberT: 3, cometT: 4 };
    P.weapons.push({ id: ch.weapon, lv: 1, cd: 0.5, evo: false });
    recalc(); P.hp = P.maxHp;
    P.revive = P.s.revive; P.rerolls = 1 + P.s.reroll;
    cam.x = 0; cam.y = 0;
    S.scene = 'game'; showScreen(null); $('#hud').hidden = false; $('#bossbar').hidden = true;
    hudSlotsDirty = true;
    banner(S.endless ? map.name + ' · 无尽' : map.name, S.endless ? '没有黎明，坚持得越久越好' : ch.title + ' · ' + ch.name + '，守住这一夜', map.accent);
  }

  // ---------- 升级 ----------
  function genChoices(n) {
    const pool = [];
    for (const w of P.weapons) {
      const d = WEAPONS[w.id];
      if (!w.evo && w.lv >= d.lv.length && P.passives[d.evo.with]) pool.push({ kind: 'evo', id: w.id, w: 1000 });
      else if (w.lv < d.lv.length) pool.push({ kind: 'wup', id: w.id, w: 10 });
    }
    if (P.weapons.length < 6) for (const id in WEAPONS) if (!P.weapons.find((w) => w.id === id)) pool.push({ kind: 'wnew', id, w: 4 });
    const pc = Object.keys(P.passives).length;
    for (const id in P.passives) if (P.passives[id] < PASSIVES[id].max) pool.push({ kind: 'pup', id, w: 7 });
    if (pc < 6) for (const id in PASSIVES) if (!(id in P.passives)) pool.push({ kind: 'pnew', id, w: 3.5 });
    // 构筑成型后：超越强化与遗物
    const growth = pool.filter((c) => c.kind !== 'evo').length;
    const late = growth < 3 || P.lv >= 22;
    for (const w of P.weapons) if (canLimitBreak(w)) pool.push({ kind: 'lb', id: w.id, w: late ? 8 : 2 });
    if (late || growth < 5) for (const id in RELICS) if (!P.relics[id]) pool.push({ kind: 'relic', id, w: growth < 3 ? 6 : 1.2 });
    const res = [];
    while (res.length < n && pool.length) {
      let s = 0; for (const p of pool) s += p.w; let r = Math.random() * s; let idx = 0;
      for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) { idx = i; break; } }
      res.push(pool.splice(idx, 1)[0]);
    }
    if (!res.length) res.push({ kind: 'heal' }, { kind: 'gold' });
    return res;
  }
  function canLimitBreak(w) {
    const d = WEAPONS[w.id]; if (w.lv < d.lv.length || (w.lb || 0) >= 30) return false;
    if (w.evo) return true;
    // 未进化：只有拿不到进化被动时才允许超越
    return !P.passives[d.evo.with] && Object.keys(P.passives).length >= 6;
  }
  function choiceInfo(c) {
    if (c.kind === 'heal') return { icon: '✚', color: '#5dff7a', name: '烤肉', tag: '回复', desc: '回复 40 点生命。' };
    if (c.kind === 'gold') return { icon: '◎', color: '#ffd36b', name: '钱袋', tag: '金币', desc: '获得 30 枚金币。' };
    if (c.kind === 'lb') { const d = WEAPONS[c.id]; const w = P.weapons.find((x) => x.id === c.id); const n = (w.lb || 0) + 1; return { icon: d.icon, color: d.color, name: (w.evo ? d.evo.name : d.name), tag: '超越 ★' + n, desc: '伤害 +15%，范围 +4%，冷却 -3%' + (n % 4 === 0 ? '，弹幕数量 +1' : '') + '。', lb: true }; }
    if (c.kind === 'relic') { const d = RELICS[c.id]; return { icon: d.icon, color: d.color, name: d.name, tag: '遗物', desc: d.desc, relic: true }; }
    if (c.kind === 'evo') { const d = WEAPONS[c.id]; return { icon: d.icon, color: d.color, name: d.evo.name, tag: '进化', desc: d.evo.desc, evo: true }; }
    if (c.kind === 'wup' || c.kind === 'wnew') {
      const d = WEAPONS[c.id]; const w = P.weapons.find((x) => x.id === c.id);
      if (!w) return { icon: d.icon, color: d.color, name: d.name, tag: '新武器', desc: d.desc, isNew: true, evoHint: '进化需要：' + PASSIVES[d.evo.with].name };
      return { icon: d.icon, color: d.color, name: d.name, tag: 'Lv ' + w.lv + ' → ' + (w.lv + 1), desc: d.lv[w.lv].t };
    }
    const d = PASSIVES[c.id]; const l = P.passives[c.id] || 0;
    const pair = Object.keys(WEAPONS).find((k) => WEAPONS[k].evo.with === c.id);
    return { icon: d.icon, color: d.color, name: d.name, tag: l ? 'Lv ' + l + ' → ' + (l + 1) : '新被动', desc: d.desc, isNew: !l, evoHint: pair ? '可进化：' + WEAPONS[pair].name : '' };
  }
  function applyChoice(c) {
    switch (c.kind) {
      case 'heal': heal(40); break;
      case 'gold': P.coins += 30; break;
      case 'wnew': P.weapons.push({ id: c.id, lv: 1, cd: 0.3, evo: false }); break;
      case 'wup': P.weapons.find((w) => w.id === c.id).lv++; break;
      case 'evo': {
        const w = P.weapons.find((x) => x.id === c.id); w.evo = true;
        AU.play('evo'); S.flashWhite = 0.35; ring(P.x, P.y, 300, WEAPONS[c.id].color, 0.7, 8); burst(P.x, P.y, WEAPONS[c.id].color, 50, 400, 4, 0.9);
        later(0.05, () => banner('武器进化', WEAPONS[c.id].evo.name, WEAPONS[c.id].color));
        break;
      }
      case 'pnew': case 'pup': P.passives[c.id] = (P.passives[c.id] || 0) + 1; break;
      case 'lb': { const w = P.weapons.find((x) => x.id === c.id); w.lb = (w.lb || 0) + 1; ring(P.x, P.y, 160, WEAPONS[c.id].color, 0.4, 5); burst(P.x, P.y, WEAPONS[c.id].color, 24, 300, 3, 0.6); break; }
      case 'relic': P.relics[c.id] = 1; AU.play('evo'); S.flashWhite = 0.25; ring(P.x, P.y, 260, RELICS[c.id].color, 0.6, 7); burst(P.x, P.y, RELICS[c.id].color, 40, 380, 4, 0.8); later(0.05, () => banner('获得遗物', RELICS[c.id].name, RELICS[c.id].color)); break;
    }
    recalc();
  }
  function cardHTML(info, i) {
    return '<button class="choice' + (info.evo ? ' evo' : '') + (info.relic ? ' relic' : '') + (info.lb ? ' lb' : '') + '" data-i="' + i + '" style="--c:' + info.color + '">' +
      '<span class="ico">' + info.icon + '</span><span class="cbody"><span class="ctop"><b class="cname"></b><span class="ctag"></span></span>' +
      '<span class="cdesc"></span>' + (info.evoHint ? '<span class="chint"></span>' : '') + '</span><kbd>' + (i + 1) + '</kbd></button>';
  }
  function fillCard(el, info) {
    el.querySelector('.cname').textContent = info.name; el.querySelector('.ctag').textContent = info.tag; el.querySelector('.cdesc').textContent = info.desc;
    const h = el.querySelector('.chint'); if (h) h.textContent = info.evoHint;
    if (info.isNew) el.classList.add('new');
  }
  let curChoices = [];
  function openLevelUp() {
    S.modal = 'level'; joy.active = false;
    const n = 3 + (Math.random() < P.s.luck * 0.8 ? 1 : 0);
    curChoices = genChoices(n);
    renderChoices();
    $('#lvTitle').textContent = '等级 ' + (P.lv - P.pendingLv + 1);
    showModal('#mod-level');
  }
  function renderChoices() {
    const box = $('#lvChoices'); box.innerHTML = curChoices.map((c, i) => cardHTML(choiceInfo(c), i)).join('');
    box.querySelectorAll('.choice').forEach((el, i) => { fillCard(el, choiceInfo(curChoices[i])); el.addEventListener('click', () => pickChoice(i)); });
    $('#btnReroll').textContent = '重抽（' + P.rerolls + '）'; $('#btnReroll').disabled = P.rerolls <= 0;
  }
  function pickChoice(i) {
    AU.play('click'); applyChoice(curChoices[i]); P.pendingLv--;
    if (P.pendingLv > 0) { $('#lvTitle').textContent = '等级 ' + (P.lv - P.pendingLv + 1); curChoices = genChoices(3 + (Math.random() < P.s.luck * 0.8 ? 1 : 0)); renderChoices(); }
    else { hideModal('#mod-level'); S.modal = null; }
  }
  $('#btnReroll').addEventListener('click', () => { if (P.rerolls <= 0) return; P.rerolls--; AU.play('click'); curChoices = genChoices(curChoices.length); renderChoices(); });
  $('#btnSkip').addEventListener('click', () => { AU.play('click'); P.coins += 10; P.pendingLv--; if (P.pendingLv > 0) { curChoices = genChoices(3); renderChoices(); } else { hideModal('#mod-level'); S.modal = null; } });

  // ---------- 宝箱 ----------
  function openChest(boss) {
    S.modal = 'chest'; joy.active = false; AU.play('chest');
    const n = boss ? 3 : Math.random() < 0.12 + P.s.luck * 0.3 ? 3 : 1;
    const got = [];
    for (let i = 0; i < n; i++) {
      const all = genChoices(12);
      let c = all.find((x) => x.kind === 'evo');
      if (!c && boss && i === 0) c = all.find((x) => x.kind === 'relic') || (() => { const ids = Object.keys(RELICS).filter((id) => !P.relics[id]); return ids.length ? { kind: 'relic', id: pick(ids) } : null; })();
      if (!c) c = genChoices(1)[0];
      got.push(choiceInfo(c)); applyChoice(c);
    }
    const gold = Math.round((boss ? 60 : 20) * (1 + P.s.greed)); P.coins += gold;
    $('#chestTitle').textContent = boss ? '首领宝箱' : n === 3 ? '稀有宝箱' : '宝箱';
    const box = $('#chestItems'); box.innerHTML = got.map((g, i) => cardHTML(g, i)).join('');
    box.querySelectorAll('.choice').forEach((el, i) => { fillCard(el, got[i]); el.style.animationDelay = i * 0.25 + 's'; el.querySelector('kbd').remove(); el.disabled = true; });
    $('#chestGold').textContent = '+' + gold + ' 金币';
    showModal('#mod-chest');
  }
  $('#chestOk').addEventListener('click', () => { AU.play('click'); hideModal('#mod-chest'); S.modal = null; if (P.pendingLv > 0) openLevelUp(); });

  // ---------- 暂停 ----------
  function openPause() {
    if (S.over) return;
    S.modal = 'pause'; joy.active = false; keys.clear();
    const s = P.s;
    const rows = [['最大生命', P.maxHp], ['每秒回复', s.regen.toFixed(1)], ['护甲', s.armor], ['移速', '+' + Math.round(s.moveSpeed * 100) + '%'], ['伤害', '+' + Math.round(s.might * 100) + '%'], ['冷却', '-' + Math.round(Math.min(0.65, s.cooldown) * 100) + '%'], ['范围', '+' + Math.round(s.area * 100) + '%'], ['弹幕数量', '+' + s.amount], ['持续时间', '+' + Math.round(s.duration * 100) + '%'], ['暴击率', Math.round(s.crit * 100) + '%'], ['拾取范围', '+' + Math.round(s.magnet * 100) + '%'], ['幸运', '+' + Math.round(s.luck * 100) + '%'], ['经验', '+' + Math.round(s.growth * 100) + '%'], ['复活', P.revive]];
    $('#pauseStats').innerHTML = rows.map((r) => '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
    const build = P.weapons.map((w) => { const d = WEAPONS[w.id]; return '<div class="bitem" style="--c:' + d.color + '"><span class="ico">' + d.icon + '</span><span>' + (w.evo ? d.evo.name : d.name) + '</span><b>' + (w.lb ? '超越 ★' + w.lb : w.evo ? '进化' : 'Lv ' + w.lv) + '</b></div>'; })
      .concat(Object.keys(P.passives).map((id) => { const d = PASSIVES[id]; return '<div class="bitem" style="--c:' + d.color + '"><span class="ico">' + d.icon + '</span><span>' + d.name + '</span><b>Lv ' + P.passives[id] + '</b></div>'; }))
      .concat(Object.keys(P.relics).map((id) => { const d = RELICS[id]; return '<div class="bitem" style="--c:' + d.color + '" title="' + d.desc + '"><span class="ico">' + d.icon + '</span><span>' + d.name + '</span><b>遗物</b></div>'; }));
    $('#pauseBuild').innerHTML = build.join('');
    syncSettings();
    showModal('#mod-pause');
  }
  function closePause() { hideModal('#mod-pause'); S.modal = null; last = performance.now(); }
  $('#btnResume').addEventListener('click', () => { AU.play('click'); closePause(); });
  $('#btnQuit').addEventListener('click', () => { AU.play('click'); hideModal('#mod-pause'); endGame(false, true); });
  $('#btnPause').addEventListener('click', () => { AU.init(); if (!S.modal) openPause(); });

  // ---------- 结算 ----------
  function calcScore(win) {
    const base = P.kills + P.lv * 25 + S.bossKills * 600 + Math.floor(S.t) * 6 + (win ? 4000 + Math.max(0, 900 - S.clearT) * 12 : 0);
    return Math.round(base * S.map.diff * (S.endless ? 1 + S.curse * 0.1 : 1));
  }
  // 写入本机排行榜，返回名次（1 起，未上榜为 0）
  function boardPush(key, entry, asc) {
    const list = META.board[key] || (META.board[key] = []);
    list.push(entry); list.sort((a, b) => (asc ? a.v - b.v : b.v - a.v)); list.length = Math.min(list.length, BOARD_MAX);
    return list.indexOf(entry) + 1;
  }
  function playerName() { return (META.name || '').trim() || '无名守夜人'; }
  function endGame(win, quit) {
    if (S.over) return; S.over = true;
    const earned = Math.round(P.coins + P.kills / 20 + S.bossKills * 80 + (win ? 300 * S.map.diff : 0) + (S.endless ? Math.floor(S.t / 60) * 15 * S.map.diff : 0));
    META.coins += earned;
    META.best[S.map.id] = Math.max(META.best[S.map.id] || 0, Math.floor(S.t));
    if (win) META.wins[S.map.id + ':' + S.char.id] = 1;
    const st = META.stat; st.bosses += S.bossKills; st.earned += earned; st.runs++;
    const recs = [];
    const score = calcScore(win);
    const base = { name: playerName(), char: S.char.id, skin: S.skin.id, t: Math.floor(S.t), lv: P.lv, kills: P.kills, at: Date.now() };
    let rank = 0, fastRank = 0, prevFast = null;
    if (!quit || S.t >= 60) {
      if (S.endless) {
        const prevE = st.endless[S.map.id] || 0;
        st.endless[S.map.id] = Math.max(prevE, Math.floor(S.t));
        if (Math.floor(S.t) > prevE && prevE > 0) recs.push('无尽最久');
        rank = boardPush('end:' + S.map.id, Object.assign({ v: score }, base));
      } else {
        rank = boardPush('std:' + S.map.id, Object.assign({ v: score, win: !!win }, base));
        if (win && S.clearT > 0) {
          const fl = META.board['fast:' + S.map.id] || []; prevFast = fl.length ? fl[0].v : null;
          fastRank = boardPush('fast:' + S.map.id, Object.assign({}, base, { v: Math.round(S.clearT * 10) / 10 }), true);
          if (fastRank === 1) recs.push(prevFast == null ? '首次通关' : '最速通关');
        }
      }
      if (rank === 1) recs.unshift('最高分');
    }
    // 新解锁的皮肤
    const newSkins = [];
    for (const k in SKINS) for (const sk of SKINS[k]) if (sk.req && !sk.req.cost && !META.skins[sk.id] && reqMet(sk, META, { fell: !win && !quit })) { META.skins[sk.id] = 1; newSkins.push(sk); }
    saveMeta();
    const entry = Object.assign({ v: score, mode: S.endless ? 'end' : 'std', map: S.map.id, win: !!win, clearT: win ? Math.round(S.clearT * 10) / 10 : 0 }, base);
    if (!quit || S.t >= 60) Online.submit(entry);
    AU.play(win ? 'win' : 'lose');
    const show = () => {
      S.modal = 'over'; $('#hud').hidden = true;
      $('#overTitle').textContent = win ? '黎明到来' : S.endless ? (quit ? '撤离战场' : '长夜吞没') : quit ? '撤离战场' : '余烬熄灭';
      $('#overTitle').className = win ? 'win' : '';
      $('#overSub').textContent = win ? '你守住了' + S.map.name + '的长夜，用时 ' + fmtClear(S.clearT) + '。' : S.endless ? '你在无尽的' + S.map.name + '坚持了 ' + fmtTime(S.t) + '，诅咒 ' + (S.curse ? roman(S.curse) : '无') + '。' : '你在' + S.map.name + '坚持了 ' + fmtTime(S.t) + '。';
      $('#overScore').innerHTML = '<span class="lbl">本局积分</span><b>' + score.toLocaleString() + '</b>' + (rank ? '<span class="rk">本机第 ' + rank + ' 名</span>' : '') + recs.map((r) => '<span class="rec">' + r + '</span>').join('');
      const rows = [['存活时间', fmtTime(S.t)], ['等级', P.lv], ['击杀', P.kills], ['击败首领', S.bossKills], ['格挡弹幕', S.blocks], ['获得金币', '+' + earned]];
      if (win) rows.splice(1, 0, ['通关用时', fmtClear(S.clearT)]);
      if (win && fastRank) rows.splice(2, 0, ['最速排名', '第 ' + fastRank + ' 名']);
      $('#overStats').innerHTML = rows.map((r) => '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
      $('#overUnlock').innerHTML = newSkins.map((sk) => sk.egg
        ? '<button class="unl egg" data-skin="' + sk.id + '" style="--c:' + TIER[sk.tier].color + '"><img alt="" src="' + heroPortrait(sk) + '"><span><span class="lbl">彩蛋外观解锁 · Claude 第一把也没打过</span><b>' + CHARS.find((c) => c.id === sk.char).name + ' · ' + sk.name + '</b><span class="go">换上，再来一局 ›</span></span></button>'
        : '<div class="unl" style="--c:' + TIER[sk.tier].color + '"><img alt="" src="' + heroPortrait(sk) + '"><span><span class="lbl">新外观解锁</span><b>' + CHARS.find((c) => c.id === sk.char).name + ' · ' + sk.name + '</b></span></div>').join('');
      $('#overUnlock').querySelectorAll('.unl.egg').forEach((el) => el.addEventListener('click', () => {
        const sk = SKIN_BY_ID[el.dataset.skin]; AU.play('click');
        S.charIdx = CHARS.findIndex((c) => c.id === sk.char); META.skin[sk.char] = sk.id; saveMeta();
        hideModal('#mod-over'); startRun();
      }));
      $('#overUnlock').hidden = !newSkins.length;
      $('#overName').value = META.name || '';
      const RW = { ember: 'ember', comet: 'comet', thunder: 'thunder', parry: 'parry' };
      const entries = Object.entries(S.dmgStats).filter((e) => WEAPONS[e[0]] || RW[e[0]]).sort((a, b) => b[1] - a[1]);
      const max = entries.length ? entries[0][1] : 1;
      $('#overDmg').innerHTML = entries.map(([id, v]) => { const d = WEAPONS[id]; const w = P.weapons.find((x) => x.id === id); const dd = d || RELICS[id]; return '<div class="drow" style="--c:' + dd.color + '"><span class="ico">' + dd.icon + '</span><span class="dn">' + (w && w.evo ? d.evo.name : dd.name) + '</span><span class="dbar"><i style="width:' + (v / max) * 100 + '%"></i></span><b>' + Math.round(v).toLocaleString() + '</b></div>'; }).join('') || '<p class="muted">没有造成伤害。</p>';
      showModal('#mod-over');
    };
    if (quit) show(); else later(win ? 0.01 : 1.2, show);
    if (!win && !quit) { S.hitstop = 0; burst(P.x, P.y, P.char.color, 60, 400, 4, 1.2); flashFx(P.x, P.y, 300, '#ff3b5c', 0.8); S.modal = null; }
  }
  // 结算界面改名：同步修改本机榜单中本局的记录名
  $('#overName').addEventListener('change', () => {
    const old = playerName(); META.name = $('#overName').value.trim().slice(0, 12); const nn = playerName();
    for (const k in META.board) for (const e of META.board[k]) if (e.name === old && Date.now() - e.at < 600000) e.name = nn;
    saveMeta(); Online.rename(nn);
  });
  $('#btnAgain').addEventListener('click', () => { AU.play('click'); hideModal('#mod-over'); startRun(); });
  $('#btnMenu').addEventListener('click', () => { AU.play('click'); hideModal('#mod-over'); toMenu(); });

  // 游戏结束后继续让特效播放一小会儿：endGame 在死亡时让世界继续运行，但不再更新玩家
  const _update = update;

  // ---------- HUD ----------
  let hudSlotsDirty = true; const hudCache = {};
  function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; document.getElementById(id).textContent = v; } }
  function updateHud() {
    if (!P) return;
    setText('hlv', String(P.lv)); setText('timer', fmtTime(S.t));
    setText('nextboss', nextBossText());
    const mt = S.mut ? MUTS[S.mut.id].name + ' ' + fmtTime(S.mut.dur - S.mut.t) : S.endless && S.t > S.nextMut - 10 && S.t < S.nextMut ? '异变将至 ' + fmtTime(S.nextMut - S.t) : '';
    setText('mutchip', mt); if (hudCache.mutc !== (S.mut ? S.mut.id : '')) { hudCache.mutc = S.mut ? S.mut.id : ''; const el = $('#mutchip'); el.style.setProperty('--c', S.mut ? MUTS[S.mut.id].tint : '#a69bc8'); } setText('hkills', String(P.kills)); setText('hcoins', String(P.coins));
    setText('hptext', Math.ceil(Math.max(0, P.hp)) + ' / ' + P.maxHp);
    const xp = Math.min(100, (P.xp / P.xpNext) * 100).toFixed(1); if (hudCache.xp !== xp) { hudCache.xp = xp; $('#xpfill').style.width = xp + '%'; }
    const hp = clamp((P.hp / P.maxHp) * 100, 0, 100).toFixed(1); if (hudCache.hp !== hp) { hudCache.hp = hp; $('#hpfill').style.width = hp + '%'; }
    if (S.boss) { const b = (Math.max(0, S.boss.hp) / S.boss.maxHp * 100).toFixed(1); if (hudCache.boss !== b) { hudCache.boss = b; $('#bossfill').style.width = b + '%'; } }
    if (hudSlotsDirty) {
      hudSlotsDirty = false;
      let h = '<div class="srow">';
      for (let i = 0; i < 6; i++) { const w = P.weapons[i]; if (w) { const d = WEAPONS[w.id]; h += '<div class="slot' + (w.evo ? ' evo' : '') + '" style="--c:' + d.color + '" title="' + (w.evo ? d.evo.name : d.name) + '"><span class="ico">' + d.icon + '</span><i>' + (w.lb ? '★' + w.lb : w.evo ? '★' : w.lv) + '</i></div>'; } else h += '<div class="slot empty"></div>'; }
      h += '</div><div class="srow">';
      const ps = Object.keys(P.passives);
      for (let i = 0; i < 6; i++) { const id = ps[i]; if (id) { const d = PASSIVES[id]; h += '<div class="slot sm" style="--c:' + d.color + '" title="' + d.name + '"><span class="ico">' + d.icon + '</span><i>' + P.passives[id] + '</i></div>'; } else h += '<div class="slot sm empty"></div>'; }
      const rs = Object.keys(P.relics);
      if (rs.length) { h += '</div><div class="srow">'; for (const id of rs) { const d = RELICS[id]; h += '<div class="slot sm relic" style="--c:' + d.color + '" title="' + d.name + '"><span class="ico">' + d.icon + '</span></div>'; } }
      $('#slots').innerHTML = h + '</div>';
    }
  }

  function nextBossText() {
    if (S.boss) return '';
    const bs = S.map.bosses;
    if (S.bossIdx < bs.length) {
      const b = bs[S.bossIdx]; const left = Math.max(0, b.t - S.t);
      return (S.endless ? '' : b.final ? '最终首领 ' : '首领 ') + fmtTime(left) + ' · 击杀 ' + Math.min(P.kills, BOSS_KQ[S.bossIdx]) + '/' + BOSS_KQ[S.bossIdx];
    }
    if (S.endless) return '第 ' + (S.cycle + 1) + ' 轮首领 ' + fmtTime(Math.max(0, S.nextBossT - S.t)) + (S.curse ? ' · 诅咒 ' + roman(S.curse) : '');
    return '';
  }

  // ---------- 界面 ----------
  const screens = ['#scr-menu', '#scr-select', '#scr-shop', '#scr-codex', '#scr-board'];
  function showScreen(id) { for (const s of screens) $(s).hidden = s !== id; }
  function showModal(id) { $(id).hidden = false; }
  function hideModal(id) { $(id).hidden = true; }
  function toMenu() { S.scene = 'menu'; S.modal = null; $('#hud').hidden = true; $('#bossbar').hidden = true; showScreen('#scr-menu'); $('#menuCoins').textContent = META.coins; }

  // 角色 / 皮肤预览图
  const heroImg = {};
  function heroPortrait(x, shadowOnly) {
    const sk = x.pal ? x : curSkin(x);
    if (shadowOnly) return eggShadow(sk);
    if (heroImg[sk.id]) return heroImg[sk.id];
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
    const col = sk.aura || sk.pal.glow || sk.pal.main;
    const gr = g.createRadialGradient(80, 95, 5, 80, 95, 80); gr.addColorStop(0, rgba(col, 0.32)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 160, 160);
    const winged = sk.back === 'wings';
    drawHero(g, sk, winged ? 90 : 80, winged ? 106 : 100, 0.3, 1, false, winged ? 2.9 : 3.4);
    heroImg[sk.id] = c.toDataURL(); return heroImg[sk.id];
  }
  // 彩蛋外观没解锁时：只显示黑色剪影 + 问号
  function eggShadow(sk) {
    const key = sk.id + ':shadow'; if (heroImg[key]) return heroImg[key];
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
    drawHero(g, sk, 80, 100, 0.3, 1, false, 3.4, true);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#17121c'; g.fillRect(0, 0, 160, 160);
    g.globalCompositeOperation = 'source-over'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,211,107,0.85)'; g.fillText('?', 80, 76);
    heroImg[key] = c.toDataURL(); return heroImg[key];
  }
  function skinOwned(sk) { return !sk.req || !!META.skins[sk.id]; }
  function curSkin(ch) { const sk = SKIN_BY_ID[META.skin[ch.id]]; return sk && sk.char === ch.id && skinOwned(sk) ? sk : SKINS[ch.id][0]; }

  // 选择界面的实时预览（走动 + 皮肤特效）
  const prev = { cvs: null, ctx: null, t: 0, parts: [], acc: 0 };
  function renderPreview(dt) {
    if (!prev.cvs) { prev.cvs = $('#skinPrev'); if (!prev.cvs) return; prev.ctx = prev.cvs.getContext('2d'); }
    const c = prev.cvs, g = prev.ctx, r = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    const sk = S.previewSkin || curSkin(CHARS[S.charIdx]);
    prev.t += dt;
    if (sk.egg && !skinOwned(sk)) { prev.parts.length = 0; const im = prev.egg || (prev.egg = new Image()); if (im.src !== heroPortrait(sk, true)) im.src = heroPortrait(sk, true); const z = Math.min(w, h) * 0.9; if (im.complete) g.drawImage(im, (w - z) / 2, (h - z) / 2, z, z); return; }
    const col = sk.aura || sk.pal.glow;
    const gr = g.createRadialGradient(w / 2, h * 0.62, 4, w / 2, h * 0.62, w * 0.55); gr.addColorStop(0, rgba(col, 0.25)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const winged = sk.back === 'wings'; const sc = Math.min(w, h * 0.9) / (winged ? 54 : 46), cx = w / 2 + (winged ? 7 * sc : 0), cy = h * (winged ? 0.64 : 0.6);
    const walking = Math.floor(prev.t / 3) % 2 === 0;
    // 地面
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); g.ellipse(cx, cy + 14 * sc, 15 * sc, 4 * sc, 0, 0, TAU); g.fill();
    const fx = SKIN_FX[sk.fx];
    if (fx) {
      prev.acc += dt * fx.rate * 1.2;
      while (prev.acc >= 1) { prev.acc -= 1; const life = rnd(fx.life[0], fx.life[1]); prev.parts.push({ x: rnd(-fx.spread, fx.spread) * 0.6 + (fx.ox || 0) - (walking ? 0 : 0), y: (fx.oy || -4) + rnd(-fx.spread, fx.spread) * 0.6, vx: rnd(fx.vx[0], fx.vx[1]) - (walking ? 40 : 0), vy: rnd(fx.vy[0], fx.vy[1]), life, max: life, size: rnd(fx.size[0], fx.size[1]), color: pick(fx.cols), type: fx.type, grav: fx.grav }); }
    } else prev.parts.length = 0;
    const drawParts = () => {
      for (let i = prev.parts.length - 1; i >= 0; i--) {
        const p = prev.parts[i]; p.life -= dt; if (p.life <= 0) { prev.parts.splice(i, 1); continue; }
        p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.life / p.max;
        const x = cx + p.x * sc * 0.6, y = cy + p.y * sc * 0.6, sz = p.size * sc * 0.45;
        if (p.type === 3) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = k * 0.5; g.fillStyle = p.color; g.beginPath(); g.arc(x, y, sz * (1.5 - k * 0.5), 0, TAU); g.fill(); }
        else if (p.type === 4) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 2) * 0.9; g.fillStyle = p.color; g.save(); g.translate(x, y); g.rotate(p.life * 5 + p.size); g.beginPath(); g.ellipse(0, 0, sz, sz * 0.5, 0, 0, TAU); g.fill(); g.restore(); }
        else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; const gg = g.createRadialGradient(x, y, 0, x, y, sz * 2.2); gg.addColorStop(0, p.color); gg.addColorStop(1, rgba(p.color, 0)); g.fillStyle = gg; g.beginPath(); g.arc(x, y, sz * 2.2, 0, TAU); g.fill(); if (p.type === 5) { g.fillStyle = '#fff'; g.fillRect(x - sz * 0.15, y - sz, sz * 0.3, sz * 2); g.fillRect(x - sz, y - sz * 0.15, sz * 2, sz * 0.3); } }
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    };
    drawParts();
    drawHero(g, sk, cx, cy, prev.t, 1, walking, sc);
  }

  function renderSelect() {
    const cbox = $('#charList');
    cbox.innerHTML = CHARS.map((c, i) => {
      const owned = !!META.chars[c.id]; const w = WEAPONS[c.weapon];
      return '<button class="ccard' + (i === S.charIdx ? ' sel' : '') + (owned ? '' : ' locked') + '" data-i="' + i + '" style="--c:' + c.color + '">' +
        '<img alt="" src="' + heroPortrait(c) + '"><span class="cinfo"><span class="ctitle">' + c.title + '</span><b>' + c.name + '</b>' +
        '<span class="cw"><span class="ico" style="--c:' + w.color + '">' + w.icon + '</span>' + w.name + '</span><span class="cperk">' + c.perk + '</span>' +
        (owned ? '' : '<span class="cost">解锁 ' + c.cost + ' 金币</span>') + '</span></button>';
    }).join('');
    cbox.querySelectorAll('.ccard').forEach((el) => el.addEventListener('click', () => {
      const i = +el.dataset.i; const c = CHARS[i]; AU.init();
      if (!META.chars[c.id]) { if (META.coins >= c.cost) { META.coins -= c.cost; META.chars[c.id] = 1; saveMeta(); AU.play('chest'); } else { AU.play('hurt'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return; } }
      AU.play('click'); S.charIdx = i; renderSelect();
    }));
    const c = CHARS[S.charIdx];
    $('#charDesc').textContent = c.title + ' · ' + c.name + '：' + c.desc;
    renderSkins(c);
    document.querySelectorAll('#modeTabs button').forEach((b) => b.classList.toggle('sel', b.dataset.m === S.mode));
    $('#modeDesc').textContent = S.mode === 'end' ? '没有黎明。夜之异变不断降临；10 分钟起每 5 分钟诅咒加深，战场裂隙转移、治疗削弱、精英带上词缀。坚持越久积分越高。' : '撑到黎明并击败最终首领。击杀越快，首领越早降临，通关用时计入最速榜。';
    const mbox = $('#mapList');
    mbox.innerHTML = MAPS.map((m, i) => '<button class="mcard' + (i === S.mapIdx ? ' sel' : '') + '" data-i="' + i + '" style="--c:' + m.accent + ';--g:' + m.ground2 + '"><span class="mstars">' + '◆'.repeat(m.stars) + '◇'.repeat(3 - m.stars) + '</span><b>' + m.name + '</b><span class="msub">' + m.sub + '</span><span class="mbest">' + mapRecordText(m) + '<br>首领 ' + m.bosses.map((b) => BOSSES[b.id].name).join(' / ') + '</span></button>').join('');
    mbox.querySelectorAll('.mcard').forEach((el) => el.addEventListener('click', () => { AU.play('click'); S.mapIdx = +el.dataset.i; renderSelect(); }));
    $('#selCoins').textContent = META.coins;
  }
  function mapRecordText(m) {
    const f = (META.board['fast:' + m.id] || [])[0];
    const en = META.stat.endless[m.id] || 0;
    return '最速通关 ' + (f ? fmtClear(f.v) : '—') + ' · 无尽最久 ' + (en ? fmtTime(en) : '—');
  }
  function renderSkins(c) {
    const list = SKINS[c.id]; const cur = curSkin(c); const owned = !!META.chars[c.id];
    S.previewSkin = null;
    $('#skinList').innerHTML = list.map((sk) => {
      const have = skinOwned(sk); const tier = TIER[sk.tier];
      return '<button class="skin' + (sk === cur ? ' sel' : '') + (have ? '' : ' locked') + (sk.egg ? ' egg' : '') + '" data-id="' + sk.id + '" style="--c:' + tier.color + '" title="' + (sk.egg && !have ? reqText(sk.req) : sk.desc) + '">' +
        '<img alt="" src="' + heroPortrait(sk, sk.egg && !have) + '"><span class="sn">' + sk.name + '</span><span class="st">' + (sk.egg ? '彩蛋' : tier.name) + '</span>' +
        (have ? '' : '<span class="sreq">' + (sk.req.cost ? '◎ ' + sk.req.cost : reqText(sk.req)) + '</span>') + '</button>';
    }).join('');
    const info = (sk) => { const have = skinOwned(sk); $('#skinInfo').innerHTML = '<b style="color:' + TIER[sk.tier].color + '">' + sk.name + '</b> <span class="muted">· ' + (sk.egg ? '彩蛋' : TIER[sk.tier].name) + '</span><br>' + (sk.egg && !have ? '？？？' : sk.desc) + (have ? '' : '<br><span class="sreq2">' + (sk.req.cost ? '花费 ' + sk.req.cost + ' 金币购买' : sk.egg ? '暗示：' + reqText(sk.req) + '……' : '解锁条件：' + reqText(sk.req)) + '</span>') + (owned ? '' : '<br><span class="sreq2">需先解锁该角色</span>'); };
    info(cur);
    $('#skinList').querySelectorAll('.skin').forEach((el) => {
      const sk = SKIN_BY_ID[el.dataset.id];
      el.addEventListener('pointerenter', () => { S.previewSkin = sk; info(sk); });
      el.addEventListener('pointerleave', () => { S.previewSkin = null; info(curSkin(c)); });
      el.addEventListener('click', () => {
        AU.init(); S.previewSkin = sk; info(sk);
        if (!skinOwned(sk)) {
          if (sk.req.cost && owned && META.coins >= sk.req.cost) { META.coins -= sk.req.cost; META.skins[sk.id] = 1; AU.play('chest'); }
          else { AU.play('hurt'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return; }
        } else AU.play('click');
        META.skin[c.id] = sk.id; saveMeta(); renderSelect(); S.previewSkin = sk;
      });
    });
  }
  function renderShop() {
    $('#shopCoins').textContent = META.coins;
    const box = $('#shopList');
    box.innerHTML = SHOP.map((s) => {
      const l = META.shop[s.id] || 0; const max = l >= s.max; const cost = max ? 0 : s.cost[l];
      return '<div class="sitem' + (max ? ' max' : '') + '"><div class="stop"><b>' + s.name + '</b><span class="pips">' + '<i class="on"></i>'.repeat(l) + '<i></i>'.repeat(s.max - l) + '</span></div><p>' + s.desc + '</p>' +
        '<button data-id="' + s.id + '"' + (max || META.coins < cost ? ' disabled' : '') + '>' + (max ? '已满级' : cost + ' 金币') + '</button></div>';
    }).join('');
    box.querySelectorAll('button[data-id]').forEach((b) => b.addEventListener('click', () => {
      const s = SHOP.find((x) => x.id === b.dataset.id); const l = META.shop[s.id] || 0; if (l >= s.max) return; const cost = s.cost[l];
      if (META.coins < cost) return; META.coins -= cost; META.shop[s.id] = l + 1; saveMeta(); AU.play('chest'); renderShop();
    }));
  }
  function renderCodex(tab) {
    document.querySelectorAll('#codexTabs button').forEach((b) => b.classList.toggle('sel', b.dataset.t === tab));
    const box = $('#codexBody'); let h = '';
    if (tab === 'weapons') {
      h = Object.keys(WEAPONS).map((id) => { const d = WEAPONS[id]; const p = PASSIVES[d.evo.with]; return '<div class="cx" style="--c:' + d.color + '"><span class="ico big">' + d.icon + '</span><div><b>' + d.name + '</b><p>' + d.desc + '</p><p class="evo">满级 + <span style="color:' + p.color + '">' + p.name + '</span> → <b>' + d.evo.name + '</b>：' + d.evo.desc + '</p></div></div>'; }).join('');
    } else if (tab === 'passives') {
      h = Object.keys(PASSIVES).map((id) => { const d = PASSIVES[id]; return '<div class="cx" style="--c:' + d.color + '"><span class="ico big">' + d.icon + '</span><div><b>' + d.name + '</b><p>' + d.desc + '，最高 ' + d.max + ' 级</p></div></div>'; }).join('');
    } else if (tab === 'enemies') {
      h = Object.keys(ENEMIES).filter((k) => !ENEMIES[k].hidden).map((k) => { const d = ENEMIES[k]; if (!SPR[k]) SPR[k] = enemySprite(d); const tags = []; if (d.ranged) tags.push('远程'); if (d.explode) tags.push('自爆'); if (d.charge) tags.push('冲锋'); if (d.split) tags.push('分裂'); if (d.ghost) tags.push('穿行'); return '<div class="cx"><img alt="" src="' + SPR[k].c.toDataURL() + '"><div><b>' + d.name + '</b><p>生命 ' + d.hp + ' · 速度 ' + d.speed + (tags.length ? ' · ' + tags.join(' / ') : '') + '</p></div></div>'; }).join('');
    } else {
      h = ABYSS.ORDER.map((id) => { const d = ABYSS.BOSSES[id]; if (!BSPR[id]) BSPR[id] = ABYSS.sprite(id); return '<div class="cx" style="--c:' + d.accent + '"><img alt="" class="bimg" src="' + BSPR[id].c.toDataURL() + '"><div><b>' + d.name + '</b><p>' + d.title + ' · 无尽模式专属</p><p>' + d.desc + '</p><p class="muted">招式：' + d.patterns.filter((v, i, a) => a.indexOf(v) === i).map((p) => ABYSS.PATTERN_NAMES[p]).join('、') + '</p></div></div>'; }).join('') + MAPS.map((m) => m.bosses.map((b) => { const d = BOSSES[b.id]; if (!BSPR[b.id]) BSPR[b.id] = bossSprite(d); return '<div class="cx" style="--c:' + d.accent + '"><img alt="" class="bimg" src="' + BSPR[b.id].c.toDataURL() + '"><div><b>' + d.name + '</b><p>' + m.name + ' · ' + fmtTime(b.t) + ' 出现' + (b.final ? ' · 最终首领' : '') + '</p><p class="muted">招式：' + d.patterns.filter((v, i, a) => a.indexOf(v) === i).map((p) => ({ nova: '弹幕环', spiral: '螺旋弹幕', charge: '冲撞', slam: '震地', summon: '召唤', laser: '死光' }[p])).join('、') + '</p></div></div>'; }).join('')).join('');
    }
    box.innerHTML = h;
  }
  // ---------- 排行榜 ----------
  const BOARD = { map: 0, cat: 'std', src: 'local' };
  function boardRows() {
    const m = MAPS[BOARD.map]; const key = BOARD.cat + ':' + m.id;
    if (BOARD.src === 'online') return Online.rows(key);
    return META.board[key] || [];
  }
  function renderBoard() {
    document.querySelectorAll('#boardMaps button').forEach((b) => b.classList.toggle('sel', +b.dataset.i === BOARD.map));
    document.querySelectorAll('#boardCats button').forEach((b) => b.classList.toggle('sel', b.dataset.c === BOARD.cat));
    document.querySelectorAll('#boardSrc button').forEach((b) => b.classList.toggle('sel', b.dataset.s === BOARD.src));
    $('#boardSrc').hidden = !Online.ready;
    $('#boardName').value = META.name || '';
    const rows = boardRows(); const fast = BOARD.cat === 'fast';
    const vh = fast ? '通关用时' : BOARD.cat === 'end' ? '积分 / 坚持' : '积分';
    let h = '<div class="brow bhead"><span>#</span><span></span><span>守夜人</span><span>' + vh + '</span><span class="bx">详情</span></div>';
    if (BOARD.src === 'online' && Online.loading) h += '<p class="muted bempty">正在读取全服榜单…</p>';
    else if (!rows.length) h += '<p class="muted bempty">' + (fast ? '还没有通关记录。击败最终首领后，用时会记录在这里。' : '还没有记录。去守一夜吧。') + '</p>';
    rows.forEach((e, i) => {
      const ch = CHARS.find((c) => c.id === e.char) || CHARS[0]; const sk = SKIN_BY_ID[e.skin] && SKIN_BY_ID[e.skin].char === ch.id ? SKIN_BY_ID[e.skin] : SKINS[ch.id][0];
      const val = fast ? fmtClear(e.v) : Number(e.v).toLocaleString() + (BOARD.cat === 'end' ? ' <small>' + fmtTime(e.t) + '</small>' : '');
      const d = new Date(e.at || 0);
      const det = ch.name + ' · Lv' + e.lv + ' · 击杀 ' + e.kills + (BOARD.cat === 'std' && e.win ? ' · 通关' : '') + ' · ' + (d.getMonth() + 1) + '/' + d.getDate();
      h += '<div class="brow' + (i < 3 ? ' top' + (i + 1) : '') + (e.me ? ' me' : '') + '"><span class="bn">' + (i + 1) + '</span><img alt="" src="' + heroPortrait(sk) + '"><span class="bname2">' + escapeHtml(e.name || '无名守夜人') + '</span><span class="bv">' + val + '</span><span class="bx">' + det + '</span></div>';
    });
    $('#boardBody').innerHTML = h;
  }
  function escapeHtml(t) { return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  // 全服榜单：开源版不连任何后端，只有本机榜（存在浏览器 localStorage）。
  // 想上全服排行榜，请到正式版 https://nuomii.top/games/ember-vigil/ 玩。
  // 这里保留同样的接口，方便自行接入自己的后端：init / rows / submit / rename。
  const Online = {
    ready: false, loading: false,
    init() {},
    rows() { return []; },
    submit() {},
    rename() {},
  };

  function syncSettings() {
    for (const k of ['sound', 'numbers', 'shake']) { const el = document.getElementById('set-' + k); if (el) el.checked = !!META.settings[k]; }
  }
  for (const k of ['sound', 'numbers', 'shake']) {
    const el = document.getElementById('set-' + k);
    if (el) el.addEventListener('change', () => { META.settings[k] = el.checked; saveMeta(); });
  }

  $('#btnStart').addEventListener('click', () => { AU.init(); AU.play('click'); renderSelect(); showScreen('#scr-select'); });
  $('#btnShop').addEventListener('click', () => { AU.init(); AU.play('click'); renderShop(); showScreen('#scr-shop'); });
  $('#btnBoard').addEventListener('click', () => { AU.init(); AU.play('click'); BOARD.map = S.mapIdx; renderBoard(); showScreen('#scr-board'); });
  document.querySelectorAll('#boardMaps button').forEach((b) => b.addEventListener('click', () => { AU.play('click'); BOARD.map = +b.dataset.i; renderBoard(); }));
  document.querySelectorAll('#boardCats button').forEach((b) => b.addEventListener('click', () => { AU.play('click'); BOARD.cat = b.dataset.c; renderBoard(); }));
  document.querySelectorAll('#boardSrc button').forEach((b) => b.addEventListener('click', () => { AU.play('click'); BOARD.src = b.dataset.s; renderBoard(); }));
  $('#boardName').addEventListener('change', () => { META.name = $('#boardName').value.trim().slice(0, 12); saveMeta(); Online.rename(playerName()); renderBoard(); });
  document.querySelectorAll('#modeTabs button').forEach((b) => b.addEventListener('click', () => { AU.play('click'); S.mode = b.dataset.m; renderSelect(); }));
  $('#btnCodex').addEventListener('click', () => { AU.init(); AU.play('click'); renderCodex('weapons'); showScreen('#scr-codex'); });
  document.querySelectorAll('#codexTabs button').forEach((b) => b.addEventListener('click', () => { AU.play('click'); renderCodex(b.dataset.t); }));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => { AU.play('click'); toMenu(); }));
  $('#btnGo').addEventListener('click', () => { AU.init(); AU.play('click'); if (!META.chars[CHARS[S.charIdx].id]) return; startRun(); });

  // 死亡后让画面继续演出：覆盖 update，在结束状态下只更新特效
  update = function (dt) {
    if (S.over) { S.t += 0; for (let i = S.delayed.length - 1; i >= 0; i--) { const d = S.delayed[i]; d.t -= dt; if (d.t <= 0) { S.delayed.splice(i, 1); d.fn(); } } updateEffects(dt); gridBuild(); updateTelegraphs(dt); sweep(effects); sweep(telegraphs); return; }
    _update(dt);
  };

  // ---------- 启动 ----------
  window.HEROES.gameState = () => (S.scene === 'game' && P ? { t: S.t, kills: P.kills, lv: P.lv, hp: P.hp, maxHp: P.maxHp, hurt: P.hurtT > 0, boss: !!S.boss, evo: P.weapons.filter((w) => w.evo).length, over: S.over } : null);
  loadMeta(); resize(); syncSettings(); toMenu(); Online.init();
  if (location.hash === '#debug') window.__EV = { S, get P() { return P; }, get enemies() { return enemies; }, get ebullets() { return ebullets; }, eShoot, startPattern, genChoices, applyChoice, openChest, openLevelUp, choiceInfo, addXp, META: () => META, spawnBoss, endGame, startRun };
  requestAnimationFrame((t) => { last = t; frame(t); });
})();
