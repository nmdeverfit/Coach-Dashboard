import { Info, X } from 'lucide-react';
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

/** Just above Suggested to-dos while any picked client has no check-in day (after Skip for now). */
export function RemindCard() {
  const onb = useOnb();
  const { showToast } = useStore();
  if (!onb.sched || onb.remindHidden || onb.refreshing || !noDayIds(onb.sched).length) return null;
  return (
    // Brand card (the new-client card's tint and edge), a benefit title, one line of why, and × instead of Not now (the
    // user's call, 24 Dec).
    <section className="lg-newcard animate-fade-in !gap-4 !py-3 !pl-4 !pr-3" aria-label="Set your check-ins">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
        <b className="text-[14px] font-semibold text-ink">Check in with the right clients on the right day</b>
        <span className="text-[13px] text-ink-tertiary">Set how often and on which day. Until then, every client is assessed daily.</span>
      </span>
      {/* The button and × sit close together (the user's call): one group, 4 px apart. */}
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" className="lg-btn is-primary is-sm shrink-0" onClick={() => setOnb({ v2Dialog: 'checkins' })}>
          Set check-ins
        </button>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-ink-tertiary hover:bg-brand/10 hover:text-ink"
          onClick={() => {
            setOnb({ remindHidden: true });
            showToast('We’ll ask again in tomorrow’s Brief.');
          }}
        >
          <X size={16} aria-hidden />
        </button>
      </div>
    </section>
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
