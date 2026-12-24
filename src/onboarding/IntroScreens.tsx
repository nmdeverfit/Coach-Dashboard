import checkWhite from '../assets/figma/onb/check-white.svg';
import welcomeBanner from '../assets/figma/onb/welcome-banner.jpg';
import welcomeBannerSquare from '../assets/figma/onb/welcome-banner-square.jpg';
import welcomeList from '../assets/figma/onb/welcome-list.svg';
import welcomeSidebar from '../assets/figma/onb/welcome-sidebar.svg';
import welcomeSignal from '../assets/figma/onb/welcome-signal.svg';
import welcomeSparkle from '../assets/figma/onb/welcome-sparkle.svg';
import { AppHeader } from './parts';
import { TAGGING_V2 } from '../lib/flags';
import { useStore } from '../state/store';
import { PopupShell } from './ExistingUser';
import { getOnb, setOnb, useOnb } from './state';

/** The product video, served next to the page (`public/media`): too large to inline in the single-file build. */
const INTRO_VIDEO = 'media/cid-intro.mp4';

/** Beta agreement (Figma `7321:288057`): Join Now stays disabled until the box is ticked. */
export function BetaAgreement() {
  const { agreed } = useOnb();
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <AppHeader />
      <div className="min-h-0 flex-1 overflow-y-auto bg-white shadow-column">
        <div className="flex justify-center px-[60px] py-5">
          <video
            src={INTRO_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            controls
            className="block h-[337.5px] w-[600px] rounded-2xl bg-[#0b55da] object-cover"
            aria-label="Check-in Dashboard, a tour of the new design"
          />
        </div>
        <div className="mx-auto flex w-[600px] flex-col gap-3 pb-5 pt-2.5 text-[14px] leading-[1.5] tracking-[-0.28px] text-ink">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="text-[20px] font-bold leading-[1.5] tracking-[-0.4px]">Welcome To Everfit’s Check-in Dashboard Beta Program!</h2>
              <p>You've been selected as one of our early users to access Everfit's Check-in Dashboard.</p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <p className="font-bold">Check-in Dashboard helps you:</p>
                <ul className="list-disc pl-[21px]">
                  <li>Spot at-risk clients instantly before they fall behind on training or nutrition.</li>
                  <li>Track your weekly check-in workflow and know exactly who still needs a follow-up.</li>
                  <li>Review all client signals such as training, nutrition, forms, and habits, in one place, without switching tabs.</li>
                </ul>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">By joining the Beta program, you acknowledge that:</p>
                <ul className="list-disc pl-[21px]">
                  <li>
                    This feature is in beta and subject to ongoing development, and that Everfit reserves the right to modify or update its
                    functionality.
                  </li>
                </ul>
              </div>
              <label className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" checked={agreed} onChange={(e) => setOnb({ agreed: e.target.checked })} className="peer sr-only" />
                <span
                  aria-hidden
                  className={`flex size-5 shrink-0 items-center justify-center rounded border peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 ${
                    agreed ? 'border-brand bg-brand' : 'border-[#c3c5cb] bg-white'
                  }`}
                >
                  {agreed && <img src={checkWhite} alt="" width={12} height={12} />}
                </span>
                <span className="text-[#4a4d56]">
                  I agree to join the Beta Program and accept{' '}
                  <a href="#" onClick={(e) => e.preventDefault()} className="font-semibold text-brand hover:underline">
                    Everfit’s Terms of Service and
                    <br />
                    Privacy Policy.
                  </a>
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-center pt-2.5">
            <button
              type="button"
              disabled={!agreed}
              // Client tagging v2: the setup right after the Beta agreement; Welcome comes once it is built (the user's call).
              onClick={() => setOnb({ screen: TAGGING_V2 ? 'pick' : 'welcome' })}
              className="flex h-9 w-40 items-center justify-center rounded-[5px] bg-brand text-[13px] font-semibold leading-[1.5] text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:bg-[#eaeef1] disabled:text-dark"
            >
              Join Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    title: 'Today’s Brief',
    text: 'Every morning we read your whole roster and hand you a short list: who needs you today, what to do, and why.',
    icon: (
      <span className="absolute inset-[15%_10.01%_15%_10%]">
        <span className="absolute inset-[-5.71%_-5%_0_-5%]">
          <img src={welcomeList} alt="" className="block size-full max-w-none" />
        </span>
      </span>
    ),
  },
  {
    title: 'Client status analysis using multi-signals',
    text: 'Training, nutrition, check-in answers, your notes, app activity. All in one status that explains itself.',
    icon: <img src={welcomeSignal} alt="" className="absolute left-1/2 top-1/2 size-4 max-w-none -translate-x-1/2 -translate-y-1/2" />,
  },
  {
    title: 'Everything else, one click away',
    text: 'Groups and highlights sit on the right. Click through for your full client list. The table you know, now with reasoning beside every status.',
    icon: (
      <span className="absolute inset-[15%_10%]">
        <img src={welcomeSidebar} alt="" className="absolute inset-0 block size-full max-w-none" />
      </span>
    ),
  },
];

/** The three features, in their grey box (`lead` adds the "A new, AI-powered…" line on top, as in the popup). */
/** "A new, AI-powered Check-in Dashboard that gives you:", the sparkle first and "AI-powered" in the Olly gradient. */
function AiLead({ className }: { className: string }) {
  return (
    <p className={`flex items-center gap-2 font-semibold leading-[1.5] ${className}`}>
      <img src={welcomeSparkle} alt="" width={14} height={14} />
      <span>
        A new,{' '}
        <span className="bg-[linear-gradient(26deg,#f2617d_-64.5%,#8f51d6_7.5%,#0071fd_42.5%)] bg-clip-text text-transparent">AI-powered</span>{' '}
        Check-in Dashboard that gives you:
      </span>
    </p>
  );
}

