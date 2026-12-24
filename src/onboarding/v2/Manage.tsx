import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { clients } from '../../data/mock';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import { refreshWith, setOnb, useOnb, v2Roster } from '../state';
import { hasDay, plural, type Cad, type Day, type Schedules, type Sched } from './model';
import { CadSelect, CloseX, DaySelect, matches, PickList, Scrim, SearchBox, TickAll } from './parts';
import { Checkbox16 } from './Setup';

/** Add clients: the pick table, with one check-in for everyone picked in the footer. */
function AddPanel({
  pool,
  title,
  lead,
  backLabel,
  onBack,
  onAdd,
}: {
  pool: Client[];
  title: string;
  lead: string;
  backLabel: string;
  onBack: () => void;
  onAdd: (ids: string[], cad: Cad, day: Day | null) => void;
}) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [cad, setCad] = useState<Cad | null>(null);
  const [day, setDay] = useState<Day | null>(null);
  const list = pool.filter(matches(q));
  return (
    <>
      <header className="lg-head">
        <b>{title}</b>
        <CloseX onClick={onBack} />
      </header>
      <div className="lg-body is-pad">
        <p className="lg-sub">{lead}</p>
        <div className="lg-tools">
          <SearchBox value={q} onChange={setQ} />
          <TickAll list={list} sel={sel} setSel={setSel} />
        </div>
        <PickList list={list} sel={sel} setSel={setSel} q={q} />
      </div>
      <footer className="lg-foot">
        <span className="lg-meta is-row">
          <b>{sel.length}</b> picked · Check-ins
        </span>
        <CadSelect
          value={cad}
          onChange={(v) => {
            setCad(v);
            if (!hasDay(v)) setDay(null);
          }}
        />
        <DaySelect value={day} onChange={setDay} disabled={!cad || !hasDay(cad)} />
        <span className="lg-grow" />
        <button type="button" className="lg-btn" onClick={onBack}>
          {backLabel}
        </button>
        <button
          type="button"
          className="lg-btn is-primary"
          disabled={!sel.length || !cad || (hasDay(cad) && !day)}
          onClick={() => cad && onAdd(sel, cad, hasDay(cad) ? day : null)}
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
  const changedIds = ids.filter((id) => orig[id] && !removed.includes(id) && (orig[id].cad !== rows[id].cad || orig[id].day !== rows[id].day));
  const dirty = added.length > 0 || removed.length > 0 || changedIds.length > 0;
  const list = roster.filter((c) => rows[c.id]).filter(matches(q));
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
    if (added.length) return refreshWith(sched, showToast);
    setOnb({ sched, v2Dialog: null });
    const parts: string[] = [];
    if (removed.length) parts.push(`${removed.length} removed`);
    if (changedIds.length) parts.push(`${changedIds.length} check-in ${changedIds.length === 1 ? 'change' : 'changes'}`);
    showToast(`Saved: ${parts.join(', ')}.`);
  };

  let body;
  if (screen === 'add') {
    body = (
      <AddPanel
        pool={notOn}
        title="Add clients to your dashboard"
        lead="These clients aren’t on your dashboard yet. Tick the ones you check in with."
        backLabel="Back"
        onBack={() => setScreen('list')}
        onAdd={(picked, cad, day) => {
          setRemoved((r) => r.filter((x) => !picked.includes(x)));
          setAdded((a) => [...new Set([...a, ...picked.filter((x) => !orig[x])])]);
          setRows((r) => ({ ...r, ...Object.fromEntries(picked.map((x) => [x, { cad, day }])) }));
          setScreen('list');
        }}
      />
    );
  } else if (screen === 'confirm') {
    const gone = clients.filter((c) => removed.includes(c.id));
    const one = gone.length === 1 ? gone[0] : null;
    body = (
      <>
        <div className="lg-confirm">
          <h3>Remove {one ? one.name : `${gone.length} clients`} from your dashboard?</h3>
          <p>
            {one
              ? `${one.firstName}’s to-dos go away and AI assessments stop. Past work is kept, and you can add ${one.firstName} back any time.`
              : 'To-dos for these clients go away and AI assessments stop. Past work is kept, and you can add any client back any time.'}
          </p>
        </div>
        <footer className="lg-foot is-end">
          <button type="button" className="lg-btn" onClick={() => setScreen('list')}>
            Cancel
          </button>
          <button type="button" className="lg-btn is-danger" onClick={commit}>
            Remove and save
          </button>
        </footer>
      </>
    );
  } else {
    body = (
      <>
        <header className="lg-head">
          <b>Clients on your dashboard</b>
          <CloseX onClick={close} />
        </header>
        <div className="lg-body is-pad">
          <p className="lg-sub">
            Your dashboard runs only for these {plural(live.length, 'client', 'clients')}.
            {notOn.length ? ` ${notOn.length === 1 ? '1 client isn’t' : `${notOn.length} clients aren’t`} on it.` : ''}
          </p>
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
              <button type="button" className="lg-btn is-sm is-primary" disabled={!bulkCad || (hasDay(bulkCad) && !bulkDay)} onClick={applyBulk}>
                Apply
              </button>
              <span className="lg-grow" />
              <button type="button" className="lg-btn is-sm is-danger-text" onClick={removeBulk}>
                Remove
              </button>
            </div>
          ) : (
            <div className="lg-tools">
              <SearchBox value={q} onChange={setQ} />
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
                        <CadSelect value={r.cad} changed={!isAdded && !!o && o.cad !== r.cad} onChange={(v) => v && setRow(c.id, { cad: v })} />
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
                      <button type="button" className="lg-x is-sm" title="Remove from dashboard" aria-label={`Remove ${c.name}`} onClick={() => remove(c.id)}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="lg-empty">{q ? `No clients match “${q}”.` : 'No clients on your dashboard yet.'}</p>
            )}
          </div>
        </div>
        <footer className="lg-foot">
          <span className="lg-meta">Check-in changes apply from tomorrow’s Brief. Added clients show up right away.</span>
          <button type="button" className="lg-btn" onClick={close}>
            Cancel
          </button>
          <button type="button" className="lg-btn is-primary" disabled={!dirty} onClick={() => (removed.length ? setScreen('confirm') : commit())}>
            Save changes
          </button>
        </footer>
      </>
    );
  }
  return (
    <Scrim onEsc={close}>
      <div
        className={`lg-dialog ${screen === 'confirm' ? 'is-small' : 'is-wide'}`}
        role={screen === 'confirm' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-label="Clients on your dashboard"
      >
        {body}
      </div>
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
          lead={`${plural(people.length, 'new client', 'new clients')} joined today. Tick the ones you check in with.`}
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
