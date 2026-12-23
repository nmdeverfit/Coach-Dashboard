import { useEffect, useRef, useState } from 'react';
import chipCheck from '../assets/figma/onb/chip-check.svg';
import iconUp from '../assets/figma/onb/icon-up-16.svg';
import type { Client } from '../data/types';
import { Tooltip } from '../components/Tooltip';
import { useStore } from '../state/store';
import { CadenceChip } from './parts';
import { chipLabel } from './ReviewStep';
import { clientTypes, makeType, saveClientType, useOnb, type CadenceKey, type ServiceKey } from './state';

/**
 * The client's type on the client detail page (Figma `7452:410216`, hover `7452:410381`, popover `7452:410548`; the
 * user's call): "Type: {service} {check-in chip}" after the status, behind a divider. On hover it turns into a pill with
 * a chevron and the tooltip "Change client type"; a click opens Change client's type, a service and a check-in as
 * chips, and Save gives the client that type (a new one joins the coach's types) with a toast. Shown only once the
 * coach has set up their client types.
 */

const SERVICE_CHIPS: { key: ServiceKey | 'selfserve'; label: string }[] = [
  { key: 'training', label: 'Training only' },
  { key: 'both', label: 'Training & Nutrition' },
  { key: 'nutrition', label: 'Nutrition only' },
  { key: 'selfserve', label: 'Self-serve' },
];

const CADENCE_CHIPS: { key: CadenceKey; label: string }[] = [
  { key: 'week', label: 'Every week' },
  { key: '2weeks', label: 'Every 2 weeks' },
  { key: 'month', label: 'Every month' },
  { key: 'async', label: 'Async (Loom/ Videos)' },
  { key: 'none', label: 'No check-ins' },
];

function Chip({ on, disabled, label, onClick }: { on: boolean; disabled?: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 items-center gap-2 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-semibold leading-[1.35] text-ink disabled:cursor-not-allowed disabled:opacity-40 ${
        on ? 'border-brand bg-brand/[0.08]' : 'border-line-light bg-white enabled:hover:bg-surface-secondary'
      }`}
    >
      <span
        className={`flex size-4 items-center justify-center rounded-full ${on ? 'bg-brand' : 'border-[0.727px] border-line-light bg-surface-secondary'}`}
      >
        {on && <img src={chipCheck} alt="" width={9.455} height={9.455} />}
      </span>
      {label}
    </button>
  );
}

export function ClientTypeControl({ client }: { client: Client }) {
  const s = useOnb();
  const { showToast } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = clientTypes(s).find((t) => t.id === s.assignment[client.id]);
  const [service, setService] = useState<ServiceKey | 'selfserve'>(current?.service ?? 'both');
  const [cadence, setCadence] = useState<CadenceKey>(current && current.service !== 'selfserve' ? current.cadence : 'week');

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Esc closes the popover only, not the panel around it (that listens on window, after document).
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  if (s.screen !== 'done' || !s.order.length) return null;

  const openPopover = () => {
    // Each opening starts from the client's own type.
    setService(current?.service ?? 'both');
    setCadence(current && current.service !== 'selfserve' ? current.cadence : 'week');
    setOpen((o) => !o);
  };
  const save = () => {
    const t = makeType(service, cadence);
    setOpen(false);
    if (t.id === current?.id) return;
    saveClientType(client.id, t);
    showToast(`Saved. ${client.firstName}’s status will be updated in tomorrow’s refresh`);
  };

  return (
    <div ref={ref} className="relative flex items-center gap-3">
      <span aria-hidden className="h-4 w-px bg-line-light" />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPopover}
        className={`group/tip relative flex items-center gap-1 rounded-full py-0.5 pl-2 pr-1.5 text-[13px] ${open ? 'bg-surface-secondary' : 'hover:bg-surface-secondary'}`}
      >
        <span className="text-ink-tertiary">Type:</span>
        {current ? (
          <>
            <span className="font-semibold text-[#484848]">{current.name}</span>
            <CadenceChip cadence={current.cadence}>{chipLabel(current)}</CadenceChip>
          </>
        ) : (
          <span className="font-semibold text-brand">Pick a type</span>
        )}
        <img
          src={iconUp}
          alt=""
          width={16}
          height={16}
          className={`${open ? 'block' : 'hidden rotate-180 group-hover/tip:block'}`}
        />
        {!open && <Tooltip label="Change client type" />}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Change client’s type"
          className="absolute left-0 top-[calc(100%+8px)] z-30 flex w-[399px] animate-fade-in flex-col rounded-xl border-[1.5px] border-line bg-white [filter:drop-shadow(0_6px_8px_rgba(32,35,83,0.06))_drop-shadow(0_1px_1.5px_rgba(32,35,83,0.08))]"
        >
          <p className="border-b border-line p-3 text-[14px] font-semibold leading-[1.5] text-ink">Change client’s type</p>
          <div className="flex flex-col gap-1.5 px-3 pb-2 pt-3">
            <p className="text-[13px] font-semibold leading-[1.5] text-ink-tertiary">Service</p>
            <div role="radiogroup" aria-label="Service" className="flex flex-wrap gap-1.5">
              {SERVICE_CHIPS.map((c) => (
                <Chip key={c.key} on={service === c.key} label={c.label} onClick={() => setService(c.key)} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 px-3 py-2">
            <p className="text-[13px] font-semibold leading-[1.5] text-ink-tertiary">Check-ins</p>
            <div role="radiogroup" aria-label="Check-ins" className="flex flex-wrap gap-1.5">
              {CADENCE_CHIPS.map((c) => (
                // A Self-serve plan has no check-ins.
                <Chip key={c.key} on={service !== 'selfserve' && cadence === c.key} disabled={service === 'selfserve'} label={c.label} onClick={() => setCadence(c.key)} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 px-3 pb-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-8 w-[88px] rounded-[5px] border-[0.625px] border-line-light bg-white text-[12px] font-semibold tracking-[-0.24px] text-ink hover:bg-surface-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              className="h-8 w-[88px] rounded-[5px] border-[0.625px] border-black/10 bg-brand text-[12px] font-semibold tracking-[-0.24px] text-white hover:bg-brand/90"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

