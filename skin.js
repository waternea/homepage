// NEON BARRAGE v0.3.1 - skin.js
// 스킨(캐릭터 이미지, 탄/샷 모양, 마법진, 컷인, 배경, UI 색)을 담당합니다.
// assets/*.png 가 없거나 아직 불러오는 중이면 Skin.active() 가 false 라서 게임이 기존 네온 도형 화면으로 동작합니다.
// 게임 중 K 키로 스킨 <-> 네온 화면을 전환할 수 있습니다.
const Skin = (() => {
  const TAU = Math.PI * 2;
  const FILES = ['player', 'fairy_blue', 'fairy_gold', 'fairy_pink', 'fairy_purple', 'fairy_green',
    'boss_mid', 'boss_aurora', 'cutin_mid', 'cutin_aurora'];
  const FAIRY_BY_COLOR = {
    '#4cc9f0': 'fairy_blue', '#ffb703': 'fairy_gold', '#ff8fab': 'fairy_pink',
    '#c77dff': 'fairy_purple', '#80ffdb': 'fairy_green',
  };
  const imgs = {};
  let on = true;
  if (typeof Image !== 'undefined') {
    for (const n of FILES) { const im = new Image(); im.src = 'assets/' + n + '.png'; imgs[n] = im; }
  }
  const ok = n => !!imgs[n] && imgs[n].complete && imgs[n].naturalWidth > 0;

  // ---------- 색 ----------
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const shade = (h, t) => '#' + rgb(h).map(v => {
    const r = t < 0 ? v * (1 + t) : v + (255 - v) * t;
    return Math.max(0, Math.min(255, Math.round(r))).toString(16).padStart(2, '0');
  }).join('');

  // ---------- 탄: 동방풍 구슬 (흰 중심 + 색 + 어두운 테두리) ----------
  const bcache = {};
  function bullet(color, r) {
    const k = color + r;
    if (bcache[k]) return bcache[k];
    const s = Math.ceil((r + 7) * 2), m = s / 2;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    g.shadowColor = color; g.shadowBlur = 6;
    g.fillStyle = shade(color, -0.55);
    g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill();
    g.shadowBlur = 0;
    const gr = g.createRadialGradient(m, m, 0, m, m, r * 0.92);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#ffffff');
    gr.addColorStop(0.75, color); gr.addColorStop(1, shade(color, -0.2));
    g.fillStyle = gr;
    g.beginPath(); g.arc(m, m, r * 0.88, 0, TAU); g.fill();
    bcache[k] = c;
    return c;
  }

  // ---------- 샷: 부적(amulet), 침(needle) ----------
  let amuletImg = null, needleImg = null;
  function makeShots() {
    if (amuletImg || typeof document === 'undefined') return;
    const a = document.createElement('canvas'); a.width = 14; a.height = 24;
    let g = a.getContext('2d');
    g.shadowColor = '#ff8f8f'; g.shadowBlur = 4;
    g.fillStyle = '#fff3d6'; g.strokeStyle = '#c23b3b'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(3, 2); g.lineTo(11, 2); g.lineTo(11, 21); g.lineTo(7, 23); g.lineTo(3, 21); g.closePath();
    g.fill(); g.shadowBlur = 0; g.stroke();
    g.strokeStyle = '#c23b3b'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(7, 5); g.lineTo(7, 18); g.moveTo(4.6, 9); g.lineTo(9.4, 9); g.moveTo(4.6, 13); g.lineTo(9.4, 13); g.stroke();
    amuletImg = a;
    const n = document.createElement('canvas'); n.width = 8; n.height = 26;
    g = n.getContext('2d');
    g.shadowColor = '#7df9ff'; g.shadowBlur = 5;
    g.fillStyle = '#e8ffff';
    g.beginPath(); g.moveTo(4, 1); g.lineTo(7, 24); g.lineTo(1, 24); g.closePath(); g.fill();
    needleImg = n;
  }
  makeShots();

  // ---------- 스프라이트 ----------
  function drawSprite(ctx, name, x, y, h, o) {
    if (!ok(name)) return false;
    const im = imgs[name], w = h * im.naturalWidth / im.naturalHeight;
    const flash = o && o.flash && 'filter' in ctx;
    if (flash) ctx.filter = 'brightness(2.4) saturate(0.5)';
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    if (flash) ctx.filter = 'none';
    return true;
  }

  // ---------- 플레이어 (옵션 구슬 2개 + 캐릭터) ----------
  function drawPlayer(ctx, p, t) {
    const sp = p.focus ? 13 : 26;
    for (const side of [-1, 1]) {
      const ox = p.x + side * sp, oy = p.y + 6 + Math.sin(t * 0.08 + side) * 2;
      const gr = ctx.createRadialGradient(ox, oy, 0, ox, oy, 9);
      gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.4, 'rgba(125,249,255,0.7)'); gr.addColorStop(1, 'rgba(125,249,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(ox, oy, 9, 0, TAU); ctx.fill();
    }
    const bob = Math.sin(t * 0.07) * 1.6;
    if (!drawSprite(ctx, 'player', p.x, p.y + bob - 2, 58)) return false;
    return true;
  }

  // ---------- 마법진 ----------
  function magicCircle(ctx, x, y, r, t, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.rotate(t * 0.01);
    ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-t * 0.025);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * 4 * Math.PI / 5 - Math.PI / 2;
      const px = Math.cos(a) * r * 0.8, py = Math.sin(a) * r * 0.8;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    ctx.rotate(t * 0.04);
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      ctx.fillRect(Math.cos(a) * r * 0.93 - 1.5, Math.sin(a) * r * 0.93 - 1.5, 3, 3);
    }
    ctx.restore();
  }

  // ---------- 스펠카드 컷인 ----------
  let cutin = null;
  function startCutin(name) { cutin = { name, t: 0 }; }
  function resetCutin() { cutin = null; }
  function updateCutin() { if (cutin && ++cutin.t > 110) cutin = null; }
  function drawCutin(ctx, W, H) {
    if (!cutin || !ok(cutin.name)) return;
    const t = cutin.t, k = Math.min(1, t / 18);
    const ease = 1 - (1 - k) * (1 - k);
    const x = W + 170 - ease * 290;
    const a = Math.min(1, t / 12) * Math.min(1, (110 - t) / 28) * 0.62;
    ctx.save();
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = '#ffe3f0';
    ctx.beginPath(); ctx.moveTo(W * 0.35, H * 0.2); ctx.lineTo(W, H * 0.05); ctx.lineTo(W, H * 0.8); ctx.lineTo(W * 0.2, H * 0.9); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = a;
    drawSprite(ctx, cutin.name, x, H * 0.52, 430);
    ctx.restore();
  }

  // ---------- 배경: 달밤 + 안개 + 꽃잎 ----------
  function drawBg(ctx, w, H, t, stars) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#060818'); g.addColorStop(0.55, '#1b1242'); g.addColorStop(1, '#3d1a57');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, H);
    for (const s of stars) {
      if (s.x > w) continue;
      ctx.fillStyle = `rgba(230,225,255,${s.a * (0.65 + 0.35 * Math.sin(t * 0.05 + s.x))})`;
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    // 달
    const mx = w * 0.78, my = 118, mr = 44;
    const glow = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.4);
    glow.addColorStop(0, 'rgba(255,238,190,0.30)'); glow.addColorStop(1, 'rgba(255,238,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
    const md = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    md.addColorStop(0, '#fffbe8'); md.addColorStop(1, '#f2de9c');
    ctx.fillStyle = md;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(190,160,90,0.16)';
    for (const [cx, cy, cr] of [[-12, -8, 9], [10, 6, 12], [-4, 16, 6], [14, -16, 5]]) {
      ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, TAU); ctx.fill();
    }
    // 흐르는 안개
    for (let k = 0; k < 3; k++) {
      const y = ((t * 0.35 + k * 260) % (H + 240)) - 120;
      const mg = ctx.createLinearGradient(0, y - 90, 0, y + 90);
      mg.addColorStop(0, 'rgba(190,160,255,0)'); mg.addColorStop(0.5, 'rgba(190,160,255,0.07)'); mg.addColorStop(1, 'rgba(190,160,255,0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, y - 90, w, 180);
    }
    // 흩날리는 꽃잎
    for (let i = 0; i < 26; i++) {
      const sp = 0.5 + (i % 5) * 0.18, ph = (i * 97) % 640;
      const y = ((ph + t * sp) % (H + 40)) - 20;
      const x = (((i * 131) % w) + Math.sin(t * 0.02 + i) * 22 + t * 0.12) % w;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(t * 0.03 * (i % 2 ? 1 : -1) + i);
      ctx.fillStyle = i % 3 ? 'rgba(255,190,215,0.62)' : 'rgba(255,225,238,0.5)';
      ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.3, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  const NEON = { side: '#080a1a', line: '#4cc9f0', title: '#7df9ff', label: '#8899bb' };
  const SKINTHEME = { side: '#14092a', line: '#d4a95a', title: '#ffe3a3', label: '#b9a0dc' };

  return {
    active: () => on && ok('player'),
    toggle() { on = !on; return on; },
    get theme() { return (on && ok('player')) ? SKINTHEME : NEON; },
    fairyFor: c => FAIRY_BY_COLOR[c] || 'fairy_blue',
    bullet, drawSprite, drawPlayer, magicCircle, drawBg,
    startCutin, resetCutin, updateCutin, drawCutin,
    shotImg: needle => (needle ? needleImg : amuletImg),
  };
})();
