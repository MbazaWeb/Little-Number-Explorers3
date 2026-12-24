// Age 6 — mixed world: pick a random topic from the profile's other levels.
import { pick } from '../shared.js';
import { generate as number }    from './number.js';
import { generate as compare }   from './compare.js';
import { generate as order }     from './order.js';
import { generate as add }       from './add.js';
import { generate as subtract }  from './subtract.js';
import { generate as multiply }  from './multiply.js';
import { generate as divide }    from './divide.js';
import { generate as fractions } from './fractions.js';
import { generate as word }      from './word.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = { number, compare, order, add, subtract, multiply, divide, fractions, word };

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}