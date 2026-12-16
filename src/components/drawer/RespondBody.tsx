import { useEffect, useRef, useState } from 'react';
import iconCheckboxTick from '../../assets/figma/icon-checkbox-tick.svg';
import iconChevron from '../../assets/figma/icon-chevron-form.svg';
import dot from '../../assets/figma/dot-drawer.svg';
import iconCompareCard from '../../assets/figma/icon-compare-card.svg';
import iconCommentsCard from '../../assets/figma/icon-comments-card.svg';
import lineDivider from '../../assets/figma/line-response-divider.svg';
import type { FormAnswer, RespondDetail } from '../../data/types';
import { formatMonthDay, parseDay } from '../../lib/dates';
import { formResponses, type FormResponse } from '../../lib/responses';
import { respondForms, time12 } from '../../lib/todos';
import { useStore } from '../../state/store';
import { COMPARE_OFF } from '../FormActions';
import { Tooltip } from '../Tooltip';
import { CommentsDialog } from './CommentsDialog';
import { ResponsePicker } from './ResponsePicker';

/** `compare`: the Compare responses page's look (Figma 4341:470407): 15 px text, the picked scale value solid brand. */
function Answer({ answer, compare = false }: { answer: FormAnswer; compare?: boolean }) {
  const text = compare ? 'text-[15px]' : 'text-[13px]';
  if (answer.kind === 'text') return <p className={`${text} leading-[1.5] text-ink`}>{answer.answer}</p>;
  if (answer.kind === 'choice')
    return (
      <div className="flex flex-col gap-1 py-1.5">
        {answer.selected.map((option) => (
          <div key={option} className="flex items-center gap-3">
            <span className="relative size-5 shrink-0 overflow-hidden rounded-[4px] bg-brand">
              <img src={iconCheckboxTick} alt="" className="absolute left-1 top-[4.5px] size-3" />
            </span>
            <span className={`${text} leading-[1.5] text-ink`}>{option}</span>
          </div>
        ))}
      </div>
    );
  const options = Array.from({ length: answer.max - answer.min + 1 }, (_, i) => answer.min + i);
  return (
    <div className="flex items-center gap-[3.79px]" role="img" aria-label={`Answered ${answer.value} on a ${answer.min} to ${answer.max} scale`}>
      {options.map((n) =>
        compare ? (
          <span
            key={n}
            className={`flex h-[45.5px] min-w-0 flex-1 items-center justify-center leading-[1.5] ${
              n === answer.value ? 'rounded-lg bg-brand text-[17px] text-white' : 'rounded-[7.58px] border-[0.948px] border-[#dadfea] bg-white text-[14.2px] text-black'
            }`}
          >
            {n}
          </span>
        ) : n === answer.value ? (
          <span
            key={n}
            className="flex h-9 min-w-0 flex-1 items-center justify-center rounded-[7.58px] border-[0.948px] border-brand/10 bg-brand/10 text-[14px] font-semibold leading-[1.5] text-[#0038ff]"
          >
            {n}
          </span>
        ) : (
          <span
            key={n}
            className="flex h-9 min-w-0 flex-1 items-center justify-center rounded-[7.58px] border-[0.948px] border-[#dadfea] bg-white text-[14px] leading-[1.5] text-black opacity-40"
          >
            {n}
          </span>
        ),
      )}
    </div>
  );
}

/**
 * Respond (form review): the questions and answers render directly; Form is the only tab (Spec 4 AC3.3). A client who
 * sent several forms gets one tab per form above the form's header (Figma 6696:254088, the user's call).
 */
