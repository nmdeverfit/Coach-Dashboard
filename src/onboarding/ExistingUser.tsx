import { useEffect, type ReactNode } from 'react';
import avClint from '../assets/figma/onb/banner-av-clint.jpg';
import avGlen from '../assets/figma/onb/banner-av-glen.jpg';
import avJohn from '../assets/figma/onb/banner-av-john.jpg';
import closeCircle from '../assets/figma/onb/close-circle.svg';
import sparkle from '../assets/figma/onb/ei-sparkle-white.svg';
import texture from '../assets/figma/onb/setup-banner-texture.jpg';
import { setOnb, useOnb } from './state';

/** The intro popup's banner: the "Set up your dashboard" motion, served next to the page like the other videos. */
const SETUP_VIDEO = 'media/setup-intro.mp4';

const SAMPLE_TODOS = [
  { photo: avJohn, text: 'Review John’s check-in form', tag: 'Every week', width: 326 },
  { photo: avGlen, text: 'Glen’s plan ends in 3 days', tag: 'Self-serve', width: 326 },
  { photo: avClint, text: 'Check in with Clint', tag: 'Every 2 weeks', width: 289 },
];

/**
 * Set up your dashboard (Figma `7413:322635`): the existing user's banner under the headline, while the rest of the
 * dashboard stays blurred. Set up opens the intro popup.
 */
export function SetupBanner() {
  return (
    <section aria-label="Set up your dashboard" className="relative h-[220px] overflow-hidden rounded-2xl">
      <div aria-hidden className="absolute inset-0 rounded-2xl">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(199.93deg, rgb(227,230,223) 20.6%, rgb(27,116,244) 50.6%, rgb(1,29,77) 82.9%, rgb(2,0,11) 98.4%), linear-gradient(90deg, #184eff 0%, #184eff 100%)',
          }}
        />
        <div className="absolute inset-0 overflow-hidden opacity-[0.26] mix-blend-soft-light">
          <img src={texture} alt="" className="absolute left-[-17.88%] top-[-5.49%] h-[126.67%] w-[117.85%] max-w-none" />
        </div>
      </div>
      <div className="absolute left-[34px] top-1/2 flex w-[452px] -translate-y-1/2 flex-col items-start justify-center gap-5">
        <div className="flex w-full flex-col gap-2">
          <div className="flex flex-col items-start gap-1.5">
            <span className="flex items-center gap-2 rounded-full bg-black/10 px-2 py-1">
              <img src={sparkle} alt="" width={12} height={12} />
              <span className="text-[11px] font-semibold leading-[1.5] text-white">Everfit Intelligence</span>
            </span>
            <h3 className="text-[20px] font-bold leading-[1.5] tracking-[-0.4px] text-white">Set up your dashboard</h3>
          </div>
          <p className="w-[408px] text-[13px] leading-[1.5] tracking-[-0.26px] text-white">
            Tell us how you coach your clients, and Everfit Intelligence will customize your to-dos and dashboard to fit each one.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOnb({ screen: 'intro' })}
          className="relative flex h-9 w-[135px] items-center justify-center overflow-hidden rounded-lg bg-brand text-[13px] font-semibold leading-[1.5] text-white shadow-[inset_0_0_10px_rgba(255,255,255,0.4)] hover:bg-brand/90"
        >
          Set up
        </button>
      </div>
      <ul aria-hidden className="absolute right-[22px] top-1/2 flex w-[242px] -translate-y-1/2 flex-col items-end gap-2.5">
        {SAMPLE_TODOS.map((t) => (
          <li
            key={t.text}
            style={{ width: t.width }}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white py-2 pl-2 pr-2.5 [filter:drop-shadow(0_4px_8px_rgba(0,0,0,0.08))]"
          >
            <img src={t.photo} alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
            <span className="min-w-0 flex-1 text-[13px] font-semibold text-ink">{t.text}</span>
            <span className="rounded-lg bg-brand/5 p-1 text-[11px] font-semibold text-brand">{t.tag}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The frosted cover over what the existing user cannot use yet (Figma: white 60 % with a 5 px backdrop blur). */
export function BlurCover({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`absolute inset-0 z-20 bg-white/60 backdrop-blur-[5px] ${className}`} />;
}

/** Popup frame: the dimmed page, the white card and the round close at its top-right corner (Close Action). */
export function PopupShell({
  width,
  height,
  label,
  onClose,
  children,
  className = '',
}: {
  width: number;
  height?: number;
  label: string;
  onClose?: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!onClose) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role=menu]')) onClose();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[40] flex min-w-[1280px] animate-fade-in items-center justify-center bg-black/60 p-2">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{ width, height }}
        className={`relative flex max-h-[calc(100vh-16px)] animate-pop-in flex-col bg-white shadow-[0_24px_32px_rgba(32,35,83,0.2)] ${className}`}
      >
        {children}
        {onClose && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-0 top-0 z-10 flex size-[18px] -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full hover:opacity-80"
          >
            <img src={closeCircle} alt="" width={18} height={18} />
          </button>
        )}
      </div>
    </div>
  );
}

