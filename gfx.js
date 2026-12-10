// 余烬守夜 · 程序化美术：敌人/首领/角色/地形精灵
window.GFX = (function () {
  const TAU = Math.PI * 2;
  function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { const c = hexRGB(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function shade(hex, amt) {
    let [r, g, b] = hexRGB(hex);
    if (amt < 0) { const k = 1 + amt; r *= k; g *= k; b *= k; } else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  function eyes(g, xs, y, s, col) {
    for (const x of xs) {
      g.save(); g.shadowColor = col; g.shadowBlur = s * 3; g.fillStyle = col; circle(g, x, y, s); g.restore();
      g.fillStyle = 'rgba(255,255,255,0.85)'; circle(g, x - s * 0.3, y - s * 0.3, s * 0.35);
    }
  }
  function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---------- 敌人造型 ----------
  const SHAPES = {
    bat(g, r, d) {
      g.fillStyle = shade(d.color, -0.4);
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * r * 0.3, -r * 0.1);
        g.quadraticCurveTo(s * r * 1.0, -r * 1.1, s * r * 1.5, -r * 0.35);
        g.lineTo(s * r * 1.15, r * 0.05); g.lineTo(s * r * 1.0, -r * 0.08); g.lineTo(s * r * 0.8, r * 0.3);
        g.lineTo(s * r * 0.6, 0.02 * r); g.lineTo(s * r * 0.35, r * 0.35); g.closePath(); g.fill();
      }
      g.fillStyle = d.color; circle(g, 0, 0, r * 0.58);
      g.beginPath(); g.moveTo(-r * 0.45, -r * 0.3); g.lineTo(-r * 0.3, -r * 0.85); g.lineTo(-r * 0.1, -r * 0.45);
      g.moveTo(r * 0.45, -r * 0.3); g.lineTo(r * 0.3, -r * 0.85); g.lineTo(r * 0.1, -r * 0.45); g.fill();
      eyes(g, [-r * 0.22, r * 0.22], -r * 0.08, r * 0.13, '#ff2d55');
    },
    skull(g, r, d) {
      g.fillStyle = shade(d.color, -0.45); ell(g, 0, r * 0.75, r * 0.6, r * 0.25);
      g.fillStyle = d.color;
      g.beginPath(); g.arc(0, -r * 0.15, r * 0.85, Math.PI * 0.85, Math.PI * 2.15);
      g.lineTo(r * 0.5, r * 0.72); g.lineTo(-r * 0.5, r * 0.72); g.closePath(); g.fill();
      g.fillStyle = shade(d.color, -0.15); g.fillRect(-r * 0.5, r * 0.45, r, r * 0.3);
      g.fillStyle = '#1a1420';
      ell(g, -r * 0.33, -r * 0.12, r * 0.24, r * 0.28); ell(g, r * 0.33, -r * 0.12, r * 0.24, r * 0.28);
      g.beginPath(); g.moveTo(0, r * 0.12); g.lineTo(-r * 0.1, r * 0.3); g.lineTo(r * 0.1, r * 0.3); g.fill();
      g.strokeStyle = '#1a1420'; g.lineWidth = r * 0.07;
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * 0.17, r * 0.45); g.lineTo(i * r * 0.17, r * 0.72); g.stroke(); }
      eyes(g, [-r * 0.33, r * 0.33], -r * 0.1, r * 0.08, '#ff5a3c');
    },
    slime(g, r, d) {
      g.fillStyle = d.color;
      g.beginPath(); g.moveTo(-r, r * 0.6);
      g.bezierCurveTo(-r * 1.05, -r * 0.6, -r * 0.4, -r, 0, -r);
      g.bezierCurveTo(r * 0.4, -r, r * 1.05, -r * 0.6, r, r * 0.6);
      g.quadraticCurveTo(0, r * 0.9, -r, r * 0.6); g.fill();
      g.fillStyle = shade(d.color, -0.3); ell(g, 0, r * 0.55, r * 0.8, r * 0.15);
      g.fillStyle = 'rgba(255,255,255,0.4)'; ell(g, -r * 0.4, -r * 0.45, r * 0.22, r * 0.13);
      g.fillStyle = '#10261a'; ell(g, -r * 0.3, 0, r * 0.12, r * 0.18); ell(g, r * 0.3, 0, r * 0.12, r * 0.18);
      g.fillStyle = '#fff'; circle(g, -r * 0.33, -r * 0.06, r * 0.05); circle(g, r * 0.27, -r * 0.06, r * 0.05);
    },
    ghost(g, r, d) {
      const grd = g.createLinearGradient(0, -r, 0, r);
      grd.addColorStop(0, rgba(d.color, 0.95)); grd.addColorStop(1, rgba(d.color, 0.25));
      g.fillStyle = grd;
      g.beginPath(); g.arc(0, -r * 0.1, r * 0.85, Math.PI, 0); g.lineTo(r * 0.85, r * 0.75);
      const n = 4;
      for (let i = 0; i < n; i++) {
        const x0 = r * 0.85 - (i * 1.7 * r) / n, x1 = x0 - (1.7 * r) / n;
        g.quadraticCurveTo((x0 + x1) / 2, r * (i % 2 ? 1.15 : 0.5), x1, r * 0.75);
      }
      g.closePath(); g.fill();
      g.fillStyle = '#0b1424'; ell(g, -r * 0.3, -r * 0.15, r * 0.15, r * 0.24); ell(g, r * 0.3, -r * 0.15, r * 0.15, r * 0.24);
      ell(g, 0, r * 0.25, r * 0.12, r * 0.16);
      eyes(g, [-r * 0.3, r * 0.3], -r * 0.12, r * 0.06, '#ffffff');
    },
    brute(g, r, d) {
      g.fillStyle = '#e8dcc0';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.45, -r * 0.6); g.quadraticCurveTo(s * r * 1.05, -r * 1.0, s * r * 0.95, -r * 1.25); g.quadraticCurveTo(s * r * 0.75, -r * 0.8, s * r * 0.25, -r * 0.75); g.fill(); }
      g.fillStyle = shade(d.color, -0.15); circle(g, 0, 0, r);
      g.fillStyle = shade(d.color, 0.2); ell(g, 0, r * 0.3, r * 0.6, r * 0.5);
      g.fillStyle = shade(d.color, -0.45); ell(g, -r * 0.65, r * 0.15, r * 0.25, r * 0.35); ell(g, r * 0.65, r * 0.15, r * 0.25, r * 0.35);
      eyes(g, [-r * 0.28, r * 0.28], -r * 0.3, r * 0.1, '#ffd23c');
      g.fillStyle = '#f4ecd8';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.25, r * 0.05); g.lineTo(s * r * 0.33, -r * 0.2); g.lineTo(s * r * 0.4, r * 0.05); g.fill(); }
    },
    archer(g, r, d) {
      g.strokeStyle = '#8a5a2b'; g.lineWidth = r * 0.12;
      g.beginPath(); g.arc(r * 0.55, 0, r * 0.9, -1.1, 1.1); g.stroke();
      g.strokeStyle = 'rgba(255,240,200,0.6)'; g.lineWidth = r * 0.04;
      g.beginPath(); g.moveTo(r * 0.55 + Math.cos(-1.1) * r * 0.9, Math.sin(-1.1) * r * 0.9); g.lineTo(r * 0.55 + Math.cos(1.1) * r * 0.9, Math.sin(1.1) * r * 0.9); g.stroke();
      g.fillStyle = shade(d.color, -0.6);
      g.beginPath(); g.moveTo(0, -r * 1.15); g.quadraticCurveTo(r * 0.9, -r * 0.2, r * 0.8, r * 0.85); g.lineTo(-r * 0.8, r * 0.85); g.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r * 1.15); g.fill();
      g.fillStyle = d.color; ell(g, 0, -r * 0.05, r * 0.42, r * 0.45);
      g.fillStyle = '#120c08'; ell(g, 0, -r * 0.02, r * 0.32, r * 0.34);
      eyes(g, [-r * 0.13, r * 0.13], -r * 0.05, r * 0.07, d.ranged.color);
    },
    bomber(g, r, d) {
      g.strokeStyle = '#3a2a20'; g.lineWidth = r * 0.12;
      g.beginPath(); g.moveTo(0, -r * 0.8); g.quadraticCurveTo(r * 0.3, -r * 1.2, r * 0.15, -r * 1.4); g.stroke();
      g.save(); g.shadowColor = '#ffd36b'; g.shadowBlur = r; g.fillStyle = '#fff3b0'; circle(g, r * 0.15, -r * 1.4, r * 0.18); g.restore();
      g.fillStyle = '#2a1414';
      for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.9; g.save(); g.rotate(a); g.fillRect(-r * 1.15, -r * 0.06, r * 2.3, r * 0.12); g.restore(); }
      g.fillStyle = d.color; circle(g, 0, 0, r * 0.85);
      g.strokeStyle = shade(d.color, -0.45); g.lineWidth = r * 0.12;
      g.beginPath(); g.moveTo(0, -r * 0.85); g.lineTo(0, r * 0.85); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; ell(g, -r * 0.35, -r * 0.4, r * 0.2, r * 0.12);
      eyes(g, [-r * 0.3, r * 0.3], r * 0.05, r * 0.12, '#fff36b');
    },
    boar(g, r, d) {
      g.fillStyle = shade(d.color, -0.4);
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-r * 0.6 + i * r * 0.28, -r * 0.55); g.lineTo(-r * 0.5 + i * r * 0.28, -r * 1.0); g.lineTo(-r * 0.36 + i * r * 0.28, -r * 0.55); g.fill(); }
      g.fillStyle = d.color; ell(g, -r * 0.1, 0, r * 1.0, r * 0.72);
      g.fillStyle = shade(d.color, -0.25); ell(g, -r * 0.4, r * 0.6, r * 0.18, r * 0.2); ell(g, r * 0.3, r * 0.6, r * 0.18, r * 0.2);
      g.fillStyle = '#d98f7a'; ell(g, r * 0.85, r * 0.1, r * 0.25, r * 0.22);
      g.fillStyle = '#4a1f15'; circle(g, r * 0.8, r * 0.08, r * 0.05); circle(g, r * 0.92, r * 0.08, r * 0.05);
      g.strokeStyle = '#fff6e0'; g.lineWidth = r * 0.12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(r * 0.7, r * 0.3); g.quadraticCurveTo(r * 1.05, r * 0.4, r * 1.1, -r * 0.15); g.stroke();
      eyes(g, [r * 0.45], -r * 0.2, r * 0.1, '#ff3b3b');
    },
    imp(g, r, d) {
      g.fillStyle = '#5a1410';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.4, -r * 0.1); g.lineTo(s * r * 1.35, -r * 0.7); g.lineTo(s * r * 1.1, r * 0.1); g.lineTo(s * r * 0.9, -r * 0.15); g.lineTo(s * r * 0.7, r * 0.3); g.closePath(); g.fill(); }
      g.fillStyle = '#2a0a08';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.35, -r * 0.6); g.quadraticCurveTo(s * r * 0.6, -r * 1.1, s * r * 0.3, -r * 1.3); g.lineTo(s * r * 0.15, -r * 0.7); g.fill(); }
      const grd = g.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
      grd.addColorStop(0, '#ffd27a'); grd.addColorStop(1, d.color);
      g.fillStyle = grd; circle(g, 0, 0, r * 0.75);
      eyes(g, [-r * 0.25, r * 0.25], -r * 0.12, r * 0.12, '#fff36b');
      g.strokeStyle = '#3a0a06'; g.lineWidth = r * 0.08;
      g.beginPath(); g.arc(0, r * 0.12, r * 0.3, 0.3, Math.PI - 0.3); g.stroke();
    },
    golem(g, r, d) {
      const rn = seeded(7); const pts = [];
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; const rr = r * (0.82 + rn() * 0.22); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      g.fillStyle = shade(d.color, -0.2); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
      g.fillStyle = shade(d.color, 0.15); g.beginPath(); g.moveTo(pts[5][0] * 0.7, pts[5][1] * 0.7); g.lineTo(pts[6][0] * 0.8, pts[6][1] * 0.8); g.lineTo(pts[7][0] * 0.7, pts[7][1] * 0.7); g.lineTo(0, -r * 0.1); g.fill();
      g.save(); g.shadowColor = d.accent; g.shadowBlur = r * 0.5; g.strokeStyle = d.accent; g.lineWidth = r * 0.07;
      g.beginPath(); g.moveTo(-r * 0.6, r * 0.2); g.lineTo(-r * 0.2, r * 0.05); g.lineTo(0, r * 0.4); g.lineTo(r * 0.35, r * 0.25); g.lineTo(r * 0.65, r * 0.5);
      g.moveTo(-r * 0.1, -r * 0.7); g.lineTo(0, -r * 0.45); g.lineTo(-r * 0.15, -r * 0.2); g.stroke(); g.restore();
      eyes(g, [-r * 0.3, r * 0.3], -r * 0.25, r * 0.11, d.accent);
    },
    mage(g, r, d) {
      g.fillStyle = shade(d.color, -0.45);
      g.beginPath(); g.moveTo(-r * 0.85, r * 0.9); g.lineTo(-r * 0.35, -r * 0.4); g.lineTo(r * 0.35, -r * 0.4); g.lineTo(r * 0.85, r * 0.9); g.closePath(); g.fill();
      g.fillStyle = d.color;
      g.beginPath(); g.moveTo(0, -r * 1.25); g.quadraticCurveTo(r * 0.7, -r * 0.4, r * 0.5, r * 0.1); g.lineTo(-r * 0.5, r * 0.1); g.quadraticCurveTo(-r * 0.7, -r * 0.4, 0, -r * 1.25); g.fill();
      g.fillStyle = '#140808'; ell(g, 0, -r * 0.25, r * 0.3, r * 0.3);
      eyes(g, [-r * 0.11, r * 0.11], -r * 0.27, r * 0.07, d.accent);
      g.save(); g.shadowColor = d.accent; g.shadowBlur = r; g.fillStyle = d.accent; circle(g, r * 0.85, -r * 0.2, r * 0.22); g.restore();
    },
    wolf(g, r, d) {
      g.fillStyle = shade(d.color, -0.25);
      g.beginPath(); g.moveTo(-r * 0.8, -r * 0.1); g.quadraticCurveTo(-r * 1.4, -r * 0.6, -r * 1.3, -r * 0.1); g.quadraticCurveTo(-r * 1.1, r * 0.1, -r * 0.8, r * 0.1); g.fill();
      g.fillStyle = d.color; ell(g, -r * 0.15, r * 0.05, r * 0.8, r * 0.55);
      g.fillStyle = shade(d.color, 0.3); circle(g, r * 0.55, -r * 0.2, r * 0.45);
      g.fillStyle = d.color;
      g.beginPath(); g.moveTo(r * 0.3, -r * 0.5); g.lineTo(r * 0.35, -r * 1.0); g.lineTo(r * 0.55, -r * 0.6); g.moveTo(r * 0.6, -r * 0.55); g.lineTo(r * 0.75, -r * 1.0); g.lineTo(r * 0.85, -r * 0.5); g.fill();
      g.fillStyle = shade(d.color, 0.5); ell(g, r * 0.95, -r * 0.1, r * 0.25, r * 0.16);
      g.fillStyle = '#1a2230'; circle(g, r * 1.15, -r * 0.13, r * 0.07);
      eyes(g, [r * 0.62], -r * 0.3, r * 0.08, '#4fc3ff');
    },
    yeti(g, r, d) {
      g.fillStyle = d.color; g.beginPath();
      const n = 22;
      for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; const rr = i % 2 ? r * 1.02 : r * 0.86; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.fill();
      g.fillStyle = '#9fb7d0'; ell(g, 0, -r * 0.05, r * 0.5, r * 0.42);
      eyes(g, [-r * 0.2, r * 0.2], -r * 0.15, r * 0.08, '#1d5fff');
      g.fillStyle = '#2a1a2a'; ell(g, 0, r * 0.18, r * 0.25, r * 0.12);
      g.fillStyle = '#fff';
      g.beginPath(); g.moveTo(-r * 0.15, r * 0.1); g.lineTo(-r * 0.1, r * 0.25); g.lineTo(-r * 0.05, r * 0.1); g.moveTo(r * 0.05, r * 0.1); g.lineTo(r * 0.1, r * 0.25); g.lineTo(r * 0.15, r * 0.1); g.fill();
    },
    crystal(g, r, d) {
      g.fillStyle = 'rgba(20,40,70,0.6)'; ell(g, 0, r * 0.85, r * 0.6, r * 0.2);
      const grd = g.createLinearGradient(-r, -r, r, r);
      grd.addColorStop(0, '#e8fbff'); grd.addColorStop(0.5, d.color); grd.addColorStop(1, '#1d4a7a');
      g.fillStyle = grd;
      g.beginPath(); g.moveTo(0, -r * 1.2); g.lineTo(r * 0.7, 0); g.lineTo(0, r * 0.85); g.lineTo(-r * 0.7, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(0, -r * 1.2); g.lineTo(r * 0.7, 0); g.lineTo(0, -r * 0.1); g.fill();
      g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = r * 0.8; g.fillStyle = '#ffffff'; circle(g, 0, -r * 0.1, r * 0.18); g.restore();
    },
  };

  // ---------- 首领造型 ----------
  function drawBoss(g, r, d) {
    const acc = d.accent, col = d.color;
    if (d.wings) {
      g.fillStyle = shade(col, -0.35);
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * r * 0.4, -r * 0.2);
        g.quadraticCurveTo(s * r * 1.3, -r * 1.4, s * r * 2.0, -r * 0.6);
        g.lineTo(s * r * 1.6, -r * 0.1); g.lineTo(s * r * 1.5, -r * 0.4); g.lineTo(s * r * 1.2, r * 0.3); g.lineTo(s * r * 1.05, -r * 0.05); g.lineTo(s * r * 0.6, r * 0.5); g.closePath(); g.fill();
        g.strokeStyle = rgba(acc, 0.5); g.lineWidth = r * 0.04;
        g.beginPath(); g.moveTo(s * r * 0.5, -r * 0.2); g.lineTo(s * r * 1.5, -r * 0.4); g.moveTo(s * r * 0.5, -r * 0.1); g.lineTo(s * r * 1.2, r * 0.3); g.stroke();
      }
    }
    if (d.style === 'treant') {
      g.strokeStyle = shade(col, -0.3); g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); g.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); g.stroke(); g.fillStyle = rgba(acc, 0.8); circle(g, Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45, r * 0.12); }
    }
    // 尖刺王冠
    const n = d.spikes || 5;
    g.fillStyle = shade(acc, -0.2);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / n);
      const l = d.style === 'yeti' ? 1.12 : 1.35;
      g.beginPath(); g.moveTo(Math.cos(a - 0.15) * r * 0.85, Math.sin(a - 0.15) * r * 0.85);
      g.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l); g.lineTo(Math.cos(a + 0.15) * r * 0.85, Math.sin(a + 0.15) * r * 0.85); g.fill();
    }
    if (d.horns) {
      g.fillStyle = '#e8dcc0';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.35, -r * 0.7); g.quadraticCurveTo(s * r * 1.2, -r * 1.0, s * r * 1.05, -r * 1.6); g.quadraticCurveTo(s * r * 0.85, -r * 1.05, s * r * 0.1, -r * 0.85); g.fill(); }
    }
    const grd = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    grd.addColorStop(0, shade(col, 0.35)); grd.addColorStop(0.7, col); grd.addColorStop(1, shade(col, -0.5));
    g.fillStyle = grd;
    if (d.style === 'yeti') {
      g.beginPath(); for (let i = 0; i <= 30; i++) { const a = (i / 30) * TAU; const rr = i % 2 ? r * 1.03 : r * 0.9; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill();
    } else if (d.style === 'golem') {
      const rn = seeded(3); g.beginPath(); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; const rr = r * (0.85 + rn() * 0.2); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
    } else if (d.style === 'witch') {
      g.beginPath(); g.moveTo(0, -r * 1.1); g.lineTo(r * 0.95, r * 0.95); g.lineTo(-r * 0.95, r * 0.95); g.closePath(); g.fill();
      g.fillStyle = shade(col, 0.2); circle(g, 0, -r * 0.2, r * 0.5);
    } else { circle(g, 0, 0, r); }
    // 发光纹路
    g.save(); g.shadowColor = acc; g.shadowBlur = r * 0.4; g.strokeStyle = rgba(acc, 0.7); g.lineWidth = r * 0.05;
    g.beginPath(); g.arc(0, 0, r * 0.78, 0.4, Math.PI - 0.4); g.stroke(); g.restore();
    // 眼睛
    const ne = d.eyes || 2; const xs = []; const ys = [];
    for (let i = 0; i < ne; i++) { const t = ne === 1 ? 0 : i / (ne - 1) - 0.5; xs.push(t * r * 0.9); ys.push(-r * 0.25 - (ne > 3 ? Math.cos(t * 3) * r * 0.15 : 0)); }
    for (let i = 0; i < ne; i++) { g.fillStyle = '#08060c'; ell(g, xs[i], ys[i], r * 0.16, r * 0.12); eyes(g, [xs[i]], ys[i], r * 0.08, acc); }
    // 嘴
    g.fillStyle = '#0a0608'; g.beginPath(); g.ellipse(0, r * 0.3, r * 0.4, r * 0.18, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#f4ecd8';
    for (let i = 0; i < 6; i++) { const x = -r * 0.33 + i * r * 0.13; g.beginPath(); g.moveTo(x, r * 0.3); g.lineTo(x + r * 0.05, r * 0.42); g.lineTo(x + r * 0.1, r * 0.3); g.fill(); }
  }

  // ---------- 精灵生成 ----------
  function makeSprite(r, draw, d) {
    const ext = d && (d.wings) ? 2.2 : 1.7;
    const size = Math.ceil(r * ext * 2 + 12);
    const sc = 2;
    const c = document.createElement('canvas'); c.width = c.height = size * sc;
    const g = c.getContext('2d'); g.scale(sc, sc); g.translate(size / 2, size / 2); draw(g, r, d);
    const f = document.createElement('canvas'); f.width = f.height = c.width;
    const fg = f.getContext('2d'); fg.drawImage(c, 0, 0); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = '#ffffff'; fg.fillRect(0, 0, f.width, f.height);
    return { c, f, size };
  }
  function enemySprite(def) { return makeSprite(def.r, SHAPES[def.shape], def); }
  function bossSprite(def) { return makeSprite(def.r, drawBoss, def); }

  // ---------- 角色 ----------
  function drawHero(g, ch, x, y, t, face, moving, scale) {
    const s = scale || 1;
    const bob = moving ? Math.abs(Math.sin(t * 12)) * 2.5 : Math.sin(t * 3) * 1;
    g.save(); g.translate(x, y); g.scale(s * (face < 0 ? -1 : 1), s);
    g.fillStyle = 'rgba(0,0,0,0.35)'; ell(g, 0, 13, 11, 4);
    g.translate(0, -bob);
    const c = ch.color;
    // 披风
    g.fillStyle = shade(c, -0.5);
    g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(-14 - (moving ? 3 : 0), 8, -10, 13); g.lineTo(8, 13); g.quadraticCurveTo(10, 4, 6, -4); g.fill();
    // 身体
    g.fillStyle = shade(c, -0.15);
    g.beginPath(); g.moveTo(-7, -2); g.lineTo(7, -2); g.lineTo(8, 12); g.lineTo(-8, 12); g.closePath(); g.fill();
    g.fillStyle = shade(c, 0.25); g.fillRect(-7, 3, 15, 2.5);
    // 头
    g.fillStyle = '#f2d4b8'; circle(g, 1, -9, 7);
    g.fillStyle = '#1a1020'; circle(g, 3.5, -9.5, 1.3); circle(g, -0.5, -9.5, 1.1);
    switch (ch.id) {
      case 'knight':
        g.fillStyle = '#c9ced8'; g.beginPath(); g.arc(1, -10, 7.6, Math.PI, 0); g.lineTo(8.6, -7); g.lineTo(-6.6, -7); g.fill();
        g.fillStyle = '#1a1020'; g.fillRect(-1, -9.5, 8, 1.6);
        g.fillStyle = c; g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(-9, -22, -12, -12); g.quadraticCurveTo(-6, -16, 0, -15); g.fill();
        break;
      case 'ranger':
        g.fillStyle = shade(c, -0.35); g.beginPath(); g.moveTo(-7, -6); g.quadraticCurveTo(-6, -19, 3, -18); g.quadraticCurveTo(10, -16, 8.5, -8); g.lineTo(5, -13); g.lineTo(-4, -12); g.closePath(); g.fill();
        g.strokeStyle = '#8a5a2b'; g.lineWidth = 1.6; g.beginPath(); g.arc(-6, 4, 9, -1.2, 1.2); g.stroke();
        break;
      case 'pyro':
        g.fillStyle = shade(c, -0.4); g.beginPath(); g.moveTo(-9, -12); g.lineTo(11, -12); g.lineTo(4, -15); g.lineTo(6, -27); g.lineTo(-2, -15); g.closePath(); g.fill();
        g.save(); g.shadowColor = '#ffb347'; g.shadowBlur = 8; g.fillStyle = '#ffd27a'; circle(g, 6, -27, 2.2); g.restore();
        break;
      case 'storm':
        g.save(); g.shadowColor = c; g.shadowBlur = 10; g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); g.ellipse(1, -18, 7, 2.2, 0, 0, TAU); g.stroke(); g.restore();
        g.fillStyle = '#e8eefc'; g.beginPath(); g.arc(1, -10, 7.4, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(9, -3); g.lineTo(-7, -3); g.closePath(); g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#f2d4b8'; circle(g, 1.5, -8.5, 5);
        g.fillStyle = '#1a1020'; circle(g, 3.5, -9, 1.2);
        break;
      case 'paladin':
        g.fillStyle = '#f0d27a'; g.beginPath(); g.arc(1, -10, 7.6, Math.PI, 0); g.fill();
        g.fillStyle = '#fff3c4'; g.fillRect(0, -19, 2, 6); g.fillRect(-2, -17, 6, 2);
        g.fillStyle = '#d8dde6'; g.beginPath(); g.moveTo(6, -1); g.lineTo(14, -1); g.lineTo(14, 8); g.lineTo(10, 12); g.lineTo(6, 8); g.closePath(); g.fill();
        g.fillStyle = c; g.fillRect(9.2, 0.5, 1.6, 8); g.fillRect(7.2, 3, 5.6, 1.6);
        break;
      case 'shade':
        g.fillStyle = '#20142c'; g.beginPath(); g.arc(1, -10, 7.6, Math.PI * 0.9, Math.PI * 2.1); g.fill();
        g.fillStyle = '#f2d4b8'; g.fillRect(-2, -11.5, 9, 3);
        g.fillStyle = '#1a1020'; circle(g, 4, -10, 1.1);
        g.fillStyle = c; g.beginPath(); g.moveTo(-5, -5); g.lineTo(-17, -3 + Math.sin(t * 10) * 2); g.lineTo(-15, 0); g.lineTo(-5, -2); g.fill();
        break;
      case 'frost':
        g.fillStyle = '#e6f6ff'; g.beginPath(); g.arc(1, -9, 7.6, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(9, 2); g.lineTo(-7, 2); g.closePath(); g.fill();
        g.fillStyle = '#f2d4b8'; circle(g, 2, -8.5, 5); g.fillStyle = '#1a1020'; circle(g, 4, -9, 1.1);
        g.save(); g.shadowColor = c; g.shadowBlur = 8; g.fillStyle = c;
        for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(1 + i * 4 - 1.5, -15); g.lineTo(1 + i * 4, -21 + Math.abs(i) * 2); g.lineTo(1 + i * 4 + 1.5, -15); g.fill(); }
        g.restore();
        break;
      case 'alch':
        g.fillStyle = '#5a3a2a'; g.fillRect(-6, -17, 14, 3); g.fillRect(-3, -21, 8, 5);
        g.fillStyle = '#3a2a20'; g.fillRect(-4, -11, 11, 3.5);
        g.fillStyle = c; circle(g, 0, -9.2, 2); circle(g, 5, -9.2, 2);
        g.save(); g.shadowColor = c; g.shadowBlur = 8; g.fillStyle = c; circle(g, 11, 5, 3); g.restore();
        g.fillStyle = '#d8f0ff'; g.fillRect(10, 0, 2, 3);
        break;
    }
    g.restore();
  }

  // ---------- 地形 ----------
  function groundTile(map) {
    const S = 256; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    const rn = seeded(map.id.length * 97 + 13);
    g.fillStyle = map.ground; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) {
      const x = rn() * S, y = rn() * S, r = 20 + rn() * 50;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(map.ground2, 0.9)); gr.addColorStop(1, rgba(map.ground2, 0));
      g.fillStyle = gr;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = rgba(map.speck, 0.25 + rn() * 0.5); const s = 1 + rn() * 2.2; g.fillRect(rn() * S, rn() * S, s, s); }
    for (let i = 0; i < 10; i++) { g.fillStyle = rgba(map.accent, 0.08 + rn() * 0.08); g.fillRect(rn() * S, rn() * S, 1.5, 1.5); }
    return c;
  }

  function decorSprites(map) {
    const list = [];
    const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(w / 2, h / 2); fn(g); list.push({ c, w, h }); };
    const rn = seeded(map.id.length * 31 + 5);
    if (map.id === 'forest') {
      mk(130, 130, (g) => { g.fillStyle = 'rgba(0,0,0,0.35)'; ell(g, 6, 30, 42, 14); g.fillStyle = '#2a1d14'; g.fillRect(-5, 0, 10, 30);
        const cols = ['#0f2a1a', '#163a22', '#1f4a2a'];
        for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { g.fillStyle = cols[k]; circle(g, (rn() - 0.5) * 50 * (1 - k * 0.25), -12 + (rn() - 0.5) * 34 * (1 - k * 0.25) - k * 6, 22 - k * 4); }
        g.fillStyle = 'rgba(93,255,154,0.06)'; circle(g, -8, -22, 14); });
      mk(60, 40, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#183a24' : '#1e4a2c'; circle(g, -14 + i * 9, (rn() - 0.5) * 6, 9 + rn() * 3); } });
      mk(40, 40, (g) => { g.fillStyle = '#d8d0c0'; g.fillRect(-1.5, 0, 3, 10); g.fillRect(6.5, 3, 2.5, 7);
        g.save(); g.shadowColor = '#5dfff0'; g.shadowBlur = 12; g.fillStyle = '#5dfff0'; g.beginPath(); g.arc(0, 0, 7, Math.PI, 0); g.fill(); g.beginPath(); g.arc(7.7, 3, 5, Math.PI, 0); g.fill(); g.restore(); });
      mk(50, 34, (g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; ell(g, 3, 6, 18, 7); g.fillStyle = '#3a4440'; ell(g, 0, 0, 16, 10); g.fillStyle = '#56625c'; ell(g, -4, -3, 9, 5); });
      mk(40, 30, (g) => { g.strokeStyle = '#2f6a3a'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const x = -12 + i * 4; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + 2, -2, x + (rn() - 0.5) * 8, -8 - rn() * 4); g.stroke(); } });
    } else if (map.id === 'lava') {
      mk(70, 50, (g) => { g.fillStyle = 'rgba(0,0,0,0.35)'; ell(g, 4, 10, 26, 9); g.fillStyle = '#1a1210'; g.beginPath(); g.moveTo(-24, 8); g.lineTo(-16, -12); g.lineTo(2, -16); g.lineTo(20, -6); g.lineTo(24, 10); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,122,46,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-16, -12); g.lineTo(2, -16); g.lineTo(20, -6); g.stroke(); });
      mk(120, 60, (g) => { g.save(); g.shadowColor = '#ff5a1f'; g.shadowBlur = 14; g.strokeStyle = '#ff7a2e'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); let x = -50, y = 0; g.moveTo(x, y); for (let i = 0; i < 8; i++) { x += 12; y = (rn() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); g.strokeStyle = '#ffe08a'; g.lineWidth = 1; g.stroke(); g.restore(); });
      mk(50, 36, (g) => { g.fillStyle = '#cfc4b0'; g.save(); g.rotate(0.4); g.fillRect(-14, -2, 28, 4); g.restore(); g.save(); g.rotate(-0.5); g.fillRect(-12, -2, 24, 4); g.restore(); circle(g, 10, -6, 6); g.fillStyle = '#1a1210'; circle(g, 8, -7, 1.5); circle(g, 12, -7, 1.5); });
      mk(60, 60, (g) => { g.fillStyle = '#120a08'; circle(g, 0, 0, 20); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 14); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.5, '#ff5a1f'); gr.addColorStop(1, 'rgba(255,90,31,0)'); g.fillStyle = gr; circle(g, 0, 0, 14); });
      mk(40, 60, (g) => { g.fillStyle = '#0d0810'; g.beginPath(); g.moveTo(-8, 22); g.lineTo(-3, -24); g.lineTo(5, -8); g.lineTo(9, 22); g.closePath(); g.fill(); g.fillStyle = 'rgba(200,120,255,0.25)'; g.beginPath(); g.moveTo(-3, -24); g.lineTo(0, 10); g.lineTo(-6, 20); g.fill(); });
    } else {
      mk(70, 80, (g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; ell(g, 3, 28, 22, 7);
        const cr = (x, h, w, a) => { g.save(); g.translate(x, 26); g.rotate(a); const gr = g.createLinearGradient(-w, -h, w, 0); gr.addColorStop(0, '#e8fbff'); gr.addColorStop(1, '#3a7ab0'); g.fillStyle = gr; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -h); g.lineTo(w, 0); g.closePath(); g.fill(); g.restore(); };
        cr(-10, 34, 7, -0.3); cr(8, 26, 6, 0.35); cr(0, 52, 9, 0); });
      mk(80, 40, (g) => { g.fillStyle = '#c8dcec'; ell(g, 0, 4, 34, 12); g.fillStyle = '#eef6ff'; ell(g, -6, 0, 24, 8); });
      mk(80, 100, (g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; ell(g, 4, 42, 22, 7); g.strokeStyle = '#9fb7cc'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 42); g.lineTo(0, -10); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 10); g.lineTo(-20, -14); g.moveTo(0, 0); g.lineTo(18, -24); g.moveTo(0, -10); g.lineTo(-8, -34); g.moveTo(-10, -2); g.lineTo(-24, 0); g.stroke(); });
      mk(50, 34, (g) => { g.fillStyle = '#2a3a4c'; ell(g, 0, 2, 17, 10); g.fillStyle = '#eef6ff'; g.beginPath(); g.ellipse(0, -2, 16, 6, 0, Math.PI, 0); g.fill(); });
      mk(40, 70, (g) => { g.fillStyle = '#3a4c60'; g.fillRect(-8, -30, 16, 58); g.fillStyle = '#4a6078'; g.fillRect(-10, -34, 20, 6); g.fillStyle = '#eef6ff'; g.fillRect(-10, -36, 20, 3); g.fillStyle = '#2a3848'; g.fillRect(-3, -24, 2, 48); });
    }
    return list;
  }

  return { SHAPES, enemySprite, bossSprite, drawHero, groundTile, decorSprites, rgba, shade };
})();
