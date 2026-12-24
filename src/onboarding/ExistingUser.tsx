import { useEffect, type ReactNode } from 'react';
import closeCircle from '../assets/figma/onb/close-circle.svg';
import introCheck from '../assets/figma/onb/v2-intro-check.svg';
import { TAGGING_V2 } from '../lib/flags';
import { setOnb, useOnb } from './state';

/** The intro popup's banner: the "Set up your dashboard" motion, served next to the page like the other videos. */
// Client tagging v2 plays its own export of the motion (schedules for badges, Check-in Dashboard on the laptop; the user's
// file of 24 Dec, re-encoded silent); the onboarding artifact keeps the client-types one.
const SETUP_VIDEO = TAGGING_V2 ? 'media/setup-intro-v2.mp4' : 'media/setup-intro.mp4';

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
      if (e.key === 'Escape' && !document.querySelector('[role=menu], [role=alertdialog], .lg-scrim')) onClose();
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

/**
 * Intro - Setup dashboard (Figma `7412:300782`): the existing user's first screen, over Today's Brief. The motion on
 * top, then why and Start. It has no close: the dashboard stays out of reach until the setup is done (the user's call).
 */
export function IntroPopup() {
  return (
    <PopupShell
      width={748}
      label="Make your dashboard fit how you coach"
      // v2 keeps the clipping inside, so the system's round × at the corner (as on every other popup) is not cut off.
      className={TAGGING_V2 ? 'rounded-2xl' : 'overflow-hidden rounded-2xl'}
      // Client tagging v2 (the user's call, 24 Dec): the intro can be closed (round ×, Esc); the brief then shows the
      // set-up banner at the top of the to-dos (`SetupBanner`) until the setup is done.
      onClose={TAGGING_V2 ? () => setOnb({ screen: 'done', setupLater: true }) : undefined}
    >
      <div className="flex flex-col overflow-hidden rounded-2xl">
        <video
          src={SETUP_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
          className="block h-[240px] w-[748px] shrink-0 bg-[#0b55da] object-cover"
        />
        <div className="flex flex-col items-center gap-5 pb-[30px]">
          {TAGGING_V2 ? (
            <V2IntroCopy />
          ) : (
            <div className="flex flex-col items-center gap-3 px-16 pb-5 pt-[30px] text-center leading-[1.5] tracking-[-0.02em]">
              <h2 className="w-[488px] text-[24px] font-bold text-ink">Make your dashboard fit how you coach</h2>
              <p className="w-[517px] text-[14px] text-ink-tertiary">
                Tell us what you coach and how often you check in. We'll sort your clients for you to review, and you'll only get to-dos
                that fit each client. Nothing you've done is lost.
              </p>
            </div>
          )}
          <button
            type="button"
            autoFocus
            // Client tagging v2: the Client Types v2 artifact's Pick clients next.
            onClick={() => setOnb({ screen: TAGGING_V2 ? 'pick' : 'services' })}
            className="flex h-12 w-[200px] items-center justify-center rounded-lg bg-brand text-[16px] font-semibold leading-[1.5] tracking-[-0.32px] text-white shadow-[inset_0_0_8px_rgba(255,255,255,0.6)] hover:bg-brand/90"
          >
            {TAGGING_V2 ? 'Choose clients' : 'Start'}
          </button>
        </div>
      </div>
    </PopupShell>
  );
}

/**
 * Client tagging v2's intro copy (Figma `7494:421416`, the user's call, 24 Dec): a left-aligned title and three check
 * lines (the 24 px brand check on a pale circle), above the popup's Choose clients button.
 */
function V2IntroCopy() {
  const lines: ReactNode[] = [
    'Your dashboard now runs only for the clients you pick.',
    'For those clients, nothing you’ve done is lost: completed to-dos, reviews and statuses you changed all stay.',
    <>
      Clients you don’t pick move to Not tracked, with no status, AI assessment or to-dos. You can add them back any time in{' '}
      <b className="font-semibold">Dashboard Settings.</b>
    </>,
  ];
  return (
    <div className="flex w-full flex-col gap-3 px-10 pb-5 pt-[30px]">
      <h2 className="mb-2 text-[24px] font-bold leading-[1.5] tracking-[-0.02em] text-ink">Choose which clients your dashboard covers</h2>
      {lines.map((line, i) => (
        <div key={i} className="flex items-start gap-3">
          <img src={introCheck} alt="" width={24} height={24} className="shrink-0" />
          <p className="m-0 min-w-0 flex-1 text-[14px] leading-[1.5] text-ink">{line}</p>
        </div>
      ))}
    </div>
  );
}

/** Existing user: closing a setup step goes back to the intro popup; the answers so far are kept. */
export const closeSetup = () =>
  setOnb((s) =>
    // Redoing the setup from Edit client types: closing it keeps the types the coach had, back on the dashboard.
    s.redo ? { ...s.redo, screen: 'done', redo: null, reviewIndex: 0 } : { screen: 'intro' },
  );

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
      <video
        src="media/sorting-loop.mp4"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden
        className="block h-[240px] w-[748px] shrink-0 bg-[#0b55da] object-cover"
      />
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 px-16 pb-[50px] pt-[30px] text-center leading-[1.5] tracking-[-0.02em]"
      >
        <h2 className="text-[24px] font-bold text-ink">
          Sorting your clients
          <LoadingDots />
        </h2>
        <p className="text-[14px] text-ink-tertiary">Everfit Intelligence reads what you set up for each client and what they log.</p>
      </div>
    </PopupShell>
  );
}

/** Which popup the existing user's flow shows over the dashboard, if any. */
export function useExistingPopup(): 'intro' | 'steps' | 'sorting' | null {
  const { flow, screen } = useOnb();
  if (flow !== 'existing') return null;
  if (screen === 'intro') return 'intro';
  if (screen === 'sorting') return 'sorting';
  if (screen === 'services' || screen === 'checkins' || screen === 'review' || screen === 'pick') return 'steps';
  return null;
}
