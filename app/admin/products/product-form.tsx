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
