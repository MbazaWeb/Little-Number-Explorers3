// Age 2 — Nursery (early) — Number recognition 1–3.
import { rand, pick, shuffle, word, nameOptions } from '../shared.js';

export const meta = { id:'number', label:'Number recognition', icon:'🔢' };

function rangeFor() { return [1, 3]; }

// Build exactly 3 distinct options
function opts3(r, n, max) {
  const set = new Set([n]);
  while (set.size < 3) {
    const x = rand(r, 1, max);
    set.add(x);
  }
  return shuffle(r, [...set]);
}

export function find(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor();
  const n = rand(r, lo, hi);
  return {
    kind: 'number',
    prompt: 'Find the number ' + n + '.',
    speak: 'Find the number ' + word(n) + '.',
    show: word(n),
    answer: n,
    options: opts3(r, n, hi),
    hint: 'Look for the digit ' + n + '.',
  };
}

export function name(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor();
  const n = rand(r, lo, hi);
  // Build 3 word options
  const nums = new Set([n]);
  while (nums.size < 3) nums.add(rand(r, lo, hi));
  const options = shuffle(r, [...nums].map(x => word(x)));
  return {
    kind: 'numberName',
    prompt: 'What is the name of this number?',
    speak: 'What is the name of this number? Choose ' + options.join(', ') + '.',
    show: String(n),
    answer: word(n),
    options,
    hint: 'Read the number: ' + n + '. What is it called?',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['find','name']);
  if (m === 'find') return find(r, age, profile, level, cc);
  return name(r, age, profile, level, cc);
}