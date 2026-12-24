// Age 8 — Standard III — Measurement (units of length, mass, volume + simple conversions).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'measure', label:'Measurements', icon:'📏' };

// A) Which unit measures this object?
const LENGTH_ITEMS = [
  { item: 'a pencil', unit: 'cm', why: 'A pencil is about 15 cm long.' },
  { item: 'a ruler', unit: 'cm', why: 'A ruler is about 30 cm long.' },
  { item: 'a classroom', unit: 'm', why: 'A classroom is about 8 m long.' },
  { item: 'a football field', unit: 'm', why: 'A football field is about 100 m long.' },
  { item: 'a road between two towns', unit: 'km', why: 'Roads are measured in kilometres.' },
  { item: 'a bus journey', unit: 'km', why: 'Long distances are measured in kilometres.' },
];

const MASS_ITEMS = [
  { item: 'a pencil', unit: 'g', why: 'A pencil weighs about 5 g.' },
  { item: 'an apple', unit: 'g', why: 'An apple weighs about 200 g.' },
  { item: 'a bag of rice', unit: 'kg', why: 'A bag of rice weighs about 25 kg.' },
  { item: 'a person', unit: 'kg', why: 'A person weighs about 40 kg.' },
  { item: 'a truck', unit: 'tonnes', why: 'Very heavy things like trucks are measured in tonnes.' },
  { item: 'a lorry of sand', unit: 'tonnes', why: 'Lorries carry tonnes of sand.' },
];

const VOLUME_ITEMS = [
  { item: 'a spoon of water', unit: 'ml', why: 'Small volumes are measured in millilitres.' },
  { item: 'a glass of juice', unit: 'ml', why: 'A glass is about 200 ml.' },
  { item: 'a bottle of milk', unit: 'litres', why: 'A bottle of milk is about 1 litre.' },
  { item: 'a bucket of water', unit: 'litres', why: 'A bucket holds about 10 litres.' },
  { item: 'a water tank', unit: 'litres', why: 'A water tank holds many litres.' },
];

function makeUnitQuestion(r, category) {
  const pool = category === 'length' ? LENGTH_ITEMS : category === 'mass' ? MASS_ITEMS : VOLUME_ITEMS;
  const choice = pick(r, pool);
  const units = category === 'length' ? ['mm','cm','m','km'] : category === 'mass' ? ['mg','g','kg','tonnes'] : ['ml','litres'];
  return { choice, units };
}

export function unitOf(r, age, profile, level, cc) {
  const category = pick(r, ['length','mass','volume']);
  const { choice, units } = makeUnitQuestion(r, category);
  const pool = shuffle(r, units).slice(0, Math.min(cc, units.length));
  if (!pool.includes(choice.unit)) pool[0] = choice.unit;
  return {
    kind: 'measure',
    prompt: 'Which unit is the best for measuring ' + choice.item + '?',
    speak: 'Which unit is best for measuring the ' + category + ' of ' + choice.item + '?',
    show: choice.item,
    answer: choice.unit,
    options: shuffle(r, pool),
    hint: choice.why,
  };
}

// B) Simple conversions
const SIMPLE_CONV = [
  ['kg','g', 1000],
  ['m','cm', 100],
  ['cm','mm', 10],
  ['km','m', 1000],
  ['litres','ml', 1000],
  ['g','mg', 1000],
];

export function convert(r, age, profile, level, cc) {
  const [from, to, f] = pick(r, SIMPLE_CONV);
  const max = Math.max(3, Math.min(20, 3 + Math.floor(level / 3)));
  const n = rand(r, 1, max);
  const ans = n * f;
  return {
    kind: 'measure',
    prompt: 'Convert ' + n + ' ' + from + ' into ' + to + '.',
    speak: 'Change ' + word(n) + ' ' + from + ' into ' + to + '.',
    show: n + ' ' + from + ' = ? ' + to,
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + f * 2, ans + 10), cc, 1),
    hint: '1 ' + from + ' = ' + f + ' ' + to + '. Multiply by ' + f + '.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['unitOf','convert']);
  if (m === 'unitOf') return unitOf(r, age, profile, level, cc);
  return convert(r, age, profile, level, cc);
}