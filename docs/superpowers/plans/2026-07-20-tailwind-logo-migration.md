# Tailwind and Brand Logo Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all component-level vanilla CSS on the Learn 2 Love landing page with Tailwind CSS v4 utilities and render the original wordmark in palette-correct navbar and footer states.

**Architecture:** Keep the current page structure and interaction libraries, move design tokens into Tailwind v4 `@theme`, store repeated static utility strings in a typed `app/lib/tailwind.ts` map, and render an accessible reusable `BrandWordmark` component. Replace styling-class animation queries with stable `data-*` hooks so Tailwind class changes do not affect GSAP.

**Tech Stack:** Next.js 16.2.10 App Router, React 19.2.4, TypeScript 5, Tailwind CSS v4, Motion 12, GSAP 3, ScrollTrigger, Lenis, Node's built-in test runner.

## Global Constraints

- Preserve all existing page copy, section order, media, responsive behavior, accessibility semantics, and motion behavior.
- Preserve exact brand colors: burgundy `#A91F58`, deep wine `#74163E`, soft pink `#EAA4BD`, cream `#F6E4B3`, pale yellow `#F3F7A3`, off-white `#FFF9EE`, and dark text `#321822`.
- Preserve Instrument Sans and DM Serif Display as the sans-serif and serif roles.
- Do not add `@apply`, CSS modules, component selectors, a class-merging dependency, or a newly traced logo asset.
- Keep `app/globals.css` limited to `@import "tailwindcss"`, `@theme`, and custom keyframes.
- Use `max-[1120px]:`, `max-[900px]:`, and `max-[640px]:` for the existing responsive thresholds.
- Do not apply Tailwind transform utilities to elements whose transforms are written by GSAP.
- Do not stage or commit pre-existing application changes unless the user explicitly authorizes it; use test and diff checkpoints instead.
- Read and follow the bundled Next.js 16.2.10 guidance in `node_modules/next/dist/docs/01-app/01-getting-started/11-css.md`, `12-images.md`, and `05-server-and-client-components.md` before implementation.

---

## File Structure

- Create `tests/tailwind-migration.test.mjs`: static migration contract using `node:test`.
- Create `app/lib/tailwind.ts`: typed composition helper and statically discoverable reusable Tailwind utility maps.
- Create `app/ui/brand-wordmark.tsx`: accessible original-wordmark renderer with cream and burgundy tones.
- Modify `app/globals.css`: reduce to Tailwind import, theme tokens, and keyframes.
- Modify `app/layout.tsx`: apply global presentation through Tailwind utilities on `<html>` and `<body>`.
- Modify `app/page.tsx`: replace every legacy styling class with Tailwind utilities from `app/lib/tailwind.ts`, update animation hooks, and use `BrandWordmark`.

---

### Task 1: Establish the failing migration contract

**Files:**
- Create: `tests/tailwind-migration.test.mjs`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: current `app/globals.css` and `app/page.tsx` as UTF-8 source.
- Produces: a standalone command, `node --test tests/tailwind-migration.test.mjs`, that defines the migration completion contract.

- [ ] **Step 1: Write the migration contract**

Create `tests/tailwind-migration.test.mjs` with:

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [globals, layout, page] = await Promise.all([
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
]);

