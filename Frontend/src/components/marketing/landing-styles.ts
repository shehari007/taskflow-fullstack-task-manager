/**
 * Styles for the public landing page.
 *
 * Kept as a string in its own module, and rendered once by `page.tsx` inside a
 * `<style href precedence>` element, rather than added to `globals.css`. The
 * landing page is the only route that uses any of it, and it is the one route a
 * signed-in visitor never sees, so shipping it in the global sheet would put
 * several kilobytes of marketing CSS in front of every dashboard load for no
 * benefit. React dedupes the element by `href`, so re-rendering is free.
 *
 * Everything is prefixed `tf-lp` so that adding a rule here can never reach a
 * component outside this page.
 *
 * The page is drawn as a ledger: ruled paper, a margin line in the brand
 * colour, numbered entries and hairline rules. Colour is kept for actions and
 * for state, which is also how the application itself uses it.
 */
export const LANDING_CSS = `
/* -------------------------------------------------------------------------- */
/* Shell                                                                      */
/* -------------------------------------------------------------------------- */

.tf-lp { display: flex; flex-direction: column; min-height: 100dvh; background: var(--tf-bg); }
.tf-lp main { flex: 1; }

/* Screen-reader-only text. */
.tf-lp__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* -------------------------------------------------------------------------- */
/* Rhythm and typography                                                      */
/* -------------------------------------------------------------------------- */

.tf-lp__section { padding-block: clamp(4rem, 9vw, 7.5rem); border-top: 1px solid var(--tf-border); }

/*
 * Section heads are a two-column ledger entry: the index in the margin, the
 * heading and the lede in the body. Stacked on narrow screens.
 */
.tf-lp__head {
  display: grid;
  gap: 0.75rem 2rem;
  margin-bottom: clamp(2.5rem, 6vw, 4rem);
}
@media (min-width: 900px) {
  .tf-lp__head { grid-template-columns: 11rem minmax(0, 1fr); }
}
.tf-lp__head-body { max-width: 46rem; }

.tf-lp__index {
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
  margin: 0.4rem 0 0;
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tf-text-muted);
}
.tf-lp__index b {
  font-weight: 500;
  color: var(--tf-text);
  color: color-mix(in srgb, var(--tf-brand) 70%, var(--tf-text));
}

.tf-lp__h2 {
  margin: 0 0 1rem;
  font-family: var(--tf-font-display);
  font-size: clamp(2rem, 4.6vw, 3.25rem);
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.tf-lp__h3 {
  margin: 0 0 0.85rem;
  font-family: var(--tf-font-display);
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 680;
  line-height: 1.08;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.tf-lp__lede {
  margin: 0;
  max-width: 60ch;
  color: var(--tf-text-muted);
  font-size: clamp(1rem, 1.45vw, 1.0938rem);
  line-height: 1.7;
}

/* -------------------------------------------------------------------------- */
/* Buttons                                                                    */
/* -------------------------------------------------------------------------- */

.tf-lp__actions { display: flex; flex-wrap: wrap; gap: 0.65rem; }
.tf-lp__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 48px;
  padding-inline: 1.35rem;
  border: 1px solid transparent;
  border-radius: var(--tf-lp-radius);
  font-size: 0.9688rem;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 140ms var(--tf-ease), border-color 140ms var(--tf-ease), transform 140ms var(--tf-ease);
}
.tf-lp__cta:active { transform: translateY(1px); }
.tf-lp__cta--primary {
  background: var(--tf-brand);
  /* Fixed rather than a theme token: this sits on the brand fill, not on a
     surface, so it must not flip with the colour scheme. */
  color: #fff;
}
.tf-lp__cta--primary:hover { background: color-mix(in srgb, var(--tf-brand) 86%, #000); }
.tf-lp__cta--ghost {
  background: transparent;
  border-color: var(--tf-border-strong);
  color: var(--tf-text);
}
.tf-lp__cta--ghost:hover { background: var(--tf-surface); border-color: var(--tf-text-subtle); }
.tf-lp__cta .anticon { font-size: 0.95em; }

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

.tf-lp__hero {
  position: relative;
  overflow: hidden;
  padding-block: clamp(3rem, 8vw, 6.5rem) clamp(3.5rem, 8vw, 6rem);
}

/* Ruled paper, faded out toward the bottom so it never meets the next section
   as a hard edge. Pure decoration, so it is skipped where masks are missing. */
@supports (mask-image: linear-gradient(#000, transparent)) or
          (-webkit-mask-image: linear-gradient(#000, transparent)) {
  .tf-lp__hero::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(
      to bottom,
      transparent 0 39px,
      var(--tf-ruled) 39px 40px
    );
    -webkit-mask-image: linear-gradient(to bottom, #000 30%, transparent 95%);
    mask-image: linear-gradient(to bottom, #000 30%, transparent 95%);
    pointer-events: none;
  }
}

/* The margin line of a ruled notebook, in the brand colour. */
.tf-lp__margin {
  display: none;
  position: absolute;
  top: 0;
  bottom: 0;
  left: max(1rem, calc((100vw - 1200px) / 2 - 1.5rem));
  width: 1px;
  background: color-mix(in srgb, var(--tf-brand) 45%, transparent);
  pointer-events: none;
}
@media (min-width: 1280px) { .tf-lp__margin { display: block; } }

.tf-lp__hero-grid {
  position: relative;
  display: grid;
  gap: clamp(2.75rem, 6vw, 4rem);
  align-items: center;
}
.tf-lp__hero-grid > * { min-width: 0; }
@media (min-width: 1024px) {
  .tf-lp__hero-grid { grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr); }
}

.tf-lp__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 1.5rem;
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--tf-text-muted);
}
.tf-lp__dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 999px;
  background: var(--tf-brand-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tf-brand-accent) 22%, transparent);
}

.tf-lp__title { margin: 0 0 1.5rem; }
.tf-lp__title-name {
  display: block;
  font-family: var(--tf-font-display);
  font-size: clamp(3.25rem, 9vw, 6.75rem);
  font-weight: 760;
  line-height: 0.9;
  letter-spacing: -0.055em;
  color: var(--tf-text);
}
.tf-lp__title-tag {
  display: block;
  max-width: 19ch;
  margin-top: 1rem;
  font-family: var(--tf-font-display);
  font-size: clamp(1.4rem, 3vw, 2.1rem);
  font-weight: 560;
  line-height: 1.12;
  letter-spacing: -0.03em;
  color: var(--tf-text-muted);
  text-wrap: balance;
}

.tf-lp__hero-lede {
  max-width: 50ch;
  margin: 0 0 2rem;
  color: var(--tf-text-muted);
  font-size: clamp(1rem, 1.6vw, 1.125rem);
  line-height: 1.7;
}

.tf-lp__specline {
  display: flex;
  flex-wrap: wrap;
  row-gap: 0.4rem;
  /* Each item carries a divider on its left. The list is pulled left by one
     item's padding and clips its overflow, so the divider of whichever item
     starts a line, including one that wrapped, falls outside and is hidden. */
  margin: 1.75rem 0 0 -0.8rem;
  padding: 0;
  overflow: hidden;
  list-style: none;
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  color: var(--tf-text-muted);
}
.tf-lp__specline li {
  margin-left: -1px;
  padding-inline: 0.8rem;
  border-left: 1px solid var(--tf-border-strong);
  line-height: 1.2;
}

/* -------------------------------------------------------------------------- */
/* Hero sheet (the product preview)                                           */
/* -------------------------------------------------------------------------- */

/* The stamp only overlaps the sheet's bottom edge, never a row: the padding
   leaves it room below the last line at every width. */
.tf-lp__preview { position: relative; margin: 0; padding-bottom: 4.5rem; }
@media (min-width: 1024px) { .tf-lp__preview { padding-bottom: 3rem; } }

.tf-lp__sheet {
  border: 1px solid var(--tf-border);
  border-radius: calc(var(--tf-lp-radius) + 6px);
  background: var(--tf-surface);
  box-shadow: var(--tf-shadow-lg);
  overflow: hidden;
}
.tf-lp__sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1.1rem;
  border-bottom: 1px solid var(--tf-border);
}
.tf-lp__sheet-title { display: flex; align-items: baseline; gap: 0.6rem; min-width: 0; }
.tf-lp__sheet-title b {
  font-family: var(--tf-font-display);
  font-size: 1.05rem;
  font-weight: 680;
  letter-spacing: -0.02em;
}
.tf-lp__sheet-title span { font-family: var(--tf-font-mono); font-size: 0.75rem; color: var(--tf-text-muted); }
.tf-lp__sheet-count { font-family: var(--tf-font-mono); font-size: 0.75rem; color: var(--tf-text-muted); white-space: nowrap; }
.tf-lp__progress { height: 3px; background: var(--tf-border-subtle); }
.tf-lp__progress span { display: block; height: 100%; background: var(--tf-brand-accent); }

.tf-lp__lines { margin: 0; padding: 0.35rem 0; list-style: none; }
.tf-lp__line {
  display: grid;
  grid-template-columns: 1.1rem minmax(0, 1fr) auto;
  gap: 0.85rem;
  align-items: start;
  padding: 0.8rem 1.1rem;
  border-bottom: 1px solid var(--tf-border-subtle);
}
.tf-lp__line:last-child { border-bottom: 0; }
.tf-lp__box {
  width: 1.05rem;
  height: 1.05rem;
  margin-top: 0.12rem;
  border: 1.5px solid var(--tf-border-strong);
  border-radius: 4px;
}
.tf-lp__box--done {
  border-color: var(--tf-brand-accent);
  background: var(--tf-brand-accent);
  position: relative;
}
.tf-lp__box--done::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.tf-lp__line-title { margin: 0 0 0.35rem; font-size: 0.9375rem; font-weight: 560; overflow-wrap: anywhere; }
.tf-lp__line--done .tf-lp__line-title { color: var(--tf-text-subtle); text-decoration: line-through; text-decoration-thickness: 1px; }
.tf-lp__line-meta { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.tf-lp__due {
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  color: var(--tf-text-muted);
  white-space: nowrap;
  padding-top: 0.15rem;
}
.tf-lp__due--late { color: #c2412d; }
[data-theme='dark'] .tf-lp__due--late { color: #f08a72; }

/* Labels: status and priority as words on a quiet fill, never colour alone. */
.tf-lp__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  background: var(--tf-surface-sunken);
  color: var(--tf-text-muted);
  font-size: 0.7188rem;
  font-weight: 550;
  line-height: 1.5;
}
.tf-lp__tag i {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
}
.tf-lp__tag--urgent { color: #b42318; background: color-mix(in srgb, #b42318 10%, var(--tf-surface)); }
.tf-lp__tag--high { color: #a15c07; background: color-mix(in srgb, #a15c07 11%, var(--tf-surface)); }
.tf-lp__tag--progress { color: var(--tf-brand); background: color-mix(in srgb, var(--tf-brand) 10%, var(--tf-surface)); }
[data-theme='dark'] .tf-lp__tag--urgent { color: #f59a8f; }
[data-theme='dark'] .tf-lp__tag--high { color: #f0b860; }
[data-theme='dark'] .tf-lp__tag--progress { color: color-mix(in srgb, var(--tf-brand) 55%, #fff); }

/* The ink card that overlaps the sheet's corner. */
.tf-lp__stamp {
  position: absolute;
  right: clamp(-0.5rem, -1vw, 0rem);
  bottom: 0;
  display: grid;
  grid-template-columns: auto auto;
  gap: 0.2rem 1.5rem;
  margin: 0;
  padding: 0.95rem 1.15rem;
  border-radius: calc(var(--tf-lp-radius) + 4px);
  background: var(--tf-ink);
  color: var(--tf-ink-text);
  box-shadow: var(--tf-shadow-lg);
}
[data-theme='dark'] .tf-lp__stamp { border: 1px solid var(--tf-ink-border); }
.tf-lp__stamp dt {
  font-family: var(--tf-font-mono);
  font-size: 0.6563rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tf-ink-muted);
}
.tf-lp__stamp dd {
  grid-row: 2;
  margin: 0;
  font-family: var(--tf-font-display);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

/* -------------------------------------------------------------------------- */
/* Feature entries                                                            */
/* -------------------------------------------------------------------------- */

.tf-lp__feature {
  position: relative;
  display: grid;
  gap: clamp(2rem, 5vw, 3rem);
  padding-block: clamp(2.75rem, 6vw, 4.5rem);
  border-top: 1px solid var(--tf-border);
  align-items: center;
}
.tf-lp__feature > * { min-width: 0; }
.tf-lp__feature:first-child { border-top: 0; padding-top: 0; }
.tf-lp__feature:last-child { padding-bottom: 0; }
@media (min-width: 1024px) {
  .tf-lp__feature { grid-template-columns: 11rem minmax(0, 0.95fr) minmax(0, 1.05fr); gap: 2rem clamp(2.5rem, 5vw, 4rem); }
  /* The visual swaps sides every other entry; the index stays in the margin. */
  .tf-lp__feature--flip .tf-lp__feature-copy { order: 3; }
  .tf-lp__feature--flip .tf-lp__feature-visual { order: 2; }
  .tf-lp__feature .tf-lp__index { align-self: start; margin-top: 0.6rem; }
}

/* An alias anchor. Zero-height at the top of its entry, so jumping to it and
   jumping to the entry itself land in the same place. */
.tf-lp__anchor { position: absolute; top: 0; left: 0; width: 0; height: 0; }

.tf-lp__feature-copy .tf-lp__lede { font-size: 1rem; }

.tf-lp__bullets {
  display: grid;
  gap: 0.55rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}
.tf-lp__bullets li {
  position: relative;
  padding-left: 1.35rem;
  color: var(--tf-text);
  font-size: 0.9375rem;
  line-height: 1.55;
}
.tf-lp__bullets li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.72em;
  width: 0.65rem;
  height: 1.5px;
  background: var(--tf-brand);
}

/* -------------------------------------------------------------------------- */
/* Mock chrome shared by the feature visuals                                  */
/* -------------------------------------------------------------------------- */

.tf-lp__mock {
  border: 1px solid var(--tf-border);
  border-radius: calc(var(--tf-lp-radius) + 6px);
  background: var(--tf-surface);
  box-shadow: var(--tf-shadow-lg);
  overflow: hidden;
  text-align: left;
}
.tf-lp__mock-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 1rem;
  border-bottom: 1px solid var(--tf-border);
  font-family: var(--tf-font-mono);
  font-size: 0.7188rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--tf-text-muted);
}
.tf-lp__mock-bar i { font-style: normal; color: var(--tf-text-subtle); text-transform: none; letter-spacing: 0; }
.tf-lp__mock-body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: clamp(0.75rem, 2.5vw, 1.1rem);
  background: var(--tf-bg);
}

.tf-lp__row {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--tf-border);
  border-radius: var(--tf-lp-radius);
  background: var(--tf-surface);
  font-size: 0.875rem;
}
.tf-lp__row--stack { display: block; }
.tf-lp__check { flex: none; font-size: 1.05rem; color: var(--tf-text-subtle); }
.tf-lp__check--done { color: var(--tf-brand-accent); }
.tf-lp__row-main { flex: 1; min-width: 0; }
.tf-lp__row-title { margin: 0; font-weight: 560; overflow-wrap: anywhere; }
.tf-lp__row-title--spaced { margin-bottom: 0.5rem; }
.tf-lp__row-note { margin: 0.1rem 0 0; color: var(--tf-text-muted); font-size: 0.8125rem; }
.tf-lp__ext {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: var(--tf-lp-radius);
  background: var(--tf-surface-sunken);
  color: var(--tf-text-muted);
  font-family: var(--tf-font-mono);
  font-size: 0.6563rem;
  font-weight: 600;
}
.tf-lp__pill {
  flex: none;
  padding: 0.05rem 0.5rem;
  border: 1px solid var(--tf-border);
  border-radius: 4px;
  color: var(--tf-text-muted);
  font-family: var(--tf-font-mono);
  font-size: 0.7188rem;
  white-space: nowrap;
}
.tf-lp__formats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(88px, 1fr));
  gap: 0.5rem;
}
.tf-lp__format {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem 0.6rem;
  border: 1px solid var(--tf-border);
  border-radius: var(--tf-lp-radius);
  background: var(--tf-surface);
}
.tf-lp__format b { font-family: var(--tf-font-mono); font-size: 0.875rem; font-weight: 600; }
.tf-lp__format span { color: var(--tf-text-muted); font-size: 0.75rem; }

/* A switch drawn in CSS rather than an antd Switch: the real control is
   focusable, and this whole panel sits inside aria-hidden, where a tab stop
   would be a keyboard trap with nothing to announce it. */
.tf-lp__switch {
  flex: none;
  width: 34px;
  height: 20px;
  padding: 3px;
  border-radius: 999px;
  background: var(--tf-border-strong);
  display: flex;
  justify-content: flex-start;
}
.tf-lp__switch span { width: 14px; height: 14px; border-radius: 999px; background: var(--tf-surface); }
.tf-lp__switch--on { background: var(--tf-brand); justify-content: flex-end; }
.tf-lp__switch--on span { background: #fff; }

.tf-lp__url {
  display: block;
  padding: 0.55rem 0.75rem;
  border: 1px dashed var(--tf-border-strong);
  border-radius: var(--tf-lp-radius);
  background: var(--tf-surface);
  color: var(--tf-text-muted);
  font-family: var(--tf-font-mono);
  font-size: 0.7188rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.tf-lp__chips { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.tf-lp__chip {
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--tf-border);
  border-radius: 4px;
  background: var(--tf-surface);
  color: var(--tf-text-muted);
  font-size: 0.7813rem;
}
.tf-lp__chip--on {
  border-color: color-mix(in srgb, var(--tf-brand) 40%, transparent);
  background: color-mix(in srgb, var(--tf-brand) 9%, var(--tf-surface));
  color: color-mix(in srgb, var(--tf-brand) 70%, var(--tf-text));
  font-weight: 600;
}
.tf-lp__meter { height: 6px; border-radius: 999px; background: var(--tf-surface-sunken); overflow: hidden; }
.tf-lp__meter span { display: block; height: 100%; border-radius: 999px; background: var(--tf-brand); }

/* The miniature board in the tasks entry. */
.tf-lp__board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem; }
.tf-lp__col { display: flex; flex-direction: column; gap: 0.4rem; min-width: 0; }
.tf-lp__col-head {
  display: flex;
  justify-content: space-between;
  padding: 0 0.15rem 0.2rem;
  font-family: var(--tf-font-mono);
  font-size: 0.6563rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tf-text-muted);
}
.tf-lp__card {
  padding: 0.55rem 0.6rem;
  border: 1px solid var(--tf-border);
  border-radius: var(--tf-lp-radius);
  background: var(--tf-surface);
  font-size: 0.7813rem;
  font-weight: 550;
  line-height: 1.35;
}
.tf-lp__card small {
  display: block;
  margin-top: 0.3rem;
  font-family: var(--tf-font-mono);
  font-size: 0.6563rem;
  font-weight: 400;
  color: var(--tf-text-muted);
}
.tf-lp__card--lifted {
  border-color: color-mix(in srgb, var(--tf-brand) 55%, transparent);
  box-shadow: var(--tf-shadow-lg);
  transform: rotate(-1.5deg);
}
.tf-lp__card--done { color: var(--tf-text-subtle); text-decoration: line-through; }

/* -------------------------------------------------------------------------- */
/* How it works: the ink band                                                 */
/* -------------------------------------------------------------------------- */

.tf-lp__band {
  background: var(--tf-ink);
  color: var(--tf-ink-text);
  border-top: 0;
}
[data-theme='dark'] .tf-lp__band { border-block: 1px solid var(--tf-ink-border); }
.tf-lp__band .tf-lp__lede,
.tf-lp__band .tf-lp__index { color: var(--tf-ink-muted); }
.tf-lp__band .tf-lp__index b { color: var(--tf-ink-text); }

.tf-lp__steps {
  display: grid;
  gap: 0;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--tf-ink-border);
}
.tf-lp__step { padding: 1.5rem 1.5rem 0.5rem 0; }
@media (min-width: 900px) {
  .tf-lp__step + .tf-lp__step { padding-left: 1.5rem; border-left: 1px solid var(--tf-ink-border); }
}
.tf-lp__step-num {
  display: block;
  margin-bottom: 1.5rem;
  font-family: var(--tf-font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  color: var(--tf-ink-muted);
}
.tf-lp__step h3 {
  margin: 0 0 0.6rem;
  font-family: var(--tf-font-display);
  font-size: 1.5rem;
  font-weight: 650;
  letter-spacing: -0.025em;
}
.tf-lp__step p { margin: 0; color: var(--tf-ink-muted); font-size: 0.9688rem; line-height: 1.7; }

/* -------------------------------------------------------------------------- */
/* Specifications: a ledger table                                             */
/* -------------------------------------------------------------------------- */

.tf-lp__ledger { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--tf-text); }
.tf-lp__entry {
  display: grid;
  gap: 0.35rem 2rem;
  padding-block: 1.25rem;
  border-bottom: 1px solid var(--tf-border);
  align-items: baseline;
}
@media (min-width: 760px) {
  .tf-lp__entry { grid-template-columns: 11rem 13rem minmax(0, 1fr); }
}
.tf-lp__entry-value {
  margin: 0;
  font-family: var(--tf-font-mono);
  font-size: clamp(1.35rem, 2.4vw, 1.75rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}
.tf-lp__entry-label { margin: 0; font-weight: 600; }
.tf-lp__entry-note { margin: 0; color: var(--tf-text-muted); font-size: 0.9375rem; line-height: 1.65; }

/* -------------------------------------------------------------------------- */
/* FAQ                                                                        */
/* -------------------------------------------------------------------------- */

.tf-lp__faq { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--tf-text); }
.tf-lp__faq li { border-bottom: 1px solid var(--tf-border); }
.tf-lp__faq summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding-block: 1.2rem;
  cursor: pointer;
  list-style: none;
  font-family: var(--tf-font-display);
  font-size: clamp(1.05rem, 1.8vw, 1.25rem);
  font-weight: 620;
  letter-spacing: -0.015em;
}
.tf-lp__faq summary::-webkit-details-marker { display: none; }
.tf-lp__faq summary::after {
  content: '+';
  flex: none;
  font-family: var(--tf-font-mono);
  font-size: 1.1rem;
  font-weight: 400;
  color: var(--tf-text-muted);
  transition: transform 160ms var(--tf-ease);
}
.tf-lp__faq details[open] summary::after { transform: rotate(45deg); }
.tf-lp__faq summary:hover { color: color-mix(in srgb, var(--tf-brand) 70%, var(--tf-text)); }
.tf-lp__faq details p {
  max-width: 68ch;
  margin: 0 0 1.35rem;
  color: var(--tf-text-muted);
  line-height: 1.7;
}

/* -------------------------------------------------------------------------- */
/* Closing                                                                    */
/* -------------------------------------------------------------------------- */

.tf-lp__closing {
  display: grid;
  gap: 2rem;
  align-items: end;
}
@media (min-width: 900px) {
  .tf-lp__closing { grid-template-columns: minmax(0, 1fr) auto; }
}
.tf-lp__closing-title {
  margin: 0;
  font-family: var(--tf-font-display);
  font-size: clamp(2.5rem, 7vw, 5.25rem);
  font-weight: 740;
  line-height: 0.95;
  letter-spacing: -0.05em;
  text-wrap: balance;
}
.tf-lp__closing-title span { display: block; color: var(--tf-text-subtle); }
.tf-lp__closing .tf-lp__lede { margin-top: 1.25rem; max-width: 46ch; }
.tf-lp__closing-note { margin: 1rem 0 0; color: var(--tf-text-muted); font-size: 0.875rem; }
.tf-lp__closing-note a { color: inherit; text-underline-offset: 3px; }
.tf-lp__closing-note a:hover { color: var(--tf-text); }
`;
