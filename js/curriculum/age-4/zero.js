// Age 4 — Nursery — The concept of zero.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'zero', label:'Zero', icon:'0️⃣' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function recognize(r, age, profile, level, cc) {
  const wrongs = [1, 2, 3, 4, 5];
  return {
    kind: 'number',
    visual: true,
    n: 0,
    prompt: 'What number is this?',
    speak: 'What number is this?',
    show: '0',
    answer: 0,
    options: shuffle(r, [0, ...shuffle(r, wrongs).slice(0, cc - 1)]),
    hint: 'Zero means nothing — no things at all.',
  };
}

export function none(r, age, profile, level, cc) {
  const item = pick(r, ITEMS);
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see?',
    show: '(no pictures)',
    item, n: 0,
    answer: 0,
    options: shuffle(r, [0, ...shuffle(r, [1, 2, 3, 4]).slice(0, cc - 1)]),
    hint: 'There are no pictures. That means zero — 0.',
  };
}

export function subtractToZero(r, age, profile, level, cc) {
  const n = rand(r, 1, 10);
  return {
    kind: 'subtract',
    prompt: 'Take them all away. How many are left?',
    speak: word(n) + ' minus ' + word(n) + '. How many are left?',
    show: n + ' − ' + n + ' = ?',
    a: n, b: n,
    answer: 0,
    options: (() => {
      const wrongs = [...new Set([1, 2, 3, n, n+1, n+2, n+3].filter(v => v > 0 && v !== 0))];
      const pool = shuffle(r, wrongs).slice(0, cc - 1);
      return shuffle(r, [0, ...pool]);
    })(),
    hint: 'If you take all of a number away, nothing is left. Nothing means zero — 0.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['recognize','none','subtractToZero']);
  if (m === 'recognize') return recognize(r, age, profile, level, cc);
  if (m === 'none') return none(r, age, profile, level, cc);
  return subtractToZero(r, age, profile, level, cc);
}