// Age 4 — Nursery — Number recognition 1–10.
import { rand, pick, shuffle, optionNums, word, nameOptions } from '../shared.js';

export const meta = { id:'number', label:'Number recognition', icon:'🔢' };

// Strict 1–10 — no growth with level for age 4
function rangeFor() { return [1, 10]; }

export function find(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor();
  const n = rand(r, lo, hi);
  return {
    kind: 'number',
    prompt: 'Find the number ' + n + '.',
    speak: 'Find the number ' + word(n) + '.',
    show: word(n),
    answer: n,
    options: optionNums(r, n, hi, cc, lo),
    hint: 'Look for the digits of ' + n + ' together as one number.',
  };
}

export function name(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor();
  const n = rand(r, lo, hi);
  const options = nameOptions(r, n, hi, cc);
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