# Admin Responsive Sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive admin sidebar navigation for the Learn2Love admin dashboard with fixed desktop sidebar and mobile slide-over drawer menu.

**Architecture:** Create a reusable `AdminSidebar` client component with active route highlighting via `usePathname()`, wrap protected admin pages in `app/admin/layout.tsx` (excluding `/admin/login`), and clean up duplicate navigation links from admin pages.

**Tech Stack:** Next.js (App Router), React, Tailwind CSS / CSS Modules, Lucide-style SVG icons.

## Global Constraints

- Preserve all existing functionality and authentication checks (`requireUser()`).
- Maintain Learn2Love color palette (`--burgundy`, `--cream`, `--off-white`, `--dark-text`, `--muted-text`, `--line`).
- Exclude `/admin/login` page from rendering the sidebar layout.

---

### Task 1: Create `AdminSidebar` Component

**Files:**
- Create: `app/admin/sidebar.tsx`

**Interfaces:**
- Consumes: User email string prop `userEmail: string`
- Produces: Client component `AdminSidebar` rendering the desktop sidebar & mobile header/drawer

- [ ] **Step 1: Create `app/admin/sidebar.tsx` with full responsive implementation**

```tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";

export default function AdminSidebar({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const isEventsActive =
    pathname === "/admin" ||
    (pathname.startsWith("/admin/events") && !pathname.startsWith("/admin/products"));
  const isProductsActive = pathname.startsWith("/admin/products");

  return (
    <div className="min-h-screen bg-[var(--off-white)] md:flex">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--cream)] px-4 md:hidden">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[var(--burgundy)]">L2L Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          className="rounded-lg p-2 text-[var(--dark-text)] hover:bg-[var(--line)]/20"
        >
          {isOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container (Desktop & Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--line)] bg-[var(--cream)] p-6 transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-text)]">
            L2L Club
          </span>
          <h2 className="text-xl font-bold text-[var(--dark-text)]">Admin Portal</h2>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Admin navigation">
          <Link
            href="/admin"
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              isEventsActive
                ? "bg-[var(--burgundy)] text-[var(--off-white)]"
                : "text-[var(--dark-text)] hover:bg-[var(--line)]/20"
            }`}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Kelola Event
          </Link>

          <Link
            href="/admin/products"
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              isProductsActive
                ? "bg-[var(--burgundy)] text-[var(--off-white)]"
                : "text-[var(--dark-text)] hover:bg-[var(--line)]/20"
            }`}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Kelola Produk
          </Link>

          <hr className="my-3 border-[var(--line)]" />

          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--muted-text)] hover:bg-[var(--line)]/20 hover:text-[var(--dark-text)]"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Lihat Website ↗
          </Link>
        </nav>

        {/* Footer Account & Logout */}
        <div className="mt-auto border-t border-[var(--line)] pt-4">
          <p className="truncate text-xs font-medium text-[var(--muted-text)]" title={userEmail}>
            {userEmail}
          </p>
          <form action={logout} className="mt-2">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--line)] py-2 text-xs font-semibold text-[var(--dark-text)] transition-colors hover:bg-[var(--burgundy)] hover:text-[var(--off-white)]"
            >
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
```

- [ ] **Step 2: Commit Task 1**

```bash
git add app/admin/sidebar.tsx
git commit -m "feat(admin): add responsive AdminSidebar component"
```

---

### Task 2: Implement `app/admin/layout.tsx`

**Files:**
- Create: `app/admin/layout.tsx`

**Interfaces:**
- Wraps all `/admin` routes. If route is `/admin/login`, returns `children` directly. Otherwise fetches current user via `getUser()` and wraps `children` with `AdminSidebar`.

- [ ] **Step 1: Create `app/admin/layout.tsx`**

```tsx
import { getUser } from "@/lib/auth";
import AdminSidebar from "./sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  // If user is not authenticated or accessing login page, render child directly
  if (!user) {
    return <>{children}</>;
  }

  return <AdminSidebar userEmail={user.email ?? ""}>{children}</AdminSidebar>;
}
```

- [ ] **Step 2: Commit Task 2**

```bash
git add app/admin/layout.tsx
git commit -m "feat(admin): wrap protected admin pages in AdminSidebar layout"
```

