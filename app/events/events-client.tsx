"use client";

import { useState } from "react";
import type { EventRecord } from "@/lib/events";
import EventTeaserCard from "@/app/components/events/event-teaser-card";
import EventModal from "@/app/components/events/event-modal";

export default function EventsClient({ events }: { events: EventRecord[] }) {
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);

  return (
    <>
      {events.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--line)] p-10 text-center text-[var(--muted-text)]">
          Belum ada event untuk ditampilkan. Cek lagi nanti ya!
        </p>
      ) : (
        <div className="flex flex-wrap justify-center gap-6 sm:justify-start">
          {events.map((event) => (
            <EventTeaserCard key={event.id} event={event} onSelect={setSelectedEvent} />
          ))}
        </div>
      )}

      <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </>
  );
}
