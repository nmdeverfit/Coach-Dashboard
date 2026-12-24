import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { clients } from '../../data/mock';
import { useStore } from '../../state/store';
import { RecalcArt } from '../SettingUp';
import { getOnb, setOnb, useOnb } from '../state';
import { plural } from './model';

/** The reference's build stages ("Applying your clients and check-in days"), and the Skip for now build's. */
const STAGES = [
  { at: 0, label: 'Reading your clients’ logs' },
  { at: 0.15, label: 'Applying your clients and check-in days' },
  { at: 0.35, label: 'Updating client statuses' },
  { at: 0.6, label: 'Writing AI assessments' },
  { at: 0.85, label: 'Building today’s to-dos' },
];
const SKIP_STAGES = [
  { at: 0, label: 'Reading your clients’ logs' },
  { at: 0.15, label: 'Setting a daily check-in for each client' },
  { at: 0.35, label: 'Updating client statuses' },
  { at: 0.6, label: 'Writing AI assessments' },
  { at: 0.85, label: 'Building today’s to-dos' },
];
/** The demo's run (the reference takes 30 s; the onboarding artifact's 5 s, the user's call). */
const DEMO_MS = 5000;

/**
 * Setting up your new dashboard, after Save and build my dashboard (the reference's build screen), or its own screen
 * after Skip for now. When it ends: Today's Brief, "Updated just now", the bell's dot and a toast with the count.
 */
export function V2Building() {
  const { showToast, setView } = useStore();
  const onb = useOnb();
  const done = useRef({ showToast, setView });
  done.current = { showToast, setView };
  const [p, setP] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / DEMO_MS);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        // New user: the dashboard opens with Welcome as a popup over it (the user's call); the toast waits for its close.
        if (getOnb().flow === 'new') {
          done.current.setView('brief');
          return setOnb({ screen: 'done', notifUnread: true, welcomePopup: true });
        }
        const n = Object.keys(getOnb().sched ?? {}).length;
        done.current.setView('brief');
        setOnb({ screen: 'done', refreshedAt: Date.now(), notifUnread: true });
        done.current.showToast(`Your dashboard is ready. It covers ${plural(n, 'client', 'clients')}.`);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const pct = Math.min(99, Math.floor(p * 100));
  const bar = (label: string) => (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      className="relative mt-2.5 h-2 overflow-hidden rounded-full bg-line"
    >
      <span className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,#184eff,#5c80ff)]" style={{ width: `${Math.max(2, p * 100)}%` }} />
    </div>
  );

  if (onb.buildSkip) {
    const people = clients.filter((c) => onb.sched?.[c.id]);
    const shown = people.slice(0, 8);
    const stage = SKIP_STAGES.reduce((s, x) => (p >= x.at ? x : s), SKIP_STAGES[0]);
    return (
      <div role="status" aria-live="polite" className="flex h-full min-w-0 flex-1 overflow-y-auto bg-white">
        <div className="lg-sb">
          <div className="lg-sb-avs" aria-hidden>
            {shown.map((c, i) => (
              <span key={c.id} style={{ ['--i' as string]: i }}>
                <Avatar name={c.name} src={c.avatar} size={40} />
              </span>
            ))}
            {people.length > shown.length && <span className="lg-sb-more">+{people.length - shown.length}</span>}
          </div>
          <span className="lg-cad is-daily">Check-ins not set yet</span>
          <h2>Setting up your dashboard for {plural(people.length, 'client', 'clients')}</h2>
          <p className="lg-sb-lead">You skipped check-ins for now. Until you set them, we assume you check in every day.</p>
          <p className="lg-sb-sub">Each client you picked gets a daily AI assessment and relevant to-dos until you set how often and on which day.</p>
          <div className="lg-sb-prog">
            <div className="lg-sb-row">
              <span>{stage.label}…</span>
              <b>{pct}%</b>
            </div>
            {bar('Setting up your dashboard')}
          </div>
          <p className="lg-sb-note">You can leave this page. We’ll notify you when it’s done. Set check-ins any time from Today’s Brief or Dashboard Settings.</p>
        </div>
      </div>
    );
  }

  const cur = STAGES.reduce((i, s, k) => (p >= s.at ? k : i), 0);
  return (
    <div role="status" aria-live="polite" className="flex h-full min-w-0 flex-1 items-center justify-center overflow-y-auto bg-white px-8 pb-16">
      <div className="flex w-[520px] max-w-full flex-col items-center text-center">
        <RecalcArt />
        <h2 className="mt-6 text-[24px] font-bold leading-[1.3] text-ink">Setting up your new dashboard</h2>
        <p className="mt-3 max-w-[440px] text-[14px] leading-[1.6] text-ink-tertiary [text-wrap:balance]">
          It’ll be ready soon. You can leave this page, we’ll notify you when it’s done.
        </p>
        <div className="mt-12 w-full">
          <div className="flex items-baseline justify-between gap-4 text-[13px]">
            <span className="font-semibold text-ink">
              Step {cur + 1} of {STAGES.length} · {STAGES[cur].label}…
            </span>
            <span className="font-semibold tabular-nums text-ink">{pct}%</span>
          </div>
          {bar('Setting up your new dashboard')}
        </div>
        <ol className="mt-8 flex w-full flex-col gap-3 text-left">
          {STAGES.map((s, k) => {
            const state = k < cur ? 'done' : k === cur ? 'cur' : 'todo';
            return (
              <li key={s.label} className={`flex items-center gap-2.5 text-[13px] leading-[1.4] ${state === 'cur' ? 'font-semibold text-ink' : state === 'done' ? 'text-ink-tertiary' : 'text-ink-muted'}`}>
                <span
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full ${
                    state === 'done' ? 'bg-[#16a34a] text-white' : state === 'cur' ? '' : 'border-[1.5px] border-line-light'
                  }`}
                >
                  {state === 'done' ? (
                    <Check size={11} strokeWidth={3} />
                  ) : state === 'cur' ? (
                    <span className="size-3.5 animate-spin rounded-full border-2 border-brand/25 border-t-brand" />
                  ) : null}
                </span>
                {s.label}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
