import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import scanline from '../assets/figma/onb/recalc-scanline.svg';
import ring from '../assets/figma/onb/setup-ring.svg';
import spinner from '../assets/figma/onb/setup-spinner.svg';
import { useStore } from '../state/store';
import { startOlly } from './ollyOrb';
import { Stepper } from './parts';
import { setOnb } from './state';

/** Olly, the AI orb (`.olly`, 110 px), as on the Clients Tagging artifact's Recalculating screen. */
export function OllyOrb({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return startOlly(ref.current) as () => void;
  }, []);
  return (
    <div ref={ref} className={`olly ${className}`}>
      <div className="olly-canvas" />
    </div>
  );
}

/** A page with a scan line moving over it and Olly reading it (the Recalculating art). */
export function RecalcArt() {
  return (
    <div className="tg-rart" aria-hidden>
      <div className="tg-rart-doc">
        <span className="tg-rart-b h-[47.361px]" />
        <span className="flex w-full gap-[5.954px] opacity-40">
          <span className="tg-rart-b h-[25.303px] flex-1 !opacity-100" />
          <span className="flex flex-1 flex-col gap-[2.977px]">
            <span className="tg-rart-b h-[8.14px] w-full !rounded-full !opacity-100" />
            <span className="tg-rart-b w-full flex-1 !rounded-full !opacity-100" />
            <span className="tg-rart-b w-[18.605px] flex-1 !opacity-100" />
          </span>
        </span>
        <span className="tg-rart-b h-[14.8px]" />
      </div>
      <img src={scanline} alt="" width={134.666} height={22.4} className="tg-rart-line" />
      <OllyOrb className="tg-rart-olly" />
    </div>
  );
}

const STAGES = [
  { at: 0, label: 'Reading your clients’ logs' },
  { at: 0.15, label: 'Applying your client groups' },
  { at: 0.35, label: 'Updating client statuses' },
  { at: 0.6, label: 'Writing AI assessments' },
  { at: 0.85, label: 'Building today’s to-dos' },
];
/** What the product would take, for the "About N min left" line. */
const SETUP_MINUTES = 25;
/** How long the demo's run takes before the dashboard opens. */
const DEMO_MS = 5000;

/**
 * Setting up your new dashboard (the user's copy over the Clients Tagging artifact's Recalculating screen): the steps
 * tick off as the bar fills, then the dashboard opens with a toast.
 */
export function SettingUp() {
  const { showToast, setView } = useStore();
  const toast = useRef(showToast);
  toast.current = showToast;
  const view = useRef(setView);
  view.current = setView;
  const [p, setP] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / DEMO_MS);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        // Done: Today's Brief, whichever view the coach was on (the user's call).
        view.current('brief');
        setOnb({ screen: 'done', refreshedAt: Date.now(), redo: null, notifUnread: true });
        toast.current('Your new dashboard is ready');
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const pct = Math.min(99, Math.floor(p * 100));
  const cur = STAGES.reduce((i, s, k) => (p >= s.at ? k : i), 0);
  const left = Math.max(1, Math.ceil((1 - p) * SETUP_MINUTES));
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      {/* Figma `7413:316411`: the stepper stays on top with all three steps done. */}
      <Stepper current={4} reached={3} />
      <div role="status" aria-live="polite" className="flex min-h-0 flex-1 flex-col items-center gap-6 overflow-y-auto bg-white px-8 pb-16 pt-[110px]">
        <RecalcArt />
        <div className="flex w-[480px] flex-col items-center gap-2 text-center">
          <h2 className="text-[26px] font-bold leading-[1.3] text-ink">Setting up your new dashboard</h2>
          <p className="text-[14px] leading-[1.65] text-ink-tertiary">It’ll be ready soon. You can leave this page, we’ll notify you when it’s done.</p>
        </div>
        <div className="flex w-[520px] flex-col gap-7 rounded-xl border border-line bg-white px-4 py-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 text-[13px] leading-[1.5]">
              <span className="font-semibold text-ink">
                Step {cur + 1} of {STAGES.length} · {STAGES[cur].label}…
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="text-ink-tertiary">About {left} min left</span>
                <span className="font-bold tabular-nums text-ink">{pct}%</span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Setting up your new dashboard"
              className="h-1.5 overflow-hidden rounded-[3px] bg-[#eef0f5]"
            >
              <span className="block h-full rounded-[3px] bg-brand" style={{ width: `${Math.max(2, p * 100)}%` }} />
            </div>
          </div>
          <ol className="flex flex-col gap-3">
            {STAGES.map((s, k) => {
              const state = k < cur ? 'done' : k === cur ? 'cur' : 'todo';
              return (
                <li key={s.label} className="flex items-center gap-3 text-[13px] leading-[1.5]">
                  {state === 'done' ? (
                    <span className="flex size-[18px] items-center justify-center rounded-full bg-[#16a34a] text-white">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  ) : (
                    <img src={state === 'cur' ? spinner : ring} alt="" width={18} height={18} className={state === 'cur' ? 'animate-spin [animation-duration:0.9s]' : ''} />
                  )}
                  <span className={state === 'cur' ? 'font-semibold text-ink' : state === 'done' ? 'text-ink-tertiary' : 'text-ink-muted'}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
