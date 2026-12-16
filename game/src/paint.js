// Hand-drawn harbour pictures. Everything is canvas paths — no image files.
// paintPanel draws one side; variant 1 applies that scene's differences,
// variant 0 leaves the harbour exactly as it was. A seeded generator keeps
// stars, windows and wavelets identical on both sides.

import { PANEL_W, PANEL_H } from './scenes.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const circle = (c, x, y, r, fill) => {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
};
const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const poly = (c, pts, fill) => {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) c.lineTo(x, y);
  c.closePath(); c.fillStyle = fill; c.fill();
};
const line = (c, x1, y1, x2, y2, stroke, w = 2) => {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
};
const grad = (c, y0, y1, top, bottom) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  return g;
};

function gull(c, x, y, s, ink) {
  c.beginPath();
  c.moveTo(x - 11 * s, y);
  c.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  c.strokeStyle = ink; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
}

function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[-34, 6, 17], [-12, -4, 23], [14, -2, 20], [36, 7, 15], [0, 9, 21]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  c.fillRect(x - 48 * s, y + 2 * s, 96 * s, 13 * s);
}

function boat(c, mastX, deckY, scale, hull, sailFill, pennant, sailMark) {
  const s = scale;
  line(c, mastX, deckY - 70 * s, mastX, deckY + 4 * s, '#5a4232', 3.4 * s);
  poly(c, [[mastX + 3 * s, deckY - 66 * s], [mastX + 3 * s, deckY - 4 * s], [mastX + 48 * s, deckY - 4 * s]], sailFill);
  poly(c, [[mastX - 3 * s, deckY - 58 * s], [mastX - 3 * s, deckY - 4 * s], [mastX - 34 * s, deckY - 4 * s]], sailFill);
  poly(c, [[mastX, deckY - 74 * s], [mastX + 28 * s, deckY - 66 * s], [mastX, deckY - 58 * s]], pennant);
  if (sailMark) {
    c.fillStyle = '#b5523c';
    c.font = `bold ${Math.round(19 * s)}px Georgia, serif`;
    c.textAlign = 'center';
    c.fillText(sailMark, mastX + 19 * s, deckY - 22 * s);
  }
  poly(c, [
    [mastX - 44 * s, deckY], [mastX + 54 * s, deckY],
    [mastX + 38 * s, deckY + 24 * s], [mastX - 28 * s, deckY + 24 * s],
  ], hull);
  rect(c, mastX - 44 * s, deckY - 4 * s, 98 * s, 6 * s, 'rgba(255,255,255,0.35)');
  line(c, mastX - 30 * s, deckY + 32 * s, mastX + 34 * s, deckY + 32 * s, 'rgba(255,255,255,0.28)', 3 * s);
  line(c, mastX - 18 * s, deckY + 40 * s, mastX + 22 * s, deckY + 40 * s, 'rgba(255,255,255,0.18)', 3 * s);
}

function lampPost(c, x, on, night) {
  line(c, x, 268, x, 230, night ? '#2c2c34' : '#3d4a52', 4);
  line(c, x - 9, 268, x + 9, 268, night ? '#2c2c34' : '#3d4a52', 5);
  if (on) {
    const glow = c.createRadialGradient(x, 220, 2, x, 220, 34);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    circle(c, x, 220, 34, glow);
  }
  circle(c, x, 220, 9, on ? '#ffd678' : '#aebfc6');
  poly(c, [[x - 12, 214], [x + 12, 214], [x, 202]], night ? '#2c2c34' : '#3d4a52');
}

function harbourCat(c, x, y, fur) {
  c.fillStyle = fur;
  c.beginPath(); c.ellipse(x, y + 6, 13, 11, 0, 0, Math.PI * 2); c.fill();
  circle(c, x - 2, y - 9, 9, fur);
  poly(c, [[x - 10, y - 14], [x - 8, y - 24], [x - 3, y - 16]], fur);
  poly(c, [[x + 2, y - 16], [x + 6, y - 24], [x + 8, y - 13]], fur);
  c.beginPath();
  c.moveTo(x + 11, y + 12);
  c.quadraticCurveTo(x + 26, y + 10, x + 24, y - 6);
  c.strokeStyle = fur; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
  circle(c, x - 5, y - 10, 1.6, '#20303a');
  circle(c, x + 2, y - 10, 1.6, '#20303a');
}

