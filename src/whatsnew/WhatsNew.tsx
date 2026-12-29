import { ChevronDown, ChevronUp, ClipboardCheck, Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import iconMarkDone from '../assets/figma/icon-markdone.svg';
import statFormReview from '../assets/figma/stat-form-review.svg';
import btnCheck from '../assets/figma/wn/btn-check.svg';
import close32 from '../assets/figma/wn/close-32.svg';
import doneCheck from '../assets/figma/wn/done-check.svg';
import doneCircle from '../assets/figma/wn/done-circle.svg';
import step1 from '../assets/figma/wn/forms-step1.jpg';
import step2 from '../assets/figma/wn/forms-step2.jpg';
import lightbulb from '../assets/figma/wn/lightbulb.svg';
import panelClose from '../assets/figma/wn/panel-close.svg';
import updatesBadge from '../assets/figma/wn/updates-badge.svg';
import updatesDot from '../assets/figma/wn/updates-badge-dot.svg';
import updatesFrame from '../assets/figma/wn/updates-frame.svg';
import { resetMarks } from '../onboarding/marks';
import { useStore } from '../state/store';

/**
 * The Form to review artifact's What's new (the user's call, 29 Dec), after the Star & Snooze frames of Dec 29
 * (Figma section `7531:308991`): the news popup at the bottom left (`7531:309199`), two step popups over a dim page
 * (`7531:309449` / `7532:312439`), "You're all caught up!" (`7531:309682`), and the What's new panel under the header's
 * lightbulb (`7531:309965`). The steps show stills of the real screens where the Star & Snooze steps play videos.
 */
type Stage = 'news' | 'step1' | 'step2' | 'done' | null;
type WnState = { stage: Stage; panel: boolean };

let wn: WnState = { stage: null, panel: false };
const subs = new Set<() => void>();
const set = (patch: Partial<WnState>) => {
  wn = { ...wn, ...patch };
  subs.forEach((f) => f());
};
const useWn = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => wn,
  );

/** Opens the What's new panel (the header's lightbulb). */
export const openWhatsNewPanel = () => set({ panel: !wn.panel });

// The design's primary button: brand fill with its soft radial sheen (the Explore now / Got it / Done buttons).
const SHEEN =
  "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 122 32' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(8.2573 3.7333 -9.6651 7.6305 34.22 -6.6667)'><stop stop-color='rgba(255,233,66,0)' offset='0.056214'/><stop stop-color='rgba(118,217,18,0)' offset='0.30983'/><stop stop-color='rgba(72,202,132,0.305)' offset='0.52962'/><stop stop-color='rgba(49,195,189,0.4575)' offset='0.63952'/><stop stop-color='rgba(26,188,246,0.61)' offset='0.74942'/><stop stop-color='rgba(77,204,247,0.6)' offset='0.81207'/><stop stop-color='rgba(129,221,248,0.59)' offset='0.87471'/><stop stop-color='rgba(181,238,249,0.58)' offset='0.93736'/><stop stop-color='rgba(233,255,250,0.57)' offset='1'/></radialGradient></defs></svg>\"), linear-gradient(90deg, #184eff 0%, #184eff 100%)";

function Primary({ children, onClick, className = '' }: { children: ReactNode; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundImage: SHEEN }}
      className={`flex h-8 items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-black/10 text-[14px] font-semibold leading-5 tracking-[-0.01em] text-white hover:brightness-110 ${className}`}
    >
      {children}
    </button>
  );
}

function CloseX({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="absolute right-2 top-2 size-8 rounded-lg hover:bg-surface-secondary"
    >
      <img src={close32} alt="" width={32} height={32} />
    </button>
  );
}

/** Card shell of the bottom-left popups: a white body over a footer with a hairline between. */
function Card({ children, footer, className }: { children: ReactNode; footer: ReactNode; className: string }) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      className={`fixed z-[60] flex w-[400px] animate-pop-in flex-col drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)] ${className}`}
    >
      <div className="relative flex flex-col gap-3 rounded-t-lg bg-white p-5">{children}</div>
      <div className="flex justify-end rounded-b-lg border-t border-[#cccfd4]/20 bg-white p-4">{footer}</div>
    </div>
  );
}

