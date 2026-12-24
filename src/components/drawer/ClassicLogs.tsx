import check from '../../assets/figma/v1log/check.svg';
import progress from '../../assets/figma/v1log/progress.svg';
import rest from '../../assets/figma/v1log/rest.svg';
import type { NutritionLog, TrainingLog } from '../../data/types';
import { addDays, type NutritionSummary } from '../../lib/checkin';
import { summarizeTraining, type SessionCell, type TrainingSummary } from '../../lib/training';
import { CardHeader } from './NutritionTab';
import { ago, pct, Row } from './TrainingTab';

/**
 * The classic Meal Log and Session log (Figma `7497:421722` / `7497:421781`, the user's call, 24 Dec): one week of day
 * ticks, Mon to Sun, then the summary rows. The week is the last finished one (the 7 days before today, the same window
 * as the nutrition summary): on Monday morning this week has nothing to show yet.
 */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type Tick = 'done' | 'partial' | 'none' | 'rest' | 'unassigned';

/** A day's 28 px tick and its label (Figma Session Status, `1:16606` and siblings). */
function DayTick({ day, tick, hint }: { day: string; tick: Tick; hint: string }) {
  const box =
    tick === 'done'
      ? 'border-[#059669]/20 bg-[#059669]/10'
      : tick === 'partial'
        ? 'border-brand/10 bg-surface-secondary'
        : tick === 'unassigned'
          ? 'border-line bg-[#eaeef1]'
          : 'border-line bg-white';
  const label = tick === 'done' ? 'font-bold text-[#059669]' : tick === 'partial' ? 'font-bold text-brand' : 'font-semibold text-ink-secondary';
  return (
    <div title={hint} className="flex h-11 flex-col items-center gap-1">
      <span className={`flex size-7 items-center justify-center rounded-full border ${box}`}>
        {tick === 'done' ? (
          <img src={check} alt="" width={14} height={14} />
        ) : tick === 'partial' ? (
          <img src={progress} alt="" width={14} height={14} />
        ) : tick === 'rest' ? (
          <img src={rest} alt="" width={14} height={14} />
        ) : (
          <span className="text-[9.7px] font-bold leading-[14.5px] text-ink-secondary">–</span>
        )}
      </span>
      <span className={`text-[11px] uppercase leading-[13.5px] ${label}`}>{day}</span>
    </div>
  );
}

function Ticks({ ticks }: { ticks: { tick: Tick; hint: string }[] }) {
  return (
    <div className="flex items-center justify-center gap-3 pb-5 pt-3">
      {ticks.map((t, i) => (
        <DayTick key={DAYS[i]} day={DAYS[i]} tick={t.tick} hint={t.hint} />
      ))}
    </div>
  );
}

const card = 'flex w-full flex-col overflow-hidden rounded-lg border border-ink/15 bg-elevated p-px';

export function ClassicMealLog({ log, summary }: { log: NutritionLog; summary: NutritionSummary }) {
  const ticks = DAYS.map((_, i) => {
    const date = addDays(summary.window.start, i);
    const meals = Object.values(log.days[date] ?? {}).filter((foods) => foods && foods.length > 0).length;
    return { tick: (meals ? 'done' : 'none') as Tick, hint: meals ? `${meals} meal${meals === 1 ? '' : 's'} logged` : 'Nothing logged' };
  });
  // Meals per logged day, to one decimal (7 meals over 2 days reads 3.5, not 4).
  const perDay = summary.daysLogged ? Math.round((summary.mealsLogged / summary.daysLogged) * 10) / 10 : 0;
  return (
    <div className={card}>
      <CardHeader title="Meal Log" titleHint={summary.window.label} link="View food log" />
      <div className="flex flex-col gap-1 p-3">
        <Ticks ticks={ticks} />
        <div className="flex flex-col">
          <Row label="Avg meal logged per day" value={summary.daysLogged ? `${perDay} meal${perDay === 1 ? '' : 's'}` : 'Nothing logged'} muted={!summary.daysLogged} />
          <Row
            label="Avg Calories"
            value={summary.daysLogged ? `${summary.avgCalories.toLocaleString('en-US')} Cal` : 'Nothing logged'}
            muted={!summary.daysLogged}
            last
          />
        </div>
      </div>
    </div>
  );
}

const SESSION_TICK: Record<SessionCell['state'], Tick> = {
  completed: 'done',
  partial: 'partial',
  missed: 'none',
  rest: 'rest',
  paused: 'unassigned',
  today: 'none',
  upcoming: 'none',
};

const SESSION_HINT: Record<Tick, string> = {
  done: 'Completed',
  partial: 'Partially completed',
  none: 'Missed',
  rest: 'Rest day',
  unassigned: 'Not assigned',
};

/** 4-week trend columns (Figma `7497:421807`): 16 px bars over W1–W4, 100% at 44 px. */
function TrendBars({ trend }: { trend: TrainingSummary['trend'] }) {
  return (
    <div className="flex h-[66px] items-end gap-[14.75px] pl-px" role="img" aria-label={trend.map((w) => `${w.label} ${w.pct ?? 0}%`).join(', ')}>
      {trend.map((w) => (
        <div key={w.label} className="flex w-4 flex-col items-center gap-1.5">
          <div title={`${w.label}: ${w.pct ?? 0}%`} className="w-4 rounded-t-[0.6px] bg-[#0e9cff]" style={{ height: Math.max(1, ((w.pct ?? 0) / 100) * 44) }} />
          <span className="text-[9px] font-semibold leading-none text-ink/60">{w.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ClassicSessionLog({ log, today }: { log: TrainingLog; today: string }) {
  const s = summarizeTraining(log, today);
  const week = s.weeks[0];
  const ticks = week.map((c) => {
    const tick = c.assigned ? SESSION_TICK[c.state] : 'unassigned';
    return { tick, hint: SESSION_HINT[tick] };
  });
  return (
    <div className={card}>
      <CardHeader title="Session log" titleHint={s.rangeLabel} link="Workout history" />
      <div className="flex flex-col gap-1 p-3">
        <Ticks ticks={ticks} />
        <div className="flex flex-col">
          <Row label="Last workout" value={ago(s.lastWorkoutDaysAgo)} />
          <Row label="2-week adherence" value={pct(s.adherence2w)} />
          <div className="flex items-center px-1 py-2.5 text-[13px] leading-[18px] text-ink">
            <p className="w-[210px] shrink-0">
              4-week trend
              <br />
              <span className="font-semibold">({pct(s.adherence4w)} adherence)</span>
            </p>
            <TrendBars trend={s.trend} />
          </div>
        </div>
      </div>
    </div>
  );
}
