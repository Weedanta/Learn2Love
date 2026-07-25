import "server-only";

import { createClient } from "@/lib/supabase/server";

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

/** Fetches every product, newest first. */
export async function getAllProducts(): Promise<ProductRecord[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    console.error("Failed to load products:", error.message);
    return [];
  }

  return (data as ProductRow[]).map(toProductRecord);
}
