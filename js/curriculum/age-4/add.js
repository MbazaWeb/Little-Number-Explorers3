// Age 4 — Nursery — Addition with objects (sum ≤ 10).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'add', label:'Addition', icon:'➕' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

// Strict sum ≤ 10
export function objects(r, age, profile, level, cc) {
  const a = rand(r, 1, 9);
  const b = rand(r, 1, 10 - a);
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
    options: optionNums(r, sum, 10, cc, 1),
    hint: 'Count all the pictures together.',
  };
}

export function numeric(r, age, profile, level, cc) {
  const a = rand(r, 1, 9);
  const b = rand(r, 1, 10 - a);
  const sum = a + b;
  return {
    kind: 'add',
    prompt: 'Add these numbers.',
    speak: word(a) + ' plus ' + word(b) + '.',
    show: a + ' + ' + b + ' = ?',
    a, b,
    answer: sum,
    options: optionNums(r, sum, 10, cc, 1),
    hint: 'Start with ' + a + ' and count on ' + b + ' more.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','numeric']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return numeric(r, age, profile, level, cc);
}