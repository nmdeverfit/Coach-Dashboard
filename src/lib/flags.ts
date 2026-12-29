/**
 * Build-time switches for trials that publish to their own artifact. Grouped to-dos (the user's call, outside the
 * brief) is on only with `VITE_GROUPED_TODOS=1` (`npm run build:artifact:grouped`); every other build drops its code.
 */
export const GROUPED_TODOS = import.meta.env.VITE_GROUPED_TODOS === '1';

/**
 * The Form to review artifact (`npm run build:artifact:forms`, `VITE_START_FORMS=1`) opens on the client list with its
 * Form to review tab active (the user's call); every other build opens on Today's Brief.
 */
export const START_ON_FORMS = import.meta.env.VITE_START_FORMS === '1';

/**
 * The Client tagging onboarding artifact (`npm run build:artifact:onboarding`, `VITE_TAGGING_ONBOARDING=1`, built on top
 * of the Form to review build): the page opens on the setup flow (Beta agreement, Welcome, Steps 1-3, Setting up) and
 * lands on the dashboard once it is done (the user's call). Every other build drops its code.
 */
export const TAGGING_ONBOARDING = import.meta.env.VITE_TAGGING_ONBOARDING === '1';

/**
 * The Star & Snooze artifact (`npm run build:artifact:star-snooze`, `VITE_STAR_SNOOZE=1`, built on top of the onboarding
 * build; the user's call): the dashboard of a coach set up long ago, opening with one to-do starred and one snoozed,
 * without the Flows panel. Every other build drops its code.
 */
export const STAR_SNOOZE = import.meta.env.VITE_STAR_SNOOZE === '1';

/**
 * Client tagging v2 (`npm run build:artifact:tagging-v2`, `VITE_TAGGING_V2=1`, built on top of the onboarding build; the
 * user's call): a copy of the onboarding artifact whose flows follow the Client Types v2 artifact past each flow's entry
 * point and first screen, without the Snooze, Star to-do flow. Every other build drops its code.
 */
export const TAGGING_V2 = import.meta.env.VITE_TAGGING_V2 === '1';

/**
 * The classic Meal Log and Session log cards (Figma `7497:421722` / `7497:421781`: one week of day ticks and the summary
 * rows) in place of the two-week meal grid and the two-week session log (Macro AVG stays), on the client detail page and
 * the to-do panels (the user's call, 24 Dec, "for now"). On in the Client tagging v2 build only.
 */
export const CLASSIC_LOGS = TAGGING_V2;

/**
 * The Form to review artifact's own extras (the user's call, 29 Dec): a Flows panel (Form to review tab, What's new)
 * and the What's new flow for the Form to review tab (`src/whatsnew/`). Only in `npm run build:artifact:forms`.
 */
export const FORMS_FLOWS = START_ON_FORMS && !TAGGING_ONBOARDING;

/**
 * Today's Brief as the Clients Tagging draft draws it (the onboarding and Client tagging v2 artifacts): grouped to-dos as
 * a tree with one-line titles, Star and Snooze on the rows, and the brief two thirds wide beside a one-column rail. The
 * Form to review artifact takes it too (the user's call, 29 Dec: "the Client tagging v2 brief").
 */
export const BRIEF_V2 = TAGGING_ONBOARDING || FORMS_FLOWS;
