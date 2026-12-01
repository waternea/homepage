// NEON BARRAGE v0.3.1 - patterns.js
// 탄막 패턴 데이터. 코드를 건드리지 않고 이 파일만 고쳐서 패턴을 추가/조정할 수 있어요.
//
// 이미터(emitter) 필드
//   every   발사 간격(프레임, 60프레임 = 1초)      delay  첫 발사까지 대기 프레임
//   count   한 번에 발사하는 탄 수                  ring   true면 360도 방사
//   spread  부채꼴 전체 각도(rad, ring이 아닐 때)   angle  기준 각도(rad, 아래쪽 = DOWN)
//   aim     true면 플레이어 조준                    spin   발사할 때마다 기준각 회전량(나선)
//   swing / swingRate  기준각을 사인파로 흔듦       jitter 랜덤 각도 오차
//   rows / rowStep     같은 방향으로 겹쳐 발사(속도 차이)
//   speed / accel / min / max  속도와 가감속        curve  프레임당 회전(곡선탄)
//   r       탄 반지름                               color  탄 색
//   kind:'rain'  구멍이 뚫린 탄 줄 (spacing, gap, gapRate 사용)
//   rush:{at, speed}  발사 후 at프레임이 지나면 "그 순간의 플레이어 위치"로 방향을 다시 잡고
//                     speed로 돌진하는 유도탄 (accel로 먼저 멈칫하게 만들면 효과적)
//
// ---- 난이도별 차별화 ----
// 난이도 키는 'easy' < 'normal' < 'hard' 입니다. (속도 배율은 거의 쓰지 않고, 패턴 구성을 다르게 합니다.)
//   tier:'normal'     이 난이도 이상에서만 등장 (이미터, 보스 페이즈, 스테이지 적에 모두 사용 가능)
//   until:'normal'    이 난이도 이하에서만 등장
//   mod:{ easy:{...}, hard:{...} }   난이도별로 필드를 덮어씀 (아무것도 안 쓰면 기본값 = normal)

const TAU = Math.PI * 2;
const DOWN = Math.PI / 2;

const PATTERNS = {
  // ---- 잡몹용 ----
  // 조준 단발. EASY는 느리고 드물게, HARD는 2연발
  aim1: [{
    every: 80, delay: 20, count: 1, speed: 3.2, aim: true, color: '#ff4d6d', r: 5,
    mod: { easy: { every: 120, speed: 2.6 }, hard: { count: 2, spread: 0.24, every: 70 } },
  }],
  // 조준 부채꼴. EASY 2발 / NORMAL 3발 / HARD 5발(넓게)
  aim3: [{
    every: 90, delay: 20, count: 3, spread: 0.5, speed: 3.0, aim: true, color: '#ffb703', r: 5,
    mod: { easy: { count: 2, spread: 0.3, every: 110 }, hard: { count: 5, spread: 0.8, every: 80 } },
  }],
  // 원형 방사. HARD에서는 멈췄다가 플레이어를 향해 돌진하는 탄이 추가됨
  ring8: [
    {
      every: 100, delay: 30, count: 8, ring: true, speed: 2.0, spin: 0.1, color: '#4cc9f0', r: 5,
      mod: { easy: { count: 6, every: 130 }, hard: { count: 10 } },
    },
    {
      tier: 'hard', every: 130, delay: 70, count: 5, ring: true, speed: 2.2, accel: -0.05, min: 0.4,
      rush: { at: 45, speed: 3.4 }, color: '#ff4d6d', r: 4,
    },
  ],
  // 정면 부채꼴. EASY 3발 / NORMAL 5발 / HARD 7발 2겹
  fan5: [{
    every: 70, delay: 30, count: 5, spread: 1.2, angle: DOWN, speed: 2.6, color: '#c77dff', r: 4,
    mod: { easy: { count: 3, spread: 0.9, every: 90 }, hard: { count: 7, spread: 1.5, rows: 2, rowStep: 0.7 } },
  }],
  // 좌우로 흔드는 연사. HARD는 반대 방향으로 흔드는 연사가 하나 더 생겨 X자로 교차
  spray: [
    {
      every: 6, delay: 20, count: 1, angle: DOWN, swing: 0.9, swingRate: 0.25, speed: 2.8, color: '#80ffdb', r: 4,
      mod: { easy: { every: 9, swing: 0.7, speed: 2.4 } },
    },
    { tier: 'hard', every: 6, delay: 23, count: 1, angle: DOWN, swing: -0.9, swingRate: 0.25, speed: 2.8, color: '#80ffdb', r: 4 },
  ],
  // 조준 연발. EASY 1발 2겹 / NORMAL 2발 2겹 / HARD 3발 3겹
  twin: [{
    every: 50, delay: 20, count: 2, spread: 0.3, aim: true, rows: 2, rowStep: 0.8, speed: 2.4, color: '#ff8fab', r: 5,
    mod: { easy: { count: 1, every: 70 }, hard: { count: 3, rows: 3, rowStep: 0.7, every: 45 } },
  }],
};

