// Harbour, Twice — page wiring: pre-rendered panels, gold rings on the
// differences found, a pulsing hint ring, the brass keyboard cursor, and
// the menu / win / foghorn overlays. Rules live in engine.js, art in paint.js.

import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFS } from './scenes.js';
import { paintPanel } from './paint.js';
import { newRound, guess, takeHint, tick, remaining, starRating } from './engine.js';
import { sounds } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = [$('left'), $('right')];
const contexts = canvases.map((cv) => cv.getContext('2d'));

let sceneIndex = 0;
let round = null;
let baked = [null, null];       // offscreen copies of the two pictures
let hintTarget = null;
let hintUntil = 0;
let shakeUntil = 0;
let cursor = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
let totalScore = 0;
let cleared = new Set(); // harbours solved this sitting
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

function bake(scene) {
  baked = [0, 1].map((variant) => {
    const off = document.createElement('canvas');
    off.width = PANEL_W;
    off.height = PANEL_H;
    paintPanel(off.getContext('2d'), scene, variant);
    return off;
  });
}

function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const scene = SCENES[sceneIndex];
  $('sceneName').textContent = `${scene.name} — ${scene.sub}`;
  $('remaining').textContent = remaining(round);
  $('score').textContent = totalScore + round.score;
  $('clock').textContent = fmtClock(round.secondsLeft);
  $('streak').textContent = `×${round.streak}`;
  const bar = $('timerBar');
  bar.style.width = `${(round.secondsLeft / 150) * 100}%`;
  bar.classList.toggle('low', round.secondsLeft < 30);
  $('hintBtn').textContent = `Hint (${round.hintsLeft})`;
  $('hintBtn').disabled = round.hintsLeft <= 0 || round.finished;
  document.querySelectorAll('#tabs button').forEach((btn, i) => {
    btn.classList.toggle('active', i === sceneIndex);
    btn.textContent = `${SCENES[i].name}${cleared.has(i) ? ' ✓' : ''}`;
  });
}

function say(text) { $('message').textContent = text; }

function showOverlay(title, text, stars, buttons) {
  $('overlayTitle').textContent = title;
  $('overlayText').textContent = text;
  $('overlayStars').textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  const box = $('overlayButtons');
  box.innerHTML = '';
  for (const [label, action, ghost] of buttons) {
    const btn = document.createElement('button');
    btn.textContent = label;
    if (ghost) btn.className = 'ghost';
    btn.addEventListener('click', action);
    box.appendChild(btn);
  }
  $('overlay').hidden = false;
}

function hideOverlay() { $('overlay').hidden = true; }

function startScene(index, keepScore = true) {
  sceneIndex = index;
  if (!keepScore) { totalScore = 0; cleared = new Set(); }
  round = newRound(SCENES[index]);
  hintTarget = null;
  bake(SCENES[index]);
  hideOverlay();
  say(`Find ${SCENES[index].diffs.length} differences in ${SCENES[index].name}.`);
  refreshHud();
}

function finishRound() {
  totalScore += round.score;
  const scene = SCENES[sceneIndex];
  if (round.won) {
    cleared.add(sceneIndex);
    sounds.bell();
    const stars = starRating(round);
    const allDone = cleared.size === SCENES.length;
    const next = SCENES.findIndex((_, i) => !cleared.has(i));
    showOverlay(
      allDone ? 'Every harbour, twice over' : `${scene.name}, solved`,
      allDone
        ? `All ${TOTAL_DIFFS} differences found. Final score ${totalScore}. The cat approves.`
        : `Every difference found with ${fmtClock(round.secondsLeft)} to spare. ` +
          `Score so far ${totalScore}.`,
      stars,
      allDone
        ? [['Sail again', () => startScene(0, false)]]
        : [
            [`Next: ${SCENES[next].name}`, () => startScene(next)],
            ['Replay this harbour', () => startScene(sceneIndex), true],
          ],
    );
  } else {
    sounds.foghorn();
    showOverlay(
      'The fog rolled in',
      `${remaining(round)} difference${remaining(round) === 1 ? '' : 's'} stayed hidden in ` +
        `${scene.name}. The harbour will wait for you.`,
      0,
      [
        ['Try again', () => startScene(sceneIndex)],
        ['Back to the menu', showMenu, true],
      ],
    );
  }
  round.score = 0; // already folded into totalScore
  refreshHud();
}

function showMenu() {
  round = newRound(SCENES[sceneIndex]);
  bake(SCENES[sceneIndex]);
  refreshHud();
  showOverlay(
    'Harbour, Twice',
    'The same harbour, painted twice — but something changed between the two sittings. ' +
      'Three harbours, 24 differences, 2½ minutes each. Click a difference on either picture; ' +
      'a wrong click costs 5 seconds, and finding them in a row pays streak bonuses.',
    0,
    SCENES.map((scene, i) => [
      `${scene.name} · ${scene.diffs.length}`,
      () => startScene(i, false),
      i !== 0,
    ]),
  );
}

