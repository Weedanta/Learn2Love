# Client Brief Revision Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure `app/page.tsx` and `app/globals.css` so the Learn 2 Love landing page matches the client's brief sitemap (Navbar, Hero Slider, Partner Logo Marquee, Upcoming Event, About/Misi, Testimonials, Collaboration, Product, CTA+Footer) while keeping the existing Experience pinned-scroll and Team/Founders sections, per `docs/superpowers/specs/2026-07-22-client-brief-revision-design.md`.

**Architecture:** All work happens in the two existing files, `app/page.tsx` (JSX/state) and `app/globals.css` (plain CSS, no Tailwind/`@apply`) — following the codebase's current pattern. No new npm dependencies. Verification uses Node's built-in test runner (`node --test`) against static source-text assertions (regex/string checks on the file contents), the same approach already established in `tests/tailwind-migration.test.mjs`'s design (no DOM/testing-library is installed, so component rendering cannot be unit-tested; static contracts are the project's existing precedent for this).

**Tech Stack:** Next.js 16.2.10 App Router, React 19.2.4, TypeScript 5, Motion 12, GSAP 3 + ScrollTrigger, Lenis, Node 24 built-in test runner (`node:test`).

## Global Constraints

- Do not add npm dependencies. Do not migrate any styling to Tailwind — plain CSS classes in `app/globals.css` remain the pattern for this work (the separate Tailwind migration in `docs/superpowers/plans/2026-07-20-tailwind-logo-migration.md` is untouched and out of scope).
- Preserve existing Motion, GSAP/ScrollTrigger, and Lenis behavior (parallax, drift, pinned horizontal scroll, scroll progress bar, reduced-motion handling) exactly as implemented today, except where a task explicitly changes it (the Hero Slider is new; the pinned Experience section's GSAP hookup must remain byte-for-byte functionally identical).
- Preserve brand colors exactly as defined in `:root` (`--burgundy: #a91f58`, `--deep-wine: #74163e`, `--soft-pink: #eaa4bd`, `--cream: #f6e4b3`, `--pale-yellow: #f3f7a3`, `--off-white: #fff9ee`, `--dark-text: #321822`, `--muted-text: #755f68`) and typography (`--font-sans: "Instrument Sans"`, `--font-serif: "DM Serif Display"`).
- Reuse existing images in `public/images/learn2love/` as placeholders for assets the client hasn't supplied yet — do not source new photography.
- Use the 7 identifiable files in `public/images/brandpartner/` (`8 1.png`, `image 20.png`, `IMG_4960 1.png`, `IMG_4996 1.png`, `innisfree logo white 1.png`, `lushglow.png`, `perla.png`). Exclude `image 21.png` — it renders as visually blank/indeterminate content in every preview; flag it in a code comment for the client to confirm or replace rather than showing an apparently-broken tile.
- Known real links: community WhatsApp group `https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb`, event Google Form `https://forms.gle/wZepDr3GdgXgziLo9`. Placeholder links (mark clearly, keep greppable): partnership WhatsApp `https://wa.me/62XXXXXXXXXX`, Shopee `#shopee-coming-soon`.
- The one real, dated event from the brief: **A Space to Breathe: Yoga & Journaling — Saturday, 11 July 2026, 10.00–13.00, RUA, Jakarta Selatan, 25 slots (limited seats)**.
- Keep unchanged: Experience pinned-scroll section (4 cards: Arrive/Move/Connect/Receive) and Team/Founders section (Puti Alysha Raya, Adzkia Diandra) — only their position in the page may move.
- Remove entirely: the old static Hero, the old values-text marquee, the old 4-card "What we make together" offer grid, the old About-section stats block, the "Why" chat-bubble section, the Moments photo-grid section, and the Journal/blog-teaser section. None of these are in the brief and none were selected to keep.
- Remove the fabricated partnership stats block (25 participants / 20K+ reach / 8–12% engagement / 25K+ impressions) — not client-approved data, not in the brief.

---

## File Structure

- Create: `tests/content-revision.test.mjs` — static source-text contract asserting the final structure, copy, ordering, and removed content of `app/page.tsx`, extended incrementally task-by-task.
- Modify: `app/page.tsx` — data arrays, the `Home` component's JSX return, and (for the Hero Slider) new local state/handlers.
- Modify: `app/globals.css` — remove CSS for deleted sections, add CSS for new sections, in place at the same relative position as the JSX section it styles (the file is not reorganized wholesale — only touched where a task requires it).

---

### Task 1: Test contract foundation + Navbar copy

**Files:**
- Create: `tests/content-revision.test.mjs`
- Modify: `app/page.tsx:11-16` (NAV_ITEMS), `app/page.tsx:292-294` (nav-cta button text), `app/page.tsx:339-341` (mobile menu "Join us" link), `app/page.tsx:330` (mobile-menu eyebrow tagline)

**Interfaces:**
- Produces: `NAV_ITEMS: { label: string; href: string }[]` with the brief's 4 entries, consumed later by the footer's "Explore" column (already maps over `NAV_ITEMS`, no change needed there).

- [ ] **Step 1: Create the test contract file with the Navbar assertions**

Create `tests/content-revision.test.mjs`:

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [page, globals] = await Promise.all([
  readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
]);

test("navbar matches the brief menu and CTA", () => {
  assert.match(page, /label: "About", href: "#about"/);
  assert.match(page, /label: "Events", href: "#events"/);
  assert.match(
    page,
    /label: "Partnership & Collaborations", href: "#partnership"/,
  );
  assert.match(page, /label: "Our Product", href: "#product"/);
  assert.doesNotMatch(page, /label: "Journal"/);
  assert.match(page, />\s*Join L2L Club\s*</);
});
```

- [ ] **Step 2: Run it and verify RED**

Run:

```powershell
node --test tests/content-revision.test.mjs
```

Expected: FAIL — current `NAV_ITEMS` still has `Journal` and no `Our Product`/`Partnership & Collaborations` labels, and the nav CTA still reads "Join the circle".

- [ ] **Step 3: Update `NAV_ITEMS`**

In `app/page.tsx`, replace:

```tsx
const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Journal", href: "#journal" },
  { label: "Partnership", href: "#partnership" },
];
```

with:

```tsx
const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Partnership & Collaborations", href: "#partnership" },
  { label: "Our Product", href: "#product" },
];
```

- [ ] **Step 4: Update the desktop nav CTA button text**

Replace:

```tsx
        <a className="nav-cta" href="#join">
          Join the circle <Arrow diagonal />
        </a>
```

with:

```tsx
        <a className="nav-cta" href="#join">
          Join L2L Club <Arrow diagonal />
        </a>
```

- [ ] **Step 5: Update the mobile menu eyebrow and "Join us" link**

Replace:

```tsx
        <span className="mobile-menu__eyebrow">
          A softer space for stronger women.
        </span>
```

with:

```tsx
        <span className="mobile-menu__eyebrow">
          for the girls who want peace AND ambition.
        </span>
```

Replace:

```tsx
          <a href="#join" onClick={closeMenu}>
            <span>05</span> Join us
          </a>
```

with:

```tsx
          <a href="#join" onClick={closeMenu}>
            <span>05</span> Join L2L Club
          </a>
