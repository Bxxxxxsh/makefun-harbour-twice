// Harbour, Twice — the three harbours and every difference hiding in them.
// Panel coordinates are 560 x 420 for both pictures; a difference is a
// circle the player has to click inside, on either side.

export const PANEL_W = 560;
export const PANEL_H = 420;
export const ROUND_SECONDS = 150;
export const HINTS_PER_ROUND = 3;

const spot = (id, x, y, r, label) => ({ id, x, y, r, label });

export const SCENES = [
  {
    id: 'dawn',
    name: 'Dawn Harbour',
    sub: 'First light, fishing boats waking up',
    seed: 1207,
    sky: ['#2e4a7a', '#e8907c'],
    sea: ['#31597e', '#1d3550'],
    hill: '#3c5570',
    quay: '#6b5a4e',
    orb: { kind: 'sun', x: 92, y: 78, r: 27, color: '#ffd98a' },
    roofs: ['#8a4a42', '#74504a', '#93544a', '#6e463e', '#84504a'],
    walls: ['#e8d9bd', '#dfc9a8', '#e3d3b4', '#d8c29e', '#eadfc6'],
    litChance: 0.35,
    stars: 0,
    diffs: [
      spot('flag', 164, 270, 27, 'the pennant changed colour'),
      spot('bird', 270, 84, 25, 'one extra gull'),
      spot('window', 62, 214, 23, 'a window woke up'),
      spot('lamp', 452, 220, 27, 'the quay lamp is still on'),
      spot('crate', 419, 232, 27, 'one crate too many'),
      spot('buoy', 512, 364, 25, 'the buoy repainted itself'),
      spot('sign', 198, 234, 27, 'the fish sign grew a star'),
    ],
  },
  {
    id: 'noon',
    name: 'Noon Fish Market',
    sub: 'Awnings up, gulls arguing over lunch',
    seed: 4413,
    sky: ['#5db3e8', '#cfeef7'],
    sea: ['#2e7fa8', '#1c5a7d'],
    hill: '#7fae8e',
    quay: '#9a8468',
    orb: { kind: 'sun', x: 92, y: 70, r: 25, color: '#fff3b0' },
    roofs: ['#b5523c', '#a04a38', '#c05f42', '#9c4a3a', '#b05740'],
    walls: ['#f7ead2', '#f2dfc0', '#f9efdb', '#eed9b8', '#f6e8cc'],
    litChance: 0.06,
    stars: 0,
    diffs: [
      spot('awning', 132, 244, 31, 'the awning stripes flipped'),
      spot('smoke', 340, 148, 29, 'the chimney started smoking'),
      spot('cat', 238, 276, 25, 'the harbour cat arrived'),
      spot('bunting', 212, 188, 23, 'one bunting flag is different'),
      spot('sailnum', 170, 306, 25, 'the sail number changed'),
      spot('door', 286, 252, 23, 'the blue door turned green'),
      spot('cloud', 346, 46, 35, 'the cloud grew a bump'),
      spot('boatb', 392, 330, 31, 'the little boat got a red sail'),
    ],
  },
  {
    id: 'midnight',
    name: 'Midnight Lighthouse',
    sub: 'The beam sweeps, the water keeps secrets',
    seed: 9021,
    sky: ['#0b1633', '#27406e'],
    sea: ['#16294a', '#0a1830'],
    hill: '#1c2f4a',
    quay: '#4a4238',
    orb: { kind: 'moon', x: 92, y: 74, r: 24, color: '#f4ecd2' },
    roofs: ['#4a3436', '#3e2f33', '#52393a', '#423034', '#4c3638'],
    walls: ['#8d8272', '#7e7466', '#968a78', '#857a6a', '#9a8f7c'],
    litChance: 0.62,
    stars: 90,
    diffs: [
      spot('stripe', 486, 208, 31, 'a lighthouse stripe vanished'),
      spot('reflection', 486, 338, 35, 'the reflection broke'),
      spot('star', 394, 62, 23, 'the brightest star is gone'),
      spot('orb', 92, 74, 35, 'the moon changed its face'),
      spot('wave', 262, 384, 27, 'a fish jumped'),
      spot('window', 62, 214, 23, 'someone turned a light off'),
      spot('lamp', 452, 220, 27, 'the quay lamp went out'),
      spot('flag', 164, 270, 27, 'the pennant changed colour'),
      spot('cat', 238, 276, 25, 'the harbour cat slipped away'),
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);
