import { ChevronDown, Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Client } from '../../data/types';
import { useStore } from '../../state/store';
import { refreshWith, setOnb, useOnb } from '../state';
import iconDown from '../../assets/figma/onb/v2-checkin-down.svg';
import { CADS, DAILY, DAYS, hasDay, pillText, schedText, type Cad, type Day } from './model';
import { Check20 } from './parts';

/**
 * The client detail page's check-ins, after the status (the Client Types v2 artifact's): a pill with the schedule, or
 * Not tracked. It opens a popover to change the cadence and day, remove the client from the dashboard (with an inline
 * confirm), or add a client who is not tracked. Cancel or a click outside closes it.
 */
export function CheckinsControl({ client }: { client: Client }) {
  const onb = useOnb();
  const { showToast } = useStore();
  const cur = onb.sched?.[client.id];
  const [open, setOpen] = useState(false);
  const [cad, setCad] = useState<Cad | null>(cur?.cad ?? null);
  const [day, setDay] = useState<Day | null>(cur?.day ?? null);
  const [confirm, setConfirm] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    setCad(cur?.cad ?? null);
    setDay(cur?.day ?? null);
    setConfirm(false);
    // Reset to the saved schedule whenever it opens or the client changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client.id]);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [open]);
  if (!onb.sched) return null;
  const f = client.firstName;
  const sched = onb.sched;
  const pickCad = (k: Cad) => {
    setCad(k);
    if (!hasDay(k)) setDay(null);
  };
  const save = () => {
    setOpen(false);
    if (!cad) return;
    const next = { cad, day: hasDay(cad) ? day : null };
    if (cur) {
      if (cur.cad === next.cad && cur.day === next.day) return;
      setOnb({ sched: { ...sched, [client.id]: next } });
      // The reference lower-cases the whole sentence, weekday included; the demo keeps the weekday's capital.
      const text = schedText(next.cad, next.day);
      showToast(`${f}’s check-ins: ${text.charAt(0).toLowerCase()}${text.slice(1)}. Applies from tomorrow’s Brief.`);
      return;
    }
    refreshWith({ ...sched, [client.id]: next }, showToast);
  };
  const remove = () => {
    const n = { ...sched };
    delete n[client.id];
    setOnb({ sched: n });
    setOpen(false);
    showToast(`${client.name} removed from your dashboard.`);
  };
  return (
    <span ref={ref} className="lg-ctype items-center gap-3" data-keep-open>
      {/* The divider parts it from the status; a Not tracked client has no status, so none. */}
      {cur && <span aria-hidden className="h-4 w-px shrink-0 bg-line-light" />}
      {cur ? (
        // Figma 7500:421854 / hover 7500:421899: "Check-in:" and the schedule as text; on hover a grey pill and the chevron.
        <button type="button" className={`lg-cin ${open ? 'is-open' : ''}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span className="lg-cin-k">Check-in:</span>
          <span className="lg-cin-v">{pillText(cur.cad, cur.day)}</span>
          <img src={iconDown} alt="" width={16} height={16} className="lg-cin-down" />
        </button>
      ) : (
        <button type="button" className="lg-ctype-btn is-none" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Clock size={14} />
          Not tracked
          <ChevronDown size={13} />
        </button>
      )}
      {open && (
        <div className="lg-pop" data-keep-open onMouseDown={(e) => e.stopPropagation()}>
          {!cur && <p className="lg-pop-hint">{f} isn’t tracked. No status, AI assessment or to-dos.</p>}
          <span className="lg-pop-t">Check-ins</span>
          <div className="lg-pop-opts">
            {[...(cad === 'daily' ? [DAILY] : []), ...CADS].map((c) => (
              <button
                key={c.key}
                type="button"
                disabled={c.key === 'daily'}
                className={`lg-cadopt ${cad === c.key ? 'is-on' : ''}`}
                onClick={() => pickCad(c.key)}
              >
                <Check20 on={cad === c.key} round />
                {c.label}
              </button>
            ))}
          </div>
          {cad && hasDay(cad) && (
            <>
              <span className="lg-pop-t">Day</span>
              <div className="lg-pop-opts">
                {DAYS.map((x) => (
                  <button key={x[0]} type="button" className={`lg-cadopt is-day ${day === x[0] ? 'is-on' : ''}`} onClick={() => setDay(x[0])}>
                    {x[1]}
                  </button>
                ))}
              </div>
            </>
          )}
          {cur && cad && <p className="lg-pop-hint">{schedText(cad, hasDay(cad) ? day : null)}. A change applies from tomorrow’s Brief.</p>}
          {confirm ? (
            <div className="lg-pop-confirm">
              <b>Remove {f} from your dashboard?</b>
              <span>
                {f}’s to-dos go away and AI assessments stop. Past work is kept, and you can add {f} back any time.
              </span>
              <div className="lg-pop-foot">
                <button type="button" className="lg-btn is-sm" onClick={() => setConfirm(false)}>
                  Cancel
                </button>
                <button type="button" className="lg-btn is-sm is-danger" onClick={remove}>
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="lg-pop-foot">
              {cur && (
                <button type="button" className="lg-link is-danger" onClick={() => setConfirm(true)}>
                  Remove from dashboard
                </button>
              )}
              <span className="lg-grow" />
              <button type="button" className="lg-btn is-sm" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="button" className="lg-btn is-sm is-primary" disabled={!cad || (hasDay(cad) && !day)} onClick={save}>
                {cur ? 'Save' : 'Add to dashboard'}
              </button>
            </div>
          )}
        </div>
      )}
    </span>
  );
}
