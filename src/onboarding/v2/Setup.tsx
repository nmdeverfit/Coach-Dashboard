import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Avatar } from '../../components/Avatar';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import v2Check from '../../assets/figma/onb/v2-check.svg';
import v2Close from '../../assets/figma/onb/v2-close.svg';
import v2Search from '../../assets/figma/onb/v2-search.svg';
import { Glyph } from '../../components/Glyph';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Tooltip } from '../../components/Tooltip';
import { Switch } from '../Notifications';
import { PopupShell } from '../ExistingUser';
import { Stepper } from '../parts';
import { getOnb, setOnb, useOnb, v2Roster } from '../state';
import { CADS, DAYS, clientMeta, hasDay, noDayIds, plural, schedText, type Cad, type Day, type Schedules } from './model';
import { CadSelect, Check20, CloseX, DaySelect, matches, Scrim, SearchBox, Stepper2 } from './parts';

/** Step 2's draft: one cadence and day for all, per-client changes, the fold and its search. */
interface Draft {
  def: Exclude<Cad, 'daily'>;
  dayDef: Day | null;
  custom: Record<string, Cad>;
  customDay: Record<string, Day>;
  open: boolean;
  cq: string;
}
const newDraft = (): Draft => ({ def: 'week', dayDef: null, custom: {}, customDay: {}, open: false, cq: '' });

const effCad = (d: Draft, id: string): Cad => d.custom[id] || d.def;
const effDay = (d: Draft, id: string): Day | null => (hasDay(effCad(d, id)) ? d.customDay[id] || d.dayDef : null);

function scheduleOf(d: Draft, ids: string[]): Schedules {
  const out: Schedules = {};
  for (const id of ids) out[id] = { cad: effCad(d, id), day: effDay(d, id) };
  return out;
}

const checkIcon = <img src={v2Check} alt="" width={10.667} height={10.667} />;

/**
 * CG/Checkbox (Figma `7085:12` / `7085:13`): 16 px, brand when on. `mixed` (the header's, when only some rows are
 * ticked) is the brand box with a white dash (no frame, the user's call).
 */
export function Checkbox16({ on, mixed }: { on: boolean; mixed?: boolean }) {
  if (mixed && !on)
    return (
      <span aria-hidden className="flex size-4 shrink-0 items-center justify-center rounded-[3.556px] bg-brand">
        <span className="h-[1.6px] w-2 rounded-full bg-white" />
      </span>
    );
  return on ? (
    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center rounded-[3.556px] bg-brand">
      {checkIcon}
    </span>
  ) : (
    <span aria-hidden className="size-4 shrink-0 rounded-[3.556px] border-[1.333px] border-[#c9ccd4] bg-white" />
  );
}

/**
 * The table's columns (Figma `7477:419828`): checkbox · Client 290 · Last active 240 · Last check-in form. One grid for
 * the header and every row, so they stay lined up at any width: the drawn widths at 1440, shrinking in proportion.
 */
const COLS = 'grid grid-cols-[16px_minmax(0,290fr)_minmax(0,240fr)_minmax(0,210fr)] items-center gap-4 px-4';

/**
 * Step 1, Choose clients (Figma `7477:419601`, `7481:420402`): which clients the dashboard runs for. Nobody is ticked
 * at first and Select all ticks every client on show; once any are, "{n}/{total} clients selected" takes its place and
 * clears them all with its ×. The header's checkbox ticks or clears the rows on show.
 */
