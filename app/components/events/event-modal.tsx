"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { EventRecord } from "@/lib/events";
import { COMMUNITY_URL } from "@/app/lib/links";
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
  const closeRef = useRef<HTMLButtonElement>(null);

  // Portal to document.body so no transformed or clipped ancestor can become
  // the containing block of this fixed-position overlay.
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!event) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // Keep keyboard focus inside the dialog.
      const items = closeRef.current
        ?.closest(".event-modal-shell")
        ?.querySelectorAll<HTMLElement>("a[href], button");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [event, onClose]);

  if (!event || !mounted) return null;

  return createPortal(
    <div
      className="event-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="event-modal-shell">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close event details"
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
            {event.slotsLabel && !event.isPast && (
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
            {event.isPast || !event.formHref ? (
              <div className="event-next-step">
                <p>
                  {event.isPast
                    ? "This event has ended. Join the community to hear about the next one first."
                    : "Registration details are shared in our community group."}
                </p>
                <a
                  className="button button--dark button--wide"
                  href={COMMUNITY_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Join Community Group <Arrow />
                </a>
              </div>
            ) : (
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
