import { seedTodos } from '../data/groupedTodos';
import { STAR_SNOOZE } from '../lib/flags';
import { ChevronDown, Clock } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from '../components/Avatar';
import { Tooltip } from '../components/Tooltip';
import type { Todo } from '../data/types';
import { getClient } from '../state/store';

/**
 * Star and Snooze on to-dos (the user's call; from the Client Types v2 artifact's "Star + snooze on to-dos", recovered
 * from its bundle). Session only, like the source: a starred to-do moves to a Starred section above Suggested; a
 * snoozed one leaves every list until tomorrow (it never comes back on its own in the demo) and waits in "N snoozed
 * until tomorrow" under Suggested, with Unsnooze. Snoozing shows a bottom-centre toast with Undo for 4 s.
 */

interface Marks {
  stars: Set<string>;
  snoozed: Map<string, Todo>;
  toast: { msg: string; undo?: () => void; seq: number } | null;
  v: number;
}

let marks: Marks = { stars: new Set(), snoozed: new Map(), toast: null, v: 0 };
const listeners = new Set<() => void>();
const emit = (next: Partial<Marks>) => {
  marks = { ...marks, ...next, v: marks.v + 1 };
  listeners.forEach((l) => l());
};
let toastTimer = 0;

export function useMarks(): Marks {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => marks,
  );
}

/** A new flow starts with nothing starred or snoozed. */
export function resetMarks() {
  window.clearTimeout(toastTimer);
  emit({ stars: new Set(), snoozed: new Map(), toast: null });
}

/** The Snooze, Star to-do flow starts with one to-do starred and one snoozed, so both lists are on show. */
export function seedMarks(starred: string[], snoozed: Todo[]) {
  window.clearTimeout(toastTimer);
  emit({ stars: new Set(starred), snoozed: new Map(snoozed.map((t) => [t.id, t])), toast: null });
}

export function toggleStar(id: string) {
  const stars = new Set(marks.stars);
  if (stars.has(id)) stars.delete(id);
  else stars.add(id);
  emit({ stars });
}

export function unsnooze(id: string, quiet = false) {
  const snoozed = new Map(marks.snoozed);
  snoozed.delete(id);
  emit({ snoozed, toast: quiet ? null : marks.toast });
}

export function snooze(todo: Todo) {
  const snoozed = new Map(marks.snoozed);
  snoozed.set(todo.id, todo);
  window.clearTimeout(toastTimer);
  emit({
    snoozed,
    toast: {
      msg: 'Snoozed until tomorrow',
      undo: () => unsnooze(todo.id, true),
      seq: marks.v,
    },
  });
  toastTimer = window.setTimeout(() => emit({ toast: null }), 4000);
}

/** The to-do's one-line text, as the row reads it. */
export function todoText(t: Todo) {
  const name = getClient(t.clientId).name;
  if (!t.title) return `${t.action} ${name}`;
  const glue = t.title.tail.match(/^(’s|,)\s*/);
  return `${t.title.lead} ${name}${glue?.[1] ?? ''} ${t.title.tail.slice(glue?.[0].length ?? 0).trim()}`;
}

const STAR_PATH = 'M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6-5.38-2.83-5.38 2.83 1.03-6L3.3 9.6l6-.9L12 3.2z';

function StarIcon({ on }: { on: boolean }) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden className="tg-star">
      <path d={STAR_PATH} fill={on ? '#FFB224' : 'none'} stroke={on ? '#FFB224' : '#7B7E91'} strokeWidth={1.7} strokeLinejoin="round" />
    </svg>
  );
}

/** The row's Snooze and Star, between its age and Dismiss; on hover, the star stays on once set. */
export function TodoMarks({ todo, selected }: { todo: Todo; selected: boolean }) {
  const m = useMarks();
  const on = m.stars.has(todo.id);
  const name = todoText(todo);
  const hover = 'hidden focus-visible:flex group-hover:flex group-focus-within:flex';
  const base = 'group/tip relative shrink-0 items-center justify-center rounded-[10px] p-1 hover:bg-surface-secondary';
  return (
    <>
      {!selected && (
        <button
          type="button"
          aria-label={`Snooze "${name}" until tomorrow`}
          onClick={(e) => {
            e.stopPropagation();
            snooze(todo);
          }}
          className={`${base} ${hover} bg-white`}
        >
          <Clock size={18} strokeWidth={1.7} color="#7B7E91" aria-hidden />
          <Tooltip label="Snooze until tomorrow" />
        </button>
      )}
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? `Unstar "${name}"` : `Star "${name}"`}
        onClick={(e) => {
          e.stopPropagation();
          e.currentTarget.blur();
          toggleStar(todo.id);
        }}
        className={`${base} ${on ? 'flex tg-star-on' : hover} ${selected ? '' : 'bg-white'}`}
      >
        <StarIcon on={on} />
        <Tooltip label={on ? 'Unstar' : 'Star'} />
      </button>
    </>
  );
}

/** "N snoozed until tomorrow" under Suggested (closed by default), and the snooze toast. */
export function SnoozedList() {
  const m = useMarks();
  const [open, setOpen] = useState(false);
  const list = [...m.snoozed.values()];
  return (
    <>
      {list.length > 0 && (
        <div className="mt-0.5">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-dark hover:bg-[#f4f5f7] hover:text-ink"
          >
            <Clock size={15} strokeWidth={1.8} aria-hidden />
            {list.length} snoozed until tomorrow
            <ChevronDown size={15} aria-hidden className={open ? 'rotate-180' : ''} />
          </button>
          {open && (
            <ul className="mt-1 flex flex-col rounded-lg bg-[#f8f9fb] px-2 py-1">
              {list.map((t, i) => {
                const c = getClient(t.clientId);
                return (
                  <li
                    key={t.id}
                    className={`flex items-center gap-2.5 px-1 py-2 text-[13px] text-ink-tertiary ${i ? 'border-t border-[#eef0f3]' : ''}`}
                  >
                    <Avatar name={c.name} src={c.avatar} size={24} />
                    <span className="min-w-0 flex-1 truncate">{todoText(t)}</span>
                    <button type="button" onClick={() => unsnooze(t.id)} className="text-[13px] font-semibold text-brand hover:underline">
                      Unsnooze
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
      {/* Into <body>: the view layer's transform would otherwise hold a fixed toast inside the brief. */}
      {m.toast &&
        createPortal(
          <div
            key={m.toast.seq}
            role="status"
            className="fixed bottom-7 left-1/2 z-[80] flex -translate-x-1/2 animate-fade-in items-center gap-4 rounded-[10px] bg-ink px-4 py-2.5 text-[13px] font-semibold leading-[1.4] text-white shadow-[0_10px_30px_rgba(32,35,83,0.25)]"
          >
            <span>{m.toast.msg}</span>
            {m.toast.undo && (
              <button type="button" onClick={m.toast.undo} className="font-bold text-[#8fb0ff] hover:underline">
                Undo
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

// The Star & Snooze artifact opens with Sam Rivera's form review starred and Leo Midgett's reminder snoozed, as the
// onboarding artifact's Snooze, Star to-do flow does.
if (STAR_SNOOZE) seedMarks(['t9'], seedTodos.filter((t) => t.id === 't8'));