// ---- 보스 ----
// phases: hp(체력), time(제한시간 프레임), spell(스펠카드 여부), name(표시 이름),
//         pos(이동 지점 목록), moveEvery(이동 간격), emit(이미터 목록)
//         tier / until 을 쓰면 특정 난이도에서만 나오는 페이즈가 됩니다.
const BOSSES = {
  mid: {
    name: 'Prism Sentinel', size: 22, color: '#4cc9f0', final: false,
    phases: [
      {
        hp: 220, time: 1800, spell: false, name: '',
        pos: [[240, 120], [160, 110], [320, 110]], moveEvery: 240,
        emit: [
          {
            every: 55, count: 14, ring: true, spin: 0.21, speed: 2.0, color: '#4cc9f0', r: 5,
            mod: { easy: { count: 10, every: 70, spin: 0.15 }, hard: { count: 16, every: 50 } },
          },
          {
            every: 70, delay: 30, count: 3, spread: 0.5, aim: true, speed: 3.2, color: '#ffb703', r: 5,
            mod: { easy: { count: 2, spread: 0.35, every: 95 }, hard: { count: 5, spread: 0.9 } },
          },
          {
            tier: 'hard', every: 150, delay: 60, count: 8, ring: true, speed: 2.0, accel: -0.04, min: 0.4,
            rush: { at: 50, speed: 3.4 }, color: '#ff4d6d', r: 4,
          },
        ],
      },
      {
        hp: 240, time: 2100, spell: true, name: 'Prism "Spiral Lattice"',
        pos: [[240, 130]], moveEvery: 600,
        emit: [
          {
            every: 5, count: 3, ring: true, spin: 0.17, speed: 2.2, color: '#c77dff', r: 4,
            mod: { easy: { count: 2, every: 7, spin: 0.12, speed: 1.9 }, hard: { count: 4 } },
          },
          {
            every: 120, delay: 40, count: 1, aim: true, speed: 4.0, color: '#ffffff', r: 6,
            mod: { easy: { every: 170, speed: 3.2 } },
          },
          // HARD: 반대로 도는 나선이 하나 더
          { tier: 'hard', every: 8, count: 2, ring: true, spin: -0.15, speed: 1.6, color: '#4cc9f0', r: 4 },
        ],
      },
    ],
  },
  boss: {
    name: 'Aurora Core', size: 28, color: '#ff4d6d', final: true,
    phases: [
      {
        hp: 350, time: 2400, spell: false, name: '',
        pos: [[240, 120], [130, 100], [350, 100]], moveEvery: 220,
        emit: [
          {
            every: 45, count: 18, ring: true, spin: 0.13, speed: 2.1, color: '#80ffdb', r: 5,
            mod: { easy: { count: 12, every: 60 }, hard: { count: 20, every: 40 } },
          },
          {
            every: 60, delay: 20, count: 5, spread: 0.9, aim: true, speed: 3.0, color: '#ff4d6d', r: 5,
            mod: { easy: { count: 3, spread: 0.6, every: 80 }, hard: { count: 7, spread: 1.1 } },
          },
          {
            tier: 'hard', every: 140, delay: 50, count: 10, ring: true, speed: 2.2, accel: -0.05, min: 0.4,
            rush: { at: 50, speed: 3.5 }, color: '#ffb703', r: 4,
          },
        ],
      },
      {
        hp: 450, time: 2700, spell: true, name: 'Aurora "Helix Bloom"',
        pos: [[240, 130]], moveEvery: 600,
        emit: [
          {
            every: 3, count: 2, ring: true, spin: 0.31, speed: 2.6, color: '#4cc9f0', r: 4,
            mod: { easy: { every: 5, speed: 2.2 } },
          },
          // EASY에서는 반대 방향 나선이 없음
          { tier: 'normal', every: 3, count: 2, ring: true, spin: -0.23, speed: 1.8, color: '#c77dff', r: 4 },
          {
            every: 100, delay: 30, count: 1, aim: true, rows: 3, rowStep: 0.6, speed: 3.4, color: '#ffb703', r: 6,
            mod: { easy: { rows: 2, every: 130, speed: 3.0 }, hard: { rows: 4, every: 90 } },
          },
          // HARD: 느린 세 번째 나선
          { tier: 'hard', every: 3, delay: 1, count: 2, ring: true, spin: 0.45, speed: 1.4, color: '#ff8fab', r: 4 },
        ],
      },
      {
        hp: 550, time: 2700, spell: true, name: 'Aurora "Curtain Fall"',
        pos: [[240, 110], [160, 120], [320, 120]], moveEvery: 300,
        emit: [
          {
            kind: 'rain', every: 40, spacing: 30, gap: 44, gapRate: 0.3, speed: 2.2, color: '#4cc9f0', r: 5,
            mod: { easy: { gap: 62, spacing: 34, every: 50, speed: 1.9 }, hard: { gap: 36, every: 34 } },
          },
          {
            every: 70, delay: 10, count: 12, ring: true, spin: 0.2, speed: 1.7, color: '#ff4d6d', r: 5,
            mod: { easy: { count: 8, every: 100 }, hard: { count: 14 } },
          },
          {
            tier: 'hard', every: 120, delay: 40, count: 8, ring: true, speed: 2.0, accel: -0.05, min: 0.4,
            rush: { at: 50, speed: 3.2 }, color: '#ffb703', r: 4,
          },
        ],
      },
      // HARD 전용 스펠카드: 멈춰 있던 탄이 한꺼번에 플레이어를 향해 돌진 + X자 교차 연사
      {
        tier: 'hard',
        hp: 600, time: 2700, spell: true, name: 'Aurora "Converging Storm"',
        pos: [[240, 110], [170, 125], [310, 125]], moveEvery: 280,
        emit: [
          {
            every: 36, count: 12, ring: true, spin: 0.17, speed: 2.4, accel: -0.05, min: 0.4,
            rush: { at: 55, speed: 3.0 }, color: '#ff4d6d', r: 5,
          },
          { every: 5, count: 1, angle: DOWN, swing: 1.0, swingRate: 0.22, speed: 2.5, color: '#80ffdb', r: 4 },
          { every: 5, delay: 2, count: 1, angle: DOWN, swing: -1.0, swingRate: 0.22, speed: 2.5, color: '#4cc9f0', r: 4 },
        ],
      },
      {
        hp: 650, time: 3000, spell: true, name: 'Aurora "Final Spectrum"',
        pos: [[240, 120], [180, 140], [300, 140]], moveEvery: 280,
        emit: [
          {
            every: 6, count: 5, ring: true, spin: 0.11, speed: 2.3, color: '#ff4d6d', r: 4,
            mod: { easy: { count: 3, every: 8, speed: 2.0 } },
          },
          // EASY에서는 역회전 링, 곡선탄이 없어 훨씬 단순함
          { tier: 'normal', every: 6, delay: 3, count: 5, ring: true, spin: -0.09, speed: 1.7, color: '#4cc9f0', r: 4 },
          {
            every: 90, delay: 20, count: 7, spread: 1.6, aim: true, speed: 3.0, color: '#ffb703', r: 5,
            mod: { easy: { count: 5, spread: 1.4, every: 120, speed: 2.6 }, hard: { count: 9, spread: 1.8 } },
          },
          { tier: 'normal', every: 120, delay: 60, count: 16, ring: true, speed: 1.4, curve: 0.012, color: '#c77dff', r: 5 },
          {
            tier: 'hard', every: 110, delay: 40, count: 14, ring: true, speed: 2.4, accel: -0.05, min: 0.3,
            rush: { at: 55, speed: 3.8 }, color: '#ffe66d', r: 4,
          },
        ],
      },
    ],
  },
};
