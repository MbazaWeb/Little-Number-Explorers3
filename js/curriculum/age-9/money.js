// Age 9 — Standard IV — Money (multiply, divide, change, coins).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'money', label:'Money', icon:'💰' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function multiply(r, age, profile, level, cc) {
  const [item, price] = pick(r, [
    ['pencils', 50],
    ['books', 250],
    ['notebooks', 200],
    ['pens', 100],
    ['apples', 75],
    ['oranges', 30],
    ['tickets', 500],
  ]);
  const n = rand(r, 2, Math.max(3, Math.min(15, 3 + Math.floor(level / 2))));
  const ans = price * n;
  return {
    kind: 'money',
    prompt: 'Solve the money problem.',
    speak: 'Each ' + item.replace(/s$/,'') + ' costs ' + word(price) + ' shillings. How much do ' + word(n) + ' ' + item + ' cost?',
    show: n + ' ' + item + ' × ' + price + ' sh = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Multiply the price of one item by the number of items.',
  };
}

export function divide(r, age, profile, level, cc) {
  const dv = pick(r, [2, 3, 4, 5, 6, 7, 8, 10]);
  const q = rand(r, 50, 500);
  const total = dv * q;
  return {
    kind: 'money',
    prompt: 'Solve the money problem.',
    speak: word(total) + ' shillings are shared equally among ' + word(dv) + ' children. How much does each child get?',
    show: total + ' sh ÷ ' + dv + ' = ?',
    answer: q,
    options: optsFor(r, q, cc),
    hint: 'Divide the total amount by the number of children.',
  };
}

// Convert — how many of a coin make a total?
export function coins(r, age, profile, level, cc) {
  const coin = pick(r, [50, 100, 200, 500]);
  const n = rand(r, 2, 10);
  const total = coin * n;
  return {
    kind: 'money',
    prompt: 'How many coins?',
    speak: 'How many ' + word(coin) + '-shilling coins make ' + word(total) + ' shillings?',
    show: total + ' sh = ? × ' + coin + ' sh coins',
    answer: n,
    options: optsFor(r, n, cc),
    hint: 'Divide the total amount by the value of one coin.',
  };
}

// Change — pay with a note, subtract the cost
export function change(r, age, profile, level, cc) {
  const pay = pick(r, [500, 1000, 2000, 5000, 10000]);
  const cost = rand(r, 50, pay - 50);
  const ans = pay - cost;
  return {
    kind: 'money',
    prompt: 'How much change?',
    speak: 'You pay ' + word(pay) + ' shillings for an item that costs ' + word(cost) + ' shillings. How much change do you get?',
    show: 'Pay ' + pay + ' sh − Cost ' + cost + ' sh = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract the cost from the amount paid.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['multiply','divide','coins','change']);
  if (m === 'multiply') return multiply(r, age, profile, level, cc);
  if (m === 'divide') return divide(r, age, profile, level, cc);
  if (m === 'coins') return coins(r, age, profile, level, cc);
  return change(r, age, profile, level, cc);
}