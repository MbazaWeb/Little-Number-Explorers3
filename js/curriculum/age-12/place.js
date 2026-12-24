// Age 12 — Standard VII — Place value up to 1,000,000,000.
// Sub-generators: digit, value, expanded. All return a question object.
import { rand, pick, shuffle, optionNums, word, difficulty } from '../shared.js';

export const meta = { id:'place', label:'Place value', icon:'🏙️' };

// ---- sub-generator 1: which digit is in the X place? ----
export function digit(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const digits = Math.max(2, Math.min(10, d.placeDigits));
  const min = Math.pow(10, digits - 1);
  const max = Math.min(Number.MAX_SAFE_INTEGER, Math.pow(10, digits) - 1);
  const n = rand(r, min, max);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);
  const names = ['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands','millions','ten-millions','hundred-millions','billions'];
  const ans = Number(s[s.length - 1 - pos]);
  const placeName = names[pos];
  const grouped = n.toLocaleString('en-US');
  return {
    kind: 'place',
    prompt: 'Which digit is in the ' + placeName + ' place?',
    speak: 'In ' + word(n) + ', which digit is in the ' + placeName + ' place?',
    n,
    position: pos,
    answer: ans,
    options: optionNums(r, ans, 9, cc, 0),
    hint: 'Count place values from the right: ones, tens, hundreds, thousands, and so on.',
    show: grouped,
  };
}

// ---- sub-generator 2: value of a specific digit ----
export function value(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const digits = Math.max(2, Math.min(10, d.placeDigits));
  const min = Math.pow(10, digits - 1);
  const max = Math.min(Number.MAX_SAFE_INTEGER, Math.pow(10, digits) - 1);
  const n = rand(r, min, max);
  const s = String(n);
  const pos = rand(r, 0, s.length - 1);          // 0 = ones
  const digitHere = Number(s[s.length - 1 - pos]);
  const placeValue = digitHere * Math.pow(10, pos);
  // Make sure we don't ask for a zero digit (trivial answer = 0)
  if (digitHere === 0) return value(r, age, profile, level, cc);
  const names = ['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands','millions','ten-millions','hundred-millions','billions'];
  const placeName = names[pos];
  return {
    kind: 'place',
    prompt: 'What is the value of the digit ' + digitHere + ' in ' + n.toLocaleString('en-US') + '?',
    speak: 'What is the value of the digit ' + word(digitHere) + ' in ' + word(n) + '?',
    n,
    position: pos,
    digit: digitHere,
    answer: placeValue,
    options: (() => { const opts = new Set([placeValue, placeValue * 10, Math.max(1, Math.floor(placeValue / 10)), placeValue + Math.pow(10, pos), Math.max(1, placeValue - Math.pow(10, pos))]); const pool = shuffle(r, [...opts].filter(v => v !== placeValue && v > 0)).slice(0, cc - 1); return shuffle(r, [placeValue, ...pool]); })(),
    hint: 'Multiply the digit by its place value (' + placeName + ').',
    show: n.toLocaleString('en-US'),
  };
}

// ---- sub-generator 3: expanded form ----
export function expanded(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const digits = Math.max(3, Math.min(8, d.placeDigits));
  const min = Math.pow(10, digits - 1);
  const max = Math.min(Number.MAX_SAFE_INTEGER, Math.pow(10, digits) - 1);
  const n = rand(r, min, max);
  const s = String(n);
  const parts = [];
  for (let i = 0; i < s.length; i++) {
    const digit = Number(s[i]);
    if (digit === 0) continue;
    const place = Math.pow(10, s.length - 1 - i);
    parts.push(digit * place);
  }
  const answer = parts.join(' + ');
  // Wrong answers: same digits, wrong place values
  const wrongs = new Set();
  while (wrongs.size < Math.min(cc - 1, 6)) {
    const offset = rand(r, -3, 3);
    if (offset === 0) continue;
    const wrongParts = parts.map(p => Math.max(1, p + offset * Math.pow(10, rand(r, 0, s.length - 1))));
    const candidate = wrongParts.join(' + ');
    if (candidate !== answer) wrongs.add(candidate);
  }
  const options = shuffle(r, [answer, ...wrongs]).slice(0, Math.min(cc, 4));
  return {
    kind: 'place',
    prompt: 'Write ' + n.toLocaleString('en-US') + ' in expanded form.',
    speak: 'Which shows ' + word(n) + ' in expanded form?',
    n,
    answer,
    options,
    hint: 'Break the number into its place values and add them.',
    show: n.toLocaleString('en-US'),
  };
}

// ---- combined generator used by the registry ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['digit','value','expanded']);
  if (mode === 'digit') return digit(r, age, profile, level, cc);
  if (mode === 'value') return value(r, age, profile, level, cc);
  return expanded(r, age, profile, level, cc);
}