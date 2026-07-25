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
