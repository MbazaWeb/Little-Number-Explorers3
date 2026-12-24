// Age 3 — Nursery — Find the shape from its name (text → shape).
import { pick, shuffle } from '../shared.js';
import { shapes as SHAPES } from '../shared.js';

export const meta = { id:'shapeName', label:'Find the shape', icon:'🔷' };

const BASIC_KEYS = ['circle', 'square', 'triangle', 'star'];
const BASIC = SHAPES.filter(s => BASIC_KEYS.includes(s.key));

export function find(r, age, profile, level, cc) {
  const target = pick(r, BASIC);
  const wrongs = shuffle(r, BASIC.filter(s => s.key !== target.key)).slice(0, cc - 1);
  const opts = shuffle(r, [target, ...wrongs]);
  return {
    kind: 'shape',
    prompt: 'Find the ' + target.label.toLowerCase() + '.',
    speak: 'Find the ' + target.label.toLowerCase() + '.',
    show: target.label,
    answer: target.key,
    options: opts.map(o => o.key),
    data: opts,
    hint: 'Look for the ' + target.label.toLowerCase() + ' shape.',
  };
}

export function generate(r, age, profile, level, cc) {
  return find(r, age, profile, level, cc);
}