import { STAR_SNOOZE, TAGGING_V2 } from '../lib/flags';
import { useSyncExternalStore } from 'react';
import { clients } from '../data/mock';
import type { Client } from '../data/types';
import { NEW_IDS, seedSchedules, type Schedules } from './v2/model';

/**
 * The Client tagging onboarding (Figma `7321:288057` … `7412:296411`, the user's call). Two flows share the setup:
 * New user onboarding starts on the Beta agreement and runs full page; Existing user (already on the dashboard) starts
 * on the intro popup over Today's Brief, which cannot be closed (`intro`), then the same steps in a popup.
 * State lives here, outside the dashboard store, and is kept for the session only.
 */
export type OnbFlow = 'new' | 'existing';
export type OnbScreen = 'beta' | 'welcome' | 'intro' | 'services' | 'checkins' | 'sorting' | 'review' | 'setting-up' | 'done' | 'pick';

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
  /** When the setup finished ("Updated just now" on the brief, outside Client tagging v2). */
  refreshedAt: number | null;
  /** The in-app notification the setup leaves: unread until clicked or marked read; the panel open or not. */
  notifUnread: boolean;
  notifOpen: boolean;
  /** Dashboard Settings › Edit client types is open (the Client types popup, Figma `7431:396873`). */
  editTypes: boolean;
  /**
   * Set while the coach redoes the setup from Edit services & check-ins: the answers and sort it replaces, put back if
   * they close the setup before it finishes.
   */
  redo: Pick<OnbState, 'services' | 'otherService' | 'selfServe' | 'cadences' | 'assignment' | 'order'> | null;
  /** The Edit client types flow (Flows panel): a coach whose setup is already done. */
  editFlow: boolean;
  /** Set when the Edit client types flow starts: the header opens its Dashboard Settings menu. */
  openSettingsAt: number | null;
  /** The New client joins flows: clients who joined today and have no type yet, and whether their popup is open. */
  newClients: string[];
  newClientsOpen: boolean;
  /** The Snooze, Star to-do flow is on show (Flows panel). */
  marksFlow: boolean;
  /** The Edit client type - client details flow is on show (Flows panel). */
  clientTypeFlow: boolean;
  /** Which New client joins flow is on show (Flows panel). */
  newFlow: 'new1' | 'new3' | null;
  // Client tagging v2 only (`TAGGING_V2`): the Client Types v2 artifact's model.
  /** Each picked client's check-ins; null until the setup is saved (then every client counts as tracked). */
  sched: Schedules | null;
  /** The clients ticked on the setup's Pick clients step, kept while the coach goes back to the first screen. */
  picks: string[];
  /** Which v2 dialog is open over the dashboard. */
  v2Dialog: null | 'manage' | 'manage-add' | 'checkins' | 'review-new';
  /** The build ran after Skip for now (its own screen). */
  buildSkip: boolean;
  /** Not now on the check-ins reminder and on the new-client card (for the session). */
  remindHidden: boolean;
  newHidden: boolean;
  /** The header's Manage clients button glows (the Manage clients flow's hint). */
  manageGlow: boolean;
  /** Saved clients being added: the brief dims for a moment before it shows them. */
  refreshing: boolean;
  /** The v2 flows that have no other marker (Flows panel). */
  v2Flow: 'skipped' | 'refreshed' | null;
  /** v2 new user: Welcome shows as a popup over the dashboard once the setup is built. */
  welcomePopup: boolean;
  /** Client tagging v2: the existing user closed the intro popup; Today's Brief shows the set-up banner until the setup is done. */
  setupLater: boolean;
}

const START: Record<OnbFlow, OnbScreen> = { new: 'beta', existing: 'intro' };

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
  refreshedAt: null,
  notifUnread: false,
  notifOpen: false,
  editTypes: false,
  redo: null,
  editFlow: false,
  openSettingsAt: null,
  newClients: [],
  newClientsOpen: false,
  newFlow: null,
  clientTypeFlow: false,
  marksFlow: false,
  sched: null,
  picks: [],
  v2Dialog: null,
  buildSkip: false,
  remindHidden: false,
  newHidden: false,
  manageGlow: false,
  refreshing: false,
  v2Flow: null,
  welcomePopup: false,
  setupLater: false,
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

/** The state as it stands, for code outside React (the v2 tracked checks). */
export const getOnb = () => state;

/**
 * Existing user before the setup is done: the dashboard shows behind the setup popups and cannot be used. Client
 * tagging v2's setup (`pick`) is a full page on both flows (Figma `7477:419601`).
 */
export const isLocked = (s: Pick<OnbState, 'flow' | 'screen'>) =>
  s.flow === 'existing' && s.screen !== 'setting-up' && s.screen !== 'done';

/** Existing user: the setup steps open as a popup over the dashboard. */
export const inPopup = (s: Pick<OnbState, 'flow'>) => s.flow === 'existing';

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

/**
 * Edit services & check-ins, once the coach confirms it overrides the current types: the setup again as popups over the
 * dashboard, from step 1 with the current answers filled in.
 */
