// The Text/Secondary copy of the compare icon, so it matches the other actions' icons.
import iconCompare from '../assets/figma/icon-compare-muted.svg';
import dot from '../assets/figma/dot-drawer.svg';
import iconMarkDone from '../assets/figma/icon-markdone.svg';
import iconMarkDoneChecked from '../assets/figma/icon-markdone-checked.svg';
import iconCircleCheck from '../assets/figma/icon-circle-check-fill.svg';
import iconMessage from '../assets/figma/icon-message-dots.svg';
import iconPencilAi from '../assets/figma/icon-pencil-ai.svg';
import { CHECKIN_QUESTIONS, todoDetails } from '../data/details';
import { DEMO_TODAY } from '../data/mock';
import type { RespondDetail } from '../data/types';
import type { FormRow } from '../lib/dashboard';
import { formatMonthDay, parseDay } from '../lib/dates';
import { daysBetween } from '../lib/dates';
import { buildRespondView, plural } from '../lib/todos';
import { useStore } from '../state/store';
import { Avatar } from './Avatar';
import { FooterButton } from './drawer/PanelParts';
import { FormAnswers, RespondBody } from './drawer/RespondBody';
import { DrawerAside, useCloseOnOutside, useDrawerPresence } from './drawer/DrawerShell';
import { PanelFooter } from './drawer/PanelParts';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ClientDetailsPanel } from './drawer/ClientDetails';
import { createPortal } from 'react-dom';
import iconClose from '../assets/figma/icon-close.svg';
import { Tooltip } from './Tooltip';

/**
 * Form details (the user's call, no frame): the panel a row of the Form to review tab opens, drawn as the to-do and
 * client detail panels are (the 720 px drawer from the right, a FORM DETAILS header with ×; Esc or a click outside
 * closes it, another row swaps it).
 * the client's avatar with "Review {Name}'s {form}" or, for an overdue form, "Remind {Name} to submit {form}"; the form
 * preview (the answers as on the Respond panel, or the questions with "No answer yet" when nothing was sent); then the
 * buttons: Compare responses (disabled with one response) · Send message · Mark form as reviewed, or Draft a reminder ·
 * Send message for an overdue form. Marking reviewed completes the Respond to-do (AC3.5), as the row's ✓ does.
 */
const COMPARE_OFF = 'Needs 2 or more responses to compare';

/** A 32 px icon action of the title row, the client detail page's (`ClientActions`), its name in a tooltip. */
function IconAction({ label, onClick, disabled, pressed, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && !pressed && onClick()}
      className={`group/tip relative flex size-8 items-center justify-center rounded-md border border-black/15 ${
        pressed
          ? // Done, one way: the client detail page's reviewed ✓.
            'cursor-default bg-checked'
          : // Disabled: a grey background and a faded icon, as on the Form to review table.
            disabled
            ? 'cursor-not-allowed !border-black/10 bg-surface-secondary [&>img]:opacity-40'
            : 'bg-white hover:bg-surface-secondary'
      }`}
    >
      {children}
      <Tooltip label={label} />
    </button>
  );
}

export function FormDetailsDrawer({ row: selected, onClose }: { row: FormRow | null; onClose: () => void }) {
  // The last row stays on screen while the panel slides out.
  const last = useRef<FormRow | null>(selected);
  if (selected) last.current = selected;
  const { shown, closing } = useDrawerPresence(selected ? `${selected.client.id}:${selected.form}` : null);
  useCloseOnOutside(Boolean(selected), onClose);
  // The middle column (Send message, Draft a reminder) docks to the left of the open popup and closes with it.
  // The store's actions change with its state, so the effects read the setter through a ref.
  const { setFormPanel: set } = useStore();
  const setFormPanel = useRef(set);
  setFormPanel.current = set;
  const clientId = selected?.client.id ?? null;
  useEffect(() => setFormPanel.current(clientId), [clientId]);
  useEffect(() => () => setFormPanel.current(null), []);
  const row = last.current;
  if (!shown || !row) return null;
  // Into <body>: the list's view layer slides with a transform, which would hold a fixed panel inside it.
  return createPortal(<FormDetails key={shown} row={row} closing={closing} onClose={onClose} />, document.body);
}

