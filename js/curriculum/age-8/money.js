// Age 8 — Standard III — Money: shillings and cents (add, subtract, change, coins).
import { rand, pick, shuffle, optionNums } from '../shared.js';

export const meta = { id:'money', label:'Money', icon:'💰' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: add two amounts ----
export function addMoney(r, age, profile, level, cc) {
  const a = rand(r, 50, 500 + level * 20);
  const b = rand(r, 50, 500 + level * 20);
  const ans = a + b;
  return {
    kind: 'money',
    prompt: 'Add the amounts.',
    speak: 'What is ' + a + ' shillings plus ' + b + ' shillings?',
    show: a + ' sh + ' + b + ' sh = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Add the shillings: ' + a + ' + ' + b + '.',
  };
}

// ---- sub-mode 2: subtract ----
export function subMoney(r, age, profile, level, cc) {
  const a = rand(r, 200, 1000 + level * 30);
  const b = rand(r, 50, a - 50);
  const ans = a - b;
  return {
    kind: 'money',
    prompt: 'Subtract the amounts.',
    speak: 'What is ' + a + ' shillings minus ' + b + ' shillings?',
    show: a + ' sh − ' + b + ' sh = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract: ' + a + ' − ' + b + '.',
  };
}

// ---- sub-mode 3: change ----
export function change(r, age, profile, level, cc) {
  const pay = pick(r, [500, 1000, 2000, 5000, 10000]);
  const cost = rand(r, 50, pay - 50);
  const ans = pay - cost;
  return {
    kind: 'money',
    prompt: 'How much change?',
    speak: 'You pay ' + pay + ' shillings for an item costing ' + cost + ' shillings. How much change do you get?',
    show: 'Pay ' + pay + ' sh − Cost ' + cost + ' sh = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract the cost from the amount paid.',
  };
}

// ---- sub-mode 4: coins — which combination of coins/notes makes this amount? ----
const DENOMS = [50, 100, 200, 500, 1000, 2000, 5000, 10000];

export function coins(r, age, profile, level, cc) {
  const coin = pick(r, DENOMS);
  const count = rand(r, 2, 10);
  const total = coin * count;
  // Distractors: counts × different coin values
  const wrongs = new Set();
  for (let k = 1; k <= 15 && wrongs.size < cc - 1; k++) {
    const c = rand(r, 1, 20);
    const val = c * coin;
    if (val !== total) wrongs.add(c + ' × ' + coin + ' sh');
  }
  return {
    kind: 'money',
    prompt: 'How many coins of ' + coin + ' shillings make ' + total + ' shillings?',
    speak: 'How many ' + coin + '-shilling coins make ' + total + ' shillings?',
    show: total + ' sh = ? × ' + coin + ' sh coins',
    answer: count,
    options: optsFor(r, count, cc),
    hint: 'Divide the total by the value of one coin: ' + total + ' ÷ ' + coin + '.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['addMoney','subMoney','change','coins']);
  if (m === 'addMoney') return addMoney(r, age, profile, level, cc);
  if (m === 'subMoney') return subMoney(r, age, profile, level, cc);
  if (m === 'change') return change(r, age, profile, level, cc);
  return coins(r, age, profile, level, cc);
}