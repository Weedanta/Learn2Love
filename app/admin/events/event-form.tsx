"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";
import type { EventRow } from "@/lib/events";
import ImageUploadField from "@/app/components/admin/image-upload-field";

const inputClass =
  "rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--dark-text)] outline-none focus:border-[var(--burgundy)]";
const labelClass = "text-sm font-medium text-[var(--dark-text)]";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export default function EventForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: Action;
  defaultValues?: Partial<EventRow>;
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
          <label htmlFor="title" className={labelClass}>
            Judul event (internal)
          </label>
          <input
            id="title"
            name="title"
            defaultValue={defaultValues?.title}
            required
            className={inputClass}
            placeholder="A Space to Breathe: Yoga & Journaling"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={defaultValues?.status ?? "upcoming"}
            className={inputClass}
          >
            <option value="draft">Draft (belum tampil)</option>
            <option value="upcoming">Upcoming (tampil di homepage)</option>
            <option value="past">Past (sudah lewat)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="kicker" className={labelClass}>
            Kicker / tagline
          </label>
          <input
            id="kicker"
            name="kicker"
            defaultValue={defaultValues?.kicker}
            className={inputClass}
            placeholder="A Space to Breathe: Yoga & Journaling"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="event_date" className={labelClass}>
            Tanggal event (untuk sorting & status otomatis)
          </label>
          <input
            id="event_date"
            name="event_date"
            type="date"
            defaultValue={defaultValues?.event_date}
            required
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="date_label" className={labelClass}>
            Label tanggal (ditampilkan di web)
          </label>
          <input
            id="date_label"
            name="date_label"
            defaultValue={defaultValues?.date_label}
            required
            className={inputClass}
            placeholder="Saturday, 11 July 2026"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="time_label" className={labelClass}>
            Jam
          </label>
          <input
            id="time_label"
            name="time_label"
            defaultValue={defaultValues?.time_label}
            required
            className={inputClass}
            placeholder="10.00–13.00"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="venue" className={labelClass}>
            Lokasi
          </label>
          <input
            id="venue"
            name="venue"
            defaultValue={defaultValues?.venue}
            required
            className={inputClass}
            placeholder="RUA, Jakarta Selatan"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="slots_label" className={labelClass}>
            Slot / kuota
          </label>
          <input
            id="slots_label"
            name="slots_label"
            defaultValue={defaultValues?.slots_label ?? ""}
            className={inputClass}
            placeholder="25 slots, limited seats"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="form_href" className={labelClass}>
            Link pendaftaran (Google Form, dst.)
          </label>
          <input
            id="form_href"
            name="form_href"
            type="url"
            defaultValue={defaultValues?.form_href ?? ""}
            className={inputClass}
            placeholder="https://forms.gle/..."
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="price_label" className={labelClass}>
            Harga (opsional)
          </label>
          <input
            id="price_label"
            name="price_label"
            defaultValue={defaultValues?.price_label ?? ""}
            className={inputClass}
            placeholder="From Rp 25.000 (kosongkan jika gratis/tidak relevan)"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="badge_label" className={labelClass}>
            Badge kategori (opsional, tampil di pojok foto)
          </label>
          <input
            id="badge_label"
            name="badge_label"
            defaultValue={defaultValues?.badge_label ?? ""}
            className={inputClass}
            placeholder="L2L Club"
          />
        </div>
      </div>

      <ImageUploadField
        name="image_url"
        bucket="event-images"
        pathPrefix="events/"
        label="Foto event"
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
          placeholder='Mindful movement, guided journaling, a warm drink, and conversations that go a little deeper than "how have you been?"'
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="requirements" className={labelClass}>
          Requirements / syarat ikut event (satu poin per baris)
        </label>
        <textarea
          id="requirements"
          name="requirements"
          defaultValue={defaultValues?.requirements ?? ""}
          rows={4}
          className={inputClass}
          placeholder={"Usia 18+\nBawa matras sendiri\nDatang 15 menit sebelum acara dimulai"}
        />
        <p className="text-xs text-[var(--muted-text)]">
          Setiap baris akan tampil sebagai satu poin di halaman event.
        </p>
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
