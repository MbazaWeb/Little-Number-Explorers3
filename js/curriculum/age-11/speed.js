// Age 11 — Standard VI — Speed, distance, time (and m/s ↔ km/h).
import { rand, pick, shuffle, word, optionNums } from '../shared.js';

export const meta = { id:'speed', label:'Speed, distance, time', icon:'🏃' };

export function speed(r, age, profile, level, cc) {
  const s = rand(r, 4, 20 + level * 4);
  const t = rand(r, 2, 3 + Math.floor(level / 5));
  const dist = s * t;
  return {
    kind: 'speed',
    prompt: 'Find the speed.',
    speak: 'A car travels ' + word(dist) + ' kilometres in ' + word(t) + ' hours. What is its speed in km/h?',
    show: 'distance = ' + dist + ' km,  time = ' + t + ' h,  speed = ?',
    answer: s,
    options: optionNums(r, s, Math.max(s + 20, s * 2), cc),
    hint: 'Speed = distance ÷ time.',
  };
}

export function distance(r, age, profile, level, cc) {
  const s = rand(r, 4, 20 + level * 4);
  const t = rand(r, 2, 3 + Math.floor(level / 5));
  const dist = s * t;
  return {
    kind: 'speed',
    prompt: 'Find the distance.',
    speak: 'A bus travels at ' + word(s) + ' kilometres per hour for ' + word(t) + ' hours. How far does it travel?',
    show: 'speed = ' + s + ' km/h,  time = ' + t + ' h,  distance = ?',
    answer: dist,
    options: optionNums(r, dist, Math.max(dist + 50, dist * 2), cc),
    hint: 'Distance = speed × time.',
  };
}

export function time(r, age, profile, level, cc) {
  const s = rand(r, 4, 20 + level * 4);
  const t = rand(r, 2, 3 + Math.floor(level / 5));
  const dist = s * t;
  return {
    kind: 'speed',
    prompt: 'Find the time.',
    speak: 'A cyclist covers ' + word(dist) + ' kilometres at ' + word(s) + ' kilometres per hour. How long does it take?',
    show: 'distance = ' + dist + ' km,  speed = ' + s + ' km/h,  time = ?',
    answer: t,
    options: optionNums(r, t, Math.max(t + 10, t * 2), cc),
    hint: 'Time = distance ÷ speed.',
  };
}

// Convert between km/h and m/s using the factor 5/18.
// km/h → m/s: multiply by 5/18. m/s → km/h: multiply by 18/5.
// Pick km/h values that are multiples of 18 → whole-number m/s results.
export function convert(r, age, profile, level, cc) {
  const kmh = 18 * rand(r, 1, Math.max(2, Math.min(10, 2 + Math.floor(level / 3))));
  const ms = kmh * 5 / 18;  // exact integer because kmh is a multiple of 18
  const dir = pick(r, ['kmh2ms','ms2kmh']);
  if (dir === 'kmh2ms') {
    return {
      kind: 'speed',
      prompt: 'Convert the speed to metres per second.',
      speak: 'Convert ' + word(kmh) + ' kilometres per hour to metres per second.',
      show: kmh + ' km/h = ? m/s',
      answer: ms,
      options: optionNums(r, ms, Math.max(ms + 10, ms * 2), cc),
      hint: 'To convert km/h to m/s, multiply by 5/18 (or divide by 18 then multiply by 5).',
    };
  }
  return {
    kind: 'speed',
    prompt: 'Convert the speed to kilometres per hour.',
    speak: 'Convert ' + word(ms) + ' metres per second to kilometres per hour.',
    show: ms + ' m/s = ? km/h',
    answer: kmh,
    options: optionNums(r, kmh, Math.max(kmh + 20, kmh * 2), cc),
    hint: 'To convert m/s to km/h, multiply by 18/5 (or divide by 5 then multiply by 18).',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['speed','distance','time','convert']);
  if (mode === 'speed') return speed(r, age, profile, level, cc);
  if (mode === 'distance') return distance(r, age, profile, level, cc);
  if (mode === 'time') return time(r, age, profile, level, cc);
  return convert(r, age, profile, level, cc);
}