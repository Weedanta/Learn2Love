import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

/** Raw shape of a row in the Supabase `products` table. */
export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  badge_label: string | null;
  created_at: string;
  updated_at: string;
};

/** Shape consumed by the public homepage UI (camelCase, presentation-ready). */
export type ProductRecord = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  badgeLabel: string;
};

const FALLBACK_IMAGE = "/images/learn2love/product-partners.png";

export function toProductRecord(row: ProductRow): ProductRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    imageUrl: row.image_url || FALLBACK_IMAGE,
    badgeLabel: row.badge_label ?? "",
  };
}

const fetchProductRows = unstable_cache(
  async (): Promise<ProductRow[]> => {
    const { data, error } = await createPublicClient()
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    // Throw so that a failed request is never cached as "no products".
    if (error) throw new Error(error.message);
    return data as ProductRow[];
  },
  ["all-products"],
  { tags: ["products"], revalidate: 60 },
);

/** Fetches every product, newest first. */
export async function getAllProducts(): Promise<ProductRecord[]> {
  try {
    return (await fetchProductRows()).map(toProductRecord);
  } catch (error) {
    console.error("Failed to load products:", error);
    return [];
  }
}
