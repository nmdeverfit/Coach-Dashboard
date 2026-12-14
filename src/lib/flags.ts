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
