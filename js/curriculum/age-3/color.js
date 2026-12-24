// Age 3 — Nursery — Recognise basic colors.
import { pick, shuffle } from '../shared.js';

export const meta = { id:'color', label:'Colors', icon:'🌈' };

// Basic colors — a subset of shared.js colors
const COLORS = [
  { key: 'red',    label: 'Red',    color: '#ef7276' },
  { key: 'blue',   label: 'Blue',   color: '#5499ed' },
  { key: 'yellow', label: 'Yellow', color: '#f4b746' },
  { key: 'green',  label: 'Green',  color: '#5dbd77' },
  { key: 'purple', label: 'Purple', color: '#ae78eb' },
  { key: 'orange', label: 'Orange', color: '#f39453' },
];

export function name(r, age, profile, level, cc) {
  const chosen = pick(r, COLORS);
  const wrongs = shuffle(r, COLORS.filter(c => c.key !== chosen.key)).slice(0, cc - 1);
  const options = shuffle(r, [chosen, ...wrongs]);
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