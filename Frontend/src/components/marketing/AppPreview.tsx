import { PRIORITY_META, STATUS_META } from '@/components/tasks/task-utils';

/**
 * A drawn preview of a day's task list, for the hero.
 *
 * There is no screenshot to embed, and inventing one would misrepresent the
 * product the first time it changed. The labels come from `STATUS_META` and
 * `PRIORITY_META`, the same definitions the application renders, so the words
 * on this sheet cannot drift from the words in the app.
 *
 * Plain server-rendered markup on purpose. The landing page is the first thing
 * a visitor downloads, and pulling Ant Design's Tag into it would ship a client
 * bundle to draw four static labels.
 *
 * Nothing inside is focusable, which matters: the panel is `aria-hidden`, and a
 * tab stop inside hidden content is a keyboard trap with nothing to announce
 * it. The figcaption carries the description instead.
 */
interface Line {
  title: string;
  due: string;
  late?: boolean;
  done?: boolean;
  tags: Array<{ label: string; tone?: 'urgent' | 'high' | 'progress' }>;
}

const LINES: Line[] = [
  {
    title: 'Draft the Q3 roadmap',
    due: '18 Sep 17:00',
    tags: [
      { label: STATUS_META.in_progress.label, tone: 'progress' },
      { label: `${PRIORITY_META.high.label} priority`, tone: 'high' },
      { label: '#planning' },
    ],
  },
  {
    title: 'Rotate the API signing keys',
    due: 'Overdue · 2d',
    late: true,
    tags: [
      { label: STATUS_META.todo.label },
      { label: `${PRIORITY_META.urgent.label} priority`, tone: 'urgent' },
    ],
  },
  {
    title: 'Review the security checklist',
    due: '19 Sep 09:30',
    tags: [{ label: STATUS_META.todo.label }, { label: '#security' }, { label: '2 files' }],
  },
  {
    title: 'Send the sprint report',
    due: 'Done',
    done: true,
    tags: [{ label: STATUS_META.done.label }, { label: '#reporting' }],
  },
];

export function AppPreview({ siteName }: { siteName: string }) {
  return (
    <figure className="tf-lp__preview">
      <div aria-hidden="true">
        <div className="tf-lp__sheet">
          <div className="tf-lp__sheet-head">
            <p className="tf-lp__sheet-title" style={{ margin: 0 }}>
              <b>Today</b>
              <span>Thu 17 Sep</span>
            </p>
            <span className="tf-lp__sheet-count">5 / 12 done</span>
          </div>
          <div className="tf-lp__progress">
            {/* Inline width because it is data rather than styling. */}
            <span style={{ width: '42%' }} />
          </div>

          <ul className="tf-lp__lines">
            {LINES.map((line) => (
              <li
                key={line.title}
                className={line.done ? 'tf-lp__line tf-lp__line--done' : 'tf-lp__line'}
              >
                <span className={line.done ? 'tf-lp__box tf-lp__box--done' : 'tf-lp__box'} />
                <div>
                  <p className="tf-lp__line-title">{line.title}</p>
                  <div className="tf-lp__line-meta">
                    {line.tags.map((tag) => (
                      <span
                        key={tag.label}
                        className={tag.tone ? `tf-lp__tag tf-lp__tag--${tag.tone}` : 'tf-lp__tag'}
                      >
                        {tag.tone ? <i /> : null}
                        {tag.label}
                      </span>
                    ))}
                  </div>
                </div>
                <span className={line.late ? 'tf-lp__due tf-lp__due--late' : 'tf-lp__due'}>
                  {line.due}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <dl className="tf-lp__stamp">
          <dt>Streak</dt>
          <dd>12 days</dd>
          <dt>This week</dt>
          <dd>9 done</dd>
        </dl>
      </div>

      <figcaption className="tf-lp__sr">
        An illustration of a day in {siteName}: four example tasks with their status, priority, tags
        and due dates, one of them overdue and one completed, above a progress bar showing five of
        twelve tasks done, a twelve-day streak and nine tasks finished this week. The tasks are made
        up for this illustration.
      </figcaption>
    </figure>
  );
}
