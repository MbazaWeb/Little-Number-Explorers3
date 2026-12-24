// Age 9 — Standard IV — Measurement conversions and add/subtract.
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'measure', label:'Measurements', icon:'📏' };

// [from, to, factor, decimalPlacesInAnswer?]
const CONVERSIONS = [
  ['cm','mm',10],
  ['m','cm',100],
  ['km','m',1000],
  ['g','mg',1000],
  ['kg','g',1000],
  ['tonnes','kg',1000],
  ['litres','ml',1000],
  ['m','mm',1000],
];

// convert(from → to)
export function convert(r, age, profile, level, cc) {
  const [from, to, f] = pick(r, CONVERSIONS);
  const top = Math.max(5, Math.min(99, 5 + level * 4));
  const n = rand(r, 1, top);
  const ans = n * f;
  return {
    kind: 'measure',
    prompt: 'Convert ' + n + ' ' + from + ' into ' + to + '.',
    speak: 'Change ' + word(n) + ' ' + from + ' into ' + to + '.',
    show: n + ' ' + from + ' = ? ' + to,
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + f * 2, ans + 10), cc, 1),
    hint: '1 ' + from + ' = ' + f + ' ' + to + '. Multiply by ' + f + '.',
  };
}

// add two quantities — combine units, result expressed in the smaller unit
export function add(r, age, profile, level, cc) {
  const [from, to, f] = pick(r, CONVERSIONS);
  const a = rand(r, 1, 20);
  const b = rand(r, 1, 20);
  const aSmall = rand(r, 1, f - 1);
  const bSmall = rand(r, 1, f - 1);
  const totalSmall = aSmall + bSmall;
  // Result: (a + b) * f + totalSmall, expressed in the smaller unit
  const answer = (a + b) * f + totalSmall;
  const show = a + ' ' + from + ' ' + aSmall + ' ' + to + ' + ' + b + ' ' + from + ' ' + bSmall + ' ' + to + ' = ? ' + to;
  return {
    kind: 'measure',
    prompt: 'Add the two measurements.',
    speak: 'Add ' + word(a) + ' ' + from + ' ' + word(aSmall) + ' ' + to + ' and ' + word(b) + ' ' + from + ' ' + word(bSmall) + ' ' + to + '. Give the answer in ' + to + '.',
    show,
    answer,
    options: optionNums(r, answer, Math.max(answer + f * 2, answer + 10), cc, 1),
    hint: 'Convert both to ' + to + ' first, then add.',
  };
}

// subtract — larger − smaller, result in smaller unit
export function subtract(r, age, profile, level, cc) {
  const [from, to, f] = pick(r, CONVERSIONS);
  let a = rand(r, 5, 25), b = rand(r, 1, a - 1);
  const aSmall = rand(r, 1, f - 1);
  const bSmall = rand(r, 1, f - 1);
  const totalSmall = (a - b) * f + (aSmall - bSmall);
  // ensure positive and clean
  const posSmall = Math.max(0, totalSmall);
  const show = a + ' ' + from + ' ' + aSmall + ' ' + to + ' − ' + b + ' ' + from + ' ' + bSmall + ' ' + to + ' = ? ' + to;
  return {
    kind: 'measure',
    prompt: 'Subtract the second measurement from the first.',
    speak: 'Subtract ' + word(b) + ' ' + from + ' ' + word(bSmall) + ' ' + to + ' from ' + word(a) + ' ' + from + ' ' + word(aSmall) + ' ' + to + '. Give the answer in ' + to + '.',
    show,
    answer: posSmall,
    options: optionNums(r, posSmall, Math.max(posSmall + f * 2, posSmall + 10), cc, 1),
    hint: 'Convert both to ' + to + ' first, then subtract.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['convert','add','subtract']);
  if (m === 'convert') return convert(r, age, profile, level, cc);
  if (m === 'add') return add(r, age, profile, level, cc);
  return subtract(r, age, profile, level, cc);
}