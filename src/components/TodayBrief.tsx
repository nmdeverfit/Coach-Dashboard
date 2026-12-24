import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import heroDivider from '../assets/figma/hero-divider.svg';
import heroPhoto from '../assets/figma/hero-2.jpg';
import dot from '../assets/figma/dot.svg';
import { GROUPED_TODOS, groupByClient } from '../data/groupedTodos';
import { COACH_FIRST_NAME, DEMO_TODAY, GENERATED_AT } from '../data/mock';
import type { Todo } from '../data/types';
import { ageLabel, formatMonthDay, parseDay } from '../lib/dates';
import { TAGGING_ONBOARDING, TAGGING_V2 } from '../lib/flags';
import { NewClientCard, RemindCard, SetupBanner } from '../onboarding/v2/Cards';
import { TreeGroupCard, TreeTodoRow } from '../onboarding/BriefRows';
import { SnoozedList, useMarks } from '../onboarding/marks';
import { NewClientsCard } from '../onboarding/NewClients';
import { isTracked, useOnb } from '../onboarding/state';
import { getClient, useStore } from '../state/store';
import { reducedMotion } from './ClientListParts';
import { ConfirmDialog } from './ConfirmDialog';
import { CountChip } from './CountChip';
import { TodoGroupCard } from './TodoGroupCard';
import { TodoRow } from './TodoRow';

/** Rows shown before "Show N more" (brief: INITIAL_ROWS = 7). */
const INITIAL_ROWS = 7;

const todayLabel = formatMonthDay(parseDay(DEMO_TODAY));

function Hero() {
  return (
    <div className="p-3">
      <div className="relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-lg px-10">
        <img src={heroPhoto} alt="" className="absolute inset-0 size-full rounded-lg object-cover" />
        <div className="absolute inset-0 bg-black/30" aria-hidden />
        <div className="relative flex flex-col items-center">
          <div className="flex items-center gap-3 font-serif text-[20px] italic text-white">
            <span>Today’s Brief</span>
            <span className="flex h-4 w-0 items-center justify-center" aria-hidden>
              <img src={heroDivider} alt="" className="block h-px w-4 max-w-none rotate-90" />
            </span>
            <span>{todayLabel}</span>
          </div>
          <p className="font-display text-[32px] font-bold leading-[1.5] tracking-[-0.64px] text-white">
            Good morning, {COACH_FIRST_NAME} 👋
          </p>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="text-[14px] font-bold leading-[1.5] text-ink">{title}</h2>
      <CountChip value={count} />
    </div>
  );
}

/** Motion for a ticked row (the user's call): the tick shows, the row slides left and fades, then reappears last. */
const TICK_MS = 150;
const LEAVE_MS = 320;
const ARRIVE_MS = 320;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** With reduced motion there is no slide: a ticked row shows its tick in place, then drops to the bottom. */
const SINK_DELAY_MS = 450;

/**
 * A row of a section: one to-do, or (grouped to-dos, a trial) a client's group. `key` is the to-do's id for a single
 * row and `client:{id}` for a group; it names the element the motion moves (`data-todo-id`). A group is done, and
 * sinks, once every to-do in it is.
 */
interface Item {
  key: string;
  todos: Todo[];
  done: boolean;
}

const isDone = (t: Todo) => t.state === 'completed';

function itemsOf(todos: Todo[]): Item[] {
  if (!GROUPED_TODOS) return todos.map((t) => ({ key: t.id, todos: [t], done: isDone(t) }));
  return groupByClient(todos).map((g) => ({ key: g.todos.length === 1 ? g.todos[0].id : g.key, todos: g.todos, done: g.todos.every(isDone) }));
}

/** Rows up to INITIAL_ROWS to-dos; a group is never split, so it can carry the count past it. */
function firstRows(items: Item[]): Item[] {
  let shown = 0;
  return items.filter((it) => (shown < INITIAL_ROWS ? ((shown += it.todos.length), true) : false));
}

const todoCount = (items: Item[]) => items.reduce((n, it) => n + it.todos.length, 0);

interface RowMotion {
  /** Rows that have just been moved to the bottom: they fade in there instead of sliding down. */
  arriving: Set<string>;
  /** The slide-out of a ticked row, held on its last frame until the row has moved. */
  leaving: Map<string, Animation>;
}

