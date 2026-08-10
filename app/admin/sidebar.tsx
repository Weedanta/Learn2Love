"use client";

import { useState } from "react";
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
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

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
