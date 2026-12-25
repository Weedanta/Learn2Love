"use client";

import { useRef } from "react";
import type { EventRecord } from "@/lib/events";
import EventTeaserCard from "./event-teaser-card";
import { ChevronIcon } from "./icons";

export default function EventCarousel({
  events,
  onSelect,
}: {
  events: EventRecord[];
  onSelect: (event: EventRecord) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollByAmount(direction: "left" | "right") {
    const track = trackRef.current;
    if (!track) return;
    const amount = track.clientWidth * 0.85 * (direction === "left" ? -1 : 1);
    track.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="event-carousel-track flex gap-5 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {events.map((event) => (
          <EventTeaserCard key={event.id} event={event} onSelect={onSelect} />
        ))}
      </div>

      {events.length > 1 && (
        <div className="pointer-events-none mt-5 flex items-center justify-center gap-3 sm:absolute sm:inset-y-0 sm:mt-0 sm:w-full sm:items-center sm:justify-between sm:px-0">
          <button
            type="button"
            aria-label="Previous events"
            onClick={() => scrollByAmount("left")}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--dark-text)] shadow-sm transition-colors hover:bg-[var(--cream)] sm:-translate-x-5"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            aria-label="Next events"
            onClick={() => scrollByAmount("right")}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--dark-text)] shadow-sm transition-colors hover:bg-[var(--cream)] sm:translate-x-5"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      )}
    </div>
  );
}
