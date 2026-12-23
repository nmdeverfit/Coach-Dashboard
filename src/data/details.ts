import type { FoodEntry, FormAnswer, MealKey, NutritionLog, RespondDetail, SessionType, TodoDetail, TrainingDay } from './types';
import { TAGGING_ONBOARDING } from '../lib/flags';
import { dayWorkouts } from './workouts';

/** Nothing assigned that day (no calendar entry at all). */
const NA = '-';

/**
 * Lays a weekly plan (Mon → Sun) onto real dates; each entry is [first workout, workouts assigned, completed], null
 * for a rest day,
 * or NA for a day with nothing assigned.
 */
function trainingWeeks(firstMonday: string, weeks: ([string, number, number] | null | typeof NA)[][]): Record<string, TrainingDay> {
  const days: Record<string, TrainingDay> = {};
  const start = new Date(`${firstMonday}T00:00:00Z`).getTime();
  weeks.forEach((week, w) =>
    week.forEach((entry, d) => {
      if (entry === NA) return;
      const date = new Date(start + (w * 7 + d) * 86_400_000).toISOString().slice(0, 10);
      days[date] = entry ? { kind: 'workout', workouts: dayWorkouts(entry[0], entry[1], entry[2], date) } : { kind: 'rest' };
    }),
  );
  return days;
}

/** A day of food logs: [name, carb, fat, protein] per food, grouped by meal. */
const foods = (meals: Partial<Record<MealKey, [string, number, number, number][]>>): Partial<Record<MealKey, FoodEntry[]>> =>
  Object.fromEntries(
    Object.entries(meals).map(([meal, list]) => [meal, list!.map(([name, carb, fat, protein]) => ({ name, carb, fat, protein }))]),
  );

// Session types as the coach set them up in Client Sessions (shared by Wendy's credits and Malcom's bookings).
export const PT: SessionType = { name: 'PT session', color: '#3975ff', minutes: 60, location: 'in_person' };
export const PILATES: SessionType = { name: 'Pilates', color: '#fcc54e', minutes: 60, location: 'in_person' };
export const ASSESSMENT: SessionType = { name: 'Assessment', color: '#fcc54e', minutes: 60, location: 'in_person' };
export const CONSULT: SessionType = { name: 'Consultant', color: '#ff6d4d', minutes: 60, location: 'in_person' };

const LEO_NUTRITION: NutritionLog = {
  // 260 g carb + 70 g fat + 150 g protein = 2,270 kcal
  targets: { carb: 260, fat: 70, protein: 150 },
  days: {
    '2026-08-24': foods({
      breakfast: [['Overnight oats', 62, 12, 24]],
      lunch: [['Chicken burrito bowl', 78, 18, 46]],
      dinner: [['Beef stir-fry with rice', 70, 20, 42]],
      snack: [['Protein shake', 10, 3, 30]],
    }),
    '2026-08-25': foods({
      breakfast: [['Eggs and toast', 30, 18, 24]],
      lunch: [['Tuna sandwich', 48, 14, 34]],
      dinner: [['Salmon, quinoa and greens', 54, 24, 40]],
    }),
    '2026-08-26': foods({
      breakfast: [['Overnight oats', 62, 12, 24]],
      lunch: [['Chicken burrito bowl', 78, 18, 46]],
      dinner: [['Turkey chili', 46, 14, 40]],
      snack: [['Greek yogurt with honey', 24, 4, 18]],
    }),
    '2026-08-27': foods({
      breakfast: [['Bagel with cream cheese', 56, 12, 12]],
      lunch: [['Poke bowl', 72, 16, 38]],
      dinner: [['Pasta with meatballs', 88, 26, 40]],
    }),
    '2026-08-28': foods({
      breakfast: [['Eggs and toast', 30, 18, 24]],
      lunch: [['Chicken Caesar wrap', 44, 22, 38]],
    }),
    '2026-08-30': foods({
      breakfast: [['Pancakes with berries', 74, 14, 14]],
      lunch: [['Chicken burrito bowl', 78, 18, 46]],
      dinner: [['Grilled steak and potatoes', 50, 28, 52]],
    }),
  },
};