/** The news popup (Figma `7531:309199`), at the bottom left beside the main sidebar. */
function NewsPopup() {
  return (
    <Card
      className="bottom-[15px] left-[81px]"
      footer={
        <Primary onClick={() => set({ stage: 'step1' })} className="w-[122px] whitespace-nowrap px-4">
          Explore now
        </Primary>
      }
    >
      <div className="relative size-[72px] overflow-hidden">
        <img src={updatesFrame} alt="" width={64} height={46.222} className="absolute left-1/2 top-[10.66px] -translate-x-1/2" />
        <div className="absolute left-[55.71%] right-[5.4%] top-[36.53px] aspect-square drop-shadow-[0_2px_2.5px_rgba(24,78,255,0.28)]">
          <div className="absolute inset-[7.46%_5.56%_7.45%_5.55%]">
            <img src={updatesBadge} alt="" className="absolute inset-0 block size-full max-w-none" />
          </div>
          <div className="absolute inset-[24.61%_40.08%_24.24%_36.44%]">
            <img src={updatesDot} alt="" className="absolute inset-0 block size-full max-w-none" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 text-ink">
        <span className="flex h-[22px] w-fit items-center rounded bg-[#e3ecff] px-1.5 text-[11px] font-bold tracking-[-0.02em] text-brand">
          New Updates
        </span>
        <h2 className="text-[18px] font-bold leading-[1.5] tracking-[-0.02em]">Review forms in one tab</h2>
        <p className="text-[13px] leading-[1.5]">Every check-in form waiting for you, in one place.</p>
        <ul className="list-disc text-[13px] leading-[1.5]">
          <li className="ms-[19.5px]">
            <b>Form to review tab</b> on the Dashboard lists each client’s forms, longest wait first, with overdue forms below.
          </li>
          <li className="ms-[19.5px]">
            <b>Review in one popup</b>: switch between a client’s forms and responses, compare, comment, then mark each one reviewed.
          </li>
        </ul>
      </div>
      <CloseX onClick={() => set({ stage: null })} />
    </Card>
  );
}

const STEPS = {
  step1: {
    title: 'Find forms to review',
    body: (
      <>
        <span>Open Dashboard and click</span>
        <img src={statFormReview} alt="" width={20} height={20} />
        <span>
          <b className="font-semibold">Form to review</b>. Forms waiting longest come first; overdue forms sit below.
        </span>
      </>
    ),
    media: step1,
    alt: 'The Dashboard with the Form to review tab open',
  },
  step2: {
    title: 'Review a form',
    body: (
      <>
        <span>Click a client to open their forms, then click</span>
        <img src={iconMarkDone} alt="" width={20} height={20} />
        <span>
          <b className="font-semibold">Mark form as reviewed</b>. The next form opens on its own.
        </span>
      </>
    ),
    media: step2,
    alt: 'Form details open beside the Form to review tab',
  },
} as const;

