import { useSyncExternalStore } from 'react';
import { clients } from '../data/mock';
import type { Client } from '../data/types';

/**
 * The Client tagging onboarding (Figma `7321:288057` … `7412:296411`, the user's call). Two flows share the setup:
 * New user onboarding starts on the Beta agreement and runs full page; Existing user (already on the dashboard) starts
 * on Today's Brief locked behind a Set up banner (`locked`), then the intro popup (`intro`) and the same steps in a popup.
 * State lives here, outside the dashboard store, and is kept for the session only.
 */
export type OnbFlow = 'new' | 'existing';
export type OnbScreen = 'beta' | 'welcome' | 'locked' | 'intro' | 'services' | 'checkins' | 'sorting' | 'review' | 'setting-up' | 'done';

export type ServiceKey = 'training' | 'nutrition' | 'both';
export type CadenceKey = 'week' | '2weeks' | 'month' | 'async' | 'none';

export const SERVICES: { key: ServiceKey; label: string; sub: string; tracks: string[] }[] = [
  // The frame's "What we track" lists look swapped between the cards (Training only tracks Nutrition, Nutrition only
  // tracks Training); the demo lists what each service covers.
  { key: 'training', label: 'Training only', sub: 'You program their workouts.', tracks: ['Training', 'Tasks & Habits', 'Check-in forms'] },
  { key: 'nutrition', label: 'Nutrition only', sub: 'You coach what they eat.', tracks: ['Nutrition', 'Tasks & Habits', 'Check-in forms'] },
  {
    key: 'both',
    label: 'Training & Nutrition',
    sub: 'You coach their workouts and what they eat.',
    tracks: ['Training', 'Nutrition', 'Tasks & Habits', 'Check-in forms'],
  },
];

/** Step 2's chips, in the frame's order. `chip` is the step 3 status label ("Every weeks" in the frame reads as a slip). */
export const CADENCES: { key: CadenceKey; label: string; chip: string; phrase: string }[] = [
  { key: 'week', label: 'Every week', chip: 'Every week', phrase: 'every week' },
  { key: '2weeks', label: 'Every 2 weeks', chip: 'Every 2 weeks', phrase: 'every 2 weeks' },
  { key: 'month', label: 'Every month', chip: 'Every month', phrase: 'every month' },
  { key: 'async', label: 'Async (Loom/ Videos)', chip: 'Async (Loom/ Video)', phrase: 'async, by Loom or Video' },
  { key: 'none', label: 'No check-ins', chip: 'No regular check-ins', phrase: 'no regular check-ins' },
];

export interface ClientType {
  /** `training:week`, … or `selfserve`. */
  id: string;
  service: ServiceKey | 'selfserve';
  cadence: CadenceKey;
  name: string;
  /** Step 2's sidebar line. */
  line: string;
}

export interface OnbState {
  flow: OnbFlow;
  screen: OnbScreen;
  agreed: boolean;
  services: ServiceKey[];
  /** The free-text "Don't see the service you provide?" answer. */
  otherService: string;
  /** Do they have clients on a self-serve plan? Unanswered (null) until the coach picks Yes or No. */
  selfServe: boolean | null;
  cadences: Record<ServiceKey, CadenceKey[]>;
  /** Client id → type id, set when sorting runs; moves on step 3 change it. */
  assignment: Record<string, string>;
  /** Step 3's types in order, fixed when sorting runs (largest first, Self-serve plan last). */
  order: string[];
  /** Step 3: the type on show and the ones already confirmed. */
  reviewIndex: number;
  reviewed: string[];
  /** Furthest setup step reached (1-3), so the stepper can go back and forth. */
  reached: number;
}

const START: Record<OnbFlow, OnbScreen> = { new: 'beta', existing: 'locked' };

const fresh = (flow: OnbFlow): OnbState => ({
  flow,
  screen: START[flow],
  agreed: false,
  services: [],
  otherService: '',
  selfServe: null,
  cadences: { training: [], nutrition: [], both: [] },
  assignment: {},
  order: [],
  reviewIndex: 0,
  reviewed: [],
  reached: 1,
});