function FormDetails({ row, closing, onClose }: { row: FormRow; closing: boolean; onClose: () => void }) {
  const { state, toggleComplete, showToast, openInbox, openOlly } = useStore();
  const { client } = row;
  const overdue = row.kind === 'overdue';
  const detail = row.todoId ? todoDetails[row.todoId] : undefined;
  const respond = detail?.kind === 'respond' ? (detail as RespondDetail) : undefined;
  // The row's review state reads the store, so the popup follows a ✓ made while it is open.
  const reviewed = row.todoId ? state.todos.find((t) => t.id === row.todoId)?.state === 'completed' : row.reviewed;
  const canCompare = !overdue && (row.responseCount ?? 0) >= 2;
  // The client's name is a blue link to the client detail page, as on the to-do panel (Spec 4 AC1.11); ‹ comes back.
  const [clientOpen, setClientOpen] = useState(false);
  const name = (
    <button type="button" title="Open client details" onClick={() => setClientOpen(true)} className="text-brand hover:underline">
      {client.name}
    </button>
  );
  const title = overdue ? (
    <>
      Remind {name} to submit {row.form}
    </>
  ) : (
    <>
      Review {name}’s {row.form}
    </>
  );
  const meta = overdue
    ? [row.dueOn ? `Due ${formatMonthDay(parseDay(row.dueOn))}` : null, row.dueOn ? `${plural(daysBetween(row.dueOn, DEMO_TODAY), 'day')} overdue` : null]
    : // The submission's time is on the preview's own header, so the line under the title skips it.
      [row.responseCount ? plural(row.responseCount, 'response') : null, reviewed ? 'Reviewed' : 'Not yet reviewed'];

  // One way, as on the client detail page: a reviewed form reads "Reviewed" and has no undo (the user's call).
  const markReviewed = () => {
    if (!row.todoId || reviewed) return;
    toggleComplete(row.todoId);
    showToast(`${client.firstName}’s ${row.form} marked as reviewed`);
    onClose();
  };
  // The middle column opens beside the popup, which stays open (the user's call), as on the to-do panel.
  const sendMessage = () => openInbox(client.id);
  const draftReminder = () => openOlly(client.id, { mode: 'draft', formName: row.form });
  const compare = () => canCompare && showToast(`Compare response opens ${row.responseCount} ${row.form} responses in a new tab`);

  const footer = overdue ? (
    <>
      {/* Draft a reminder comes before Send message (the user's call). */}
      <FooterButton variant="ai" icon={<img src={iconPencilAi} alt="" width={20} height={20} />} label="Draft a reminder" onClick={draftReminder} />
      <FooterButton variant="plain" icon={<img src={iconMessage} alt="" width={16.2} height={16.2} />} label="Send message" onClick={sendMessage} />
    </>
  ) : (
    <>
      {/* Mark form as reviewed leads the row (the user's call). */}
      {row.todoId && (
        <FooterButton
          variant="primary"
          // The Respond to-do panel's icon; once reviewed it reads "Reviewed", disabled, like the client detail page's.
          icon={<img src={iconCircleCheck} alt="" width={16} height={16} />}
          label={reviewed ? 'Reviewed' : 'Mark form as reviewed'}
          disabled={reviewed}
          onClick={markReviewed}
        />
      )}
      <span className="group/tip relative flex">
        <FooterButton
          variant="plain"
          icon={<img src={iconCompare} alt="" width={20} height={20} />}
          label="Compare responses"
          disabled={!canCompare}
          onClick={compare}
        />
        {!canCompare && <Tooltip label={COMPARE_OFF} />}
      </span>
      <FooterButton variant="plain" icon={<img src={iconMessage} alt="" width={16.2} height={16.2} />} label="Send message" onClick={sendMessage} />
    </>
  );

  // The same actions as 32 px icons on the title row, as on the client detail page (the user's call).
  const actions = overdue ? (
    <>
      <span className="group/tip relative">
        <button
          type="button"
          aria-label="Draft a reminder"
          onClick={draftReminder}
          className="ai-btn flex size-8 items-center justify-center rounded-[4px] border border-black/15 bg-white shadow-[inset_0_0_8px_rgba(222,172,231,0.6)]"
        >
          <img src={iconPencilAi} alt="" width={20} height={20} />
        </button>
        <Tooltip label="Draft a reminder" />
      </span>
      <IconAction label="Send message" onClick={sendMessage}>
        <img src={iconMessage} alt="" width={16.2} height={16.2} />
      </IconAction>
    </>
  ) : (
    <>
      {row.todoId && (
        <IconAction label={reviewed ? 'Reviewed' : 'Mark form as reviewed'} pressed={reviewed} onClick={markReviewed}>
          <span className="relative size-4">
            <span className="absolute bottom-[25.73%] left-[16.64%] right-[16.67%] top-1/4">
              <img src={reviewed ? iconMarkDoneChecked : iconMarkDone} alt="" className="block size-full max-w-none" />
            </span>
          </span>
        </IconAction>
      )}
      <IconAction label={canCompare ? 'Compare responses' : COMPARE_OFF} disabled={!canCompare} onClick={compare}>
        <img src={iconCompare} alt="" width={20} height={20} />
      </IconAction>
      <IconAction label="Send message" onClick={sendMessage}>
        <img src={iconMessage} alt="" width={16.2} height={16.2} />
      </IconAction>
    </>
  );

  return (
    <DrawerAside label="Form details" closing={closing}>
      {clientOpen && <ClientDetailsPanel client={client} onBack={() => setClientOpen(false)} onClose={onClose} />}
      {/* Kept mounted behind client details so ‹ returns to the same scroll. */}
      <div className={`relative flex min-h-0 flex-1 flex-col ${clientOpen ? 'hidden' : ''}`}>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5 pb-2.5 pt-[15px]">
        <p className="text-[13px] font-semibold leading-[1.5] text-ink-secondary">FORM DETAILS</p>
        <button type="button" aria-label="Close form details" onClick={onClose} className="relative size-5 overflow-hidden rounded hover:opacity-70">
          <img src={iconClose} alt="" className="absolute left-1/2 top-1/2 size-6 max-w-none -translate-x-1/2 -translate-y-1/2" />
        </button>
      </header>
      <div data-panel-scroll className="flex-1 overflow-y-auto">
        {/* The title block as on the to-do panel: avatar, the job in one line, then what the form's state is. */}
        <div className="flex items-center gap-4 px-[30px] py-5">
          <Avatar name={client.name} src={client.avatar} size={44} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="truncate text-[18px] font-bold leading-[1.5] text-ink">{title}</h2>
            <p className="flex items-center gap-2 text-[13px] leading-[21px] text-ink-tertiary">
              {meta.filter(Boolean).map((m, i) => (
                <span key={m} className="flex items-center gap-2">
                  {i > 0 && <img src={dot} alt="" width={4} height={4} />}
                  <span className={m === 'Reviewed' ? 'font-semibold text-[#059669]' : overdue && i === 1 ? 'font-semibold text-status-risk-fg' : ''}>{m}</span>
                </span>
              ))}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        </div>
        {/* The form preview: the answers sent, or the questions still waiting on an overdue form. */}
        {respond ? (
          <RespondBody detail={respond} view={buildRespondView(respond, client.firstName, DEMO_TODAY)} reviewed={reviewed} preview />
        ) : (
          <div className="px-[30px] pb-5">
            <section className="overflow-hidden rounded-lg border border-ink/15 bg-elevated p-px">
              <header className="flex flex-col gap-2 rounded-t-lg border-b border-ink/10 bg-white p-4">
                <span className="text-[15px] font-semibold leading-[18px] text-ink">{row.form}</span>
                <span className="text-[13px] leading-normal text-ink-tertiary">
                  {overdue ? 'Not submitted yet' : 'This response is not in the demo'}
                  {row.submittedOn && overdue ? ` · Last submitted ${formatMonthDay(parseDay(row.submittedOn))}` : ''}
                </span>
              </header>
              <FormAnswers answers={CHECKIN_QUESTIONS} unanswered />
            </section>
          </div>
        )}
      </div>
      <PanelFooter>{footer}</PanelFooter>
      </div>
    </DrawerAside>
  );
}