export function redoSetup() {
  setOnb((s) => ({
    flow: 'existing',
    screen: 'services',
    editTypes: false,
    reached: 1,
    reviewIndex: 0,
    reviewed: [],
    redo: { services: s.services, otherService: s.otherService, selfServe: s.selfServe, cadences: s.cadences, assignment: s.assignment, order: s.order },
  }));
}

/**
 * The Edit client types flow (the user's call): a coach who set up long ago, on Today's Brief with the Dashboard Settings
 * menu open, Edit client types in it (the user's call). The answers are the frame's five types (`7431:396873`): Training & Nutrition every month and
 * async, Training only every 2 weeks, Nutrition only every week, and a Self-serve plan; the clients sorted as usual.
 */
/**
 * A coach who set up long ago: the frame's five types (`7431:396873`): Training & Nutrition every month and async,
 * Training only every 2 weeks, Nutrition only every week, and a Self-serve plan; the clients sorted as usual, in the
 * frame's order, so the sizes fall like its 19 / 8 / 7 / 5 / 4 (Training & Nutrition every month first).
 */
function setUpLongAgo(): OnbState {
  const base = {
    ...fresh('existing'),
    services: ['training', 'nutrition', 'both'] as ServiceKey[],
    selfServe: true,
    cadences: { training: ['2weeks'], nutrition: ['week'], both: ['month', 'async'] } as Record<ServiceKey, CadenceKey[]>,
  };
  const frameOrder = ['both:month', 'both:async', 'training:2weeks', 'nutrition:week', 'selfserve'];
  const types = clientTypes(base).sort((a, b) => frameOrder.indexOf(a.id) - frameOrder.indexOf(b.id));
  const assignment = sortClients(types);
  return { ...base, assignment, order: reviewOrder(types, assignment), reached: 3, screen: 'done' };
}

/** Snooze, Star to-do (the user's call): set up long ago, on Today's Brief with a to-do starred and one snoozed. */
export function startMarksFlow() {
  state = { ...setUpLongAgo(), marksFlow: true };
  emit();
}

/** Edit client type - client details (the user's call): set up long ago, on Clint Jacobi's client detail page. */
export function startClientTypeFlow() {
  state = { ...setUpLongAgo(), clientTypeFlow: true };
  emit();
}

export function startEditFlow() {
  state = { ...setUpLongAgo(), editFlow: true, openSettingsAt: Date.now() };
  emit();
}

/** The clients the New client joins flows bring in (the Client Types v2 artifact's), first one alone. */
export const NEW_CLIENT_IDS = ['layla-mitchell', 'noah-kim', 'mila-cruz'];

/**
 * New client joins (the user's call, from the Client Types v2 artifact): set up long ago, on Today's Brief, with one
 * client (`count` 1) or three who joined today and have no type yet.
 */
export function startNewClientsFlow(count: 1 | 3) {
  const base = setUpLongAgo();
  const newClients = NEW_CLIENT_IDS.slice(0, count);
  const assignment = { ...base.assignment };
  newClients.forEach((id) => delete assignment[id]);
  state = { ...base, assignment, newClients, newFlow: count === 1 ? 'new1' : 'new3' };
  emit();
}

/** The coach's answers and step 3's order with `added` types joined in (a coached type before Self-serve plan). */
function withTypes(s: OnbState, added: ClientType[]): Pick<OnbState, 'services' | 'cadences' | 'selfServe' | 'order'> {
  const services = [...s.services];
  const cadences = { ...s.cadences };
  let selfServe = s.selfServe;
  for (const t of added) {
    if (t.service === 'selfserve') selfServe = true;
    else {
      if (!services.includes(t.service)) services.push(t.service);
      if (!cadences[t.service].includes(t.cadence)) cadences[t.service] = [...cadences[t.service], t.cadence];
    }
  }
  const order = s.order.filter((id) => id !== 'selfserve');
  for (const t of added) if (t.id !== 'selfserve' && !order.includes(t.id)) order.push(t.id);
  if (selfServe) order.push('selfserve');
  return { services, cadences, selfServe, order };
}

/**
 * Save in the New clients popup: each new client takes the type picked; a type added there joins the coach's types
 * (its service and check-in become part of the answers).
 */
export function saveNewClients(picks: Record<string, string>, added: ClientType[]) {
  setOnb((s) => ({ ...withTypes(s, added), assignment: { ...s.assignment, ...picks }, newClients: [], newClientsOpen: false }));
}

/** Change client's type, on the client detail page: the client takes it, and it joins the coach's types if new. */
export function saveClientType(clientId: string, t: ClientType) {
  setOnb((s) => ({
    ...withTypes(s, [t]),
    assignment: { ...s.assignment, [clientId]: t.id },
    newClients: s.newClients.filter((id) => id !== clientId),
  }));
}

/** A type the coach adds from the menu: a service and a check-in, or the Self-serve plan. */
export function makeType(service: ServiceKey | 'selfserve', cadence: CadenceKey): ClientType {
  if (service === 'selfserve') return { id: 'selfserve', service, cadence: 'none', name: SERVICE_NAME.selfserve, line: '' };
  return { id: `${service}:${cadence}`, service, cadence, name: SERVICE_NAME[service], line: '' };
}

