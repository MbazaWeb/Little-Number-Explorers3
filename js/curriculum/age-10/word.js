// Age 10 — Standard V — Word problems (buying/selling, money, two-step stories).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'word', label:'Word problems', icon:'📚' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1, ans + Math.max(5, Math.round(ans / 10))]
    .filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// Buying: unit rate
export function buying(r, age, profile, level, cc) {
  const perItem = rand(r, 10, Math.max(20, 50 + level * 5));
  const n = rand(r, 2, Math.max(3, Math.min(12, 3 + Math.floor(level / 2))));
  const total = perItem * n;
  const [item, place] = pick(r, [
    ['pencils','stationery shop'],
    ['books','bookshop'],
    ['mangoes','market'],
    ['oranges','market'],
    ['notebooks','stationery shop'],
    ['tickets','bus station'],
  ]);
  const askForUnit = r() < 0.5;
  if (askForUnit) {
    return {
      kind: 'word',
      op: 'buying',
      prompt: 'Solve the story.',
      speak: n + ' ' + item + ' cost ' + word(total) + ' shillings. How much does one cost?',
      story: n + ' ' + item + ' cost ' + total + ' shillings. How much does one cost?',
      answer: perItem,
      options: optsFor(r, perItem, cc),
      hint: 'Divide the total cost by the number of items.',
    };
  }
  return {
    kind: 'word',
    op: 'buying',
    prompt: 'Solve the story.',
    speak: 'One ' + item.replace(/s$/,'') + ' costs ' + word(perItem) + ' shillings. How much do ' + word(n) + ' cost?',
    story: 'One ' + item.replace(/s$/,'') + ' costs ' + perItem + ' shillings. How much do ' + n + ' cost?',
    answer: total,
    options: optsFor(r, total, cc),
    hint: 'Multiply the cost per item by the number of items.',
  };
}

// Money: earn/spend
export function money(r, age, profile, level, cc) {
  const has = rand(r, 100, 500 + level * 200);
  const spends = rand(r, 20, Math.min(has - 1, 100 + level * 100));
  const ans = has - spends;
  const askForSpent = r() < 0.5;
  if (askForSpent) {
    return {
      kind: 'word',
      op: 'money',
      prompt: 'Solve the story.',
      speak: 'Amina has ' + word(has) + ' shillings. She buys a book and has ' + word(ans) + ' shillings left. How much did the book cost?',
      story: 'Amina has ' + has + ' shillings. She buys a book and has ' + ans + ' shillings left. How much did the book cost?',
      answer: spends,
      options: optsFor(r, spends, cc),
      hint: 'Subtract what is left from what she started with.',
    };
  }
  return {
    kind: 'word',
    op: 'money',
    prompt: 'Solve the story.',
    speak: 'Amina has ' + word(has) + ' shillings. She spends ' + word(spends) + ' shillings on a book. How much does she have left?',
    story: 'Amina has ' + has + ' shillings. She spends ' + spends + ' shillings on a book. How much does she have left?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Subtract the amount spent from the starting amount.',
  };
}

// Two-step story: start with X, add Y, give away Z
export function story(r, age, profile, level, cc) {
  const start = rand(r, 20, 100 + level * 30);
  const add = rand(r, 10, 80 + level * 20);
  const give = rand(r, 5, start + add - 1);
  const ans = start + add - give;
  const [item, place] = pick(r, [
    ['books','library'],
    ['mangoes','basket'],
    ['marbles','jar'],
    ['stickers','album'],
    ['apples','basket'],
  ]);
  return {
    kind: 'word',
    op: 'story',
    prompt: 'Solve the story.',
    speak: 'A ' + place + ' has ' + word(start) + ' ' + item + '. ' + word(add) + ' more are added, then ' + word(give) + ' are removed. How many ' + item + ' are in the ' + place + ' now?',
    story: 'A ' + place + ' has ' + start + ' ' + item + '. ' + add + ' more are added, then ' + give + ' are removed. How many ' + item + ' are in the ' + place + ' now?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Add first, then subtract.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['buying','money','story']);
  if (mode === 'buying') return buying(r, age, profile, level, cc);
  if (mode === 'money') return money(r, age, profile, level, cc);
  return story(r, age, profile, level, cc);
}