/**
 * A logged day at about `kcal` calories: `protein` grams, fat at 28% of calories, carbs for the rest, split over
 * breakfast / lunch / dinner / snack as 25 / 30 / 35 / 10 %. Food names rotate so the Meal Log tooltips vary.
 */
const MEAL_SPLIT: [MealKey, number, string[]][] = [
  ['breakfast', 0.25, ['Oats with peanut butter', 'Egg and avocado toast', 'Protein pancakes']],
  ['lunch', 0.3, ['Chicken and rice bowl', 'Beef burrito', 'Salmon poke bowl']],
  ['dinner', 0.35, ['Steak, potatoes and greens', 'Chicken pasta', 'Turkey chili with rice']],
  ['snack', 0.1, ['Greek yogurt and granola', 'Protein shake', 'Trail mix']],
];
export function dayAt(kcal: number, protein: number, seed: number): Partial<Record<MealKey, FoodEntry[]>> {
  return Object.fromEntries(
    MEAL_SPLIT.map(([meal, share, names]) => {
      const p = Math.round(protein * share);
      const f = Math.round((kcal * share * 0.28) / 9);
      const c = Math.round((kcal * share - p * 4 - f * 9) / 4);
      return [meal, [{ name: names[seed % names.length], carb: c, fat: f, protein: p }]];
    }),
  );
}
/** Consecutive days from `first`, one [kcal, protein] pair per day; null skips a day (nothing logged). */
function loggedDays(first: string, entries: ([number, number] | null)[]): NutritionLog['days'] {
  const start = new Date(`${first}T00:00:00Z`).getTime();
  const days: NutritionLog['days'] = {};
  entries.forEach((e, i) => {
    if (e) days[new Date(start + i * 86_400_000).toISOString().slice(0, 10)] = dayAt(e[0], e[1], i);
  });
  return days;
}

const LEAN_A = 'Lean Strength A';
const LEAN_B = 'Lean Strength B';
const INTERVALS = 'Intervals';
const LEAN_C = 'Lean Strength C';

const FLOW = (n: number) => `Full-Body Integration & Flow ${n}`;

const UPPER = 'Upper body strength';
const LOWER = 'Lower body strength';
const COND = 'Conditioning';
const FULL = 'Full body circuit';
const LONG = 'Long walk + mobility';

/**
 * Panel inputs by to-do id. Only raw data lives here; `lib/checkin.ts` computes every number shown on the row,
 * the status line, the AI assessment and the data area from it. To-dos without an entry open a placeholder panel.
 */
