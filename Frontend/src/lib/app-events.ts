/**
 * Window events the keyboard shortcuts use to reach whichever page is open.
 *
 * A shortcut lives in the app shell, but the thing it acts on (the task form,
 * the search box) belongs to a page component the shell knows nothing about.
 * An event keeps the two decoupled: a page that can honour the request listens
 * for it, and a page that cannot simply never hears it.
 */

/** Open the "New task" form on the current page. */
export const NEW_TASK_EVENT = 'taskflow:new-task';

/** Move focus to the current page's search box. */
export const FOCUS_SEARCH_EVENT = 'taskflow:focus-search';

/** Switch the task page between list and board. */
export const TOGGLE_VIEW_EVENT = 'taskflow:toggle-view';

/** Open the keyboard shortcut reference. */
export const OPEN_SHORTCUTS_EVENT = 'taskflow:open-shortcuts';