/**
 * Completed rows drop to the bottom of their section and the open ones close up (the user's call; the brief keeps a
 * completed row in place). A ticked row first slides left and fades out, then the list reorders and it fades in at
 * the bottom; rows completed before the page opened start there. The sort is stable, so each group keeps its rank,
 * and an unticked row goes straight back to its place.
 */
function useDoneLast(items: Item[], list: RefObject<HTMLUListElement>): { rows: Item[]; motion: RowMotion } {
  const done = items.filter((it) => it.done).map((it) => it.key);
  const [sunk, setSunk] = useState(() => new Set(done));
  const sunkNow = useRef(sunk);
  sunkNow.current = sunk;
  const motion = useRef<RowMotion>({ arriving: new Set(), leaving: new Map() }).current;
  const key = done.join();
  useEffect(() => {
    const now = new Set(key ? key.split(',') : []);
    const fresh = [...now].filter((id) => !sunkNow.current.has(id));
    // Unticked rows come back at once; newly ticked ones leave, then sink.
    setSunk((s) => new Set([...s].filter((id) => now.has(id))));
    const still = reducedMotion();
    const timers = [
      window.setTimeout(() => {
        if (still) return;
        fresh.forEach((id) => {
          const row = list.current?.querySelector<HTMLElement>(`[data-todo-id="${id}"]`);
          if (!row) return;
          motion.leaving.set(
            id,
            row.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-24%)', opacity: 0 }], {
              duration: LEAVE_MS,
              easing: 'ease-in',
              fill: 'forwards',
            }),
          );
        });
      }, TICK_MS),
      window.setTimeout(
        () => {
          fresh.forEach((id) => motion.arriving.add(id));
          setSunk(now);
        },
        still ? SINK_DELAY_MS : TICK_MS + LEAVE_MS,
      ),
    ];
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      // Cut short (ticked again, or unticked): any row still faded out comes back.
      fresh.forEach((id) => {
        if (motion.arriving.has(id)) return;
        motion.leaving.get(id)?.cancel();
        motion.leaving.delete(id);
      });
    };
  }, [key, list, motion]);
  return { rows: [...items].sort((a, b) => Number(sunk.has(a.key)) - Number(sunk.has(b.key))), motion };
}

/**
 * Slides rows to their new places when a list reorders (the rest closing up after a ticked row leaves): each row is
 * measured against the list before and after, then eased from its old offset (FLIP). A row that has just been moved
 * to the bottom fades in from the right there instead.
 */
