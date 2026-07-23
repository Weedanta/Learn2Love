import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateEvent } from "@/app/admin/actions";
import EventForm from "@/app/admin/events/event-form";
import type { EventRow } from "@/lib/events";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .maybeSingle<EventRow>();

  if (!event) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin"
        className="text-sm font-medium text-[var(--muted-text)] hover:text-[var(--dark-text)]"
      >
        ← Kembali ke daftar event
      </Link>
      <h1 className="mb-8 mt-3 text-2xl font-semibold text-[var(--dark-text)]">
        Edit event
      </h1>
      <EventForm
        action={updateEvent.bind(null, id)}
        defaultValues={event}
        submitLabel="Simpan perubahan"
      />
    </main>
  );
}
