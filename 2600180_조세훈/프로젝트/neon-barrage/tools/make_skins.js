// NEON BARRAGE v0.3.0 - tools/make_skins.js
// 오리지널 캐릭터 스프라이트(SVG)를 그려 assets/*.png 로 렌더링합니다.
//   실행:  node tools/make_skins.js        (Playwright 필요)
// 게임 실행에는 필요 없고, 캐릭터 디자인을 바꾸고 싶을 때만 쓰세요.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

const OL = '#2b2140';            // 외곽선 색
const SKIN = '#ffe8da';

// ---------- 색 유틸 ----------
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

// ---------- 공통 치비(2등신) 캐릭터 ----------
function chibi(o) {
  const vb = o.vb || [0, 0, 100, 140];
  const px = o.px, py = Math.round(px * vb[3] / vb[2]);
  const sw = 1.6;
  const hairBack = {
    bob: `<path d="M22 48 Q18 78 30 78 L70 78 Q82 78 78 48 Q76 20 50 20 Q24 20 22 48Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    short: `<path d="M23 48 Q20 66 30 68 L70 68 Q80 66 77 48 Q75 20 50 20 Q25 20 23 48Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    twin: `<ellipse cx="13" cy="64" rx="9" ry="23" transform="rotate(14 13 64)" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}"/>
           <ellipse cx="87" cy="64" rx="9" ry="23" transform="rotate(-14 87 64)" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}"/>
           <path d="M22 48 Q20 70 32 72 L68 72 Q80 70 78 48 Q76 20 50 20 Q24 20 22 48Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    long: `<path d="M21 46 Q6 92 20 128 Q34 116 50 124 Q66 116 80 128 Q94 92 79 46 Q77 16 50 16 Q23 16 21 46Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`,
  }[o.style];

  const fringe = `<path d="M21 46 C18 10 82 10 79 46 C77 38 73 33 68 32 C65 41 58 41 55 31 C53 39 47 39 45 31 C42 41 35 41 32 32 C27 33 23 38 21 46 Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M22 46 Q18 62 24 72 Q29 62 29 47 Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M78 46 Q82 62 76 72 Q71 62 71 47 Z" fill="url(#hg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M32 27 Q50 20 68 27" fill="none" stroke="${o.hairL}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;

  const eye = x => `
    <ellipse cx="${x}" cy="48.5" rx="5.4" ry="7" fill="url(#eg)" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="${x}" cy="49.5" rx="2.3" ry="3.6" fill="${OL}"/>
    <circle cx="${x - 1.7}" cy="45.8" r="1.8" fill="#fff"/><circle cx="${x + 1.8}" cy="52" r="0.9" fill="#fff"/>
    <path d="M${x - 6.4} 45 Q${x} 39.5 ${x + 6.4} 45" fill="none" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`;

  const arm = (x1, y1, cx, cy, x2, y2) => `
    <path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${OL}" stroke-width="7.2" stroke-linecap="round"/>
    <path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${o.dress}" stroke-width="4.8" stroke-linecap="round"/>
    <circle cx="${x2}" cy="${y2}" r="3.4" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/>`;

  const leg = x => `
    <path d="M${x} 106 L${x - 0.5} 124" stroke="${OL}" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M${x} 106 L${x - 0.5} 124" stroke="${o.sock}" stroke-width="4.2" stroke-linecap="round"/>
    <ellipse cx="${x - 1}" cy="127.5" rx="6" ry="3.2" fill="${o.shoe}" stroke="${OL}" stroke-width="1.3"/>`;

  const armR = o.armR || arm(60, 75, 70, 80, 72, 94);
  const armL = o.armL || arm(40, 75, 30, 80, 28, 94);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${py}" viewBox="${vb.join(' ')}">
  <defs>
    <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.hairL}"/><stop offset="1" stop-color="${o.hair}"/></linearGradient>
    <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.eyeT}"/><stop offset="1" stop-color="${o.eyeB}"/></linearGradient>
    <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.dressL}"/><stop offset="1" stop-color="${o.dress}"/></linearGradient>
    <radialGradient id="glowO"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
    <radialGradient id="orb"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${o.orb || '#ffd0e0'}"/><stop offset="1" stop-color="${o.orb2 || '#ff4d6d'}"/></radialGradient>
    <radialGradient id="orbGlow"><stop offset="0" stop-color="${o.orb || '#ffd0e0'}" stop-opacity=".85"/><stop offset="1" stop-color="${o.orb2 || '#ff4d6d'}" stop-opacity="0"/></radialGradient>
  </defs>
  ${o.back || ''}
  ${hairBack}
  ${leg(44)}${leg(58)}
  <path d="M40 71 Q50 67 60 71 L67 105 Q50 112 33 105 Z" fill="url(#dg)" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>
  ${o.top ? `<path d="M40 71 Q50 67 60 71 L62 85 Q50 90 38 85 Z" fill="${o.top}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>` : ''}
  ${o.trim ? `<path d="M33.5 104 Q50 111 66.5 104 L66 100.5 Q50 107 34 100.5Z" fill="${o.trim}" stroke="${OL}" stroke-width=".9"/>` : ''}
  <path d="M43 71 L50 80 L57 71 Q50 68.5 43 71Z" fill="${o.collar}" stroke="${OL}" stroke-width="1"/>
  ${o.waist ? o.waist : ''}
  ${armL}${armR}
  <ellipse cx="50" cy="47" rx="25.5" ry="23.5" fill="${SKIN}" stroke="${OL}" stroke-width="${sw}"/>
  <ellipse cx="33.5" cy="55" rx="4.2" ry="2.3" fill="#ff8fa3" opacity=".5"/><ellipse cx="66.5" cy="55" rx="4.2" ry="2.3" fill="#ff8fa3" opacity=".5"/>
  ${eye(39)}${eye(61)}
  <path d="M47 57.2 Q50 60 53 57.2" fill="none" stroke="#b5524a" stroke-width="1.5" stroke-linecap="round"/>
  ${fringe}
  ${o.front || ''}
