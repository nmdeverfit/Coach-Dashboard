import { ChevronDown } from 'lucide-react';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { Avatar } from '../../components/Avatar';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import { setOnb, useOnb, v2Roster } from '../state';
import { CADS, DAYS, hasDay, noDayIds, plural, schedText, type Cad, type Day, type Schedules } from './model';
import { CadSelect, Check20, CloseX, DaySelect, matches, PickList, Scrim, SearchBox, Stepper2, TickAll } from './parts';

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

/** Step 1: which clients the dashboard runs for. */
function PickStep({ roster, sel, setSel }: { roster: Client[]; sel: string[]; setSel: Dispatch<SetStateAction<string[]>> }) {
  const [q, setQ] = useState('');
  const list = roster.filter(matches(q));
  return (
    <div className="lg-step">
      <div className="lg-hero">
        <Stepper2 cur={1} />
        <h3>Which clients do you check in with?</h3>
        <p>Your dashboard runs only for the clients you tick. Leave out clients you don’t check in with, like self-serve clients.</p>
      </div>
      <div className="lg-tools">
        <SearchBox value={q} onChange={setQ} />
        <TickAll list={list} sel={sel} setSel={setSel} />
      </div>
      <PickList list={list} sel={sel} setSel={setSel} q={q} />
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

/**
 * The setup after its first screen (the Client Types v2 artifact's), over the dashboard: Pick clients, then Set
 * check-ins, then the build. × or Esc goes back to the flow's first screen (the intro popup, or Welcome) and drops the
 * picks; Back on step 1 goes there keeping them.
 */
export function SetupDialog() {
  const onb = useOnb();
  const roster = v2Roster(onb);
  const [screen, setScreen] = useState<'pick' | 'cadence'>('pick');
  const [d, setD] = useState<Draft>(newDraft);
  const sel = onb.picks;
  const setSel: Dispatch<SetStateAction<string[]>> = (v) => setOnb((s) => ({ picks: typeof v === 'function' ? v(s.picks) : v }));
  const first = onb.flow === 'existing' ? 'intro' : 'welcome';
  const close = () => setOnb({ screen: first, picks: [] });
  const picked = roster.filter((c) => sel.includes(c.id));
  const needDay = picked.some((c) => hasDay(effCad(d, c.id)) && !effDay(d, c.id));
  const build = (sched: Schedules, skip: boolean) =>
    setOnb({ sched, buildSkip: skip, remindHidden: false, picks: [], screen: 'setting-up' });
  const skip = () => build(Object.fromEntries(sel.map((id) => [id, { cad: 'daily' as const, day: null }])), true);
  return (
    <Scrim onEsc={close}>
      <div className="lg-dialog" role="dialog" aria-modal="true" aria-label="Set up your dashboard">
        <header className="lg-head">
          <b>Set up your dashboard</b>
          <CloseX onClick={close} />
        </header>
        <div className="lg-body">{screen === 'pick' ? <PickStep roster={roster} sel={sel} setSel={setSel} /> : <CadStep picked={picked} d={d} setD={setD} />}</div>
        {screen === 'pick' ? (
          <footer className="lg-foot">
            <span className="lg-meta">
              <b>{sel.length}</b> of {roster.length} clients picked
            </span>
            {sel.length > 0 && (
              <button type="button" className="lg-btn is-ghost" onClick={() => setSel([])}>
                Clear
              </button>
            )}
            <button type="button" className="lg-btn" onClick={() => setOnb({ screen: first })}>
              Back
            </button>
            <button type="button" className="lg-btn is-primary" disabled={!sel.length} onClick={() => setScreen('cadence')}>
              Next
            </button>
          </footer>
        ) : (
          <footer className="lg-foot">
            <span className="lg-meta">{needDay ? '' : 'You can change this any time in Dashboard Settings.'}</span>
            <button type="button" className="lg-btn" onClick={() => setScreen('pick')}>
              Back
            </button>
            <button type="button" className="lg-btn" onClick={skip}>
              Skip for now
            </button>
            <button type="button" className="lg-btn is-primary" disabled={needDay} onClick={() => build(scheduleOf(d, sel), false)}>
              Save and build my dashboard
            </button>
          </footer>
        )}
      </div>
    </Scrim>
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
