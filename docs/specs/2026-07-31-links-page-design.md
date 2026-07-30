# Design Spec: Link-in-Bio Page (`/links`)

Date: 2026-07-31
Status: Approved

## Overview
This specification covers a new standalone "linktree"-style page at `/links`, intended primarily as the link shared in the Learn2Love Instagram bio (`@we.learntolove`). It gives visitors a single, mobile-first list of tappable buttons to the community's key contact points and destinations, styled with the site's existing brand tokens rather than a generic third-party linktree look.

## User Requirements
1. **Route**: New page at `/links`.
2. **Primary use case**: Link-in-bio for Instagram — must look and work well on narrow mobile viewports first.
3. **Content**: A vertical list of link buttons, in this order:
   1. Join L2L Club (WhatsApp community group) — primary/highlighted action
   2. Chat with Min Love (WhatsApp)
   3. Instagram `@we.learntolove`
   4. Instagram `@learntolove.club`
   5. Email us
   6. Upcoming Events (`/events`)
   7. Our Merch (coming soon on Shopee) → `/#product`
   8. Visit our Website (`/`)
4. **Branding**: Reuse existing design tokens from `app/globals.css` (`--burgundy`, `--deep-wine`, `--cream`, `--off-white`, `--dark-text`, `--muted-text`, `--font-sans`/Poppins, `--font-serif`/Fraunces) and the existing logo mask technique used in `home-client.tsx`, so the page reads as part of the same site, not a bolted-on tool.
5. **No CMS/admin management**: The link list is a static, hardcoded array — there is no requirement for the list to be editable via `/admin`.

## Proposed Architecture & Components

### 1. `app/links/page.tsx` (Server Component)
- Default-exports the page component; no data fetching required (all content is static).
- Exports its own `metadata: Metadata` (title `"Links"`, description, and `alternates.canonical: "/links"`), following the pattern in `app/events/page.tsx`.
- Does **not** reuse the homepage's animated `site-header`/`site-footer` chrome from `home-client.tsx` — instead renders a focused, centered single-column layout of its own, since the page needs to work well when opened directly from Instagram on a phone, not as a subsection of the full marketing site.

### 2. Content model
A local typed constant, following the existing `NAV_ITEMS`/`PARTNER_LOGOS` const-array pattern already used in `home-client.tsx`:

```ts
type LinkItem = {
  label: string;
  href: string;
  external?: boolean;
  variant?: "primary";
};

const LINKS: LinkItem[] = [ /* the 8 items above, in order */ ];
```

Rendered as a mapped list of anchor buttons. External links (WhatsApp, Instagram, mailto) get `target="_blank" rel="noreferrer"`, matching the convention already used throughout `home-client.tsx`. Internal links (`/events`, `/#product`, `/`) use plain `<a>`/`next/link` without `target="_blank"`.

### 3. Visual style
- Centered card on the `--off-white` background, max-width suited to mobile (e.g. ~420px), comfortably readable on desktop too.
- Logo mark at top (reusing the `LOGO_MASK_CLASSES` masking technique), a short one-line tagline underneath.
- Vertical stack of pill-shaped buttons:
  - The "Join L2L Club" button is visually primary (filled `--burgundy`/`--deep-wine`, cream text).
  - The remaining buttons are outlined/secondary (cream or off-white fill, dark-text border and label).
- Small `© 2026 Learn2Love` line at the bottom, consistent with the homepage footer's copyright line.
- No JS-driven animation/carousel libraries needed (no GSAP/Lenis/motion) — this page should be lightweight and fast since it's a landing target from social media.

### 4. Styling approach
Plain CSS added to `app/globals.css` (small, scoped class names like `.links-page`, `.links-card`, `.link-button`, `.link-button--primary`), consistent with how the rest of the site is styled (hand-written CSS with CSS variables, not a component library).

## Error Handling
Not applicable — all content is static and link destinations are fixed, known-good URLs already in production use (taken directly from the current homepage footer).

## Verification Plan
1. **Manual browser check**: Start the dev server, open `/links` at a mobile viewport width and at desktop width; confirm all 8 links render in the correct order, external links open in a new tab, and internal links (`/events`, `/#product`, `/`) navigate correctly within the site.
2. **Existing automated tests**: Run `npm test` to confirm no regression to `tests/content-revision.test.mjs`.
3. **Lint**: Run `npm run lint`.
