"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import type { EventStatus } from "@/lib/events";

export type FormState = { error?: string } | undefined;

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function login(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Email atau password salah." };
  }

  revalidatePath("/admin");
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/admin");
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Event CRUD
// ---------------------------------------------------------------------------

const VALID_STATUSES: EventStatus[] = ["draft", "upcoming", "past"];

function readEventForm(formData: FormData) {
  return {
    title: String(formData.get("title") || "").trim(),
    kicker: String(formData.get("kicker") || "").trim(),
    event_date: String(formData.get("event_date") || "").trim(),
    date_label: String(formData.get("date_label") || "").trim(),
    time_label: String(formData.get("time_label") || "").trim(),
    venue: String(formData.get("venue") || "").trim(),
    slots_label: String(formData.get("slots_label") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    requirements: String(formData.get("requirements") || "").trim(),
    form_href: String(formData.get("form_href") || "").trim(),
    image_url: String(formData.get("image_url") || "").trim(),
    badge_label: String(formData.get("badge_label") || "").trim(),
    price_label: String(formData.get("price_label") || "").trim(),
    status: String(formData.get("status") || "upcoming").trim() as EventStatus,
  };
}

function validateEventForm(fields: ReturnType<typeof readEventForm>) {
  if (!fields.title) return "Judul event wajib diisi.";
  if (!fields.event_date) return "Tanggal event (untuk sorting) wajib diisi.";
  if (!fields.date_label) return "Label tanggal wajib diisi.";
  if (!fields.time_label) return "Jam event wajib diisi.";
  if (!fields.venue) return "Lokasi wajib diisi.";
  if (!VALID_STATUSES.includes(fields.status)) return "Status tidak valid.";
  return null;
}

export async function createEvent(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const fields = readEventForm(formData);
  const validationError = validateEventForm(fields);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    title: fields.title,
    kicker: fields.kicker,
    event_date: fields.event_date,
    date_label: fields.date_label,
    time_label: fields.time_label,
    venue: fields.venue,
    slots_label: fields.slots_label || null,
    description: fields.description || null,
    requirements: fields.requirements || null,
    form_href: fields.form_href || null,
    image_url: fields.image_url || null,
    badge_label: fields.badge_label || null,
    price_label: fields.price_label || null,
    status: fields.status,
    created_by: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin");
  updateTag("events");
  revalidatePath("/");
  redirect("/admin");
}

export async function updateEvent(
  id: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const fields = readEventForm(formData);
  const validationError = validateEventForm(fields);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("events")
    .update({
      title: fields.title,
      kicker: fields.kicker,
      event_date: fields.event_date,
      date_label: fields.date_label,
      time_label: fields.time_label,
      venue: fields.venue,
      slots_label: fields.slots_label || null,
      description: fields.description || null,
      requirements: fields.requirements || null,
      form_href: fields.form_href || null,
      image_url: fields.image_url || null,
      badge_label: fields.badge_label || null,
      price_label: fields.price_label || null,
      status: fields.status,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin");
  updateTag("events");
  revalidatePath("/");
  redirect("/admin");
}

export async function deleteEvent(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("events").delete().eq("id", id);

  revalidatePath("/admin");
  updateTag("events");
  revalidatePath("/");
}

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
  updateTag("products");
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
  updateTag("products");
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
  updateTag("products");
  revalidatePath("/");
}
