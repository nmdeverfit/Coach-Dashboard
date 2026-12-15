import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import iconCalendar from '../../assets/figma/icon-response-calendar.svg';
import iconCaret from '../../assets/figma/icon-response-caret-12.svg';
import { responseLabel, type FormResponse } from '../../lib/responses';
import { Dropdown } from './Pickers';

/**
 * Form details' response picker (Figma Forms Comparison `753:24987`, 36 px in the card as `7279:286770` draws it, the user's call): the response on show as
 * "08/28/2026 - 9:14 PM" with a calendar icon and a caret; the list gives every response, newest first, the latest
 * tagged, the one on show ticked.
 */
export function ResponsePicker({ responses, value, onChange }: { responses: FormResponse[]; value: string; onChange: (key: string) => void }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const shown = responses.find((r) => r.key === value) ?? responses[0];
  return (
    <>
      <button
        ref={anchor}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Response shown: ${responseLabel(shown)}`}
        onClick={() => setOpen(!open)}
        className={`flex h-9 shrink-0 items-center gap-2 rounded-lg border bg-white px-3 hover:border-ink/30 ${open ? 'border-brand' : 'border-[#dadfea]'}`}
      >
        <img src={iconCalendar} alt="" width={16} height={16} />
        <span className="whitespace-nowrap text-[13px] font-semibold leading-[1.2] text-ink">{responseLabel(shown)}</span>
        <img src={iconCaret} alt="" width={12} height={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Dropdown anchor={anchor} width={260} alignEnd onClose={() => setOpen(false)}>
          <ul role="listbox" aria-label="Responses" className="scroll-thin max-h-[280px] overflow-y-auto py-1">
            {responses.map((r) => {
              const on = r.key === shown.key;
              return (
                <li key={r.key}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      onChange(r.key);
                      setOpen(false);
                    }}
                    className={`flex h-9 w-full items-center gap-2 px-3 text-left text-[13px] leading-[1.2] hover:bg-surface-secondary ${on ? 'font-semibold text-brand' : 'text-ink'}`}
                  >
                    <span className="flex-1 whitespace-nowrap">{responseLabel(r)}</span>
                    {r.latest && <span className="rounded bg-surface-secondary px-1.5 py-0.5 text-[11px] font-semibold text-ink-tertiary">Latest</span>}
                    <span className="flex w-4 justify-center">{on && <Check size={14} aria-hidden />}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Dropdown>
      )}
    </>
  );
}