const legacyClassNames = [
  "skip-link",
  "scroll-progress",
  "site-header",
  "site-header--scrolled",
  "desktop-nav",
  "nav-cta",
  "menu-toggle",
  "mobile-menu",
  "hero-copy",
  "hero-title",
  "hero-collage",
  "marquee__track",
  "section-shell",
  "about-grid",
  "event-card",
  "offer-grid",
  "why-grid",
  "experience-stage",
  "experience-scroller",
  "experience-track",
  "experience-progress__fill",
  "moments-grid",
  "journal-grid",
  "partnership-grid",
  "team-grid",
  "join-inner",
  "site-footer",
  "footer-wordmark",
];

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("global CSS contains only Tailwind setup, theme tokens, and keyframes", () => {
  assert.match(globals, /^@import\s+["']tailwindcss["'];/);
  assert.match(globals, /@theme\s*{/);
  assert.doesNotMatch(globals, /@apply\b/);
  assert.doesNotMatch(globals, /@media\b/);
  assert.doesNotMatch(
    globals,
    /^\s*(?:\.|#|:root\b|html\b|body\b|main\b|section\b|h[1-6]\b|p\b|a\b|button\b|img\b|\*)/m,
  );
});

test("legacy classes are no longer emitted directly by page markup", () => {
  for (const className of legacyClassNames) {
    const directClass = new RegExp(
      `className=(?:\\{)?[\\`"'][^\\`"']*\\b${escapeRegExp(className)}\\b`,
    );
    assert.doesNotMatch(page, directClass, className);
  }
});

test("the original wordmark has palette-aligned states", () => {
  assert.match(page, /BrandWordmark/);
  assert.match(page, /tone=\{scrolled \? "burgundy" : "cream"\}/);
  assert.doesNotMatch(page, /\binvert\b/);
  assert.doesNotMatch(page, /Learn<span>2<\/span>Love\./);
  assert.match(
    page,
    /<footer[\s\S]*?<BrandWordmark[\s\S]*?tone="cream"[\s\S]*?<\/footer>/,
  );
});

test("GSAP experience queries use data hooks instead of styling classes", () => {
  for (const hook of [
    "data-experience-stage",
    "data-experience-scroller",
    "data-experience-track",
    "data-experience-progress",
  ]) {
    assert.match(page, new RegExp(hook));
  }
  assert.doesNotMatch(page, /querySelector<HTMLElement>\("\.experience-/);
});

test("layout owns global Tailwind presentation", () => {
  assert.match(layout, /className="[^"]*bg-off-white/);
  assert.match(layout, /className="[^"]*font-sans/);
  assert.match(layout, /selection:bg-burgundy/);
});
```

- [ ] **Step 2: Run the contract and verify RED**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
```

Expected: FAIL because `globals.css` still contains component selectors, `page.tsx` still emits legacy classes, the scroll logo still uses `invert`, the footer still uses typed logo text, and GSAP still queries `.experience-*` selectors.

- [ ] **Step 3: Record a clean test checkpoint**

Run:

```powershell
git diff -- tests/tailwind-migration.test.mjs
git status --short
```

Expected: the new test is untracked and no pre-existing application file has been staged.

---

### Task 2: Add Tailwind theme primitives and the original wordmark component

**Files:**
- Create: `app/lib/tailwind.ts`
- Create: `app/ui/brand-wordmark.tsx`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Produces: `cx(...values: ClassValue[]): string` for conditional raw utility strings.
- Produces: `tw(...keys: Array<TailwindStyleKey | false | null | undefined>): string` for reusable named utility groups.
- Produces: `BrandWordmark({ tone, className })`, where `tone` is `"cream" | "burgundy"` and defaults to `"cream"`.
- Consumes: `logo-wordmark.png` at `/images/learn2love/logo-wordmark.png`.

- [ ] **Step 1: Add helper-level assertions to the test**

Append to `tests/tailwind-migration.test.mjs`:

```js
const [tailwindHelpers, brandWordmark] = await Promise.all([
  readFile(new URL("../app/lib/tailwind.ts", import.meta.url), "utf8"),
  readFile(new URL("../app/ui/brand-wordmark.tsx", import.meta.url), "utf8"),
]);

test("Tailwind helpers stay statically discoverable and dependency-free", () => {
  assert.match(tailwindHelpers, /export function cx/);
  assert.match(tailwindHelpers, /export function tw/);
  assert.doesNotMatch(tailwindHelpers, /clsx|tailwind-merge|cva/);
});

test("BrandWordmark uses the original alpha asset as a colorable mask", () => {
  assert.match(brandWordmark, /logo-wordmark\.png/);
  assert.match(brandWordmark, /bg-cream/);
  assert.match(brandWordmark, /bg-burgundy/);
  assert.match(brandWordmark, /mask/);
  assert.match(brandWordmark, /aria-hidden/);
});
```

- [ ] **Step 2: Run the helper assertions and verify RED**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
```

Expected: FAIL with `ENOENT` for `app/lib/tailwind.ts` or `app/ui/brand-wordmark.tsx`.

- [ ] **Step 3: Create the typed utility composition layer**

Create `app/lib/tailwind.ts` with this public shape and seed shared styles:

```ts
export type ClassValue = string | false | null | undefined;

export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

export const tailwindStyles = {
  main: "overflow-clip [&>section]:scroll-mt-[84px] [&_img]:object-cover",
  section:
    "relative py-[clamp(90px,11vw,170px)] max-[640px]:py-[82px]",
  sectionShell:
    "mx-auto w-[min(calc(100%-48px),1380px)] max-[900px]:w-[min(calc(100%-36px),1380px)] max-[640px]:w-[min(calc(100%-28px),1380px)]",
  eyebrow:
    "mb-[22px] flex items-center gap-2.5 text-[0.72rem] font-bold uppercase tracking-[0.13em] text-burgundy before:h-px before:w-[22px] before:bg-current before:content-['']",
  eyebrowLight: "text-cream",
  headingTwo:
    "mb-0 text-[clamp(3.5rem,7.2vw,7.7rem)] font-[650] leading-[0.91] tracking-[-0.065em] max-[640px]:text-[clamp(3.2rem,15vw,5.2rem)] [&_em]:font-serif [&_em]:font-normal [&_em]:tracking-[-0.035em]",
  button:
    "relative inline-flex min-h-[54px] items-center justify-center gap-[22px] overflow-hidden rounded-full border border-transparent px-6 text-[0.78rem] font-bold tracking-[0.02em] transition-[color,background-color,border-color,transform] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[3px] max-[640px]:min-h-[51px] max-[640px]:px-[19px]",
  textLink:
    "inline-flex w-fit items-center gap-3.5 border-b border-current pb-[5px] text-[0.82rem] font-bold",
} as const;

export type TailwindStyleKey = keyof typeof tailwindStyles;

export function tw(
  ...keys: Array<TailwindStyleKey | false | null | undefined>
): string {
  return keys
    .filter((key): key is TailwindStyleKey => Boolean(key))
    .map((key) => tailwindStyles[key])
    .join(" ");
}
```

The later tasks extend `tailwindStyles` with explicit camelCase keys for each migrated section. All values remain literal strings in this file so Tailwind v4 can discover them.

- [ ] **Step 4: Create the reusable original wordmark**

Create `app/ui/brand-wordmark.tsx`:

```tsx
import { cx } from "../lib/tailwind";

type BrandWordmarkProps = {
  tone?: "cream" | "burgundy";
  className?: string;
};

export function BrandWordmark({
  tone = "cream",
  className,
}: BrandWordmarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "block aspect-[913/154] bg-current [mask-image:url('/images/learn2love/logo-wordmark.png')] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-image:url('/images/learn2love/logo-wordmark.png')] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]",
        tone === "cream" ? "text-cream" : "text-burgundy",
        className,
      )}
    />
  );
}
```

If browser verification shows that `bg-current` is not emitted by the installed Tailwind build, replace `bg-current` with `[background-color:currentColor]`; do not introduce a CSS selector.

- [ ] **Step 5: Reduce `globals.css` to Tailwind v4 configuration**

Replace `app/globals.css` with:

```css
@import "tailwindcss";

@theme {
  --font-sans: "Instrument Sans", Arial, sans-serif;
  --font-serif: "DM Serif Display", Georgia, serif;
  --color-burgundy: #a91f58;
  --color-deep-wine: #74163e;
  --color-soft-pink: #eaa4bd;
  --color-cream: #f6e4b3;
  --color-pale-yellow: #f3f7a3;
  --color-off-white: #fff9ee;
  --color-dark-text: #321822;
  --color-muted-text: #755f68;
  --shadow-soft: 0 22px 70px rgba(70, 18, 44, 0.16);
  --animate-marquee: marquee 28s linear infinite;
  --animate-scan-line: scan-line 5.5s linear infinite;
}

@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}

