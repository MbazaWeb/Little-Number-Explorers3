// Age 11 — Standard VI — Statistics (mean, median, mode, range) of ungrouped data.
import { rand, pick, shuffle, fmt2, optionNums } from '../shared.js';

export const meta = { id:'statistics', label:'Statistics', icon:'📊' };

// Build a small dataset of N integers in [min, max]. Mode mode is guaranteed by
// repeating the value twice. Numbers are shuffled so ordering is not given.
function makeSet(r, n, lo, hi, withDup) {
  const set = [];
  for (let i = 0; i < n; i++) set.push(rand(r, lo, hi));
  if (withDup) {
    // Force at least one duplicate so mode is well-defined
    const idx = rand(r, 0, n - 1);
    const otherIdx = (idx + 1 + rand(r, 0, n - 2)) % n;
    set[otherIdx] = set[idx];
  }
  return shuffle(r, set);
}

// ---- mean ----
export function mean(r, age, profile, level, cc) {
  const n = rand(r, 5, Math.min(9, 5 + Math.floor(level / 5)));
  const hi = Math.round(10 + level * 2);
  const set = [];
  for (let i = 0; i < n; i++) set.push(rand(r, 1, hi));
  const sum = set.reduce((a, b) => a + b, 0);
  // Force sum to be divisible by n so mean is exact
  const adjust = (n - (sum % n)) % n;
  set[0] += adjust;
  const newSum = set.reduce((a, b) => a + b, 0);
  const ans = newSum / n;
  const answer = Number.isInteger(ans) ? ans : fmt2(ans * 100);
  return {
    kind: 'statistics',
    prompt: 'Find the mean (average) of the data set.',
    speak: 'Find the mean of ' + set.join(', ') + '.',
    show: set.join('   '),
    answer: String(answer),
    options: (() => {
      const num = Number(answer);
      const cands = [num + 1, num - 1, num + 2, num + 5].map(v => String(v));
      const pool = shuffle(r, cands.filter(v => v !== String(answer))).slice(0, cc - 1);
      return shuffle(r, [String(answer), ...pool]);
    })(),
    hint: 'Mean = sum of the values ÷ number of values.',
    data: set,
  };
}

// ---- median ----
export function median(r, age, profile, level, cc) {
  const n = rand(r, 5, Math.min(9, 5 + Math.floor(level / 5)));
  const hi = Math.round(10 + level * 2);
  const set = makeSet(r, n, 1, hi, false);
  const sorted = [...set].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const ans = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const answer = Number.isInteger(ans) ? String(ans) : fmt2(ans * 100);
  const numAns = Number(answer);
  const wrongs = new Set([String(numAns + 1), String(numAns - 1), String(numAns + 2), String(numAns - 2)].filter(v => v !== answer));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'statistics',
    prompt: 'Find the median of the data set.',
    speak: 'Find the median of ' + set.join(', ') + '.',
    show: set.join('   '),
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'Put the values in order. The middle value (or the mean of the two middle values) is the median.',
    data: set,
  };
}

// ---- mode ----
export function mode(r, age, profile, level, cc) {
  const n = rand(r, 5, Math.min(9, 5 + Math.floor(level / 5)));
  const hi = Math.round(10 + level * 2);
  // Build set with clear mode: pick a value m, add it 3 times, rest distinct
  const m = rand(r, 1, hi);
  const set = [m, m, m];
  const used = new Set([m]);
  while (set.length < n) {
    const v = rand(r, 1, hi);
    if (!used.has(v)) { used.add(v); set.push(v); }
  }
  const answer = String(m);
  const wrongs = new Set([...used].filter(v => v !== m).map(String));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  const displayed = shuffle(r, set);
  return {
    kind: 'statistics',
    prompt: 'Find the mode of the data set.',
    speak: 'Find the mode of ' + displayed.join(', ') + '.',
    show: displayed.join('   '),
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'The mode is the value that appears most often.',
    data: displayed,
  };
}

// ---- range ----
export function range(r, age, profile, level, cc) {
  const n = rand(r, 5, Math.min(9, 5 + Math.floor(level / 5)));
  const hi = Math.round(10 + level * 2);
  const set = makeSet(r, n, 1, hi, false);
  const sorted = [...set].sort((a, b) => a - b);
  const ans = sorted[sorted.length - 1] - sorted[0];
  return {
    kind: 'statistics',
    prompt: 'Find the range of the data set.',
    speak: 'Find the range of ' + set.join(', ') + '.',
    show: set.join('   '),
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 10, ans * 2), cc),
    hint: 'Range = largest value − smallest value.',
    data: set,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['mean','median','mode','range']);
  if (m === 'mean') return mean(r, age, profile, level, cc);
  if (m === 'median') return median(r, age, profile, level, cc);
  if (m === 'mode') return mode(r, age, profile, level, cc);
  return range(r, age, profile, level, cc);
}