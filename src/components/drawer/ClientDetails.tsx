import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import iconCircleCheck from '../../assets/figma/icon-circle-check-fill.svg';
import iconMore from '../../assets/figma/icon-more.svg';
import iconClose from '../../assets/figma/icon-close.svg';
import iconChevronLeft from '../../assets/figma/icon-chevron-left.svg';
import iconExternal from '../../assets/figma/icon-external.svg';
import iconMessage from '../../assets/figma/icon-message-dots.svg';
import { DEMO_TODAY } from '../../data/mock';
import { getProfile } from '../../data/profiles';
import type { Client } from '../../data/types';
import { buildClientAssessment } from '../../lib/client';
import { getClient, useStore } from '../../state/store';
import { Avatar } from '../Avatar';
import { ClientActions, MORE_ACTIONS_TOAST } from '../ClientActions';
import { reducedMotion } from '../ClientListParts';
import { TAGGING_ONBOARDING, TAGGING_V2 } from '../../lib/flags';
import { isTracked, useOnb } from '../../onboarding/state';
import { CheckinsControl } from '../../onboarding/v2/Checkins';
import { ClientTypeControl } from '../../onboarding/ClientType';
import { StatusChip } from '../StatusChip';
import { Tooltip } from '../Tooltip';
import { AiAssessment } from './AiAssessment';
import { BookingTab, ClientTabs, type ClientTabKey } from './ClientTabs';
import { DrawerAside, useCloseOnOutside, useDrawerPresence } from './DrawerShell';
import { DraftWithAiButton, FooterButton, SendMessageButton } from './PanelParts';
import { StatusFeedback } from './StatusFeedback';

/** The panel's slide-in (`animate-drawer-in`, 280 ms) finishes before the scroll to a tab starts. */
const SLIDE_IN_MS = 300;
/** Room under the header for the pinned assessment, which covers the top of the scroller once it has scrolled past. */
const PINNED_CARD_ROOM = 124;

/**
 * Avatar, name, status and the four quick actions of the client detail page (Figma 5671:141948). Booking details
 * (`booking`) keeps the avatar and name only, with Send message as a labelled button (the user's call).
 */
function ClientTitle({
  client,
  actions,
  booking,
  untracked = false,
}: {
  client: Client;
  actions?: RefObject<HTMLDivElement>;
  booking?: boolean;
  /** Client tagging v2: not on the dashboard, so no status and only Send message (the user's call, 24 Dec). */
  untracked?: boolean;
}) {
  const { showToast, openInbox } = useStore();
  return (
    <div className="flex items-center gap-4 px-[30px] py-5">
      <Avatar name={client.name} src={client.avatar} size={44} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <h2 className="truncate text-[18px] font-bold leading-[1.5] text-ink">{client.name}</h2>
          {/* The client profile is not in the demo, so the icon toasts. */}
          <button
            type="button"
            aria-label="Open client profile"
            onClick={() => showToast(`${client.firstName}’s client profile opens in a new tab`)}
            className="group/tip relative flex size-5 shrink-0 items-center justify-center rounded"
          >
            {/* Only the icon dims on hover; dimming the button would fade its tooltip too. */}
            <img src={iconExternal} alt="" width={20} height={20} className="group-hover/tip:opacity-70" />
            <Tooltip label="Open client profile" below />
          </button>
        </div>
        {!booking && (
          <div className="flex items-center gap-3">
            {!untracked && (
              <p className="flex items-center gap-1 text-[13px] leading-normal text-ink-tertiary">
                Status: <StatusChip status={client.status} />
              </p>
            )}
            {/* The onboarding artifact: the client's type, changeable here (Figma 7452:410216). */}
            {/* Client tagging v2: the client's check-ins instead (the Client Types v2 artifact's). */}
            {TAGGING_V2 ? <CheckinsControl client={client} /> : TAGGING_ONBOARDING && <ClientTypeControl client={client} />}
          </div>
        )}
      </div>
      {booking ? (
        // The 32 px outline button of the panels' title rows (Session details' View calendar), icon + label.
        <button
          type="button"
          onClick={() => openInbox(client.id)}
          className="flex h-8 shrink-0 items-center gap-2 rounded border border-line-light bg-white px-4 text-[13px] font-semibold leading-5 tracking-[-0.26px] text-ink hover:bg-surface-secondary"
        >
          <img src={iconMessage} alt="" width={16.2} height={16.2} />
          Send message
        </button>
      ) : (
        <div ref={actions}>
          <ClientActions client={client} where="panel" untracked={untracked} />
        </div>
      )}
    </div>
  );
}

