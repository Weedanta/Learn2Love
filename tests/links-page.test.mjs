import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [page, globals] = await Promise.all([
  readFile(new URL("../app/links/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
]);

test("links page exports Links metadata with canonical path", () => {
  assert.match(page, /title:\s*"Links"/);
  assert.match(page, /canonical:\s*"\/links"/);
});

test("links page lists all 8 destinations in the required order", () => {
  const hrefsInOrder = [
    "https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb",
    "https://wa.me/6285121963433",
    "https://www.instagram.com/we.learntolove",
    "https://www.instagram.com/learntolove.club",
    "mailto:learntolove.idn@gmail.com",
    '"/events"',
    '"/#product"',
    'href: "/"',
  ];
  let lastIndex = -1;
  for (const needle of hrefsInOrder) {
    const index = page.indexOf(needle);
    assert.ok(index > -1, `expected to find ${needle} in app/links/page.tsx`);
    assert.ok(
      index > lastIndex,
      `expected ${needle} to appear after the previous link`,
    );
    lastIndex = index;
  }
});

test("Join L2L Club is the only primary highlighted action", () => {
  assert.match(
    page,
    /label:\s*"Join L2L Club \(WhatsApp Community\)"[\s\S]{0,200}variant:\s*"primary"/,
  );
  assert.equal((page.match(/variant:\s*"primary"/g) ?? []).length, 1);
});

test("external links open in a new tab with a safe rel attribute", () => {
  assert.match(page, /target="_blank"/);
  assert.match(page, /rel="noreferrer"/);
});

test("links page reuses the shared Logo component instead of duplicating the mask CSS", () => {
  assert.match(page, /import Logo from "@\/app\/components\/logo"/);
  assert.match(page, /<Logo/);
  assert.doesNotMatch(page, /LOGO_MASK_CLASSES/);
});

test("globals.css defines the links page layout and card styles", () => {
  assert.match(globals, /\.links-page\s*{/);
  assert.match(globals, /\.links-card\s*{/);
});
