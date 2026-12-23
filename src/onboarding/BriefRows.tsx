import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import iconCheck from '../assets/figma/icon-check.svg';
import iconCheckWhite from '../assets/figma/icon-check-white.svg';
import iconTrash from '../assets/figma/icon-trash.svg';
import bannerClose from '../assets/figma/onb/banner-close.svg';
import bannerRefresh from '../assets/figma/onb/banner-refresh.svg';
import type { Todo } from '../data/types';
import { getClient } from '../state/store';
import { Avatar } from '../components/Avatar';
import { SHORT_ACTION } from '../components/TodoRow';
import { Tooltip } from '../components/Tooltip';
import { TodoMarks } from './marks';

/**
 * Today's Brief rows of the Clients Tagging draft flow (recovered from its published bundle, the user's call): the
 * client's avatar on the left, then one line, "{lead} {client}{tail}", with no reason line under it. A client with
 * several to-dos gets a group: a header ("Aisha Doyle has 2 to-dos to look at today") with its own checkbox, and the
 * to-dos under it as a tree, each with its short title.
 */

function Check({ done, label, tip, onClick, centred }: { done: boolean; label: string; tip?: string; onClick: (e: MouseEvent) => void; centred: boolean }) {
  return (
    <div className="relative h-8 w-6 shrink-0">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={label}
        onClick={onClick}
        className={`group/tip absolute left-1/2 flex size-5 -translate-x-1/2 items-center justify-center rounded-full border-[0.938px] border-black/15 ${
          centred ? 'top-1/2 -translate-y-1/2' : 'top-[5.75px]'
        } ${done ? 'bg-checked' : 'bg-white hover:border-brand'}`}
      >
        <span className="relative size-[10px]">
          <span className="absolute bottom-[25.73%] left-[16.64%] right-[16.67%] top-1/4">
            <img src={done ? iconCheckWhite : iconCheck} alt="" className="block size-full max-w-none" />
          </span>
        </span>
        {tip && <Tooltip label={tip} />}
      </button>
    </div>
  );
}

interface RowProps {
  todo: Todo;
  age?: string;
  selected: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onDismiss: () => void;
  /** A to-do inside a client's group: its short title on a branch of the tree. */
  nested?: boolean;
}

export function TreeTodoRow({ todo, age, selected, onOpen, onToggle, onDismiss, nested }: RowProps) {
  const client = getClient(todo.clientId);
  const done = todo.state === 'completed';
  const strike = done ? 'line-through' : '';
  const title = todo.title;
  const oneLine = nested || !!title;
  const glue = title?.tail.match(/^(’s|,)\s*/);
  const rest = title ? title.tail.slice(glue?.[0].length ?? 0).trim() : '';
  const stop = (handler: () => void) => (e: MouseEvent) => {
    e.stopPropagation();
    handler();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onOpen();
    }
  };
  const surface = selected
    ? nested
      ? 'relative rounded-r-lg bg-white shadow-row before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-brand'
      : 'rounded-r-lg border-l-4 border-l-brand bg-white shadow-row'
    : nested
      ? 'hover:rounded-lg hover:bg-white hover:shadow-row'
      : 'border-b border-line hover:rounded-lg hover:border-transparent hover:bg-white hover:shadow-row';
  const pad = nested ? 'relative py-0.5 pl-10 pr-2' : title ? 'px-2 py-2.5' : 'px-2 pb-[14px] pt-[10px]';

  return (
    <li
      data-todo-row
      data-todo-id={nested ? undefined : todo.id}
      tabIndex={0}
      aria-current={selected ? 'true' : undefined}
      aria-label={title ? `${title.lead} ${client.name}${glue?.[1] ?? ''} ${rest}` : `${todo.action} ${client.name}`}
      onClick={onOpen}
      onKeyDown={onKeyDown}
      className={`group flex cursor-pointer gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${pad} ${
        age || oneLine ? 'items-center' : 'items-start'
      } ${surface}`}
    >
      {/* The branch from the group's trunk to this row. */}
      {nested && <span aria-hidden className="pointer-events-none absolute left-5 top-1/2 z-[1] h-px w-[22px] -translate-x-px bg-line-light" />}
      <div className={`flex min-w-0 flex-1 gap-2 ${oneLine ? 'items-center' : 'items-start'}`}>
        <Check
          done={done}
          label={`Mark "${todo.action} ${client.name}" as done`}
          tip={done ? undefined : 'Complete this task'}
          onClick={stop(onToggle)}
          centred={oneLine}
        />
        {!nested && (
          <span className={`flex shrink-0 ${oneLine ? '' : 'pt-[3px]'} ${done ? 'opacity-60' : ''}`}>
            <Avatar name={client.name} src={client.avatar} size={26} />
          </span>
        )}
        <div className={`flex min-w-0 flex-1 flex-col gap-1 ${done ? 'opacity-60' : ''}`}>
          {title && !nested ? (
            <div className="flex min-w-0 items-center gap-1.5 text-[13px] font-semibold leading-[1.5] text-ink">
              <span className={`whitespace-nowrap ${strike}`}>{title.lead}</span>
              <span className={`shrink-0 whitespace-nowrap py-0.5 ${strike}`}>
                {client.name}
                {glue?.[1]}
              </span>
              <span className={`min-w-0 truncate ${strike}`}>{rest}</span>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-1.5">
              <span className={`whitespace-nowrap text-[13px] leading-[1.5] text-ink ${nested ? '' : 'font-semibold'} ${strike}`}>
                {nested ? (title?.short ?? SHORT_ACTION[todo.type]) : todo.action}
              </span>
              {!nested && <span className={`min-w-0 truncate py-0.5 text-[13px] font-semibold text-ink ${strike}`}>{client.name}</span>}
              {todo.actionAfter && !nested && (
                <span className={`whitespace-nowrap text-[13px] font-semibold leading-[1.5] text-ink ${strike}`}>{todo.actionAfter}</span>
              )}
            </div>
          )}
          {!oneLine && <p className={`text-[12px] leading-normal text-ink-tertiary ${strike}`}>{todo.reason}</p>}
        </div>
      </div>
      {age && (
        <span
          className={`whitespace-nowrap text-[12px] ${selected ? 'leading-[1.5] text-ink-secondary' : 'text-ink-tertiary group-hover:hidden group-focus-within:hidden'}`}
        >
          {age}
        </span>
      )}
      <TodoMarks todo={todo} selected={selected} />
      {!selected && (
        <button
          type="button"
          aria-label={`Dismiss "${todo.action} ${client.name}"`}
          onClick={stop(onDismiss)}
          className="group/tip relative hidden shrink-0 items-center justify-center rounded-[10px] bg-white p-1 hover:bg-surface-secondary focus-visible:flex group-hover:flex group-focus-within:flex"
        >
          <img src={iconTrash} alt="" width={18} height={18} />
          <Tooltip label="Dismiss" />
        </button>
      )}
    </li>
  );
}

