import { useLayoutEffect, useRef, useState } from 'react';
import { DEMO_TODAY } from '../data/mock';
import { getProfile } from '../data/profiles';
import { formReviewRows, type FormRow } from '../lib/dashboard';
import { formatMonthDay, parseDay } from '../lib/dates';
import { daysAgo, plural, respondForms, time12 } from '../lib/todos';
import { todoDetails } from '../data/details';
import { clientsInWeek } from '../lib/week';
import { sideIsSidebar, useStore } from '../state/store';
import { ClientCell, HEAD, reducedMotion, SectionHeader } from './ClientListParts';
import { FormIconActions } from './FormActions';
import { Tooltip } from './Tooltip';
import { FormDetailsDrawer } from './FormDetailsDrawer';

/**
 * The client list's Form to review tab (the user's call, no frame): one row per form, with the columns of the client
 * detail page's Form tab (`FormStatus`) after the client: Client · Form name (+ "6 responses | Latest response: Aug 28
 * - 9:14 PM") · Response status · Last submitted · Action (no Coach action column: the section says it, the user's call). Sections Waiting for review (longest wait
 * first), Overdue and Reviewed today; the Action column has Form details' icons (`FormIconActions`).
 * A row opens Form details (`FormDetailsDrawer`, the user's call): the form's preview and its buttons; ✓ completes the Respond
 * to-do, which is the form review (Spec 4 AC3.5), so it never counts as a check-in review.
 */

const WIDE = { client: 'w-[280px] shrink-0', form: 'min-w-0 flex-1', response: 'w-[150px] shrink-0', last: 'w-[140px] shrink-0', action: 'w-[160px] shrink-0' };
/** With the sidebar open the table loses 360 px: Client and the status columns narrow; nothing wraps. */
const COMPACT = { client: 'w-[200px] shrink-0', form: 'min-w-0 flex-1', response: 'w-[140px] shrink-0', last: 'w-[124px] shrink-0', action: 'w-[160px] shrink-0' };
type Cols = typeof WIDE;

export function FormReviewTable({ query }: { query: string }) {
  const { state } = useStore();
  const [open, setOpen] = useState({ waiting: true, overdue: true, reviewed: true });
  // The row whose Form details popup is open, by client and form.
  const [details, setDetails] = useState<string | null>(null);
  const cols = sideIsSidebar(state) ? COMPACT : WIDE;
  const past = state.weekOffset !== 0;
  // Forms waiting on review are today's queue; a past week's were reviewed long since.
  const rows = past
    ? []
    : formReviewRows(clientsInWeek(0), state.todos, DEMO_TODAY, (c) => getProfile(c.id).forms, state.formReviews).filter(
        (r) => !query || r.client.name.toLowerCase().includes(query) || r.form.toLowerCase().includes(query),
      );
  const waiting = rows.filter((r) => r.kind === 'review' && !r.reviewed);
  const overdue = rows.filter((r) => r.kind === 'overdue');
  const reviewed = rows.filter((r) => r.kind === 'review' && r.reviewed);
  const toggle = (key: keyof typeof open) => () => setOpen((o) => ({ ...o, [key]: !o[key] }));

  return (
    <div className="flex flex-col gap-2">
      <div className="sticky top-0 z-10 flex h-10 items-center whitespace-nowrap rounded-t-lg border-b border-line bg-white">
        <div className={`${cols.client} py-2.5 pl-4 pr-3 ${HEAD}`}>Client</div>
        <div className={`${cols.form} px-4 py-2.5 ${HEAD}`}>Form name</div>
        <div className={`${cols.response} px-4 py-2.5 ${HEAD}`}>Response status</div>
        <div className={`${cols.last} px-4 py-2.5 ${HEAD}`}>Last submitted</div>
        <div className={`${cols.action} px-3 py-2.5 text-center ${HEAD}`}>Action</div>
      </div>
      <Section
        title="Waiting for review"
        rows={waiting}
        cols={cols}
        open={open.waiting}
        onToggle={toggle('waiting')}
        onOpen={setDetails}
        openKey={details}
        empty={past ? 'Forms to review are today’s queue; this week’s were all reviewed.' : query ? 'No waiting form matches your search.' : 'No forms are waiting for review.'}
      />
      <Section
        title="Overdue"
        rows={overdue}
        cols={cols}
        open={open.overdue}
        onToggle={toggle('overdue')}
        onOpen={setDetails}
        openKey={details}
        empty={past ? 'Overdue forms are today’s.' : query ? 'No overdue form matches your search.' : 'No forms are overdue.'}
      />
      <Section title="Reviewed today" rows={reviewed} cols={cols} open={open.reviewed} onToggle={toggle('reviewed')} onOpen={setDetails} openKey={details} empty="Forms you mark as reviewed today move here." />
      <FormDetailsDrawer row={rows.find((r) => rowKey(r) === details) ?? null} rows={rows} onClose={() => setDetails(null)} />
    </div>
  );
}

