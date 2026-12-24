import { Info } from 'lucide-react';
import calSettings from '../../assets/figma/onb/v2-cal-settings.svg';
import bannerClose from '../../assets/figma/onb/v2-banner-close.svg';
import { useEffect, useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { clients } from '../../data/mock';
import { useStore } from '../../state/store';
import { refreshWith, setOnb, useOnb } from '../state';
import { hasDay, noDayIds, type Cad, type Day } from './model';
import { CadSelect, DaySelect } from './parts';

/**
 * Over Suggested to-dos while clients who joined today are not on the dashboard (the Client Types v2 artifact's card).
 * One client: pick the check-ins right on the card and Add. Several: Review opens Add clients to your dashboard.
 */
export function NewClientCard() {
  const onb = useOnb();
  const { showToast } = useStore();
  const [cad, setCad] = useState<Cad | null>(null);
  const [day, setDay] = useState<Day | null>(null);
  const people = clients.filter((c) => onb.newClients.includes(c.id) && !onb.sched?.[c.id]);
  const key = people.map((c) => c.id).join();
  useEffect(() => {
    setCad(null);
    setDay(null);
  }, [key]);
  if (!onb.sched || !people.length || onb.newHidden || onb.refreshing) return null;
  const one = people.length === 1 ? people[0] : null;
  const later = () => {
    setOnb({ newHidden: true });
    showToast(one ? 'Not added. You can add this client from Dashboard Settings.' : 'Not added. You can add them from Dashboard Settings.');
  };
  const addOne = () => one && cad && refreshWith({ ...onb.sched, [one.id]: { cad, day: hasDay(cad) ? day : null } }, showToast);
  return (
    <section className="lg-newcard animate-fade-in" aria-label={one ? 'New client' : 'New clients'}>
      <span className="lg-pill is-new">New</span>
      <span className="flex shrink-0">
        {people.map((c, i) => (
          <span key={c.id} className={`rounded-full ring-2 ring-white ${i ? '-ml-1.5' : ''}`}>
            <Avatar name={c.name} src={c.avatar} size={24} />
          </span>
        ))}
      </span>
      <span className="lg-newcard-txt">
        {one
          ? `${one.name} joined today. Add ${one.firstName} to your dashboard?`
          : `${people.length} new clients joined today. Add them to your dashboard?`}
      </span>
      {one && (
        <CadSelect
          value={cad}
          onChange={(v) => {
            setCad(v);
            if (!hasDay(v)) setDay(null);
          }}
        />
      )}
      {one && <DaySelect value={day} onChange={setDay} disabled={!cad || !hasDay(cad)} />}
      <button
        type="button"
        className="lg-btn is-primary is-sm"
        disabled={!!one && (!cad || (hasDay(cad) && !day))}
        onClick={one ? addOne : () => setOnb({ v2Dialog: 'review-new' })}
      >
        {one ? 'Add' : 'Review'}
      </button>
      <button type="button" className="lg-btn is-ghost" onClick={later}>
        Not now
      </button>
    </section>
  );
}

/**
 * The brief's tip banner (Figma 7492:420702, the user's call, 24 Dec): a Tips pill and a title, one line of why, a white
 * outline action, and an optional ×. 20 px under the Updated line, 24 px over Suggested to-dos.
 */
function TipBanner({
  label,
  title,
  body,
  action,
  icon,
  onAction,
  onClose,
}: {
  label: string;
  title: string;
  body: string;
  action: string;
  icon?: string;
  onAction: () => void;
  onClose?: () => void;
}) {
  return (
    <section
      className="-mt-2.5 mb-3 flex animate-fade-in items-center gap-2 overflow-hidden rounded-lg border border-brand/40 bg-surface-secondary py-1.5 pl-2 pr-1.5"
      aria-label={label}
    >
      <div className="flex w-full items-center gap-2 p-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-[18px] shrink-0 items-center rounded-full bg-brand px-1.5 text-[11px] font-semibold leading-[1.5] text-white">
              Tips
            </span>
            <b className="truncate text-[14px] font-semibold text-ink">{title}</b>
          </div>
          <p className="m-0 text-[13px] text-ink-tertiary">{body}</p>
        </div>
        <button
          type="button"
          className="flex shrink-0 items-center justify-center gap-2 rounded-md border border-line-light bg-white px-3 py-2 text-[13px] font-semibold text-ink hover:bg-surface-secondary"
          onClick={onAction}
        >
          {icon && <img src={icon} alt="" width={20} height={20} className="shrink-0" />}
          {action}
        </button>
        {onClose && (
          <button type="button" aria-label="Close" title="Close" className="flex shrink-0 items-center rounded p-1.5 hover:bg-brand/10" onClick={onClose}>
            <img src={bannerClose} alt="" width={16} height={16} />
          </button>
        )}
      </div>
    </section>
  );
}

/** Just above Suggested to-dos while any picked client has no check-in day (after Skip for now). */
export function RemindCard() {
  const onb = useOnb();
  const { showToast } = useStore();
  if (!onb.sched || onb.remindHidden || onb.refreshing || !noDayIds(onb.sched).length) return null;
  return (
    <TipBanner
      label="Set your check-ins"
      title="Spend less time sorting, more time coaching"
      body="Tell us how often you check in, and your dashboard lines up the right clients each day."
      action="Set check-ins"
      icon={calSettings}
      onAction={() => setOnb({ v2Dialog: 'checkins' })}
      onClose={() => {
        setOnb({ remindHidden: true });
        showToast('We’ll ask again in tomorrow’s Brief.');
      }}
    />
  );
}

/**
 * Existing user who closed the intro popup (the user's call, 24 Dec): the same banner at the top of the to-dos until the
 * setup is done; Choose clients opens the setup popup at Choose clients. No ×: the setup stays to be done.
 */
export function SetupBanner() {
  const onb = useOnb();
  if (!onb.setupLater || onb.sched || onb.screen !== 'done') return null;
  return (
    <TipBanner
      label="Choose your clients"
      title="Choose which clients your dashboard covers"
      body="Pick the clients you check in with. Your dashboard runs only for them, and nothing you’ve done is lost."
      action="Choose clients"
      onAction={() => setOnb({ screen: 'pick' })}
    />
  );
}

/** The client list's Not tracked tab: what it means, and Add clients (Manage on its Add screen). */
export function UntrackedNote() {
  return (
    <div className="lg-untracked">
      <Info size={16} aria-hidden />
      <span>
        Clients you didn’t pick or removed. No status, AI assessment or to-dos. Add a client to start tracking from the next refresh.
      </span>
      <button type="button" className="lg-btn is-sm" onClick={() => setOnb({ v2Dialog: 'manage-add' })}>
        Add clients
      </button>
    </div>
  );
}