---

### Task 3: Clean up Header Duplicate Links in Admin Pages

**Files:**
- Modify: `app/admin/page.tsx`
- Modify: `app/admin/products/page.tsx`

- [ ] **Step 1: Clean up `app/admin/page.tsx`**

Remove the redundant `→ Kelola Produk` link and header logout form since they are now provided by `AdminSidebar`.

```tsx
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteEvent } from "@/app/admin/actions";
import DeleteEventButton from "@/app/admin/events/delete-button";
import type { EventRow } from "@/lib/events";

const STATUS_STYLES: Record<string, string> = {
  upcoming: "bg-[var(--pale-yellow)] text-[var(--dark-text)]",
  draft: "bg-[var(--line)] text-[var(--muted-text)]",
  past: "bg-[var(--soft-pink)]/40 text-[var(--dark-text)]",
};

export default async function AdminEventsPage() {
  await requireUser();

  const supabase = await createClient();
  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: false })
    .returns<EventRow[]>();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--dark-text)]">
            Kelola Event
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Daftar event L2L Club
          </p>
        </div>
        <div>
          <Link
            href="/admin/events/new"
            className="rounded-lg bg-[var(--burgundy)] px-4 py-2 text-sm font-semibold text-[var(--off-white)] hover:opacity-90"
          >
            + Tambah event
          </Link>
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-[var(--burgundy)]">
          Gagal memuat data: {error.message}
        </p>
      )}

      {!error && (!events || events.length === 0) && (
        <p className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted-text)]">
          Belum ada event. Klik &quot;Tambah event&quot; untuk membuat yang pertama.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {events?.map((event) => (
          <div
            key={event.id}
            className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-white/60 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[event.status] ?? ""}`}
                >
                  {event.status}
                </span>
                <h2 className="text-base font-semibold text-[var(--dark-text)]">
                  {event.title}
                </h2>
              </div>
              <p className="mt-1 text-sm text-[var(--muted-text)]">
                {event.date_label} · {event.time_label} · {event.venue}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/events/${event.id}/edit`}
                className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm font-medium text-[var(--dark-text)] hover:bg-[var(--line)]/20"
              >
                Edit
              </Link>
              <form action={deleteEvent}>
                <input type="hidden" name="id" value={event.id} />
                <DeleteEventButton title={event.title} />
              </form>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Clean up `app/admin/products/page.tsx`**

```tsx
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteProduct } from "@/app/admin/actions";
import DeleteProductButton from "@/app/admin/products/delete-button";
import type { ProductRow } from "@/lib/products";

export default async function AdminProductsPage() {
  await requireUser();

  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .returns<ProductRow[]>();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--dark-text)]">
            Kelola Produk
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Daftar produk L2L Club
          </p>
        </div>
        <div>
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[var(--burgundy)] px-4 py-2 text-sm font-semibold text-[var(--off-white)] hover:opacity-90"
          >
            + Tambah produk
          </Link>
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-[var(--burgundy)]">
          Gagal memuat data: {error.message}
        </p>
      )}

      {!error && (!products || products.length === 0) && (
        <p className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted-text)]">
          Belum ada produk. Klik &quot;Tambah produk&quot; untuk membuat yang pertama.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {products?.map((product) => (
          <div
            key={product.id}
            className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-white/60 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="text-base font-semibold text-[var(--dark-text)]">
                {product.name}
              </h2>
              {product.badge_label && (
                <span className="mt-1 inline-block rounded-full bg-[var(--pale-yellow)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dark-text)]">
                  {product.badge_label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/products/${product.id}/edit`}
                className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm font-medium text-[var(--dark-text)] hover:bg-[var(--line)]/20"
              >
                Edit
              </Link>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={product.id} />
                <DeleteProductButton name={product.name} />
              </form>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Commit Task 3**

```bash
git add app/admin/page.tsx app/admin/products/page.tsx
git commit -m "refactor(admin): streamline admin page headers now that sidebar navigation is active"
```

---

### Task 4: Verification and Build Check

- [ ] **Step 1: Run tests**

Run: `npm test`
Expected: PASS

- [ ] **Step 2: Run build check**

Run: `npm run build`
Expected: Success with no build/type errors.
