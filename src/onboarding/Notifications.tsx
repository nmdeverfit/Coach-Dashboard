import { useEffect, useState, type ReactNode } from 'react';
import { TAGGING_V2 } from '../lib/flags';
import { createPortal } from 'react-dom';
import iconDashboard from '../assets/figma/onb/noti-dashboard.svg';
import iconClose from '../assets/figma/onb/noti-close.svg';
import iconPopout from '../assets/figma/onb/noti-popout.svg';
import iconSwitchBase from '../assets/figma/onb/noti-switch-base.svg';
import iconSwitchTrigger from '../assets/figma/onb/noti-switch-trigger.svg';
import iconTipClose from '../assets/figma/onb/noti-tip-close.svg';
import { Avatar } from '../components/Avatar';
import { getClient, useStore } from '../state/store';
import { setOnb, useOnb } from './state';

/**
 * In-app notifications (Figma `7450:409890`, the user's call): once the setup is done, the header's bell gets a red
 * dot and the panel leads with "Your Check-in Dashboard is ready!" under TODAY, unread (blue edge and tint) until the
 * coach clicks it or marks all as read. The OLDER items are the frame's kinds, with the demo's clients and dates;
 * they are read already, so the dot is the dashboard's alone.
 */

interface Older {
  id: string;
  clientId: string;
  title: ReactNode;
  detail?: ReactNode;
  at: string;
}

const b = (s: string) => <span className="font-semibold">{s}</span>;

const OLDER: Older[] = [
  { id: 'o1', clientId: 'sidney-goyette-kihn', title: <>completed {b('Upper Body Strength')}</>, detail: <>8 of 10 exercises - 😵 Too Difficult</>, at: 'Aug 30 • 07:19 PM' },
  { id: 'o2', clientId: 'grace-adams', title: <>updated new value for {b('Body weight')}</>, detail: <>Weight: 150 lb (+2 lb)</>, at: 'Aug 30 • 06:42 PM' },
  { id: 'o3', clientId: 'zoey-wright', title: <>added a progress photo</>, at: 'Aug 30 • 05:10 PM' },
  { id: 'o4', clientId: 'emma-williams', title: <>updated Goals</>, detail: <>Keep fit 🚴</>, at: 'Aug 29 • 08:05 PM' },
  { id: 'o5', clientId: 'james-lee', title: <>updated Goals</>, detail: <>Run a 10K 🏃</>, at: 'Aug 29 • 07:30 PM' },
  { id: 'o6', clientId: 'aisha-doyle', title: <>completed {b('Lower Body Power')}</>, detail: <>6 of 8 exercises - 🙂 Just Right</>, at: 'Aug 29 • 06:55 PM' },
];

/** The header's bell: a red dot while the dashboard's notification is unread; a click opens the panel. */
export function NotificationBell({ icon, width, height }: { icon: string; width: number; height: number }) {
  const { notifUnread } = useOnb();
  return (
    <button
      type="button"
      title="Notifications"
      aria-label={notifUnread ? 'Notifications, 1 unread' : 'Notifications'}
      onClick={() => setOnb({ notifOpen: true })}
      className="relative rounded hover:opacity-70"
    >
      <img src={icon} alt="" width={width} height={height} />
      {notifUnread && <span aria-hidden className="absolute -right-[3px] -top-[2px] size-2 rounded-full bg-[#f03358] ring-2 ring-white" />}
    </button>
  );
}

/** The design's 36 × 20 switch (also Set check-ins' Different for some clients, Client tagging v2). */
export function Switch({ on, onChange, label = 'Only show unread' }: { on: boolean; onChange: () => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className="relative h-5 w-9 shrink-0">
      {on ? (
        <span className="absolute inset-0 rounded-full bg-brand" />
      ) : (
        <img src={iconSwitchBase} alt="" className="absolute inset-0 block size-full max-w-none" />
      )}
      <span className={`absolute top-[3px] size-[14px] transition-[left] ${on ? 'left-[19px]' : 'left-[3px]'}`}>
        <span className="absolute inset-[-21.43%_-28.57%_-35.71%_-28.57%]">
          <img src={iconSwitchTrigger} alt="" className="block size-full max-w-none" />
        </span>
      </span>
    </button>
  );
}

const NEW_TAG = <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brand" />;

