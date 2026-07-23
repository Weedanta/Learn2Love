import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createEvent } from "@/app/admin/actions";
import EventForm from "@/app/admin/events/event-form";

export default async function NewEventPage() {
  await requireUser();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin"
        className="text-sm font-medium text-[var(--muted-text)] hover:text-[var(--dark-text)]"
      >
        ← Kembali ke daftar event
      </Link>
      <h1 className="mb-8 mt-3 text-2xl font-semibold text-[var(--dark-text)]">
        Tambah event baru
      </h1>
      <EventForm action={createEvent} submitLabel="Buat event" />
    </main>
  );
}
