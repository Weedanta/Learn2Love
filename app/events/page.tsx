import Link from "next/link";
import type { Metadata } from "next";
import { getAllVisibleEvents } from "@/lib/events";
import EventsClient from "./events-client";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Semua event L2L Club - dari yoga & journaling sampai lari bareng, temukan ruang untuk tumbuh bersama.",
};

export default async function EventsPage() {
  const events = await getAllVisibleEvents();

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Link
        href="/#events"
        className="text-sm font-medium text-[var(--muted-text)] hover:text-[var(--dark-text)]"
      >
        ← Kembali ke beranda
      </Link>
      <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-text)]">
        L2L Club
      </p>
      <h1 className="mb-10 text-3xl font-semibold text-[var(--dark-text)] sm:text-4xl">
        All Events
      </h1>

      <EventsClient events={events} />
    </main>
  );
}
