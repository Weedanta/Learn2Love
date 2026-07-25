# Admin-managed "Our Product" section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage's hardcoded 3-product grid with an admin-managed `products` table in Supabase, giving the admin a `/admin/products` CRUD UI (photo, title, description, tag) that mirrors the existing Event admin feature.

**Architecture:** A new `public.products` table + `product-images` storage bucket in the existing Supabase project, fetched server-side via a new `lib/products.ts` (mirroring `lib/events.ts`), managed through new Server Actions in `app/admin/actions.ts` and new admin routes under `app/admin/products/*` (mirroring `app/admin/events/*`). The homepage (`app/page.tsx` → `app/home-client.tsx`) swaps its hardcoded `PRODUCTS` array for this fetched data.

**Tech Stack:** Next.js 16 App Router, React 19 (`useActionState`), Supabase (Postgres + Auth + Storage) via `@supabase/ssr`, Tailwind v4 (CSS-first, no config file), plain HTML forms with server-side validation (no zod/react-hook-form in this repo).

## Global Constraints

- No status/visibility field on products — every created product is public immediately (confirmed with user).
- No manual ordering field — products list newest-first by `created_at` (confirmed with user).
- `badge_label` is a single free-text field per product, not a multi-tag system (confirmed with user).
- No per-product outbound link — the "Preview on Shopee" footnote stays static, non-per-product site copy; do not add a link field to the product form.
- No dedicated `/products` listing page — homepage section only (confirmed with user).
- Follow the existing admin/event patterns exactly (file shapes, Tailwind class conventions, Indonesian UI copy, `requireUser()` guard on every admin page/action) rather than introducing new patterns.
- This repo has no local Supabase migration files and no test runner beyond `node --test` on `tests/*.test.mjs` (plain text/regex assertions against source files — no direct module imports of files that transitively import `server-only`/`next/headers`, since those fail outside the Next.js build; verified during planning). Do not add a testing pattern that imports such modules.

---

## File Structure

New/changed files:

- `lib/products.ts` — **new**. `ProductRow`/`ProductRecord` types, `toProductRecord()`, `getAllProducts()`. Mirrors `lib/events.ts`.
- `app/components/admin/image-upload-field.tsx` — **new** (moved from `app/admin/events/image-upload-field.tsx`). Same compress-then-upload flow, now parameterized with `bucket`/`pathPrefix` props so both the event and product forms can reuse it.
- `app/admin/events/image-upload-field.tsx` — **deleted** (replaced by the shared component above).
- `app/admin/events/event-form.tsx` — **modified**. Import path + call site updated for the moved/parameterized `ImageUploadField`.
- `app/admin/actions.ts` — **modified**. Adds `createProduct`, `updateProduct`, `deleteProduct` (+ private `readProductForm`/`validateProductForm` helpers), appended after the existing Event CRUD section.
- `app/admin/products/product-form.tsx` — **new**. Mirrors `app/admin/events/event-form.tsx`, simplified to the product fields.
- `app/admin/products/delete-button.tsx` — **new**. Mirrors `app/admin/events/delete-button.tsx`.
- `app/admin/products/page.tsx` — **new**. List view, mirrors `app/admin/page.tsx`.
- `app/admin/products/new/page.tsx` — **new**. Mirrors `app/admin/events/new/page.tsx`.
- `app/admin/products/[id]/edit/page.tsx` — **new**. Mirrors `app/admin/events/[id]/edit/page.tsx`.
- `app/admin/page.tsx` — **modified**. Adds a small cross-nav link to `/admin/products`.
- `app/page.tsx` — **modified**. Also fetches `getAllProducts()` and passes `products` to `HomeClient`.
- `app/home-client.tsx` — **modified**. Drops the hardcoded `PRODUCTS` array; accepts a `products` prop; renders the grid dynamically with a conditional badge and an empty-state fallback.
- `tests/content-revision.test.mjs` — **modified**. The "Our Product section exists with the brief's 3 bag charms" test (lines 111-123) is replaced with structural/behavioral assertions instead of literal hardcoded product names.