/** A client's to-dos: a header sentence with a checkbox that completes (or reopens) them all, then the tree. */
export function TreeGroupCard({
  groupKey,
  todos,
  renderRow,
  onToggleAll,
}: {
  groupKey: string;
  todos: Todo[];
  renderRow: (t: Todo) => ReactNode;
  onToggleAll: () => void;
}) {
  const client = getClient(todos[0].clientId);
  const done = todos.every((t) => t.state === 'completed');
  const open = todos.filter((t) => t.state !== 'completed').length;
  const summary = done ? 'is all done for today' : `has ${open} to-do${open === 1 ? '' : 's'} to look at today`;
  return (
    <li data-todo-id={groupKey} className="border-b border-line">
      <ul aria-label={`${todos.length} to-dos for ${client.name}`} className="relative pb-1.5">
        {/* The trunk, from under the header's checkbox down to the last branch. */}
        <span aria-hidden className="pointer-events-none absolute bottom-6 left-5 top-[38px] z-[1] w-px -translate-x-1/2 bg-line-light" />
        <li className="flex items-center gap-2 px-2 pb-1.5 pt-[10px]">
          <Check
            done={done}
            label={done ? `Reopen all to-dos for ${client.name}` : `Complete all to-dos for ${client.name}`}
            tip={done ? 'Reopen all' : 'Complete all'}
            onClick={onToggleAll}
            centred
          />
          <span className={`flex shrink-0 ${done ? 'opacity-60' : ''}`}>
            <Avatar name={client.name} src={client.avatar} size={26} />
          </span>
          <div className={`flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-semibold leading-[1.5] text-ink ${done ? 'opacity-60' : ''}`}>
            <span className="shrink-0 whitespace-nowrap py-0.5">{client.name}</span>
            <span className="min-w-0 truncate">{summary}</span>
          </div>
        </li>
        {todos.map((t) => renderRow(t))}
      </ul>
    </li>
  );
}

/** Shown on the brief once the setup is done, until closed: the draft's "Your dashboard has been refreshed." */
export function RefreshedBanner({ onClose }: { onClose: () => void }) {
  return (
    <div className="px-3 pt-3">
      <div role="status" className="flex animate-fade-in items-center gap-2 rounded border border-brand/10 bg-surface-secondary py-2 pl-3 pr-2">
        <img src={bannerRefresh} alt="" width={16} height={16} className="block size-4 shrink-0" />
        <p className="min-w-0 flex-1 text-[13px] leading-[1.4] text-ink">
          <span className="font-semibold">Your dashboard has been refreshed.</span> Today’s to-dos now follow your client groups.
        </p>
        <button type="button" aria-label="Close" onClick={onClose} className="flex size-5 shrink-0 items-center justify-center rounded hover:opacity-70">
          <img src={bannerClose} alt="" width={20} height={20} className="block size-5" />
        </button>
      </div>
    </div>
  );
}