/** True once `target` has scrolled up out of its `[data-panel-scroll]` area. */
function useScrolledPast(target: RefObject<HTMLElement>) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = target.current;
    const root = el?.closest<HTMLElement>('[data-panel-scroll]');
    if (!el || !root) return;
    const watch = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)), { root });
    watch.observe(el);
    return () => watch.disconnect();
  }, [target]);
  return past;
}

/**
 * The quick actions again, labelled, in a footer pinned to the panel's bottom once the title row's icons have
 * scrolled away (no frame; the to-do panel's footer buttons). Mark as reviewed is the primary, as on Check-in;
 * More stays an icon, last.
 */
function ClientFooter({ client, untracked = false }: { client: Client; untracked?: boolean }) {
  const { state, reviewClient, showToast } = useStore();
  const reviewed = Boolean(state.reviewed[client.id]);
  // Client tagging v2's Not tracked client: Send message alone.
  if (untracked)
    return (
      <footer className="flex shrink-0 animate-footer-in items-center justify-end gap-2 border-t border-line bg-white px-[30px] pb-5 pt-4 shadow-footer">
        <SendMessageButton clientId={client.id} />
      </footer>
    );
  return (
    <footer className="flex shrink-0 animate-footer-in items-center justify-end gap-2 border-t border-line bg-white px-[30px] pb-5 pt-4 shadow-footer">
      <FooterButton
        variant="primary"
        icon={<img src={iconCircleCheck} alt="" width={16} height={16} />}
        label={reviewed ? 'Reviewed' : 'Mark as reviewed'}
        disabled={reviewed}
        onClick={() => reviewClient(client.id)}
      />
      <DraftWithAiButton clientId={client.id} />
      <SendMessageButton clientId={client.id} />
      {/* More stays an icon: a 40 px square, the footer buttons' height, with the title row's tooltip. */}
      <button
        type="button"
        aria-label="More"
        onClick={() => showToast(MORE_ACTIONS_TOAST)}
        className="group/tip relative flex size-10 shrink-0 items-center justify-center rounded-lg border border-line-light bg-white hover:bg-surface-secondary"
      >
        <img src={iconMore} alt="" width={16} height={16} />
        <Tooltip label="More" />
      </button>
    </footer>
  );
}

/**
 * The client detail page in the panel's slot: the Check-in panel's layout with a CLIENT DETAILS title and no
 * footer. Opened from a group card, or from a to-do panel's name link (then ‹ returns to the to-do, AC1.11).
 */
