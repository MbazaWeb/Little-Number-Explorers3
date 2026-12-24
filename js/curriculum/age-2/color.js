// Age 2 — Nursery (early) — Basic colors: red, blue, yellow.
import { pick, shuffle } from '../shared.js';

export const meta = { id:'color', label:'Colors', icon:'🌈' };

const COLORS = [
  { key: 'red',    label: 'Red',    color: '#ef7276' },
  { key: 'blue',   label: 'Blue',   color: '#5499ed' },
  { key: 'yellow', label: 'Yellow', color: '#f4b746' },
];

export function name(r, age, profile, level, cc) {
  const chosen = pick(r, COLORS);
  const options = shuffle(r, COLORS);
  return {
    kind: 'color',
    prompt: 'What color is this?',
    speak: 'What color is this?',
    show: 'A color',
    visual: true,
    sample: { color: chosen.color, label: chosen.label },
    answer: chosen.key,
    options: options.map(o => o.key),
    data: options,
    hint: 'Look at the color. Say its name.',
  };
}

export function generate(r, age, profile, level, cc) {
  return name(r, age, profile, level, cc);
}