@keyframes scan-line {
  from {
    transform: translateY(-100%);
  }

  to {
    transform: translateY(500%);
  }
}
```

- [ ] **Step 6: Apply global utilities in `layout.tsx`**

Render the document shell as:

```tsx
<html lang="en-ID" className="scroll-auto bg-off-white">
  <body className="overflow-x-hidden bg-off-white font-sans text-[16px] leading-[1.5] text-dark-text [text-rendering:optimizeLegibility] selection:bg-burgundy selection:text-off-white">
    {children}
  </body>
</html>
```

- [ ] **Step 7: Run targeted checks**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
npm run lint
```

Expected: helper and wordmark tests PASS; the overall migration contract remains RED because `page.tsx` still emits legacy classes.

- [ ] **Step 8: Record a diff checkpoint**

Run:

```powershell
git diff -- app/globals.css app/layout.tsx app/lib/tailwind.ts app/ui/brand-wordmark.tsx tests/tailwind-migration.test.mjs
```

Expected: only the theme foundation, helpers, wordmark, layout classes, and migration test appear in this checkpoint.

---

### Task 3: Migrate global primitives, header, mobile menu, hero, and marquee

**Files:**
- Modify: `app/lib/tailwind.ts`
- Modify: `app/page.tsx:69-466`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: `tw`, `cx`, and `BrandWordmark` from Task 2.
- Produces: palette-correct navbar wordmark states, Tailwind-only header/hero markup, and stable body/menu behavior.