export const todoDetails: Record<string, TodoDetail> = {
  // "Check in with Clint Jacobi", main_signal = nutrition (Figma node 5633:140550)
  t3: {
    kind: 'checkin',
    focus: 'nutrition',
    nutrition: {
      // 240 g carb + 60 g fat + 125 g protein = 2,000 kcal
      targets: { carb: 240, fat: 60, protein: 125 },
      days: {
        '2026-08-24': {
          breakfast: [{ name: 'Oatmeal with banana', carb: 58, fat: 6, protein: 10 }],
          lunch: [{ name: 'Chicken breast with rice', carb: 52, fat: 10, protein: 44 }],
          dinner: [{ name: 'Salmon with potatoes', carb: 38, fat: 22, protein: 36 }],
          snack: [
            { name: 'Greek yogurt', carb: 8, fat: 4, protein: 12 },
            { name: 'Mixed berries', carb: 16, fat: 0, protein: 1 },
          ],
        },
        '2026-08-26': {
          breakfast: [{ name: 'Scrambled eggs on toast', carb: 28, fat: 16, protein: 20 }],
          lunch: [{ name: 'Turkey wrap', carb: 42, fat: 12, protein: 28 }],
        },
      },
    },
    training: {
      // Four finished weeks feed the 4-week trend; the last two show in the session log with the current week.
      days: trainingWeeks('2026-08-03', [
        [[UPPER, 3, 3], null, [LOWER, 3, 3], [COND, 2, 2], [FULL, 2, 2], [LONG, 3, 2], null],
        [[UPPER, 3, 3], null, [LOWER, 3, 3], [COND, 2, 2], [FULL, 2, 2], [LONG, 3, 3], null],
        [[UPPER, 3, 3], null, [LOWER, 3, 3], [COND, 2, 2], [FULL, 2, 1], [LONG, 3, 2], null],
        [[UPPER, 3, 3], null, [LOWER, 3, 3], [COND, 2, 1], [FULL, 2, 1], [LONG, 3, 0], null],
        // This week: nothing done yet at 06:00 on Monday.
        [[UPPER, 3, 0], null, [LOWER, 3, 0], [COND, 2, 0], [FULL, 2, 0], [LONG, 3, 0], null],
      ]),
      program: { name: 'Strength Phase 3', startsOn: '2026-07-13', weeks: 8 },
    },
    context: { checkinFormDueOn: '2026-08-30' },
  },

  // "Reply to Sidney Goyette-Kihn": Respond, form review (Figma node 5647:132342)
  t2: {
    kind: 'respond',
    form: 'Weekly Check-in',
    submittedOn: '2026-08-28',
    submittedTime: '21:14',
    responseCount: 6,
    answers: [
      { kind: 'scale', question: 'How well have you stuck to your nutrition plan this week?', min: 0, max: 5, value: 2 },
      {
        kind: 'text',
        question: 'If answer was not a 5, explain what was not on track and consider why! Help me understand what happened so I can help!',
        answer:
          'Vacation days definitely are where I struggle with keeping a good eating and drinking habit so Wednesday and Thursday I fell off a bit but all other days were fine.',
      },
      { kind: 'choice', question: 'How is your water intake?', selected: ['Good, working on being better'] },
      { kind: 'scale', question: 'How is your sleep?', min: 0, max: 5, value: 5 },
      {
        kind: 'text',
        question: 'What is your training like? How is your energy during your workouts or physical activity?',
        answer: 'Got all my sessions in before the trip. Energy was great at the start of the week, a bit flat after the travel day.',
      },
      { kind: 'text', question: 'How are your energy levels and motivation?', answer: '100%' },
      { kind: 'scale', question: 'How is your stress level?', min: 0, max: 5, value: 1 },
    ],
    // A second form waiting on review: the panel shows the two as tabs (Figma 6696:254088).
    more: [
      {
        form: 'Nutrition form',
        submittedOn: '2026-08-29',
        submittedTime: '08:40',
        responseCount: 1,
        answers: [
          { kind: 'scale', question: 'How closely did you follow your meal plan this week?', min: 0, max: 5, value: 3 },
          { kind: 'choice', question: 'Which meals were hardest to stick to?', selected: ['Dinner'] },
          { kind: 'text', question: 'What did you eat on the days you went off plan?', answer: 'Restaurant meals on the trip, mostly pasta and pizza.' },
          { kind: 'scale', question: 'How hungry did you feel between meals?', min: 0, max: 5, value: 2 },
          { kind: 'text', question: 'Anything you want to change in the plan?', answer: 'More quick breakfast options for travel days.' },
        ],
      },
    ],
  },
  // Carried over from Wed 26 Aug: Jenny's form is still waiting.
  p3: {
    kind: 'respond',
    form: 'Weekly Check-in',
    submittedOn: '2026-08-23',
    submittedTime: '19:40',
    // Several earlier Weekly Check-ins to pick from in Form details (the user's call).
    responseCount: 6,
    answers: [
      { kind: 'scale', question: 'How well have you stuck to your nutrition plan this week?', min: 0, max: 5, value: 4 },
      {
        kind: 'text',
        question: 'If answer was not a 5, explain what was not on track and consider why! Help me understand what happened so I can help!',
        answer: 'Two dinners out with friends. I picked lighter options but went over on drinks both nights.',
      },
      { kind: 'choice', question: 'How is your water intake?', selected: ['Great, hitting my goal'] },
      { kind: 'scale', question: 'How is your sleep?', min: 0, max: 5, value: 3 },
      {
        kind: 'text',
        question: 'What is your training like? How is your energy during your workouts or physical activity?',
        answer: 'Strong week. Added weight on squats and felt good through every session.',
      },
      { kind: 'text', question: 'How are your energy levels and motivation?', answer: 'High, excited for the next block.' },
      { kind: 'scale', question: 'How is your stress level?', min: 0, max: 5, value: 2 },
    ],
  },
  // "Assign a new program to Glen Johnson": Build (Figma node 5647:133017)
  t4: {
    kind: 'build',
    training: {
      // The program's last four weeks. It ended Thu 27 Aug; nothing is assigned after it.
      days: trainingWeeks('2026-08-03', [
        [[FLOW(1), 4, 4], [FLOW(2), 3, 3], null, [FLOW(3), 4, 4], [FLOW(4), 3, 2], null, null],
        [[FLOW(1), 4, 4], [FLOW(2), 3, 3], null, [FLOW(3), 4, 3], [FLOW(4), 3, 2], null, null],
        [[FLOW(1), 4, 4], [FLOW(2), 3, 2], null, [FLOW(3), 4, 4], [FLOW(4), 3, 3], null, null],
        [[FLOW(1), 4, 4], [FLOW(2), 3, 3], null, [FLOW(3), 4, 2], NA, NA, NA],
      ]),
      program: { name: 'Full-Body Integration & Flow', startsOn: '2026-07-03', weeks: 8 },
    },
    context: { programRequestedOn: '2026-08-29' },
  },
  // "Remind Leo Midgett to submit a check-in form": Remind (Figma node 5647:133214)
  t8: {
    kind: 'remind',
    // Every submitted form is reviewed; an unreviewed one would raise a Respond to-do, which outranks Remind (BL3).
    forms: [
      { name: 'Weekly Check-in', lastSubmittedOn: '2026-08-23', submittedTime: '20:05', responseCount: 11, reviewed: true, overdueSince: '2026-08-30' },
      { name: 'Monthly Self-Reflection and Development Check-In', lastSubmittedOn: '2026-08-02', reviewed: true },
      { name: 'HOLIDAY PLANS 2025 into 2026', lastSubmittedOn: '2026-08-27', reviewed: true },
      { name: 'Weekly Check-in Nutrition', lastSubmittedOn: '2026-08-29', reviewed: true },
    ],
    training: {
      days: trainingWeeks('2026-08-03', [
        [[LEAN_A, 4, 4], [LEAN_B, 4, 4], null, [INTERVALS, 2, 2], null, [LEAN_C, 4, 4], null],
        [[LEAN_A, 4, 4], [LEAN_B, 4, 3], null, [INTERVALS, 2, 2], null, [LEAN_C, 4, 4], null],
        [[LEAN_A, 4, 4], [LEAN_B, 4, 4], null, [INTERVALS, 2, 2], null, [LEAN_C, 4, 3], null],
        [[LEAN_A, 4, 4], [LEAN_B, 4, 4], null, [INTERVALS, 2, 0], null, [LEAN_C, 4, 4], null],
        [[LEAN_A, 4, 0], [LEAN_B, 4, 0], null, [INTERVALS, 2, 0], null, [LEAN_C, 4, 0], null],
      ]),
      program: { name: 'Lean Strength', startsOn: '2026-07-27', weeks: 12 },
    },
    nutrition: LEO_NUTRITION,
  },
  // "Issue credit for Wendy Kurtz": Unblock (Figma node 5647:132546)
  t5: {
    kind: 'unblock',
    credits: [
      { type: PT, batches: [{ count: 7 }] },
      { type: PILATES, batches: [{ count: 3, expiresOn: '2026-09-05' }, { count: 2, expiresOn: '2026-09-10' }, { count: 1 }] },
      { type: CONSULT, batches: [{ count: 2 }] },
    ],
  },
  // "Prepare for the session with Malcom Reed": Prepare (Figma node 5647:132813)
  t6: {
    kind: 'prepare',
    sessions: [
      { type: PT, date: '2026-08-13', start: '14:00', status: 'completed' },
      { type: PT, date: '2026-08-20', start: '14:00', status: 'completed' },
      { type: PT, date: '2026-08-27', start: '14:00', status: 'early_cancel' },
      // This week: this morning's session was cancelled late last night, Wednesday's well ahead.
      { type: PT, date: '2026-08-31', start: '07:00', status: 'late_cancel' },
      { type: PT, date: '2026-09-01', start: '14:00', status: 'booked' },
      { type: CONSULT, date: '2026-09-02', start: '10:00', status: 'early_cancel' },
      { type: ASSESSMENT, date: '2026-09-04', start: '14:00', status: 'booked' },
      { type: CONSULT, date: '2026-09-07', start: '14:00', status: 'booked' },
    ],
  },
  // "Congratulate Darrell Steward": Acknowledge, a Phase 2 type the demo trials (no Figma frame).
  t7: {
    kind: 'acknowledge',
    // 362 g carb + 88 g fat + 165 g protein = 2,900 kcal: maintenance 2,600 plus the 300 kcal surplus.
    goal: { surplusKcal: 300 },
    nutrition: {
      targets: { carb: 362, fat: 88, protein: 165 },
      days: loggedDays('2026-08-04', [
        // Three weeks under the target, Tue 4 Aug – Mon 24 Aug.
        [2480, 140], [2550, 150], [2520, 145], null, [2600, 150], [2450, 135], [2500, 140],
        [2580, 150], [2620, 155], [2550, 145], [2600, 150], null, [2650, 150], [2560, 145],
        [2640, 155], [2700, 160], [2620, 150], [2680, 155], [2720, 160], [2600, 150], [2700, 155],
        // Then six days running at or above it, Tue 25 Aug – Sun 30 Aug.
        [2960, 165], [3010, 170], [2940, 162], [3050, 172], [2980, 168], [2930, 160],
      ]),
    },
    training: {
      days: trainingWeeks('2026-08-03', [
        [[UPPER, 3, 3], [LOWER, 3, 3], null, [UPPER, 3, 2], [LOWER, 3, 3], null, null],
        [[UPPER, 3, 3], [LOWER, 3, 2], null, [UPPER, 3, 3], [LOWER, 3, 3], null, null],
        [[UPPER, 3, 3], [LOWER, 3, 3], null, [UPPER, 3, 3], [LOWER, 3, 2], null, null],
        [[UPPER, 3, 3], [LOWER, 3, 3], null, [UPPER, 3, 3], [LOWER, 3, 3], null, null],
        [[UPPER, 3, 0], [LOWER, 3, 0], null, [UPPER, 3, 0], [LOWER, 3, 0], null, null],
      ]),
      program: { name: 'Lean Bulk', startsOn: '2026-07-20', weeks: 12 },
    },
  },
};

