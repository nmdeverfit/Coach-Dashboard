import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { clients } from '../../data/mock';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import { refreshWith, setOnb, useOnb, v2Roster } from '../state';
import { CADS, DAILY, DAYS, hasDay, plural, type Cad, type Day, type Schedules, type Sched } from './model';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Tooltip } from '../../components/Tooltip';
import { CadSelect, Checkbox16, CloseX, DaySelect, matches, PickList, Scrim, SearchBox } from './parts';

/** Add clients: the pick table, with one check-in for everyone picked in the footer. */
function AddPanel({
  pool,
  title,
  lead,
  backLabel,
  onBack,
  onAdd,
  withCheckins = true,
  preselect = false,
}: {
  pool: Client[];
  title: string;
  lead: string;
  backLabel: string;
  onBack: () => void;
  onAdd: (ids: string[], cad: Cad, day: Day | null) => void;
  /**
   * Ask for one check-in for everyone picked. Manage clients does not (the user's call, 24 Dec): added clients land in its
   * list with check-ins Not set yet, to set there, row by row or with the bulk bar.
   */
  withCheckins?: boolean;
  /** Start with every client in the pool ticked (the brief's new clients card: Add opens it to pick the check-in). */
  preselect?: boolean;
}) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string[]>(() => (preselect ? pool.map((c) => c.id) : []));
  const [cad, setCad] = useState<Cad | null>(null);
  const [day, setDay] = useState<Day | null>(null);
  const list = pool.filter(matches(q));
  const clear = () => {
    setSel([]);
    setCad(null);
    setDay(null);
  };
  // The lead sits under the title, and the picks and their check-in sit on top where Manage clients keeps its bulk bar
  // (the user's call, 24 Dec); the footer keeps only the buttons.
  return (
    <>
      {/* No lead on the brief's new clients popup (the user's call, 24 Dec): the title alone, in the usual 60 px header. */}
      <header className={`lg-head ${lead ? 'is-sub' : ''}`}>
        <span className="lg-head-t">
          <b>{title}</b>
          {lead && <span className="lg-head-sub">{lead}</span>}
        </span>
        <CloseX onClick={onBack} />
      </header>
      <div className="lg-body is-pad">
        {sel.length ? (
          <div className="lg-bulk" role="toolbar" aria-label="Picked clients">
            <span className="lg-bulk-n">
              {plural(sel.length, 'client', 'clients')} selected
              <button type="button" className="lg-bulk-x" aria-label="Clear selection" title="Clear selection" onClick={clear}>
                <X size={14} />
              </button>
            </span>
            {withCheckins && (
              <>
                <span className="lg-bulk-sep" aria-hidden />
                <span className="lg-bulk-k">Check-ins</span>
                <CadSelect
                  value={cad}
                  label="Check-ins for the picked clients"
                  onChange={(v) => {
                    setCad(v);
                    if (!v || !hasDay(v)) setDay(null);
                  }}
                />
                <DaySelect value={day} onChange={setDay} disabled={!cad || !hasDay(cad)} />
              </>
            )}
          </div>
        ) : (
          <div className="lg-tools">
            <SearchBox value={q} onChange={setQ} />
          </div>
        )}
        <PickList list={list} sel={sel} setSel={setSel} q={q} />
      </div>
      <footer className="lg-foot is-end">
        <button type="button" className="lg-btn" onClick={onBack}>
          {backLabel}
        </button>
        <button
          type="button"
          className="lg-btn is-primary"
          disabled={!sel.length || (withCheckins && (!cad || (hasDay(cad) && !day)))}
          onClick={() => (withCheckins ? cad && onAdd(sel, cad, hasDay(cad) ? day : null) : onAdd(sel, 'daily', null))}
        >
          {sel.length ? `Add ${plural(sel.length, 'client', 'clients')}` : 'Add clients'}
        </button>
      </footer>
    </>
  );
}

/**
 * Clients on your dashboard (Dashboard Settings › Manage clients, or the Not tracked tab's Add clients): a row per client
 * with a checkbox, its check-ins and a remove ×; ticked rows swap the search for a bulk bar (one check-in for all, or
 * Remove); Add clients; Save changes, with a confirm when it
 * removes anyone. Nothing changes until Save; ×, Cancel or Esc drop the edits.
 */
