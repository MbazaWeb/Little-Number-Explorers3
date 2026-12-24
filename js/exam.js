// Exam engine. Pure module — no DOM. Called by app.js.
// Age N exam draws questions from ages 2..N — 60% current age, 40% spread across 2..N-1.
import * as G from './game.js';
import { rng, shuffle, rand, pick } from './curriculum/shared.js';

export const EXAM_DURATION_SECONDS = 1200; // 20 minutes total

// Ages 2–5: 10 questions; ages 6–12: 20 questions
export function examSize(age) {
  return age <= 5 ? 10 : 20;
}

// Per-question time limit — delegates to the game engine's questionSeconds.
export function questionTimeFor(q) {
  return G.questionSeconds(q);
}

// Internal: get a single question from (age, world, level, attempt)
function oneQuestion(age, world, level, attempt) {
  const stage = world * 20 + level;
  const qs = G.getQuestions(age, stage, attempt);
  if (!qs || !qs.length) throw new Error('No questions from age ' + age + ' stage ' + stage);
  return qs[0];
}

// Build an exam question list.
// ages 2..age, 60% from `age`, 40% spread across lower ages.
export async function buildExam(age, attempt = 1) {
  for (let a = 2; a <= age; a++) await G.preloadAge(a);

  const total = examSize(age);
  // If age === 2 (no lower ages), all questions come from age 2.
  // Otherwise: 60% current age, 40% spread across lower ages 2..age-1.
  const currentCount = age === 2 ? total : Math.round(total * 0.6);
  const lowerCount = age === 2 ? 0 : total - currentCount;

  // ---- Questions from the current age ----
  const currentAgeProfile = G.getProfile(age);
  const currentWorlds = currentAgeProfile.levels;
  const currentQs = [];
  for (let i = 0; i < currentCount; i++) {
    const world = i % currentWorlds.length;
    const level = 1 + ((i * 7 + attempt) % 20); // vary level across the 20 possible
    const q = oneQuestion(age, world, level, attempt);
    currentQs.push({ ...q, _fromAge: age, _fromWorld: currentWorlds[world], _fromLevel: level });
  }

  // ---- Questions from lower ages 2..age-1 ----
  const lowerQs = [];
  if (age > 2 && lowerCount > 0) {
    // Shuffle the lower ages per attempt, then round-robin to get exactly
    // lowerCount questions. Ages repeat if lowerCount > number of ages.
    const ages = [];
    for (let a = 2; a < age; a++) ages.push(a);
    const seed = age * 30011 + attempt * 911 + 5;
    const r0 = rng(seed);
    const shuffledAges = shuffle(r0, ages);
    for (let i = 0; i < lowerCount; i++) {
      const chosenAge = shuffledAges[i % shuffledAges.length];
      const prof = G.getProfile(chosenAge);
      const r1 = rng(chosenAge * 1009 + attempt * 7 + i * 13);
      const world = rand(r1, 0, prof.levels.length - 1);
      const level = rand(r1, 1, 20);
      const q = oneQuestion(chosenAge, world, level, attempt);
      lowerQs.push({ ...q, _fromAge: chosenAge, _fromWorld: prof.levels[world], _fromLevel: level });
    }
  }

  // ---- Shuffle the combined list so ages alternate ----
  // Use a deterministic seed so the exam is reproducible per (age, attempt).
  const seed = age * 77771 + attempt * 13;
  const r = rng(seed);
  return shuffle(r, [...currentQs, ...lowerQs]);
}

// Compute exam result from a completed exam object.
// exam = { age, questions, answers: [{q, given, correct}], startedAt, finishedAt, timedOut }
export function finishExam(state, exam) {
  const total = exam.questions.length;
  const correct = exam.answers.filter(a => a.correct).length;
  const score = Math.round((correct / total) * 100);
  const secs = Math.round(((exam.finishedAt || Date.now()) - exam.startedAt) / 1000);
  const record = {
    at: Date.now(),
    age: exam.age,
    score: correct,
    total,
    percent: score,
    secs,
    timedOut: !!exam.timedOut,
  };
  // Save to state.exams — cap at last 60 entries
  state.exams = (state.exams || []).concat([record]).slice(-60);
  return record;
}

// Summary stats over saved exam history for an age (or all ages).
export function examStats(state, filterAge = null) {
  const all = (state.exams || []).filter(e => filterAge === null || e.age === filterAge);
  if (!all.length) return { count: 0, avgPercent: 0, bestPercent: 0, recent: [] };
  const percents = all.map(e => e.percent);
  const avg = Math.round(percents.reduce((a, b) => a + b, 0) / percents.length);
  const best = Math.max(...percents);
  return {
    count: all.length,
    avgPercent: avg,
    bestPercent: best,
    recent: all.slice(-12),
  };
}