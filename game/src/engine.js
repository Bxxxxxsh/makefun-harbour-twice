// Round rules, kept free of the DOM so they can be unit-tested in Node:
// guessing, streaks, the clock, hints and the star rating.

import { ROUND_SECONDS, HINTS_PER_ROUND } from './scenes.js';

export const MISS_PENALTY_SECONDS = 5;

export function newRound(scene) {
  return {
    scene,
    found: new Set(),
    misses: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    hintsLeft: HINTS_PER_ROUND,
    hintsUsed: 0,
    secondsLeft: ROUND_SECONDS,
    finished: false,
    won: false,
    lastFoundAt: new Map(),
  };
}

export function remaining(round) {
  return round.scene.diffs.length - round.found.size;
}

export function guess(round, x, y, now = 0) {
  if (round.finished) return { kind: 'over' };
  for (const diff of round.scene.diffs) {
    const dx = x - diff.x, dy = y - diff.y;
    if (dx * dx + dy * dy > diff.r * diff.r) continue;
    if (round.found.has(diff.id)) return { kind: 'already', diff };
    round.found.add(diff.id);
    round.lastFoundAt.set(diff.id, now);
    round.streak += 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
    const points = 100 + (round.streak - 1) * 25;
    round.score += points;
    if (remaining(round) === 0) {
      round.finished = true;
      round.won = true;
      round.score += Math.round(round.secondsLeft) * 2;
    }
    return { kind: 'hit', diff, points, streak: round.streak };
  }
  round.misses += 1;
  round.streak = 0;
  round.secondsLeft = Math.max(0, round.secondsLeft - MISS_PENALTY_SECONDS);
  if (round.secondsLeft <= 0) round.finished = true;
  return { kind: 'miss', penalty: MISS_PENALTY_SECONDS };
}

export function takeHint(round) {
  if (round.finished || round.hintsLeft <= 0) return null;
  const target = round.scene.diffs.find((diff) => !round.found.has(diff.id));
  if (!target) return null;
  round.hintsLeft -= 1;
  round.hintsUsed += 1;
  round.streak = 0;
  return target;
}

export function tick(round, dtSeconds) {
  if (round.finished) return round;
  round.secondsLeft = Math.max(0, round.secondsLeft - dtSeconds);
  if (round.secondsLeft <= 0) round.finished = true;
  return round;
}

export function starRating(round) {
  if (!round.won) return 0;
  let stars = 1;
  if (round.misses <= 3 && round.hintsUsed <= 1) stars += 1;
  if (round.misses === 0 && round.hintsUsed === 0 && round.secondsLeft >= 45) stars += 1;
  return stars;
}