</svg>`;
}

// ---------- 캐릭터 정의 ----------
const sprites = {};

// 1) 플레이어: 등롱(燈籠)을 든 청록 머리 소녀
sprites.player = chibi({
  px: 150, style: 'bob',
  hair: '#1f6f78', hairL: '#4fb3bd', eyeT: '#ffd36b', eyeB: '#e8801f',
  dress: '#1f7f8c', dressL: '#3fb2bf', top: '#fff7ee', collar: '#fff7ee', trim: '#ffd86b',
  sock: '#2b2140', shoe: '#6b3f2a',
  back: `<path d="M56 72 C84 66 96 84 92 110 C86 98 80 92 62 84 Z" fill="#8ff0f4" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
         <path d="M58 76 C80 78 88 92 86 118 C80 106 72 100 60 90 Z" fill="#5fd2dd" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>`,
  waist: `<path d="M38 86 Q50 91 62 86 L62.5 90 Q50 95 37.5 90Z" fill="#ffd86b" stroke="${OL}" stroke-width="1"/>`,
  front: `
    <circle cx="25" cy="112" r="21" fill="url(#glowO)"/>
    <path d="M26 95 L26 101" stroke="${OL}" stroke-width="1.4"/>
    <rect x="19" y="99.5" width="14" height="3" rx="1" fill="#5a3a22" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="26" cy="110" rx="8.6" ry="9.2" fill="#ffb347" stroke="${OL}" stroke-width="1.4"/>
    <ellipse cx="26" cy="110" rx="4.2" ry="9.2" fill="#ffd98a" opacity=".85"/>
    <path d="M26 100.8 L26 119.2 M19 106 Q26 108.6 33 106 M19 114 Q26 116.6 33 114" fill="none" stroke="#c8641f" stroke-width=".9"/>
    <rect x="19.5" y="118.4" width="13" height="3" rx="1" fill="#5a3a22" stroke="${OL}" stroke-width="1"/>
    <path d="M26 121.4 L26 126" stroke="#ff8f8f" stroke-width="1.6"/>
    <path d="M71 23 A8 8 0 1 0 78 34 A6.4 6.4 0 1 1 71 23 Z" fill="#ffd86b" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`,
});

// 2) 요정 5색 (잡몹)
const FAIRY = { blue: '#4cc9f0', gold: '#ffb703', pink: '#ff8fab', purple: '#c77dff', green: '#80ffdb' };
for (const [name, c] of Object.entries(FAIRY)) {
  const wing = mix(c, '#ffffff', 0.6), wingS = mix(c, '#000000', 0.25);
  const wings = `
    <g opacity=".82" stroke="${wingS}" stroke-width="1.3">
      <ellipse cx="22" cy="62" rx="22" ry="9.5" transform="rotate(-38 22 62)" fill="${wing}"/>
      <ellipse cx="78" cy="62" rx="22" ry="9.5" transform="rotate(38 78 62)" fill="${wing}"/>
      <ellipse cx="26" cy="84" rx="15" ry="6.8" transform="rotate(-12 26 84)" fill="${wing}"/>
      <ellipse cx="74" cy="84" rx="15" ry="6.8" transform="rotate(12 74 84)" fill="${wing}"/>
    </g>
    <g stroke="${wingS}" stroke-width=".7" opacity=".6" fill="none">
      <path d="M44 74 L10 50 M44 78 L16 84"/><path d="M56 74 L90 50 M56 78 L84 84"/>
    </g>`;
  const flower = `<g transform="translate(70 27)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5" rx="2.8" ry="4.2" transform="rotate(${a})" fill="#fff" stroke="${OL}" stroke-width=".8"/>`).join('')}<circle r="2.3" fill="#ffd86b" stroke="${OL}" stroke-width=".8"/></g>`;
  sprites['fairy_' + name] = chibi({
    px: 120, style: 'short',
    hair: mix(c, '#ffffff', 0.2), hairL: mix(c, '#ffffff', 0.62),
    eyeT: mix(c, '#000000', 0.1), eyeB: mix(c, '#000000', 0.55),
    dress: c, dressL: mix(c, '#ffffff', 0.5), top: '#ffffff', collar: '#ffffff', trim: '#ffffff',
    sock: '#ffffff', shoe: mix(c, '#000000', 0.45),
    back: wings, front: flower,
  });
}