export function ClientDetailsPanel({
  client,
  onClose,
  onBack,
  initialTab,
}: {
  client: Client;
  onClose: () => void;
  onBack?: () => void;
  initialTab?: ClientTabKey | null;
}) {
  const { openOlly } = useStore();
  const profile = getProfile(client.id);
  const assessment = buildClientAssessment(client, profile, DEMO_TODAY);
  const actions = useRef<HTMLDivElement>(null);
  const footer = useScrolledPast(actions);
  const scroller = useRef<HTMLDivElement>(null);
  const onb = TAGGING_V2 ? useOnb() : null;
  const tracked = !onb || isTracked(client.id, onb);

  // Opened on a tab (a Session details panel's client line opens Booking): once the panel has slid in,
  // scroll the tabs up to just under the pinned assessment, so the tab's first card (Sessions) is in view.
  useEffect(() => {
    if (!initialTab) return;
    const timer = window.setTimeout(() => {
      const root = scroller.current;
      const tabs = root?.querySelector<HTMLElement>('[role="tablist"][aria-label="Client data"]');
      if (!root || !tabs) return;
      const top = tabs.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
      root.scrollTo({ top: Math.max(0, top - PINNED_CARD_ROOM), behavior: reducedMotion() ? 'auto' : 'smooth' });
    }, SLIDE_IN_MS);
    return () => window.clearTimeout(timer);
  }, [client.id, initialTab]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5 pb-2.5 pt-[15px]">
        {onBack ? (
          <button type="button" onClick={onBack} className="-ml-1.5 flex items-center gap-0.5 text-[13px] font-semibold leading-[1.5] text-ink-secondary hover:text-ink">
            <img src={iconChevronLeft} alt="" width={24} height={24} />
            CLIENT DETAILS
          </button>
        ) : (
          <p className="text-[13px] font-semibold leading-[1.5] text-ink-secondary">CLIENT DETAILS</p>
        )}
        <button type="button" aria-label="Close client details" onClick={onClose} className="relative size-5 overflow-hidden rounded hover:opacity-70">
          <img src={iconClose} alt="" className="absolute left-1/2 top-1/2 size-6 max-w-none -translate-x-1/2 -translate-y-1/2" />
        </button>
      </header>
      <div key={client.id} ref={scroller} data-panel-scroll className="flex-1 overflow-y-auto">
        <ClientTitle client={client} actions={actions} untracked={TAGGING_V2 && !tracked} />
        {/* Client tagging v2: a client the dashboard does not run for has no AI assessment. */}
        {(!TAGGING_V2 || tracked) && (
          <div className="flex flex-col gap-2 px-[30px] pb-[30px]">
            <AiAssessment
              client={client}
              assessment={assessment}
              onTellMeMore={() => openOlly(client.id, { mode: 'tell', assessment })}
            />
            <StatusFeedback client={client} />
          </div>
        )}
        <ClientTabs client={client} profile={profile} initialTab={initialTab} withTranscript withTabActions />
      </div>
      {footer && <ClientFooter client={client} untracked={TAGGING_V2 && !tracked} />}
    </div>
  );
}

/**
 * Booking details: what the client list's Booking tab opens (the user's call). The client detail page cut down to
 * the booking: BOOKING DETAILS, avatar + name + profile link, a labelled Send message, then the Booking tab's
 * Sessions and Session credits cards. No status, assessment, feedback, other tabs or quick actions.
 */
function BookingDetailsPanel({ client, onClose }: { client: Client; onClose: () => void }) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5 pb-2.5 pt-[15px]">
        <p className="text-[13px] font-semibold leading-[1.5] text-ink-secondary">BOOKING DETAILS</p>
        <button type="button" aria-label="Close booking details" onClick={onClose} className="relative size-5 overflow-hidden rounded hover:opacity-70">
          <img src={iconClose} alt="" className="absolute left-1/2 top-1/2 size-6 max-w-none -translate-x-1/2 -translate-y-1/2" />
        </button>
      </header>
      <div key={client.id} data-panel-scroll className="flex-1 overflow-y-auto">
        <ClientTitle client={client} booking />
        <div className="px-[30px] pb-[30px]">
          <BookingTab client={client} />
        </div>
      </div>
    </div>
  );
}

/** The client detail panel opened from a group card in the right rail, or Booking details from the list's Booking tab. */
export function ClientDrawer() {
  const { state, selectClient } = useStore();
  const { shown, closing } = useDrawerPresence(state.selectedClientId);
  const close = useCallback(() => selectClient(null), [selectClient]);
  useCloseOnOutside(Boolean(state.selectedClientId), close);
  if (!shown) return null;
  return (
    <DrawerAside label={state.selectedClientBooking ? 'Booking details' : 'Client details'} closing={closing}>
      {state.selectedClientBooking ? (
        <BookingDetailsPanel client={getClient(shown)} onClose={close} />
      ) : (
        <ClientDetailsPanel client={getClient(shown)} onClose={close} initialTab={state.selectedClientTab} />
      )}
    </DrawerAside>
  );
}
