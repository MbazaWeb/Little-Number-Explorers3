// Age 4 — Nursery — Subtraction with objects (1–10, non-negative).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'subtract', label:'Subtraction', icon:'➖' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function objects(r, age, profile, level, cc) {
  const a = rand(r, 2, 10);
  const b = rand(r, 1, a - 1);
  const diff = a - b;
  const item = pick(r, ITEMS);
  const remaining = Array.from({ length: diff }, () => item).join(' ');
  const taken = Array.from({ length: b }, () => item).join(' ');
  return {
    kind: 'subtract',
    prompt: 'How many ' + item + ' are left?',
    speak: 'Take ' + word(b) + ' away from ' + word(a) + '. How many are left?',
    show: remaining + '  |  ' + taken + ' taken away',
    item, a, b,
    answer: diff,
    options: optionNums(r, diff, 10, cc, 0),
    hint: 'Count the pictures that are NOT taken away.',
  };
}

export function numeric(r, age, profile, level, cc) {
  const a = rand(r, 2, 10);
  const b = rand(r, 1, a - 1);
  const diff = a - b;
  return {
    kind: 'subtract',
    prompt: 'Subtract these numbers.',
    speak: word(a) + ' minus ' + word(b) + '.',
    show: a + ' − ' + b + ' = ?',
    a, b,
    answer: diff,
    options: optionNums(r, diff, 10, cc, 0),
    hint: 'Start with ' + a + ' and count back ' + b + '.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','numeric']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return numeric(r, age, profile, level, cc);
}