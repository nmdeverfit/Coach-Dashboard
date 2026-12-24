import { ChevronDown } from 'lucide-react';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { Avatar } from '../../components/Avatar';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import v2Check from '../../assets/figma/onb/v2-check.svg';
import v2Close from '../../assets/figma/onb/v2-close.svg';
import v2Search from '../../assets/figma/onb/v2-search.svg';
import { Glyph } from '../../components/Glyph';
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

/** CG/Checkbox (Figma `7085:12` / `7085:13`): 16 px, brand when on. */
function Checkbox16({ on }: { on: boolean }) {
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
            <button type="button" role="checkbox" aria-checked={allIn} aria-label="Choose all clients" onClick={toggleAll} className="flex">
              <Checkbox16 on={allIn} />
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
function CadStep({
  picked,
  d,
  setD,
  later,
  inPage,
}: {
  picked: Client[];
  d: Draft;
  setD: Dispatch<SetStateAction<Draft>>;
  later?: boolean;
  /** In the setup page, whose header carries the stepper. */
  inPage?: boolean;
}) {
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
    // In the setup page the card is narrower (896 px at 1440): the page's 30 px padding and a 240 px summary.
    <div className={`lg-step ${inPage ? '!px-[30px] !pt-[30px]' : ''}`}>
      <div className="lg-hero">
        {!later && !inPage && <Stepper2 cur={2} />}
        <h3>How often do you check in with {picked.length === 1 ? 'this client' : 'these clients'}?</h3>
        <p>Pick what fits most clients. Change it for any client below.</p>
      </div>
      <div className="lg-cadwrap" style={inPage ? { gridTemplateColumns: 'minmax(0,1fr) 240px' } : undefined}>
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

/** The page's buttons (Figma `7477:419722`): 40 px, 8 px corners, 14 px semibold. */
const btn = 'flex h-10 shrink-0 items-center justify-center rounded-lg px-6 text-[14px] font-semibold leading-5 tracking-[-0.02em] disabled:cursor-not-allowed disabled:opacity-40';
const btnLine = `${btn} border border-line-light bg-white text-ink hover:bg-surface-secondary`;
const btnPrimary = `${btn} border border-black/10 bg-brand text-white enabled:hover:bg-brand/90`;

/**
 * The setup after its first screen, full page beside the main sidebar (Figma `7477:419601`, Setup dashboard - step 1):
 * the two-step stepper on top, then a white card on the grey page, the step's body scrolling inside it and its buttons
 * pinned at the bottom. Step 1 is Choose clients; step 2, Set check-ins, keeps the Client Types v2 artifact's content.
 * Cancel goes back to the flow's first screen (the intro popup, or Welcome) and drops the picks.
 */
export function SetupPage() {
  const onb = useOnb();
  const roster = v2Roster(onb);
  const [screen, setScreen] = useState<'pick' | 'cadence'>('pick');
  const [d, setD] = useState<Draft>(newDraft);
  const sel = onb.picks;
  const setSel: Dispatch<SetStateAction<string[]>> = (v) => setOnb((s) => ({ picks: typeof v === 'function' ? v(s.picks) : v }));
    const cancel = () => setOnb({ screen: onb.flow === 'existing' ? 'intro' : 'welcome', picks: [] });
  const picked = roster.filter((c) => sel.includes(c.id));
  const needDay = picked.some((c) => hasDay(effCad(d, c.id)) && !effDay(d, c.id));
  const build = (sched: Schedules, skip: boolean) => setOnb({ sched, buildSkip: skip, remindHidden: false, picks: [], screen: 'setting-up' });
  const skip = () => build(Object.fromEntries(sel.map((id) => [id, { cad: 'daily' as const, day: null }])), true);
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-surface-secondary">
      <Stepper current={screen === 'pick' ? 1 : 2} reached={screen === 'pick' ? 1 : 2} steps={['Choose clients', 'Set check-ins']} />
      <div className="flex min-h-0 flex-1 flex-col px-[240px] py-5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {screen === 'pick' ? <PickStep roster={roster} sel={sel} setSel={setSel} /> : <CadStep picked={picked} d={d} setD={setD} inPage />}
          </div>
          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-10 pb-5 pt-4">
            {screen === 'pick' ? (
              <>
                <button type="button" className={btnLine} onClick={cancel}>
                  Cancel
                </button>
                <button type="button" className={`${btnPrimary} w-40`} disabled={!sel.length} onClick={() => setScreen('cadence')}>
                  Next
                </button>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 text-[13px] leading-[1.5] text-ink-tertiary">
                  {needDay ? '' : 'You can change this any time in Dashboard Settings.'}
                </span>
                <button type="button" className={btnLine} onClick={() => setScreen('pick')}>
                  Back
                </button>
                <button type="button" className={btnLine} onClick={skip}>
                  Skip for now
                </button>
                <button type="button" className={btnPrimary} disabled={needDay} onClick={() => build(scheduleOf(d, sel), false)}>
                  Save and build my dashboard
                </button>
              </>
            )}
          </footer>
        </div>
      </div>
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
