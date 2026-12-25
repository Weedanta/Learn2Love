"use client";

import Image from "next/image";
import type { EventRecord } from "@/lib/events";
import { CalendarIcon, PinIcon, TicketIcon } from "./icons";

export default function EventTeaserCard({
  event,
  onSelect,
}: {
  event: EventRecord;
  onSelect: (event: EventRecord) => void;
}) {
  return (
    // The rounded/clipped "card" look lives on an inner <div>, not this
    // <button> itself - some browsers don't reliably clip a native button's
    // content to border-radius + overflow:hidden, which made the image's
    // corners look mismatched against the rest of the card.
    <button
      type="button"
      onClick={() => onSelect(event)}
      className="event-teaser-card group block w-[280px] shrink-0 snap-start text-left sm:w-[320px]"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white p-3 shadow-[0_10px_30px_rgba(70,18,44,0.08)] transition-transform duration-300 group-hover:-translate-y-1">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[var(--line)]/20">
          <Image
            src={event.imageUrl}
            alt={`Poster for ${event.title} event`}
            fill
            sizes="(max-width: 640px) 80vw, 320px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {event.badgeLabel && (
            <span className="absolute left-3 top-3 rounded-full bg-[var(--burgundy)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-[var(--off-white)]">
              {event.badgeLabel}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 px-1 pt-3.5 pb-1">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[var(--dark-text)]">
            {event.title}
          </h3>

          <div className="flex flex-col gap-1.5 text-sm text-[var(--muted-text)]">
            <span className="flex items-center gap-2">
              <CalendarIcon />
              {event.dateLabel}
            </span>
            <span className="flex items-center gap-2">
              <PinIcon />
              <span className="line-clamp-1">{event.venue}</span>
            </span>
            {event.priceLabel && (
              <span className="flex items-center gap-2">
                <TicketIcon />
                {event.priceLabel}
              </span>
            )}
          </div>

          <span
            className={`mt-auto inline-flex w-full items-center justify-center rounded-full border border-[var(--burgundy)] px-4 py-2.5 text-sm font-semibold transition-opacity group-hover:opacity-90 ${
              event.isPast
                ? "text-[var(--burgundy)]"
                : "bg-[var(--burgundy)] text-[var(--off-white)]"
            }`}
          >
            {event.isPast
              ? "View details"
              : event.formHref
                ? "Details & registration"
                : "Event details"}
          </span>
        </div>
      </div>
    </button>
  );
}
