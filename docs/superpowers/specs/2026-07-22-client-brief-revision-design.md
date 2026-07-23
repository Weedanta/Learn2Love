# Client Brief Revision — Landing Page Content & Structure Design

Date: 2026-07-22
Status: Approved for implementation

## Objective

Revise the Learn 2 Love landing page (`app/page.tsx`) so its structure and copywriting match the client's brief (`L2L WEBSITE BRIEF.docx`, v1 — Scope Peluncuran, Juli 2026), and add the brand partner logos already present in `public/images/brandpartner/` as a dedicated social-proof marquee section. This is a content/structure revision, not a visual-system redesign — existing brand colors, typography, and animation techniques (Motion, GSAP/ScrollTrigger, Lenis) are preserved and extended to the new sections.

## Source of Truth

- Client brief, extracted to `C:\Users\wedanta\AppData\Local\Temp\claude\...\scratchpad\docx_extract\extracted_text.txt` during design — all section copy below is transcribed directly from it.
- Brand partner logo files: `public/images/brandpartner/8 1.png` (Sonaire), `image 20.png` (Aiki), `image 21.png` (blank/unlabeled mark), `IMG_4960 1.png` (Titisan), `IMG_4996 1.png` ((at) RUA), `innisfree logo white 1.png`, `lushglow.png` (Lush & Glow Beauty Lounge), `perla.png` (Perla Essentials).
- Reference screenshots embedded in the brief (marquee-style logo strip, PLM navbar/hero, "Love letters from clients" testimonial cards, event card grid) were used as **behavioral/layout** references only — the page keeps its existing burgundy/cream/wine editorial visual system rather than adopting those sites' visual style.

## Current State

- `app/page.tsx` is a single Client Component rendering: Header/Nav, Hero (static, non-sliding), values marquee, About, Event, Offer-grid ("What we make together" — 4 cards), Why (chat-bubble section), Experience (pinned horizontal-scroll, 4 cards), Moments (photo grid + 1 quote), Journal (3 blog teaser cards), Partnership (with fabricated stats block), Team (2 founder bios), Join, Footer.
- None of this matches the brief's required sitemap, copy, or section count.
- `app/globals.css` holds all component styling as plain CSS selectors (BEM-ish naming); a separate, not-yet-executed migration plan (`docs/superpowers/plans/2026-07-20-tailwind-logo-migration.md`) would move this to Tailwind — that migration is out of scope here and this work should not block or entangle with it. New sections follow the current plain-CSS pattern for consistency with the rest of the file.

## Decisions (confirmed with client's representative)

1. **Scope:** Merge, not full replace. Implement all 9 sitemap sections from the brief, and additionally **keep** the existing "Experience pinned-scroll" section (Arrive/Move/Connect/Receive) and the existing "Team / Founders" section (Puti & Adzkia). **Drop** the Moments grid and Journal/blog teaser sections — neither is in the brief, Moments' one quote is superseded by the new Testimonials section, and Journal requires ongoing content upkeep not scoped here.
2. **Missing assets** (hero slides 2–3, event flyer, testimonial headshots, product photos, About content photos): reuse existing files already in `public/images/learn2love/` as plug-and-play placeholders rather than blank/gray placeholder boxes.
3. **Missing links** (partnership WhatsApp number, Shopee link): use clearly-marked placeholders the client can find-and-replace before launch, rather than blocking on real values now. Event Google Form and community WhatsApp group links are already known/real — use them as-is.
4. **Visual style:** preserve the existing design system (palette, typography, Motion/GSAP/Lenis animation) and apply it to the new/rewritten sections; brief reference sites inform layout/behavior only.

## Final Page Structure (top to bottom)

1. **Navbar**
   - Logo: reuse existing `logo.svg` / `logo-wordmark.png` (already the "file logo L2L" the brief refers to as already supplied).
   - Menu: `About · Events · Partnership & Collaborations · Our Product` (drop "Journal").
   - Button: `Join L2L Club` → links to the community WhatsApp group.

