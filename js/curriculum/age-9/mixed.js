// Age 9 — mixed world: pick a random topic from the profile's other levels.
// Imports each topic generator directly (no circular import through index.js).
import { pick } from '../shared.js';
import { generate as roman }    from './roman.js';
import { generate as multiply } from './multiply.js';
import { generate as divide }   from './divide.js';
import { generate as measure }  from './measure.js';
import { generate as area }     from './area.js';
import { generate as fractions} from './fractions.js';
import { generate as decimals } from './decimals.js';
import { generate as time }     from './time.js';
import { generate as money }    from './money.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = { roman, multiply, divide, measure, area, fractions, decimals, time, money };

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}