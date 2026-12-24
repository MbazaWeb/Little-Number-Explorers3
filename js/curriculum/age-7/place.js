// Age 7 — Standard II — Place value (numbers 100–1000).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'place', label:'Place value', icon:'🏙️' };

const NAMES = ['ones','tens','hundreds'];

function rangeFor(level) {
  // L1–L5: 100–400; L6–L10: 400–700; L11–L20: 700–1000
  if (level <= 5) return [100, 400];
  if (level <= 10) return [400, 700];
  return [700, 1000];
}

export function digit(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);
  const ans = Number(s[s.length - 1 - pos]);
  return {
    kind: 'place',
    prompt: 'Which digit is in the ' + NAMES[pos] + ' place?',
    speak: 'In ' + word(n) + ', which digit is in the ' + NAMES[pos] + ' place?',
    n, position: pos, answer: ans,
    options: optionNums(r, ans, 9, cc, 0),
    hint: 'Count places from the right: ones, tens, hundreds.',
    show: String(n),
  };
}

export function value(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);
  const digitHere = Number(s[s.length - 1 - pos]);
  if (digitHere === 0) return value(r, age, profile, level, cc);
  const placeValue = digitHere * Math.pow(10, pos);
  const opts = new Set([placeValue, placeValue * 10, Math.max(1, Math.floor(placeValue / 10)), placeValue + Math.pow(10, pos), Math.max(1, placeValue - Math.pow(10, pos))]);
  const pool = shuffle(r, [...opts].filter(v => v !== placeValue && v > 0)).slice(0, cc - 1);
  return {
    kind: 'place',
    prompt: 'What is the value of the digit ' + digitHere + ' in ' + n + '?',
    speak: 'What is the value of the digit ' + word(digitHere) + ' in ' + word(n) + '?',
    n, position: pos, digit: digitHere, answer: placeValue,
    options: shuffle(r, [placeValue, ...pool]),
    hint: 'Multiply the digit by its place value (' + NAMES[pos] + ').',
    show: String(n),
  };
}

export function expanded(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = rand(r, lo, hi);
  const s = String(n);
  const parts = [];
  for (let i = 0; i < s.length; i++) {
    const d = Number(s[i]);
    if (d === 0) continue;
    parts.push(d * Math.pow(10, s.length - 1 - i));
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
    prompt: 'Write ' + n + ' in expanded form.',
    speak: 'Which shows ' + word(n) + ' in expanded form?',
    n, answer,
    options: shuffle(r, [answer, ...wrongs]).slice(0, Math.min(cc, 4)),
    hint: 'Break the number into its place values and add them.',
    show: String(n),
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['digit','value','expanded']);
  if (m === 'digit') return digit(r, age, profile, level, cc);
  if (m === 'value') return value(r, age, profile, level, cc);
  return expanded(r, age, profile, level, cc);
}