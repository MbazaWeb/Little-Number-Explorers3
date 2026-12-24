// Age 6 — Standard I — Simple word problems (≤ 99).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'word', label:'Word problems', icon:'📚' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function story(r, age, profile, level, cc) {
  const [name, place, thing] = pick(r, [
    ['Mia','basket','mangoes'],
    ['Amani','bag','marbles'],
    ['Zawadi','shelf','books'],
    ['Baraka','jar','sweets'],
    ['Neema','box','pencils'],
  ]);
  const op = pick(r, ['add','subtract']);
  if (op === 'add') {
    const a = rand(r, 5, 40);
    const b = rand(r, 3, Math.min(40, 99 - a));
    const ans = a + b;
    return {
      kind: 'word',
      op: 'add',
      prompt: 'Solve the story.',
      speak: name + ' has ' + word(a) + ' ' + thing + ' in a ' + place + '. ' + word(b) + ' more are added. How many ' + thing + ' are there now?',
      story: name + ' has ' + a + ' ' + thing + ' in a ' + place + '. ' + b + ' more are added. How many ' + thing + ' are there now?',
      a, b, answer: ans,
      options: optsFor(r, ans, cc),
      hint: 'Add the two amounts.',
    };
  }
  const a = rand(r, 20, 90);
  const b = rand(r, 3, a - 1);
  const ans = a - b;
  return {
    kind: 'word',
    op: 'subtract',
    prompt: 'Solve the story.',
    speak: name + ' has ' + word(a) + ' ' + thing + ' in a ' + place + '. ' + word(b) + ' are taken away. How many ' + thing + ' are left?',
    story: name + ' has ' + a + ' ' + thing + ' in a ' + place + '. ' + b + ' are taken away. How many ' + thing + ' are left?',
    a, b, answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract the amount taken away from the starting amount.',
  };
}

export function compare(r, age, profile, level, cc) {
  const [nameA, nameB, thing] = pick(r, [
    ['Mia', 'Amani', 'mangoes'],
    ['Zawadi', 'Baraka', 'books'],
    ['Neema', 'Joshua', 'pencils'],
    ['Aisha', 'Daniel', 'sweets'],
  ]);
  let a = rand(r, 5, 80), b = rand(r, 5, 80);
  while (b === a) b = rand(r, 5, 80);
  const ans = Math.abs(a - b);
  const bigger = a > b ? nameA : nameB;
  const smaller = a > b ? nameB : nameA;
  return {
    kind: 'word',
    op: 'compare',
    prompt: 'Solve the story.',
    speak: nameA + ' has ' + word(a) + ' ' + thing + '. ' + nameB + ' has ' + word(b) + ' ' + thing + '. How many more does ' + bigger + ' have than ' + smaller + '?',
    story: nameA + ' has ' + a + ' ' + thing + '. ' + nameB + ' has ' + b + ' ' + thing + '. How many more does ' + bigger + ' have than ' + smaller + '?',
    a, b, answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract the smaller number from the larger number.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['story','compare']);
  if (m === 'story') return story(r, age, profile, level, cc);
  return compare(r, age, profile, level, cc);
}