No CSS changes: `.product-grid`/`.product-card`/`.product-card__image`/`.product-card__badge` (`app/globals.css:1377-1426`) already work for a variable number of cards, and the empty state reuses the existing generic `.event-empty` box style (`app/globals.css:926-944`) as-is rather than introducing a near-duplicate `.product-empty` class.

Supabase (via the Supabase MCP tools against project `wxvcdsuuphgeqrabggan`, "L2L Project" — no local migration files, matching how `events`/`event-images` were already set up):
- New table `public.products` + RLS policies.
- New storage bucket `product-images` + `storage.objects` policies.
- Seed insert of the 3 existing hardcoded products.

---

### Task 1: Supabase schema, storage bucket, and seed data

**Files:** none (Supabase project state only — no local migration files exist in this repo for `events` either).

**Interfaces:**
- Produces: table `public.products(id uuid pk, name text not null, description text default '', image_url text, badge_label text default '', created_by uuid, created_at timestamptz, updated_at timestamptz)`; storage bucket `product-images`. Task 2 (`lib/products.ts`) and Task 4 (server actions) depend on these exact column names.

Note: the Supabase tools (`apply_migration`, `execute_sql`, `list_tables`) are MCP tools that may be deferred — if a call fails with "unknown tool", use `ToolSearch` with query `"select:apply_migration,execute_sql,list_tables"` first to load their schemas, then retry. The target project is `wxvcdsuuphgeqrabggan` ("L2L Project") — confirm with `list_projects` if there's any doubt which project this is.

- [ ] **Step 1: Create the `products` table with RLS policies**

Call the Supabase MCP `apply_migration` tool with `project_id: "wxvcdsuuphgeqrabggan"`, `name: "create_products_table"`, and this SQL:

```sql
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  image_url text,
  badge_label text default '',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.products is 'L2L merch products managed by admin, shown on the public homepage.';
comment on column public.products.badge_label is 'Small overlay tag on the product photo, e.g. "Available at offline events". Empty = no badge rendered.';

alter table public.products enable row level security;

create policy "Admins manage products" on public.products
  for all
  to authenticated
  using (true)
  with check (true);

create policy "Public can read products" on public.products
  for select
  to anon
  using (true);
```

- [ ] **Step 2: Verify the table**

Call `list_tables` with `project_id: "wxvcdsuuphgeqrabggan"`, `schemas: ["public"]`, `verbose: true`.
Expected: `public.products` appears with `rls_enabled: true` and exactly the 9 columns above.

- [ ] **Step 3: Create the `product-images` storage bucket with policies**

Call `apply_migration` with `project_id: "wxvcdsuuphgeqrabggan"`, `name: "create_product_images_bucket"`, and this SQL:

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp']);

create policy "Admins can upload product images" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

create policy "Admins can update product images" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

create policy "Admins can delete product images" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images');

create policy "Public can view product images" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');
```

- [ ] **Step 4: Verify the bucket**

Call `execute_sql` with `project_id: "wxvcdsuuphgeqrabggan"` and query:
```sql
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'product-images';
```
Expected: one row, `public = true`, `file_size_limit = 5242880`.

- [ ] **Step 5: Seed the 3 existing hardcoded products**

Call `execute_sql` with `project_id: "wxvcdsuuphgeqrabggan"` and query:

```sql
insert into public.products (name, description, image_url, badge_label) values
  ('L2L Yogi Bagcharm', 'For your mat bag, gym bag, or everyday tote.', '/images/learn2love/product-partners.png', 'Available at offline events'),
  ('L2L Padel Bagcharm', 'For the girls who show up to play.', '/images/learn2love/goodie-bag.png', 'Available at offline events'),
  ('L2L Tennis Bagcharm', 'Small charm, big L2L energy.', '/images/learn2love/partner-photo-02.png', 'Available at offline events');