function FeatureList({ lead }: { lead?: boolean }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-[#f6f7fc] p-4">
      {lead && <AiLead className="text-[13px] tracking-[-0.26px] text-ink/80" />}
      <ul className="flex flex-col gap-4">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex items-start gap-3">
            <span className="relative flex size-[30px] shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_1px_5px_rgba(0,0,0,0.1),inset_0_0_8px_rgba(255,255,255,0.3)]">
              <span className="relative size-5 overflow-hidden">{f.icon}</span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[14px] font-bold leading-[1.5] tracking-[-0.28px] text-ink">{f.title}</span>
              <span className="text-[13px] leading-[1.5] tracking-[-0.26px] text-ink/80">{f.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Welcome's heading and its three features, on the Welcome page. */
function WelcomeIntro() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-3">
        <h2 className="text-[24px] font-bold leading-[1.5] tracking-[-0.48px] text-ink">
          Less time working out who needs attention.
          <br />
          More time coaching them.
        </h2>
        <p className="flex items-center gap-2 text-[14px] font-semibold leading-[1.5] tracking-[-0.28px] text-ink">
          <img src={welcomeSparkle} alt="" width={16} height={16} />
          <span>
            A new,{' '}
            <span className="bg-[linear-gradient(26deg,#f2617d_-64.5%,#8f51d6_7.5%,#0071fd_42.5%)] bg-clip-text text-transparent">AI-powered</span>{' '}
            Check-in Dashboard that gives you:
          </span>
        </p>
      </div>
      <FeatureList />
    </div>
  );
}

const welcomeButton = 'flex h-9 items-center justify-center rounded-[5px] bg-brand px-10 text-[13px] font-semibold leading-[1.5] text-white hover:bg-brand/90';

/** Welcome to CID (Figma `7322:289201`): the Early Access banner, three features, Set up your dashboard. */
export function Welcome() {
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <AppHeader />
      <div className="min-h-0 flex-1 overflow-y-auto bg-white shadow-column">
        <div className="flex justify-center px-5 py-5">
          {/* The banner is one composed illustration (gradient, title and a laptop with the dashboard), exported from the frame. */}
          <img src={welcomeBanner} alt="Early Access: Check-in Dashboard" width={838} height={240} className="block h-[240px] w-[838px] rounded-2xl" />
        </div>
        <div className="mx-auto flex w-[736px] flex-col items-center gap-3 pb-10 pt-5">
          <WelcomeIntro />
          <div className="flex justify-center pt-2.5">
            <button type="button" onClick={() => setOnb({ screen: 'services' })} className={welcomeButton}>
              Set up your dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Client tagging v2's Welcome (the user's call, 24 Dec): a 720 px popup over the dashboard once the setup is built, the
 * Welcome page's banner and features. Explore now, Dashboard Tour, ×, or Esc closes it; then the ready toast shows.
 */
export function WelcomePopup() {
  const { showToast } = useStore();
  const close = () => {
    const n = Object.keys(getOnb().sched ?? {}).length;
    setOnb({ welcomePopup: false, refreshedAt: Date.now() });
    showToast(`Your dashboard is ready. It covers ${n} client${n === 1 ? '' : 's'}.`);
  };
  return (
    <PopupShell width={720} label="Welcome to the Check-in Dashboard" onClose={close} className="rounded-2xl">
      {/* The rounding and the scroll sit inside, so the round × at the corner is not clipped. */}
      <div className="min-h-0 overflow-y-auto rounded-2xl">
        {/* The banner cropped past its own rounded corners, so it meets the popup's edges (the user's call, 24 Dec). */}
        <img src={welcomeBannerSquare} alt="Early Access: Check-in Dashboard" width={720} height={206} className="block h-[206px] w-[720px] object-cover" />
        <div className="flex flex-col items-center gap-3 px-8 pb-8 pt-6">
          {/* The popup's own title (the user's call), the page's tagline under it, and the "A new, AI-powered…" line
              moved into the features box, a step down. */}
          <div className="flex w-full flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="text-[24px] font-bold leading-[1.4] tracking-[-0.48px] text-ink">Welcome to Check-in Dashboard</h2>
              {/* The tagline is gone (the user's call, 24 Dec); the "A new, AI-powered…" line takes its place, over the box. */}
              <AiLead className="text-[15px] tracking-[-0.3px] text-ink-tertiary" />
            </div>
            <FeatureList />
          </div>
          {/* Two buttons (the user's call, 24 Dec): Dashboard Tour (outline; the tour is not in the demo, so it closes the
              popup and says so) and Explore now. */}
          <div className="flex justify-center gap-3 pt-2.5">
            <button
              type="button"
              onClick={() => {
                close();
                showToast('Dashboard Tour is coming in a later build');
              }}
              className="flex h-9 items-center justify-center rounded-[5px] border border-line-light bg-white px-6 text-[13px] font-semibold leading-[1.5] text-ink hover:bg-surface-secondary"
            >
              Dashboard Tour
            </button>
            <button type="button" autoFocus onClick={close} className={welcomeButton}>
              Explore now
            </button>
          </div>
        </div>
      </div>
    </PopupShell>
  );
}