// 3) 중간보스: 프리즘 파수꾼 (수정 날개의 쌍갈래 소녀)
const shard = (pts, col) => `<polygon points="${pts}" fill="${col}" opacity=".82" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`;
const midBack = `
  ${shard('32,68 -8,26 6,66', '#ff8fab')}${shard('30,76 -12,60 8,90', '#ffe66d')}${shard('34,80 -2,112 20,92', '#7df9ff')}
  ${shard('68,68 108,26 94,66', '#c77dff')}${shard('70,76 112,60 92,90', '#80ffdb')}${shard('66,80 102,112 80,92', '#ffb703')}`;
const midFront = `
  <path d="M38 25 L41 14 L46 22 L50 11 L54 22 L59 14 L62 25 Z" fill="#e8f6ff" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
  <circle cx="13" cy="84" r="4.4" fill="#ffb6d0" stroke="${OL}" stroke-width="1.2"/><circle cx="87" cy="84" r="4.4" fill="#ffb6d0" stroke="${OL}" stroke-width="1.2"/>
  <polygon points="50,76 55,82 50,92 45,82" fill="#7df9ff" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
  <polygon points="10,26 14,32 10,40 6,32" fill="#7df9ff" stroke="${OL}" stroke-width="1.1"/>
  <polygon points="92,22 95,27 92,33 89,27" fill="#c9b8ff" stroke="${OL}" stroke-width="1.1"/>`;