2. **Hero Banner (Sliding)** — new
   - Behavior: max 3 slides, auto-advance every 5–7s, dot indicators, swipe on mobile / arrows on desktop, pause on hover/touch, resume after.
   - Slide 1 — TAG1 "for the girls", TAG2 "who want peace AND ambition", HEADLINE "Grow together, love yourself.", SUBHEAD "Learn2Love is a wellness & self-love community for women in Indonesia — a safe space to feel better physically, mentally, and socially. Through content, events, and community, we grow one small step at a time, together with L2L Club nationwide.", CTA primary "Join L2L Club", CTA secondary "Partner With Us". Image: `hero-photo.png`.
   - Slide 2 — TAG "our latest club moment", HEADLINE "A Space to Breathe", SUBHEAD "Our latest gathering brought L2L Sista together for a morning of mindful movement and journaling — small moments, honest connection, and a little more room to breathe.", CTA primary "Join L2L Club". Image: `event-yoga.jpg`.
   - Slide 3 — TAG "for brands & studios", HEADLINE "Grow alongside Indonesia's women's wellness community.", SUBHEAD "Partner with L2L to reach women across Indonesia who show up, engage, and care about the brands they support.", CTA primary "Partner With Us". Image: `partner-photo-01.png`.

3. **Logo Partners (1-line dynamic)** — new
   - KICKER "Trusted By", HEADLINE "Brand Collaborations".
   - Single-line marquee, auto-scroll loop, optional pause-on-hover.
   - Logos (all 8 files in `public/images/brandpartner/`) rendered on a **dark (deep-wine) background strip** — most of the source files are white/light-only marks (Sonaire, innisfree, "image 21") and are invisible against the page's light background, so a dark strip is required for them to read at all.

4. **Upcoming Event**
   - KICKER "L2L Club — Our Community", HEADLINE "Come alone, leave with a new circle.", BODY "Every L2L Club event is designed as a space to slow down, reconnect with yourself, and build meaningful connections with other women across Indonesia."
   - Featured event (real, per brief): **A Space to Breathe: Yoga & Journaling — Saturday, 11 July 2026 · 10.00–13.00 — RUA, Jakarta Selatan — 25 slots, limited seats.** This replaces the current card's "Announcing soon" placeholder date with the brief's firm date/venue.
   - CTA "Register via Google Form" → reuse existing `https://forms.gle/wZepDr3GdgXgziLo9`.
   - Empty state (kept in code for future use, not the default render): HEADLINE "New events dropping soon.", BODY "Follow @we.learntolove so you don't miss the next L2L Club session.", CTA "Follow on Instagram".

5. **Tentang / Misi (About)**
   - KICKER "Our Mission", HEADLINE "Wellness that feels close to home — for women across Indonesia.", BODY as in brief.
   - Exactly 3 pillars (replacing the current 4-card offer grid):
     - Media & Partnership — "Daily positive content on @we.learntolove, plus a collaboration space for brands and wellness studios who want to grow alongside our community."
     - L2L Club — "Regular movement sessions — yoga, pilates, padel, and more — a space for women across Indonesia to move together and connect with girls on the same wavelength."
     - Our Product — "Merchandise that carries the L2L spirit wherever you go — from sports gear to everyday essentials."
   - Content photos: reuse existing community/partner photos as placeholders.

6. **Experience pinned-scroll** *(kept as-is, unchanged)* — sits here as a visual showcase of what the pillars above feel like in practice.

7. **Testimonials** — new
   - KICKER "Love letters from L2L Sista", HEADLINE "Real women, real growth.", BODY as in brief.
   - 3 cards. Quotes/names/tags use the **exact bracketed placeholders from the brief** (`[Placeholder — kutipan asli, 1–2 kalimat, maks ~25 kata]`, `[Nama], [Kota]`, tag examples like `"Yoga & Journaling participant"`) rather than invented testimonials — the brief itself marks these as client-to-fill placeholders, and fabricating fake member quotes would misrepresent real social proof.
   - Headshots: reuse existing community photos as stand-ins.