let state: OnbState = fresh('new');
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setOnb(patch: Partial<OnbState> | ((s: OnbState) => Partial<OnbState>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  emit();
}

/** Starts a flow from its first screen, with every answer cleared. */
export function startFlow(flow: OnbFlow) {
  state = fresh(flow);
  emit();
}

export function useOnb(): OnbState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

/** Existing user before the setup is done: the dashboard shows, blurred under the Set up banner, and cannot be used. */
export const isLocked = (s: Pick<OnbState, 'flow' | 'screen'>) => s.flow === 'existing' && s.screen !== 'setting-up' && s.screen !== 'done';

/** Existing user: the setup steps open as a popup over the locked dashboard. */
export const inPopup = (s: Pick<OnbState, 'flow'>) => s.flow === 'existing';

export function useSetupLocked(): boolean {
  return isLocked(useOnb());
}

const SERVICE_NAME: Record<ServiceKey | 'selfserve', string> = {
  training: 'Training only',
  nutrition: 'Nutrition only',
  both: 'Training & Nutrition',
  selfserve: 'Self-serve plan',
};

/** Every (service, check-in) pair picked on step 2, in step 2's order, then Self-serve plan when the coach has any. */
export function clientTypes(s: Pick<OnbState, 'services' | 'cadences' | 'selfServe'>): ClientType[] {
  const out: ClientType[] = [];
  for (const svc of SERVICES) {
    if (!s.services.includes(svc.key)) continue;
    for (const c of CADENCES) {
      if (!s.cadences[svc.key].includes(c.key)) continue;
      const name = SERVICE_NAME[svc.key];
      out.push({
        id: `${svc.key}:${c.key}`,
        service: svc.key,
        cadence: c.key,
        name,
        line: c.key === 'none' ? `${name} clients with no regular check-ins` : `${name} clients you check in with ${c.phrase}`,
      });
    }
  }
  if (s.selfServe === true) {
    out.push({ id: 'selfserve', service: 'selfserve', cadence: 'none', name: SERVICE_NAME.selfserve, line: 'Self-serve plan clients: no regular check-ins' });
  }
  return out;
}

/** The clients the setup sorts: the dashboard's roster, by name. */
export const ROSTER: Client[] = [...clients].sort((a, b) => a.name.localeCompare(b.name));

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/**
 * "Sorting your clients": every client gets a type from a seed of its id. Self-serve takes about one in ten; the rest
 * are weighted so the first types are the largest, like the frame's 19 / 8 / 7 / 5 / 4.
 */
export function sortClients(types: ClientType[]): Record<string, string> {
  const regular = types.filter((t) => t.id !== 'selfserve');
  const self = types.find((t) => t.id === 'selfserve');
  const weights = regular.map((_, i) => 1 / (i + 1.2));
  const total = weights.reduce((a, b) => a + b, 0);
  const out: Record<string, string> = {};
  for (const c of ROSTER) {
    const h = hash(c.id);
    if (self && (h % 10 === 0 || regular.length === 0)) {
      out[c.id] = self.id;
      continue;
    }
    let r = ((h >>> 4) % 10000) / 10000 * total;
    let pick = regular[regular.length - 1];
    for (let i = 0; i < regular.length; i++) {
      if (r < weights[i]) {
        pick = regular[i];
        break;
      }
      r -= weights[i];
    }
    out[c.id] = pick.id;
  }
  return out;
}

/** Step 3's order: the coached types by size, largest first, then Self-serve plan after the divider. */
export function reviewOrder(types: ClientType[], assignment: Record<string, string>): string[] {
  const count = (t: ClientType) => Object.values(assignment).filter((v) => v === t.id).length;
  const regular = types.filter((t) => t.id !== 'selfserve').sort((a, b) => count(b) - count(a));
  return [...regular, ...types.filter((t) => t.id === 'selfserve')].map((t) => t.id);
}

/** Runs the sort for the types step 2 set up and opens step 3 on the first type. */
export function runSort() {
  const types = clientTypes(state);
  const assignment = sortClients(types);
  setOnb({ assignment, order: reviewOrder(types, assignment), reviewIndex: 0, reviewed: [] });
}
