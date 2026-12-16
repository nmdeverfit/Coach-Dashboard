// The Text/Secondary copy of the compare icon, so it matches the other actions' icons.
import iconCompare from '../assets/figma/icon-compare-muted.svg';
import dot from '../assets/figma/dot-drawer.svg';
import iconCircleCheck from '../assets/figma/icon-circle-check-fill.svg';
import iconCircleCheckBrand from '../assets/figma/icon-circle-check-brand.svg';
import iconMessage from '../assets/figma/icon-message-dots.svg';
import iconPencilAi from '../assets/figma/icon-pencil-ai.svg';
import { CHECKIN_QUESTIONS, todoDetails } from '../data/details';
import { DEMO_TODAY } from '../data/mock';
import type { RespondDetail } from '../data/types';
import type { FormRow } from '../lib/dashboard';
import { formatMonthDay, parseDay } from '../lib/dates';
import { daysBetween } from '../lib/dates';
import { formKey, plural, respondForms } from '../lib/todos';
import { formResponses, responseKey, type FormResponse } from '../lib/responses';
import { isFormReviewed, useStore } from '../state/store';
import { Avatar } from './Avatar';
import { FooterButton } from './drawer/PanelParts';
import { FormAnswers, RespondBody } from './drawer/RespondBody';
import { DrawerAside, useCloseOnOutside, useDrawerPresence } from './drawer/DrawerShell';
import { PanelFooter } from './drawer/PanelParts';
import { useEffect, useRef, useState } from 'react';
import { ClientDetailsPanel } from './drawer/ClientDetails';
import { createPortal } from 'react-dom';
import iconClose from '../assets/figma/icon-close.svg';
import { Tooltip } from './Tooltip';
import { COMPARE_OFF } from './FormActions';

/**
 * Form details (the user's call, no frame): the panel a row of the Form to review tab opens, drawn as the to-do and
 * client detail panels are (the 720 px drawer from the right, a FORM DETAILS header with ×; Esc or a click outside
 * closes it, another row swaps it).
 * the client's avatar with "Review {Name}'s {form}" or, for an overdue form, "Remind {Name} to submit {form}"; the form
 * preview (the answers as on the Respond panel, or the questions with "No answer yet" when nothing was sent); then the
 * buttons: Compare responses (disabled with one response) · Send message · Mark form as reviewed, or Draft a reminder ·
 * Send message for an overdue form. Marking reviewed completes the Respond to-do (AC3.5), as the row's ✓ does.
 */

export function FormDetailsDrawer({ row: selected, rows, onClose }: { row: FormRow | null; rows: FormRow[]; onClose: () => void }) {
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
  // The client's other forms waiting with this one show as tabs (Figma 6696:254088, the user's call).
  const siblings = row.kind === 'review' ? rows.filter((r) => r.kind === 'review' && r.client.id === row.client.id) : [row];
  return createPortal(<FormDetails key={shown} row={row} siblings={siblings} closing={closing} onClose={onClose} />, document.body);
}