/** Intro - Setup dashboard (Figma `7412:300782`): the motion on top, then why and Start. */
export function IntroPopup() {
  const close = () => setOnb({ screen: 'locked' });
  return (
    <PopupShell width={748} label="Make your dashboard fit how you coach" onClose={close} className="rounded-2xl rounded-tr-none">
      <video
        src={SETUP_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden
        className="block h-[240px] w-[748px] shrink-0 rounded-t-2xl rounded-tr-none bg-[#0b55da] object-cover"
      />
      <div className="flex flex-col items-center gap-5 pb-[30px]">
        <div className="flex flex-col items-center gap-3 px-16 pb-5 pt-[30px] text-center leading-[1.5] tracking-[-0.02em]">
          <h2 className="w-[488px] text-[24px] font-bold text-ink">Make your dashboard fit how you coach</h2>
          <p className="w-[517px] text-[14px] text-ink-tertiary">
            Tell us what you coach and how often you check in. We'll sort your clients for you to review, and you'll only get to-dos
            that fit each client. Nothing you've done is lost.
          </p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => setOnb({ screen: 'services' })}
          className="flex h-12 w-[200px] items-center justify-center rounded-lg bg-brand text-[16px] font-semibold leading-[1.5] tracking-[-0.32px] text-white shadow-[inset_0_0_8px_rgba(255,255,255,0.6)] hover:bg-brand/90"
        >
          Start
        </button>
      </div>
    </PopupShell>
  );
}

/** Existing user: closing a setup popup goes back to the locked dashboard; the answers so far are kept. */
export const closeSetup = () => setOnb({ screen: 'locked' });

/** The title's "…" while sorting runs: three dots that light up in turn, so it reads as working. */
export function LoadingDots() {
  return (
    <span aria-hidden className="inline-flex">
      {[0, 1, 2].map((i) => (
        <span key={i} className="animate-sort-dot" style={{ animationDelay: `${i * 0.2}s` }}>
          .
        </span>
      ))}
    </span>
  );
}

/** Sorting your clients as a popup (Figma `7413:319337`): the loop video on top, the text under it. */
export function SortingPopup() {
  return (
    <PopupShell width={748} label="Sorting your clients" className="overflow-hidden rounded-2xl">
      <video src="media/sorting-loop.mp4" autoPlay muted loop playsInline aria-hidden className="block h-[240px] w-[748px] shrink-0 bg-[#0b55da] object-cover" />
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 px-16 pb-[50px] pt-[30px] text-center leading-[1.5] tracking-[-0.02em]">
        <h2 className="text-[24px] font-bold text-ink">
          Sorting your clients
          <LoadingDots />
        </h2>
        <p className="text-[14px] text-ink-tertiary">Everfit Intelligence reads what you set up for each client and what they log.</p>
      </div>
    </PopupShell>
  );
}

/** Which popup the existing user's flow shows over the locked dashboard, if any. */
export function useExistingPopup(): 'intro' | 'steps' | 'sorting' | null {
  const { flow, screen } = useOnb();
  if (flow !== 'existing') return null;
  if (screen === 'intro') return 'intro';
  if (screen === 'sorting') return 'sorting';
  if (screen === 'services' || screen === 'checkins' || screen === 'review') return 'steps';
  return null;
}
