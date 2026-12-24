// Age 8 — Standard III — Time: units, 12-hour / 24-hour clock, calendar.
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'time', label:'Time', icon:'⏰' };

// ---- sub-mode 1: convert time units ----
const UNITS = [
  ['minutes','hour', 60],
  ['hours','day', 24],
  ['days','week', 7],
  ['days','year', 365],
  ['months','year', 12],
];

export function convert(r, age, profile, level, cc) {
  const [small, big, f] = pick(r, UNITS);
  const n = rand(r, 1, 10);
  const ans = n * f;
  return {
    kind: 'time',
    prompt: 'Convert ' + n + ' ' + big + (n > 1 ? 's' : '') + ' into ' + small + '.',
    speak: 'How many ' + small + ' are in ' + word(n) + ' ' + big + (n > 1 ? 's' : '') + '?',
    show: n + ' ' + big + (n > 1 ? 's' : '') + ' = ? ' + small,
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + f * 2, ans + 10), cc, 1),
    hint: '1 ' + big + ' = ' + f + ' ' + small + '. Multiply by ' + f + '.',
  };
}

// ---- sub-mode 2: 12-hour → 24-hour ----
export function clock24(r, age, profile, level, cc) {
  const hour12 = rand(r, 1, 12);
  const min = rand(r, 0, 59);
  const isPM = r() < 0.5;
  // 12 PM → 12:xx (noon); 12 AM → 00:xx (midnight); PM 1–11 → +12; AM 1–11 → same
  let hour24;
  if (hour12 === 12) hour24 = isPM ? 12 : 0;
  else hour24 = isPM ? hour12 + 12 : hour12;
  const hh = String(hour24).padStart(2, '0');
  const mm = String(min).padStart(2, '0');
  const answer = hh + ':' + mm;
  // Distractors
  const wrongs = new Set();
  [hour24 + 1, hour24 - 1, hour24 + 12, hour24 - 12].forEach(h => {
    if (h >= 0 && h <= 23) wrongs.add(String(h).padStart(2, '0') + ':' + mm);
  });
  return {
    kind: 'time',
    prompt: 'Write this time in 24-hour clock format.',
    speak: 'Write ' + hour12 + ':' + String(min).padStart(2, '0') + ' ' + (isPM ? 'PM' : 'AM') + ' in 24-hour clock.',
    show: hour12 + ':' + String(min).padStart(2, '0') + ' ' + (isPM ? 'PM' : 'AM') + ' = ?',
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'For PM times (except 12 PM), add 12 to the hour. 12 AM is 00:00. 12 PM is 12:00.',
  };
}

// ---- sub-mode 3: 24-hour → 12-hour ----
export function clock12(r, age, profile, level, cc) {
  const hour24 = rand(r, 0, 23);
  const min = rand(r, 0, 59);
  let hour12, suffix;
  if (hour24 === 0) { hour12 = 12; suffix = 'AM'; }
  else if (hour24 < 12) { hour12 = hour24; suffix = 'AM'; }
  else if (hour24 === 12) { hour12 = 12; suffix = 'PM'; }
  else { hour12 = hour24 - 12; suffix = 'PM'; }
  const mm = String(min).padStart(2, '0');
  const answer = hour12 + ':' + mm + ' ' + suffix;
  const wrongs = new Set();
  [hour12 + 1, hour12 - 1].forEach(h => { if (h >= 1 && h <= 12) wrongs.add(h + ':' + mm + ' ' + suffix); });
  // also flip suffix
  wrongs.add(hour12 + ':' + mm + ' ' + (suffix === 'AM' ? 'PM' : 'AM'));
  return {
    kind: 'time',
    prompt: 'Write this time in 12-hour clock format.',
    speak: 'Write ' + String(hour24).padStart(2, '0') + ':' + mm + ' in 12-hour clock.',
    show: String(hour24).padStart(2, '0') + ':' + mm + ' = ?',
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: '00:xx → 12:xx AM. 12:xx → 12:xx PM. 13:xx–23:xx → subtract 12 and write PM.',
  };
}

// ---- sub-mode 4: calendar facts ----
const CAL = [
  { q: 'How many months are in a year?', a: 12 },
  { q: 'How many days are in a week?', a: 7 },
  { q: 'How many days are in a year?', a: 365 },
  { q: 'How many days are in September?', a: 30 },
  { q: 'How many days are in February in a normal year?', a: 28 },
  { q: 'How many days are in February in a leap year?', a: 29 },
  { q: 'How many days are in December?', a: 31 },
  { q: 'How many hours are in a day?', a: 24 },
  { q: 'How many minutes are in an hour?', a: 60 },
  { q: 'How many weeks are in a year (about)?', a: 52 },
];

export function calendar(r, age, profile, level, cc) {
  const c = pick(r, CAL);
  return {
    kind: 'time',
    prompt: c.q,
    speak: c.q,
    show: c.q.replace('?', ''),
    answer: c.a,
    options: optionNums(r, c.a, Math.max(c.a + 5, c.a * 2), cc, 1),
    hint: 'Think of the calendar: months in a year, days in each month, hours in a day, minutes in an hour.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['convert','clock24','clock12','calendar']);
  if (m === 'convert') return convert(r, age, profile, level, cc);
  if (m === 'clock24') return clock24(r, age, profile, level, cc);
  if (m === 'clock12') return clock12(r, age, profile, level, cc);
  return calendar(r, age, profile, level, cc);
}