8. **Collaboration With Us** (brief's "Partnership & Collaborations")
   - KICKER "L2L Media & Partnership", HEADLINE "A promotion space for brands that share our values.", BODY as in brief.
   - 3 services: Content Partnership, Event Sponsorship, Community Collab (exact copy from brief).
   - CTA "Chat Partnership via WhatsApp" → placeholder `https://wa.me/62XXXXXXXXXX`.
   - Microcopy: "Package details & rate card sent directly via WhatsApp."
   - The current fabricated stats block (25 participants / 20K+ reach / 8–12% engagement / 25K+ impressions, labeled "Projected figures from the 2026 partnership proposal") is **removed** — it is not in the brief, not client-approved data, and the brief explicitly says a full pricing/proposal page isn't needed yet.

9. **Our Product**
   - KICKER "Our Product", HEADLINE "Bring L2L wherever you go.", BODY as in brief.
   - 3 products: L2L Yogi Bagcharm, L2L Padel Bagcharm, L2L Tennis Bagcharm (exact descriptions from brief).
   - Availability badge: "Available at offline events".
   - Footer note: "Grab yours at our next L2L Club event — online store on Shopee coming soon."
   - Shopee link placeholder: `#shopee-coming-soon`.
   - Photos: reuse `product-partners.png` / `goodie-bag.png` as placeholders.

10. **Team / Founders** *(kept as-is, unchanged)* — Puti Alysha Raya and Adzkia Diandra bios, repositioned to sit just before the final CTA.

11. **CTA Banner + Footer**
    - HEADLINE "Ready to grow together?", BODY as in brief.
    - Two CTAs side by side: "Join Community Group" → real community WhatsApp link `https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb`; "Partner With Us" → anchor link to the Collaboration section.
    - Footer tagline: "A wellness & self-love community for women in Indonesia who want peace and ambition — at the same time."
    - Contact: `learntolove.idn@gmail.com`.
    - Instagram: both handles, `@we.learntolove` and `@learntolove.club`.
    - Legal line: "© 2026 Learn2Love. All rights reserved. Made with love, in Jakarta, Indonesia."

## Components / Implementation Notes

- **HeroSlider**: local `useState` for active slide index + `setInterval`-driven auto-advance (5–7s), paused via `onMouseEnter`/`onTouchStart`/resumed on leave/end; dot indicators; prev/next arrow controls shown on desktop; basic touch-delta swipe on mobile. Slide transitions use `motion`'s `AnimatePresence`, consistent with the page's existing Motion usage. Respects `useReducedMotion` (disables auto-advance transition animation, not the interval itself, when reduced motion is requested — the interval still advances slides but without animated crossfade).
- **Partner logo marquee**: new `.partner-marquee` block reusing the existing `.marquee`/`.marquee__track`/`@keyframes marquee` CSS pattern already in `globals.css`, styled with a dark (deep-wine) background instead of the values-marquee's pale-yellow, holding `<Image>` tags for the 8 logo files at a fixed height, duplicated group for seamless looping, `animation-play-state: paused` on `:hover` (optional per brief, implemented since it's low-cost).
- **Testimonials grid**: static 3-card grid following the existing card visual language (rounded corners, quote glyph, circular avatar initial/photo), no new dependencies.
- **Product grid**: 3-card grid, same visual language as Testimonials/Offer cards, shared availability badge.
- **Collaboration services list**: reuses the existing 3-item service-list pattern from the current Partnership section markup, with brief's copy substituted and the stats block removed.
- All new/rewritten sections follow the current file's pattern: plain CSS classes added to `app/globals.css`, JSX in `app/page.tsx`. No Tailwind migration is performed as part of this work.
- Placeholder links are written as literal, greppable strings (`wa.me/62XXXXXXXXXX`, `#shopee-coming-soon`) so they are trivial to find-and-replace before launch.

## Out of Scope

- The Tailwind CSS migration described in `docs/superpowers/plans/2026-07-20-tailwind-logo-migration.md`.
- Sourcing or commissioning any new photography, video, or real testimonial/partnership data.
- Building a full event calendar (brief explicitly wants a single featured-event slot).
- Building a full partnership pricing/proposal page (brief explicitly wants WhatsApp hand-off instead).
- A Shopee storefront integration (link-out only).

## Verification Strategy

1. `npm run lint`
2. `npm run build`
3. Manual browser check (`npm run dev`) at desktop and mobile widths:
   - Hero slider: auto-advance timing, pause-on-hover/touch, dot indicators, arrow controls (desktop), swipe (mobile), reduced-motion behavior.
   - Logo marquee: seamless loop, all 8 logos legible against the dark strip.
   - Upcoming Event: correct date/venue/slot copy, working Google Form link.
   - Testimonials, Collaboration, Product sections: correct copy, responsive layout, no broken images.
   - Team and Experience pinned-scroll sections: confirm unchanged behavior after reordering.
   - Footer: both Instagram handles, correct legal line, working WhatsApp CTAs.
4. Confirm no console errors and no regressions to existing Lenis/GSAP scroll behavior.

## Completion Criteria

The page renders all 11 blocks in the order above, with copy matching the brief verbatim (aside from clearly-marked placeholders for missing client assets/links), brand partner logos are legible in the new marquee, lint and build pass, and manual browser verification at desktop/mobile shows no regressions to preserved sections (Experience, Team) or animation behavior.
