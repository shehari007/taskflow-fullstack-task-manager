/**
 * Questions people search for before they install a self-hosted tool.
 *
 * Exported as data as well as rendered, because the landing page also emits
 * these as `FAQPage` structured data, and the two must be the same text: search
 * engines treat structured data that does not match the visible page as
 * spam. One array makes a mismatch impossible.
 *
 * Every answer is a fact about the code in this repository. Nothing here should
 * be edited into a marketing claim the source does not back up.
 */
export const FAQ: Array<{ question: string; answer: string }> = [
  {
    question: 'Is TaskFlow free to use?',
    answer:
      'Yes. TaskFlow is open source under the MIT licence, including commercial use. There is no paid tier, no seat limit and no feature held back for a hosted plan.',
  },
  {
    question: 'What do I need to self-host it?',
    answer:
      'Node.js 20.9 or newer and PostgreSQL 13 or newer. The API is an Express server that runs well as a single container (a Dockerfile is included), and the web app is a standard Next.js build. Both also deploy to serverless platforms such as Vercel.',
  },
  {
    question: 'Where are uploaded files stored?',
    answer:
      'In PostgreSQL, in the same database as the tasks they belong to. There is no object store to configure, a single pg_dump backs up everything, and deleting a task deletes its files.',
  },
  {
    question: 'Does it support two-factor authentication?',
    answer:
      'Yes. Any account can enrol a standard TOTP authenticator app and receives ten single-use recovery codes. An administrator can require two-factor sign-in for every privileged account.',
  },
  {
    question: 'Can I see my tasks as a Kanban board?',
    answer:
      'Yes. The task page switches between a list and a board with To do, In progress and Done columns. Drag a card to change its status, or use the keyboard: every card has a move menu.',
  },
  {
    question: 'Which formats can I export to?',
    answer:
      'PDF, CSV, XLSX, JSON, Markdown and ICS. An export always contains every task matching the current filter, not only the page you are looking at.',
  },
  {
    question: 'Is there an API?',
    answer:
      'Yes. Personal access tokens give read-only access to your tasks, statistics and profile over a documented REST API, and each token can be limited to the scopes it needs.',
  },
  {
    question: 'Does TaskFlow track visitors?',
    answer:
      'Only with consent, and only first-party. Page views are counted by your own installation, Do Not Track is honoured, and raw events are deleted after a retention period you choose. No third-party script is loaded.',
  },
];

export function Faq() {
  return (
    <section id="faq" className="tf-lp__section" aria-labelledby="faq-heading">
      <div className="tf-container">
        <div className="tf-lp__head">
          <p className="tf-lp__index">
            <b>04</b>
            Questions
          </p>
          <div className="tf-lp__head-body">
            <h2 id="faq-heading" className="tf-lp__h2">
              Asked before installing
            </h2>
          </div>
        </div>

        {/* Native <details>: keyboard and screen-reader support for free, it
            works before hydration, and closed answers are still in the HTML a
            crawler reads. */}
        <ul className="tf-lp__faq" role="list">
          {FAQ.map((item) => (
            <li key={item.question}>
              <details>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
