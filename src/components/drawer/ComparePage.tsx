import { useEffect, useState } from 'react';
import iconClose from '../../assets/figma/icon-compare-close.svg';
import lineDivider from '../../assets/figma/line-compare-divider.svg';
import { findPerson } from '../../data/mock';
import { formResponses, respondFormOf, type FormResponse } from '../../lib/responses';
import { useStore } from '../../state/store';
import { Avatar } from '../Avatar';
import { FormAnswers } from './RespondBody';
import { ResponsePicker } from './ResponsePicker';

/** One side of the comparison: "Response N", a divider, the response picker, then that response's answers. */
function Column({ n, responses, value, onChange, last }: { n: number; responses: FormResponse[]; value: string; onChange: (key: string) => void; last: boolean }) {
  const shown = responses.find((r) => r.key === value) ?? responses[0];
  return (
    <section aria-label={`Response ${n}`} className={`flex min-w-0 flex-col bg-[#f9fafa] ${last ? '' : 'border-r border-[#e6ebf2]'}`}>
      {/* The column's header stays on top while the answers scroll under it. */}
      <header className="sticky top-0 z-[2] flex h-[60px] shrink-0 items-center gap-3 bg-[#f9fafa] pl-5 pr-2.5">
        <h2 className="whitespace-nowrap text-[16px] font-bold text-[#222]">Response {n}</h2>
        <span aria-hidden className="flex h-[18px] w-0 items-center justify-center">
          <img src={lineDivider} alt="" width={18} height={1} className="max-w-none rotate-90" />
        </span>
        <ResponsePicker responses={responses} value={shown.key} onChange={onChange} />
      </header>
      <div className="px-2.5 pb-5">
        <div className="overflow-hidden rounded-lg shadow-[0_4px_8px_rgba(0,0,0,0.08)]">
          <FormAnswers answers={shown.answers} compare />
        </div>
      </div>
    </section>
  );
}

/**
 * Compare responses (Figma `4341:470407`, the user's call): a page over everything right of the main sidebar. A bar
 * with COMPARE RESPONSES over the form's name and a round ×, the client's avatar and name, then two columns side by
 * side, each a response picked from the form's responses (the first the latest, or the one on show where it was
 * opened; the second the one before it), scrolling together. × or Esc goes back to where it was opened.
 */
export function ComparePage() {
  const { state, closeCompare } = useStore();
  const open = state.compare;
  const client = open ? findPerson(open.clientId) : undefined;
  const form = open && client ? respondFormOf(state.todos, open.clientId, open.form) : undefined;
  const responses = form && client ? formResponses(client.id, form) : [];
  const firstIndex = Math.max(0, responses.findIndex((r) => r.key === open?.first));
  const [picks, setPicks] = useState<[string, string] | null>(null);
  // A new comparison starts on its own two responses.
  useEffect(() => setPicks(null), [open?.clientId, open?.form, open?.first]);
  useEffect(() => {
    if (!open) return;
    // Capture, so this Esc closes only the comparison, not the Form details or to-do panel under it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[aria-modal="true"]')) return;
      e.stopImmediatePropagation();
      closeCompare();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, closeCompare]);
  if (!open || !client || !form || responses.length === 0) return null;

  const first = picks?.[0] ?? responses[firstIndex].key;
  const second = picks?.[1] ?? responses[firstIndex + 1 < responses.length ? firstIndex + 1 : Math.max(0, firstIndex - 1)].key;

  return (
    <div
      data-keep-open
      role="region"
      aria-label="Compare responses"
      className="fixed inset-y-0 left-16 right-0 z-[48] flex animate-fade-in flex-col bg-white"
    >
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-black/5 bg-gradient-to-r from-[#eeebf2] to-[#e6edfa] px-5 py-1">
        <div className="flex flex-col gap-1 leading-none">
          <p className="text-[12px] font-semibold uppercase text-[#8a8b99]">Compare responses</p>
          <h1 className="text-[18px] font-bold uppercase text-ink">{form.form}</h1>
        </div>
        <button type="button" aria-label="Close compare responses" onClick={closeCompare} className="flex size-8 items-center justify-center rounded-full bg-white hover:bg-surface-secondary">
          <img src={iconClose} alt="" width={16} height={16} />
        </button>
      </header>
      <div className="flex shrink-0 items-center gap-[15px] border-b border-[#e6ebf2] px-5 py-2.5">
        <Avatar name={client.name} src={client.avatar} size={36} />
        <p className="text-[14px] font-semibold leading-[1.5] text-ink">{client.name}</p>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto bg-[#f9fafa]">
        <div className="grid min-h-full grid-cols-2">
          <Column n={1} responses={responses} value={first} onChange={(k) => setPicks([k, second])} last={false} />
          <Column n={2} responses={responses} value={second} onChange={(k) => setPicks([first, k])} last />
        </div>
      </div>
    </div>
  );
}