function useSlideRows(list: RefObject<HTMLUListElement>, order: string, motion: RowMotion) {
  const last = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const now = new Map<string, number>();
    list.current?.querySelectorAll<HTMLElement>('[data-todo-id]').forEach((row) => {
      const id = row.dataset.todoId!;
      now.set(id, row.offsetTop);
      if (motion.arriving.has(id)) {
        motion.leaving.get(id)?.cancel();
        motion.leaving.delete(id);
        if (!reducedMotion())
          row.animate([{ transform: 'translateX(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ARRIVE_MS, easing: EASE });
        return;
      }
      const before = last.current.get(id);
      if (before !== undefined && before !== row.offsetTop && !reducedMotion()) {
        row.animate([{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: 'none' }], {
          duration: 380,
          easing: EASE,
        });
      }
    });
    // A row that sank past "Show N more" is not drawn; its slide-out goes with it.
    motion.arriving.forEach((id) => {
      motion.leaving.get(id)?.cancel();
      motion.leaving.delete(id);
    });
    motion.arriving.clear();
    last.current = now;
  }, [list, order, motion]);
}

type PendingDismiss = { kind: 'one'; todo: Todo } | { kind: 'all'; count: number };

export function TodayBrief() {
  const store = useStore();
  const { state, openSuggestedCount, toggleComplete, dismiss, dismissAllPrevious, selectTodo } = store;
  // The onboarding artifact: the brief once the setup is done (the Clients Tagging draft's, the user's call).
  const onb = TAGGING_ONBOARDING ? useOnb() : null;
  const refreshedAt = onb?.refreshedAt ?? null;
  const suggestedList = useRef<HTMLUListElement>(null);
  const previousList = useRef<HTMLUListElement>(null);
  // The onboarding artifact's Star and Snooze: snoozed to-dos leave every list (and the headline); starred ones move
  // from Suggested and Previous to Starred, above Suggested, and still count in the headline.
  const marks = TAGGING_ONBOARDING ? useMarks() : null;
  // Client tagging v2: only the clients the dashboard runs for (not tracked clients get no to-dos).
  const tracked = (list: Todo[]) => (TAGGING_V2 && onb ? list.filter((t) => isTracked(t.clientId, onb)) : list);
  const awake = (list: Todo[]) => tracked(marks ? list.filter((t) => !marks.snoozed.has(t.id)) : list);
  const isStar = (t: Todo) => !!marks?.stars.has(t.id);
  const suggestedAll = awake(store.suggested);
  const previousAll = awake(store.previous);
  const starredTodos = [...suggestedAll, ...previousAll].filter(isStar);
  const suggestedTodos = suggestedAll.filter((t) => !isStar(t));
  const previousTodos = previousAll.filter((t) => !isStar(t));
  const openCount = TAGGING_V2
    ? suggestedAll.filter((t) => t.state === 'open').length
    : marks ? openSuggestedCount - store.suggested.filter((t) => marks.snoozed.has(t.id) && !isDone(t)).length : openSuggestedCount;
  const { rows: suggested, motion: suggestedMotion } = useDoneLast(itemsOf(suggestedTodos), suggestedList);
  const { rows: previous, motion: previousMotion } = useDoneLast(itemsOf(previousTodos), previousList);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState<PendingDismiss | null>(null);

  const visibleSuggested = expanded ? suggested : firstRows(suggested);
  const hiddenCount = suggestedTodos.length - todoCount(visibleSuggested);
  useSlideRows(suggestedList, visibleSuggested.map((it) => it.key).join(), suggestedMotion);
  useSlideRows(previousList, previous.map((it) => it.key).join(), previousMotion);

  const treeRowsOf = (items: Item[], past: boolean) =>
    items.map(({ key, todos }) => {
      const row = (todo: Todo, nested?: boolean) => (
        <TreeTodoRow
          key={todo.id}
          todo={todo}
          age={past && !nested ? ageLabel(todo.raisedOn, DEMO_TODAY) : undefined}
          selected={state.selectedTodoId === todo.id}
          onOpen={() => selectTodo(todo.id)}
          onToggle={() => toggleComplete(todo.id)}
          onDismiss={() => setPending({ kind: 'one', todo })}
          nested={nested}
        />
      );
      if (todos.length === 1) return row(todos[0]);
      // The group's checkbox completes every open to-do, or reopens them all once all are done.
      const allDone = todos.every(isDone);
      const toggleAll = () => todos.filter((t) => allDone || !isDone(t)).forEach((t) => toggleComplete(t.id));
      return <TreeGroupCard key={key} groupKey={key} todos={todos} renderRow={(t) => row(t, true)} onToggleAll={toggleAll} />;
    });

  const rowsOf = (items: Item[], past: boolean) =>
    TAGGING_ONBOARDING ? treeRowsOf(items, past) : items.map(({ key, todos }) => {
      const row = (todo: Todo, inCard?: boolean, fullAction?: boolean) => (
        <TodoRow
          key={todo.id}
          todo={todo}
          age={past && !inCard ? ageLabel(todo.raisedOn, DEMO_TODAY) : undefined}
          selected={state.selectedTodoId === todo.id}
          onOpen={() => selectTodo(todo.id)}
          onToggle={() => toggleComplete(todo.id)}
          onDismiss={() => setPending({ kind: 'one', todo })}
          inCard={inCard}
          fullAction={fullAction}
        />
      );
      if (todos.length === 1) return row(todos[0]);
      // A client's to-dos (grouped to-dos trial): one card, the client named in its header.
      return (
        <TodoGroupCard key={key} groupKey={key} todos={todos} renderRow={(t, full) => row(t, true, full)} />
      );
    });

  const confirmDismiss = () => {
    if (!pending) return;
    if (pending.kind === 'one') dismiss(pending.todo.id);
    else dismissAllPrevious();
    setPending(null);
  };

  return (
    <section className="flex flex-col bg-white">
      <Hero />
      <div className="h-px" />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2.5 px-[60px] py-2.5">
          <h2 className="text-[20px] font-bold leading-[1.5] tracking-[-0.4px] text-black">
            {openCount > 0 ? (
              <>
                You have <span className="text-brand">{openCount} to-do{openCount === 1 ? '' : 's'}</span> to work through today!
              </>
            ) : (
              'You’re all caught up for today!'
            )}
          </h2>
          <div className="flex items-center gap-2 text-[13px] leading-[1.4] text-ink-secondary">
            {/* Client tagging v2 keeps the usual line after a refresh too (the user's call, 24 Dec). */}
            {refreshedAt && !TAGGING_V2 ? (
              <span key={refreshedAt} className="tg-sweep">
                Updated just now
              </span>
            ) : (
              <span>
                Updated at{' '}
                <span className="text-ink">
                  {GENERATED_AT} - {todayLabel}
                </span>
              </span>
            )}
            <img src={dot} alt="" width={4} height={4} />
            <span>Refreshes daily</span>
          </div>
        </div>

        <div data-v2-dim={TAGGING_V2 || undefined} className="flex flex-col gap-3 px-[60px] pb-5">
          {TAGGING_V2 && <SetupBanner />}
          {TAGGING_V2 ? <NewClientCard /> : TAGGING_ONBOARDING && <NewClientsCard />}
          {starredTodos.length > 0 && (
            <>
              <SectionTitle title="Starred" count={starredTodos.length} />
              <ul className="rounded-lg bg-surface-secondary px-2 pt-1">
                {starredTodos.map((todo) => (
                  <TreeTodoRow
                    key={todo.id}
                    todo={todo}
                    selected={state.selectedTodoId === todo.id}
                    onOpen={() => selectTodo(todo.id)}
                    onToggle={() => toggleComplete(todo.id)}
                    onDismiss={() => setPending({ kind: 'one', todo })}
                  />
                ))}
              </ul>
            </>
          )}
          {TAGGING_V2 && <RemindCard />}
          <SectionTitle title="Suggested to-dos" count={suggestedTodos.length} />
          {suggested.length > 0 ? (
            <div className="rounded-lg bg-surface-secondary px-2 pt-1">
              <ul ref={suggestedList} className="relative">
                {rowsOf(visibleSuggested, false)}
              </ul>
              {hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="w-full px-2 py-3 text-left text-[13px] font-semibold text-brand hover:underline"
                >
                  Show {hiddenCount} more
                </button>
              )}
            </div>
          ) : (
            <p className="rounded-lg bg-surface-secondary px-4 py-6 text-[13px] text-ink-secondary">
              Nothing new today. Your next brief arrives tomorrow morning.
            </p>
          )}
          {TAGGING_ONBOARDING && <SnoozedList />}
        </div>

        {previous.length > 0 && (
          <div data-v2-dim={TAGGING_V2 || undefined} className="flex flex-col gap-3 px-[60px] pb-[30px]">
            <div className="flex items-end justify-between pr-2">
              <SectionTitle title="Previous to-dos" count={previousTodos.length} />
              <button
                type="button"
                onClick={() => setPending({ kind: 'all', count: previousTodos.length })}
                className="text-[13px] leading-[1.4] text-ink-secondary underline hover:text-ink"
              >
                Dismiss all
              </button>
            </div>
            <ul ref={previousList} className="relative rounded-lg bg-surface-secondary px-2 pt-1">
              {rowsOf(previous, true)}
            </ul>
          </div>
        )}
      </div>

      {pending && (
        <ConfirmDialog
          title={pending.kind === 'one' ? 'Dismiss this to-do?' : `Dismiss all ${pending.count} previous to-dos?`}
          body={
            pending.kind === 'one'
              ? `It won’t show again, and we won’t suggest the same kind of to-do for ${getClient(pending.todo.clientId).firstName} for 7 days.`
              : 'They won’t show again, and we won’t suggest the same kind of to-do for these clients for 7 days.'
          }
          confirmLabel={pending.kind === 'one' ? 'Dismiss' : 'Dismiss all'}
          onConfirm={confirmDismiss}
          onCancel={() => setPending(null)}
        />
      )}
    </section>
  );
}
