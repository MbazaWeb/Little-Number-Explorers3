// Age 5 — Pre-primary — Match objects with numbers (both directions).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'match', label:'Match objects and numbers', icon:'🔗' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

// ---- sub-mode 1: count objects, pick the number ----
export function objectsToNum(r, age, profile, level, cc) {
  const hi = level <= 5 ? 5 : level <= 10 ? 8 : 10;
  const n = rand(r, 1, hi);
  const item = pick(r, ITEMS);
  const display = Array.from({ length: n }, () => item).join('  ');
  return {
    kind: 'count',
    prompt: 'Count and pick the number.',
    speak: 'Count the pictures, then pick the number that matches.',
    show: display,
    item, n, answer: n,
    options: optionNums(r, n, hi, cc, 1),
    hint: 'Count each picture and choose the matching number.',
  };
}

// ---- sub-mode 2: pick the group that matches the number ----
export function numToObjects(r, age, profile, level, cc) {
  const hi = level <= 5 ? 5 : level <= 10 ? 8 : 10;
  const n = rand(r, 1, hi);
  const item = pick(r, ITEMS);
  // Build cc distinct counts (including n) — options are display strings
  const countSet = new Set([n]);
  while (countSet.size < cc) {
    const x = rand(r, 1, hi);
    if (!countSet.has(x)) countSet.add(x);
  }
  const counts = [...countSet];
  const groups = counts.map(k => ({
    count: k,
    display: Array.from({ length: k }, () => item).join(' '),
    isAnswer: k === n,
  }));
  const shuffled = shuffle(r, groups);
  return {
    kind: 'count',
    prompt: 'Which group shows ' + n + '?',
    speak: 'Which group shows ' + word(n) + ' pictures?',
    show: 'Find ' + n + ' ' + item,
    answer: shuffled.find(g => g.isAnswer).display,
    options: shuffled.map(g => g.display),
    data: shuffled.map(g => ({ key: g.display, label: g.count + ' ' + item })),
    hint: 'Count each group carefully.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objectsToNum','numToObjects']);
  if (m === 'objectsToNum') return objectsToNum(r, age, profile, level, cc);
  return numToObjects(r, age, profile, level, cc);
}