# Changelog

## 3.0.0

### Added

- **Kanban board.** The task page switches between a list and a board with To do,
  In progress and Done columns (`?view=board`). Cards move by drag and drop or
  from their menu, so every move also works from the keyboard and on touch
  screens. Moves are drawn immediately, reconciled with the server afterwards,
  and announced to screen readers. Each column can add a task straight into it.
- **Keyboard shortcuts**: <kbd>N</kbd> new task, <kbd>/</kbd> search,
  <kbd>V</kbd> list/board, <kbd>G</kbd> then a letter to navigate, <kbd>?</kbd>
  for the reference. Also reachable from the account menu.
- **Social preview image** generated at `/og` from the branding settings, used
  whenever no image has been uploaded.
- **Structured data** on the landing page: `SoftwareApplication` and `FAQPage`,
  plus `WebSite` site-wide.
- **FAQ section** on the landing page.
- **Unit tests** for the API (`npm test`): settings defaults, password hashing,
  encryption, API tokens, TOTP replay protection and request schemas.
- **ESLint** for the web app (`npm run lint`), on the Next.js 16 flat config,
  and a committed Prettier config.

### Changed

- **New visual design** across the landing page, sign-in pages and the app: warm
  paper neutrals, an ink-blue primary and moss-green accent, Bricolage Grotesque
  headings, Geist for the interface and Geist Mono for figures, hairline rules in
  place of shadows. In dark mode a dark brand colour is lightened automatically
  until it stays readable.
- **Landing page** rewritten around a ruled-ledger layout with a drawn product
  preview, numbered feature entries with much shorter copy, and no client-side
  JavaScript for the preview.
- **Search defaults**: a keyword-led title and a description within the length
  search results display.
- Dependencies updated across both packages (Next.js 16.5, React 19.3, Ant
  Design 6.7, Express 5.3, Zod 4.6, TypeScript 6); `npm audit` reports none.
- The CI and CodeQL workflows are manual-only (`workflow_dispatch`).
- Repository links point at `shehari007/taskflow-fullstack-task-manager`.

### Fixed

- Every signed-in page hydrated with a mismatch and was rebuilt on the client:
  the mobile navigation drawer was force-rendered into the server HTML.
- The dashboard's "New task" buttons linked to `/tasks?new=1`, which never
  opened the form.
- The landing, legal and contact pages had no `og:image`: their own
  `openGraph` replaced the layout's, image included.
- The sitemap listed `/login` and `/register`, which are `noindex`, and the
  home page even when it only redirects; it now lists only indexable pages and
  sends `lastmod` only where a real date exists.
- Empty policy pages were indexable; they are now `noindex` until written.
- `cookies()` errors were swallowed in server data loaders, printing "Could not
  reach the API" for every route during `next build`.
- Deprecated Ant Design props (`Drawer` `width`/`height`, `Statistic`
  `valueStyle`, `Space` `direction`) replaced.
- The theme script is injected through `next/script` instead of a raw
  `<script>` element.

### Upgrading

Run `npm run db:migrate`. Migration `0003` moves untouched 2.x defaults
(colours, radius, tagline, search copy, version, repository links) to the 3.0
values and leaves anything an administrator changed alone.