const rowKey = (r: FormRow) => `${r.client.id}:${r.form}`;

/**
 * A section's forms, one row per client (first-come order), so a client with several forms reads as one row. Within a
 * row the forms keep Form details' tab order (the to-do's own order, `respondForms`), so the list and the tabs agree.
 */
function byClient(rows: FormRow[]): FormRow[][] {
  const groups = new Map<string, FormRow[]>();
  for (const r of rows) groups.set(r.client.id, [...(groups.get(r.client.id) ?? []), r]);
  const tabOrder = (r: FormRow) => {
    const d = r.todoId ? todoDetails[r.todoId] : undefined;
    const i = d?.kind === 'respond' ? respondForms(d).findIndex((f) => f.form === r.form) : -1;
    return i < 0 ? Infinity : i;
  };
  return [...groups.values()].map((g) => [...g].sort((a, b) => tabOrder(a) - tabOrder(b)));
}

/** Form lines a row shows; "View all" appears only past this many (the user's call). */
const MAX_FORM_LINES = 3;

/**
 * How a row of several forms fills the Form name column (both the user's calls; `lines` is the one in use):
 * `names` gives the form names on one line and their count under them, as a single form's name and meta line;
 * `lines` lists each form (its meta line with `MULTI_FORM_META` or up to `META_UP_TO` forms), then "+N more forms" past `MAX_FORM_LINES`.
 */
const MULTI_FORM_LAYOUT: 'names' | 'lines' = 'lines';
/**
 * `lines` with each form's responses and latest response under its name; off, the names alone (the user's trial),
 * except for a client with no more than `META_UP_TO` forms, whose lines keep them (the user's call).
 */
const MULTI_FORM_META = false;
const META_UP_TO = 2;

function Section({
  title,
  rows,
  cols,
  open,
  onToggle,
  empty,
  onOpen,
  openKey,
}: {
  title: string;
  rows: FormRow[];
  cols: Cols;
  open: boolean;
  onToggle: () => void;
  empty: string;
  onOpen: (key: string) => void;
  openKey: string | null;
}) {
  const groups = byClient(rows);
  return (
    <section>
      {/* The count is the rows', clients, as the tab's is. */}
      <SectionHeader title={title} count={groups.length} open={open} onToggle={onToggle} />
      {open && (
        <div className="mt-2">
          {groups.length ? (
            groups.map((g) => (
              <FormRowView
                key={rowKey(g[0])}
                rows={g}
                cols={cols}
                selected={g.some((r) => openKey === rowKey(r))}
                onOpen={(r) => onOpen(rowKey(r))}
              />
            ))
          ) : (
            <p className="px-4 py-4 text-[13px] leading-[1.5] text-ink-muted">{empty}</p>
          )}
        </div>
      )}
    </section>
  );
}

/** "6 responses | Latest response: Aug 28 - 9:14 PM"; parts the form does not have are left out. */
function formMeta(row: FormRow) {
  const parts = [
    row.responseCount ? plural(row.responseCount, 'response') : null,
    row.submittedOn ? `Latest response: ${formatMonthDay(parseDay(row.submittedOn))}${row.submittedTime ? ` - ${time12(row.submittedTime)}` : ''}` : null,
  ];
  return parts.filter(Boolean).join(' | ');
}

