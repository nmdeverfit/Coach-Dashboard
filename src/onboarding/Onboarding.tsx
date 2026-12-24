import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TAGGING_V2 } from '../lib/flags';
import { useStore } from '../state/store';
import { BetaAgreement, Welcome } from './IntroScreens';
import { ReviewStep } from './ReviewStep';
import { SettingUp } from './SettingUp';
import { CheckinsStep, ServicesStep, SortingScreen } from './SetupSteps';
import { resetMarks, seedMarks } from './marks';
import {
  startClientTypeFlow,
  startEditFlow,
  startMarksFlow,
  startFlow,
  startNewClientsFlow,
  startV2ClientType,
  startV2Manage,
  startV2NewClients,
  startV2Refreshed,
  startV2Skipped,
  useOnb,
  type OnbFlow,
} from './state';
import { V2Building } from './v2/Build';
import { SetupPage } from './v2/Setup';

/** The current screen's body: a full page for the new user, a popup for the existing user. */
export function OnboardingScreen() {
  const { screen } = useOnb();
  const body: Record<string, ReactNode> = {
    beta: <BetaAgreement />,
    welcome: <Welcome />,
    services: <ServicesStep />,
    checkins: <CheckinsStep />,
    sorting: <SortingScreen />,
    review: <ReviewStep />,
    'setting-up': TAGGING_V2 ? <V2Building /> : <SettingUp />,
    pick: <SetupPage />,
  };
  return <>{body[screen] ?? null}</>;
}

/** The onboarding screens, full page beside the main sidebar, until the dashboard opens. */
export function Onboarding() {
  const { screen } = useOnb();
  return (
    <div className="h-full overflow-x-auto">
      <div key={screen} className="flex h-full min-w-[1280px] animate-fade-in">
        <Sidebar />
        <OnboardingScreen />
      </div>
    </div>
  );
}

type FlowKey = OnbFlow | 'edit' | 'ctype' | 'new1' | 'new3' | 'marks' | 'skipped' | 'refreshed';

const ALL_FLOWS: { key: FlowKey; title: string; sub: string; icon: ReactNode }[] = [
  { key: 'new', title: 'New user onboarding', sub: 'Beta agreement, Welcome, setup', icon: <Sparkles size={16} /> },
  { key: 'existing', title: 'Existing user', sub: 'Already on the dashboard: the setup in popups', icon: <UserCheck size={16} /> },
  { key: 'edit', title: 'Edit client types', sub: 'Already set up: Settings › Edit client types', icon: <UsersRound size={16} /> },
  {
    key: 'ctype',
    title: 'Edit client type - client details',
    sub: 'Already set up: Clint Jacobi’s client details',
    icon: <UsersRound size={16} />,
  },
  { key: 'new1', title: 'New client joins', sub: 'One client joined today, no type yet', icon: <UserPlus size={16} /> },
  { key: 'new3', title: 'New clients join', sub: 'Three clients joined today, no type yet', icon: <UserPlus size={16} /> },
  { key: 'marks', title: 'Snooze, Star to-do', sub: 'Already set up: one to-do starred, one snoozed', icon: <Star size={16} /> },
];

/** Client tagging v2's two sections in the Flows panel (the user's call, 24 Dec). */
const V2_SECTIONS: { key: 'first' | 'done'; title: string }[] = [
  { key: 'first', title: '1st time setup' },
  { key: 'done', title: 'Already set up' },
];

/**
 * Client tagging v2 (the user's call): each flow keeps its entry point and first screen, then follows the Client Types
 * v2 artifact's "Pick clients (23 Dec)" flows; no Snooze, Star to-do.
 */
const V2_FLOWS: { key: FlowKey; title: string; sub: string; icon: ReactNode; section?: 'first' | 'done' }[] = [
  {
    key: 'new',
    title: 'New user onboarding',
    sub: 'Beta agreement, Welcome, pick clients and check-ins',
    icon: <Sparkles size={16} />,
    section: 'first',
  },
  {
    key: 'existing',
    title: 'Existing user',
    sub: 'Intro popup, then pick clients and check-ins',
    icon: <UserCheck size={16} />,
    section: 'first',
  },
  {
    key: 'skipped',
    title: 'Coach skipped check-ins',
    sub: 'Clients picked, check-ins not set yet',
    icon: <Clock size={16} />,
    section: 'first',
  },
  {
    key: 'refreshed',
    title: 'Dashboard refreshed',
    sub: 'The end of the setup, without the build',
    icon: <RefreshCw size={16} />,
    section: 'first',
  },
  {
    key: 'edit',
    title: 'Manage clients',
    sub: 'Already set up: Settings › Manage clients',
    icon: <UsersRound size={16} />,
    section: 'done',
  },
  {
    key: 'ctype',
    title: 'Edit check-ins - client details',
    sub: 'Already set up: Clint Jacobi’s client details',
    icon: <UsersRound size={16} />,
    section: 'done',
  },
  {
    key: 'new1',
    title: '1 new client join',
    sub: 'One client joined today, not on the dashboard',
    icon: <UserPlus size={16} />,
    section: 'done',
  },
  {
    key: 'new3',
    title: 'More than 1 new clients',
    sub: 'Three clients joined today, not on the dashboard',
    icon: <UserPlus size={16} />,
    section: 'done',
  },
];

const FLOWS = TAGGING_V2 ? V2_FLOWS : ALL_FLOWS;

/**
 * The demo's flow picker (like the Clients Tagging artifact's What's changed panel): bottom left, collapsible, hidden
 * for screenshots with the eye or Alt + Shift + H.
 */
