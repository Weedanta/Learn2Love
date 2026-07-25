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
    .order("id", { ascending: false })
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
