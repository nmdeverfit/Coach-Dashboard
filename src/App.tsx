import { EditTypesPopup } from './onboarding/EditTypes';
import { NewClientsPopup } from './onboarding/NewClients';
import { NotificationsPanel } from './onboarding/Notifications';
import { StickyColumn } from './onboarding/StickyColumn';
import { useEffect, type ReactNode } from 'react';
import { DashboardView } from './components/DashboardView';
import { CustomizeCards } from './components/CustomizeCards';
import { ClientDrawer } from './components/drawer/ClientDetails';
import { ComparePage } from './components/drawer/ComparePage';
import { SessionDrawer } from './components/drawer/SessionDetails';
import { TodoDrawer } from './components/drawer/TodoDrawer';
import { Header } from './components/Header';
import { RightRail } from './components/RightRail';
import { Sidebar } from './components/Sidebar';
import { SidePanel } from './components/side/SidePanel';
import { TodayBrief } from './components/TodayBrief';
import { Toast } from './components/Toast';
import { FORMS_FLOWS, STAR_SNOOZE, TAGGING_ONBOARDING, TAGGING_V2 } from './lib/flags';
import { WhatsNewLayer } from './whatsnew/WhatsNew';
import { NewClientsDialog, ManageDialog } from './onboarding/v2/Manage';
import { V2Styles } from './onboarding/v2/parts';
import { CheckinsDialog } from './onboarding/v2/Setup';
import { WelcomePopup } from './onboarding/IntroScreens';
import { IntroPopup, useExistingPopup } from './onboarding/ExistingUser';
import { FlowsPanel, Onboarding, OnboardingScreen } from './onboarding/Onboarding';
import { isLocked, useOnb } from './onboarding/state';
import { sideIsSidebar, useStore } from './state/store';

const SLIDE_MS = 420;

/** One view on the slide track; off-screen it sits at `offset` and is hidden once the slide ends. */
function ViewLayer({ active, offset, children }: { active: boolean; offset: string; children: ReactNode }) {
  return (
    <div
      aria-hidden={!active}
      data-view-layer={active ? 'active' : 'inactive'}
      className="absolute inset-0 overflow-y-auto"
      style={{
        transform: active ? 'translateX(0)' : `translateX(${offset})`,
        visibility: active ? 'visible' : 'hidden',
        transition: `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1), visibility 0s linear ${active ? 0 : SLIDE_MS}ms`,
      }}
    >
      {children}
    </div>
  );
}

/** Web-only layout designed at 1440 × 900; narrower windows scroll sideways inside the shell. */
export default function App() {
  return TAGGING_ONBOARDING ? <OnboardingApp /> : <DashboardApp />;
}

/** The Client tagging onboarding artifact: the setup flow first, then the dashboard, with the flow picker on top. */
function OnboardingApp() {
  const onb = useOnb();
  const popup = useExistingPopup();
  // v2: saving new clients dims the brief and the rail for a moment (the reference's lg-refreshing).
  useEffect(() => {
    if (!TAGGING_V2) return;
    document.body.classList.toggle('lg-refreshing', onb.refreshing);
  }, [onb.refreshing]);
  return (
    <>
      {TAGGING_V2 && <V2Styles />}
      {onb.screen === 'done' || isLocked(onb) ? (
        // Existing user: the dashboard behind, with the intro or a setup step as a popup over it.
        <>
          <DashboardApp />
          {popup === 'intro' ? <IntroPopup /> : popup ? <OnboardingScreen /> : null}
          {TAGGING_V2 && onb.screen === 'done' && (onb.v2Dialog === 'manage' || onb.v2Dialog === 'manage-add') && <ManageDialog />}
          {TAGGING_V2 && onb.screen === 'done' && onb.v2Dialog === 'checkins' && <CheckinsDialog />}
          {TAGGING_V2 && onb.screen === 'done' && onb.v2Dialog === 'review-new' && <NewClientsDialog />}
          {TAGGING_V2 && onb.screen === 'done' && onb.welcomePopup && <WelcomePopup />}
          {onb.screen === 'done' && onb.editTypes && <EditTypesPopup />}
          {onb.screen === 'done' && onb.newClientsOpen && <NewClientsPopup />}
          {onb.notifOpen && <NotificationsPanel />}
        </>
      ) : (
        <>
          <Onboarding />
          <Toast />
        </>
      )}
      {/* The Star & Snooze artifact has one state to show, so no flow picker. */}
      {!STAR_SNOOZE && <FlowsPanel />}
    </>
  );
}

function DashboardApp() {
  const { state } = useStore();
  return (
    <div className="h-full overflow-x-auto">
      {/* While the middle column is a sidebar (opened from a Client highlight) the page gives it 360 px on the right
          and the brief reflows into the rest. */}
      <div className={`flex h-full min-w-[1280px] transition-[padding] duration-300 ${sideIsSidebar(state) ? 'pr-[360px]' : ''}`}>
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col">
          <Header />
          {/* Both views stay mounted side by side and slide as one track: the Dashboard comes in from the right, the
              brief from the left. The header stays put. Each view keeps its own scroll and state. */}
          <div className="relative flex-1 overflow-hidden">
            <ViewLayer active={state.view === 'brief'} offset="-100%">
              {state.weekOffset === 0 ? (
                // With the highlights' sidebar open the rail narrows to the AI panel's 360 px and the brief takes the rest
                // (the user's call).
                // The onboarding artifact (the user's call): the brief takes two thirds and the rail a third, its group
                // cards in one column; once the brief's end is in view it stays put and only the rail scrolls on.
                <div
                  className={`grid min-h-full ${
                    sideIsSidebar(state)
                      ? 'grid-cols-[minmax(0,1fr)_360px]'
                      : TAGGING_ONBOARDING
                        ? 'grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'
                        : 'grid-cols-2'
                  }`}
                >
                  {TAGGING_ONBOARDING && !sideIsSidebar(state) ? (
                    <StickyColumn className="z-[1] bg-white shadow-column">
                      <TodayBrief />
                    </StickyColumn>
                  ) : (
                    <div className="relative z-[1] bg-white shadow-column">
                      <TodayBrief />
                    </div>
                  )}
                  <RightRail narrow={TAGGING_ONBOARDING} />
                </div>
              ) : (
                // A past week has no to-do list (BL AC10.6): the group cards and highlights take the full width.
                <div className="min-h-full">
                  <RightRail wide />
                </div>
              )}
            </ViewLayer>
            <ViewLayer active={state.view === 'dashboard'} offset="100%">
              <DashboardView />
            </ViewLayer>
          </div>
        </main>
      </div>
      <TodoDrawer />
      <ClientDrawer />
      <SessionDrawer />
      <SidePanel />
      <ComparePage />
      {state.customize && <CustomizeCards initialTab={state.customize} />}
      {FORMS_FLOWS && <WhatsNewLayer />}
      <Toast />
    </div>
  );
}