function FormDetails({ row: opened, siblings, closing, onClose }: { row: FormRow; siblings: FormRow[]; closing: boolean; onClose: () => void }) {
  const { state, reviewForm, reviewResponse, compareResponses, showToast, openInbox, openOlly } = useStore();
  // The tab on show: the row the coach opened first; the title, meta line and footer follow it.
  const [active, setActive] = useState(opened.form);
  const row = siblings.find((r) => r.form === active) ?? opened;
  const { client } = row;
  const overdue = row.kind === 'overdue';
  const detail = row.todoId ? todoDetails[row.todoId] : undefined;
  const respond = detail?.kind === 'respond' ? (detail as RespondDetail) : undefined;
  // The row's review state reads the store, so the popup follows a ✓ made while it is open.
  const reviewed = row.todoId ? isFormReviewed(state, row.todoId, row.form) : row.reviewed;
  // The response picked per form (the preview's picker). Every response has its own review (the user's call): the
  // latest's is the form's (it completes the to-do), an earlier one's is stored on its own; only a reviewed one is off.
  const [picks, setPicks] = useState<Record<string, string>>({});
  const responseReviewed = (form: string, r: FormResponse) =>
    r.latest
      ? row.todoId ? isFormReviewed(state, row.todoId, form) : row.reviewed
      : r.reviewed || Boolean(row.todoId && state.responseReviews[responseKey(formKey(row.todoId, form), r)]);
  const shownForm = respond ? respondForms(respond).find((f) => f.form === row.form) : undefined;
  const responses = shownForm ? formResponses(client.id, shownForm) : [];
  const response = responses.find((r) => r.key === picks[row.form]) ?? responses[0];
  const earlier = Boolean(response && !response.latest);
  const shownReviewed = response ? responseReviewed(row.form, response) : reviewed;
  const canCompare = !overdue && (row.responseCount ?? 0) >= 2;
  // The client's name is a blue link to the client detail page, as on the to-do panel (Spec 4 AC1.11); ‹ comes back.
  const [clientOpen, setClientOpen] = useState(false);
  const name = (
    <button type="button" title="Open client details" onClick={() => setClientOpen(true)} className="text-brand hover:underline">
      {client.name}
    </button>
  );
  // Several forms waiting together: the popup is about all of them; the tabs carry each form (the user's call).
  const formCount = respond && !overdue ? respondForms(respond).length : 1;
  // The description under the title counts the client's forms still waiting for review (the user's call, 16 Dec).
  const waiting = siblings.filter((r) => !(r.todoId ? isFormReviewed(state, r.todoId, r.form) : r.reviewed)).length;
  const allReviewed = formCount > 1 ? 'All forms reviewed' : 'Form reviewed';
  const title = overdue ? (
    <>
      Remind {name} to submit {row.form}
    </>
  ) : formCount > 1 ? (
    <>
      Review {name}’s check-in forms
    </>
  ) : (
    <>
      Review {name}’s {row.form}
    </>
  );
  const meta = overdue
    ? [row.dueOn ? `Due ${formatMonthDay(parseDay(row.dueOn))}` : null, row.dueOn ? `${plural(daysBetween(row.dueOn, DEMO_TODAY), 'day')} overdue` : null]
    : [waiting ? `${plural(waiting, 'form')} waiting for review` : allReviewed];

  // One way, as on the client detail page: a reviewed form reads "Reviewed" and has no undo (the user's call).
  // With tabs it moves on to the next form still waiting; the last one (or a single form) closes the popup.
  const markReviewed = () => {
    if (!row.todoId || shownReviewed) return;
    // An earlier response: marks just that one; the popup stays on it (the form still waits on its latest).
    if (earlier && response) {
      reviewResponse(responseKey(formKey(row.todoId, row.form), response));
      showToast(`${client.firstName}’s ${row.form} response from ${formatMonthDay(parseDay(response.on))} marked as reviewed`);
      return;
    }
    reviewForm(row.todoId, row.form);
    showToast(`${client.firstName}’s ${row.form} marked as reviewed`);
    const next = siblings.find((r) => r.form !== row.form && r.todoId && !isFormReviewed(state, r.todoId, r.form));
    if (next) setActive(next.form);
    else onClose();
  };
  // The middle column opens beside the popup, which stays open (the user's call), as on the to-do panel.
  const sendMessage = () => openInbox(client.id);
  const draftReminder = () => openOlly(client.id, { mode: 'draft', formName: row.form });
  // Compare responses switches to the comparison page, its first column on the response on show (the user's call).
  const compare = () => canCompare && compareResponses(client.id, row.form, response?.key);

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
        <span className="group/tip relative flex">
          <FooterButton
            // Follows the response on show: a reviewed one reads "Reviewed" on a subtle button, disabled (the user's call).
            variant={shownReviewed ? 'subtle' : 'primary'}
            icon={<img src={shownReviewed ? iconCircleCheckBrand : iconCircleCheck} alt="" width={16} height={16} />}
            label={shownReviewed ? 'Reviewed' : 'Mark form as reviewed'}
            disabled={shownReviewed}
            onClick={markReviewed}
          />
        </span>
      )}
      <FooterButton variant="plain" icon={<img src={iconMessage} alt="" width={16.2} height={16.2} />} label="Send message" onClick={sendMessage} />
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
                  <span className={m === allReviewed ? 'font-semibold text-[#059669]' : overdue && i === 1 ? 'font-semibold text-status-risk-fg' : ''}>{m}</span>
                </span>
              ))}
            </p>
          </div>
          {/* No action icons on the title row: the footer holds the form's actions (the user's call, 15 Dec). */}
        </div>
        {/* The form preview: the answers sent, or the questions still waiting on an overdue form. */}
        {respond ? (
          <RespondBody
            detail={respond}
            active={row.form}
            onSelect={setActive}
            reviewedOf={(f) => (row.todoId ? isFormReviewed(state, row.todoId, f) : row.reviewed)}
            clientId={client.id}
            picks={picks}
            onPick={(form, key) => setPicks({ ...picks, [form]: key })}
            responseReviewedOf={responseReviewed}
            preview
          />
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
