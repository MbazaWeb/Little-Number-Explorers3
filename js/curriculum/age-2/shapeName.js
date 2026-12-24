// Age 2 — Nursery (early) — Find the shape from its name (circle, square, triangle).
import { pick, shuffle } from '../shared.js';
import { shapes as SHAPES } from '../shared.js';

export const meta = { id:'shapeName', label:'Find the shape', icon:'🔷' };

const BASIC_KEYS = ['circle', 'square', 'triangle'];
const BASIC = SHAPES.filter(s => BASIC_KEYS.includes(s.key));

export function find(r, age, profile, level, cc) {
  const target = pick(r, BASIC);
  const opts = shuffle(r, BASIC);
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