import "server-only";

import { createClient } from "@/lib/supabase/server";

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

export function toEventRecord(row: EventRow): EventRecord {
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
  };
}

/** Fetches every event with status "upcoming", soonest first. */
export async function getUpcomingEvents(limit?: number): Promise<EventRecord[]> {
  const supabase = await createClient();
  let query = supabase
    .from("events")
    .select("*")
    .eq("status", "upcoming")
    .order("event_date", { ascending: true });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;

  if (error) {
    console.error("Failed to load upcoming events:", error.message);
    return [];
  }

  return (data as EventRow[]).map(toEventRecord);
}

/** Fetches upcoming events first, then past events (soonest/most recent first). */
export async function getAllVisibleEvents(): Promise<EventRecord[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .in("status", ["upcoming", "past"])
    .order("status", { ascending: true }) // "past" < "upcoming" alphabetically is wrong, so sort client-side below
    .order("event_date", { ascending: true });

  if (error) {
    console.error("Failed to load events:", error.message);
    return [];
  }

  const rows = data as EventRow[];
  const upcoming = rows.filter((r) => r.status === "upcoming");
  const past = rows
    .filter((r) => r.status === "past")
    .sort((a, b) => b.event_date.localeCompare(a.event_date));

  return [...upcoming, ...past].map(toEventRecord);
}
