import type { ReactNode } from 'react';
// The Text/Secondary copy of the compare icon, so it matches the other actions' icons.
import iconCompare from '../assets/figma/icon-compare-muted.svg';
import iconMarkDone from '../assets/figma/icon-markdone.svg';
import iconMarkDoneChecked from '../assets/figma/icon-markdone-checked.svg';
import iconMessage from '../assets/figma/icon-message-dots.svg';
import iconPencilAi from '../assets/figma/icon-pencil-ai.svg';
import { Tooltip } from './Tooltip';

export const COMPARE_OFF = 'Needs 2 or more responses to compare';
/** The ✓'s tooltip while an earlier response is on show: only the latest can be marked reviewed (the user's call). */
export const REVIEW_OFF = 'Only the latest response can be marked as reviewed';

/** A 32 px icon action, the client detail page's (`ClientActions`), its name in a tooltip. */
function IconAction({
  label,
  onClick,
  disabled,
  pressed,
  tipEnd,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  tipEnd?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && !pressed && onClick()}
      className={`group/tip relative flex size-8 shrink-0 items-center justify-center rounded-md border border-black/15 ${
        pressed
          ? // Done, one way: the client detail page's reviewed ✓.
            'cursor-default bg-checked'
          : // Disabled: a grey background and a faded icon.
            disabled
            ? 'cursor-not-allowed !border-black/10 bg-surface-secondary [&_img]:opacity-40'
            : 'bg-white hover:bg-surface-secondary'
      }`}
    >
      {children}
      <Tooltip label={label} end={tipEnd} />
    </button>
  );
}

/**
 * A form's actions as 32 px icons, the same set and order on the Form details title row and in the Form to review
 * table's Action column (the user's call): ✓ Mark form as reviewed (checked, one way, once reviewed) · Send message ·
 * Compare responses (disabled with one response), or Draft a reminder · Send message for an overdue form.
 */
export function FormIconActions({
  overdue,
  reviewed,
  canReview,
  canCompare,
  compareOff = COMPARE_OFF,
  reviewLabel = 'Mark form as reviewed',
  reviewOff,
  onReview,
  onCompare,
  onSendMessage,
  onDraftReminder,
  tipEnd = false,
}: {
  overdue: boolean;
  reviewed: boolean;
  canReview: boolean;
  canCompare: boolean;
  /** Why Compare is off; by default a form with one response. */
  compareOff?: string;
  /** The ✓'s name before review (a row of several forms reviews them all). */
  reviewLabel?: string;
  /** Why the ✓ is off while the form waits (an earlier response on show); its tooltip. */
  reviewOff?: string;
  onReview: () => void;
  onCompare: () => void;
  onSendMessage: () => void;
  onDraftReminder: () => void;
  /** Tooltips align to the button's right edge (at the edge of the page). */
  tipEnd?: boolean;
}) {
  const send = (
    <IconAction label="Send message" onClick={onSendMessage} tipEnd={tipEnd}>
      <img src={iconMessage} alt="" width={16.2} height={16.2} />
    </IconAction>
  );
  if (overdue)
    return (
      <>
        <span className="group/tip relative shrink-0">
          <button
            type="button"
            aria-label="Draft a reminder"
            onClick={onDraftReminder}
            className="ai-btn flex size-8 items-center justify-center rounded-[4px] border border-black/15 bg-white shadow-[inset_0_0_8px_rgba(222,172,231,0.6)]"
          >
            <img src={iconPencilAi} alt="" width={20} height={20} />
          </button>
          <Tooltip label="Draft a reminder" end={tipEnd} />
        </span>
        {send}
      </>
    );
  return (
    <>
      {canReview && (
        <IconAction
          label={reviewed ? 'Reviewed' : reviewOff ?? reviewLabel}
          pressed={reviewed}
          disabled={!reviewed && Boolean(reviewOff)}
          onClick={onReview}
          tipEnd={tipEnd}
        >
          <span className="relative size-4">
            <span className="absolute bottom-[25.73%] left-[16.64%] right-[16.67%] top-1/4">
              <img src={reviewed ? iconMarkDoneChecked : iconMarkDone} alt="" className="block size-full max-w-none" />
            </span>
          </span>
        </IconAction>
      )}
      {send}
      {/* Compare comes after Send message (the user's call). */}
      <IconAction label={canCompare ? 'Compare responses' : compareOff} disabled={!canCompare} onClick={onCompare} tipEnd={tipEnd}>
        <img src={iconCompare} alt="" width={20} height={20} />
      </IconAction>
    </>
  );
}
