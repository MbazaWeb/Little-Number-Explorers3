// Age 4 — Nursery — Compare groups (more/fewer) and numbers (1–10).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'compare', label:'More or less', icon:'⚖️' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function more(r, age, profile, level, cc) {
  const item = pick(r, ITEMS);
  let a, b;
  do { a = rand(r, 1, 10); b = rand(r, 1, 10); } while (a === b);
  const askMore = r() < 0.5;
  const leftIsAnswer = (askMore ? a > b : a < b);
  return {
    kind: 'compare',
    prompt: 'Which group has ' + (askMore ? 'more' : 'fewer') + '?',
    speak: 'Which group has ' + (askMore ? 'more' : 'fewer') + '?',
    a, b,
    item,
    answer: leftIsAnswer ? 'left' : 'right',
    options: ['left', 'right'],
    hint: 'Count each group. The group with ' + (askMore ? 'more' : 'fewer') + ' pictures is the answer.',
    more: askMore,
  };
}

export function numeric(r, age, profile, level, cc) {
  let a = rand(r, 1, 10);
  let b = rand(r, 1, 10);
  while (b === a) b = rand(r, 1, 10);
  const askGreater = r() < 0.5;
  const answer = askGreater ? Math.max(a, b) : Math.min(a, b);
  const wrong = askGreater ? Math.min(a, b) : Math.max(a, b);
  return {
    kind: 'numberCompare',
    prompt: 'Which number is the ' + (askGreater ? 'greater' : 'smaller') + '?',
    speak: 'Which number is ' + (askGreater ? 'greater' : 'smaller') + ': ' + word(a) + ' or ' + word(b) + '?',
    show: a + '  or  ' + b,
    answer,
    options: shuffle(r, [answer, wrong]),
    hint: 'The bigger number has more ones. Count out loud if you need to.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['more','numeric']);
  if (m === 'more') return more(r, age, profile, level, cc);
  return numeric(r, age, profile, level, cc);
}