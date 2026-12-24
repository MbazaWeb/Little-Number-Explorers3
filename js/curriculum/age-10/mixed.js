// Age 10 — mixed world: pick a random topic from the profile's other levels.
// Imports each topic generator directly (no circular import through index.js).
import { pick } from '../shared.js';
import { generate as place }      from './place.js';
import { generate as multiply }   from './multiply.js';
import { generate as divide }     from './divide.js';
import { generate as decimals }   from './decimals.js';
import { generate as fractions }  from './fractions.js';
import { generate as percentages }from './percentages.js';
import { generate as ratios }     from './ratios.js';
import { generate as circles }    from './circles.js';
import { generate as word }       from './word.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = {
  place, multiply, divide, decimals, fractions, percentages, ratios, circles, word,
};

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}