const BUILDINGS = [
  { x: 24, w: 76, top: 170 },
  { x: 104, w: 68, top: 156 },
  { x: 176, w: 76, top: 182 },
  { x: 256, w: 72, top: 164 },
  { x: 332, w: 64, top: 188 },
];
const BUNTING = ['#d95f4b', '#e9b44c', '#4b9e8f', '#5b7fb8', '#c96f9e'];

export function paintPanel(c, scene, variant) {
  const changed = new Set(variant === 1 ? scene.diffs.map((diff) => diff.id) : []);
  const has = (id) => changed.has(id);
  const night = scene.id === 'midnight';
  const rand = rng(scene.seed);

  // Sky, stars, sun or moon.
  rect(c, 0, 0, PANEL_W, 272, grad(c, 0, 272, scene.sky[0], scene.sky[1]));
  for (let i = 0; i < scene.stars; i++) {
    const x = rand() * PANEL_W, y = rand() * 190, r = 0.8 + rand() * 1.5;
    circle(c, x, y, r, `rgba(255,250,225,${0.45 + rand() * 0.55})`);
  }
  if (night && !has('star')) {
    circle(c, 394, 62, 4.2, '#fff6d8');
    line(c, 394, 48, 394, 76, 'rgba(255,246,216,0.75)', 2);
    line(c, 380, 62, 408, 62, 'rgba(255,246,216,0.75)', 2);
  }
  const orb = scene.orb;
  const halo = c.createRadialGradient(orb.x, orb.y, 4, orb.x, orb.y, orb.r * 2.6);
  halo.addColorStop(0, night ? 'rgba(244,236,210,0.4)' : 'rgba(255,217,138,0.55)');
  halo.addColorStop(1, 'rgba(255,217,138,0)');
  circle(c, orb.x, orb.y, orb.r * 2.6, halo);
  circle(c, orb.x, orb.y, orb.r, orb.color);
  if (orb.kind === 'moon') {
    const craters = has('orb')
      ? [[-9, -6, 6], [8, 9, 5], [11, -11, 4]]
      : [[6, -8, 6], [-10, 8, 5], [-4, 13, 3.5]];
    for (const [dx, dy, r] of craters) circle(c, orb.x + dx, orb.y + dy, r, 'rgba(190,178,145,0.65)');
  }

  // Clouds and gulls.
  const cloudFill = night ? 'rgba(38,54,92,0.9)' : 'rgba(255,252,246,0.92)';
  cloud(c, 168, 58, 0.8, cloudFill);
  cloud(c, 330, 44, 1, cloudFill);
  if (has('cloud')) cloud(c, 386, 34, 0.62, cloudFill);
  cloud(c, 468, 92, 0.66, cloudFill);
  const ink = night ? 'rgba(220,228,245,0.8)' : 'rgba(38,58,78,0.75)';
  gull(c, 214, 96, 1, ink);
  gull(c, 252, 72, 0.8, ink);
  gull(c, 298, 108, 0.9, ink);
  if (has('bird')) gull(c, 270, 84, 1.05, ink);

  // Hills behind the rooftops.
  poly(c, [[0, 272], [0, 226], [90, 198], [190, 224], [300, 192], [420, 220], [560, 196], [560, 272]], scene.hill);

  // The row of harbour houses.
  BUILDINGS.forEach((b, i) => {
    rect(c, b.x, b.top, b.w, 268 - b.top, scene.walls[i]);
    poly(c, [[b.x - 5, b.top + 4], [b.x + b.w / 2, b.top - 22], [b.x + b.w + 5, b.top + 4]], scene.roofs[i]);
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 4; row++) {
        const wx = b.x + 10 + col * 19, wy = b.top + 12 + row * 24;
        if (wy + 16 > 262) continue;
        let lit = rand() < scene.litChance;
        if (i === 0 && col === 1 && row === 1 && has('window')) lit = !night;
        if (i === 0 && col === 1 && row === 1 && !has('window')) lit = night;
        rect(c, wx, wy, 13, 16, lit ? '#ffca6a' : (night ? '#22314e' : '#7fa8bc'));
        line(c, wx + 6.5, wy, wx + 6.5, wy + 16, 'rgba(60,45,35,0.45)', 1.4);
      }
    }
  });

  // Chimney on the fourth house, smoke only when the difference says so.
  rect(c, 318, 140, 15, 30, '#7a5a4e');
  rect(c, 315, 136, 21, 7, '#654a40');
  if (has('smoke')) {
    for (const [x, y, r] of [[330, 124, 9], [342, 108, 12], [358, 90, 15]]) {
      circle(c, x, y, r, 'rgba(240,244,248,0.85)');
    }
  }

  // Fish-market awning over the second house's shopfront.
  const awnA = has('awning') ? '#e9b44c' : '#c9503c';
  const awnB = has('awning') ? '#c9503c' : '#f6ead2';
  for (let i = 0; i < 6; i++) {
    poly(c, [
      [100 + i * 13, 238], [113 + i * 13, 238],
      [117 + i * 13, 254], [104 + i * 13, 254],
    ], i % 2 ? awnB : awnA);
  }
  rect(c, 108, 254, 58, 14, night ? '#3a2f28' : '#8a6a4e');

  // Painted sign on the third house; a star joins the fish on one side.
  rect(c, 172, 222, 54, 25, '#31597e');
  rect(c, 172, 222, 54, 4, '#e9b44c');
  c.fillStyle = '#f2e3c2';
  c.beginPath(); c.ellipse(192, 236, 11, 5.5, 0, 0, Math.PI * 2); c.fill();
  poly(c, [[202, 236], [211, 230], [211, 242]], '#f2e3c2');
  circle(c, 187, 234.5, 1.6, '#31597e');
  if (has('sign')) {
    c.fillStyle = '#ffd678';
    c.font = 'bold 15px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('★', 216, 242);
  }

  // The fourth house's door.
  rect(c, 274, 238, 24, 30, has('door') ? '#3f7d5a' : '#31597e');
  circle(c, 293, 254, 2.4, '#e9b44c');

  // Bunting strung across the rooftops.
  c.beginPath();
  c.moveTo(24, 168);
  c.quadraticCurveTo(214, 196, 404, 156);
  c.strokeStyle = 'rgba(50,40,35,0.55)'; c.lineWidth = 1.8; c.stroke();
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15;
    const x = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 214 + t * t * 404;
    const y = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 196 + t * t * 156;
    let fill = BUNTING[i % BUNTING.length];
    if (i === 7 && has('bunting')) fill = '#f4f0e6';
    poly(c, [[x - 8, y], [x + 8, y], [x, y + 15]], fill);
  }

  // Lighthouse on the point, beam sweeping at midnight.
  if (night) {
    poly(c, [[486, 114], [196, 196], [226, 252]], 'rgba(255,240,190,0.16)');
  }
  for (let band = 0; band < 6; band++) {
    const y0 = 124 + band * 24;
    const inset = band * 1.6;
    let fill = band % 2 ? '#f0e6d4' : '#c9503c';
    if (band === 3 && has('stripe')) fill = '#f0e6d4';
    poly(c, [
      [472 + inset, y0], [500 - inset, y0],
      [501.6 - inset, y0 + 24], [470.4 + inset, y0 + 24],
    ], fill);
  }
  rect(c, 466, 118, 40, 8, '#33414e');
  rect(c, 474, 100, 24, 18, night ? '#ffd678' : '#b9cdd6');
  poly(c, [[470, 100], [502, 100], [486, 84]], '#33414e');
  poly(c, [[452, 268], [520, 268], [506, 252], [466, 252]], night ? '#2c3644' : '#5d6a72');

  // Quay, lamps, crates, cat.
  rect(c, 0, 268, PANEL_W, 26, scene.quay);
  rect(c, 0, 268, PANEL_W, 5, 'rgba(255,255,255,0.22)');
  for (let x = 16; x < PANEL_W; x += 44) line(c, x, 276, x, 292, 'rgba(0,0,0,0.16)', 2);
  lampPost(c, 70, night, night);
  lampPost(c, 452, night !== has('lamp'), night);
  const crate = (x, y) => {
    rect(c, x, y, 30, 24, '#a87c50');
    line(c, x, y, x + 30, y + 24, 'rgba(90,60,35,0.6)', 2);
    line(c, x + 30, y, x, y + 24, 'rgba(90,60,35,0.6)', 2);
    c.strokeStyle = 'rgba(90,60,35,0.8)'; c.lineWidth = 2; c.strokeRect(x, y, 30, 24);
  };
  crate(404, 244);
  if (has('crate')) crate(404, 220);
  const catHere = (scene.id !== 'noon') !== has('cat');
  if (catHere) harbourCat(c, 238, 276, night ? '#2e2a33' : '#4a4038');

  // Water, wavelets and the lighthouse reflection.
  rect(c, 0, 294, PANEL_W, PANEL_H - 294, grad(c, 294, PANEL_H, scene.sea[0], scene.sea[1]));
  for (let i = 0; i < 46; i++) {
    const x = rand() * (PANEL_W - 30), y = 302 + rand() * 108, w = 12 + rand() * 26;
    line(c, x, y, x + w, y, `rgba(255,255,255,${0.1 + rand() * 0.16})`, 2);
  }
  const reflBroken = has('reflection');
  for (let i = 0; i < 9; i++) {
    if (reflBroken && i % 2 === 1) continue;
    const y = 302 + i * 11;
    const w = 30 - i * 2 + (reflBroken ? (i % 3) * 7 : 0);
    const x = 486 - w / 2 + (reflBroken ? (i - 4) * 3 : Math.sin(i * 1.7) * 3);
    line(c, x, y, x + w, y, i % 2 ? 'rgba(240,230,212,0.4)' : 'rgba(201,80,60,0.45)', 4);
  }
  if (!night) {
    for (let i = 0; i < 7; i++) {
      const y = 304 + i * 13, w = 26 - i * 2;
      line(c, 92 - w / 2 + Math.sin(i * 2.1) * 3, y, 92 + w / 2, y, 'rgba(255,217,138,0.4)', 4);
    }
  }

  // Boats and buoy.
  boat(c, 150, 332, 1, '#8a4a3a', '#f6ead2', has('flag') ? '#d95f4b' : '#2e8f86',
    has('sailnum') ? '9' : '7');
  boat(c, 392, 344, 0.78, '#31597e', has('boatb') ? '#d95f4b' : '#eef2f0', '#e9b44c', null);
  poly(c, [[500, 374], [524, 374], [518, 356], [506, 356]], has('buoy') ? '#2e8f86' : '#d95f4b');
  rect(c, 505, 363, 14, 5, '#f6ead2');
  line(c, 494, 380, 530, 380, 'rgba(255,255,255,0.3)', 3);

  // The jumping fish, only on the changed side at midnight.
  if (has('wave')) {
    c.save();
    c.translate(262, 384);
    c.rotate(-0.5);
    c.fillStyle = '#bcd8e2';
    c.beginPath(); c.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2); c.fill();
    poly(c, [[15, 0], [27, -8], [27, 8]], '#8fb8c8');
    circle(c, -10, -2, 2, '#20303a');
    c.restore();
    for (const dx of [-16, 0, 16]) {
      c.beginPath(); c.arc(262 + dx, 398, 7, Math.PI, Math.PI * 2);
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.4; c.stroke();
    }
  }
}
