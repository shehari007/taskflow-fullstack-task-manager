'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Modal } from 'antd';
import {
  FOCUS_SEARCH_EVENT,
  NEW_TASK_EVENT,
  OPEN_SHORTCUTS_EVENT,
  TOGGLE_VIEW_EVENT,
} from '@/lib/app-events';

/**
 * Single-key shortcuts for the signed-in app, in the style of the tools people
 * already use them in: one letter for an action, "g" then a letter to go
 * somewhere, "?" for the list.
 *
 * Every one of them is ignored while the person is typing, while a modifier
 * key is held (so browser and OS shortcuts are never shadowed), and while a
 * dialog is open, where a stray "n" belongs to the dialog.
 */

const GO_TO: Record<string, { path: string; label: string }> = {
  d: { path: '/dashboard', label: 'Dashboard' },
  t: { path: '/tasks', label: 'Tasks' },
  b: { path: '/tasks?view=board', label: 'Board' },
  a: { path: '/analytics', label: 'My analytics' },
  s: { path: '/support', label: 'Support' },
  p: { path: '/profile', label: 'Profile' },
};

/** How long "g" waits for its second key. */
const SEQUENCE_MS = 1200;

const SHORTCUTS: Array<{ keys: string[]; label: string; scope?: string }> = [
  { keys: ['N'], label: 'New task' },
  { keys: ['/'], label: 'Search tasks', scope: 'Tasks' },
  { keys: ['V'], label: 'Switch between list and board', scope: 'Tasks' },
  ...Object.values(GO_TO).map((entry, index) => ({
    keys: ['G', Object.keys(GO_TO)[index]!.toUpperCase()],
    label: `Go to ${entry.label.toLowerCase()}`,
  })),
  { keys: ['?'], label: 'Show this list' },
];

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/** True while any dialog (modal or drawer) is actually on screen. */
function dialogOpen(): boolean {
  return Array.from(document.querySelectorAll('[role="dialog"]')).some(
    (element) => element.getClientRects().length > 0,
  );
}

export function KeyboardShortcuts() {
  const router = useRouter();
  const pathname = usePathname();
  const [helpOpen, setHelpOpen] = useState(false);
  const pendingGo = useRef<number | null>(null);

  useEffect(() => {
    const open = () => setHelpOpen(true);
    window.addEventListener(OPEN_SHORTCUTS_EVENT, open);
    return () => window.removeEventListener(OPEN_SHORTCUTS_EVENT, open);
  }, []);

  useEffect(() => {
    const onTasksPage = pathname === '/tasks' || pathname.startsWith('/tasks/');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target) || dialogOpen()) return;

      const key = event.key.toLowerCase();

      if (pendingGo.current !== null) {
        window.clearTimeout(pendingGo.current);
        pendingGo.current = null;
        const destination = GO_TO[key];
        if (destination) {
          event.preventDefault();
          router.push(destination.path);
        }
        return;
      }

      if (key === 'g') {
        pendingGo.current = window.setTimeout(() => {
          pendingGo.current = null;
        }, SEQUENCE_MS);
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setHelpOpen(true);
        return;
      }

      if (key === 'n') {
        event.preventDefault();
        if (onTasksPage) window.dispatchEvent(new Event(NEW_TASK_EVENT));
        else router.push('/tasks?new=1');
        return;
      }

      if (event.key === '/' && onTasksPage) {
        // Stops the browser's own quick-find from taking the keystroke.
        event.preventDefault();
        window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT));
        return;
      }

      if (key === 'v' && onTasksPage) {
        event.preventDefault();
        window.dispatchEvent(new Event(TOGGLE_VIEW_EVENT));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (pendingGo.current !== null) window.clearTimeout(pendingGo.current);
    };
  }, [pathname, router]);

  return (
    <Modal
      open={helpOpen}
      title="Keyboard shortcuts"
      footer={null}
      onCancel={() => setHelpOpen(false)}
      width={460}
    >
      <p className="tf-muted" style={{ marginTop: 0 }}>
        Shortcuts work anywhere in the app except while you are typing or a dialog is open.
      </p>
      <dl style={{ display: 'grid', gap: '0.55rem', margin: 0 }}>
        {SHORTCUTS.map((shortcut) => (
          <div
            key={shortcut.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              paddingBottom: '0.55rem',
              borderBottom: '1px solid var(--tf-border-subtle)',
            }}
          >
            <dt style={{ fontWeight: 500 }}>
              {shortcut.label}
              {shortcut.scope ? (
                <span className="tf-muted" style={{ fontWeight: 400 }}>
                  {' '}
                  · {shortcut.scope}
                </span>
              ) : null}
            </dt>
            <dd style={{ display: 'flex', gap: '0.3rem', margin: 0 }}>
              {shortcut.keys.map((key, index) => (
                <span
                  key={key}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  {index > 0 ? (
                    <span className="tf-muted" style={{ fontSize: '0.75rem' }}>
                      then
                    </span>
                  ) : null}
                  <kbd>{key}</kbd>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
