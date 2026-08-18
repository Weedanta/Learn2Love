"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { EventRecord } from "@/lib/events";
import { CloseIcon } from "./icons";

const emptySubscribe = () => () => {};

function Arrow() {
  return (
    <span className="arrow" aria-hidden="true">
      →
    </span>
  );
}

export default function EventModal({
  event,
  onClose,
}: {
  event: EventRecord | null;
  onClose: () => void;
}) {
  // Portal to document.body so this fixed-position overlay isn't affected by
  // the homepage's Lenis smooth-scroll / GSAP ScrollTrigger pinning, which
  // apply transforms to ancestors and would otherwise break `position:
  // fixed` (making the modal render clipped/un-scrollable).
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!event) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [event, onClose]);

  if (!event || !mounted) return null;

  return createPortal(
    <div
      className="event-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="event-modal-shell">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="event-modal-close"
        >
          <CloseIcon />
        </button>

        <div className="event-card event-card--modal">
          <div className="event-card__visual">
            <Image
              src={event.imageUrl}
              alt={`Photo for ${event.title} — ${event.dateLabel} at ${event.venue}`}
              fill
              sizes="(max-width: 900px) 92vw, 52vw"
            />
            {event.slotsLabel && (
              <div className="event-card__badge">{event.slotsLabel}</div>
            )}
          </div>
          <div className="event-card__content">
            <div className="event-card__topline">
              <span>
                {event.dateLabel} · {event.timeLabel}
              </span>
              <span>{event.venue}</span>
            </div>
            <div>
              {event.kicker && <p className="event-kicker">{event.kicker}</p>}
              <h3>{event.title}</h3>
              {event.description && (
                <p className="event-description">{event.description}</p>
              )}
            </div>
            <dl className="event-facts">
              <div>
                <dt>Date</dt>
                <dd>{event.dateLabel}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{event.timeLabel}</dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>{event.venue}</dd>
              </div>
            </dl>
            {event.requirements.length > 0 && (
              <div className="event-requirements">
                <p className="event-requirements__label">
                  What to bring / requirements
                </p>
                <ul>
                  {event.requirements.map((requirement) => (
                    <li key={requirement}>{requirement}</li>
                  ))}
                </ul>
              </div>
            )}
            {event.formHref && (
              <a
                className="button button--dark button--wide"
                href={event.formHref}
                target="_blank"
                rel="noreferrer"
              >
                Register via Google Form <Arrow />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