/** The Weekly Check-in's questions (as on Sidney's and Jenny's forms), answered in order. */
function checkinAnswers(a: {
  nutrition: number;
  why: string;
  water: string;
  sleep: number;
  training: string;
  energy: string;
  stress: number;
}): FormAnswer[] {
  return [
    { kind: 'scale', question: 'How well have you stuck to your nutrition plan this week?', min: 0, max: 5, value: a.nutrition },
    {
      kind: 'text',
      question: 'If answer was not a 5, explain what was not on track and consider why! Help me understand what happened so I can help!',
      answer: a.why,
    },
    { kind: 'choice', question: 'How is your water intake?', selected: [a.water] },
    { kind: 'scale', question: 'How is your sleep?', min: 0, max: 5, value: a.sleep },
    { kind: 'text', question: 'What is your training like? How is your energy during your workouts or physical activity?', answer: a.training },
    { kind: 'text', question: 'How are your energy levels and motivation?', answer: a.energy },
    { kind: 'scale', question: 'How is your stress level?', min: 0, max: 5, value: a.stress },
  ];
}

/** The Weekly Check-in's questions alone, for a form not sent yet (Form details on an overdue form). */
export const CHECKIN_QUESTIONS: FormAnswer[] = checkinAnswers({ nutrition: 0, why: '', water: '', sleep: 0, training: '', energy: '', stress: 0 });