```

- [ ] **Step 6: Verify the seed**

Call `execute_sql` with `project_id: "wxvcdsuuphgeqrabggan"` and query: `select name, badge_label from public.products order by created_at asc;`
Expected: 3 rows, in the order Yogi, Padel, Tennis, each with `badge_label = 'Available at offline events'`.

No git commit for this task (no local files changed).

---

### Task 2: `lib/products.ts`

**Files:**
- Create: `lib/products.ts`

**Interfaces:**
- Consumes: `createClient` from `@/lib/supabase/server` (`() => Promise<SupabaseClient>`, existing).
- Produces: `ProductRow` type, `ProductRecord` type `{ id, name, description, imageUrl, badgeLabel }`, `toProductRecord(row: ProductRow): ProductRecord`, `getAllProducts(): Promise<ProductRecord[]>`. Task 4 (admin actions/pages) uses `ProductRow`; Task 6 (home page) uses `ProductRecord` and `getAllProducts`.

- [ ] **Step 1: Write `lib/products.ts`**

```ts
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
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load products:", error.message);
    return [];
  }

  return (data as ProductRow[]).map(toProductRecord);
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/products.ts
git commit -m "feat(products): add products data layer mirroring lib/events.ts"
```

---

### Task 3: Shared, parameterized `ImageUploadField`

**Files:**
- Create: `app/components/admin/image-upload-field.tsx`
- Delete: `app/admin/events/image-upload-field.tsx`
- Modify: `app/admin/events/event-form.tsx:6` (import path), `app/admin/events/event-form.tsx:179` (call site)

**Interfaces:**
- Produces: `export default function ImageUploadField({ name, bucket, pathPrefix, defaultValue, label }: { name: string; bucket: string; pathPrefix: string; defaultValue?: string | null; label?: string })` — a hidden input named `name` carrying the uploaded public URL. Task 5 (`product-form.tsx`) consumes this with `bucket="product-images"` `pathPrefix="products/"`.

- [ ] **Step 1: Create the shared component**

```tsx
"use client";

import { useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image-compression";

function formatKb(bytes: number) {
  return `${Math.round(bytes / 1024)} KB`;
}

export default function ImageUploadField({
  name,
  bucket,
  pathPrefix,
  defaultValue,
  label = "Foto",
}: {
  name: string;
  bucket: string;
  pathPrefix: string;
  defaultValue?: string | null;
  label?: string;
}) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState(defaultValue ?? "");
  const [previewUrl, setPreviewUrl] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<
    | { state: "idle" }
    | { state: "compressing" }
    | { state: "uploading" }
    | { state: "error"; message: string }
    | { state: "done"; originalKb: number; compressedKb: number }
  >({ state: "idle" });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setStatus({ state: "error", message: "File harus berupa gambar." });
      return;
    }

    const originalKb = file.size;

    try {
      setStatus({ state: "compressing" });
      const { blob } = await compressImage(file, 2 * 1024 * 1024);

      // Local preview while uploading
      const localPreview = URL.createObjectURL(blob);
      setPreviewUrl(localPreview);

      setStatus({ state: "uploading" });
      const supabase = createClient();
      const path = `${pathPrefix}${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, blob, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        setStatus({ state: "error", message: uploadError.message });
        return;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      setImageUrl(data.publicUrl);
      setPreviewUrl(data.publicUrl);
      setStatus({
        state: "done",
        originalKb: originalKb,
        compressedKb: blob.size,
      });
    } catch (err) {
      setStatus({
        state: "error",
        message: err instanceof Error ? err.message : "Gagal memproses gambar.",
      });
    }
  }

  function handleRemove() {
    setImageUrl("");
    setPreviewUrl("");
    setStatus({ state: "idle" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const isBusy = status.state === "compressing" || status.state === "uploading";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-[var(--dark-text)]">
        {label}
      </label>

      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary blob/remote URL
        <img
          src={previewUrl}
          alt={`Preview ${label.toLowerCase()}`}
          className="h-40 w-full max-w-sm rounded-lg object-cover"
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isBusy}
          className="text-sm text-[var(--dark-text)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--line)]/40 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-[var(--dark-text)]"
        />
        {previewUrl && !isBusy && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-sm font-medium text-[var(--burgundy)] hover:underline"
          >
            Hapus foto
          </button>
        )}
      </div>

      {status.state === "compressing" && (
        <p className="text-xs text-[var(--muted-text)]">Mengompres gambar…</p>
      )}
      {status.state === "uploading" && (
        <p className="text-xs text-[var(--muted-text)]">Mengunggah ke Supabase Storage…</p>
      )}
      {status.state === "done" && (
        <p className="text-xs text-[var(--muted-text)]">
          Terunggah — {formatKb(status.originalKb)} → {formatKb(status.compressedKb)}
        </p>
      )}
      {status.state === "error" && (
        <p className="text-xs text-[var(--burgundy)]">{status.message}</p>
      )}
      <p className="text-xs text-[var(--muted-text)]">
        Gambar otomatis dikompres di browser (di bawah 2MB) sebelum diunggah.
      </p>

      <input type="hidden" name={name} value={imageUrl} />
    </div>
  );
}
```

- [ ] **Step 2: Delete the old event-only copy**

Run: `git rm app/admin/events/image-upload-field.tsx`

- [ ] **Step 3: Update `event-form.tsx` to use the shared, parameterized component**

In `app/admin/events/event-form.tsx`, change line 6 from:
```ts
import ImageUploadField from "@/app/admin/events/image-upload-field";
```
to:
```ts
import ImageUploadField from "@/app/components/admin/image-upload-field";
```

And change line 179 from:
```tsx
      <ImageUploadField name="image_url" defaultValue={defaultValues?.image_url} />
```
to:
```tsx
      <ImageUploadField
        name="image_url"
        bucket="event-images"
        pathPrefix="events/"
        label="Foto event"
        defaultValue={defaultValues?.image_url}
      />
```

- [ ] **Step 4: Confirm no remaining references to the old path**

Run: `grep -rn "admin/events/image-upload-field" app/`
Expected: no output.

- [ ] **Step 5: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add app/components/admin/image-upload-field.tsx app/admin/events/image-upload-field.tsx app/admin/events/event-form.tsx
git commit -m "refactor(admin): parameterize ImageUploadField for reuse across event and product forms"
```

---

### Task 4: Product Server Actions

**Files:**
- Modify: `app/admin/actions.ts` (append after the Event CRUD section, i.e. after line 165)

**Interfaces:**
- Consumes: `requireUser()` from `@/lib/auth` (existing), `createClient()` from `@/lib/supabase/server` (existing), `FormState` type (existing, defined at `app/admin/actions.ts:9`).
- Produces: `createProduct(prevState: FormState, formData: FormData): Promise<FormState>`, `updateProduct(id: string, prevState: FormState, formData: FormData): Promise<FormState>`, `deleteProduct(formData: FormData): Promise<void>`. Task 5 (admin product pages) binds/calls these directly.

- [ ] **Step 1: Append the product CRUD actions**

Add to the end of `app/admin/actions.ts`:

```ts

// ---------------------------------------------------------------------------
// Product CRUD
// ---------------------------------------------------------------------------

function readProductForm(formData: FormData) {
  return {
    name: String(formData.get("name") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    image_url: String(formData.get("image_url") || "").trim(),
    badge_label: String(formData.get("badge_label") || "").trim(),
  };
}

function validateProductForm(fields: ReturnType<typeof readProductForm>) {
  if (!fields.name) return "Judul produk wajib diisi.";
  return null;
}

export async function createProduct(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const fields = readProductForm(formData);
  const validationError = validateProductForm(fields);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase.from("products").insert({
    name: fields.name,
    description: fields.description || null,
    image_url: fields.image_url || null,
    badge_label: fields.badge_label || null,
    created_by: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProduct(
  id: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const fields = readProductForm(formData);
  const validationError = validateProductForm(fields);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({
      name: fields.name,
      description: fields.description || null,
      image_url: fields.image_url || null,
      badge_label: fields.badge_label || null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("products").delete().eq("id", id);

  revalidatePath("/admin/products");
  revalidatePath("/");
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/admin/actions.ts
git commit -m "feat(admin): add createProduct/updateProduct/deleteProduct server actions"
```

---

### Task 5: Admin `/admin/products` routes

**Files:**
- Create: `app/admin/products/product-form.tsx`
- Create: `app/admin/products/delete-button.tsx`
- Create: `app/admin/products/page.tsx`
- Create: `app/admin/products/new/page.tsx`
- Create: `app/admin/products/[id]/edit/page.tsx`
- Modify: `app/admin/page.tsx` (add cross-nav link)

**Interfaces:**
- Consumes: `ProductRow` from `@/lib/products` (Task 2), `createProduct`/`updateProduct`/`deleteProduct`/`logout`/`FormState` from `@/app/admin/actions` (Task 4), shared `ImageUploadField` from `@/app/components/admin/image-upload-field` (Task 3), `requireUser` from `@/lib/auth` (existing).
- Produces: routes `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`. Task 6 does not depend on these, but they must work standalone for Task 8's manual verification.

- [ ] **Step 1: Create `product-form.tsx`**

```tsx
"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";
import type { ProductRow } from "@/lib/products";
import ImageUploadField from "@/app/components/admin/image-upload-field";

const inputClass =
  "rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--dark-text)] outline-none focus:border-[var(--burgundy)]";
const labelClass = "text-sm font-medium text-[var(--dark-text)]";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export default function ProductForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: Action;
  defaultValues?: Partial<ProductRow>;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className={labelClass}>
            Judul produk
          </label>
          <input
            id="name"
            name="name"
            defaultValue={defaultValues?.name}
            required
            className={inputClass}
            placeholder="L2L Yogi Bagcharm"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="badge_label" className={labelClass}>
            Tag / badge (opsional, tampil di pojok foto)
          </label>
          <input
            id="badge_label"
            name="badge_label"
            defaultValue={defaultValues?.badge_label ?? ""}
            className={inputClass}
            placeholder="Available at offline events"
          />
        </div>
      </div>

      <ImageUploadField
        name="image_url"
        bucket="product-images"
        pathPrefix="products/"
        label="Foto produk"
        defaultValue={defaultValues?.image_url}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className={labelClass}>
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={defaultValues?.description ?? ""}
          rows={3}
          className={inputClass}
          placeholder="For your mat bag, gym bag, or everyday tote."
        />
      </div>

      {state?.error && (
        <p className="text-sm text-[var(--burgundy)]">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-lg bg-[var(--burgundy)] px-5 py-2.5 text-sm font-semibold text-[var(--off-white)] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Menyimpan…" : submitLabel}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Create `delete-button.tsx`**

```tsx
"use client";

export default function DeleteProductButton({ name }: { name: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(`Hapus produk "${name}"? Tindakan ini tidak bisa dibatalkan.`)) {
          e.preventDefault();
        }
      }}
      className="rounded-lg border border-[var(--burgundy)] px-3 py-1.5 text-sm font-medium text-[var(--burgundy)] hover:bg-[var(--burgundy)] hover:text-[var(--off-white)]"
    >
      Hapus
    </button>
  );
}
```

- [ ] **Step 3: Create the list page `app/admin/products/page.tsx`**

```tsx
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteProduct, logout } from "@/app/admin/actions";
import DeleteProductButton from "@/app/admin/products/delete-button";
import type { ProductRow } from "@/lib/products";

export default async function AdminProductsPage() {
  const user = await requireUser();

  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<ProductRow[]>();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-text)]">
            L2L Club · Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--dark-text)]">
            Kelola Produk
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Masuk sebagai {user.email}
          </p>
          <Link
            href="/admin"
            className="mt-1 inline-block text-sm font-medium text-[var(--burgundy)] hover:underline"
          >
            ← Kelola Event
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[var(--burgundy)] px-4 py-2 text-sm font-semibold text-[var(--off-white)] hover:opacity-90"
          >
            + Tambah produk
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--dark-text)] hover:bg-[var(--line)]/20"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-[var(--burgundy)]">
          Gagal memuat data: {error.message}
        </p>
      )}

      {!error && (!products || products.length === 0) && (
        <p className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted-text)]">
          Belum ada produk. Klik &quot;Tambah produk&quot; untuk membuat yang pertama.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {products?.map((product) => (
          <div
            key={product.id}
            className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-white/60 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="text-base font-semibold text-[var(--dark-text)]">
                {product.name}
              </h2>
              {product.badge_label && (
                <span className="mt-1 inline-block rounded-full bg-[var(--pale-yellow)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dark-text)]">
                  {product.badge_label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/products/${product.id}/edit`}
                className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm font-medium text-[var(--dark-text)] hover:bg-[var(--line)]/20"
              >
                Edit
              </Link>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={product.id} />
                <DeleteProductButton name={product.name} />
              </form>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Create `app/admin/products/new/page.tsx`**

```tsx
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createProduct } from "@/app/admin/actions";
import ProductForm from "@/app/admin/products/product-form";

export default async function NewProductPage() {
  await requireUser();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin/products"
        className="text-sm font-medium text-[var(--muted-text)] hover:text-[var(--dark-text)]"
      >
        ← Kembali ke daftar produk
      </Link>
      <h1 className="mb-8 mt-3 text-2xl font-semibold text-[var(--dark-text)]">
        Tambah produk baru
      </h1>
      <ProductForm action={createProduct} submitLabel="Buat produk" />
    </main>
  );
}
```

- [ ] **Step 5: Create `app/admin/products/[id]/edit/page.tsx`**

```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateProduct } from "@/app/admin/actions";
import ProductForm from "@/app/admin/products/product-form";
import type { ProductRow } from "@/lib/products";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle<ProductRow>();

  if (!product) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin/products"
        className="text-sm font-medium text-[var(--muted-text)] hover:text-[var(--dark-text)]"
      >
        ← Kembali ke daftar produk
      </Link>
      <h1 className="mb-8 mt-3 text-2xl font-semibold text-[var(--dark-text)]">
        Edit produk
      </h1>
      <ProductForm
        action={updateProduct.bind(null, id)}
        defaultValues={product}
        submitLabel="Simpan perubahan"
      />
    </main>
  );
}
```

- [ ] **Step 6: Add cross-nav link on the events admin page**

In `app/admin/page.tsx`, change lines 34-37 from:
```tsx
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Masuk sebagai {user.email}
          </p>
        </div>
```
to:
```tsx
          <p className="mt-1 text-sm text-[var(--muted-text)]">
            Masuk sebagai {user.email}
          </p>
          <Link
            href="/admin/products"
            className="mt-1 inline-block text-sm font-medium text-[var(--burgundy)] hover:underline"
          >
            → Kelola Produk
          </Link>
        </div>
```

- [ ] **Step 7: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add app/admin/products app/admin/page.tsx
git commit -m "feat(admin): add /admin/products CRUD UI mirroring the event admin"
```

---

### Task 6: Wire the homepage to dynamic products

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/home-client.tsx`

**Interfaces:**
- Consumes: `getAllProducts` and `ProductRecord` from `@/lib/products` (Task 2).
- Produces: `HomeClient` now takes `{ events: EventRecord[]; products: ProductRecord[] }`.

- [ ] **Step 1: Update `app/page.tsx`**

Replace the full file with:

```tsx
import HomeClient from "./home-client";
import { getUpcomingEvents } from "@/lib/events";
import { getAllProducts } from "@/lib/products";

// Server Component: fetches upcoming events and products from Supabase
// (managed by an admin at /admin) and hands them down to the client-rendered page.
export default async function Home() {
  const [events, products] = await Promise.all([
    getUpcomingEvents(),
    getAllProducts(),
  ]);

  return <HomeClient events={events} products={products} />;
}
```

- [ ] **Step 2: Import `ProductRecord` in `home-client.tsx`**

In `app/home-client.tsx`, change line 23 from:
```ts
import type { EventRecord } from "@/lib/events";
```
to:
```ts
import type { EventRecord } from "@/lib/events";
import type { ProductRecord } from "@/lib/products";
```

- [ ] **Step 3: Remove the hardcoded `PRODUCTS` array**

In `app/home-client.tsx`, delete the block at lines 113-129:
```ts
const PRODUCTS = [
  {
    name: "L2L Yogi Bagcharm",
    description: "For your mat bag, gym bag, or everyday tote.",
    photo: "/images/learn2love/product-partners.png",
  },
  {
    name: "L2L Padel Bagcharm",
    description: "For the girls who show up to play.",
    photo: "/images/learn2love/goodie-bag.png",
  },
  {
    name: "L2L Tennis Bagcharm",
    description: "Small charm, big L2L energy.",
    photo: "/images/learn2love/partner-photo-02.png",
  },
] as const;
```
(Leave `EXPERIENCES` and everything else around it untouched.)

- [ ] **Step 4: Accept the `products` prop**

Change line 222 (the `HomeClient` signature) from:
```ts
export default function HomeClient({ events }: { events: EventRecord[] }) {
```
to:
```ts
export default function HomeClient({
  events,
  products,
}: {
  events: EventRecord[];
  products: ProductRecord[];
}) {
```

- [ ] **Step 5: Render the grid dynamically with an empty state**

Replace the `.product-grid` block (originally at lines 980-1002, right after the `section-heading-row` `Reveal` and before the `product-footnote` paragraph):

```tsx
          <div className="product-grid">
            {PRODUCTS.map((product, index) => (
              <Reveal
                className="product-card"
                delay={index * 0.08}
                key={product.name}
              >
                <div className="product-card__image">
                  <Image
                    src={product.photo}
                    alt={product.name}
                    fill
                    sizes="(max-width: 900px) 92vw, 29vw"
                  />
                  <span className="product-card__badge">
                    Available at offline events
                  </span>
                </div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </Reveal>
            ))}
          </div>
```

with:

```tsx
          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product, index) => (
                <Reveal
                  className="product-card"
                  delay={index * 0.08}
                  key={product.id}
                >
                  <div className="product-card__image">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 900px) 92vw, 29vw"
                    />
                    {product.badgeLabel && (
                      <span className="product-card__badge">
                        {product.badgeLabel}
                      </span>
                    )}
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="event-empty" delay={0.1}>
              <h3>New merch dropping soon.</h3>
              <p>
                Follow @we.learntolove so you don&apos;t miss when the next
                L2L drop lands.
              </p>
              <a
                className="button button--dark"
                href="https://www.instagram.com/we.learntolove"
                target="_blank"
                rel="noreferrer"
              >
                Follow on Instagram <Arrow />
              </a>
            </Reveal>
          )}
```

- [ ] **Step 6: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx app/home-client.tsx
git commit -m "feat(home): render Our Product section from Supabase instead of hardcoded data"
```

---

### Task 7: Update the content-revision test for dynamic products

**Files:**
- Modify: `tests/content-revision.test.mjs:111-123`

**Interfaces:**
- Consumes: nothing new (reads `app/home-client.tsx` as raw text, same as the rest of the file).

- [ ] **Step 1: Replace the hardcoded-strings test**

Replace the test at lines 111-123:
```js
test("Our Product section exists with the brief's 3 bag charms", () => {
  const partnershipIndex = page.indexOf('id="partnership"');
  const productIndex = page.indexOf('id="product"');
  assert.ok(partnershipIndex > -1 && productIndex > -1);
  assert.ok(partnershipIndex < productIndex);
  assert.match(page, /Bring L2L/);
  assert.match(page, /wherever you go\./);
  assert.match(page, /L2L Yogi Bagcharm/);
  assert.match(page, /L2L Padel Bagcharm/);
  assert.match(page, /L2L Tennis Bagcharm/);
  assert.match(page, /Available at offline events/);
  assert.match(page, /shopee-coming-soon/);
});
```

with:
```js
test("Our Product section renders products dynamically from Supabase", () => {
  const partnershipIndex = page.indexOf('id="partnership"');
  const productIndex = page.indexOf('id="product"');
  assert.ok(partnershipIndex > -1 && productIndex > -1);
  assert.ok(partnershipIndex < productIndex);
  assert.match(page, /Bring L2L/);
  assert.match(page, /wherever you go\./);
  assert.match(page, /products\.map\(/);
  assert.match(page, /product\.badgeLabel/);
  assert.match(page, /shopee-coming-soon/);
  assert.doesNotMatch(page, /const PRODUCTS = \[/);
});
```

- [ ] **Step 2: Run the full test suite**

Run: `node --test tests/content-revision.test.mjs`
Expected: `pass 11`, `fail 0` (the previously pre-existing, unrelated failure — "Collaboration section has the brief's 3 services and WhatsApp CTA" failing on the `wa.me/62XXXXXXXXXX` placeholder — was confirmed present on `dev` *before* this plan's changes; if it still fails here, that's expected and unrelated to this feature, do not attempt to fix it as part of this task).

- [ ] **Step 3: Commit**

```bash
git add tests/content-revision.test.mjs
git commit -m "test: update content-revision suite for dynamic Our Product section"
```

---

### Task 8: Full verification and manual QA

**Files:** none (verification only).

**Interfaces:** none.

- [ ] **Step 1: Full type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors (warnings pre-existing elsewhere in the repo are acceptable, but nothing new from the files touched in this plan).

- [ ] **Step 3: Full test suite**

Run: `node --test tests/content-revision.test.mjs`
Expected: `pass 11`, `fail 0` — same expected pre-existing-failure caveat as Task 7 Step 2, but by now that test should also be green unless it was already failing on `dev` for unrelated reasons.

- [ ] **Step 4: Production build**

Run: `npm run build`
Expected: build succeeds, including the new `/admin/products`, `/admin/products/new`, and `/admin/products/[id]/edit` routes appearing in the route list output.

- [ ] **Step 5: Manual browser walkthrough**

Start the dev server and, in the browser:
1. Visit `/admin/login`, sign in.
2. Visit `/admin/products` — confirm the 3 seeded products (Yogi/Padel/Tennis Bagcharm) are listed, each with the "Available at offline events" badge.
3. Click "+ Tambah produk", fill in a test product (name + description + a real image file for the photo upload), submit. Confirm it redirects to `/admin/products` and the new product appears, and that the uploaded photo shows a compressed-size note (e.g. "Terunggah — X KB → Y KB") during upload.
4. Click "Edit" on the test product, change its badge text, save. Confirm the change is reflected in the list.
5. Visit `/` (homepage), scroll to "Our Product" — confirm all 4 products now render in the grid, each with photo/title/description, and the badge shows only where `badge_label` is non-empty.
6. Back in `/admin/products`, delete the test product. Confirm it disappears from both the admin list and the homepage grid.
7. Delete all 3 seeded products temporarily to confirm the homepage empty-state fallback ("New merch dropping soon.") renders correctly, then re-create them (or restore via `execute_sql` insert from Task 1 Step 5) so the site isn't left empty.
8. Confirm `/admin` (events list) and `/admin/products` cross-nav links work in both directions.

- [ ] **Step 6: Report results**

Summarize pass/fail for each of Steps 1-5 before considering this plan complete. If Step 5.7 required restoring seed data, confirm via `execute_sql` (`select count(*) from public.products;`) that the count is back to at least 3 before finishing.
