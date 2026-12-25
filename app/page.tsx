import HomeClient from "./home-client";
import { getAllVisibleEvents } from "@/lib/events";
import { getAllProducts } from "@/lib/products";

// Server Component: fetches upcoming events and products from Supabase
// (managed by an admin at /admin) and hands them down to the client-rendered page.
export default async function Home() {
  const [events, products] = await Promise.all([
    getAllVisibleEvents(),
    getAllProducts(),
  ]);

  return (
    <HomeClient
      events={events.filter((event) => !event.isPast)}
      hasPastEvents={events.some((event) => event.isPast)}
      products={products}
    />
  );
}