// The Star & Snooze artifact opens on the set-up-long-ago coach's dashboard (`STAR_SNOOZE`).
if (STAR_SNOOZE) state = { ...setUpLongAgo(), marksFlow: true };

// ---------------------------------------------------------------- Client tagging v2

/** v2: the dashboard runs for this client (every client until the setup is saved). */
export const isTracked = (id: string, s: Pick<OnbState, 'sched'> = state) => !TAGGING_V2 || !s.sched || !!s.sched[id];

/** v2: on the roster (a demo new client only once joined) but not picked: the Not tracked tab's clients. */
export const isUntracked = (id: string, s: Pick<OnbState, 'sched' | 'newClients'> = state) =>
  !isTracked(id, s) && (!NEW_IDS.includes(id) || s.newClients.includes(id));

/** v2: the clients the coach can pick from: everyone but the demo new clients who have not joined yet. */
export const v2Roster = (s: Pick<OnbState, 'sched' | 'newClients'> = state): Client[] =>
  clients.filter((c) => !NEW_IDS.includes(c.id) || s.newClients.includes(c.id) || !!s.sched?.[c.id]);

/** v2: a coach who set up long ago (the reference's seed: 32 clients on the dashboard, 8 off it). */
const v2LongAgo = (): OnbState => ({ ...fresh('existing'), screen: 'done', sched: seedSchedules() });

/** v2 Manage clients: on Today's Brief with Dashboard Settings open and the header's Manage clients button glowing. */
export function startV2Manage() {
  // Manage clients lives in Dashboard Settings only (the user's call, 24 Dec): the flow opens that menu.
  state = { ...v2LongAgo(), editFlow: true, openSettingsAt: Date.now() };
  emit();
}

/** v2 Edit check-ins - client details: set up long ago, on Clint Jacobi's client detail page. */
export function startV2ClientType() {
  state = { ...v2LongAgo(), clientTypeFlow: true };
  emit();
}

/** v2 New client(s) join: set up long ago, with one or three clients who joined today and are not on the dashboard. */
export function startV2NewClients(count: 1 | 3) {
  state = { ...v2LongAgo(), newClients: NEW_IDS.slice(0, count), newFlow: count === 1 ? 'new1' : 'new3' };
  emit();
}

/** v2 Coach skipped check-ins: clients picked, every check-in Not set yet; the brief asks for them. */
export function startV2Skipped() {
  state = { ...fresh('existing'), screen: 'done', sched: seedSchedules(true), v2Flow: 'skipped' };
  emit();
}

/** v2 Dashboard refreshed: the end of the build without its screen (the bell's dot). */
export function startV2Refreshed() {
  state = { ...v2LongAgo(), refreshedAt: Date.now(), notifUnread: true, v2Flow: 'refreshed' };
  emit();
}

let refreshTimer = 0;
/**
 * v2: saves schedules that add clients. The brief and the rail dim for a moment while the dashboard reruns, then show
 * them, with one toast (the reference's 2.2 s).
 */
/**
 * The toast once the dashboard has refreshed (the user's call, 25 Dec: "Dashboard refreshed." said nothing): who was
 * added (by name when one), anyone removed in the same save, how many clients it covers now, and when check-in changes
 * or unset check-ins matter. E.g. "Dashboard updated: Layla Mitchell added. It now covers 33 clients."
 */
export function refreshToast(before: Schedules, after: Schedules, changed = 0): string {
  const added = Object.keys(after).filter((id) => !before[id]);
  const removed = Object.keys(before).filter((id) => !after[id]).length;
  const parts: string[] = [];
  if (added.length === 1) parts.push(`${clients.find((c) => c.id === added[0])?.name ?? '1 client'} added`);
  else if (added.length) parts.push(`${added.length} clients added`);
  if (removed) parts.push(`${removed} removed`);
  const total = Object.keys(after).length;
  let msg = `Dashboard updated: ${parts.join(', ') || 'no changes'}. It now covers ${total} ${total === 1 ? 'client' : 'clients'}.`;
  const unset = added.filter((id) => after[id].cad === 'daily').length;
  if (unset) msg += ` Set check-ins for ${unset === 1 ? 'the new client' : `the ${unset} new clients`} in Manage clients.`;
  if (changed) msg += ` ${changed === 1 ? '1 check-in change applies' : `${changed} check-in changes apply`} from tomorrow’s Brief.`;
  return msg;
}

export function refreshWith(sched: Schedules, toast: (m: string) => void, patch: Partial<OnbState> = {}, changed = 0) {
  window.clearTimeout(refreshTimer);
  const before = state.sched ?? {};
  setOnb({ ...patch, refreshing: true, v2Dialog: null });
  refreshTimer = window.setTimeout(() => {
    setOnb((s) => ({ sched, refreshing: false, newClients: s.newClients.filter((id) => !sched[id]) }));
    toast(refreshToast(before, sched, changed));
  }, 2200);
}