/**
 * One client's row. With several forms the Form name column lists them, one line each (a click opens that form), up to
 * `MAX_FORM_LINES`; past that a "View all" line opens Form details on its tabs (the user's call); the other columns
 * read the client's forms together: Last submitted the latest, ✓ reviews them all, Compare waits for one form open.
 */
function FormRowView({ rows, cols, selected, onOpen }: { rows: FormRow[]; cols: Cols; selected: boolean; onOpen: (row: FormRow) => void }) {
  const { reviewForm, showToast, openOlly, openInbox } = useStore();
  const row = rows[0];
  const { client } = row;
  const many = rows.length > 1;
  const ref = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const overdue = row.kind === 'overdue';
  const openForm = () => onOpen(row);
  const reviewed = rows.every((r) => r.reviewed);

  // ✓ (one way, as in Form details): the row slides left and fades, then the review lands under Reviewed today.
  const review = () => {
    const waiting = rows.filter((r) => r.todoId && !r.reviewed);
    if (!waiting.length) return;
    const land = () => {
      for (const r of waiting) reviewForm(r.todoId!, r.form);
      showToast(waiting.length > 1 ? `${client.firstName}’s ${plural(waiting.length, 'form')} marked as reviewed` : `${client.firstName}’s ${waiting[0].form} marked as reviewed`);
    };
    const el = ref.current;
    if (!el || reducedMotion()) return land();
    if (leaving.current) return;
    leaving.current = true;
    const h = el.offsetHeight;
    el.style.overflow = 'hidden';
    el.style.pointerEvents = 'none';
    el.animate(
      [
        { transform: 'translateX(0)', opacity: 1, height: `${h}px` },
        { transform: 'translateX(-24%)', opacity: 0, height: `${h}px`, offset: 0.55 },
        { transform: 'translateX(-24%)', opacity: 0, height: '0px', borderBottomWidth: '0px' },
      ],
      { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
    ).onfinish = land;
  };

  // Compare needs two responses to set side by side (Spec 4 AC3.3); it opens in a new tab. It compares one form, so a
  // row of several sends the coach to that form first.
  const canCompare = !overdue && !many && (row.responseCount ?? 0) >= 2;
  // A row of several forms shows each form's meta line when there are few of them (or always, with the flag on).
  const showMeta = MULTI_FORM_META || rows.length <= META_UP_TO;
  const latest = rows.map((r) => r.submittedOn).filter(Boolean).sort().pop();

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      data-client-row
      aria-current={selected ? 'true' : undefined}
      aria-label={many ? `${plural(rows.length, 'form')} from ${client.name}` : `${row.form} from ${client.name}`}
      onClick={openForm}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openForm();
        }
      }}
      className={`flex cursor-pointer items-center whitespace-nowrap border-b border-line text-[13px] leading-[18px] outline-none focus-visible:bg-surface-secondary ${
        selected ? 'bg-surface-secondary' : 'hover:bg-elevated'
      }`}
    >
      <ClientCell client={client} className={cols.client} />
      {/* The Form tab's cells: name · Submitted / Overdue · "3 days ago". */}
      {many && MULTI_FORM_LAYOUT === 'names' ? (
        <span className={`${cols.form} flex min-w-0 flex-col gap-0.5 px-4`}>
          <FormNames rows={rows} onOpen={onOpen} />
          <span className="truncate text-[12px] leading-[1.5] text-ink-secondary">{plural(rows.length, 'form')}</span>
        </span>
      ) : many ? (
        <span className={`${cols.form} flex flex-col ${showMeta ? 'gap-2' : 'gap-1'} px-4 py-3`}>
          {rows.slice(0, MAX_FORM_LINES).map((r) => (
            <button
              key={r.form}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen(r);
              }}
              className="group/line group/tip relative flex min-w-0 flex-col gap-0.5 self-start text-left"
            >
              <span className="truncate font-semibold text-ink group-hover/line:text-brand">{r.form}</span>
              {showMeta && <span className="truncate text-[12px] leading-[1.5] text-ink-secondary">{formMeta(r)}</span>}
              {/* Names alone in the cell: the hover gives the form's name, responses and latest response (the user's call). */}
              {!showMeta && (
                <Tooltip
                  start
                  label={
                    <span className="flex flex-col gap-0.5 py-1">
                      <span className="font-semibold">{r.form}</span>
                      {r.responseCount ? <span>{plural(r.responseCount, 'response')}</span> : null}
                      {r.submittedOn ? (
                        <span>
                          Latest response: {formatMonthDay(parseDay(r.submittedOn))}
                          {r.submittedTime ? ` - ${time12(r.submittedTime)}` : ''}
                        </span>
                      ) : null}
                    </span>
                  }
                />
              )}
            </button>
          ))}
          {/* A note, not a link: the row (or a name) opens Form details, whose tabs hold every form (the user's call). */}
          {rows.length > MAX_FORM_LINES && (
            <span className="text-[12px] leading-[1.5] text-ink-secondary">
              +{rows.length - MAX_FORM_LINES} more {rows.length - MAX_FORM_LINES === 1 ? 'form' : 'forms'}
            </span>
          )}
        </span>
      ) : (
        <span className={`${cols.form} flex flex-col gap-0.5 px-4`}>
          <span className="truncate font-semibold text-ink">{row.form}</span>
          {formMeta(row) && <span className="truncate text-[12px] leading-[1.5] text-ink-secondary">{formMeta(row)}</span>}
        </span>
      )}
      <span className={`${cols.response} px-4 font-semibold ${overdue ? 'text-status-risk-fg' : 'text-checked'}`}>{overdue ? 'Overdue' : 'Submitted'}</span>
      <span className={`${cols.last} px-4 text-ink`}>{latest ? daysAgo(latest, DEMO_TODAY) : '—'}</span>
      {/* The Form details popup's actions, the same icons in the same order (the user's call). */}
      <div className={`${cols.action} flex items-center justify-center gap-1 px-3 py-2`} onClick={(e) => e.stopPropagation()}>
        <FormIconActions
          overdue={overdue}
          reviewed={reviewed}
          canReview={rows.some((r) => r.todoId)}
          canCompare={canCompare}
          compareOff={many ? 'Open a form to compare its responses' : undefined}
          reviewLabel={many ? `Mark ${plural(rows.length, 'form')} as reviewed` : undefined}
          onReview={review}
          onCompare={() => showToast(`Compare response opens ${row.responseCount} ${row.form} responses in a new tab`)}
          onSendMessage={() => openInbox(client.id)}
          onDraftReminder={() => openOlly(client.id, { mode: 'draft', formName: row.form })}
          tipEnd
        />
      </div>
    </div>
  );
}

