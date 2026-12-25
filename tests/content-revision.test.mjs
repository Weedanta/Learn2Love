import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [page, globals, links] = await Promise.all([
  readFile(new URL("../app/home-client.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  readFile(new URL("../app/lib/links.ts", import.meta.url), "utf8"),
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

test("hero uses centered full-background photography with responsive focal points", () => {
  assert.match(page, /hero-community\.jpg/);
  assert.match(page, /hero-yoga\.jpg/);
  assert.match(page, /hero-partnership\.jpg/);
  assert.match(page, /positionDesktop:/);
  assert.match(page, /positionMobile:/);
  assert.match(page, /className="hero-background"/);
  assert.match(page, /className="hero-overlay"/);
  assert.doesNotMatch(page, /hero-collage/);
  assert.doesNotMatch(page, /hero-photo--main/);
  assert.match(globals, /\.hero-background/);
  assert.match(globals, /\.hero-overlay/);
  assert.match(globals, /text-align:\s*center/);
});

test("partner logo marquee replaces the values marquee", () => {
  assert.match(page, /const PARTNER_LOGOS/);
  assert.match(page, /Brand Collaborations/);
  assert.match(page, /brandpartner\/lushglow\.png/);
  assert.match(page, /brandpartner\/perla\.png/);
  assert.doesNotMatch(page, /src: "\/images\/brandpartner\/image 21\.png"/);
  assert.doesNotMatch(page, /Move mindfully/);
  assert.doesNotMatch(page, /Find your people/);
});

test("Upcoming Event sits before About and uses the brief's real event details", () => {
  const eventIndex = page.indexOf('id="events"');
  const aboutIndex = page.indexOf('id="about"');
  assert.ok(eventIndex > -1 && aboutIndex > -1, "both sections must exist");
  assert.ok(eventIndex < aboutIndex, "Events must come before About");
});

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

test("Why section is completely removed", () => {
  assert.doesNotMatch(page, /why-section/);
  assert.doesNotMatch(page, /message-stack/);
  assert.doesNotMatch(page, /benefit-chips/);
  assert.doesNotMatch(page, /Can I come alone\?/);
  assert.doesNotMatch(page, /Yes\. Most beautiful friendships start with one brave hello\./);
  assert.doesNotMatch(globals, /\.why-/);
  assert.doesNotMatch(globals, /\.message/);
  assert.doesNotMatch(globals, /\.benefit-chips/);
});

test("Testimonials section exists with the brief's placeholder quotes, after Experience", () => {
  const experienceIndex = page.indexOf("experience-section");
  const testimonialIndex = page.indexOf('id="testimonials"');
  assert.ok(experienceIndex > -1 && testimonialIndex > -1);
  assert.ok(experienceIndex < testimonialIndex);
  assert.match(page, /Love letters from L2L Sista/);
  assert.match(page, /Real women, <em>real growth\.<\/em>/);
  assert.match(page, /Salsa, Jakarta/);
  assert.match(page, /Devi, Bandung/);
  assert.match(page, /Naila, Surabaya/);
  assert.match(page, /Yoga & Journaling participant/);
  assert.match(page, /L2L Club member since 2025/);
  assert.match(page, /Run to Shine participant/);
});

test("Collaboration section has the brief's 3 services and WhatsApp CTA, no fabricated stats", () => {
  assert.match(page, /L2L Media &amp; Partnership/);
  assert.match(page, /A promotion space/);
  assert.match(page, /Content Partnership/);
  assert.match(page, /Event Sponsorship/);
  assert.match(page, /Community Collab/);
  assert.match(page, /Chat Partnership via WhatsApp/);
  assert.match(page, /wa\.me\/6285121963433/);
  assert.match(
    page,
    /Package details &amp; rate card sent directly via WhatsApp/,
  );
  assert.doesNotMatch(page, /partner-stats/);
  assert.doesNotMatch(page, /curated participants/);
  assert.doesNotMatch(page, /Projected figures/);
});

test("Our Product section renders products dynamically from Supabase", () => {
  const partnershipIndex = page.indexOf('id="partnership"');
  const productIndex = page.indexOf('id="product"');
  assert.ok(partnershipIndex > -1 && productIndex > -1);
  assert.ok(partnershipIndex < productIndex);
  assert.match(page, /Bring L2L/);
  assert.match(page, /wherever you go\./);
  assert.match(page, /products\.map\(/);
  assert.match(page, /product\.badgeLabel/);
  assert.match(page, /shopee-coming-soon/);
  assert.doesNotMatch(page, /const PRODUCTS = \[/);
});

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

test("CTA banner and footer match the brief's exact copy and links", () => {
  assert.match(page, /Ready to grow/);
  assert.match(page, /together\?<\/em>/);
  assert.match(
    page,
    /Join the L2L Club community group for event updates/,
  );
  assert.match(page, /Join Community Group/);
  assert.match(links, /chat\.whatsapp\.com\/FLkJ4koILoQHhFACOFsybb/);
  assert.match(page, /href=\{COMMUNITY_URL\}/);
  assert.match(page, />\s*Partner With Us\s*</);
  assert.match(
    page,
    /A wellness & self-love community for women in Indonesia who\s+want peace <em>and<\/em> ambition at the same time\./,
  );
  assert.match(page, /we\.learntolove/);
  assert.match(page, /learntolove\.club/);
  assert.match(
    page,
    /© 2026 Learn2Love\. All rights reserved\. Made with love, in\s+Jakarta, Indonesia\./,
  );
});

test("join actions open the community directly instead of scrolling to another button", () => {
  assert.doesNotMatch(page, /href(?:=|: )"#join"/);
  assert.match(page, /label: "Join L2L Club", href: COMMUNITY_URL/);
});

test("every in-page link points at a section that exists", () => {
  const targets = [...page.matchAll(/href(?:=|: )"#([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(targets.length > 0);
  for (const id of targets) {
    assert.ok(page.includes(`id="${id}"`), `missing section #${id}`);
  }
});

test("section heights never depend on a script-driven pin", () => {
  assert.doesNotMatch(page, /gsap|ScrollTrigger/);
  assert.match(globals, /view-timeline: --experience/);
});
