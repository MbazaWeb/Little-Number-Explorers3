// Age 8 — Standard III — Place value to 100,000.
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'place', label:'Place value', icon:'🏙️' };

const NAMES = ['ones','tens','hundreds','thousands','ten-thousands'];

function digitsFor(level) {
  // L1–L5: 3 digits; L6–L10: 4 digits; L11–L15: 5 digits; L16–L20: 5 digits (harder)
  if (level <= 5) return 3;
  if (level <= 10) return 4;
  return 5;
}

export function digit(r, age, profile, level, cc) {
  const digits = digitsFor(level);
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  const n = rand(r, min, max);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);
  const ans = Number(s[s.length - 1 - pos]);
  return {
    kind: 'place',
    prompt: 'Which digit is in the ' + NAMES[pos] + ' place?',
    speak: 'In ' + word(n) + ', which digit is in the ' + NAMES[pos] + ' place?',
    n, position: pos, answer: ans,
    options: optionNums(r, ans, 9, cc, 0),
    hint: 'Count places from the right: ones, tens, hundreds, thousands, ten-thousands.',
    show: n.toLocaleString('en-US'),
  };
}

export function value(r, age, profile, level, cc) {
  const digits = digitsFor(level);
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  const n = rand(r, min, max);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);
  const digitHere = Number(s[s.length - 1 - pos]);
  if (digitHere === 0) return value(r, age, profile, level, cc);
  const placeValue = digitHere * Math.pow(10, pos);
  const opts = new Set([placeValue, placeValue * 10, Math.max(1, Math.floor(placeValue / 10)), placeValue + Math.pow(10, pos), Math.max(1, placeValue - Math.pow(10, pos))]);
  const pool = shuffle(r, [...opts].filter(v => v !== placeValue && v > 0)).slice(0, cc - 1);
  return {
    kind: 'place',
    prompt: 'What is the value of the digit ' + digitHere + ' in ' + n.toLocaleString('en-US') + '?',
    speak: 'What is the value of the digit ' + word(digitHere) + ' in ' + word(n) + '?',
    n, position: pos, digit: digitHere, answer: placeValue,
    options: shuffle(r, [placeValue, ...pool]),
    hint: 'Multiply the digit by its place value (' + NAMES[pos] + ').',
    show: n.toLocaleString('en-US'),
  };
}

export function expanded(r, age, profile, level, cc) {
  const digits = digitsFor(level);
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  const n = rand(r, min, max);
  const s = String(n);
  const parts = [];
  for (let i = 0; i < s.length; i++) {
    const digit = Number(s[i]);
    if (digit === 0) continue;
    parts.push(digit * Math.pow(10, s.length - 1 - i));
  }
  const answer = parts.join(' + ');
  const wrongs = new Set();
  while (wrongs.size < Math.min(cc - 1, 4)) {
    const offset = rand(r, -3, 3);
    if (offset === 0) continue;
    const wrongParts = parts.map(p => Math.max(1, p + offset * Math.pow(10, rand(r, 0, s.length - 1))));
    const candidate = wrongParts.join(' + ');
    if (candidate !== answer) wrongs.add(candidate);
  }
  return {
    kind: 'place',
    prompt: 'Write ' + n.toLocaleString('en-US') + ' in expanded form.',
    speak: 'Which shows ' + word(n) + ' in expanded form?',
    n, answer,
    options: shuffle(r, [answer, ...wrongs]).slice(0, Math.min(cc, 4)),
    hint: 'Break the number into its place values and add them.',
    show: n.toLocaleString('en-US'),
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['digit','value','expanded']);
  if (mode === 'digit') return digit(r, age, profile, level, cc);
  if (mode === 'value') return value(r, age, profile, level, cc);
  return expanded(r, age, profile, level, cc);
}