export function FlowsPanel() {
  const onb = useOnb();
  const { state, setView, setDashboardTab, selectTodo, selectClient, resetWeek, showToast } = useStore();
  // Folded to the Flows pill by default (the viewer's frame is narrower than 1440, where the open panel covers the page),
  // and folded again whenever the flow moves on.
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [onb.screen]);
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
  const go = (flow: FlowKey) => {
    setOpen(false);
    selectTodo(null);
    selectClient(null);
    if (state.weekOffset !== 0) resetWeek();
    // Both flows land on Today's Brief once the setup is done (the user's call).
    setView('brief');
    setDashboardTab('all');
    resetMarks();
    if (TAGGING_V2 && flow !== 'new' && flow !== 'existing') {
      if (flow === 'edit') startV2Manage();
      else if (flow === 'new1' || flow === 'new3') startV2NewClients(flow === 'new1' ? 1 : 3);
      else if (flow === 'skipped') startV2Skipped();
      else if (flow === 'refreshed') {
        startV2Refreshed();
        showToast('Your dashboard is ready. It covers 32 clients.');
      } else if (flow === 'ctype') {
        startV2ClientType();
        window.setTimeout(() => selectClient('clint-jacobi'), 50);
      }
      return;
    }
    if (flow === 'edit') startEditFlow();
    else if (flow === 'new1' || flow === 'new3') startNewClientsFlow(flow === 'new1' ? 1 : 3);
    else if (flow === 'ctype') {
      startClientTypeFlow();
      // Clint, as drawn (Figma 7452:410216); the panel opens once the dashboard has mounted.
      window.setTimeout(() => selectClient('clint-jacobi'), 50);
    } else if (flow === 'marks') {
      startMarksFlow();
      // Sam Rivera's form review starred, Leo Midgett's reminder snoozed (hover any row for both).
      seedMarks(
        ['t9'],
        state.todos.filter((t) => t.id === 't8'),
      );
    } else if (flow === 'new' || flow === 'existing') startFlow(flow);
  };
  if (hidden) {
    return (
      <div data-keep-open className="group fixed bottom-0 left-[64px] z-[45] flex size-14 items-end p-4">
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
  if (!open) {
    return (
      <div
        data-keep-open
        className="fixed bottom-4 left-[80px] z-[45] flex h-9 items-center rounded-xl bg-ink pr-1 text-white shadow-[0_8px_24px_rgba(32,35,83,0.28)]"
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
      data-keep-open
      aria-label="Flows"
      className="fixed bottom-4 left-[80px] z-[45] flex w-[340px] animate-pop-in flex-col rounded-xl bg-white text-ink shadow-[0_0_2px_rgba(176,186,200,0.9),0_12px_40px_rgba(32,35,83,0.25)]"
    >
      <header className="flex items-start gap-3 border-b border-line px-4 pb-3 pt-4">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-[16px] font-bold leading-[1.4]">
            {TAGGING_V2 ? 'Client tagging v2' : 'Client tagging'}
            <span className="rounded bg-surface-secondary px-1.5 text-[12px] font-semibold tabular-nums text-ink-tertiary">
              {FLOWS.length}
            </span>
          </h2>
          {!TAGGING_V2 && (
            <p className="mt-0.5 text-[12px] leading-[1.5] text-ink-secondary">Pick a flow; it starts from its first screen.</p>
          )}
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
      {/* Client tagging v2 splits the flows into 1st time setup and Already set up (the user's call, 24 Dec). */}
      {(TAGGING_V2 ? V2_SECTIONS : [null]).map((sec) => (
        <div key={sec?.key ?? 'all'} className={sec ? 'pt-2.5 [&+&]:border-t [&+&]:border-line' : ''}>
          {sec && (
            <h3 className="px-4 text-[12px] font-semibold leading-[1.5] text-ink-secondary">{sec.title}</h3>
          )}
          <ol className="flex flex-col divide-y divide-line px-4">
            {FLOWS.filter((f) => !sec || ('section' in f && f.section === sec.key)).map((f) => {
              const active =
                f.key === 'edit'
                  ? onb.editFlow
                  : f.key === 'ctype'
                    ? onb.clientTypeFlow
                    : f.key === 'marks'
                      ? onb.marksFlow
                      : f.key === 'skipped' || f.key === 'refreshed'
                        ? onb.v2Flow === f.key
                        : f.key === 'new1' || f.key === 'new3'
                          ? onb.newFlow === f.key
                          : onb.flow === f.key &&
                            !onb.editFlow &&
                            !onb.newFlow &&
                            !onb.clientTypeFlow &&
                            !onb.marksFlow &&
                            !onb.v2Flow &&
                            onb.screen !== 'done';
              return (
                <li key={f.key} className={`flex items-center gap-2.5 ${TAGGING_V2 ? 'py-2' : 'py-2.5'}`}>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">{f.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold leading-[1.5]">{f.title}</span>
                    {/* Client tagging v2 lists the flows by name alone (the user's call, 24 Dec). */}
                    {!TAGGING_V2 && <span className="block text-[12px] leading-[1.5] text-ink-secondary">{f.sub}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => go(f.key)}
                    className="flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[12px] font-semibold text-brand hover:bg-brand/10"
                  >
                    {active ? (
                      <>
                        Restart
                        <RotateCcw size={13} aria-hidden />
                      </>
                    ) : (
                      <>
                        View
                        <ArrowUpRight size={14} aria-hidden />
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </section>
  );
}