/** The Notifications panel (560 px, full height at the right edge), closed by ×, Esc or a click outside. */
export function NotificationsPanel() {
  const { notifUnread } = useOnb();
  const { showToast } = useStore();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [tip, setTip] = useState(true);
  const close = () => setOnb({ notifOpen: false });
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const section = (label: string) => (
    <p className="bg-white px-6 py-[17px] text-[14px] font-semibold uppercase leading-[22px] tracking-[0.2px] text-[#595959]">{label}</p>
  );
  const showDashboard = !unreadOnly || notifUnread;
  return createPortal(
    <div className="fixed inset-0 z-[60]" onMouseDown={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        onMouseDown={(e) => e.stopPropagation()}
        className="absolute inset-y-0 right-0 flex w-[560px] animate-drawer-in flex-col bg-white shadow-[-4px_0_60px_rgba(0,0,0,0.2)]"
      >
        <div className="flex items-center justify-between px-6 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[24px] font-semibold text-[#262626]">Notifications</h2>
            <button type="button" aria-label="Open in a new tab" onClick={() => showToast('Notifications open in a new tab here')} className="pt-1 hover:opacity-70">
              <img src={iconPopout} alt="" width={20} height={20} />
            </button>
          </div>
          <button type="button" aria-label="Close" onClick={close} className="relative size-5 overflow-hidden hover:opacity-70">
            <img src={iconClose} alt="" className="absolute left-1/2 top-1/2 size-6 max-w-none -translate-x-1/2 -translate-y-1/2" />
          </button>
        </div>
        <div className="relative z-[1] flex items-center justify-between bg-white px-6 py-2 [filter:drop-shadow(-1px_2px_2px_rgba(0,0,0,0.06))]">
          <label className="flex items-center gap-1.5 py-[5px] text-[14px] font-semibold leading-5 text-[#262626]">
            Only show unread
            <Switch on={unreadOnly} onChange={() => setUnreadOnly((u) => !u)} />
          </label>
          <button
            type="button"
            onClick={() => setOnb({ notifUnread: false })}
            className="py-1.5 text-[14px] font-semibold leading-5 text-[#262626] hover:underline"
          >
            Mark all as read
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {section('Today')}
          {showDashboard ? (
            <button
              type="button"
              onClick={() => {
                setOnb({ notifUnread: false, notifOpen: false });
              }}
              className={`relative block w-full py-4 pl-6 pr-6 text-left shadow-[inset_0_-1px_0_#dde0e5] ${notifUnread ? 'bg-[#fbfbff]' : 'bg-white hover:bg-[#fafafa]'}`}
            >
              {notifUnread && NEW_TAG}
              <p className="text-[12px] font-bold leading-[1.5] text-dark">CHECK-IN DASHBOARD</p>
              <span className="mt-3 flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/[0.08]">
                  <img src={iconDashboard} alt="" width={14} height={14} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="text-[14px] leading-[1.5] text-[#262626]">
                    {TAGGING_V2 ? (
                      <>
                        Your <span className="font-semibold">Check-in Dashboard</span> is updated for the clients you picked.
                      </>
                    ) : (
                      <>
                        Your <span className="font-semibold">Check-in Dashboard</span> is ready! Today’s to-dos now follow your client types.
                      </>
                    )}
                  </span>
                  <span className="text-[12px] text-[#8c8c8c]">Just now</span>
                </span>
              </span>
            </button>
          ) : (
            <p className="px-6 py-4 text-[13px] text-[#8c8c8c]">No unread notifications.</p>
          )}
          {!unreadOnly && (
            <>
              {section('Older')}
              {OLDER.map((n) => {
                const c = getClient(n.clientId);
                return (
                  <div key={n.id} className="flex gap-4 bg-white px-6 py-4 shadow-[inset_0_-1px_0_#dde0e5] hover:bg-[#fafafa]">
                    <Avatar name={c.name} src={c.avatar} size={32} />
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      <span className="flex flex-col gap-1.5 text-[14px] leading-[1.5]">
                        <span className="text-[#262626]">
                          <span className="font-semibold">{c.name}</span> {n.title}
                        </span>
                        {n.detail && <span className="text-[#595959]">{n.detail}</span>}
                      </span>
                      <span className="text-[12px] text-[#8c8c8c]">{n.at}</span>
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>
        {tip && (
          <div className="shrink-0 px-6 py-4">
            <div className="flex items-center rounded border border-[#d9d9d9] bg-[#fafafa] px-6 py-3 [filter:drop-shadow(-1px_2px_2px_rgba(0,0,0,0.06))]">
              <span className="flex flex-1 items-center justify-center gap-1.5 text-[14px] leading-5 text-[#262626]">
                Press
                <span className="rounded-[5px] border border-[#d9d9d9] bg-white px-[7px] py-1 text-[12px] font-semibold leading-none text-[#8c8c8c] shadow-[0_2px_0_#d4d7d9]">
                  Ctrl
                </span>
                and click notification to open in new tab
              </span>
              <button type="button" aria-label="Hide tip" onClick={() => setTip(false)} className="relative size-5 shrink-0 overflow-hidden hover:opacity-70">
                <img src={iconTipClose} alt="" className="absolute left-1/2 top-1/2 size-6 max-w-none -translate-x-1/2 -translate-y-1/2" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
