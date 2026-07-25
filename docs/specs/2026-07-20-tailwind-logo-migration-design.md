# Tailwind and Brand Logo Migration Design

Date: 2026-07-20
Status: Approved for implementation

## Objective

Migrate the complete Learn 2 Love landing page from component-level vanilla CSS to Tailwind CSS v4 utilities while preserving its current visual identity, responsive behavior, accessibility, and animation behavior. Replace the typed footer wordmark and the navbar's color-inverted logo treatment with the original horizontal brand wordmark in palette-aligned color states.

## Current State

- `app/page.tsx` is a 1,191-line Client Component with 169 `className` usages and Motion, GSAP, ScrollTrigger, and Lenis interactions.
- `app/globals.css` contains roughly 2,194 lines of global selectors, responsive rules, pseudo-elements, and animation rules.
- Tailwind CSS v4 and `@tailwindcss/postcss` are already installed.
- The header currently renders `logo.svg`, then applies CSS `invert` after scrolling. This turns the logo blue-ish instead of using the brand burgundy.
- The footer renders `Learn2Love.` as styled text instead of using an original logo asset.
- The horizontal original wordmark is available as `public/images/learn2love/logo-wordmark.png` and through the raster-backed `logo.svg`. The transparent PNG supplies a reliable alpha silhouette for exact color treatment.

## Selected Approach

Use Tailwind utilities throughout the JSX, supported by static reusable class constants and small presentational primitives where styles repeat. Do not use `@apply`, CSS modules, or custom component selectors.

This approach was selected because it:

- fulfills the requirement to remove vanilla component CSS;
- keeps repeated section, button, label, and layout patterns maintainable;
- preserves Tailwind's static class discovery because all class strings remain literal and statically visible;
- avoids an unrelated rewrite of the page's content and animation architecture.

## Visual Direction

The migration is visual-preservation work, not a redesign.

- Burgundy: `#A91F58`
- Deep wine: `#74163E`
- Soft pink: `#EAA4BD`
- Cream: `#F6E4B3`
- Pale yellow: `#F3F7A3`
- Off-white: `#FFF9EE`
- Dark text: `#321822`

Typography remains Instrument Sans for body and utility text, with DM Serif Display used selectively for expressive editorial text. The existing collage-led hero, pill-shaped floating navigation, editorial cards, and warm community tone remain the page's signature.

## Styling Architecture

### Global stylesheet

`app/globals.css` will contain only:

- `@import "tailwindcss"`;
- Tailwind v4 `@theme` tokens for brand colors, fonts, shadows, and named animations;
- the minimum custom `@keyframes` declarations that cannot be represented as static utilities.

It will not contain component selectors, media-query blocks for page components, `@apply`, or legacy BEM-style rules.

Global presentation currently implemented with selectors will move to Tailwind classes on `<html>`, `<body>`, `<main>`, and individual elements. Opening the mobile menu will toggle Tailwind's `overflow-hidden` class on `document.body`.

### Component utilities

All legacy classes will be replaced with utilities in `app/page.tsx`. Repeated patterns such as section spacing, page shells, buttons, eyebrow labels, text links, image containers, and typographic scales may be stored as static Tailwind class constants or small components.

Complex selectors will map to Tailwind features:

- responsive rules use `max-[1120px]:`, `max-[900px]:`, and `max-[640px]:` variants;
- child and descendant rules use arbitrary variants such as `[&>span]:...`;
- pseudo-elements use `before:` and `after:` utilities;
- hover interactions use `group`, `group-hover`, and explicit hover variants;
- reduced-motion fallbacks use `motion-reduce:` utilities;
- unusual layout values use arbitrary values rather than new CSS selectors.

### Animation hooks

GSAP currently queries styling classes for the pinned experience section. These hooks will move to explicit data attributes:

- `data-experience-stage`
- `data-experience-scroller`
- `data-experience-track`
- `data-experience-progress`

Existing `data-parallax` and `data-drift` hooks remain. Tailwind transform utilities will not be placed on elements whose transform property is controlled directly by GSAP.

Motion and Lenis behavior, reduced-motion handling, anchor offsets, and scroll progress behavior must remain functionally equivalent.

## Brand Logo Behavior

A reusable wordmark presentation will use the alpha silhouette of `logo-wordmark.png` as a CSS mask expressed through Tailwind arbitrary properties. Its color will be supplied by normal Tailwind background-color utilities.

- Navbar over the hero: cream wordmark.
- Navbar after scrolling: burgundy wordmark on the translucent off-white navigation surface.
- Mobile navigation: cream wordmark against deep wine.
- Footer: cream wordmark against dark text background.

This keeps the exact original silhouette while avoiding `filter: invert(...)`, approximate filter chains, or a newly redrawn asset. The logo links retain explicit accessible labels; the decorative masked span is hidden from assistive technology.

The typed footer wordmark is removed. The square `brand-logo.jpg` and campaign `logo-lockup.png` are not used because their formats and compositions do not match the horizontal navbar/footer requirement.

## Responsive and Accessibility Requirements

- Preserve the existing desktop, tablet, and mobile layouts at the 1120px, 900px, and 640px breakpoints.
- Preserve the skip link, semantic landmarks, heading structure, image alternative text, navigation labels, menu `aria-expanded` state, and reduced-motion support.
- Maintain visible keyboard focus states for interactive controls.
- Prevent horizontal overflow and body scrolling while the mobile menu is open.
- Preserve acceptable image sizing and layout stability.

## Verification Strategy

Implementation will use a test-first migration guard before production changes. The guard will initially fail against the legacy state and ultimately assert that:

- component selectors and legacy BEM class names are absent from `globals.css` and page markup;
- `globals.css` contains no `@apply` or component media queries;
- the old `invert` logo treatment and typed footer wordmark are absent;
- the original wordmark asset and palette-aligned states are present;
- GSAP experience hooks use data attributes rather than styling classes.

After the migration:

1. Run the migration guard.
2. Run `npm run lint`.
3. Run `npm run build` using Next.js 16.2.10.
4. Inspect the page in a browser at desktop and mobile widths.
5. Compare the top navbar, scrolled navbar, mobile navigation, major page sections, and footer.
6. Confirm no console errors and verify reduced-motion and menu-scroll-lock behavior.

## Out of Scope

- Rewriting copy, section order, or data content.
- Redesigning the existing visual system.
- Replacing Motion, GSAP, ScrollTrigger, or Lenis.
- Splitting the full page into a new Server/Client composition; that is a separate bundle-optimization project.
- Adding a new styling dependency or class-merging package.
- Creating or tracing a new logo asset.

## Completion Criteria

The migration is complete when the page uses Tailwind utilities for all component styling, `globals.css` is reduced to Tailwind entry/theme/keyframes only, official wordmarks render in palette-aligned navbar/footer states, animations and responsiveness remain intact, automated checks pass, and browser inspection shows no material visual regressions.