```

- [ ] **Step 6: Run the contract and verify PASS**

Run:

```powershell
node --test tests/content-revision.test.mjs
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add tests/content-revision.test.mjs app/page.tsx
git commit -m "feat: update navbar copy to match client brief"
```

---

### Task 2: Hero Slider

**Files:**
- Modify: `app/page.tsx:1-9` (imports — add `AnimatePresence`), `app/page.tsx:355-457` (replace the static hero section with a slider), state additions inside `Home()`
- Modify: `app/globals.css:435-596` (adjust `.hero-title`; remove `.hero-photo--small`, `.hero-note`, `.hero-stamp`, `.hero-scroll` rules that no longer have JSX consumers; add `.hero-dots`, `.hero-dot`, `.hero-arrow` rules)
- Test: `tests/content-revision.test.mjs`

**Interfaces:**
- Produces: `HERO_SLIDES: Array<{ tags: string[]; headline: string; subhead: string; image: string; alt: string; ctaPrimary: { label: string; href: string }; ctaSecondary?: { label: string; href: string } }>`, local state `activeSlide: number`, `slidesPaused: boolean`, handlers `goToSlide(index: number)`, `goPrev()`, `goNext()`.
- Consumes: existing `Reveal`, `FlowerMark`, `Arrow`, `useReducedMotion` from `motion/react`.

- [ ] **Step 1: Add Hero Slider assertions to the test contract**

Append to `tests/content-revision.test.mjs`:

```js
test("hero is a 3-slide carousel with the brief's exact copy", () => {
  assert.match(page, /const HERO_SLIDES/);
  assert.match(page, /Grow together, love yourself\./);
  assert.match(page, /A Space to Breathe/);
  assert.match(
    page,
    /Grow alongside Indonesia's women's wellness community\./,
  );
  assert.match(page, /for the girls/);
  assert.match(page, /who want peace AND ambition/);
  assert.match(page, /for brands & studios/);
  assert.match(page, /setInterval/);
  assert.match(page, /setSlidesPaused/);
  assert.match(page, /onTouchStart/);
  assert.match(page, /hero-dot/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL — no `HERO_SLIDES`, no slider markup yet.

- [ ] **Step 3: Add the `HERO_SLIDES` data array**

In `app/page.tsx`, immediately after the `NAV_ITEMS` array (before `const EXPERIENCES`), add:

```tsx
const HERO_SLIDES = [
  {
    tags: ["for the girls", "who want peace AND ambition"],
    headline: "Grow together, love yourself.",
    subhead:
      "Learn2Love is a wellness & self-love community for women in Indonesia — a safe space to feel better physically, mentally, and socially. Through content, events, and community, we grow one small step at a time, together with L2L Club nationwide.",
    image: "/images/learn2love/hero-photo.png",
    alt: "Learn 2 Love wellness lifestyle moment",
    ctaPrimary: { label: "Join L2L Club", href: "#join" },
    ctaSecondary: { label: "Partner With Us", href: "#partnership" },
  },
  {
    tags: ["our latest club moment"],
    headline: "A Space to Breathe",
    subhead:
      "Our latest gathering brought L2L Sista together for a morning of mindful movement and journaling — small moments, honest connection, and a little more room to breathe.",
    image: "/images/learn2love/event-yoga.jpg",
    alt: "Women enjoying an outdoor yoga session",
    ctaPrimary: { label: "Join L2L Club", href: "#join" },
    ctaSecondary: undefined,
  },
  {
    tags: ["for brands & studios"],
    headline: "Grow alongside Indonesia's women's wellness community.",
    subhead:
      "Partner with L2L to reach women across Indonesia who show up, engage, and care about the brands they support.",
    image: "/images/learn2love/partner-photo-01.png",
    alt: "Women connecting at a Learn 2 Love activity",
    ctaPrimary: { label: "Partner With Us", href: "#partnership" },
    ctaSecondary: undefined,
  },
] as const;
```

Note: the brief's slide-2 CTA literally reads "Join L2L Club Us", which reads as a copy-paste typo against slide 1's "Join L2L Club" and the nav button. This plan uses "Join L2L Club" for consistency — flag this correction to the client when handing off.

- [ ] **Step 4: Import `AnimatePresence` and the `TouchEvent` type**

Replace:

```tsx
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
```

with:

```tsx
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
```

(The file has no default/namespace `import React from "react"`, only named imports — `React.TouchEvent` would fail to compile. `ReactTouchEvent` is the named-import equivalent, used in Step 5.)

- [ ] **Step 5: Add slider state and handlers inside `Home()`**

Immediately after the existing `const [scrolled, setScrolled] = useState(false);` line, add:

```tsx
  const [activeSlide, setActiveSlide] = useState(0);
  const [slidesPaused, setSlidesPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToSlide = (index: number) => {
    setActiveSlide(
      ((index % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };
  const goPrevSlide = () => goToSlide(activeSlide - 1);
  const goNextSlide = () => goToSlide(activeSlide + 1);

  const handleHeroTouchStart = (event: ReactTouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setSlidesPaused(true);
  };
  const handleHeroTouchEnd = (event: ReactTouchEvent) => {
    const startX = touchStartX.current;
    if (startX !== null) {
      const deltaX = event.changedTouches[0]?.clientX ?? startX;
      const delta = deltaX - startX;
      if (Math.abs(delta) > 40) {
        if (delta < 0) goNextSlide();
        else goPrevSlide();
      }
    }
    touchStartX.current = null;
    setSlidesPaused(false);
  };

  useEffect(() => {
    if (slidesPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((index) => (index + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slidesPaused]);
```

- [ ] **Step 6: Replace the static hero section**

Replace the entire hero `<section>` block (currently from `<section id="top" className="hero" aria-labelledby="hero-title">` through its closing `</section>`, i.e. the block containing `hero-grain`, `hero-copy`, `hero-collage`, `hero-scroll`) with:

```tsx
      <section
        id="top"
        className="hero"
        aria-labelledby="hero-title"
        onMouseEnter={() => setSlidesPaused(true)}
        onMouseLeave={() => setSlidesPaused(false)}
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        <div className="hero-grain" aria-hidden="true" />
        {(() => {
          const slide = HERO_SLIDES[activeSlide];
          return (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`copy-${activeSlide}`}
                  id="main-content"
                  className="hero-copy"
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -24 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <p className="hero-kicker">
                    <FlowerMark /> {slide.tags.join(" · ")}
                  </p>
                  <h1 id="hero-title" className="hero-title">
                    <span>{slide.headline}</span>
                  </h1>
                  <div className="hero-bottom">
                    <p>{slide.subhead}</p>
                    <div className="hero-actions">
                      <a
                        className="button button--light"
                        href={slide.ctaPrimary.href}
                      >
                        {slide.ctaPrimary.label} <Arrow />
                      </a>
                      {slide.ctaSecondary ? (
                        <a
                          className="text-link text-link--light"
                          href={slide.ctaSecondary.href}
                        >
                          {slide.ctaSecondary.label}
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`photo-${activeSlide}`}
                  className="hero-collage"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <div className="hero-photo hero-photo--main" data-parallax>
                    <Image
                      src={slide.image}
                      alt={slide.alt}
                      fill
                      priority
                      sizes="(max-width: 900px) 84vw, 38vw"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </>
          );
        })()}

        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === activeSlide}
              aria-label={`Show slide ${index + 1}`}
              className={`hero-dot${index === activeSlide ? " hero-dot--active" : ""}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="hero-arrow hero-arrow--prev"
          aria-label="Previous slide"
          onClick={goPrevSlide}
        >
          ‹
        </button>
        <button
          type="button"
          className="hero-arrow hero-arrow--next"
          aria-label="Next slide"
          onClick={goNextSlide}
        >
          ›
        </button>
      </section>
```

- [ ] **Step 7: Update `app/globals.css` for the slider**

Remove these now-unused rule blocks (no JSX references them anymore): `.hero-title__serif`, `.hero-photo--small`, `.hero-note`, `.hero-note span`, `.hero-note em`, `.hero-stamp`, `.hero-scroll`, `.hero-scroll__line`, `.hero-scroll__line:after`, and the `.hero-title > span { padding-right / padding-bottom }` remains (still used).

Immediately after the `.hero-collage` / `.hero-photo` / `.hero-photo--main` rules (before `@keyframes scan-line`, which is also now unused and should be removed together with `.hero-scroll__line:after`), add:

```css
.hero-dots {
  position: absolute;
  z-index: 4;
  bottom: 24px;
  left: 50%;
  display: flex;
  gap: 10px;
  transform: translateX(-50%);
}
.hero-dot {
  width: 9px;
  height: 9px;
  padding: 0;
  border: 1px solid rgba(246, 228, 179, 0.5);
  border-radius: 50%;
  background: transparent;
  transition: background 0.3s ease;
}
.hero-dot--active {
  background: var(--cream);
}
.hero-arrow {
  position: absolute;
  z-index: 4;
  top: 50%;
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  color: var(--cream);
  background: rgba(50, 24, 34, 0.28);
  border: 1px solid rgba(246, 228, 179, 0.35);
  border-radius: 50%;
  font-size: 1.3rem;
  transform: translateY(-50%);
  transition: background 0.3s ease;
}
.hero-arrow:hover {
  background: rgba(50, 24, 34, 0.5);
}
.hero-arrow--prev {
  left: clamp(16px, 3vw, 40px);
}
.hero-arrow--next {
  right: clamp(16px, 3vw, 40px);
}
@media (max-width: 900px) {
  .hero-arrow {
    display: none;
  }
}
```

- [ ] **Step 8: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: the new hero test passes; lint and build succeed with no TypeScript errors.

- [ ] **Step 9: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: replace static hero with a 3-slide carousel per brief"
```

---

### Task 3: Partner Logo Marquee

**Files:**
- Modify: `app/page.tsx:459-478` (replace the values marquee with the partner logo marquee)
- Modify: `app/globals.css:604-639` (replace `.marquee` rules with `.partner-marquee` rules)
- Test: `tests/content-revision.test.mjs`

**Interfaces:**
- Produces: `PARTNER_LOGOS: Array<{ src: string; alt: string }>` (7 entries).

- [ ] **Step 1: Add marquee assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("partner logo marquee replaces the values marquee", () => {
  assert.match(page, /const PARTNER_LOGOS/);
  assert.match(page, /Trusted By/);
  assert.match(page, /Brand Collaborations/);
  assert.match(page, /brandpartner\/lushglow\.png/);
  assert.match(page, /brandpartner\/perla\.png/);
  assert.doesNotMatch(page, /src: "\/images\/brandpartner\/image 21\.png"/);
  assert.doesNotMatch(page, /Move mindfully/);
  assert.doesNotMatch(page, /Find your people/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Add the `PARTNER_LOGOS` data array**

Add immediately after the `HERO_SLIDES` array:

```tsx
const PARTNER_LOGOS = [
  { src: "/images/brandpartner/8 1.png", alt: "Sonaire" },
  { src: "/images/brandpartner/image 20.png", alt: "Aiki" },
  { src: "/images/brandpartner/IMG_4960 1.png", alt: "Titisan" },
  { src: "/images/brandpartner/IMG_4996 1.png", alt: "(at) RUA" },
  {
    src: "/images/brandpartner/innisfree logo white 1.png",
    alt: "innisfree",
  },
  {
    src: "/images/brandpartner/lushglow.png",
    alt: "Lush & Glow Beauty Lounge",
  },
  { src: "/images/brandpartner/perla.png", alt: "Perla Essentials" },
  // "image 21.png" is excluded: it renders as blank/indeterminate in every
  // preview — confirm with the client what brand it represents (or replace
  // it) before adding it back here.
] as const;
```

- [ ] **Step 4: Replace the values marquee markup**

Replace the entire block:

```tsx
      <div className="marquee" aria-label="Learn 2 Love community values">
        <div className="marquee__track">
          {[0, 1].map((group) => (
            <div
              className="marquee__group"
              aria-hidden={group === 1}
              key={group}
            >
              <span>Move mindfully</span>
              <FlowerMark dark />
              <span>Feel better</span>
              <FlowerMark dark />
              <span>Find your people</span>
              <FlowerMark dark />
              <span>Love yourself</span>
              <FlowerMark dark />
            </div>
          ))}
        </div>
      </div>
```

with:

```tsx
      <section
        id="brand-partners"
        className="partner-marquee"
        aria-labelledby="partner-marquee-title"
      >
        <div className="partner-marquee__intro">
          <p className="eyebrow">Trusted By</p>
          <h2 id="partner-marquee-title">Brand Collaborations</h2>
        </div>
        <div className="partner-marquee__track">
          {[0, 1].map((group) => (
            <div
              className="partner-marquee__group"
              aria-hidden={group === 1}
              key={group}
            >
              {PARTNER_LOGOS.map((logo) => (
                <span className="partner-marquee__logo" key={`${group}-${logo.alt}`}>
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    fill
                    sizes="140px"
                    style={{ objectFit: "contain" }}
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
```

- [ ] **Step 5: Replace the marquee CSS**

Replace:

```css
.marquee {
  overflow: hidden;
  color: var(--deep-wine);
  background: var(--pale-yellow);
  border-block: 1px solid rgba(116, 22, 62, 0.22);
}
.marquee__track {
  display: flex;
  width: max-content;
  animation: marquee 32s linear infinite;
}
.marquee__group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 30px;
  padding: 18px 15px;
}
.marquee__group > span:not(.flower-mark) {
  font-family: var(--font-serif), Georgia, serif;
  font-size: clamp(1.4rem, 2.2vw, 2.25rem);
  white-space: nowrap;
}
.marquee__group .flower-mark {
  width: 24px;
  height: 24px;
}
.marquee__group .flower-mark > span {
  width: 13px;
  height: 7px;
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}
```

with:

```css
.partner-marquee {
  overflow: hidden;
  color: var(--cream);
  background: var(--deep-wine);
}
.partner-marquee__intro {
  padding: 46px clamp(24px, 4vw, 72px) 0;
  text-align: center;
}
.partner-marquee__intro .eyebrow {
  justify-content: center;
  color: var(--soft-pink);
}
.partner-marquee__intro h2 {
  font-size: clamp(2.2rem, 4vw, 3.4rem);
}
.partner-marquee__track {
  display: flex;
  width: max-content;
  padding: 42px 0;
  animation: marquee 34s linear infinite;
}
.partner-marquee:hover .partner-marquee__track {
  animation-play-state: paused;
}
.partner-marquee__group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: clamp(48px, 6vw, 96px);
  padding: 0 clamp(24px, 6vw, 96px);
}
.partner-marquee__logo {
  position: relative;
  width: clamp(90px, 9vw, 140px);
  height: 44px;
  flex: 0 0 auto;
  opacity: 0.92;
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}
```

(The `marquee` keyframe is kept — it's reused by `.partner-marquee__track`.)

- [ ] **Step 6: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: replace values marquee with brand partner logo marquee"
```

---

### Task 4: Reorder and rewrite the Upcoming Event section

**Files:**
- Modify: `app/page.tsx` (move the `id="events"` section to sit directly after the partner marquee and before the About section; update its copy)
- Modify: `app/globals.css` (add `.event-empty` rule)
- Test: `tests/content-revision.test.mjs`

**Interfaces:**
- Produces: `UPCOMING_EVENT: { kicker: string; dateLabel: string; timeLabel: string; venue: string; slotsLabel: string; description: string; formHref: string } | null`.

- [ ] **Step 1: Add ordering and copy assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("Upcoming Event sits before About and uses the brief's real event details", () => {
  const eventIndex = page.indexOf('id="events"');
  const aboutIndex = page.indexOf('id="about"');
  assert.ok(eventIndex > -1 && aboutIndex > -1, "both sections must exist");
  assert.ok(eventIndex < aboutIndex, "Events must come before About");
  assert.match(page, /Come alone,\s*<br \/>\s*leave with a new circle\./);
  assert.match(page, /Saturday, 11 July 2026/);
  assert.match(page, /10\.00–13\.00/);
  assert.match(page, /RUA, Jakarta Selatan/);
  assert.match(page, /const UPCOMING_EVENT/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL — About currently precedes Events, and the copy doesn't match yet.

- [ ] **Step 3: Add the `UPCOMING_EVENT` data constant**

Add immediately after `PARTNER_LOGOS`:

```tsx
const UPCOMING_EVENT = {
  kicker: "A Space to Breathe: Yoga & Journaling",
  dateLabel: "Saturday, 11 July 2026",
  timeLabel: "10.00–13.00",
  venue: "RUA, Jakarta Selatan",
  slotsLabel: "25 slots, limited seats",
  description:
    'Mindful movement, guided journaling, a warm drink, and conversations that go a little deeper than "how have you been?"',
  formHref: "https://forms.gle/wZepDr3GdgXgziLo9",
} as const;
// Set to `null` between events to render the empty state below instead.
```

- [ ] **Step 4: Cut the existing Event section from its current position**

Remove the entire block starting at `<section id="events" className="section event-section" ...>` through its matching `</section>` from where it currently sits (immediately after the About section, before the "what-section" offer grid).

- [ ] **Step 5: Paste the rewritten Event section directly after the partner marquee**

Insert this immediately after the `</section>` that closes the `partner-marquee` section (from Task 3) and before the `<section id="about" ...>` section:

```tsx
      <section
        id="events"
        className="section event-section"
        aria-labelledby="event-title"
      >
        <div className="section-shell">
          <Reveal className="event-intro">
            <div>
              <p className="eyebrow eyebrow--light">
                L2L Club — Our Community
              </p>
              <h2 id="event-title">
                Come alone,
                <br />
                leave with a new circle.
              </h2>
            </div>
            <p>
              Every L2L Club event is designed as a space to slow down,
              reconnect with yourself, and build meaningful connections with
              other women across Indonesia.
            </p>
          </Reveal>

          {UPCOMING_EVENT ? (
            <Reveal className="event-card" delay={0.1}>
              <div className="event-card__visual">
                <Image
                  src="/images/learn2love/event-yoga.jpg"
                  alt="A Space to Breathe outdoor wellness gathering"
                  fill
                  sizes="(max-width: 900px) 92vw, 52vw"
                />
                <div className="event-card__badge">
                  {UPCOMING_EVENT.slotsLabel}
                </div>
                <div className="event-card__scribble" aria-hidden="true">
                  breathe
                  <br />
                  in · out
                </div>
              </div>
              <div className="event-card__content">
                <div className="event-card__topline">
                  <span>
                    {UPCOMING_EVENT.dateLabel} · {UPCOMING_EVENT.timeLabel}
                  </span>
                  <span>{UPCOMING_EVENT.venue}</span>
                </div>
                <div>
                  <p className="event-kicker">{UPCOMING_EVENT.kicker}</p>
                  <h3>
                    Three hours.
                    <br />
                    No performing.
                  </h3>
                  <p className="event-description">
                    {UPCOMING_EVENT.description}
                  </p>
                </div>
                <dl className="event-facts">
                  <div>
                    <dt>Date</dt>
                    <dd>{UPCOMING_EVENT.dateLabel}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{UPCOMING_EVENT.timeLabel}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd>{UPCOMING_EVENT.venue}</dd>
                  </div>
                </dl>
                <a
                  className="button button--dark button--wide"
                  href={UPCOMING_EVENT.formHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  Register via Google Form <Arrow />
                </a>
              </div>
            </Reveal>
          ) : (
            <Reveal className="event-empty" delay={0.1}>
              <h3>New events dropping soon.</h3>
              <p>
                Follow @we.learntolove so you don&apos;t miss the next L2L
                Club session.
              </p>
              <a
                className="button button--dark"
                href="https://www.instagram.com/we.learntolove"
                target="_blank"
                rel="noreferrer"
              >
                Follow on Instagram <Arrow />
              </a>
            </Reveal>
          )}

          <Reveal className="event-agenda" delay={0.1}>
            <p className="agenda-label">
              A gentle flow, not a rigid schedule
            </p>
            <ol>
              <li>
                <time>10.00</time>
                <span>Arrive, paint &amp; welcome drink</span>
              </li>
              <li>
                <time>10.30</time>
                <span>Mindful movement</span>
              </li>
              <li>
                <time>11.30</time>
                <span>Mini journaling</span>
              </li>
              <li>
                <time>12.30</time>
                <span>Sharing circle</span>
              </li>
              <li>
                <time>13.00</time>
                <span>Leave a little lighter</span>
              </li>
            </ol>
          </Reveal>
        </div>
      </section>
```

- [ ] **Step 6: Add `.event-empty` CSS**

Add immediately after the `.event-card h3` rule in `app/globals.css`:

```css
.event-empty {
  max-width: 560px;
  margin: 0 auto 70px;
  padding: 60px clamp(28px, 5vw, 60px);
  text-align: center;
  color: var(--dark-text);
  background: var(--cream);
  border-radius: 34px;
}
.event-empty h3 {
  margin-bottom: 16px;
  font-family: var(--font-serif), Georgia, serif;
  font-size: clamp(2.2rem, 4vw, 3rem);
  font-weight: 400;
}
.event-empty p {
  margin-bottom: 28px;
  color: var(--muted-text);
  line-height: 1.6;
}
```

- [ ] **Step 7: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass; the event-order and event-copy assertions pass.

- [ ] **Step 8: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: move Upcoming Event before About and use the brief's real event"
```

---

### Task 5: Rewrite About/Misi with the brief's 3 pillars

**Files:**
- Modify: `app/page.tsx` (rewrite the About section's copy; replace the `about-stats` block with a 3-pillar grid; delete the separate 4-card "what-section" offer grid entirely)
- Modify: `app/globals.css` (remove `.about-stats`/`.stat-block`, remove `.what-section`/`.offer-grid`/`.offer-card*`/`.offer-icon`/`.offer-tag` that have no other consumer, add `.pillar-grid`/`.pillar-card*`)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Add About/Misi assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("About/Misi uses the brief's mission copy and exactly 3 pillars", () => {
  assert.match(page, /Wellness that feels/);
  assert.match(page, /close to home/);
  assert.match(page, /Media &amp;\s*<br \/>\s*Partnership/);
  assert.match(page, /L2L Club<\/h3>/);
  assert.match(page, /pillar-grid/);
  assert.doesNotMatch(page, /what-section/);
  assert.doesNotMatch(page, /offer-grid/);
  assert.doesNotMatch(page, /about-stats/);
  assert.doesNotMatch(page, /More than an event\./);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Replace the About section's inner content**

Replace the entire `<section id="about" className="section about-section">...</section>` block with:

```tsx
      <section id="about" className="section about-section">
        <div className="section-shell about-grid">
          <Reveal className="about-heading">
            <p className="eyebrow">Our Mission</p>
            <h2>
              Wellness that feels
              <br />
              close to home <em>for women across Indonesia.</em>
            </h2>
          </Reveal>
          <Reveal className="about-copy" delay={0.12}>
            <p className="lead-copy">
              We believe self-love is something you build together, not
              alone.
            </p>
            <p>
              Learn2Love exists to make wellness feel accessible, enjoyable,
              and empowering for women in Indonesia — bringing L2L Sista
              together to learn, grow, and love themselves a little more,
              every day.
            </p>
          </Reveal>
          <Reveal className="about-visual" delay={0.08}>
            <div className="browser-card" data-parallax>
              <div className="browser-card__bar">
                <span />
                <span />
                <span />
                <small>learntolove.space / our-mission</small>
              </div>
              <div className="browser-card__image">
                <Image
                  src="/images/learn2love/community-03.png"
                  alt="A wellness moodboard and community portrait"
                  fill
                  sizes="(max-width: 900px) 88vw, 42vw"
                />
              </div>
            </div>
            <div className="about-note" data-drift>
              <span>Our promise</span>Come as you are.
              <br />
              Grow at your own pace.
            </div>
          </Reveal>
          <div className="pillar-grid" aria-label="What Learn 2 Love does">
            <Reveal className="pillar-card pillar-card--pink">
              <span className="offer-number">01</span>
              <h3>
                Media &amp;
                <br />
                Partnership
              </h3>
              <p>
                Daily positive content on @we.learntolove, plus a
                collaboration space for brands and wellness studios who want
                to grow alongside our community.
              </p>
            </Reveal>
            <Reveal className="pillar-card pillar-card--wine" delay={0.08}>
              <span className="offer-number">02</span>
              <h3>L2L Club</h3>
              <p>
                Regular movement sessions — yoga, pilates, padel, and more —
                a space for women across Indonesia to move together and
                connect with girls on the same wavelength.
              </p>
            </Reveal>
            <Reveal className="pillar-card pillar-card--yellow" delay={0.16}>
              <span className="offer-number">03</span>
              <h3>Our Product</h3>
              <p>
                Merchandise that carries the L2L spirit wherever you go —
                from sports gear to everyday essentials.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
```

- [ ] **Step 4: Delete the standalone "what-section" offer grid**

Remove the entire block starting at `<section className="section what-section">` through its matching `</section>` (it currently sits between the Event section and the Why section).

- [ ] **Step 5: Update CSS — remove dead rules, add pillar-grid rules**

In `app/globals.css`, remove these rule blocks (no longer referenced by any JSX): `.about-stats`, `.stat-block`, `.stat-block:last-child`, `.stat-block strong`, `.stat-block span`, `.what-section`, `.offer-grid`, `.offer-card` (and all its `:hover`/`--pink`/`--wine`/`--yellow`/`--cream` variants), `.offer-icon`, `.offer-card h3`, `.offer-card p`, `.offer-tag`. Keep `.offer-number` — it is reused below.

Add, in the same position where `.about-stats`/`.stat-block` used to be:

```css
.pillar-grid {
  display: grid;
  grid-column: 1/-1;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 26px;
}
.pillar-card {
  position: relative;
  display: flex;
  min-height: 320px;
  flex-direction: column;
  padding: 28px;
  overflow: hidden;
  border: 1px solid rgba(50, 24, 34, 0.13);
  border-radius: 24px;
  transition:
    transform 0.5s cubic-bezier(0.16, 1, 0.3, 1),
    border-radius 0.5s ease;
}
.pillar-card:hover {
  border-radius: 54px 24px 54px 24px;
  transform: translateY(-10px);
}
.pillar-card--pink {
  background: var(--soft-pink);
}
.pillar-card--wine {
  color: var(--cream);
  background: var(--burgundy);
}
.pillar-card--yellow {
  background: var(--pale-yellow);
}
.pillar-card h3 {
  margin: 40px 0 18px;
  font-size: clamp(1.7rem, 2.6vw, 2.3rem);
  font-weight: 650;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.pillar-card p {
  margin-bottom: 0;
  opacity: 0.8;
  font-size: 0.85rem;
  line-height: 1.6;
}
```

Also remove the `.offer-grid`/`.offer-card` overrides inside the `@media (max-width: 1120px)`, `900px`, and `640px` blocks, replacing each with an equivalent `.pillar-grid` override:

- In the `1120px` query, replace `.offer-grid { grid-template-columns: repeat(2, 1fr); } .offer-card { min-height: 430px; }` with `.pillar-grid { grid-template-columns: repeat(2, 1fr); } .pillar-card { min-height: 260px; }`.
- In the `640px` query, replace `.offer-grid { grid-template-columns: 1fr; } .offer-card { min-height: 400px; }` with `.pillar-grid { grid-template-columns: 1fr; } .pillar-card { min-height: 240px; }`.
- The `900px` query's `.about-grid, .why-grid, .partnership-grid { grid-template-columns: 1fr; }` line already covers `.about-grid`, so `.pillar-grid` (which is `grid-column: 1/-1` inside `.about-grid`) needs no separate override there.

- [ ] **Step 6: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: rewrite About/Misi with the brief's 3 pillars"
```

---

### Task 6: Remove the "Why" chat-bubble section

**Files:**
- Modify: `app/page.tsx` (delete the `why-section` block entirely)
- Modify: `app/globals.css` (remove `.why-*`, `.message*`, `.benefit-chips*` rules)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Add the removal assertion**

Append to `tests/content-revision.test.mjs`:

```js
test("the Why chat-bubble section is removed", () => {
  assert.doesNotMatch(page, /why-section/);
  assert.doesNotMatch(page, /message-stack/);
  assert.doesNotMatch(page, /benefit-chips/);
  assert.doesNotMatch(page, /Can I come alone\?/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL — the Why section is still present.

- [ ] **Step 3: Delete the Why section**

Remove the entire block starting at `<section className="section why-section" aria-labelledby="why-title">` through its matching `</section>` (currently sits between the "what-section" — already deleted in Task 5 — and the Experience section, i.e. it now sits directly between the About section and the Experience section).

- [ ] **Step 4: Remove its CSS**

In `app/globals.css`, remove: `.why-section`, `.why-grid`, `.why-title-wrap h2`, `.why-photo`, `.message-stack`, `.message`, `.message--right`, `.message--pink`, `.message__avatar`, `.message small`, `.message p`, `.benefit-chips`, `.benefit-chips span`.

Also remove the `why-grid` references inside the responsive blocks:
- `900px` query: remove `.why-grid` from the shared `.about-grid, .why-grid, .partnership-grid { grid-template-columns: 1fr; }` rule (leave `.about-grid, .partnership-grid`), and remove the standalone `.why-photo { height: 430px; }` and `.message-stack { padding-top: 0; }` rules.
- `640px` query: remove `.why-photo { height: 360px; margin-top: 50px; }`, `.message { max-width: 92%; }`, `.message--right { max-width: 78%; }`, `.benefit-chips span { font-size: 0.55rem; }`.

- [ ] **Step 5: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "chore: remove the Why chat-bubble section (not in client brief)"
```

---

### Task 7: Testimonials (new section)

**Files:**
- Modify: `app/page.tsx` (add `TESTIMONIALS` data array; insert the new section directly after the Experience section)
- Modify: `app/globals.css` (add `.testimonial-*` rules)
- Test: `tests/content-revision.test.mjs`

**Interfaces:**
- Produces: `TESTIMONIALS: Array<{ quote: string; name: string; tag: string; photo: string }>` (3 entries).

- [ ] **Step 1: Add Testimonials assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("Testimonials section exists with the brief's placeholder quotes, after Experience", () => {
  const experienceIndex = page.indexOf("experience-section");
  const testimonialIndex = page.indexOf('id="testimonials"');
  assert.ok(experienceIndex > -1 && testimonialIndex > -1);
  assert.ok(experienceIndex < testimonialIndex);
  assert.match(page, /Love letters from L2L Sista/);
  assert.match(page, /Real women, <em>real growth\.<\/em>/);
  assert.match(
    page,
    /\[Placeholder — kutipan asli, 1–2 kalimat, maks ~25 kata\]/,
  );
  assert.match(page, /\[Nama\], \[Kota\]/);
  assert.match(page, /Yoga & Journaling participant/);
  assert.match(page, /L2L Club member since 2025/);
  assert.match(page, /Run to Shine participant/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Add the `TESTIMONIALS` data array**

Add immediately after `UPCOMING_EVENT`:

```tsx
const TESTIMONIALS = [
  {
    quote: "[Placeholder — kutipan asli, 1–2 kalimat, maks ~25 kata]",
    name: "[Nama], [Kota]",
    tag: "Yoga & Journaling participant",
    photo: "/images/learn2love/community-01.png",
  },
  {
    quote: "[Placeholder — kutipan asli, 1–2 kalimat, maks ~25 kata]",
    name: "[Nama], [Kota]",
    tag: "L2L Club member since 2025",
    photo: "/images/learn2love/community-02.png",
  },
  {
    quote: "[Placeholder — kutipan asli, 1–2 kalimat, maks ~25 kata]",
    name: "[Nama], [Kota]",
    tag: "Run to Shine participant",
    photo: "/images/learn2love/community-03.png",
  },
] as const;
```

- [ ] **Step 4: Insert the Testimonials section after Experience**

Immediately after the `</section>` that closes `experience-section` (the pinned-scroll section) and before the Moments section, insert:

```tsx
      <section id="testimonials" className="section testimonial-section">
        <div className="section-shell">
          <Reveal className="testimonial-heading">
            <p className="eyebrow">Love letters from L2L Sista</p>
            <h2>
              Real women, <em>real growth.</em>
            </h2>
            <p>
              Hear it straight from the L2L Sista who&apos;ve joined our
              event and community across Indonesia.
            </p>
          </Reveal>
          <div className="testimonial-grid">
            {TESTIMONIALS.map((item, index) => (
              <Reveal
                className="testimonial-card"
                delay={index * 0.08}
                key={item.tag}
              >
                <div className="testimonial-card__avatar">
                  <Image src={item.photo} alt="" fill sizes="52px" />
                </div>
                <p className="testimonial-card__quote">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="testimonial-card__meta">
                  <strong>{item.name}</strong>
                  <span>{item.tag}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
```

- [ ] **Step 5: Add Testimonials CSS**

Add to `app/globals.css`, after the `.experience-card h3` rule block:

```css
.testimonial-section {
  background: var(--cream);
}
.testimonial-heading {
  max-width: 640px;
  margin: 0 auto 60px;
  text-align: center;
}
.testimonial-heading .eyebrow {
  justify-content: center;
}
.testimonial-heading h2 {
  font-size: clamp(2.8rem, 5vw, 4.6rem);
}
.testimonial-heading > p:last-child {
  margin-top: 22px;
  color: var(--muted-text);
  line-height: 1.7;
}
.testimonial-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}
.testimonial-card {
  display: flex;
  flex-direction: column;
  padding: 30px;
  background: var(--off-white);
  border: 1px solid var(--line);
  border-radius: 24px;
  box-shadow: 0 16px 45px rgba(50, 24, 34, 0.08);
}
.testimonial-card__avatar {
  position: relative;
  width: 52px;
  height: 52px;
  margin-bottom: 20px;
  overflow: hidden;
  border-radius: 50%;
}
.testimonial-card__quote {
  flex: 1;
  margin-bottom: 22px;
  color: var(--dark-text);
  font-family: var(--font-serif), Georgia, serif;
  font-size: 1.15rem;
  line-height: 1.4;
}
.testimonial-card__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.testimonial-card__meta strong {
  font-size: 0.85rem;
}
.testimonial-card__meta span {
  color: var(--muted-text);
  font-size: 0.65rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
```

Add to the `@media (max-width: 900px)` block:

```css
  .testimonial-grid {
    grid-template-columns: 1fr;
  }
```

- [ ] **Step 6: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: add Testimonials section per client brief"
```

---

### Task 8: Rewrite Collaboration With Us (Partnership section)

**Files:**
- Modify: `app/page.tsx` (rewrite the `partnership-section` copy: 3 services, single WhatsApp CTA, remove the stats block)
- Modify: `app/globals.css` (add `.service-list`/`.service-item`/`.partner-microcopy`; remove `.partner-stats*`/`.partner-disclaimer`)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Add Collaboration assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("Collaboration section has the brief's 3 services and WhatsApp CTA, no fabricated stats", () => {
  assert.match(page, /L2L Media &amp; Partnership/);
  assert.match(page, /A promotion space/);
  assert.match(page, /Content Partnership/);
  assert.match(page, /Event Sponsorship/);
  assert.match(page, /Community Collab/);
  assert.match(page, /Chat Partnership via WhatsApp/);
  assert.match(page, /wa\.me\/62XXXXXXXXXX/);
  assert.match(
    page,
    /Package details &amp; rate card sent directly via WhatsApp\./,
  );
  assert.doesNotMatch(page, /partner-stats/);
  assert.doesNotMatch(page, /curated participants/);
  assert.doesNotMatch(page, /Projected figures/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Replace the Partnership section's inner content**

Replace the entire `<section id="partnership" className="section partnership-section" ...>...</section>` block with:

```tsx
      <section
        id="partnership"
        className="section partnership-section"
        aria-labelledby="partner-title"
      >
        <div className="section-shell partnership-grid">
          <Reveal className="partner-copy">
            <p className="eyebrow eyebrow--light">L2L Media &amp; Partnership</p>
            <h2 id="partner-title">
              A promotion space
              <br />
              for brands <em>we love.</em>
            </h2>
            <p>
              We open collaborations for brands and wellness studios who
              want to show up on @we.learntolove — in front of an audience
              that actually fits.
            </p>
            <div className="service-list">
              <div className="service-item">
                <span className="offer-number">01</span>
                <div>
                  <h3>Content Partnership</h3>
                  <p>
                    Feed &amp; story placement on @we.learntolove, curated to
                    match your brand&apos;s tone.
                  </p>
                </div>
              </div>
              <div className="service-item">
                <span className="offer-number">02</span>
                <div>
                  <h3>Event Sponsorship</h3>
                  <p>
                    Goodie bags, product seeding, and direct exposure at L2L
                    Club events.
                  </p>
                </div>
              </div>
              <div className="service-item">
                <span className="offer-number">03</span>
                <div>
                  <h3>Community Collab</h3>
                  <p>
                    Long-term collaboration with Jakarta&apos;s women&apos;s
                    wellness community.
                  </p>
                </div>
              </div>
            </div>
            <div className="partner-actions">
              <a
                className="button button--light"
                href="https://wa.me/62XXXXXXXXXX"
                target="_blank"
                rel="noreferrer"
              >
                Chat Partnership via WhatsApp <Arrow />
              </a>
            </div>
            <p className="partner-microcopy">
              Package details &amp; rate card sent directly via WhatsApp.
            </p>
          </Reveal>
          <Reveal className="partner-visual" delay={0.1}>
            <div className="partner-window" data-parallax>
              <div className="browser-card__bar browser-card__bar--dark">
                <span />
                <span />
                <span />
                <small>a thoughtful introduction</small>
              </div>
              <div className="partner-window__canvas">
                <Image
                  src="/images/learn2love/goodie-bag.png"
                  alt="Learn 2 Love event goodie bag"
                  fill
                  sizes="(max-width: 900px) 90vw, 40vw"
                />
                <div className="partner-window__tag">
                  your brand,
                  <br />
                  in good company.
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
```

- [ ] **Step 4: Update CSS**

In `app/globals.css`, remove: `.partner-stats`, `.partner-stats > div`, `.partner-stats > div:last-child`, `.partner-stats strong`, `.partner-stats span`, `.partner-disclaimer`, and their responsive overrides in the `900px` and `640px` blocks (`.partner-stats { grid-column: auto; grid-template-columns: 1fr 1fr; }`, `.partner-stats > div:nth-child(2) { border-right: 0; }`, `.partner-stats > div:nth-child(n + 3) { border-top: ...; }`, `.partner-disclaimer { grid-column: auto; margin-top: -60px; }`, `.partner-stats { grid-template-columns: 1fr 1fr; }`, `.partner-stats > div { min-height: 125px; padding: 16px; }`, `.partner-disclaimer { margin-top: -55px; line-height: 1.5; }`).

Add, after `.partner-copy > p:not(.eyebrow)`:

```css
.service-list {
  display: flex;
  flex-direction: column;
  gap: 22px;
  max-width: 610px;
  margin: 40px 0;
}
.service-item {
  display: flex;
  gap: 18px;
  align-items: flex-start;
  padding-top: 22px;
  border-top: 1px solid rgba(246, 228, 179, 0.22);
}
.service-item:first-child {
  padding-top: 0;
  border-top: 0;
}
.service-item h3 {
  margin: 0 0 8px;
  color: var(--cream);
  font-family: var(--font-serif), Georgia, serif;
  font-size: 1.4rem;
  font-weight: 400;
}
.service-item p {
  margin: 0;
  color: rgba(246, 228, 179, 0.72);
  font-size: 0.82rem;
  line-height: 1.6;
}
.partner-microcopy {
  margin: 14px 0 0;
  color: rgba(246, 228, 179, 0.5);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
}
```

- [ ] **Step 5: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: rewrite Partnership section as Collaboration With Us per brief"
```

---

### Task 9: Our Product (new section)

**Files:**
- Modify: `app/page.tsx` (add `PRODUCTS` data array; insert the new section directly after Collaboration)
- Modify: `app/globals.css` (add `.product-*` rules)
- Test: `tests/content-revision.test.mjs`

**Interfaces:**
- Produces: `PRODUCTS: Array<{ name: string; description: string; photo: string }>` (3 entries).

- [ ] **Step 1: Add Our Product assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("Our Product section exists with the brief's 3 bag charms", () => {
  const partnershipIndex = page.indexOf('id="partnership"');
  const productIndex = page.indexOf('id="product"');
  assert.ok(partnershipIndex > -1 && productIndex > -1);
  assert.ok(partnershipIndex < productIndex);
  assert.match(page, /Bring L2L/);
  assert.match(page, /wherever you go\./);
  assert.match(page, /L2L Yogi Bagcharm/);
  assert.match(page, /L2L Padel Bagcharm/);
  assert.match(page, /L2L Tennis Bagcharm/);
  assert.match(page, /Available at offline events/);
  assert.match(page, /shopee-coming-soon/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Add the `PRODUCTS` data array**

Add immediately after `TESTIMONIALS`:

```tsx
const PRODUCTS = [
  {
    name: "L2L Yogi Bagcharm",
    description: "For your mat bag, gym bag, or everyday tote.",
    photo: "/images/learn2love/product-partners.png",
  },
  {
    name: "L2L Padel Bagcharm",
    description: "For the girls who show up to play.",
    photo: "/images/learn2love/goodie-bag.png",
  },
  {
    name: "L2L Tennis Bagcharm",
    description: "Small charm, big L2L energy.",
    photo: "/images/learn2love/partner-photo-02.png",
  },
] as const;
```

- [ ] **Step 4: Insert the Our Product section after Collaboration**

Immediately after the `</section>` closing the `partnership-section` and before the Team section, insert:

```tsx
      <section id="product" className="section product-section">
        <div className="section-shell">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">Our Product</p>
              <h2>
                Bring L2L
                <br />
                <em>wherever you go.</em>
              </h2>
            </div>
            <p>
              The bag charm is our first product, live now. Here&apos;s a
              preview of where the L2L merch line is headed next — from
              sports gear to everyday essentials.
            </p>
          </Reveal>
          <div className="product-grid">
            {PRODUCTS.map((product, index) => (
              <Reveal
                className="product-card"
                delay={index * 0.08}
                key={product.name}
              >
                <div className="product-card__image">
                  <Image
                    src={product.photo}
                    alt={product.name}
                    fill
                    sizes="(max-width: 900px) 92vw, 29vw"
                  />
                  <span className="product-card__badge">
                    Available at offline events
                  </span>
                </div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </Reveal>
            ))}
          </div>
          <p className="product-footnote">
            Grab yours at our next L2L Club event — online store on Shopee
            coming soon.{" "}
            <a className="text-link" href="#shopee-coming-soon">
              Preview on Shopee <Arrow />
            </a>
          </p>
        </div>
      </section>
```

- [ ] **Step 5: Add Our Product CSS**

Add to `app/globals.css`, after the `.testimonial-card__meta span` rule:

```css
.product-section {
  background: var(--off-white);
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
.product-card__image {
  position: relative;
  height: 360px;
  margin-bottom: 20px;
  overflow: hidden;
  background: var(--cream);
  border-radius: 22px;
}
.product-card__image img {
  object-fit: contain;
  padding: 40px;
}
.product-card__badge {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 7px 11px;
  color: var(--cream);
  background: var(--burgundy);
  border-radius: 999px;
  font-size: 0.56rem;
  font-weight: 750;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}
.product-card h3 {
  margin-bottom: 10px;
  font-family: var(--font-serif), Georgia, serif;
  font-size: 1.6rem;
  font-weight: 400;
}
.product-card p {
  margin: 0;
  color: var(--muted-text);
  font-size: 0.82rem;
  line-height: 1.55;
}
.product-footnote {
  margin-top: 44px;
  color: var(--muted-text);
  font-size: 0.82rem;
}
```

Add to the `@media (max-width: 900px)` block:

```css
  .product-grid {
    grid-template-columns: 1fr;
  }
```

- [ ] **Step 6: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "feat: add Our Product section per client brief"
```

---

### Task 10: Remove Moments and Journal sections; move Team after Product

**Files:**
- Modify: `app/page.tsx` (delete `moments-section` and `journal-section` blocks and the unused `JOURNAL_POSTS` array; move the `team-section` block to sit directly after the Product section)
- Modify: `app/globals.css` (remove `.moments-*`, `.moment*`, `.journal-*` rules)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Add removal and reorder assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("Moments and Journal are removed; Team sits after Product, before Join", () => {
  assert.doesNotMatch(page, /moments-section/);
  assert.doesNotMatch(page, /journal-section/);
  assert.doesNotMatch(page, /JOURNAL_POSTS/);
  assert.doesNotMatch(page, /camera roll/);
  const productIndex = page.indexOf('id="product"');
  const teamIndex = page.indexOf("team-section");
  const joinIndex = page.indexOf('id="join"');
  assert.ok(productIndex > -1 && teamIndex > -1 && joinIndex > -1);
  assert.ok(productIndex < teamIndex);
  assert.ok(teamIndex < joinIndex);
  assert.match(page, /Puti Alysha Raya/);
  assert.match(page, /Adzkia Diandra/);
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Delete the Moments section**

Remove the entire block starting at `<section className="section moments-section" aria-labelledby="moments-title">` through its matching `</section>` (currently sits between Testimonials and Journal).

- [ ] **Step 4: Delete the Journal section and its data array**

Remove the entire block starting at `<section id="journal" className="section journal-section" aria-labelledby="journal-title">` through its matching `</section>` (currently sits between Moments and Partnership/Collaboration).

Also remove the now-unused `JOURNAL_POSTS` array declaration near the top of the file.

- [ ] **Step 5: Move the Team section**

Cut the entire block starting at `<section className="section team-section" aria-labelledby="team-title">` through its matching `</section>` from its current position (between Partnership and Join) and paste it immediately after the `</section>` that closes the Our Product section (from Task 9) and before the `<section id="join" ...>` section. The block's contents are unchanged — only its position moves.

- [ ] **Step 6: Remove dead CSS**

In `app/globals.css`, remove: `.moments-section`, `.moments-heading h2`, `.moments-grid`, `.moment`, `.moment:hover`, `.moment--tall`, `.moment--wide`, `.moment--square`, `.moment img`, `.moment:hover img`, `.moment figcaption`, `.moment-quote` (and its child rules), `.journal-section`, `.journal-heading .button`, `.journal-grid`, `.journal-card a`, `.journal-card__image` (and its child/nth-child rules), `.journal-card__meta`, `.journal-card h3`, `.journal-card__link`.

Also remove their responsive overrides in the `900px` block (`.moments-grid { grid-template-rows: ...; }`, `.moment-quote { right: 4vw; width: 38vw; }`, `.journal-grid { grid-template-columns: 1fr 1fr; }`, `.journal-card:last-child { ...; }`, `.journal-heading .button { justify-self: start; }`) and the `640px` block (`.moments-grid { display: flex; flex-direction: column; }`, `.moment { height: 390px; }`, `.moment--wide { height: 300px; }`, `.moment--square { ...; }`, `.moment-quote { position: relative; ...; }`, `.journal-grid { grid-template-columns: 1fr; }`, `.journal-card:last-child { grid-column: auto; width: 100%; }`, `.journal-card__image { height: 390px; }`).

- [ ] **Step 7: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 8: Commit**

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "chore: remove Moments/Journal sections, reposition Team after Product"
```

---

### Task 11: Rewrite the CTA Banner + Footer

**Files:**
- Modify: `app/page.tsx` (rewrite the `join-section` copy/links; update the footer tagline, contact links, and legal line)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Add CTA/Footer assertions**

Append to `tests/content-revision.test.mjs`:

```js
test("CTA banner and footer match the brief's exact copy and links", () => {
  assert.match(page, /Ready to grow/);
  assert.match(page, /together\?<\/em>/);
  assert.match(
    page,
    /Join the L2L Club community group for event updates/,
  );
  assert.match(page, /Join Community Group/);
  assert.match(page, /chat\.whatsapp\.com\/FLkJ4koILoQHhFACOFsybb/);
  assert.match(page, />\s*Partner With Us\s*</);
  assert.match(
    page,
    /A wellness & self-love community for women in Indonesia who\s+want peace <em>and<\/em> ambition — at the same time\./,
  );
  assert.match(page, /we\.learntolove/);
  assert.match(page, /learntolove\.club/);
  assert.match(
    page,
    /© 2026 Learn2Love\. All rights reserved\. Made with love, in\s+Jakarta, Indonesia\./,
  );
});
```

- [ ] **Step 2: Run it and verify RED**

Run: `node --test tests/content-revision.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Replace the Join (CTA banner) section**

Replace the entire `<section id="join" className="join-section" aria-labelledby="join-title">...</section>` block with:

```tsx
      <section id="join" className="join-section" aria-labelledby="join-title">
        <div className="join-grain" aria-hidden="true" />
        <Reveal className="join-inner">
          <p className="eyebrow">A note from us to you</p>
          <h2 id="join-title">
            Ready to grow
            <br />
            <em>together?</em>
          </h2>
          <p>
            Join the L2L Club community group for event updates, open
            registration, and to connect with other L2L Sista across
            Indonesia.
          </p>
          <div className="join-actions">
            <a
              className="button button--dark"
              href="https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb"
              target="_blank"
              rel="noreferrer"
            >
              Join Community Group <Arrow />
            </a>
            <a className="button button--outline-dark" href="#partnership">
              Partner With Us <Arrow diagonal />
            </a>
          </div>
        </Reveal>
      </section>
```

- [ ] **Step 4: Update the footer**

Replace:

```tsx
          <p>
            A wellness community for girls who want peace <em>and</em> ambition.
          </p>
```

with:

```tsx
          <p>
            A wellness & self-love community for women in Indonesia who
            want peace <em>and</em> ambition — at the same time.
          </p>
```

Replace the "Say hello" column's links block:

```tsx
          <div>
            <span className="footer-label">Say hello</span>
            <a href="mailto:learntolove.idn@gmail.com">Email</a>
            <a
              href="https://www.instagram.com/we.learntolove"
              target="_blank"
              rel="noreferrer"
            >
              Instagram ↗
            </a>
            <a
              href="https://www.threads.net/@learntoloveclub"
              target="_blank"
              rel="noreferrer"
            >
              Threads ↗
            </a>
          </div>
```

with:

```tsx
          <div>
            <span className="footer-label">Say hello</span>
            <a href="mailto:learntolove.idn@gmail.com">
              learntolove.idn@gmail.com
            </a>
            <a
              href="https://www.instagram.com/we.learntolove"
              target="_blank"
              rel="noreferrer"
            >
              @we.learntolove ↗
            </a>
            <a
              href="https://www.instagram.com/learntolove.club"
              target="_blank"
              rel="noreferrer"
            >
              @learntolove.club ↗
            </a>
          </div>
```

Replace the "Based in" column's paragraph:

```tsx
            <p>
              Jakarta, Indonesia
              <br />
              Gathering softly, growing boldly.
            </p>
```

with:

```tsx
            <p>Jakarta, Indonesia</p>
```

Replace the footer bottom bar:

```tsx
        <div className="site-footer__bottom">
          <span>© 2026 Learn 2 Love</span>
          <span>Wellness, without the performance.</span>
        </div>
```

with:

```tsx
        <div className="site-footer__bottom">
          <span>
            © 2026 Learn2Love. All rights reserved. Made with love, in
            Jakarta, Indonesia.
          </span>
        </div>
```

- [ ] **Step 5: Run the contract, lint, and build**

Run:

```powershell
node --test tests/content-revision.test.mjs
npm run lint
npm run build
```

Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx tests/content-revision.test.mjs
git commit -m "feat: rewrite CTA banner and footer copy per client brief"
```

---

### Task 12: Final cleanup and full verification

**Files:**
- Modify: `app/page.tsx` (only if Step 1 finds residual dead code)
- Modify: `app/globals.css` (only if Step 1 finds residual dead rules)
- Test: `tests/content-revision.test.mjs`

- [ ] **Step 1: Search for residual dead references**

Run:

```powershell
Select-String -Path app/page.tsx -Pattern "JOURNAL_POSTS|moments-section|journal-section|why-section|offer-grid|what-section|partner-stats|about-stats"
Select-String -Path app/globals.css -Pattern "\.moments-|\.journal-|\.why-|\.offer-card|\.offer-grid|\.offer-icon|\.offer-tag|\.partner-stats|\.about-stats|\.stat-block|\.hero-note|\.hero-stamp|\.hero-scroll|\.hero-photo--small|\.hero-title__serif"
```

Expected: no matches (PowerShell `Select-String` returns nothing and exits with no output). If any match appears, remove the dead reference/rule before proceeding.

- [ ] **Step 2: Add the final structural-order assertion**

Append to `tests/content-revision.test.mjs`:

```js
test("final section order matches the brief plus the two kept sections", () => {
  const order = [
    'id="top"',
    "partner-marquee",
    'id="events"',
    'id="about"',
    "experience-section",
    'id="testimonials"',
    'id="partnership"',
    'id="product"',
    "team-section",
    'id="join"',
    "site-footer",
  ];
  let cursor = -1;
  for (const marker of order) {
    const index = page.indexOf(marker);
    assert.ok(index > -1, `missing marker: ${marker}`);
    assert.ok(index > cursor, `out of order: ${marker}`);
    cursor = index;
  }
});
```

- [ ] **Step 3: Run the complete contract**

Run:

```powershell
node --test tests/content-revision.test.mjs
```

Expected: PASS for every test in the file.

- [ ] **Step 4: Run lint and production build**

Run:

```powershell
npm run lint
npm run build
```

Expected: both exit 0 with no errors or warnings.

- [ ] **Step 5: Manual browser verification**

Run `npm run dev`, open the printed local URL, and check:

- Hero: 3 slides auto-advance every ~6s, dots and arrows navigate correctly, hover pauses, touch-swipe works at a mobile viewport width, `prefers-reduced-motion: reduce` still advances slides (without the crossfade animation).
- Partner logo marquee: all 7 logos are legible against the dark strip, the loop is seamless, hovering pauses it.
- Upcoming Event: shows the 11 July 2026 RUA event with a working Google Form link.
- About/Misi: 3 pillar cards render with the brief's exact copy.
- Experience section: pinned horizontal scroll still works exactly as before.
- Testimonials: 3 cards with the bracketed placeholder copy.
- Collaboration: 3 services, WhatsApp CTA link present, no stats block.
- Our Product: 3 products, "Available at offline events" badge, Shopee footnote link.
- Team: renders after Product, before the CTA banner.
- CTA banner + footer: both CTAs work, both Instagram handles present, legal line matches the brief exactly.
- No console errors, no hydration warnings, no horizontal overflow at 1440px, 768px, and 390px widths.

- [ ] **Step 6: Record final diff scope**

Run:

```powershell
git status --short
git diff --stat
```

Expected: only `app/page.tsx`, `app/globals.css`, `docs/superpowers/specs/2026-07-22-client-brief-revision-design.md`, `docs/superpowers/plans/2026-07-22-client-brief-revision.md`, and `tests/content-revision.test.mjs` appear as changed/new — no unrelated files.

- [ ] **Step 7: Commit any final cleanup**

If Step 1 required removals, or Step 2's test was added without other changes:

```bash
git add app/page.tsx app/globals.css tests/content-revision.test.mjs
git commit -m "test: add final section-order contract and clean up residual dead code"
```

---

## Completion Evidence

The implementation handoff must report:

- `node --test tests/content-revision.test.mjs` result (all tests passing).
- `npm run lint` and `npm run build` results.
- Manual browser verification notes for desktop and mobile (hero slider behavior, marquee legibility, section order, working links).
- Any residual limitation (e.g., `image 21.png` excluded pending client confirmation, placeholder WhatsApp/Shopee links awaiting real values, bracketed testimonial placeholders awaiting real quotes).
- Exact files changed: `app/page.tsx`, `app/globals.css`, `tests/content-revision.test.mjs`.
