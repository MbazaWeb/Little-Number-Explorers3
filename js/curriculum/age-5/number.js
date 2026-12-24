// Age 5 — Pre-primary — Number recognition 1–20.
import { rand, pick, shuffle, optionNums, word, nameOptions } from '../shared.js';

export const meta = { id:'number', label:'Number recognition', icon:'🔢' };

function rangeFor(level) {
  // L1–L5: 1–5; L6–L10: 1–10; L11–L15: 1–15; L16–L20: 1–20
  if (level <= 5) return [1, 5];
  if (level <= 10) return [1, 10];
  if (level <= 15) return [1, 15];
  return [1, 20];
}

// ---- sub-mode 1: find the number ----
export function find(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  return {
    kind: 'number',
    prompt: 'Find the number ' + n + '.',
    speak: 'Find the number ' + word(n) + '.',
    show: word(n),
    answer: n,
    options: optionNums(r, n, Math.max(hi, n + 3), cc, lo),
    hint: 'Look for the digits of ' + n + ' together as one number.',
  };
}

// ---- sub-mode 2: what is the name of this number? ----
export function name(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  const options = nameOptions(r, n, Math.max(hi, n + 3), cc);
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