/** The step popups (Figma `7531:309449` / `7532:312439`): centred over a dim page, Next, then Back · Got it. */
function StepPopup({ step }: { step: 'step1' | 'step2' }) {
  const s = STEPS[step];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && set({ stage: null });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return createPortal(
    <div className="fixed inset-0 z-[60] flex animate-fade-in items-center justify-center bg-black/60 p-2">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={s.title}
        className="flex animate-pop-in flex-col drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)]"
      >
        <div className="relative flex flex-col gap-4 rounded-t-lg bg-white p-5">
          <div className="flex w-[498px] flex-col gap-2 text-ink">
            <h2 className="text-[20px] font-bold leading-[1.5] tracking-[-0.02em]">{s.title}</h2>
            <p className="text-[14px] leading-[1.5] [&_img]:mx-1 [&_img]:inline-block [&_img]:align-[-4px]">{s.body}</p>
          </div>
          <img
            src={s.media}
            alt={s.alt}
            width={498}
            height={280}
            className="h-[280px] w-[498px] rounded-xl border border-line object-cover"
          />
          <CloseX onClick={() => set({ stage: null })} />
        </div>
        <div className="flex items-center justify-end gap-2 rounded-b-lg border-t border-[#cccfd4]/20 bg-white px-4 pb-[14px] pt-2.5">
          {step === 'step2' && (
            <button
              type="button"
              onClick={() => set({ stage: 'step1' })}
              className="flex h-8 items-center rounded-lg border border-black/10 px-5 text-[14px] font-semibold tracking-[-0.01em] text-ink hover:bg-surface-secondary"
            >
              Back
            </button>
          )}
          <Primary onClick={() => set({ stage: step === 'step1' ? 'step2' : 'done' })} className="px-6">
            {step === 'step1' ? 'Next' : 'Got it'}
          </Primary>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** "You're all caught up!" (Figma `7531:309682`), at the bottom left. */
function CaughtUp() {
  return (
    <Card
      className="bottom-4 left-20"
      footer={
        <Primary onClick={() => set({ stage: null })} className="px-5">
          <img src={btnCheck} alt="" width={12} height={8.7} />
          Done
        </Primary>
      }
    >
      <div className="relative size-10">
        <img src={doneCircle} alt="" width={40} height={40} />
        <img src={doneCheck} alt="" width={18.3} height={18.3} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="flex flex-col gap-2 text-ink">
        <h2 className="text-[18px] font-bold leading-[1.5] tracking-[-0.02em]">You’re all caught up!</h2>
        <p className="text-[13px] leading-[1.5]">
          That’s everything that’s new in your Check-in Dashboard. Start exploring and make it your own.
        </p>
        <p className="flex items-center gap-1.5 text-[13px] leading-[1.5]">
          Click <img src={lightbulb} alt="What’s new" width={16} height={16} /> to see what’s new in the Check-in Dashboard.
        </p>
      </div>
      <CloseX onClick={() => set({ stage: null })} />
    </Card>
  );
}

const UPDATES = [
  {
    date: 'Updated Dec 29',
    title: 'Form to review tab',
    body: 'Review every check-in form in one tab, longest wait first, and mark each one reviewed.',
    replay: true,
  },
  { date: 'Updated Dec 04', title: 'Meeting notes', body: 'After a call, add your notes and upload the transcript to the client’s Notes.' },
  {
    date: 'Updated Nov 19',
    title: 'Grouped to-dos, your own cards',
    body: 'See every to-do a client has, choose the cards on your dashboard.',
  },
  {
    date: 'Updated Oct 1',
    title: 'Welcome to Check-in Dashboard 2.0',
    body: 'Every morning the dashboard reads your whole roster and hands you a short list: who needs you today, what to do, and why. Each status explains itself. Built from training, nutrition, check-in answers, your notes and app activity.',
  },
];

/** The What's new panel (Figma `7531:309965`) under the header's lightbulb; the newest update replays its steps. */
function WhatsNewPanel() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && set({ panel: false });
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current && !ref.current.contains(t) && !t.closest('[data-whats-new]')) set({ panel: false });
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, []);
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="What’s new"
      className="fixed right-3 top-14 z-[55] flex w-80 animate-pop-in flex-col overflow-hidden rounded-xl bg-white shadow-[0_6px_32px_rgba(0,0,0,0.2)]"
    >
      <div className="relative flex items-center border-b border-line-light px-4 py-3">
        <h2 className="text-[16px] font-semibold leading-[1.5] text-ink">What’s new</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => set({ panel: false })}
          className="absolute right-1.5 top-2.5 size-7 rounded-md hover:bg-surface-secondary"
        >
          <img src={panelClose} alt="" width={28} height={28} />
        </button>
      </div>
      {UPDATES.map((u, i) => {
        const inner = (
          <>
            <span className="text-[12px] leading-[1.5] text-ink-tertiary">{u.date}</span>
            <span className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold leading-[1.5] tracking-[-0.02em] text-ink">{u.title}</span>
              <span className="text-[12px] leading-[1.5] text-ink opacity-80">{u.body}</span>
            </span>
          </>
        );
        const cls = `flex w-full flex-col gap-1.5 border-b border-line px-4 pb-4 pt-3 text-left last:border-b-0 ${i === 0 ? 'bg-[#f4f6fb]/80' : 'bg-white'}`;
        return u.replay ? (
          <button key={u.title} type="button" onClick={() => set({ panel: false, stage: 'step1' })} className={`${cls} hover:bg-[#eef1f8]`}>
            {inner}
          </button>
        ) : (
          <div key={u.title} className={cls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

type FormsFlow = 'tab' | 'whatsnew';
const FLOWS: { key: FormsFlow; title: string; sub: string; icon: ReactNode }[] = [
  { key: 'tab', title: 'Form to review tab', sub: 'Dashboard › Form to review, as the artifact opens', icon: <ClipboardCheck size={16} /> },
  { key: 'whatsnew', title: 'What’s new', sub: 'News popup, two steps, all caught up', icon: <Lightbulb size={16} /> },
];

/** The Form to review artifact's flow picker, built like the onboarding artifact's Flows panel. */
function FormsFlowsPanel() {
  const { setView, setDashboardTab, selectTodo, selectClient, resetWeek, state } = useStore();
  const w = useWn();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [last, setLast] = useState<FormsFlow>('tab');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyH') {
        e.preventDefault();
        setHidden((h) => !h);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const go = (flow: FormsFlow) => {
    setOpen(false);
    setLast(flow);
    selectTodo(null);
    selectClient(null);
    if (state.weekOffset !== 0) resetWeek();
    resetMarks();
    if (flow === 'tab') {
      set({ stage: null, panel: false });
      setView('dashboard');
      setDashboardTab('form_review');
    } else {
      // As drawn: the news popup over Today's Brief.
      setView('brief');
      set({ stage: 'news', panel: false });
    }
  };
  const activeKey: FormsFlow | null = w.stage
    ? 'whatsnew'
    : state.view === 'dashboard' && state.dashboardTab === 'form_review'
      ? 'tab'
      : last;
  if (hidden) {
    return (
      <div className="group fixed bottom-0 left-[64px] z-[45] flex size-14 items-end p-4">
        <button
          type="button"
          onClick={() => setHidden(false)}
          title="Alt + Shift + H"
          className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-ink px-2.5 text-[12px] font-semibold text-white opacity-0 shadow-[0_8px_24px_rgba(32,35,83,0.28)] transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Eye size={14} aria-hidden />
          Show flows
        </button>
      </div>
    );
  }
  const hide = (dark: boolean) => (
    <button
      type="button"
      aria-label="Hide flows"
      title="Hide for screenshots (bring it back from the bottom-left corner, or Alt + Shift + H)"
      onClick={() => setHidden(true)}
      className={`flex size-7 shrink-0 items-center justify-center rounded-md ${
        dark ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink'
      }`}
    >
      <EyeOff size={16} />
    </button>
  );
  // While a bottom-left popup is up, the pill steps aside to the right of it.
  const left = w.stage === 'news' || w.stage === 'done' ? 'left-[496px]' : 'left-[80px]';
  if (!open) {
    return (
      <div
        className={`fixed bottom-4 ${left} z-[45] flex h-9 items-center rounded-xl bg-ink pr-1 text-white shadow-[0_8px_24px_rgba(32,35,83,0.28)]`}
      >
        <button
          type="button"
          aria-expanded={false}
          onClick={() => setOpen(true)}
          className="flex h-full items-center gap-2 rounded-l-xl pl-3 pr-2 text-[12px] font-semibold hover:bg-white/10"
        >
          Flows
          <span className="rounded bg-white/15 px-1 text-[11px] tabular-nums">{FLOWS.length}</span>
          <ChevronUp size={16} className="text-white/70" aria-hidden />
        </button>
        <span aria-hidden className="mx-0.5 h-4 w-px bg-white/20" />
        {hide(true)}
      </div>
    );
  }
  return (
    <section
      aria-label="Flows"
      className={`fixed bottom-4 ${left} z-[45] flex w-[340px] animate-pop-in flex-col rounded-xl bg-white text-ink shadow-[0_0_2px_rgba(176,186,200,0.9),0_12px_40px_rgba(32,35,83,0.25)]`}
    >
      <header className="flex items-start gap-3 border-b border-line px-4 pb-3 pt-4">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-[16px] font-bold leading-[1.4]">
            Form to review
            <span className="rounded bg-surface-secondary px-1.5 text-[12px] font-semibold tabular-nums text-ink-tertiary">
              {FLOWS.length}
            </span>
          </h2>
          <p className="mt-0.5 text-[12px] leading-[1.5] text-ink-secondary">Pick a flow; it starts from its first screen.</p>
        </div>
        <div className="-mr-1 -mt-0.5 flex items-center">
          {hide(false)}
          <button
            type="button"
            aria-label="Collapse"
            title="Collapse"
            aria-expanded
            onClick={() => setOpen(false)}
            className="flex size-7 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-secondary hover:text-ink"
          >
            <ChevronDown size={18} />
          </button>
        </div>
      </header>
      <ol className="flex flex-col divide-y divide-line px-4">
        {FLOWS.map((f) => (
          <li key={f.key} className="flex items-center gap-2.5 py-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">{f.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold leading-[1.5]">{f.title}</span>
              <span className="block text-[12px] leading-[1.5] text-ink-secondary">{f.sub}</span>
            </span>
            <button
              type="button"
              onClick={() => go(f.key)}
              className="flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[12px] font-semibold text-brand hover:bg-brand/10"
            >
              {activeKey === f.key ? (
                <>
                  <RotateCcw size={13} aria-hidden />
                  Restart
                </>
              ) : (
                'Start'
              )}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Everything What's new adds to the Form to review artifact: the popups, the panel and the flow picker. */
export function WhatsNewLayer() {
  const w = useWn();
  return (
    <>
      {w.stage === 'news' && <NewsPopup />}
      {(w.stage === 'step1' || w.stage === 'step2') && <StepPopup step={w.stage} />}
      {w.stage === 'done' && <CaughtUp />}
      {w.panel && <WhatsNewPanel />}
      <FormsFlowsPanel />
    </>
  );
}
