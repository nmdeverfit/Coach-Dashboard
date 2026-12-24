import { Check, Search, X } from 'lucide-react';
import { useEffect, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import v2Check from '../../assets/figma/onb/v2-check.svg';
import { Avatar } from '../../components/Avatar';
import type { Client } from '../../data/types';
import { getOnb } from '../state';
import lgCss from './lg.css?inline';
import { CADS, DAILY, DAYS, chipText, clientMeta, type Cad, type Day } from './model';

/** The v2 stylesheet (the reference's lg-* rules), in the v2 build only. */
export function V2Styles() {
  return <style>{lgCss}</style>;
}

export function Check20({ on, round }: { on: boolean; round?: boolean }) {
  return (
    <span className={`lg-cb ${round ? 'is-round' : ''} ${on ? 'is-on' : ''}`} aria-hidden>
      {on && <Check size={13} strokeWidth={3} />}
    </span>
  );
}

export function CloseX({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="lg-x" aria-label="Close" onClick={onClick}>
      <X size={18} />
    </button>
  );
}

export function SchedChip({ cad, day }: { cad: Cad; day: Day | null }) {
  return <span className={`lg-cad is-${cad}`}>{chipText(cad, day)}</span>;
}

export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="lg-search">
      <Search size={16} />
      <input type="search" placeholder="Search clients" aria-label="Search clients" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function CadSelect({ value, onChange, changed, label }: { value: Cad | null; onChange: (v: Cad | null) => void; changed?: boolean; label?: string }) {
  return (
    <select
      className={`lg-sel ${changed ? 'is-changed' : ''} ${value ? '' : 'is-empty'}`}
      value={value ?? ''}
      aria-label={label ?? 'Check-ins'}
      onChange={(e) => onChange((e.target.value || null) as Cad | null)}
    >
      {!value && (
        <option value="" disabled>
          How often
        </option>
      )}
      {value === 'daily' && (
        <option value="daily" disabled>
          {DAILY.label}
        </option>
      )}
      {CADS.map((c) => (
        <option key={c.key} value={c.key}>
          {c.label}
        </option>
      ))}
    </select>
  );
}

export function DaySelect({
  value,
  onChange,
  disabled,
  changed,
  placeholder,
}: {
  value: Day | null;
  onChange: (v: Day | null) => void;
  disabled?: boolean;
  changed?: boolean;
  /** The empty option's text in place of "Day" / "—" (the new client card's "Week day"). */
  placeholder?: string;
}) {
  return (
    <select
      className={`lg-sel is-day ${changed ? 'is-changed' : ''} ${!disabled && value ? '' : 'is-empty'}`}
      value={disabled ? '' : value ?? ''}
      disabled={disabled}
      aria-label="Check-in day"
      onChange={(e) => onChange((e.target.value || null) as Day | null)}
    >
      <option value="">{placeholder ?? (disabled ? '—' : 'Day')}</option>
      {DAYS.map((d) => (
        <option key={d[0]} value={d[0]}>
          {d[1]}
        </option>
      ))}
    </select>
  );
}

export const matches = (q: string) => (c: Client) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase());

/** Choose all clients (N), or Clear all clients (N) once every visible row is picked. */
export function TickAll({ list, sel, setSel }: { list: Client[]; sel: string[]; setSel: Dispatch<SetStateAction<string[]>> }) {
  if (!list.length) return null;
  const allIn = list.every((c) => sel.includes(c.id));
  return (
    <button
      type="button"
      className={`lg-btn is-sm ${allIn ? '' : 'is-soft'}`}
      onClick={() => setSel((s) => (allIn ? s.filter((id) => !list.some((c) => c.id === id)) : [...new Set([...s, ...list.map((c) => c.id)])]))}
    >
      {!allIn && <Check size={14} strokeWidth={3} />}
      {`${allIn ? 'Clear all clients' : 'Choose all clients'} (${list.length})`}
    </button>
  );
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

/** The pick table: tick, client, last active, last check-in form. A whole row is the checkbox; the header's ticks them all. */
export function PickList({ list, sel, setSel, q }: { list: Client[]; sel: string[]; setSel: Dispatch<SetStateAction<string[]>>; q: string }) {
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const joined = getOnb().newClients;
  const allIn = list.length > 0 && list.every((c) => sel.includes(c.id));
  const someIn = list.some((c) => sel.includes(c.id));
  return (
    <div className="lg-clist is-grid">
      <div className="lg-chead">
        <button
          type="button"
          className="lg-tick"
          role="checkbox"
          aria-checked={allIn ? true : someIn ? 'mixed' : false}
          aria-label="Select all clients on show"
          disabled={!list.length}
          onClick={() =>
            setSel((s) => (allIn ? s.filter((id) => !list.some((c) => c.id === id)) : [...new Set([...s, ...list.map((c) => c.id)])]))
          }
        >
          <Checkbox16 on={allIn} mixed={someIn} />
        </button>
        <span>Client</span>
        <span>Last active</span>
        <span>Last check-in form</span>
      </div>
      {list.length ? (
        list.map((c) => {
          const on = sel.includes(c.id);
          const m = clientMeta(c);
          return (
            <div
              key={c.id}
              role="checkbox"
              aria-checked={on}
              aria-label={`Pick ${c.name}`}
              tabIndex={0}
              className={`lg-crow ${on ? 'is-on' : ''}`}
              onClick={() => toggle(c.id)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  toggle(c.id);
                }
              }}
            >
              <Checkbox16 on={on} />
              <span className="lg-crow-who">
                <Avatar name={c.name} src={c.avatar} size={28} />
                <b>{c.name}</b>
                {joined.includes(c.id) && <span className="lg-pill is-new">New</span>}
              </span>
              <span className={`lg-crow-col ${m.stale ? 'is-warn' : ''}`}>{m.active}</span>
              <span className="lg-crow-col is-muted">{m.form}</span>
            </div>
          );
        })
      ) : (
        <p className="lg-empty">No clients match “{q}”.</p>
      )}
    </div>
  );
}

/** The two-step progress at the top of each setup step. */
export function Stepper2({ cur }: { cur: 1 | 2 }) {
  const step = (n: 1 | 2, label: string) => (
    <span className={`lg-stp ${n === cur ? 'is-cur' : n < cur ? 'is-done' : ''}`}>
      <i>{n < cur ? <Check size={12} strokeWidth={3} /> : n}</i>
      {label}
    </span>
  );
  return (
    <div className="lg-stepper" aria-label={`Step ${cur} of 2`}>
      {step(1, 'Pick clients')}
      <span className={`lg-stp-line ${cur > 1 ? 'is-done' : ''}`} aria-hidden />
      {step(2, 'Set check-ins')}
    </div>
  );
}

/**
 * The dimmed page and a dialog, portalled into `<body>`. A click outside does nothing (as in the reference); Esc runs
 * `onEsc` and stops there.
 */
export function Scrim({ onEsc, children }: { onEsc?: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!onEsc) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onEsc();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onEsc]);
  return createPortal(
    <div className="lg-scrim" onMouseDown={(e) => e.stopPropagation()}>
      {children}
    </div>,
    document.body,
  );
}
