import iconCompare from '../assets/figma/icon-compare.svg';
import dot from '../assets/figma/dot-drawer.svg';
import iconMarkDone from '../assets/figma/icon-markdone.svg';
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
import { Modal } from './Modal';
import { Tooltip } from './Tooltip';

/**
 * Form details (the user's call, no frame): the popup a row of the Form to review tab opens. Header "Form details";
 * the client's avatar with "Review {Name}'s {form}" or, for an overdue form, "Remind {Name} to submit {form}"; the form
 * preview (the answers as on the Respond panel, or the questions with "No answer yet" when nothing was sent); then the
 * buttons: Compare responses (disabled with one response) · Send message · Mark form as reviewed, or Send message ·
 * Draft a reminder for an overdue form. Marking reviewed completes the Respond to-do (AC3.5), as the row's ✓ does.
 */
export function FormDetailsDialog({ row, onClose }: { row: FormRow; onClose: () => void }) {
  const { state, toggleComplete, showToast, openInbox, openOlly } = useStore();
  const { client } = row;
  const overdue = row.kind === 'overdue';
  const detail = row.todoId ? todoDetails[row.todoId] : undefined;
  const respond = detail?.kind === 'respond' ? (detail as RespondDetail) : undefined;
  // The row's review state reads the store, so the popup follows a ✓ made while it is open.
  const reviewed = row.todoId ? state.todos.find((t) => t.id === row.todoId)?.state === 'completed' : row.reviewed;
  const canCompare = !overdue && (row.responseCount ?? 0) >= 2;
  const title = overdue ? (
    <>
      Remind {client.name} to submit {row.form}
    </>
  ) : (
    <>
      Review {client.name}’s {row.form}
    </>
  );
  const meta = overdue
    ? [row.dueOn ? `Due ${formatMonthDay(parseDay(row.dueOn))}` : null, row.dueOn ? `${plural(daysBetween(row.dueOn, DEMO_TODAY), 'day')} overdue` : null]
    : // The submission's time is on the preview's own header, so the line under the title skips it.
      [row.responseCount ? plural(row.responseCount, 'response') : null, reviewed ? 'Reviewed' : 'Not yet reviewed'];

  const markReviewed = () => {
    if (!row.todoId) return;
    toggleComplete(row.todoId);
    showToast(reviewed ? `${client.firstName}’s ${row.form} is back in the queue` : `${client.firstName}’s ${row.form} marked as reviewed`);
    onClose();
  };
  // The middle column opens as the list's sidebar, so the popup steps aside first.
  const sendMessage = () => (onClose(), openInbox(client.id));
  const draftReminder = () => (onClose(), openOlly(client.id, { mode: 'draft', formName: row.form }));

  const footer = overdue ? (
    <>
      <FooterButton variant="plain" icon={<img src={iconMessage} alt="" width={16.2} height={16.2} />} label="Send message" onClick={sendMessage} />
      <FooterButton variant="ai" icon={<img src={iconPencilAi} alt="" width={20} height={20} />} label="Draft a reminder" onClick={draftReminder} />
    </>
  ) : (
    <>
      <span className="group/tip relative flex">
        <FooterButton
          variant="plain"
          icon={<img src={iconCompare} alt="" width={20} height={20} className={canCompare ? '' : 'opacity-40'} />}
          label="Compare responses"
          disabled={!canCompare}
          onClick={() => showToast(`Compare response opens ${row.responseCount} ${row.form} responses in a new tab`)}
        />
        {!canCompare && <Tooltip label="Needs 2 or more responses to compare" />}
      </span>
      <FooterButton variant="plain" icon={<img src={iconMessage} alt="" width={16.2} height={16.2} />} label="Send message" onClick={sendMessage} />
      {row.todoId && (
        <FooterButton
          variant={reviewed ? 'plain' : 'primary'}
          icon={<img src={iconMarkDone} alt="" width={14} height={14} className={reviewed ? '' : 'brightness-0 invert'} />}
          label={reviewed ? 'Undo review' : 'Mark form as reviewed'}
          onClick={markReviewed}
        />
      )}
    </>
  );

  return (
    <Modal title="Form details" width={760} onClose={onClose} closeOnBackdrop footer={footer}>
      <div className="flex items-center gap-3 px-[30px] pb-4 pt-5">
        <Avatar name={client.name} src={client.avatar} size={40} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-[16px] font-semibold leading-[1.4] text-ink">{title}</h3>
          <p className="flex items-center gap-2 text-[13px] leading-[1.5] text-ink-tertiary">
            {meta.filter(Boolean).map((m, i) => (
              <span key={m} className="flex items-center gap-2">
                {i > 0 && <img src={dot} alt="" width={4} height={4} />}
                <span className={m === 'Reviewed' ? 'font-semibold text-[#059669]' : overdue && i === 1 ? 'font-semibold text-status-risk-fg' : ''}>{m}</span>
              </span>
            ))}
          </p>
        </div>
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
    </Modal>
  );
}
