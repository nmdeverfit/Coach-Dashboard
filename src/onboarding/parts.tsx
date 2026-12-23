import type { ReactNode } from 'react';
import iconBell from '../assets/figma/icon-bell.svg';
import iconRocket from '../assets/figma/icon-rocket.svg';
import iconSearch from '../assets/figma/icon-search.svg';
import iconTasks from '../assets/figma/icon-tasks.svg';
import iconWhatsNew from '../assets/figma/icon-whats-new.svg';
import nutritionBase from '../assets/figma/onb/nutrition-base.svg';
import nutritionSmBase from '../assets/figma/onb/nutrition-sm-base.svg';
import nutritionSmTop from '../assets/figma/onb/nutrition-sm-top.svg';
import nutritionTop from '../assets/figma/onb/nutrition-top.svg';
import selfServeBase from '../assets/figma/onb/selfserve-base.svg';
import selfServeTop from '../assets/figma/onb/selfserve-top.svg';
import stepDone from '../assets/figma/onb/step-done.svg';
import trainingBase from '../assets/figma/onb/training-base.svg';
import trainingSmBase from '../assets/figma/onb/training-sm-base.svg';
import trainingSmTop from '../assets/figma/onb/training-sm-top.svg';
import trainingTop from '../assets/figma/onb/training-top.svg';
import { closeSetup, PopupShell } from './ExistingUser';
import { inPopup, useOnb, type CadenceKey, type ServiceKey } from './state';

const topActions = [
  { label: 'What’s new', icon: iconWhatsNew, width: 20, height: 20 },
  { label: 'Search', icon: iconSearch, width: 24, height: 24 },
  { label: 'Tasks', icon: iconTasks, width: 20, height: 20 },
  { label: 'Getting started', icon: iconRocket, width: 18, height: 19 },
  { label: 'Notifications', icon: iconBell, width: 16, height: 20 },
];

/** The app header on the Beta agreement and Welcome frames: "Check-in Dashboard" and the five icons, no toolbar. */
export function AppHeader() {
  return (
    <header className="relative z-[2] flex shrink-0 items-center justify-between border-b border-line bg-white px-5 pb-3 pt-5">
      <h1 className="h-[26px] text-[20px] font-bold leading-[26px] tracking-[-0.4px] text-ink">Check-in Dashboard</h1>
      <div className="flex items-center gap-5">
        {topActions.map(({ label, icon, width, height }) => (
          <button key={label} type="button" title={label} aria-label={label} className="rounded hover:opacity-70">
            <img src={icon} alt="" width={width} height={height} />
          </button>
        ))}
      </div>
    </header>
  );
}

export const SETUP_STEPS = ['Services you provide', 'Check-ins', 'Review your list'] as const;

/** The setup header (CG/Stepper step, Figma `7081:259169`): Done = brand dot with a tick, Current = brand ring. */
export function Stepper({ current, reached, onGo, popup }: { current: number; reached: number; onGo?: (step: number) => void; popup?: boolean }) {
  return (
    <header className={`relative z-[2] flex shrink-0 items-center justify-center gap-4 border-b border-line bg-white ${popup ? 'h-14 rounded-t-2xl' : 'h-16'}`}>
      {SETUP_STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'current' : 'upcoming';
        const canGo = !!onGo && n !== current && n <= reached;
        return (
          <div key={label} className="flex items-center gap-4">
            {i > 0 && <span aria-hidden className="h-px w-6 bg-line" />}
            <button
              type="button"
              disabled={!canGo}
              aria-current={state === 'current' ? 'step' : undefined}
              onClick={() => onGo?.(n)}
              className={`flex h-8 items-center gap-2 rounded-full pl-1.5 pr-2.5 text-[13px] font-semibold leading-[1.5] enabled:hover:bg-surface-secondary ${
                state === 'upcoming' ? 'text-ink-muted' : 'text-ink'
              }`}
            >
              <span
                className={`flex size-[22px] items-center justify-center rounded-full text-[11px] leading-none ${
                  state === 'done'
                    ? 'bg-brand'
                    : state === 'current'
                      ? 'border-[1.5px] border-brand bg-white text-brand'
                      : 'border border-line-light bg-white text-ink-muted'
                }`}
              >
                {state === 'done' ? <img src={stepDone} alt="" width={12} height={12} /> : n}
              </span>
              {label}
            </button>
          </div>
        );
      })}
    </header>
  );
}

