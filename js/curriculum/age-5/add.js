// Age 5 — Pre-primary — Addition with objects (sum ≤ 20).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'add', label:'Addition', icon:'➕' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

function sumRange(level) {
  // L1–L5: sum ≤ 5; L6–L10: sum ≤ 10; L11–L15: sum ≤ 15; L16–L20: sum ≤ 20
  if (level <= 5) return 5;
  if (level <= 10) return 10;
  if (level <= 15) return 15;
  return 20;
}

// ---- sub-mode 1: add objects (visual) ----
export function objects(r, age, profile, level, cc) {
  const hi = sumRange(level);
  const a = rand(r, 1, Math.max(1, hi - 1));
  const b = rand(r, 1, Math.max(1, hi - a));
  const sum = a + b;
  const item = pick(r, ITEMS);
  const show = Array.from({ length: a }, () => item).join(' ') + '  +  ' + Array.from({ length: b }, () => item).join(' ') + '  =  ?';
  return {
    kind: 'add',
    prompt: 'How many ' + item + ' altogether?',
    speak: 'How many pictures altogether?',
    show,
    item, a, b,
    answer: sum,
    options: optionNums(r, sum, Math.max(hi, sum + 2), cc, 0),
    hint: 'Count all the pictures together.',
  };
}

// ---- sub-mode 2: add numbers ----
export function numeric(r, age, profile, level, cc) {
  const hi = sumRange(level);
  const a = rand(r, 1, Math.max(1, hi - 1));
  const b = rand(r, 1, Math.max(1, hi - a));
  const sum = a + b;
  return {
    kind: 'add',
    prompt: 'Add these numbers.',
    speak: word(a) + ' plus ' + word(b) + '.',
    show: a + ' + ' + b + ' = ?',
    a, b,
    answer: sum,
    options: optionNums(r, sum, Math.max(hi, sum + 2), cc, 0),
    hint: 'Start with ' + a + ' and count on ' + b + ' more.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','numeric']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return numeric(r, age, profile, level, cc);
}