- [ ] **Step 1: Add header and hero source assertions**

Append:

```js
test("header and hero styling are Tailwind-backed", () => {
  assert.match(page, /tw\("siteHeader"/);
  assert.match(page, /tw\("hero"/);
  assert.match(page, /tw\("marqueeTrack"/);
  assert.match(page, /classList\.toggle\("overflow-hidden", menuOpen\)/);
});
```

- [ ] **Step 2: Run the new assertion and verify RED**

Run `node --test tests/tailwind-migration.test.mjs`.

Expected: FAIL because `page.tsx` has not imported or used `tw` and `BrandWordmark`.

- [ ] **Step 3: Extend the static utility map**

Add camelCase keys for the legacy groups below, translating every declaration and responsive override from `globals.css` into literal Tailwind utility strings:

```ts
skipLink:
  "fixed left-3 top-2.5 z-[1000] -translate-y-[140%] rounded-full bg-dark-text px-[18px] py-3 text-off-white transition-transform duration-200 focus:translate-y-0",
scrollProgress:
  "fixed inset-x-0 top-0 z-[1001] h-[3px] origin-left bg-pale-yellow",
siteHeader:
  "fixed inset-x-6 top-[18px] z-[100] grid h-16 grid-cols-[1fr_auto_1fr] items-center rounded-full border border-transparent px-[22px] text-cream transition-[color,background-color,border-color,box-shadow,backdrop-filter] duration-350 max-[900px]:inset-x-3 max-[900px]:top-2.5 max-[900px]:h-[58px] max-[900px]:grid-cols-[1fr_auto] max-[900px]:px-[17px]",
siteHeaderScrolled:
  "border-dark-text/12 bg-off-white/88 text-dark-text shadow-[0_8px_30px_rgba(50,24,34,0.08)] backdrop-blur-[18px]",
desktopNav:
  "flex items-center gap-[clamp(20px,3vw,46px)] max-[900px]:hidden",
navLink:
  "relative text-[0.76rem] font-[650] after:absolute after:inset-x-0 after:-bottom-[5px] after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-350 after:content-[''] hover:after:origin-left hover:after:scale-x-100",
navCta:
  "flex items-center justify-self-end gap-3 text-[0.76rem] font-bold max-[900px]:hidden",
menuToggle:
  "hidden size-11 justify-self-end rounded-full border-0 bg-transparent p-0 text-inherit max-[900px]:block [&>span]:mx-auto [&>span]:my-[5px] [&>span]:block [&>span]:h-px [&>span]:w-5 [&>span]:bg-current [&>span]:transition-transform [&>span]:duration-300",
menuToggleOpen:
  "[&>span:first-child]:translate-y-[3px] [&>span:first-child]:rotate-45 [&>span:last-child]:-translate-y-[3px] [&>span:last-child]:-rotate-45",
mobileMenu:
  "fixed inset-0 z-[90] hidden flex-col justify-between bg-deep-wine px-7 pb-[34px] pt-[125px] text-cream max-[900px]:flex",
```