export function ManageDialog() {
  const onb = useOnb();
  const { showToast } = useStore();
  const orig = onb.sched ?? {};
  const [rows, setRows] = useState<Schedules>(() => ({ ...orig }));
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const [q, setQ] = useState('');
  // Filter by how often and on which day (the user's call, 25 Dec).
  const [fCad, setFCad] = useState<Cad | ''>('');
  const [fDay, setFDay] = useState<Day | ''>('');
  const [screen, setScreen] = useState<'list' | 'add' | 'confirm'>(onb.v2Dialog === 'manage-add' ? 'add' : 'list');
  // Several clients at once (the user's call, 24 Dec): ticked rows get one check-in, or are removed, from the bulk bar.
  const [sel, setSel] = useState<string[]>([]);
  const [bulkCad, setBulkCad] = useState<Cad | null>(null);
  const [bulkDay, setBulkDay] = useState<Day | null>(null);
  const close = () => setOnb({ v2Dialog: null });
  const roster = v2Roster(onb);
  const ids = Object.keys(rows);
  const live = ids.filter((id) => !removed.includes(id));
  const notOn = roster.filter((c) => !rows[c.id] || removed.includes(c.id));
  const changedIds = ids.filter(
    (id) => orig[id] && !removed.includes(id) && (orig[id].cad !== rows[id].cad || orig[id].day !== rows[id].day),
  );
  const dirty = added.length > 0 || removed.length > 0 || changedIds.length > 0;
  // Clients just added lead the list, newest first, so their Not set yet check-ins are in view to set (the user's call, 24 Dec).
  const onList = roster
    .filter((c) => rows[c.id])
    .filter(matches(q))
    // Filtered by the saved schedule (an added client's by its own), so a row being edited does not vanish mid-edit.
    .filter((c) => {
      const s = orig[c.id] ?? rows[c.id];
      return (!fCad || s.cad === fCad) && (!fDay || s.day === fDay);
    });
  const filtering = Boolean(q || fCad || fDay);
  const hasUnset = Object.keys(rows).some((id) => (orig[id] ?? rows[id]).cad === 'daily');
  const list = [
    ...[...added].reverse().flatMap((id) => onList.filter((c) => c.id === id)),
    ...onList.filter((c) => !added.includes(c.id)),
  ];
  const setRow = (id: string, patch: Partial<Sched>) =>
    setRows((r) => {
      const v = { ...r[id], ...patch };
      if (!hasDay(v.cad)) v.day = null;
      return { ...r, [id]: v };
    });
  const remove = (id: string) => {
    setSel((s) => s.filter((x) => x !== id));
    if (added.includes(id)) {
      setAdded((a) => a.filter((x) => x !== id));
      setRows((r) => {
        const n = { ...r };
        delete n[id];
        return n;
      });
    } else setRemoved((r) => [...r, id]);
  };
  const tickable = list.filter((c) => !removed.includes(c.id));
  const allIn = tickable.length > 0 && tickable.every((c) => sel.includes(c.id));
  const someIn = tickable.some((c) => sel.includes(c.id));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const tickAll = () =>
    setSel((s) => (allIn ? s.filter((id) => !tickable.some((c) => c.id === id)) : [...new Set([...s, ...tickable.map((c) => c.id)])]));
  const clearBulk = () => {
    setSel([]);
    setBulkCad(null);
    setBulkDay(null);
  };
  const applyBulk = () => {
    if (!bulkCad) return;
    const day = hasDay(bulkCad) ? bulkDay : null;
    setRows((r) => ({ ...r, ...Object.fromEntries(sel.map((id) => [id, { cad: bulkCad, day }])) }));
    clearBulk();
  };
  const removeBulk = () => {
    sel.forEach(remove);
    clearBulk();
  };
  const commit = () => {
    const sched: Schedules = {};
    live.forEach((id) => (sched[id] = rows[id]));
    if (added.length) return refreshWith(sched, showToast, {}, changedIds.length);
    setOnb({ sched, v2Dialog: null });
    const parts: string[] = [];
    if (removed.length) parts.push(`${removed.length} removed`);
    if (changedIds.length) parts.push(`${changedIds.length} check-in ${changedIds.length === 1 ? 'change' : 'changes'}`);
    showToast(`Saved: ${parts.join(', ')}.`);
  };

  let body;
  const gone = clients.filter((c) => removed.includes(c.id));
  const oneGone = gone.length === 1 ? gone[0] : null;
  if (screen === 'add') {
    body = (
      <AddPanel
        pool={notOn}
        title="Add clients to your dashboard"
        lead="These clients aren’t on your dashboard yet. Tick the ones you check in with."
        backLabel="Back"
        withCheckins={false}
        onBack={() => setScreen('list')}
        onAdd={(picked, cad, day) => {
          setRemoved((r) => r.filter((x) => !picked.includes(x)));
          setAdded((a) => [...new Set([...a, ...picked.filter((x) => !orig[x])])]);
          setRows((r) => ({ ...r, ...Object.fromEntries(picked.map((x) => [x, { cad, day }])) }));
          setScreen('list');
        }}
      />
    );
  } else {
    body = (
      <>
        <header className="lg-head">
          <b>Clients on your dashboard</b>
          <CloseX onClick={close} />
        </header>
        <div className="lg-body is-pad">
          {sel.length ? (
            <div className="lg-bulk" role="toolbar" aria-label="Selected clients">
              <span className="lg-bulk-n">
                {plural(sel.length, 'client', 'clients')} selected
                <button type="button" className="lg-bulk-x" aria-label="Clear selection" title="Clear selection" onClick={clearBulk}>
                  <X size={14} />
                </button>
              </span>
              <span className="lg-bulk-sep" aria-hidden />
              <span className="lg-bulk-k">Check-ins</span>
              <CadSelect
                value={bulkCad}
                label="Check-ins for the selected clients"
                onChange={(v) => {
                  setBulkCad(v);
                  if (!v || !hasDay(v)) setBulkDay(null);
                }}
              />
              <DaySelect value={bulkDay} onChange={setBulkDay} disabled={!bulkCad || !hasDay(bulkCad)} />
              <button
                type="button"
                className="lg-btn is-sm is-primary"
                disabled={!bulkCad || (hasDay(bulkCad) && !bulkDay)}
                onClick={applyBulk}
              >
                Apply
              </button>
              <span className="lg-grow" />
              <button type="button" className="lg-btn is-sm is-quiet" onClick={removeBulk}>
                Remove
              </button>
            </div>
          ) : (
            <div className="lg-tools">
              <SearchBox value={q} onChange={setQ} />
              <select
                className={`lg-sel lg-filter ${fCad ? 'is-changed' : ''}`}
                value={fCad}
                aria-label="Filter by check-ins"
                onChange={(e) => {
                  const v = e.target.value as Cad | '';
                  setFCad(v);
                  if (v && !hasDay(v)) setFDay('');
                }}
              >
                <option value="">All check-ins</option>
                {CADS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
                {(hasUnset || fCad === 'daily') && <option value="daily">{DAILY.label}</option>}
              </select>
              <select
                className={`lg-sel lg-filter is-day ${fDay ? 'is-changed' : ''}`}
                value={fDay}
                aria-label="Filter by check-in day"
                disabled={!!fCad && !hasDay(fCad)}
                onChange={(e) => setFDay(e.target.value as Day | '')}
              >
                <option value="">All days</option>
                {DAYS.map((d) => (
                  <option key={d[0]} value={d[0]}>
                    {d[2]}
                  </option>
                ))}
              </select>
              {(fCad || fDay) && (
                <button
                  type="button"
                  className="lg-link is-inline"
                  onClick={() => {
                    setFCad('');
                    setFDay('');
                  }}
                >
                  Clear filters
                </button>
              )}
              <button type="button" className="lg-btn is-sm" disabled={!notOn.length} onClick={() => setScreen('add')}>
                <Plus size={14} />
                Add clients
              </button>
            </div>
          )}
          <div className="lg-clist is-manage">
            <div className="lg-chead">
              <button
                type="button"
                className="lg-tick"
                role="checkbox"
                aria-checked={allIn ? true : someIn ? 'mixed' : false}
                aria-label="Select all clients on show"
                disabled={!tickable.length}
                onClick={tickAll}
              >
                <Checkbox16 on={allIn} mixed={someIn} />
              </button>
              <span>Client</span>
              <span>Check-ins</span>
              <span />
            </div>
            {list.length ? (
              list.map((c) => {
                const gone = removed.includes(c.id);
                const isAdded = added.includes(c.id);
                const r = rows[c.id];
                const o = orig[c.id];
                const ch = !isAdded && o && (o.cad !== r.cad || o.day !== r.day);
                return (
                  <div key={c.id} className={`lg-crow ${gone ? 'is-gone' : ''} ${sel.includes(c.id) ? 'is-picked' : ''}`}>
                    <button
                      type="button"
                      className="lg-tick"
                      role="checkbox"
                      aria-checked={sel.includes(c.id)}
                      aria-label={`Select ${c.name}`}
                      disabled={gone}
                      onClick={() => toggle(c.id)}
                    >
                      <Checkbox16 on={sel.includes(c.id)} />
                    </button>
                    <span className="lg-crow-who">
                      <Avatar name={c.name} src={c.avatar} size={28} />
                      <b>{c.name}</b>
                      {isAdded && <span className="lg-pill is-added">Added</span>}
                      {ch && <span className="lg-pill is-you">Changed</span>}
                    </span>
                    {gone ? (
                      <span className="lg-crow-col is-muted">Will be removed</span>
                    ) : (
                      <span className="lg-crow-sched">
                        <CadSelect
                          value={r.cad}
                          changed={!isAdded && !!o && o.cad !== r.cad}
                          onChange={(v) => v && setRow(c.id, { cad: v })}
                        />
                        <DaySelect
                          value={r.day}
                          disabled={!hasDay(r.cad)}
                          changed={!isAdded && !!o && o.day !== r.day}
                          onChange={(v) => setRow(c.id, { day: v })}
                        />
                      </span>
                    )}
                    {gone ? (
                      <button type="button" className="lg-link is-inline" onClick={() => setRemoved((x) => x.filter((id) => id !== c.id))}>
                        Undo
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="lg-x is-sm group/tip relative"
                        aria-label={`Remove ${c.name} from dashboard`}
                        onClick={() => remove(c.id)}
                      >
                        <X size={16} />
                        <Tooltip label="Remove from dashboard" end />
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="lg-empty">
                {filtering ? (fCad || fDay ? 'No clients match these filters.' : `No clients match “${q}”.`) : 'No clients on your dashboard yet.'}
              </p>
            )}
          </div>
        </div>
        <footer className="lg-foot is-end">
          <button type="button" className="lg-btn" onClick={close}>
            Cancel
          </button>
          <button
            type="button"
            className="lg-btn is-primary"
            disabled={!dirty}
            onClick={() => (removed.length ? setScreen('confirm') : commit())}
          >
            Save changes
          </button>
        </footer>
      </>
    );
  }
  return (
    <Scrim onEsc={close}>
      <div
        className="lg-dialog is-wide is-fixed"
        role="dialog"
        aria-modal="true"
        aria-label="Clients on your dashboard"
      >
        {body}
      </div>
      {/* Saving with removals asks first, in the design system's popup (Figma 7504:422077, the user's call, 24 Dec). */}
      {screen === 'confirm' && (
        <ConfirmDialog
          title={`Remove ${oneGone ? oneGone.name : `${gone.length} clients`} from your dashboard?`}
          body={
            oneGone
              ? `${oneGone.firstName}’s to-dos go away and AI assessments stop. Past work is kept, and you can add ${oneGone.firstName} back any time.`
              : 'To-dos for these clients go away and AI assessments stop. Past work is kept, and you can add any client back any time.'
          }
          confirmLabel="Remove and save"
          onConfirm={commit}
          onCancel={() => setScreen('list')}
        />
      )}
    </Scrim>
  );
}

/** Review on the brief's card for several new clients: Add clients to your dashboard, for those who joined today. */
export function NewClientsDialog() {
  const onb = useOnb();
  const { showToast } = useStore();
  const people = clients.filter((c) => onb.newClients.includes(c.id));
  const close = () => setOnb({ v2Dialog: null });
  return (
    <Scrim onEsc={close}>
      <div className="lg-dialog is-wide" role="dialog" aria-modal="true" aria-label="Add clients to your dashboard">
        <AddPanel
          pool={people}
          title="Add clients to your dashboard"
          lead=""
          preselect
          backLabel="Cancel"
          onBack={close}
          onAdd={(picked, cad, day) => {
            const sched = { ...(onb.sched ?? {}) };
            picked.forEach((x) => (sched[x] = { cad, day }));
            refreshWith(sched, showToast);
          }}
        />
      </div>
    </Scrim>
  );
}
