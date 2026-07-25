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