Continue the same explicit mapping for `mobileMenuEyebrow`, `mobileMenuNav`, `mobileMenuLink`, `mobileMenuFooter`, `flowerMark`, `flowerMarkDark`, `arrow`, `arrowDiagonal`, `hero`, `heroGrain`, `heroCopy`, `heroKicker`, `heroTitle`, `heroTitleSerif`, `heroBottom`, `heroActions`, `heroCollage`, `heroPhoto`, `heroPhotoMain`, `heroPhotoSmall`, `heroNote`, `heroStamp`, `heroScroll`, `heroScrollLine`, `marquee`, `marqueeTrack`, and `marqueeGroup`. Preserve every `1120px`, `900px`, `640px`, hover, and reduced-motion rule from the corresponding legacy selectors.

- [ ] **Step 4: Replace header and hero markup classes**

Import helpers and wordmark:

```tsx
import { cx, tw } from "./lib/tailwind";
import { BrandWordmark } from "./ui/brand-wordmark";
```

Use the helpers for all markup through the marquee. The header wordmark must be:

```tsx
<a
  className="relative z-[101] flex w-[148px] items-center max-[640px]:w-[132px]"
  href="#top"
  onClick={closeMenu}
  aria-label="Learn 2 Love home"
>
  <BrandWordmark
    tone={scrolled ? "burgundy" : "cream"}
    className="w-full transition-colors duration-350"
  />
</a>
```

Update body scroll locking to:

```tsx
useEffect(() => {
  document.body.classList.toggle("overflow-hidden", menuOpen);
  return () => document.body.classList.remove("overflow-hidden");
}, [menuOpen]);
```

Keep Motion animation props unchanged and use `tw("...")` or `cx(...)` only for styling.

- [ ] **Step 5: Run contract, lint, and a production compile checkpoint**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
npm run lint
npm run build
```

Expected: no TypeScript/Tailwind parse errors. The migration contract remains RED only for content sections and footer that still emit legacy classes.

---

### Task 4: Migrate About, Event, Offers, and Why sections

**Files:**
- Modify: `app/lib/tailwind.ts`
- Modify: `app/page.tsx:468-790`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: `tw`, shared `section`, `sectionShell`, `headingTwo`, `eyebrow`, `button`, and `textLink` utility groups.
- Produces: Tailwind-only About, Event, Offers, and Why markup with unchanged content and media.

- [ ] **Step 1: Add section migration assertions**

Append:

```js
test("primary content sections use the shared Tailwind utility map", () => {
  for (const style of [
    "aboutGrid",
    "eventCard",
    "offerGrid",
    "whyGrid",
  ]) {
    assert.match(page, new RegExp(`tw\\([^)]*"${style}"`));
  }
});
```

- [ ] **Step 2: Run and verify RED**

Run `node --test tests/tailwind-migration.test.mjs`.

Expected: FAIL with the first missing named section utility.

- [ ] **Step 3: Add exact utility groups for the four sections**

Translate the following selectors and all their responsive/child/hover variants into camelCase entries in `tailwindStyles`:

```text
aboutSection, aboutGrid, aboutHeading, aboutCopy, leadCopy, aboutVisual,
browserCard, browserCardBar, browserCardImage, aboutNote, aboutStats, statBlock,
eventSection, eventIntro, eventCard, eventCardVisual, eventCardBadge,
eventCardScribble, eventCardContent, eventCardTopline, eventKicker,
eventDescription, eventFacts, eventAgenda, agendaLabel,
whatSection, sectionHeadingRow, offerGrid, offerCard, offerCardPink,
offerCardWine, offerCardYellow, offerCardCream, offerNumber, offerIcon, offerTag,
whySection, whyGrid, whyTitleWrap, whyPhoto, messageStack, message,
messageRight, messagePink, messageAvatar, benefitChips
```

Use `group` on image/card parents and `group-hover:` on their images. Use arbitrary descendant variants for list borders and pseudo-elements. Remove the unused `message--left` token instead of creating a style for it.

- [ ] **Step 4: Replace section class names in page markup**

Each section root composes shared and section-specific groups, for example:

```tsx
<section id="about" className={tw("section", "aboutSection")}> 
  <div className={tw("sectionShell", "aboutGrid")}>...</div>
