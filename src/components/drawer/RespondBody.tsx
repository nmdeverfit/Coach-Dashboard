import { useEffect, useRef, useState } from 'react';
import iconCheckboxTick from '../../assets/figma/icon-checkbox-tick.svg';
import iconChevron from '../../assets/figma/icon-chevron-form.svg';
import iconCompare from '../../assets/figma/icon-compare.svg';
import dot from '../../assets/figma/dot-drawer.svg';
import iconComments from '../../assets/figma/icon-chat-feedback.svg';
import type { FormAnswer, RespondDetail } from '../../data/types';
import { formatMonthDay, parseDay } from '../../lib/dates';
import { formResponses } from '../../lib/responses';
import { respondForms, time12 } from '../../lib/todos';
import { useStore } from '../../state/store';
import { Tooltip } from '../Tooltip';
import { ResponsePicker } from './ResponsePicker';

function Answer({ answer }: { answer: FormAnswer }) {
  if (answer.kind === 'text') return <p className="text-[13px] leading-[1.5] text-ink">{answer.answer}</p>;
  if (answer.kind === 'choice')
    return (
      <div className="flex flex-col gap-1 py-1.5">
        {answer.selected.map((option) => (
          <div key={option} className="flex items-center gap-3">
            <span className="relative size-5 shrink-0 overflow-hidden rounded-[4px] bg-brand">
              <img src={iconCheckboxTick} alt="" className="absolute left-1 top-[4.5px] size-3" />
            </span>
            <span className="text-[13px] leading-[1.5] text-ink">{option}</span>
          </div>
        ))}
      </div>
    );
  const options = Array.from({ length: answer.max - answer.min + 1 }, (_, i) => answer.min + i);
  return (
    <div className="flex items-center gap-[3.79px]" role="img" aria-label={`Answered ${answer.value} on a ${answer.min} to ${answer.max} scale`}>
      {options.map((n) =>
        n === answer.value ? (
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
  clientFirst,
  clientId = '',
  preview = false,
  picks: picksIn,
  onPick,
}: {
  detail: RespondDetail;
  /** The form on show; the first one when absent. */
  active?: string;
  onSelect?: (form: string) => void;
  /** Whether a form is reviewed (a to-do completed, or that form marked on its own). */
  reviewedOf: (form: string) => boolean;
  clientFirst: string;
  /** Seeds the earlier responses in Form details' response picker. */
  clientId?: string;
  /** The response picked per form, held by Form details (whose ✓ waits on the latest response); local otherwise. */
  picks?: Record<string, string>;
  onPick?: (form: string, key: string) => void;
  /** Form details (Form to review): the answers only; Compare and Send message sit on the popup's title row and footer. */
  preview?: boolean;
}) {
  const { showToast } = useStore();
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
                  className={`shrink-0 whitespace-nowrap px-4 py-3 text-[12px] font-semibold leading-none ${
                    on ? `border-r border-line-light bg-white text-ink ${i ? 'border-l' : ''}` : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {f.form}
                </button>
              );
            })}
          </div>
        )}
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
            {/* In Form details the picker on the right says which response is on show, so this line is the panel's only. */}
            {!preview && (
              <p className="flex items-center gap-2 text-[13px] leading-normal text-ink-tertiary">
                <span>
                  Submitted at <span className="text-ink">{formatMonthDay(parseDay(shown.submittedOn))} - {time12(shown.submittedTime)}</span>
                </span>
                <img src={dot} alt="" width={4} height={4} />
                <span>{reviewed ? 'Reviewed' : 'Not reviewed'}</span>
              </p>
            )}
          </div>
          {preview && response && (
            <ResponsePicker responses={responses} value={response.key} onChange={(key) => pick(shown.form, key)} />
          )}
          {!preview && (
            <div className="flex items-center gap-2">
              {/* Comments go onto the form response's thread, which the client sees in the app (AC3.7). */}
              <button
                type="button"
                aria-label="Comments"
                onClick={() => showToast(`Comments open the ${shown.form} response thread; ${clientFirst} sees them in the app`)}
                className="group/tip relative flex size-9 items-center justify-center rounded-md border border-black/15 bg-white hover:bg-surface-secondary"
              >
                <img src={iconComments} alt="" width={16} height={16} />
                <Tooltip label="Comments" />
              </button>
              {/* Only with two or more responses to compare; it opens in a new tab (AC3.3). */}
              {canCompare && (
                // Beside Comments it is a 36 px square icon; hovering slides its label out (the user's call).
                <button
                  type="button"
                  aria-label="Compare response"
                  onClick={() => showToast(`Compare response opens ${shown.responseCount} ${shown.form} responses in a new tab`)}
                  className="group/cmp flex h-9 items-center rounded-md border border-black/15 bg-white px-[7px] text-[13px] font-semibold leading-5 tracking-[-0.26px] text-ink transition-[padding] duration-200 hover:bg-surface-secondary hover:pr-[13px]"
                >
                  <img src={iconCompare} alt="" width={20} height={20} className="shrink-0" />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-200 group-hover/cmp:ml-2 group-hover/cmp:max-w-[140px] group-hover/cmp:opacity-100 group-focus-visible/cmp:ml-2 group-focus-visible/cmp:max-w-[140px] group-focus-visible/cmp:opacity-100">
                    Compare response
                  </span>
                </button>
              )}
            </div>
          )}
        </header>
        <FormAnswers answers={response?.answers ?? shown.answers} />
      </section>
    </div>
  );
}

/** A form's questions, numbered, each with its answer; `unanswered` lists them for a form not sent yet. */
export function FormAnswers({ answers, unanswered = false }: { answers: FormAnswer[]; unanswered?: boolean }) {
  return (
        <ol className="bg-[#f9fafa]">
          {answers.map((a, i) => (
            <li key={a.question} className={`flex flex-col p-5 ${a.kind === 'scale' ? 'gap-4' : 'gap-2'} ${i ? 'border-t border-[#e6ebf2]' : ''}`}>
              <p className="text-[14px] font-semibold leading-[1.5] tracking-[-0.28px] text-ink">
                {i + 1}. {a.question}
              </p>
              {unanswered ? <p className="text-[13px] italic leading-[1.5] text-ink-muted">No answer yet</p> : <Answer answer={a} />}
            </li>
          ))}
        </ol>
  );
}
