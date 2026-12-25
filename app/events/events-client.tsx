"use client";

import { useCallback, useState } from "react";
import type { EventRecord } from "@/lib/events";
import EventTeaserCard from "@/app/components/events/event-teaser-card";
import EventModal from "@/app/components/events/event-modal";
import { INSTAGRAM_URL } from "@/app/lib/links";

function EventGroup({
  title,
  events,
  onSelect,
}: {
  title: string;
  events: EventRecord[];
  onSelect: (event: EventRecord) => void;
}) {
  return (
    <section className="mb-14">
      <h2 className="events-group-title">{title}</h2>
      <div className="flex flex-wrap justify-center gap-6 sm:justify-start">
        {events.map((event) => (
          <EventTeaserCard key={event.id} event={event} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}

export default function EventsClient({ events }: { events: EventRecord[] }) {
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const closeModal = useCallback(() => setSelectedEvent(null), []);
  const upcoming = events.filter((event) => !event.isPast);
  const past = events.filter((event) => event.isPast);

  return (
    <>
      {upcoming.length > 0 ? (
        <EventGroup
          title="Upcoming"
          events={upcoming}
          onSelect={setSelectedEvent}
        />
      ) : (
        <div className="mb-14 rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-[var(--muted-text)] sm:p-10">
          <p className="mb-4">
            New events dropping soon. Follow us so you don&apos;t miss the next
            L2L Club session.
          </p>
          <a
            className="button button--dark"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
          >
            Follow on Instagram
          </a>
        </div>
      )}

      {past.length > 0 && (
        <EventGroup
          title="Past events"
          events={past}
          onSelect={setSelectedEvent}
        />
      )}

      <EventModal event={selectedEvent} onClose={closeModal} />
    </>
  );
}