</section>
```

Apply `tw("headingTwo")` directly to each `<h2>` because the legacy stylesheet used a global `h2` selector. Preserve all `Reveal` props, image props, accessible labels, and link destinations.

- [ ] **Step 5: Run targeted verification**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
npm run lint
```

Expected: the new section test passes; remaining RED failures point only to later sections/footer.

---

### Task 5: Migrate Experience, Moments, Journal, Partnership, and Team sections

**Files:**
- Modify: `app/lib/tailwind.ts`
- Modify: `app/page.tsx:181-229,797-1101`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: shared utility groups and existing GSAP context.
- Produces: Tailwind-only content sections and stable `data-experience-*` query hooks.

- [ ] **Step 1: Add later-section assertions**

Append:

```js
test("later content sections use Tailwind groups", () => {
  for (const style of [
    "experienceStage",
    "momentsGrid",
    "journalGrid",
    "partnershipGrid",
    "teamGrid",
  ]) {
    assert.match(page, new RegExp(`tw\\([^)]*"${style}"`));
  }
});
```

- [ ] **Step 2: Run and verify RED**

Run `node --test tests/tailwind-migration.test.mjs`.

Expected: FAIL before these sections and hooks are migrated.

- [ ] **Step 3: Add exact utility groups for the remaining content sections**

Translate these selectors and all responsive/child/hover/reduced-motion variants:

```text
experienceSection, experienceHeading, experienceCopy, experienceStage,
experienceProgress, experienceProgressRail, experienceProgressFill,
experienceScroller, experienceTrack, experienceCard, experienceCardImage,
momentsSection, momentsHeading, momentsGrid, moment, momentTall, momentWide,
momentSquare, momentQuote,
journalSection, journalHeading, journalGrid, journalCard, journalCardImage,
journalCardMeta, journalCardLink,
partnershipSection, partnershipGrid, partnerCopy, partnerActions, partnerVisual,
partnerWindow, browserCardBarDark, partnerWindowCanvas, partnerWindowTag,
partnerStats, partnerDisclaimer,
teamSection, teamGrid, teamHeading, teamCard, teamCardOffset, teamCardPhoto
```

Do not add mappings for unused `experience-card--1` through `--4`; remove those emitted tokens from the JSX.

- [ ] **Step 4: Replace GSAP styling-class queries with data hooks**

Use:

```tsx
const experienceStage =
  document.querySelector<HTMLElement>("[data-experience-stage]");
const experienceScroller = document.querySelector<HTMLElement>(
  "[data-experience-scroller]",
);
const experienceTrack =
  document.querySelector<HTMLElement>("[data-experience-track]");
const experienceProgress = document.querySelector<HTMLElement>(
  "[data-experience-progress]",
);
```

Add the matching boolean data attributes to the four elements. Preserve the timeline, pinning, width calculations, and progress scale logic unchanged.

- [ ] **Step 5: Replace later-section markup classes**

Use `tw(...)` for every section class. On GSAP-controlled elements, include layout/size utilities but no translate, rotate, scale, or general `transform` utility. Preserve `data-parallax` and `data-drift`.

- [ ] **Step 6: Run targeted verification**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
npm run lint
npm run build
```

Expected: all content-section and GSAP-hook assertions pass. Remaining RED failures are limited to Join/Footer or any direct legacy class missed by the source contract.

---

### Task 6: Migrate Join and Footer, remove the typed logo, and reach GREEN

**Files:**
- Modify: `app/lib/tailwind.ts`
- Modify: `app/page.tsx:1103-1188`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: `BrandWordmark`, shared utilities, and footer navigation data.
- Produces: Tailwind-only Join/Footer and a cream original wordmark on the dark footer.

- [ ] **Step 1: Add Join/Footer utility groups**

Translate these selectors and their 640px overrides:

```text
joinSection, joinGrain, joinInner, joinActions, joinNote,
siteFooter, siteFooterTop, footerWordmark, siteFooterGrid,
siteFooterColumn, footerLabel, footerBodyCopy, siteFooterBottom
```

- [ ] **Step 2: Replace Join/Footer markup classes**

Replace the typed footer logo with:

```tsx
<a
  className={tw("footerWordmark")}
  href="#top"
  aria-label="Back to the top of Learn 2 Love"
