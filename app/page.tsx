import HomeClient from "./home-client";
import { getUpcomingEvents } from "@/lib/events";

// Server Component: fetches upcoming events from Supabase (managed by an
// admin at /admin) and hands them down to the client-rendered page.
export default async function Home() {
  const events = await getUpcomingEvents();

  return <HomeClient events={events} />;
}
