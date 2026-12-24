// Age 5 — Pre-primary — Subtraction with objects (non-negative results).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'subtract', label:'Subtraction', icon:'➖' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

function maxFor(level) {
  if (level <= 5) return 5;
  if (level <= 10) return 10;
  if (level <= 15) return 15;
  return 20;
}

// ---- sub-mode 1: take away objects ----
export function objects(r, age, profile, level, cc) {
  const hi = maxFor(level);
  const a = rand(r, 2, hi);            // starting amount
  const b = rand(r, 1, a - 1);          // take away — always less than a
  const diff = a - b;
  const item = pick(r, ITEMS);
  // Show a objects, with the last b visually "taken away" (crossed out by wrapping)
  const remaining = Array.from({ length: a - b }, () => item).join(' ');
  const taken = Array.from({ length: b }, () => item).join(' ');
  const show = remaining + '  |  ' + taken + ' taken away';
  return {
    kind: 'subtract',
    prompt: 'How many ' + item + ' are left?',
    speak: 'Take ' + word(b) + ' away from ' + word(a) + '. How many are left?',
    show,
    item, a, b,
    answer: diff,
    options: optionNums(r, diff, Math.max(hi, a), cc, 0),
    hint: 'Count the pictures that are NOT taken away.',
  };
}

// ---- sub-mode 2: subtract numbers ----
export function numeric(r, age, profile, level, cc) {
  const hi = maxFor(level);
  const a = rand(r, 2, hi);
  const b = rand(r, 1, a - 1);
  const diff = a - b;
  return {
    kind: 'subtract',
    prompt: 'Subtract these numbers.',
    speak: word(a) + ' minus ' + word(b) + '.',
    show: a + ' − ' + b + ' = ?',
    a, b,
    answer: diff,
    options: optionNums(r, diff, Math.max(hi, a), cc, 0),
    hint: 'Start with ' + a + ' and count back ' + b + '.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','numeric']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return numeric(r, age, profile, level, cc);
}