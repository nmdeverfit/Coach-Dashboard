import { random } from '../data/profiles';
import { addDays } from './checkin';
import type { FormResponse } from './responses';

/** One comment on a form response's thread, which the client also sees in the app (Spec 4 AC3.7). */
export interface ResponseComment {
  id: string;
  author: 'coach' | 'client';
  text: string;
  /** "08/18/2026", or "Just now" for one the coach adds here. */
  when: string;
}

/** Where a response's comments are kept: the client, the form and the response's day. */
export const commentKey = (clientId: string, form: string, responseOn: string) => `${clientId}:${form}@${responseOn}`;

const COACH_LINES = [
  'Thanks for the detail here. Let’s keep the same plan this week and check in again on Friday.',
  'Good honesty on the tough days. What made the better days work?',
  'Nice work getting the sessions in. Keep the evening walks going too.',
  'Thanks for sending this. I’ll look at the plan before our next call.',
];
const CLIENT_LINES = ['Will do, thanks!', 'Thanks coach, that helps.', 'Sounds good, I’ll keep at it.'];

const label = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;

/**
 * The comments already on a response (the demo's stand-in wording, seeded per client, form and response): an earlier,
 * reviewed response usually has a coach's comment from the day after, sometimes with the client's reply; the latest
 * and the unreviewed ones have none yet.
 */
export function seededComments(clientId: string, form: string, r: Pick<FormResponse, 'on' | 'latest' | 'reviewed'>): ResponseComment[] {
  if (r.latest || !r.reviewed) return [];
  const rnd = random(`${clientId}:${form}:${r.on}:comments`);
  if (rnd() < 0.3) return [];
  const day = addDays(r.on, 1);
  const out: ResponseComment[] = [
    { id: `${r.on}-c`, author: 'coach', text: COACH_LINES[Math.floor(rnd() * COACH_LINES.length)], when: label(day) },
  ];
  if (rnd() < 0.5) out.push({ id: `${r.on}-r`, author: 'client', text: CLIENT_LINES[Math.floor(rnd() * CLIENT_LINES.length)], when: label(day) });
  return out;
}
