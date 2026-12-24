import { clients } from '../../data/mock';
import type { Client } from '../../data/types';
import { getProfile } from '../../data/profiles';
import { lastActive } from '../../lib/dashboard';
import { weekAsOf } from '../../lib/week';

/**
 * Client tagging v2 (the user's call): the Client Types v2 artifact's "Pick clients (23 Dec)" model. A coach picks the
 * clients the dashboard runs for and how often, and on which day, they check in with each. Clients not picked are Not
 * tracked: no status, AI assessment or to-dos. A schedule is a cadence and, for the first three, a weekday.
 */
export type Cad = 'week' | '2weeks' | 'month' | 'none' | 'daily';
export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export interface Sched {
  cad: Cad;
  day: Day | null;
}
export type Schedules = Record<string, Sched>;

export const CADS: { key: Exclude<Cad, 'daily'>; label: string; desc: string }[] = [
  { key: 'week', label: 'Every week', desc: 'You check in once a week.' },
  { key: '2weeks', label: 'Every 2 weeks', desc: 'You check in every other week.' },
  { key: 'month', label: 'Every month', desc: 'You check in once a month.' },
  { key: 'none', label: 'No set check-ins', desc: 'No fixed schedule. You reach out when something comes up.' },
];
/** Not a choice: what "Skip for now" leaves on every picked client. */
export const DAILY = { key: 'daily' as const, label: 'Not set yet', desc: 'Client status and assessment refresh every day.' };

export const DAYS: [Day, string, string][] = [
  ['mon', 'Mon', 'Monday'],
  ['tue', 'Tue', 'Tuesday'],
  ['wed', 'Wed', 'Wednesday'],
  ['thu', 'Thu', 'Thursday'],
  ['fri', 'Fri', 'Friday'],
  ['sat', 'Sat', 'Saturday'],
  ['sun', 'Sun', 'Sunday'],
];

export const hasDay = (cad: Cad | null | undefined) => cad === 'week' || cad === '2weeks' || cad === 'month';
export const cadInfo = (cad: Cad) => (cad === 'daily' ? DAILY : CADS.find((c) => c.key === cad)!);
const day = (d: Day) => DAYS.find((x) => x[0] === d)!;

/** The schedule as a sentence: "Every Monday", "Every other Thursday", "First Friday of the month". */
export function schedText(cad: Cad, d: Day | null): string {
  if (cad === 'none') return 'No set check-ins';
  if (cad === 'daily') return 'Not set yet';
  if (!d) return `${cadInfo(cad).label}, no day set`;
  const long = day(d)[2];
  return cad === 'week' ? `Every ${long}` : cad === '2weeks' ? `Every other ${long}` : `First ${long} of the month`;
}

/** The chip's text: "Every week · Mon", or the label alone, "Check-ins not set" after Skip for now. */
export function chipText(cad: Cad, d: Day | null): string {
  if (cad === 'daily') return 'Check-ins not set';
  return hasDay(cad) && d ? `${cadInfo(cad).label} · ${day(d)[1]}` : cadInfo(cad).label;
}

/** The client page's Check-in pill (Figma 7500:421854): "Every week - Monday", or the label alone. */
export function pillText(cad: Cad, d: Day | null): string {
  if (cad === 'daily') return 'Not set yet';
  return hasDay(cad) && d ? `${cadInfo(cad).label} - ${day(d)[2]}` : cadInfo(cad).label;
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The demo's clients who join later (New client joins): off the roster until they join. */
export const NEW_IDS = ['layla-mitchell', 'noah-kim', 'mila-cruz'];

/** The reference's hash of a client id, so the seeded setup matches its 32 on the dashboard and 8 off it. */
const seedHash = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

/**
 * A coach who set up long ago: about one in five clients left off; the rest Every week · Mon, some Every 2 weeks · Thu,
 * one in ten No set check-ins. With `skip`, every picked client is Not set yet (Coach skipped check-ins).
 */
export function seedSchedules(skip = false): Schedules {
  const out: Schedules = {};
  for (const c of clients) {
    if (NEW_IDS.includes(c.id)) continue;
    const h = seedHash(c.id) % 10;
    if (h < 2) continue;
    out[c.id] = skip ? { cad: 'daily', day: null } : h < 7 ? { cad: 'week', day: 'mon' } : h < 9 ? { cad: '2weeks', day: 'thu' } : { cad: 'none', day: null };
  }
  return out;
}

/** Picked clients still without a day (Not set yet, or a day cadence with no day): the check-ins reminder's reason. */
export const noDayIds = (s: Schedules | null) =>
  Object.entries(s ?? {})
    .filter(([, v]) => v.cad === 'daily' || (hasDay(v.cad) && !v.day))
    .map(([k]) => k);

/** Last active and last check-in form, from the client's own data (the pick tables' two columns). */
const metaCache = new Map<string, { active: string; form: string; stale: boolean }>();
export function clientMeta(c: Client) {
  let m = metaCache.get(c.id);
  if (m) return m;
  try {
    const p = getProfile(c.id);
    const today = weekAsOf(0);
    const la = lastActive(p, today);
    const last = p.forms
      .map((f) => f.lastSubmittedOn)
      .filter((d): d is string => !!d && d <= today)
      .sort()
      .pop();
    const days = last ? Math.round((Date.parse(today) - Date.parse(last)) / 86400000) : null;
    m = {
      active: NEW_IDS.includes(c.id) ? 'Today' : la === '—' ? 'No activity' : la,
      form: days == null ? 'No forms' : days === 0 ? 'Today' : days === 1 ? '1 day ago' : `${days} days ago`,
      stale: la !== '—' && parseInt(la, 10) >= 30,
    };
  } catch {
    m = { active: '—', form: 'No forms', stale: false };
  }
  metaCache.set(c.id, m);
  return m;
}