/**
 * More forms waiting on review (the user's call, so the Form to review tab has a queue). Each raised a Respond to-do
 * at the first morning generation after it came in (BL7): Sam's today, the rest on earlier days and carried into
 * Previous to-dos. None of these clients has another to-do, so each keeps one row (BL3).
 */
export const MORE_FORMS: { id: string; clientId: string; raisedOn: string; detail: RespondDetail }[] = [
  {
    id: 't9',
    clientId: 'sam-rivera',
    raisedOn: '2026-08-31',
    detail: {
      kind: 'respond',
      form: 'Weekly Check-in',
      submittedOn: '2026-08-30',
      submittedTime: '18:25',
      responseCount: 9,
      answers: checkinAnswers({
        nutrition: 4,
        why: 'Saturday was a family barbecue, so one big meal. Back on plan on Sunday.',
        water: 'Great, hitting my goal',
        sleep: 4,
        training: 'All four sessions done. Bench felt heavy on Thursday but the rest moved well.',
        energy: 'Good, keen to keep the streak going.',
        stress: 2,
      }),
    },
  },
  {
    id: 'p4',
    clientId: 'nora-fields',
    raisedOn: '2026-08-30',
    detail: {
      kind: 'respond',
      form: 'Weekly Check-in',
      submittedOn: '2026-08-29',
      submittedTime: '23:05',
      responseCount: 4,
      answers: checkinAnswers({
        nutrition: 2,
        why: 'Late shifts all week, so I skipped breakfast and grabbed whatever was at work for dinner.',
        water: 'Low, I keep forgetting',
        sleep: 2,
        training: 'Only made two sessions. Felt sluggish in both.',
        energy: 'Low this week, hoping the rota is better next week.',
        stress: 4,
      }),
    },
  },
  {
    id: 'p5',
    clientId: 'ryan-ford',
    raisedOn: '2026-08-29',
    detail: {
      kind: 'respond',
      form: 'Weekly Check-in',
      submittedOn: '2026-08-28',
      submittedTime: '07:50',
      responseCount: 12,
      answers: checkinAnswers({
        nutrition: 5,
        why: 'Nothing to report, meal prep on Sunday made it easy.',
        water: 'Great, hitting my goal',
        sleep: 4,
        training: 'Strong week. Hit every session and the long run felt easy.',
        energy: 'High, would like to talk about the next block.',
        stress: 1,
      }),
      // Six forms waiting on one client (the user's call): the table's row, the panel's and the popup's tabs at scale.
      more: [
        {
          form: 'Nutrition form',
          submittedOn: '2026-08-27',
          submittedTime: '18:20',
          responseCount: 4,
          answers: [
            { kind: 'scale', question: 'How closely did you follow your meal plan this week?', min: 0, max: 5, value: 5 },
            { kind: 'choice', question: 'Which meals were hardest to stick to?', selected: ['Snacks'] },
            { kind: 'text', question: 'Anything you want to change in the plan?', answer: 'A second option for post-run breakfasts.' },
          ],
        },
        {
          form: 'Sleep & Recovery form',
          submittedOn: '2026-08-29',
          submittedTime: '21:05',
          responseCount: 3,
          answers: [
            { kind: 'scale', question: 'How rested do you feel on waking?', min: 0, max: 5, value: 4 },
            { kind: 'text', question: 'How many hours do you sleep on a usual night?', answer: 'Around seven and a half.' },
            { kind: 'choice', question: 'What helps you recover best?', selected: ['Stretching after runs'] },
          ],
        },
        {
          form: 'Training Feedback form',
          submittedOn: '2026-08-26',
          submittedTime: '19:40',
          responseCount: 8,
          answers: [
            { kind: 'scale', question: 'How hard did this week’s sessions feel?', min: 0, max: 5, value: 3 },
            { kind: 'text', question: 'Which session did you enjoy most?', answer: 'The tempo run on Thursday.' },
            { kind: 'text', question: 'Anything that felt off?', answer: 'Nothing this week.' },
          ],
        },
        {
          form: 'Monthly Progress Check-in',
          submittedOn: '2026-08-25',
          submittedTime: '10:15',
          responseCount: 2,
          answers: [
            { kind: 'scale', question: 'How do you rate this month overall?', min: 0, max: 5, value: 4 },
            { kind: 'text', question: 'What are you proudest of this month?', answer: 'Not missing a single planned run.' },
            { kind: 'text', question: 'What do you want to focus on next month?', answer: 'Building up to a half marathon distance.' },
          ],
        },
        {
          form: 'Goal Setting form',
          submittedOn: '2026-08-30',
          submittedTime: '09:30',
          responseCount: 1,
          answers: [
            { kind: 'text', question: 'What is your main goal for the next 3 months?', answer: 'Run a half marathon in under two hours.' },
            { kind: 'choice', question: 'How many days a week can you train?', selected: ['Four'] },
            { kind: 'scale', question: 'How confident are you about reaching it?', min: 0, max: 5, value: 4 },
          ],
        },
      ],
    },
  },
  {
    id: 'p6',
    clientId: 'hana-sato',
    raisedOn: '2026-08-28',
    detail: {
      kind: 'respond',
      form: 'Weekly Check-in',
      submittedOn: '2026-08-27',
      submittedTime: '22:10',
      responseCount: 3,
      answers: checkinAnswers({
        nutrition: 3,
        why: 'Snacking in the evenings when I work late. Lunches were fine.',
        water: 'Good, working on being better',
        sleep: 3,
        training: 'Three of four sessions. Missed Friday because of a work deadline.',
        energy: 'Okay, a bit tired by the end of the week.',
        stress: 3,
      }),
    },
  },
  {
    id: 'p7',
    clientId: 'chloe-martin',
    raisedOn: '2026-08-27',
    detail: {
      kind: 'respond',
      form: 'Monthly Progress Check-in',
      submittedOn: '2026-08-26',
      submittedTime: '20:35',
      responseCount: 2,
      answers: checkinAnswers({
        nutrition: 3,
        why: 'Good weekdays, weekends are still hard with the kids’ activities.',
        water: 'Good, working on being better',
        sleep: 3,
        training: 'Consistent in the first half of the month, then dropped off for a week.',
        energy: 'Motivated again now that school has started.',
        stress: 3,
      }),
    },
  },
  {
    id: 'p8',
    clientId: 'grace-adams',
    raisedOn: '2026-08-26',
    detail: {
      kind: 'respond',
      form: 'Weekly Check-in',
      submittedOn: '2026-08-25',
      submittedTime: '12:45',
      responseCount: 7,
      answers: checkinAnswers({
        nutrition: 2,
        why: 'Travelled for a wedding and ate out every meal for three days.',
        water: 'Low, I keep forgetting',
        sleep: 3,
        training: 'Did hotel workouts twice. Nothing heavy.',
        energy: 'Ready to get back into routine.',
        stress: 2,
      }),
    },
  },
];
for (const f of MORE_FORMS) todoDetails[f.id] = f.detail;

