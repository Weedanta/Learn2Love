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