>
  <BrandWordmark tone="cream" className="w-full" />
</a>
```

Apply `tw(...)` to every remaining Join/Footer class and preserve the current links and copy.

- [ ] **Step 3: Run the complete migration contract**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
```

Expected: PASS for all migration tests.

- [ ] **Step 4: Search for residual legacy styling**

Run:

```powershell
rg -n "className=.{0,40}(site-|__|--|hero-|about-|event-|offer-|why-|experience-|moment-|journal-|partner-|team-|join-|footer-)" app/page.tsx
rg -n "^\s*(\.|#|:root|html|body|main|section|h[1-6]|p|a|button|img|\*)" app/globals.css
rg -n "@apply|@media|\binvert\b|Learn<span>2</span>Love" app tests
```

Expected: no matches. A nonzero `rg` exit code is the successful empty-result condition.

- [ ] **Step 5: Run static and production verification**

Run:

```powershell
npm run lint
npm run build
```

Expected: both commands exit 0 with no TypeScript, ESLint, Tailwind, or Next.js build failures.

---

### Task 7: Browser verification and visual correction

**Files:**
- Modify only if a verified regression exists: `app/lib/tailwind.ts`, `app/ui/brand-wordmark.tsx`, `app/page.tsx`, or `app/globals.css`
- Test: `tests/tailwind-migration.test.mjs`

**Interfaces:**
- Consumes: the fully migrated page and the Next.js dev server.
- Produces: evidence that desktop/mobile, scroll states, footer, accessibility, and animations remain intact.

- [ ] **Step 1: Start the app with a bounded local server**

Run `npm run dev` through the app's background terminal mechanism. Use the printed localhost URL; do not assume the port if Next.js selects another one.

- [ ] **Step 2: Verify desktop top and scrolled navbar**

At 1440×1000:

- confirm the hero matches the prior composition;
- confirm the wordmark is cream over the hero;
- scroll beyond 48px and confirm the same wordmark becomes burgundy on the translucent off-white pill;
- confirm there is no blue/inverted logo state;
- confirm desktop links, underline hover, CTA, progress bar, and skip-link focus work.

- [ ] **Step 3: Verify desktop sections and footer**

Scroll through every section and confirm:

- no horizontal overflow or collapsed grids;
- image crops, card radii, borders, type scales, and color blocks remain consistent;
- the pinned experience track moves horizontally and its progress fill advances;
- the footer renders the original cream horizontal wordmark instead of typed text.

- [ ] **Step 4: Verify mobile behavior**

At 390×844:

- confirm the mobile header dimensions and wordmark size;
- open the menu, confirm deep-wine overlay layout and body scroll lock;
- close via a navigation link and confirm body scrolling is restored;
- inspect all 640px/900px grid changes, card stacks, and footer columns;
- verify no clipped interactive control or horizontal overflow.

- [ ] **Step 5: Verify reduced motion and console state**

Emulate `prefers-reduced-motion: reduce`, reload, and confirm the page remains usable without pinned/looping motion. Confirm no browser console errors or hydration warnings.

- [ ] **Step 6: Correct only evidence-backed regressions**

For each observed mismatch, change the smallest relevant literal utility string, rerun the migration contract and lint, then recheck the exact viewport/state that exposed it. Do not add selectors back to `globals.css`.

- [ ] **Step 7: Run final verification and inspect scope**

Run:

```powershell
node --test tests/tailwind-migration.test.mjs
npm run lint
npm run build
git diff --check
git status --short
git diff --stat
```

Expected: tests, lint, build, and diff check all exit 0. The status contains only the user's pre-existing files plus the explicitly created/modified migration files; nothing is staged automatically.

---

## Completion Evidence

The implementation handoff must report:

- migration contract result;
- lint result;
- production build result;
- desktop and mobile browser states inspected;
- navbar top/scrolled logo colors observed;
- footer wordmark observed;
- any residual limitation or visual difference;
- exact files changed, while distinguishing pre-existing changes from work performed during this migration.
