# Admin-managed "Our Product" section — design

## Context

The homepage's "Our Product" section (`app/home-client.tsx:963-1011`) currently renders a
hardcoded `PRODUCTS` array (`app/home-client.tsx:113-129`) of three bag charms (Yogi, Padel,
Tennis), styled with the `.product-*` CSS already in `app/globals.css:1377-1426`. There is no
admin UI or database table for products — only events have that (`app/admin/events/*`,
`public.events` table).

This spec adds a `products` table and a `/admin/products` CRUD UI, mirroring the existing Event
admin feature (`app/admin/events/*`, `app/admin/actions.ts`) closely, and swaps the homepage
section from hardcoded data to a Supabase-backed fetch — matching the pattern already used for
events (`app/page.tsx` → `getUpcomingEvents()` → `HomeClient`).

Cards do **not** link out to Shopee — the existing footnote below the grid already just points to
a `#shopee-coming-soon` placeholder anchor, not a real link, and stays as static site copy (it's
not per-product, so it's out of scope for the admin form).

## Data model

New Supabase table `public.products` (RLS enabled), created via `apply_migration` against project
`wxvcdsuuphgeqrabggan` ("L2L Project"):

| column       | type          | notes                                                              |
|--------------|---------------|---------------------------------------------------------------------|
| id           | uuid, pk      | `default gen_random_uuid()`                                        |
| name         | text, not null|                                                                       |
| description  | text          | `default ''`                                                        |
| image_url    | text          | nullable; falls back to a placeholder image in presentation code, same as `EventRow.image_url` |
| badge_label  | text          | `default ''`; free-text tag shown as the burgundy pill badge on the photo. Empty ⇒ no badge rendered. |
| created_by   | uuid          | FK → `auth.users.id`, nullable                                     |
| created_at   | timestamptz   | `default now()`                                                    |
| updated_at   | timestamptz   | `default now()`                                                    |

No `status` column (every product is public as soon as it's created — confirmed with user) and no
manual ordering column (list is always newest-first by `created_at desc` — confirmed with user).

RLS policies, mirroring `events`/`event-images` exactly:
- `products`: `"Admins manage products"` — `ALL` for `authenticated`, `qual true` / `with_check true`.
- `products`: `"Public can read products"` — `SELECT` for `anon`, `qual true` (no status filter, unlike events).
- Storage bucket `product-images` (new, `public = true`, `file_size_limit = 5242880`,
  `allowed_mime_types = ['image/jpeg','image/png','image/webp']`), with four `storage.objects`
  policies scoped to `bucket_id = 'product-images'`: admin insert/update/delete for `authenticated`,
  public select for `anon, authenticated` — same shape as the four `event-images` policies.

## Seed data

The three existing hardcoded products (name, description, badge "Available at offline events")
are inserted as real rows in `products` as part of this change, using their current local image
paths (`/images/learn2love/product-partners.png`, `/goodie-bag.png`, `/partner-photo-02.png`) as
`image_url` initially, so the homepage doesn't go blank when the section switches from hardcoded
to dynamic. Admin can later replace these with uploaded photos via the edit form.

## `lib/products.ts` (new, mirrors `lib/events.ts`)

```ts
export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  badge_label: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductRecord = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  badgeLabel: string; // "" ⇒ card renders no badge
};

export function toProductRecord(row: ProductRow): ProductRecord { ... }

/** Fetches every product, newest first. */
export async function getAllProducts(): Promise<ProductRecord[]> { ... }
```

`getAllProducts()` does `.select("*").order("created_at", { ascending: false })`, logs and returns
`[]` on error (same defensive pattern as `getUpcomingEvents`).

## Server actions (`app/admin/actions.ts`)

Add `createProduct`, `updateProduct(id, ...)`, `deleteProduct`, following the exact shape of
`createEvent`/`updateEvent`/`deleteEvent` (`app/admin/actions.ts:82-165`):
- `requireUser()` first.
- `readProductForm(formData)` / `validateProductForm(fields)` helpers — only `name` is required;
  `description`, `image_url`, `badge_label` are optional (stored as `null` if blank, matching the
  event pattern of `fields.x || null`).
- `createProduct`/`updateProduct` insert/update `products`, then `revalidatePath("/admin/products")`,
  `revalidatePath("/")`, then `redirect("/admin/products")`.
- `deleteProduct` deletes by `id` from a hidden form field, revalidates both paths, no redirect
  (used inline in the list, same as `deleteEvent`).

## Admin routes

New files under `app/admin/products/`, adapted from `app/admin/events/*`:
- `page.tsx` — list view (mirrors `app/admin/page.tsx`): `requireUser()`, fetch all products
  ordered by `created_at desc`, render name + truncated description + edit/delete per row, a
  "+ Tambah produk" link, and empty-state copy if there are none yet.
- `new/page.tsx` — `<ProductForm action={createProduct} submitLabel="Buat produk" />`.
- `[id]/edit/page.tsx` — fetch one row (`404` via `notFound()` if missing), pass
  `defaultValues={product}` and `action={updateProduct.bind(null, id)}`.
- `product-form.tsx` — client component using `useActionState`, same `inputClass`/`labelClass`
  conventions as `event-form.tsx`. Fields: **Judul produk** (`name`, required text input),
  **Tag/badge** (`badge_label`, optional text input, placeholder "Available at offline events"),
  **Deskripsi** (`description`, optional textarea), and the image upload field (`image_url`).
- `delete-button.tsx` — same `confirm()`-wrapped submit button as the event version, text adjusted
  to "produk".

**Shared image upload component:** `app/admin/events/image-upload-field.tsx` hardcodes
`BUCKET = "event-images"` and the `events/` storage path prefix. It moves to
`app/components/admin/image-upload-field.tsx` and takes `bucket` and `pathPrefix` props (event form
passes `bucket="event-images"` `pathPrefix="events/"`; product form passes
`bucket="product-images"` `pathPrefix="products/"`). Compression behavior (`compressImage()` from
`lib/image-compression.ts`, ≤2MB target) is unchanged and reused as-is — this is exactly the same
compress-then-upload flow the event form already uses, just re-pointed at the new bucket.

**Admin cross-nav:** since there's currently no shared admin layout/nav, add a small link on
`app/admin/page.tsx` (events list) to `/admin/products` and vice versa, so the admin can move
between the two sections.

## Home page integration

- `app/page.tsx`: also calls `getAllProducts()` and passes `products` into `<HomeClient />`.
- `app/home-client.tsx`: drop the hardcoded `PRODUCTS` array; accept `products: ProductRecord[]` as
  a new prop; `.product-grid` maps over `products` instead, using `imageUrl`/`name`/`description`;
  the `.product-card__badge` span renders conditionally (`product.badgeLabel &&  <span>...`)
  instead of always showing the literal "Available at offline events" text.
- Empty state: if `products.length === 0`, render a fallback block instead of the grid, styled
  consistently with the existing Events empty state (`app/home-client.tsx:664-675`, class
  `event-empty` — a `product-empty` variant with equivalent copy, e.g. "New merch dropping soon."
  plus the Instagram follow CTA).
- The static footnote below the grid (`app/home-client.tsx:1003-1009`, "Preview on Shopee" →
  `#shopee-coming-soon`) is unchanged.
- No CSS changes needed — `.product-grid`, `.product-card`, `.product-card__image`,
  `.product-card__badge` in `app/globals.css:1377-1426` already work for a variable number of
  cards (fixed 3-column grid wraps naturally).

## Testing

- `tests/content-revision.test.mjs:111-123` ("Our Product section exists with the brief's 3 bag
  charms") currently asserts literal hardcoded strings (`"L2L Yogi Bagcharm"`, `"Available at
  offline events"`, etc.) directly against the `home-client.tsx` source. Since the section becomes
  dynamic, this test is updated to check structure/behavior instead: the section still sits between
  Partnership and Team, uses `products.map(...)`, and the badge span is conditionally rendered —
  not literal product names, since those now live in the database.
- Manual verification after implementation: log into `/admin`, create/edit/delete a product via
  `/admin/products`, confirm the homepage grid reflects changes (including the empty-state
  fallback if all products are temporarily deleted), and confirm image upload/compression works
  end-to-end against the new `product-images` bucket.

## Out of scope

- No dedicated `/products` listing page (homepage section only — confirmed with user).
- No multi-tag/category system — `badge_label` is a single free-text field (confirmed with user).
- No draft/published status and no manual ordering field (confirmed with user).
- No per-product outbound link field (Shopee preview stays as static, non-per-product site copy).