function attempt(x, y) {
  if (!round || round.finished || !$('overlay').hidden) return;
  const result = guess(round, x, y, performance.now());
  if (result.kind === 'hit') {
    sounds.found(result.streak);
    if (hintTarget && hintTarget.id === result.diff.id) hintTarget = null;
    say(`Found it — ${result.diff.label}. +${result.points}` +
      (result.streak > 1 ? ` (streak ×${result.streak})` : ''));
    if (round.finished) { refreshHud(); finishRound(); return; }
  } else if (result.kind === 'already') {
    say('That one is already ringed in gold.');
  } else if (result.kind === 'miss') {
    sounds.miss();
    shakeUntil = performance.now() + 260;
    say(`Nothing changed there. −${result.penalty} seconds.`);
    if (round.finished) { refreshHud(); finishRound(); return; }
  }
  refreshHud();
}

function useHint() {
  if (!round || !$('overlay').hidden) return;
  const target = takeHint(round);
  if (!target) { say('No hints left in this harbour.'); return; }
  hintTarget = target;
  hintUntil = performance.now() + 2400;
  sounds.hint();
  say('Something glints inside the pulsing ring…');
  refreshHud();
}

canvases.forEach((cv) => {
  cv.addEventListener('click', (event) => {
    const box = cv.getBoundingClientRect();
    attempt(
      ((event.clientX - box.left) / box.width) * PANEL_W,
      ((event.clientY - box.top) / box.height) * PANEL_H,
    );
  });
});

$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startScene(sceneIndex));

const tabs = $('tabs');
SCENES.forEach((scene, i) => {
  const btn = document.createElement('button');
  btn.className = 'ghost';
  btn.addEventListener('click', () => startScene(i));
  tabs.appendChild(btn);
});

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 26 : 13;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    cursor.visible = true;
    cursor.x = Math.min(PANEL_W - 6, Math.max(6, cursor.x + moves[event.key][0]));
    cursor.y = Math.min(PANEL_H - 6, Math.max(6, cursor.y + moves[event.key][1]));
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (cursor.visible) { attempt(cursor.x, cursor.y); event.preventDefault(); }
  } else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') startScene(sceneIndex);
  else if (['1', '2', '3'].includes(event.key)) startScene(Number(event.key) - 1);
});

function drawPanel(ctx, variant, now) {
  ctx.save();
  if (now < shakeUntil) ctx.translate(Math.sin(now / 18) * 3, 0);
  ctx.drawImage(baked[variant], 0, 0);
  for (const diff of round.scene.diffs) {
    if (!round.found.has(diff.id)) continue;
    const born = round.lastFoundAt.get(diff.id) || 0;
    const pop = shotMode ? 1 : Math.min(1, (now - born) / 220);
    const r = (diff.r + 4) * (0.6 + 0.4 * pop);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd678';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r + 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(90,55,10,0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // A small tick at the ring's shoulder.
    ctx.beginPath();
    ctx.moveTo(diff.x + r * 0.55, diff.y - r * 0.72);
    ctx.lineTo(diff.x + r * 0.78, diff.y - r * 0.45);
    ctx.lineTo(diff.x + r * 1.12, diff.y - r * 0.95);
    ctx.strokeStyle = '#ffd678';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (hintTarget && now < hintUntil) {
    const pulse = 1 + Math.sin(now / 160) * 0.16;
    ctx.beginPath();
    ctx.arc(hintTarget.x, hintTarget.y, (hintTarget.r + 14) * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(127,200,169,0.95)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([9, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (cursor.visible && variant === 0) {
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#e9b44c';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cursor.x - 21, cursor.y); ctx.lineTo(cursor.x - 9, cursor.y);
    ctx.moveTo(cursor.x + 9, cursor.y); ctx.lineTo(cursor.x + 21, cursor.y);
    ctx.moveTo(cursor.x, cursor.y - 21); ctx.lineTo(cursor.x, cursor.y - 9);
    ctx.moveTo(cursor.x, cursor.y + 9); ctx.lineTo(cursor.x, cursor.y + 21);
    ctx.stroke();
  }
  ctx.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (round && !shotMode && $('overlay').hidden && !round.finished) {
    tick(round, dt);
    refreshHud();
    if (round.finished) finishRound();
  }
  if (round && baked[0]) {
    drawPanel(contexts[0], 0, now);
    drawPanel(contexts[1], 1, now);
  }
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=dawn|noon|midnight|menu renders a real,
// mid-round state (some rings on, several still hiding) for the dossier.
function stageShot() {
  const index = SCENES.findIndex((s) => s.id === shotMode);
  if (shotMode === 'menu' || index < 0) { showMenu(); return; }
  startScene(index, false);
  const preFound = index === 2 ? 4 : 3;
  for (const diff of SCENES[index].diffs.slice(0, preFound)) {
    guess(round, diff.x, diff.y, 0);
  }
  round.secondsLeft = index === 0 ? 104 : index === 1 ? 88 : 121;
  if (index === 1) {
    const target = takeHint(round);
    hintTarget = target;
    hintUntil = performance.now() + 60_000;
  }
  refreshHud();
  say(index === 1
    ? 'Something glints inside the pulsing ring…'
    : `Found it — ${SCENES[index].diffs[preFound - 1].label}.`);
}

if (shotMode) stageShot();
else showMenu();
requestAnimationFrame(frame);