export function RespondBody({
  detail,
  active,
  onSelect,
  reviewedOf,
  clientId = '',
  preview = false,
  picks: picksIn,
  onPick,
  responseReviewedOf,
}: {
  detail: RespondDetail;
  /** The form on show; the first one when absent. */
  active?: string;
  onSelect?: (form: string) => void;
  /** Whether a form is reviewed (a to-do completed, or that form marked on its own). */
  reviewedOf: (form: string) => boolean;
  /** Seeds the earlier responses in Form details' response picker. */
  clientId?: string;
  /** The response picked per form, held by Form details (whose ✓ waits on the latest response); local otherwise. */
  picks?: Record<string, string>;
  onPick?: (form: string, key: string) => void;
  /** Whether the response on show is reviewed (Form details: the latest reads the form, an earlier one its own). */
  responseReviewedOf?: (form: string, r: FormResponse) => boolean;
  /** Form details (Form to review): the answers only; Compare and Send message sit on the popup's title row and footer. */
  preview?: boolean;
}) {
  const { compareResponses, showToast } = useStore();
  const forms = respondForms(detail);
  const shown = forms.find((f) => f.form === active) ?? forms[0];
  const reviewed = reviewedOf(shown.form);
  // Many tabs scroll sideways; the one on show is brought into view (the strip only, never the panel).
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    const box = strip.current;
    if (!el || !box) return;
    if (el.offsetLeft < box.scrollLeft) box.scrollLeft = el.offsetLeft;
    else if (el.offsetLeft + el.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = el.offsetLeft + el.offsetWidth - box.clientWidth;
  }, [shown.form]);
  // Compare needs two responses to set side by side (AC3.3); it opens in a new tab.
  const canCompare = shown.responseCount >= 2;
  // Form details: a response picker swaps the answers on show (the user's call); each form keeps its own pick.
  const responses = preview ? formResponses(clientId, shown) : [];
  const [ownPicks, setOwnPicks] = useState<Record<string, string>>({});
  const picks = picksIn ?? ownPicks;
  const pick = onPick ?? ((form: string, key: string) => setOwnPicks({ ...ownPicks, [form]: key }));
  const response = responses.find((r) => r.key === picks[shown.form]) ?? responses[0];
  // Comments open the shown response's thread in a popup (Figma 4980:479018); the panel shows the latest response.
  const [commentsOpen, setCommentsOpen] = useState(false);
  const commentsOn = response ?? { on: shown.submittedOn, latest: true, reviewed: false };
  const responseReviewed = response ? responseReviewedOf?.(shown.form, response) ?? (response.latest ? reviewed : response.reviewed) : reviewed;
  return (
    <div className="px-[30px] pb-5">
      <section className="overflow-hidden rounded-lg border border-ink/15 bg-elevated p-px">
        {forms.length > 1 && (
          <div ref={strip} role="tablist" aria-label="Forms waiting for review" className="relative flex items-center overflow-x-auto border-b border-ink/10 bg-[#f9fafa]">
            {forms.map((f, i) => {
              const on = f.form === shown.form;
              return (
                <button
                  key={f.form}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onSelect?.(f.form)}
                  // Figma 7279:286770: the form on show white with a Border/Light edge, the rest on Background/Tertiary.
                  className={`shrink-0 whitespace-nowrap px-4 py-3 text-[12px] font-semibold leading-none ${
                    on ? `border-r border-line-light bg-white text-ink ${i ? 'border-l' : ''}` : 'bg-[#f0f0f2] text-ink-muted hover:text-ink'
                  }`}
                >
                  {f.form}
                </button>
              );
            })}
          </div>
        )}
        {preview && response ? (
          // Form details (Figma 7279:286770): the form's name, then the response picker and that response's review state;
          // Compare and Comments as 36 px icon buttons on the right (the user's call).
          <header className={`flex items-center justify-between border-b border-ink/10 bg-white p-4 ${forms.length > 1 ? '' : 'rounded-t-lg'}`}>
            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="text-[16px] font-bold leading-[18px] text-ink">{shown.form}</h3>
              <div className="flex items-center gap-3">
                <ResponsePicker responses={responses} value={response.key} onChange={(key) => pick(shown.form, key)} />
                <span aria-hidden className="flex h-4 w-0 items-center justify-center">
                  <img src={lineDivider} alt="" width={16} height={1} className="max-w-none rotate-90" />
                </span>
                {/* The response on show: the latest reads the form's review; an earlier one its own (some never were). */}
                <span className={`whitespace-nowrap text-[13px] ${responseReviewed ? 'font-semibold text-[#059669]' : 'text-ink-tertiary'}`}>
                  {responseReviewed ? 'Reviewed' : 'Not reviewed'}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="group/tip relative flex">
                <button
                  type="button"
                  aria-label="Compare response"
                  aria-disabled={!canCompare || undefined}
                  onClick={() => canCompare && compareResponses(clientId, shown.form, response?.key)}
                  className={`flex size-9 items-center justify-center rounded-md border ${
                    canCompare ? 'border-black/15 bg-white hover:bg-surface-secondary' : 'cursor-not-allowed border-black/10 bg-surface-secondary [&>img]:opacity-40'
                  }`}
                >
                  <img src={iconCompareCard} alt="" width={20} height={20} />
                </button>
                <Tooltip label={canCompare ? 'Compare response' : COMPARE_OFF} end />
              </span>
              <span className="group/tip relative flex">
                <button
                  type="button"
                  aria-label="Comments"
                  onClick={() => setCommentsOpen(true)}
                  className="flex size-9 items-center justify-center rounded-md border border-black/15 bg-white hover:bg-surface-secondary"
                >
                  <img src={iconCommentsCard} alt="" width={16} height={16} />
                </button>
                <Tooltip label="Comments" end />
              </span>
            </div>
          </header>
        ) : (
          <header className={`flex items-center justify-between border-b border-ink/10 bg-white p-4 ${forms.length > 1 ? '' : 'rounded-t-lg'}`}>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => showToast(`The ${shown.form} response opens in the client’s Forms tab`)}
                className="flex items-center gap-1 text-[15px] font-semibold leading-[18px] text-ink hover:text-brand"
              >
                {shown.form}
                <img src={iconChevron} alt="" width={16} height={16} />
              </button>
              <p className="flex items-center gap-2 text-[13px] leading-normal text-ink-tertiary">
                <span>
                  Submitted at <span className="text-ink">{formatMonthDay(parseDay(shown.submittedOn))} - {time12(shown.submittedTime)}</span>
                </span>
                <img src={dot} alt="" width={4} height={4} />
                <span>{reviewed ? 'Reviewed' : 'Not reviewed'}</span>
              </p>
            </div>
            {/* Compare, then Comments, as 36 px icon buttons (Figma 7279:286770, the user's call). */}
            <div className="flex items-center gap-2">
              {/* Only with two or more responses to compare; it opens in a new tab (AC3.3). */}
              {canCompare && (
                <span className="group/tip relative flex">
                  <button
                    type="button"
                    aria-label="Compare response"
                    onClick={() => compareResponses(clientId, shown.form)}
                    className="flex size-9 items-center justify-center rounded-md border border-black/15 bg-white hover:bg-surface-secondary"
                  >
                    <img src={iconCompareCard} alt="" width={20} height={20} />
                  </button>
                  <Tooltip label="Compare response" end />
                </span>
              )}
              {/* Comments go onto the form response's thread, which the client sees in the app (AC3.7). */}
              <span className="group/tip relative flex">
                <button
                  type="button"
                  aria-label="Comments"
                  onClick={() => setCommentsOpen(true)}
                  className="flex size-9 items-center justify-center rounded-md border border-black/15 bg-white hover:bg-surface-secondary"
                >
                  <img src={iconCommentsCard} alt="" width={16} height={16} />
                </button>
                <Tooltip label="Comments" end />
              </span>
            </div>
          </header>
        )}
        <FormAnswers answers={response?.answers ?? shown.answers} />
      </section>
      {commentsOpen && <CommentsDialog clientId={clientId} form={shown.form} response={commentsOn} onClose={() => setCommentsOpen(false)} />}
    </div>
  );
}

/** A form's questions, numbered, each with its answer; `unanswered` lists them for a form not sent yet. */
export function FormAnswers({ answers, unanswered = false, compare = false }: { answers: FormAnswer[]; unanswered?: boolean; compare?: boolean }) {
  return (
        <ol className={compare ? 'bg-white' : 'bg-[#f9fafa]'}>
          {answers.map((a, i) => (
            <li key={a.question} className={`flex flex-col p-5 ${a.kind === 'scale' ? 'gap-4' : 'gap-2'} ${i ? 'border-t border-[#e6ebf2]' : ''}`}>
              <p className={`${compare ? 'text-[15px] tracking-[-0.3px]' : 'text-[14px] tracking-[-0.28px]'} font-semibold leading-[1.5] text-ink`}>
                {i + 1}. {a.question}
              </p>
              {unanswered ? <p className="text-[13px] italic leading-[1.5] text-ink-muted">No answer yet</p> : <Answer answer={a} compare={compare} />}
            </li>
          ))}
        </ol>
  );
}
