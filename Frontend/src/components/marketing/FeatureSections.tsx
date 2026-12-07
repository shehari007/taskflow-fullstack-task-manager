import {
  AdminVisual,
  AttachmentsVisual,
  ExportsVisual,
  SecurityVisual,
  TasksVisual,
} from '@/components/marketing/FeatureVisuals';

interface FeatureEntryProps {
  /** Short slug. The entry answers to both `#slug` and `#feature-slug`. */
  id: string;
  index: number;
  kicker: string;
  title: string;
  bullets: string[];
  visual: React.ReactNode;
  /** Puts the visual before the copy. Only takes effect once there are columns. */
  flip?: boolean;
  children: React.ReactNode;
}

/**
 * One numbered entry in the feature ledger.
 *
 * The copy is deliberately short: a heading that says what the feature does,
 * one paragraph on why it is built the way it is, and three facts a visitor can
 * check. The longer reasoning lives in the README and the docs, where the people
 * who want it go looking for it.
 */
function FeatureEntry({
  id,
  index,
  kicker,
  title,
  bullets,
  visual,
  flip = false,
  children,
}: FeatureEntryProps) {
  return (
    /*
     * Two anchors for one entry. `PublicHeader` links to `/#feature-tasks`, so
     * that has to be the id it lands on; `#tasks` is kept alongside it because
     * it is the shorter, more obvious address to type or to write into a
     * README, and an anchor that silently scrolls nowhere is worse than a
     * duplicate element.
     */
    <article
      id={`feature-${id}`}
      className={flip ? 'tf-lp__feature tf-lp__feature--flip' : 'tf-lp__feature'}
      aria-labelledby={`${id}-heading`}
    >
      <span id={id} className="tf-lp__anchor" aria-hidden="true" />
      <p className="tf-lp__index">
        <b>{String(index).padStart(2, '0')}</b>
        {kicker}
      </p>

      <div className="tf-lp__feature-copy">
        <h3 id={`${id}-heading`} className="tf-lp__h3">
          {title}
        </h3>
        <div className="tf-lp__lede">{children}</div>

        {/* `role="list"` because `list-style: none` drops list semantics in
            WebKit, and the count of facts is the point of the list. */}
        <ul className="tf-lp__bullets" role="list">
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </div>

      <div className="tf-lp__feature-visual">{visual}</div>
    </article>
  );
}

export function FeatureSections({ siteName }: { siteName: string }) {
  return (
    <section id="features" className="tf-lp__section" aria-labelledby="features-heading">
      <div className="tf-container">
        <div className="tf-lp__head">
          <p className="tf-lp__index">
            <b>01</b>
            Features
          </p>
          <div className="tf-lp__head-body">
            <h2 id="features-heading" className="tf-lp__h2">
              Everything a task manager needs, including the parts others skip
            </h2>
            <p className="tf-lp__lede">
              Authentication with real two-factor support, storage quotas, an audit trail, consent
              that is actually recorded and an admin console. {siteName} ships all of it, in one
              repository, under one licence.
            </p>
          </div>
        </div>

        <div>
          <FeatureEntry
            id="tasks"
            index={1}
            kicker="Tasks & board"
            title="A list when you are planning, a board when you are working"
            visual={<TasksVisual />}
            bullets={[
              'Three statuses and four priorities, always labelled in words as well as colour',
              'Drag cards across the board, or move them from the keyboard',
              'Every filter lives in the URL, so any view can be bookmarked or shared',
            ]}
          >
            <p>
              Tasks carry a status, a priority, a due date, tags, files and a position you set by
              hand. Narrow the list on any combination of those, switch to the board to move work
              between columns, and press <kbd>N</kbd> from anywhere in the app to capture something
              new.
            </p>
          </FeatureEntry>

          <FeatureEntry
            id="attachments"
            index={2}
            kicker="Attachments"
            title="Files that stay in your own database"
            visual={<AttachmentsVisual />}
            flip
            bullets={[
              'Checked against an allowlist and then against the file’s real leading bytes',
              'Hashed with SHA-256 and served with an ETag, so a file only downloads when it changes',
              'Per-file limits and per-account quotas, all editable from the control panel',
            ]}
          >
            <p>
              Uploads are stored in PostgreSQL next to the task they belong to. There is no bucket
              to provision and no signed URL to expire, a backup is a single <code>pg_dump</code>,
              and deleting a task deletes its files with it.
            </p>
          </FeatureEntry>

          <FeatureEntry
            id="exports"
            index={3}
            kicker="Exports"
            title="Six formats, driven by the filter you already set"
            visual={<ExportsVisual />}
            bullets={[
              'A typeset A4 PDF report with real page numbers, rather than a print stylesheet',
              'ICS puts your due dates into the calendar you already use',
              'Always the whole matching set, never just the page on screen',
            ]}
          >
            <p>
              Any view of your tasks leaves as PDF, CSV, XLSX, JSON, Markdown or ICS. The export
              uses the task list&rsquo;s own filter definition, so the two can never disagree about
              what a filter means.
            </p>
          </FeatureEntry>

          <FeatureEntry
            id="security"
            index={4}
            kicker="Security"
            title="Security you can read for yourself"
            visual={<SecurityVisual />}
            flip
            bullets={[
              'Argon2id password hashing at the OWASP baseline',
              'TOTP two-factor sign-in with ten single-use recovery codes',
              'Read-only personal API tokens, stored as a SHA-256 digest',
            ]}
          >
            <p>
              Short-lived access tokens, an HttpOnly refresh cookie paired with a CSRF token, rate
              limited sign-in and a session list you can revoke one entry at a time. Every
              privileged action is written to an audit trail.
            </p>
          </FeatureEntry>

          <FeatureEntry
            id="admin"
            index={5}
            kicker="Administration"
            title="Change the site without a redeploy"
            visual={<AdminVisual />}
            bullets={[
              'Users, roles and suspensions, with a filterable audit log beside them',
              'First-party analytics that honour Do Not Track and expire on a schedule',
              'A maintenance mode that answers everyone except root with a 503',
            ]}
          >
            <p>
              Site name, logos, colours, search metadata, footer links, policy text, feature flags
              and upload limits are all edited in the browser, and every change applies on the next
              request.
            </p>
          </FeatureEntry>
        </div>
      </div>
    </section>
  );
}
