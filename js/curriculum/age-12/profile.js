// Age 12 — Standard VII (Tanzania, Mathematics Syllabus for Standard III–VII, 2019 edition).
// 10 worlds × 20 stages = 200 stages. Topics follow the syllabus order.
export const profile = {
  age: 12,
  klass: 'Standard VII',
  title: 'Standard VII',
  summary: 'Place value to billions, BODMAS, ratios, exponents, square roots, Pythagoras, decimals and multi-step reasoning.',
  // World order. Each world = 20 stages. Difficulty ramps from level 1 (easy) to level 20 (hardest).
  levels: ['place','order','add','subtract','multiply','divide','multiStep','ratios','exponents','pythagoras'],
  // Questions per stage — 7 gives clear 80% threshold (need 6 of 7 correct).
  questions: 7,
  // Times tables available (all 1–12 for Standard VII)
  tables: [1,2,3,4,5,6,7,8,9,10,11,12],
};