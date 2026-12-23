import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import scanline from '../assets/figma/onb/recalc-scanline.svg';
import { useStore } from '../state/store';
import { startOlly } from './ollyOrb';
import { AppHeader } from './parts';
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
function RecalcArt() {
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
  { at: 0.15, label: 'Applying your client types' },
  { at: 0.35, label: 'Updating client statuses' },
  { at: 0.6, label: 'Writing AI assessments' },
  { at: 0.85, label: 'Building today’s to-dos' },
];
/** What the product would take, for the "About N min left" line. */
const SETUP_MINUTES = 25;
/** How long the demo's run takes before the dashboard opens. */
const DEMO_MS = 12000;

/**
 * Setting up your new dashboard (the user's copy over the Clients Tagging artifact's Recalculating screen): the steps
 * tick off as the bar fills, then the dashboard opens with a toast.
 */
export function SettingUp() {
  const { showToast } = useStore();
  const toast = useRef(showToast);
  toast.current = showToast;
  const [p, setP] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / DEMO_MS);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setOnb({ screen: 'done' });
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
      <AppHeader />
      <div role="status" aria-live="polite" className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-white px-8 pb-16">
        <div className="flex w-[520px] max-w-full flex-col items-center text-center">
          <RecalcArt />
          <h2 className="mt-6 text-[24px] font-bold leading-[1.3] text-ink">Setting up your new dashboard</h2>
          <p className="mt-3 max-w-[440px] text-[14px] leading-[1.6] text-ink-tertiary [text-wrap:balance]">
            It’ll be ready soon. You can leave this page, we’ll notify you when it’s done.
          </p>
          <div className="mt-12 w-full">
            <div className="flex items-baseline justify-between gap-4 text-[13px]">
              <span className="font-semibold text-ink">
                Step {cur + 1} of {STAGES.length} · {STAGES[cur].label}…
              </span>
              <span className="flex shrink-0 items-baseline gap-2">
                <span className="text-ink-secondary">About {left} min left</span>
                <span className="font-semibold tabular-nums text-ink">{pct}%</span>
              </span>
            </div>
            <div className="tg-recalc-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Setting up your new dashboard">
              <span style={{ width: `${Math.max(2, p * 100)}%`, transition: 'none' }} />
            </div>
          </div>
          <ol className="mt-8 flex w-full flex-col gap-3 text-left">
            {STAGES.map((s, k) => (
              <li key={s.label} className={`tg-recalc-step ${k < cur ? 'is-done' : k === cur ? 'is-cur' : ''}`}>
                <span className="tg-recalc-dot">{k < cur ? <Check size={11} strokeWidth={3} /> : k === cur ? <span className="tg-spin" /> : null}</span>
                {s.label}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
