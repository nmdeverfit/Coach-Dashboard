import { DEMO_TODAY, findPerson } from '../data/mock';
import { todoDetails } from '../data/details';
import { getProfile } from '../data/profiles';
import type { ClientProfile, Todo, TodoDetail, TodoTitle } from '../data/types';
import { WEEKDAYS, buildCheckinView, summarizeNutrition } from '../lib/checkin';
import { daysBetween, formatDayMonth, parseDay } from '../lib/dates';
import {
  buildAcknowledgeView,
  buildBuildView,
  buildPrepareView,
  buildRemindView,
  buildUnblockView,
  inDays,
  plural,
  respondForms,
  time12,
} from '../lib/todos';
import { summarizeTraining } from '../lib/training';

/**
 * The onboarding artifact's to-do rows, from the Clients Tagging draft (recovered from its published bundle, the
 * user's call): one line per to-do, "{lead} {client}{tail}", computed from the same panel data as the reason line
 * (AC4), and `short` for a row inside a client's group, whose header names the client.
 */

const agoPhrase = (n: number) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${plural(n, 'day')} ago`);
const creditName = (name: string) => name.replace(/\s+session$/i, '');
const weekdayDate = (iso: string) => `${WEEKDAYS[parseDay(iso).getUTCDay()]} ${formatDayMonth(parseDay(iso))}`;

function nutritionTitle(daysLogged: number): TodoTitle {
  const rest = daysLogged === 0 ? 'no meals were logged in the last 7 days' : `meals were logged on ${daysLogged} of the last 7 days`;
  return { lead: 'Check in with', tail: ` on nutrition, ${rest}`, short: `Check in on nutrition, ${rest}` };
}

/** A Check-in without hand-written panel data reads the client's profile, as the client detail page does. */
function checkinTitle(profile: ClientProfile, today: string): TodoTitle {
  if (profile.focus === 'nutrition') return nutritionTitle(summarizeNutrition(profile.nutrition, today).daysLogged);
  const t = summarizeTraining(profile.training, today);
  const rest = t.adherence2w === null ? 'no workouts are scheduled' : `${t.adherence2w}% of workouts were done in the last 2 weeks`;
  return { lead: 'Check in with', tail: ` on training, ${rest}`, short: `Check in on training, ${rest}` };
}

function rowTitleFor(detail: TodoDetail, firstName: string, today: string): TodoTitle {
  switch (detail.kind) {
    case 'checkin':
      return nutritionTitle(buildCheckinView(detail, today).summary.daysLogged);
    case 'respond': {
      const forms = respondForms(detail);
      const oldest = forms.map((f) => f.submittedOn).sort()[0];
      const rest =
        forms.length > 1
          ? `${forms.length} check-in forms, the oldest submitted ${agoPhrase(daysBetween(oldest, today))}`
          : `${detail.form} form, submitted ${agoPhrase(daysBetween(detail.submittedOn, today))}`;
      return { lead: 'Review', tail: `’s ${rest}`, short: `Review the ${rest}` };
    }
    case 'unblock': {
      const { focus } = buildUnblockView(detail, firstName, today);
      const type = creditName(focus.pool.type.name);
      if (focus.expiringSoon) {
        const { count, inDays: n } = focus.expiringSoon;
        const rest = `${plural(count, `${type} credit`)} ${count === 1 ? 'expires' : 'expire'} ${inDays(n)}`;
        return { lead: 'Help', tail: ` book a session, ${rest}`, short: `Help book a session, ${rest}` };
      }
      const left = focus.balance === 0 ? 'none are left' : `only ${focus.balance} ${focus.balance === 1 ? 'is' : 'are'} left`;
      return { lead: `Issue more ${type} credits to`, tail: `, ${left}`, short: `Issue more ${type} credits, ${left}` };
    }
    case 'prepare': {
      const next = buildPrepareView(detail, today).upcoming[0];
      if (!next) return { lead: 'Prepare for', tail: '’s next session', short: 'Prepare for the next session' };
      const when = daysBetween(today, next.date);
      const day = when === 0 ? 'today' : when === 1 ? 'tomorrow' : `on ${weekdayDate(next.date)}`;
      const rest = `${/session|class/i.test(next.type.name) ? next.type.name : `${next.type.name} session`} ${day} at ${time12(next.start)}`;
      return { lead: 'Prepare for', tail: `’s ${rest}`, short: `Prepare for the ${rest}` };
    }
    case 'build': {
      const v = buildBuildView(detail, firstName, today);
      const ends = v.training.program.endsInDays;
      const rest =
        ends < 0
          ? `a new program, nothing has been assigned for ${plural(v.idleDays, 'day')}`
          : `a new program, the current one ends ${ends === 0 ? 'today' : `in ${plural(ends, 'day')}`}`;
      return { lead: 'Assign', tail: ` ${rest}`, short: `Assign ${rest}` };
    }
    case 'remind': {
      const { overdue } = buildRemindView(detail, firstName, today);
      const rest = `to submit the ${overdue.name} form, now ${plural(daysBetween(overdue.overdueSince!, today), 'day')} overdue`;
      return { lead: 'Remind', tail: ` ${rest}`, short: `Remind ${rest}` };
    }
    case 'acknowledge': {
      const { streak } = buildAcknowledgeView(detail, firstName, today);
      const rest = `on ${plural(streak.days, 'day')} in a row at the +${detail.goal.surplusKcal} kcal goal`;
      return { lead: 'Congratulate', tail: ` ${rest}`, short: `Congratulate ${rest}` };
    }
  }
}

/** Rows with no panel data, as the draft wrote them. */
const TITLES: Record<string, TodoTitle> = {
  p1: {
    lead: 'Check in with',
    tail: ', there has been no activity or reply for 15 days',
    short: 'Check in, there has been no activity or reply for 15 days',
  },
  p2: {
    lead: 'Send',
    tail: ' kudos for getting back on track after two weeks at risk',
    short: 'Send kudos for getting back on track after two weeks at risk',
  },
};

export function titleOf(t: Todo): TodoTitle | undefined {
  const d = todoDetails[t.id];
  const client = findPerson(t.clientId)!;
  if (d) return rowTitleFor(d, client.firstName, DEMO_TODAY);
  if (TITLES[t.id]) return TITLES[t.id];
  return t.type === 'checkin' ? checkinTitle(getProfile(client.id), DEMO_TODAY) : undefined;
}