/** Lines the form names may take in a row of several forms; the rest read "+ N forms" (the user's call). */
const NAME_LINES = 2;
const NAME_LINE_PX = 18;

/**
 * A row's form names, comma-separated, wrapping only between names, on at most `NAME_LINES` lines. Names that do not
 * fit fold into "+ N forms" at the end (a click opens the first of them); the count is measured, so it follows the
 * column's width (the sidebar narrows it).
 */
function FormNames({ rows, onOpen }: { rows: FormRow[]; onOpen: (row: FormRow) => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(rows.length);
  // Bumped when the column's width changes, so the count is measured again from every name.
  const [pass, setPass] = useState(0);
  useLayoutEffect(() => setShown(rows.length), [pass, rows.length]);
  // Too tall: drop one more name and measure again (one name always shows).
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && shown > 1 && el.scrollHeight > NAME_LINES * NAME_LINE_PX + 1) setShown(shown - 1);
  }, [shown, pass, rows.length]);
  // A new width starts the count over.
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      setPass((n) => n + 1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows.length]);
  const open = (r: FormRow) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpen(r);
  };
  const rest = rows.length - shown;
  return (
    <span ref={ref} className="whitespace-normal font-semibold leading-[18px] text-ink">
      {rows.slice(0, shown).map((r, i) => (
        <span key={r.form}>
          {i > 0 && ', '}
          <button type="button" onClick={open(r)} className="whitespace-nowrap hover:text-brand">
            {r.form}
          </button>
        </span>
      ))}
      {rest > 0 && (
        <>
          {' '}
          <button type="button" onClick={open(rows[shown])} className="whitespace-nowrap text-ink-secondary hover:text-brand">
            + {plural(rest, 'form')}
          </button>
        </>
      )}
    </span>
  );
}
