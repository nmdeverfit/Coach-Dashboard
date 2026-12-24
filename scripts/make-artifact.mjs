// Turns the single-file build into a page fragment for sharing as a claude.ai Artifact,
// which supplies its own <!doctype>, <html>, <head> and <body> wrapper.
// An optional argument names the output, e.g. `coach-dashboard-grouped` for the grouped to-dos trial.
import { readFileSync, writeFileSync } from 'node:fs';

const name = process.argv[2] ?? 'coach-dashboard';
// The trial's page gets its own title, so its artifact never reads as the layout's.
const TITLES = { 'coach-dashboard-grouped': 'Check-in Dashboard v2 · Grouped to-dos', 'coach-dashboard-forms': 'Form to review', 'coach-dashboard-onboarding': 'Client tagging onboarding', 'coach-dashboard-star-snooze': 'Star & Snooze to-dos', 'coach-dashboard-tagging-v2': 'Client tagging v2' };

const html = readFileSync('dist-single/index.html', 'utf8');
const fragment = html
  .replace(/<!doctype html>/i, '')
  .replace(/<\/?(html|head|body)[^>]*>/gi, '')
  .replace(/<meta charset[^>]*>\s*/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/i, '')
  .trim()
  .replace(/<title>[^<]*<\/title>/, (t) => (TITLES[name] ? `<title>${TITLES[name]}</title>` : t));

writeFileSync(`dist-single/${name}.html`, `${fragment}\n`);
console.log(`wrote dist-single/${name}.html`);

// The onboarding artifact is published from files (the page plus its two videos in `media/`), so it also gets a whole
// document with its title and search summary in `dist-single/onboarding/`.
if (name === 'coach-dashboard-onboarding') {
  const { cpSync, mkdirSync } = await import('node:fs');
  const SEARCH =
    'A clickable demo of the Check-in Dashboard setup for coaches: a beta agreement with an intro video, a welcome page, ' +
    'then three steps to pick the services and check-in rhythm and review the sorted client list, before the dashboard is set up. ' +
    'White Everfit app screens with a blue brand, a stepper, cards and tick boxes. Also called client tagging onboarding.';
  const page = html
    .replace(/<title>[^<]*<\/title>/, `<title>${TITLES[name]}</title>\n    <meta name="claude:search" content="${SEARCH}">`);
  mkdirSync('dist-single/onboarding', { recursive: true });
  writeFileSync('dist-single/onboarding/index.html', page);
  cpSync('dist-single/media', 'dist-single/onboarding/media', { recursive: true });
  console.log('wrote dist-single/onboarding/index.html and media/');
}

// The Star & Snooze artifact is published as a whole document with its title and search summary.
if (name === 'coach-dashboard-star-snooze') {
  const { mkdirSync } = await import('node:fs');
  const SEARCH =
    'A clickable demo of starring and snoozing to-dos on the Check-in Dashboard: a coach\'s Today\'s Brief with a Starred ' +
    'section above the suggested to-dos and a list of to-dos snoozed until tomorrow, with Undo. White Everfit app screens ' +
    'with a blue brand. Also called star and snooze to-dos.';
  const page = html.replace(/<title>[^<]*<\/title>/, `<title>${TITLES[name]}</title>\n    <meta name="claude:search" content="${SEARCH}">`);
  mkdirSync('dist-single/star-snooze', { recursive: true });
  writeFileSync('dist-single/star-snooze/index.html', page);
  console.log('wrote dist-single/star-snooze/index.html');
}

// Client tagging v2 is published from files like the onboarding artifact (the page plus its videos in `media/`).
if (name === 'coach-dashboard-tagging-v2') {
  const { cpSync, mkdirSync } = await import('node:fs');
  const SEARCH =
    'A clickable demo of setting up the Check-in Dashboard for coaches, second version: picking the clients a coach checks ' +
    'in with and how often, then the dashboard, new clients joining and editing client types. White Everfit app screens ' +
    'with a blue brand. Also called client tagging v2.';
  const page = html.replace(/<title>[^<]*<\/title>/, `<title>${TITLES[name]}</title>\n    <meta name="claude:search" content="${SEARCH}">`);
  mkdirSync('dist-single/tagging-v2', { recursive: true });
  writeFileSync('dist-single/tagging-v2/index.html', page);
  cpSync('dist-single/media', 'dist-single/tagging-v2/media', { recursive: true });
  console.log('wrote dist-single/tagging-v2/index.html and media/');
}
