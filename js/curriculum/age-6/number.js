// Age 6 — Standard I — Number recognition 1–99.
import { rand, pick, shuffle, optionNums, word, nameOptions } from '../shared.js';

export const meta = { id:'number', label:'Number recognition', icon:'🔢' };

function rangeFor(level) {
  // L1–L5: 1–20; L6–L10: 1–50; L11–L15: 1–80; L16–L20: 1–99
  if (level <= 5) return [1, 20];
  if (level <= 10) return [1, 50];
  if (level <= 15) return [1, 80];
  return [1, 99];
}

// ---- sub-mode 1: find the number ----
export function find(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  return {
    kind: 'number',
    prompt: 'Find the number ' + n + '.',
    speak: 'Find the number ' + word(n) + '.',
    show: 'Find: ' + word(n),
    answer: n,
    options: optionNums(r, n, Math.max(hi, n + 5), cc, lo),
    hint: 'Look for the digits of ' + n + ' together as one number.',
  };
}

// ---- sub-mode 2: which number is between? ----
export function between(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const a = rand(r, lo, hi - 2);
  const b = a + 2;
  const ans = a + 1;
  const wrongs = new Set([a - 1, b + 1, a - 2, b + 2].filter(v => v >= 1 && v <= hi && v !== ans));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'number',
    prompt: 'Which number is between ' + a + ' and ' + b + '?',
    speak: 'Which number comes between ' + word(a) + ' and ' + word(b) + '?',
    show: a + '  ?  ' + b,
    answer: ans,
    options: shuffle(r, [ans, ...pool]),
    hint: 'Count on from ' + a + ' — the next number after ' + a + ' is ' + ans + '.',
  };
}

// ---- sub-mode 3: count objects and pick the number ----
const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function count(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, Math.min(hi, 20));
  const item = pick(r, ITEMS);
  // Build the display string: n copies of the emoji
  const display = Array.from({ length: n }, () => item).join(' ');
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see? Count them, then choose a number.',
    show: display,
    item,
    n,
    answer: n,
    options: optionNums(r, n, Math.max(hi, n + 5), cc, lo),
    hint: 'Count each picture one at a time, then choose the number.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['find','between','count']);
  if (m === 'find') return find(r, age, profile, level, cc);
  if (m === 'between') return between(r, age, profile, level, cc);
  return count(r, age, profile, level, cc);
}