function PickStep({ roster, sel, setSel }: { roster: Client[]; sel: string[]; setSel: Dispatch<SetStateAction<string[]>> }) {
  const [q, setQ] = useState('');
  const list = roster.filter(matches(q));
  const allIn = list.length > 0 && list.every((c) => sel.includes(c.id));
  // Some of the rows on show ticked, not all: the header's checkbox is indeterminate, and a click ticks them all.
  const someIn = !allIn && list.some((c) => sel.includes(c.id));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () =>
    setSel((s) => (allIn ? s.filter((id) => !list.some((c) => c.id === id)) : [...new Set([...s, ...list.map((c) => c.id)])]));
  const joined = getOnb().newClients;
  return (
    <div className="flex flex-col gap-5 px-[30px] pb-[30px] pt-[30px]">
      <div className="flex flex-col gap-2">
        <h1 className="text-[20px] font-bold leading-[1.3] text-ink">Which clients do you check in with?</h1>
        <p className="text-[14px] leading-[1.5] text-ink-tertiary">
          Your dashboard runs only for the clients you tick. Leave out clients you don’t check in with, like self-serve clients.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <label className="flex h-[38px] w-[320px] items-center gap-2.5 rounded-[5px] border border-[#dbdce3] px-3 focus-within:border-brand">
            <Glyph src={v2Search} size={20} inset="15% 14.69% 14.69% 15%" bleed="-3.56%" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search client"
              aria-label="Search client"
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[1.5] text-ink outline-none placeholder:text-ink-tertiary"
            />
          </label>
          {sel.length === 0 ? (
            // Nobody ticked yet: Select all (Figma `7481:420608`) ticks every client on show.
            <button
              type="button"
              onClick={() => setSel(list.map((c) => c.id))}
              disabled={!list.length}
              className="flex h-9 shrink-0 items-center justify-center rounded-lg border border-line-light bg-white px-4 text-[13px] font-semibold leading-5 tracking-[-0.02em] text-[#484848] hover:bg-surface-secondary disabled:opacity-40"
            >
              Select all
            </button>
          ) : (
            <span className="flex h-9 shrink-0 items-center gap-2 rounded-[4px] bg-surface-secondary pl-3 pr-2">
              <span className="text-[13px] font-semibold leading-[1.5] tracking-[-0.02em] text-brand">
                {sel.length}/{roster.length} clients selected
              </span>
              <button type="button" aria-label="Clear selection" onClick={() => setSel([])} className="flex rounded hover:opacity-70">
                <img src={v2Close} alt="" width={20} height={20} />
              </button>
            </span>
          )}
        </div>
        <div className="rounded-lg border border-line bg-white">
          <div className={`${COLS} sticky top-0 z-[1] h-10 rounded-t-lg border-b border-line bg-white`}>
            <button type="button" role="checkbox" aria-checked={allIn ? true : someIn ? 'mixed' : false} aria-label="Choose all clients" onClick={toggleAll} className="flex">
              <Checkbox16 on={allIn} mixed={someIn} />
            </button>
            {['Client', 'Last active', 'Last check-in form'].map((h) => (
              <span key={h} className="truncate text-[13px] font-semibold leading-[1.5] text-ink opacity-50">
                {h}
              </span>
            ))}
          </div>
          {list.length ? (
            list.map((c, i) => {
              const on = sel.includes(c.id);
              const m = clientMeta(c);
              return (
                <div
                  key={c.id}
                  role="checkbox"
                  aria-checked={on}
                  aria-label={`Pick ${c.name}`}
                  tabIndex={0}
                  onClick={() => toggle(c.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggle(c.id);
                    }
                  }}
                  className={`${COLS} cursor-pointer py-2.5 outline-none hover:bg-[#fafbfd] focus-visible:bg-[#fafbfd] ${
                    i < list.length - 1 ? 'border-b border-line' : 'rounded-b-lg'
                  }`}
                >
                  <Checkbox16 on={on} />
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={c.name} src={c.avatar} size={32} />
                    <span className="truncate text-[14px] font-semibold leading-[1.5] text-ink">{c.name}</span>
                    {joined.includes(c.id) && <span className="lg-pill is-new">New</span>}
                  </span>
                  <span className="flex h-8 min-w-0 items-center truncate text-[13px] leading-[1.5] text-ink">{m.active}</span>
                  <span className="flex h-8 min-w-0 flex-1 items-center text-[13px] leading-[1.5] text-ink">{m.form}</span>
                </div>
              );
            })
          ) : (
            <p className="px-4 py-6 text-center text-[13px] text-ink-tertiary">No clients match “{q}”.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Step 2 (or Set your check-ins, `later`): how often and on which day, with changes per client. */
function CadStep({ picked, d, setD, later }: { picked: Client[]; d: Draft; setD: Dispatch<SetStateAction<Draft>>; later?: boolean }) {
  const upd = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const nCustom = picked.filter((c) => (d.custom[c.id] && d.custom[c.id] !== d.def) || (d.customDay[c.id] && d.customDay[c.id] !== d.dayDef)).length;
  const mix: Record<string, number> = {};
  for (const c of picked) {
    const k = schedText(effCad(d, c.id), effDay(d, c.id));
    mix[k] = (mix[k] || 0) + 1;
  }
  // A new default drops the per-client changes it now equals.
  const setDef = (k: Draft['def']) => upd({ def: k, custom: Object.fromEntries(Object.entries(d.custom).filter(([, v]) => v !== k)) });
  const setDayDef = (k: Day) => upd({ dayDef: k, customDay: Object.fromEntries(Object.entries(d.customDay).filter(([, v]) => v !== k)) });
  const rows = picked.filter(matches(d.cq));
  return (
    <div className="lg-step">
      <div className="lg-hero">
        {!later && <Stepper2 cur={2} />}
        <h3>How often do you check in with {picked.length === 1 ? 'this client' : 'these clients'}?</h3>
        <p>Pick what fits most clients. Change it for any client below.</p>
      </div>
      <div className="lg-cadwrap">
        <div className="lg-cadlist">
          <div className="lg-svcs is-4" role="radiogroup" aria-label="Check-ins">
            {CADS.map((c) => {
              const on = d.def === c.key;
              return (
                <div
                  key={c.key}
                  role="radio"
                  aria-checked={on}
                  tabIndex={0}
                  className={`lg-svc ${on ? 'is-on' : ''}`}
                  onClick={() => setDef(c.key)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setDef(c.key);
                    }
                  }}
                >
                  <Check20 on={on} round />
                  <b className="lg-svc-name">{c.label}</b>
                  <span className="lg-svc-desc">{c.desc}</span>
                </div>
              );
            })}
          </div>
          <section className={`lg-cadrow ${hasDay(d.def) ? '' : 'is-off'}`}>
            <header>
              <b>Which day?</b>
              {hasDay(d.def) && d.dayDef && <span className="lg-count">{schedText(d.def, d.dayDef)}</span>}
            </header>
            <div className="lg-cadopts" role="radiogroup" aria-label="Check-in day">
              {DAYS.map((x) => (
                <button
                  key={x[0]}
                  type="button"
                  role="radio"
                  aria-checked={d.dayDef === x[0]}
                  disabled={!hasDay(d.def)}
                  className={`lg-cadopt is-day ${d.dayDef === x[0] && hasDay(d.def) ? 'is-on' : ''}`}
                  onClick={() => setDayDef(x[0])}
                >
                  {x[1]}
                </button>
              ))}
            </div>
          </section>
          <div className={`lg-fold ${d.open ? 'is-open' : ''}`}>
            <button type="button" className="lg-fold-btn" aria-expanded={d.open} onClick={() => upd({ open: !d.open })}>
              <b>Different for some clients?</b>
              <span>Set check-ins per client</span>
              {nCustom > 0 && <span className="lg-pill is-you">{nCustom} changed</span>}
              <ChevronDown size={16} className={d.open ? 'lg-rot' : ''} />
            </button>
            {d.open && (
              <div className="lg-fold-body">
                <SearchBox value={d.cq} onChange={(v) => upd({ cq: v })} />
                <div className="lg-clist is-sched">
                  {rows.length ? (
                    rows.map((c) => {
                      const v = effCad(d, c.id);
                      return (
                        <div key={c.id} className="lg-crow">
                          <span className="lg-crow-who">
                            <Avatar name={c.name} src={c.avatar} size={28} />
                            <b>{c.name}</b>
                          </span>
                          <CadSelect value={v} changed={v !== d.def} onChange={(k) => k && upd({ custom: { ...d.custom, [c.id]: k } })} />
                          <DaySelect
                            value={effDay(d, c.id)}
                            disabled={!hasDay(v)}
                            changed={!!d.customDay[c.id] && d.customDay[c.id] !== d.dayDef}
                            onChange={(k) => k && upd({ customDay: { ...d.customDay, [c.id]: k } })}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <p className="lg-empty">No clients match “{d.cq}”.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <aside className="lg-sum">
          <b>Your dashboard</b>
          <ol>
            {Object.entries(mix).map(([k, n]) => (
              <li key={k}>
                <b>{plural(n, 'client', 'clients')}</b> · {k}
              </li>
            ))}
          </ol>
          <p>
            {later
              ? 'Clients you check in with get a check-in to-do on that day.'
              : 'Clients you didn’t pick go to Not tracked. You can add them back any time in Dashboard Settings.'}
          </p>
        </aside>
      </div>
    </div>
  );
}

/** The clients grouped by schedule, in the order they first appear: the summary's lines and the groups popup. */
function groupsOf(picked: Client[], d: Draft): { key: string; people: Client[] }[] {
  const out = new Map<string, Client[]>();
  for (const c of picked) {
    const k = schedText(effCad(d, c.id), effDay(d, c.id));
    out.set(k, [...(out.get(k) ?? []), c]);
  }
  return [...out].map(([key, people]) => ({ key, people }));
}

/**
 * A list of clients (no frame, the user's call): the clients chosen in step 1 (the section's View clients), or one
 * schedule's (a summary line's View), with a search when the list is long.
 */
function ClientsDialog({ title, people, onClose }: { title: string; people: Client[]; onClose: () => void }) {
  const [q, setQ] = useState('');
  const list = people.filter(matches(q));
  return (
    <Scrim onEsc={onClose}>
      <div className="lg-dialog" style={{ width: 560, height: 'auto', maxHeight: 'min(640px, 100%)' }} role="dialog" aria-modal="true" aria-label={title}>
        <header className="lg-head">
          <b className="flex items-center gap-2">
            {title}
            <span className="rounded bg-surface-secondary px-1.5 text-[12px] font-semibold tabular-nums text-ink-tertiary">{people.length}</span>
          </b>
          <CloseX onClick={onClose} />
        </header>
        <div className="lg-body flex flex-col gap-3 px-7 pb-6 pt-5 [&>.lg-search]:flex-none">
          {people.length > 8 && <SearchBox value={q} onChange={setQ} />}
          {list.length ? (
            <ul className="shrink-0 overflow-hidden rounded-lg border border-line">
              {list.map((c, i) => (
                <li key={c.id} className={`flex items-center gap-3 px-4 py-2 ${i ? 'border-t border-line' : ''}`}>
                  <Avatar name={c.name} src={c.avatar} size={28} />
                  <span className="truncate text-[14px] font-semibold leading-[1.5] text-ink">{c.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[13px] text-ink-tertiary">No clients match “{q}”.</p>
          )}
        </div>
      </div>
    </Scrim>
  );
}

/** The section header's avatar stack: the first few chosen clients, then "+N". */
function AvatarStack({ people, max = 5 }: { people: Client[]; max?: number }) {
  const shown = people.slice(0, max);
  return (
    <span className="flex shrink-0 items-center">
      {shown.map((c, i) => (
        <span key={c.id} className={`rounded-full ring-2 ring-white ${i ? '-ml-1.5' : ''}`}>
          <Avatar name={c.name} src={c.avatar} size={24} />
        </span>
      ))}
      {people.length > max && (
        <span className="-ml-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#e8efff] px-1.5 text-[11px] font-bold text-brand ring-2 ring-white">
          +{people.length - max}
        </span>
      )}
    </span>
  );
}

/** A summary card lists its clients in a tooltip up to this many; past it, View opens them in a popup. */
const POPUP_PAST = 10;

/**
 * Who a summary card covers (the user's call, 24 Dec): one client by avatar and full name; two or three by stacked avatars
 * and first names ("Aima, Ali and Anabella"); more by stacked avatars and the count.
 */
function PeopleLine({ people }: { people: Client[] }) {
  const first = (c: Client) => c.name.split(' ')[0];
  const label =
    people.length === 1
      ? people[0].name
      : people.length <= 3
        ? `${people.slice(0, -1).map(first).join(', ')} and ${first(people[people.length - 1])}`
        : plural(people.length, 'client', 'clients');
  return (
    <span className="flex min-w-0 items-center gap-2">
      {people.length === 1 ? <Avatar name={people[0].name} src={people[0].avatar} size={24} /> : <AvatarStack people={people} max={3} />}
      <span className="truncate text-[13px] font-semibold leading-[1.5] text-ink">{label}</span>
    </span>
  );
}

/**
 * Step 2, Set check-ins, in the setup page (no frame; the user's call, 24 Dec): a quiet ← Back above the title, one section
 * for the check-ins and the day (they apply to the clients picked in step 1), Different for some clients behind a switch
 * (on: a row per client with its own check-in and day; off again: back to the one choice), and the Your dashboard summary
 * on the right. The section's header names the chosen clients (count, avatars, View clients); each summary line shows View
 * on hover, for that schedule's clients.
 */
function CheckinsStep({ picked, d, setD, onBack }: { picked: Client[]; d: Draft; setD: Dispatch<SetStateAction<Draft>>; onBack: () => void }) {
  const [viewing, setViewing] = useState<{ title: string; people: Client[] } | null>(null);
  const upd = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const isCustom = (c: Client) => !!((d.custom[c.id] && d.custom[c.id] !== d.def) || (d.customDay[c.id] && d.customDay[c.id] !== d.dayDef));
  const nCustom = picked.filter(isCustom).length;
  // The section's header counts the clients still on the shared choice: one changed below leaves it (the user's call).
  const onShared = picked.filter((c) => !isCustom(c));
  const setDef = (k: Draft['def']) => upd({ def: k, custom: Object.fromEntries(Object.entries(d.custom).filter(([, v]) => v !== k)) });
  const setDayDef = (k: Day) => upd({ dayDef: k, customDay: Object.fromEntries(Object.entries(d.customDay).filter(([, v]) => v !== k)) });
  const groups = groupsOf(picked, d);
  // "{n} changed" filters the rows to the clients set apart from the shared choice (the user's call, 24 Dec).
  const [changedOnly, setChangedOnly] = useState(false);
  const onlyChanged = changedOnly && nCustom > 0;
  const rows = picked.filter(matches(d.cq)).filter((c) => !onlyChanged || isCustom(c));
  const dayOn = hasDay(d.def);
  // Turning the switch on scrolls the client rows into view (the user's call, 24 Dec).
  const perClient = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (d.open) perClient.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [d.open]);
  return (
    <div className="flex flex-col gap-5 p-[30px]">
      <div className="flex flex-col items-start gap-2">
        {/* A quiet text button above the title (the user's call). */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Choose clients"
          className="-ml-1 flex items-center gap-1 rounded px-1 py-0.5 text-[13px] font-semibold leading-[1.5] text-ink-tertiary hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden />
          Back
        </button>
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-[20px] font-bold leading-[1.3] text-ink">How often do you check in with {picked.length === 1 ? 'this client' : 'these clients'}?</h1>
          <p className="text-[14px] leading-[1.5] text-ink-tertiary">
            This applies to the {plural(picked.length, 'client', 'clients')} you chose. Change it for any client below.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-5">
        <div className="flex min-w-0 flex-col gap-3">
          {/* One section: how often, then on which day. */}
          <section className="rounded-lg border border-line">
            {/* Who this applies to: the clients chosen in step 1. */}
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <AvatarStack people={onShared} />
              <span className="min-w-0 flex-1 text-[14px] font-semibold leading-[1.5] text-ink">{plural(onShared.length, 'client', 'clients')}</span>
              <button
                type="button"
                disabled={!onShared.length}
                onClick={() => setViewing({ title: nCustom ? 'Clients on this check-in' : 'Clients you chose', people: onShared })}
                aria-label="View clients"
                className="shrink-0 text-[13px] font-semibold leading-[1.5] text-ink underline underline-offset-2 hover:opacity-70 disabled:invisible"
              >
                View
              </button>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <span className="text-[13px] font-semibold leading-[1.5] text-ink">Check-ins</span>
              {/* Compact cards, two by two: the radio beside the name, a short line under it. */}
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Check-ins">
                {CADS.map((c) => {
                  const on = d.def === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setDef(c.key)}
                      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        on ? 'border-brand bg-[#f8faff] shadow-[0_0_0_1px_#184eff]' : 'border-line bg-white hover:border-brand/35'
                      }`}
                    >
                      <span className="mt-px [&_.lg-cb]:size-[18px]">
                        <Check20 on={on} round />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[13px] font-bold leading-[1.5] text-ink">{c.label}</span>
                        <span className="text-[12px] leading-[1.45] text-ink-tertiary">{c.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Which day? is part of the same choice: an inset divider, not a full-width one. */}
            <div aria-hidden className="mx-4 h-px bg-line" />
            <div className={`flex flex-col gap-3 p-4 ${dayOn ? '' : 'opacity-50'}`}>
              <div className="flex items-center gap-2">
                <span className="flex-1 text-[13px] font-semibold leading-[1.5] text-ink">Which day?</span>
                {dayOn && d.dayDef && <span className="text-[12px] font-semibold text-brand">{schedText(d.def, d.dayDef)}</span>}
                {!dayOn && <span className="text-[12px] text-ink-tertiary">No day for No set check-ins</span>}
              </div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Check-in day">
                {DAYS.map((x) => (
                  <button
                    key={x[0]}
                    type="button"
                    role="radio"
                    aria-checked={d.dayDef === x[0]}
                    disabled={!dayOn}
                    onClick={() => setDayDef(x[0])}
                    className={`lg-cadopt is-day ${d.dayDef === x[0] && dayOn ? 'is-on' : ''}`}
                  >
                    {x[1]}
                  </button>
                ))}
              </div>
            </div>
          </section>
          {/* Different for some clients: a special case, behind a switch. */}
          <section className="rounded-lg border border-line">
            <div className="flex items-center gap-3 p-4">
              <span className="min-w-0 flex-1 text-[14px] font-semibold leading-[1.5] text-ink">Different for some clients?</span>
              <Switch
                on={d.open}
                label="Different for some clients"
                // Off again: everyone back on the one choice.
                onChange={() => {
                  setChangedOnly(false);
                  upd(d.open ? { open: false, custom: {}, customDay: {}, cq: '' } : { open: true });
                }}
              />
            </div>
            {d.open && (
              <div
                ref={perClient}
                className="flex scroll-mb-4 flex-col gap-2.5 border-t border-line p-4 [&>.lg-search]:max-w-none [&>.lg-search]:flex-none"
              >
                <SearchBox value={d.cq} onChange={(v) => upd({ cq: v })} />
                {/* Once a client is changed, a small "{n} changed" filter pill under the search (the user's call, 24 Dec): a
                    click shows only those clients with their two selects; picked, it carries an × back to everyone. */}
                {nCustom > 0 && (
                  <div className="flex">
                    {onlyChanged ? (
                      <span className="flex h-6 items-center gap-0.5 rounded-full border border-brand bg-brand-subtle pl-2.5 pr-1 text-[12px] font-semibold text-brand">
                        {nCustom} changed
                        <button
                          type="button"
                          aria-label="Show all clients"
                          title="Show all clients"
                          onClick={() => setChangedOnly(false)}
                          className="flex size-4 items-center justify-center rounded-full hover:bg-brand/15"
                        >
                          <X size={12} strokeWidth={2.5} aria-hidden />
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        aria-pressed={false}
                        onClick={() => setChangedOnly(true)}
                        className="flex h-6 items-center rounded-full border border-line-light bg-white px-2.5 text-[12px] font-semibold text-ink hover:bg-surface-secondary"
                      >
                        {nCustom} changed
                      </button>
                    )}
                  </div>
                )}
                {/* One grid per row (client · check-in · day), the selects 32 px and filling their columns. The list keeps its 300 px
                    however few rows it holds, with its scrollbar always on show (the user's call, 24 Dec). */}
                <div className="scroll-shown h-[300px] rounded-lg border border-line [&_.lg-sel]:h-8 [&_.lg-sel]:w-full">
                  {rows.length ? (
                    rows.map((c, i) => {
                      const v = effCad(d, c.id);
                      return (
                        <div
                          key={c.id}
                          className={`grid grid-cols-[minmax(0,1fr)_146px_88px] items-center gap-2 px-4 py-2 ${i ? 'border-t border-line' : ''}`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Avatar name={c.name} src={c.avatar} size={28} />
                            <span className="truncate text-[13px] font-semibold leading-[1.5] text-ink">{c.name}</span>
                          </span>
                          <CadSelect value={v} changed={v !== d.def} onChange={(k) => k && upd({ custom: { ...d.custom, [c.id]: k } })} />
                          <DaySelect
                            value={effDay(d, c.id)}
                            disabled={!hasDay(v)}
                            changed={!!d.customDay[c.id] && d.customDay[c.id] !== d.dayDef}
                            onChange={(k) => k && upd({ customDay: { ...d.customDay, [c.id]: k } })}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <p className="lg-empty">{onlyChanged ? `No changed clients match “${d.cq}”.` : `No clients match “${d.cq}”.`}</p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
        <div className="sticky top-0 flex flex-col gap-2">
        <aside className="flex flex-col gap-2.5 rounded-lg bg-surface-secondary p-4 text-[13px]">
          <b className="text-[14px] text-ink">Your dashboard</b>
          {/* A card per schedule: the number of clients, then the check-in, on two lines. */}
          <ol className="flex flex-col gap-2">
            {groups.map((g) => (
              <li
                key={g.key}
                tabIndex={g.people.length > 1 && g.people.length <= POPUP_PAST ? 0 : undefined}
                className="group group/tip relative flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5 outline-none"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 whitespace-nowrap">
                  <PeopleLine people={g.people} />
                  <span className="truncate text-[12px] leading-[1.5] text-ink-tertiary">{g.key}</span>
                </span>
                {/* Who it covers (the user's call, 24 Dec): a few clients by name in a tooltip on hover; past POPUP_PAST, View on
                    hover opens the list in a popup. One client needs neither: the card names them. */}
                {g.people.length > POPUP_PAST ? (
                  <button
                    type="button"
                    onClick={() => setViewing({ title: g.key, people: g.people })}
                    aria-label={`View ${g.key} clients`}
                    className="shrink-0 text-[12px] font-semibold text-ink underline underline-offset-2 opacity-0 hover:opacity-70 focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    View
                  </button>
                ) : (
                  g.people.length > 1 && (
                    <Tooltip
                      below
                      start
                      label={
                        <span className="flex flex-col gap-0.5 py-0.5">
                          {g.people.map((c) => (
                            <span key={c.id}>{c.name}</span>
                          ))}
                        </span>
                      }
                    />
                  )
                )}
              </li>
            ))}
          </ol>
        </aside>
        {/* The note sits under the summary, outside its box, smaller. */}
        <p className="px-1 text-[12px] leading-[1.5] text-ink-tertiary">Clients you didn’t pick go to Not tracked. You can add them back any time in Dashboard Settings.</p>
        </div>
      </div>
      {viewing && <ClientsDialog title={viewing.title} people={viewing.people} onClose={() => setViewing(null)} />}
    </div>
  );
}

/** The page's buttons (Figma `7477:419722`): 40 px, 8 px corners, 14 px semibold. */
const btn = 'flex h-10 shrink-0 items-center justify-center rounded-lg px-6 text-[14px] font-semibold leading-5 tracking-[-0.02em] disabled:cursor-not-allowed disabled:opacity-40';
const btnLine = `${btn} border border-line-light bg-white text-ink hover:bg-surface-secondary`;
const btnPrimary = `${btn} border border-black/10 bg-brand text-white enabled:hover:bg-brand/90`;

/**
 * The setup after its first screen, full page beside the main sidebar (Figma `7477:419601`, Setup dashboard - step 1):
 * the two-step stepper on top, then a white card on the grey page, the step's body scrolling inside it and its buttons
 * pinned at the bottom. Step 1 is Choose clients; step 2, Set check-ins, keeps the Client Types v2 artifact's content.
 * The existing user's Cancel goes back to the intro popup and drops the picks; the new user's step 1 has no Cancel
 * (the setup comes right after the Beta agreement, the user's call).
 */
export function SetupPage() {
  const onb = useOnb();
  const roster = v2Roster(onb);
  const [screen, setScreen] = useState<'pick' | 'cadence'>('pick');
  const [d, setD] = useState<Draft>(newDraft);
  const sel = onb.picks;
  const setSel: Dispatch<SetStateAction<string[]>> = (v) => setOnb((s) => ({ picks: typeof v === 'function' ? v(s.picks) : v }));
  const cancel = () => setOnb({ screen: 'intro', picks: [] });
  const picked = roster.filter((c) => sel.includes(c.id));
  const needDay = picked.some((c) => hasDay(effCad(d, c.id)) && !effDay(d, c.id));
  const build = (sched: Schedules, skip: boolean) => setOnb({ sched, buildSkip: skip, remindHidden: false, picks: [], screen: 'setting-up' });
  // Skip for now asks first (the user's call, 24 Dec): what skipping means, and that it can change later.
  const [skipAsk, setSkipAsk] = useState(false);
  const skip = () => build(Object.fromEntries(sel.map((id) => [id, { cad: 'daily' as const, day: null }])), true);
  const popup = onb.flow === 'existing';
  const step = screen === 'pick' ? 1 : 2;
  const card = (
    <>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {screen === 'pick' ? (
              <PickStep roster={roster} sel={sel} setSel={setSel} />
            ) : (
              <CheckinsStep picked={picked} d={d} setD={setD} onBack={() => setScreen('pick')} />
            )}
          </div>
          <footer className={`flex shrink-0 items-center justify-end gap-2 border-t border-line ${popup ? 'px-[30px] pb-6 pt-4' : 'px-10 pb-5 pt-4'}`}>
            {screen === 'pick' ? (
              <>
                {onb.flow === 'existing' && (
                  <button type="button" className={btnLine} onClick={cancel}>
                    Cancel
                  </button>
                )}
                <button type="button" className={`${btnPrimary} w-40`} disabled={!sel.length} onClick={() => setScreen('cadence')}>
                  Next
                </button>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 text-[13px] leading-[1.5] text-ink-tertiary">
                  {needDay ? '' : 'You can change this any time in Dashboard Settings.'}
                </span>
                <button type="button" className={btnLine} onClick={() => setSkipAsk(true)}>
                  Skip for now
                </button>
                <button type="button" className={btnPrimary} disabled={needDay} onClick={() => build(scheduleOf(d, sel), false)}>
                  Save and build my dashboard
                </button>
              </>
            )}
          </footer>
    </>
  );
  const ask = skipAsk && (
        <ConfirmDialog
          title="Skip for now"
          body={`All ${plural(sel.length, 'client', 'clients')} you picked get a daily status, AI assessment and to-dos until you set check-ins. You can change this in Dashboard Settings.`}
          confirmLabel="Skip for now"
          onConfirm={skip}
          onCancel={() => setSkipAsk(false)}
        />
  );
  // Existing user (the user's call, 24 Dec): the same two steps in a 1024 × 800 popup over the dashboard, as the
  // onboarding artifact's existing user; ×, Esc or Cancel go back to the intro popup.
  if (popup)
    return (
      <PopupShell width={1024} height={800} label="Set up your dashboard" onClose={cancel} className="rounded-2xl">
        <Stepper current={step} reached={step} steps={['Choose clients', 'Set check-ins']} popup />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-2xl">{card}</div>
        {ask}
      </PopupShell>
    );
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-surface-secondary">
      <Stepper current={step} reached={step} steps={['Choose clients', 'Set check-ins']} />
      {/* The card keeps the drawn 896 px (240 px margins at 1440); on other widths only the margins change. */}
      <div className="flex min-h-0 flex-1 flex-col items-center px-5 py-5">
        <div className="flex min-h-0 w-[896px] max-w-full flex-1 flex-col overflow-hidden rounded-2xl bg-white">{card}</div>
      </div>
      {/* The app's warning popup (`ConfirmDialog`, as Dismiss and Delete note use), the user's call. */}
      {ask}
    </div>
  );
}

/** Set your check-ins (from the brief's reminder): step 2 for the clients still without a day, no stepper. */
export function CheckinsDialog() {
  const onb = useOnb();
  const { showToast } = useStore();
  const [d, setD] = useState<Draft>(newDraft);
  const [ids] = useState(() => noDayIds(onb.sched));
  const picked = v2Roster(onb).filter((c) => ids.includes(c.id));
  const needDay = picked.some((c) => hasDay(effCad(d, c.id)) && !effDay(d, c.id));
  const close = () => setOnb({ v2Dialog: null });
  const save = () => {
    setOnb((s) => ({ sched: { ...(s.sched ?? {}), ...scheduleOf(d, ids) }, v2Dialog: null }));
    showToast('Check-ins saved. They apply from tomorrow’s Brief.');
  };
  return (
    <Scrim onEsc={close}>
      <div className="lg-dialog" role="dialog" aria-modal="true" aria-label="Set your check-ins">
        <header className="lg-head">
          <b>Set your check-ins</b>
          <CloseX onClick={close} />
        </header>
        <div className="lg-body">
          <CadStep picked={picked} d={d} setD={setD} later />
        </div>
        <footer className="lg-foot">
          <span className="lg-meta">{needDay ? 'Pick a day to save.' : 'Applies from tomorrow’s Brief.'}</span>
          <button type="button" className="lg-btn" onClick={close}>
            Cancel
          </button>
          <button type="button" className="lg-btn is-primary" disabled={needDay} onClick={save}>
            Save
          </button>
        </footer>
      </div>
    </Scrim>
  );
}
