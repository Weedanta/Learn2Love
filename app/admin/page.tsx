import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteEvent, logout } from "@/app/admin/actions";
import DeleteEventButton from "@/app/admin/events/delete-button";
import type { EventRow } from "@/lib/events";

const STATUS_STYLES: Record<string, string> = {
  upcoming: "bg-[var(--pale-yellow)] text-[var(--dark-text)]",
  draft: "bg-[var(--line)] text-[var(--muted-text)]",
  past: "bg-[var(--soft-pink)]/40 text-[var(--dark-text)]",
};

export default async function AdminEventsPage() {
  const user = await requireUser();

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
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-text)]">
            L2L Club · Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--dark-text)]">
            Kelola Event
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Masuk sebagai {user.email}
          </p>
          <Link
            href="/admin/products"
            className="mt-1 inline-block text-sm font-medium text-[var(--burgundy)] hover:underline"
          >
            → Kelola Produk
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/events/new"
            className="rounded-lg bg-[var(--burgundy)] px-4 py-2 text-sm font-semibold text-[var(--off-white)] hover:opacity-90"
          >
            + Tambah event
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--dark-text)] hover:bg-[var(--line)]/20"
            >
              Keluar
            </button>
          </form>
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