/**
 * The onboarding artifact's brief (the Clients Tagging draft's, the user's call): Aisha Doyle's Weekly Check-in waits on
 * review beside her Check-in, so she has two to-dos (`g8`, `g9` in `groupedTodos.ts`).
 */
if (TAGGING_ONBOARDING)
  todoDetails.g9 = {
    kind: 'respond',
    form: 'Weekly Check-in',
    submittedOn: '2026-08-30',
    submittedTime: '19:05',
    responseCount: 4,
    answers: [
      { kind: 'scale', question: 'How well have you stuck to your nutrition plan this week?', min: 0, max: 5, value: 1 },
      {
        kind: 'text',
        question: 'If answer was not a 5, explain what was not on track and consider why! Help me understand what happened so I can help!',
        answer: 'Work has been really busy and I skipped logging most days. Ate whatever was quick, mostly takeaway in the evenings.',
      },
      { kind: 'choice', question: 'How is your water intake?', selected: ['Not great, need to drink more'] },
      { kind: 'scale', question: 'How is your sleep?', min: 0, max: 5, value: 2 },
      {
        kind: 'text',
        question: 'What is your training like? How is your energy during your workouts or physical activity?',
        answer: 'Got some sessions in but skipped a few. I felt tired and cut a couple short.',
      },
      { kind: 'text', question: 'How are your energy levels and motivation?', answer: 'Low. Hoping next week is calmer.' },
      { kind: 'scale', question: 'How is your stress level?', min: 0, max: 5, value: 4 },
    ],
  };
