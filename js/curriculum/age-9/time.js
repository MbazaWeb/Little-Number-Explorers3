// Age 9 — Standard IV — Time conversions and add/subtract.
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'time', label:'Time', icon:'⏰' };

// Convert seconds→minutes, minutes→hours, hours→minutes, or h+m→minutes
export function convert(r, age, profile, level, cc) {
  const mode = pick(r, ['sec2min','min2hr','hr2min','hm2min']);
  if (mode === 'sec2min') {
    const m = rand(r, 1, 30);
    const s = m * 60;
    return {
      kind: 'time',
      prompt: 'Convert ' + s + ' seconds into minutes.',
      speak: 'Change ' + word(s) + ' seconds into minutes.',
      show: s + ' seconds = ? minutes',
      answer: m,
      options: optionNums(r, m, Math.max(m + 15, m * 2), cc, 1),
      hint: '60 seconds = 1 minute. Divide by 60.',
    };
  }
  if (mode === 'min2hr') {
    const h = rand(r, 1, 12);
    const m = h * 60;
    return {
      kind: 'time',
      prompt: 'Convert ' + m + ' minutes into hours.',
      speak: 'Change ' + word(m) + ' minutes into hours.',
      show: m + ' minutes = ? hours',
      answer: h,
      options: optionNums(r, h, Math.max(h + 10, h * 2), cc, 1),
      hint: '60 minutes = 1 hour. Divide by 60.',
    };
  }
  if (mode === 'hr2min') {
    const h = rand(r, 1, 12);
    const m = h * 60;
    return {
      kind: 'time',
      prompt: 'Convert ' + h + ' hours into minutes.',
      speak: 'Change ' + word(h) + ' hours into minutes.',
      show: h + ' hours = ? minutes',
      answer: m,
      options: optionNums(r, m, Math.max(m + 120, m * 2), cc, 1),
      hint: '1 hour = 60 minutes. Multiply by 60.',
    };
  }
  // h + m → minutes
  const h = rand(r, 1, 6);
  const m = rand(r, 1, 59);
  const total = h * 60 + m;
  return {
    kind: 'time',
    prompt: 'Convert into minutes.',
    speak: 'Change ' + word(h) + ' hours and ' + word(m) + ' minutes into minutes.',
    show: h + ' h ' + m + ' min = ? min',
    answer: total,
    options: optionNums(r, total, Math.max(total + 60, total * 2), cc, 1),
    hint: 'Multiply the hours by 60, then add the minutes.',
  };
}

// Add two time amounts (in hours and minutes); result in minutes
export function add(r, age, profile, level, cc) {
  const h1 = rand(r, 1, 6), m1 = rand(r, 1, 59);
  const h2 = rand(r, 1, 6), m2 = rand(r, 1, 59);
  const total = (h1 + h2) * 60 + m1 + m2;
  return {
    kind: 'time',
    prompt: 'Add the two times.',
    speak: 'Add ' + word(h1) + ' hours ' + word(m1) + ' minutes and ' + word(h2) + ' hours ' + word(m2) + ' minutes. Give the answer in minutes.',
    show: h1 + ' h ' + m1 + ' min  +  ' + h2 + ' h ' + m2 + ' min  =  ? min',
    answer: total,
    options: optionNums(r, total, Math.max(total + 60, total * 2), cc, 1),
    hint: 'Convert both to minutes, then add.',
  };
}

// Subtract two time amounts (h1:m1 − h2:m2); result in minutes
export function subtract(r, age, profile, level, cc) {
  // make sure first > second
  let h1 = rand(r, 2, 8), m1 = rand(r, 1, 59);
  let h2 = rand(r, 1, h1 - 1), m2 = rand(r, 1, 59);
  let total = (h1 - h2) * 60 + (m1 - m2);
  if (total < 0) { [h1, h2] = [h2, h1]; [m1, m2] = [m2, m1]; total = (h1 - h2) * 60 + (m1 - m2); }
  if (total < 0) { total = Math.abs(total); }
  return {
    kind: 'time',
    prompt: 'Subtract the second time from the first.',
    speak: 'Subtract ' + word(h2) + ' hours ' + word(m2) + ' minutes from ' + word(h1) + ' hours ' + word(m1) + ' minutes. Give the answer in minutes.',
    show: h1 + ' h ' + m1 + ' min  −  ' + h2 + ' h ' + m2 + ' min  =  ? min',
    answer: total,
    options: optionNums(r, total, Math.max(total + 60, total * 2), cc, 1),
    hint: 'Convert both to minutes, then subtract.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['convert','add','subtract']);
  if (m === 'convert') return convert(r, age, profile, level, cc);
  if (m === 'add') return add(r, age, profile, level, cc);
  return subtract(r, age, profile, level, cc);
}