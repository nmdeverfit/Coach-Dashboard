import { todoDetails } from '../data/details';
import type { FormAnswer, RespondDetail, RespondForm, Todo } from '../data/types';
import { respondForms } from './todos';
import { random } from '../data/profiles';
import { addDays } from './checkin';
import { parseDay } from './dates';

/** One response the client sent to a form: when, and what they answered. */
export interface FormResponse {
  key: string;
  on: string;
  /** 24 h "HH:MM". */
  time: string;
  answers: FormAnswer[];
  latest: boolean;
  /** An earlier response reviewed in its week (seeded; about two in three); the latest's review is the form's. */
  reviewed: boolean;
}

/** Neutral wording for an earlier response's written answers: the demo keeps only each form's latest answers. */
const EARLIER_TEXT = [
  'Mostly on track, a couple of busy days in the middle of the week.',
  'Similar to the week before, nothing major to report.',
  'A bit up and down. Work got in the way on a few days.',
  'Felt good overall and kept to the plan most days.',
  'A harder stretch. I will plan ahead better next time.',
  'Better than the last one, still room to improve.',
];

/**
 * Every response the client sent to a form, newest first (the Form details response picker, the user's call,
 * Figma Forms Comparison `753:24987`). The latest is the form's own (`submittedOn`, `submittedTime`, `answers`);
 * the `responseCount - 1` before it go back one cadence each (a month for a monthly form, a week otherwise), at a
 * time near the latest's, with the same questions: scales move by a point at most, choices stay, and written
 * answers take a neutral line, all from a seed of the client and form, so they read the same on every load.
 */
export function formResponses(clientId: string, f: RespondForm): FormResponse[] {
  const rnd = random(`${clientId}:${f.form}:responses`);
  const step = /monthly/i.test(f.form) ? 28 : 7;
  const [h, m] = f.submittedTime.split(':').map(Number);
  const out: FormResponse[] = [{ key: f.submittedOn, on: f.submittedOn, time: f.submittedTime, answers: f.answers, latest: true, reviewed: false }];
  for (let i = 1; i < Math.max(1, f.responseCount); i++) {
    const on = addDays(f.submittedOn, -step * i + Math.floor(rnd() * 3) - 1);
    const mins = Math.min(23 * 60 + 45, Math.max(6 * 60, h * 60 + m + Math.round((rnd() - 0.5) * 240)));
    const time = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    const answers = f.answers.map((a): FormAnswer => {
      if (a.kind === 'scale') return { ...a, value: Math.min(a.max, Math.max(a.min, a.value + Math.floor(rnd() * 3) - 1)) };
      if (a.kind === 'text') return { ...a, answer: EARLIER_TEXT[Math.floor(rnd() * EARLIER_TEXT.length)] };
      return a;
    });
    // Some earlier responses were never reviewed (the user's call): about one in three, the latest earlier one most often.
    const reviewed = rnd() > (i === 1 ? 0.55 : 0.3);
    out.push({ key: on, on, time, answers, latest: false, reviewed });
  }
  return out;
}

/** The key an earlier response's review is stored under (`responseReviews` in the store). */
export const responseKey = (formKeyValue: string, r: Pick<FormResponse, 'key'>) => `${formKeyValue}@${r.key}`;

/** "08/28/2026 - 9:14 PM", as the picker draws it. */
export function responseLabel(r: Pick<FormResponse, 'on' | 'time'>) {
  const d = parseDay(r.on);
  const [h, m] = r.time.split(':').map(Number);
  const date = `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}/${d.getUTCFullYear()}`;
  return `${date} - ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** The client's form as its Respond to-do holds it (the answers the demo has), or undefined (Compare responses). */
export function respondFormOf(todos: Todo[], clientId: string, form: string): RespondForm | undefined {
  for (const t of todos) {
    if (t.clientId !== clientId || t.type !== 'respond') continue;
    const d = todoDetails[t.id];
    if (d?.kind !== 'respond') continue;
    const f = respondForms(d as RespondDetail).find((x) => x.form === form);
    if (f) return f;
  }
  return undefined;
}