const midSpec = {
  style: 'twin',
  hair: '#9b86e8', hairL: '#e0d4ff', eyeT: '#9fefff', eyeB: '#2a8fb0',
  dress: '#7fb8ff', dressL: '#d7ecff', top: '#f4fbff', collar: '#f4fbff', trim: '#7df9ff',
  sock: '#e8f6ff', shoe: '#6b86c9', back: midBack, front: midFront,
  vb: [-14, 0, 128, 140],
};
sprites.boss_mid = chibi({ ...midSpec, px: 220 });
sprites.cutin_mid = chibi({ ...midSpec, px: 520 });

// 4) 보스: 오로라 코어 (후광과 오로라 리본을 두른 붉은 머리의 귀부인)
const ribbon = (d, col) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round" opacity=".9"/>
  <path d="${d}" fill="none" stroke="${col}" stroke-width="4.6" stroke-linecap="round" opacity=".92"/>
  <path d="${d}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`;
const bossBack = `
  <circle cx="50" cy="52" r="64" fill="none" stroke="#ffd86b" stroke-width="2.2" opacity=".9"/>
  <circle cx="50" cy="52" r="57" fill="none" stroke="#ffd86b" stroke-width="1.2" stroke-dasharray="2.4 5.2" opacity=".9"/>
  <circle cx="50" cy="52" r="69" fill="none" stroke="#ff8fab" stroke-width=".9" opacity=".6"/>
  ${ribbon('M42 74 C20 70 10 44 -8 52 C-16 56 -20 40 -26 30', '#80ffdb')}
  ${ribbon('M43 80 C18 90 8 70 -8 80 C-16 84 -22 70 -28 66', '#4cc9f0')}
  ${ribbon('M58 74 C80 70 90 44 108 52 C116 56 120 40 126 30', '#c77dff')}
  ${ribbon('M57 80 C82 90 92 70 108 80 C116 84 122 70 128 66', '#ff8fab')}
  <path d="M36 70 L12 124 Q50 138 88 124 L64 70 Z" fill="#5a1233" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`;
const bossFront = `
  <path d="M29 34 Q50 20 71 34" fill="none" stroke="${OL}" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M29 34 Q50 20 71 34" fill="none" stroke="#ffd86b" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="50" cy="25.2" r="3.8" fill="#ff4d6d" stroke="${OL}" stroke-width="1.2"/>
  <circle cx="93" cy="62" r="19" fill="url(#orbGlow)"/>
  <circle cx="93" cy="62" r="8.6" fill="url(#orb)" stroke="${OL}" stroke-width="1.4"/>
  <circle cx="93" cy="62" r="12.4" fill="none" stroke="#ffd86b" stroke-width="1.1" stroke-dasharray="2 3"/>`;
const bossSpec = {
  style: 'long',
  hair: '#e04a78', hairL: '#ff9db8', eyeT: '#e7b8ff', eyeB: '#7a2fb3', orb: '#ffe0ea', orb2: '#ff4d6d',
  dress: '#a8284f', dressL: '#d8497a', top: '#2b1a3a', collar: '#ffd86b', trim: '#ffd86b',
  sock: '#2b1a3a', shoe: '#2b1a3a',
  armR: `<path d="M60 75 Q76 74 87 68" fill="none" stroke="${OL}" stroke-width="7.2" stroke-linecap="round"/>
         <path d="M60 75 Q76 74 87 68" fill="none" stroke="#a8284f" stroke-width="4.8" stroke-linecap="round"/>
         <circle cx="88" cy="67" r="3.4" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/>`,
  back: bossBack, front: bossFront,
  vb: [-30, -14, 160, 160],
};
sprites.boss_aurora = chibi({ ...bossSpec, px: 260 });
sprites.cutin_aurora = chibi({ ...bossSpec, px: 560 });

// ---------- 렌더링 ----------
(async () => {
  const browser = await chromium.launch();
  for (const [name, svg] of Object.entries(sprites)) {
    const m = svg.match(/width="(\d+)" height="(\d+)"/);
    const w = +m[1], h = +m[2];
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.screenshot({ path: path.join(OUT, name + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
    console.log('wrote', name + '.png', w + 'x' + h);
  }
  await browser.close();
})();
