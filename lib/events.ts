import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type EventStatus = "draft" | "upcoming" | "past";

/** Raw shape of a row in the Supabase `events` table. */
export type EventRow = {
  id: string;
  title: string;
  kicker: string;
  event_date: string;
  date_label: string;
  time_label: string;
  venue: string;
  slots_label: string | null;
  description: string | null;
  requirements: string | null;
  form_href: string | null;
  image_url: string | null;
  badge_label: string | null;
  price_label: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
};

/** Shape consumed by the public homepage UI (camelCase, presentation-ready). */
export type EventRecord = {
  id: string;
  title: string;
  kicker: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  slotsLabel: string;
  description: string;
  requirements: string[];
  formHref: string;
  imageUrl: string;
  badgeLabel: string;
  priceLabel: string;
  /** True once the event is marked past or its date has gone by. */
  isPast: boolean;
};

const FALLBACK_IMAGE = "/images/learn2love/event-yoga.jpg";

/** Splits the admin's free-text requirements field into individual list items. */
export function parseRequirements(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Today as YYYY-MM-DD in Jakarta, comparable with `event_date`. */
function todayInJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
}

export function toEventRecord(row: EventRow, today: string): EventRecord {
  return {
    id: row.id,
    title: row.title,
    kicker: row.kicker,
    dateLabel: row.date_label,
    timeLabel: row.time_label,
    venue: row.venue,
    slotsLabel: row.slots_label ?? "",
    description: row.description ?? "",
    requirements: parseRequirements(row.requirements),
    formHref: row.form_href ?? "",
    imageUrl: row.image_url || FALLBACK_IMAGE,
    badgeLabel: row.badge_label ?? "",
    priceLabel: row.price_label ?? "",
    isPast: row.status === "past" || row.event_date.slice(0, 10) < today,
  };
}

// Shared by all visitors. Admin edits expire the tag immediately (see
// app/admin/actions.ts); the timer only covers edits made elsewhere.
const fetchVisibleRows = unstable_cache(
  async (): Promise<EventRow[]> => {
    const { data, error } = await createPublicClient()
      .from("events")
      .select("*")
      .in("status", ["upcoming", "past"])
      .order("event_date", { ascending: true });

    // Throw so that a failed request is never cached as "no events".
    if (error) throw new Error(error.message);
    return data as EventRow[];
  },
  ["visible-events"],
  { tags: ["events"], revalidate: 60 },
);

/** Upcoming events first (soonest first), then past ones (latest first). */
export async function getAllVisibleEvents(): Promise<EventRecord[]> {
  let rows: EventRow[];
  try {
    rows = await fetchVisibleRows();
  } catch (error) {
    console.error("Failed to load events:", error);
    return [];
  }

  const today = todayInJakarta();
  const events = rows.map((row) => toEventRecord(row, today));
  return [
    ...events.filter((event) => !event.isPast),
    ...events.filter((event) => event.isPast).reverse(),
  ];
}
