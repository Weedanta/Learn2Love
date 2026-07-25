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