/** Training (`6021:182096`) and Nutrition (`7081:258973`) service icons, two layers each, at the 32 px (step 1) or 24 px (step 2) slot. */
export function ServiceIcon({ kind, size }: { kind: 'training' | 'nutrition'; size: 'lg' | 'sm' }) {
  if (kind === 'training') {
    const box = size === 'lg' ? 30 : 22.5;
    const layer = size === 'lg' ? 32.727 : 18.409;
    const [base, top] = size === 'lg' ? [trainingBase, trainingTop] : [trainingSmBase, trainingSmTop];
    return (
      <span className={`relative block shrink-0 overflow-hidden ${size === 'lg' ? 'size-8' : 'size-6'}`}>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: box, height: box }}>
          {[base, top].map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
              style={{ width: layer, height: layer, left: size === 'sm' ? 'calc(50% - 0.25px)' : undefined, top: size === 'sm' ? 'calc(50% - 0.25px)' : undefined }}
            />
          ))}
        </span>
      </span>
    );
  }
  const k = size === 'lg' ? 24 / 18 : 1;
  const [base, top] = size === 'lg' ? [nutritionBase, nutritionTop] : [nutritionSmBase, nutritionSmTop];
  return (
    <span className={`relative block shrink-0 overflow-hidden ${size === 'lg' ? 'size-8' : 'size-6'}`}>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden" style={{ width: 18 * k, height: 18 * k }}>
        <img src={base} alt="" className="absolute max-w-none" style={{ left: 1.14 * k, top: 1.44 * k, width: 15.717 * k, height: 15.116 * k }} />
        <img src={top} alt="" className="absolute max-w-none" style={{ inset: '8.02% 6.34%' }} />
      </span>
    </span>
  );
}

/** A service's icons: Training & Nutrition shows the Nutrition icon then the Training one, as drawn. */
export function ServiceIcons({ service, size }: { service: ServiceKey; size: 'lg' | 'sm' }) {
  return (
    <span className="flex shrink-0 items-start">
      {service !== 'training' && <ServiceIcon kind="nutrition" size={size} />}
      {service !== 'nutrition' && <ServiceIcon kind="training" size={size} />}
    </span>
  );
}

/** CG/Group icon, Self-serve (`7081:258983`): a runner on white. */
export function SelfServeIcon() {
  return (
    <span className="relative block size-8 shrink-0 overflow-hidden bg-white">
      <span className="absolute left-[1.8px] top-[1.8px] size-7">
        {[selfServeBase, selfServeTop].map((src) => (
          <img key={src} src={src} alt="" className="absolute left-[5.11px] top-[2.33px] h-[23.335px] w-[17.777px] max-w-none" />
        ))}
      </span>
    </span>
  );
}

/** The check-in status label of step 3 ([Root] Status label), one colour per check-in. */
const CHIP: Record<CadenceKey, string> = {
  week: 'bg-[#e3ecff] text-[#2e4679]',
  '2weeks': 'bg-[#d0f3d7] text-[#00522c]',
  month: 'bg-[#ffe0bb] text-[#6f3118]',
  async: 'bg-[#ffebb0] text-[#71381d]',
  none: 'bg-[#ebebeb] text-[#484848] text-[13px] px-2 gap-1',
};

export function CadenceChip({ cadence, children }: { cadence: CadenceKey; children: ReactNode }) {
  return (
    <span className={`inline-flex h-[21px] shrink-0 items-center whitespace-nowrap rounded-full px-2 text-[12px] font-semibold leading-[15px] ${CHIP[cadence]}`}>
      {children}
    </span>
  );
}

/** Footer buttons of the setup card (Button Section): 40 px, radius 8. */
export function SecondaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center justify-center rounded-lg border border-line-light bg-white px-6 text-[14px] font-semibold leading-5 tracking-[-0.28px] text-ink hover:bg-surface-secondary"
    >
      {children}
    </button>
  );
}

export function PrimaryButton({ children, onClick, disabled, width }: { children: ReactNode; onClick: () => void; disabled?: boolean; width?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={width ? { width } : undefined}
      className="flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-black/10 bg-brand px-6 text-[14px] font-semibold leading-5 tracking-[-0.28px] text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#eaeef1] disabled:text-dark"
    >
      {children}
    </button>
  );
}

/**
 * The setup screens' frame: stepper on top, then the white card on Background/Secondary with 160 px sides. For the
 * existing user the same steps sit in a 1024 × 800 popup over the locked dashboard (Figma `7412:304642`), with a 56 px
 * stepper and the round close at the corner.
 */
export function SetupFrame({ step, reached, onGo, children }: { step: number; reached: number; onGo?: (n: number) => void; children: ReactNode }) {
  const s = useOnb();
  if (inPopup(s)) {
    return (
      <PopupShell width={1024} height={800} label="Set up your dashboard" onClose={closeSetup} className="rounded-2xl rounded-tr-none">
        <Stepper current={step} reached={reached} onGo={onGo} popup />
        <div data-popup className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-2xl">
          {children}
        </div>
      </PopupShell>
    );
  }
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <Stepper current={step} reached={reached} onGo={onGo} />
      <div className="flex min-h-0 flex-1 flex-col bg-surface-secondary px-40 py-5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white">{children}</div>
      </div>
    </div>
  );
}

/** The card's footer: a note on the left, buttons on the right. */
export function SetupFooter({ note, children }: { note?: ReactNode; children: ReactNode }) {
  const popup = inPopup(useOnb());
  return (
    <div className={`flex shrink-0 items-center justify-end gap-4 border-t border-line bg-white ${popup ? 'px-[30px] pb-6 pt-4' : 'px-10 pb-5 pt-4'}`}>
      <div className="min-w-0 flex-1 text-[13px] leading-[1.5] text-ink">{note}</div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
