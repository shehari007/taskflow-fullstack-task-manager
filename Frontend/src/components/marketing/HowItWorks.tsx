const STEPS: Array<{ title: string; body: string }> = [
  {
    title: 'Create your account',
    body: 'An email address and a password is the whole of it. Nothing to connect, no workspace to configure, no sample project to delete. Turn on two-factor sign-in from your security page; it takes a minute.',
  },
  {
    title: 'Capture the work',
    body: 'Press N anywhere to add a task with a priority, a due date, tags and the files that belong with it. Reorder by hand when the plan changes, because it will.',
  },
  {
    title: 'Finish it, then prove it',
    body: 'Move cards across the board as work progresses. Your completion rate and streak are counted as you go, and any view exports as a PDF, a spreadsheet or a calendar.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="tf-lp__section tf-lp__band" aria-labelledby="how-heading">
      <div className="tf-container">
        <div className="tf-lp__head">
          <p className="tf-lp__index">
            <b>02</b>
            How it works
          </p>
          <div className="tf-lp__head-body">
            <h2 id="how-heading" className="tf-lp__h2">
              Three steps, and then you are working
            </h2>
            <p className="tf-lp__lede">
              No onboarding tour, no integrations to authorise and no trial clock.
            </p>
          </div>
        </div>

        {/* An ordered list rather than three cards: the steps happen in this
            order, and a screen reader should say so without relying on the
            numerals being read out as content. `role="list"` is load-bearing:
            WebKit strips list semantics from any list styled
            `list-style: none`, which this one is. */}
        <ol className="tf-lp__steps" role="list">
          {STEPS.map((step, index) => (
            <li key={step.title} className="tf-lp__step">
              <span className="tf-lp__step-num" aria-hidden="true">
                STEP {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
