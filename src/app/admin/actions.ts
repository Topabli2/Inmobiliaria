"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import {
  BUCKET,
  CURRENCIES,
  OPERATIONS,
  PROPERTY_TYPES,
  STATUSES,
  UUID_RE,
  VIDEO_BUCKET,
  type PropertyInput,
  type Status,
} from "@/lib/types";

export type ActionResult = { error: string } | { error: null };

const DENIED = "No se pudo: la propiedad no existe o pertenece a otro usuario.";

/** Las server actions son endpoints públicos: se valida sesión y datos siempre. */
function clean(id: string, input: PropertyInput): PropertyInput {
  const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
  const count = (value: unknown) => Math.min(999, Math.max(0, Math.trunc(Number(value) || 0)));
  const area = (value: unknown) => (value === null || value === "" ? null : Math.max(0, Number(value) || 0));

  const own = (paths: string[] | undefined) =>
    (paths ?? []).filter((path) => path.startsWith(`${id}/`) && !path.includes(".."));

  const data: PropertyInput = {
    title: text(input.title, 150),
    description: text(input.description, 30000),
    operation: input.operation,
    property_types: [...new Set(input.property_types ?? [])].filter((type) => Object.hasOwn(PROPERTY_TYPES, type)),
    status: input.status,
    price: Number(input.price),
    currency: input.currency,
    comuna: text(input.comuna, 80),
    city_region: text(input.city_region, 120),
    sector: text(input.sector, 120),
    bedrooms: count(input.bedrooms),
    bathrooms: count(input.bathrooms),
    parking_spots: count(input.parking_spots),
    total_m2: area(input.total_m2),
    built_m2: area(input.built_m2),
    images: own(input.images),
    videos: own(input.videos),
    contact_phone: text(input.contact_phone, 20).replace(/\D/g, "") || null,
  };

  if (data.title.length < 3) throw new Error("El título debe tener al menos 3 caracteres.");
  if (data.property_types.length === 0) throw new Error("Elige al menos un tipo de propiedad.");
  if (!data.comuna) throw new Error("La comuna es obligatoria.");
  if (!(data.price > 0)) throw new Error("El precio debe ser mayor que 0.");
  if (
    !Object.hasOwn(OPERATIONS, data.operation) ||
    !Object.hasOwn(STATUSES, data.status) ||
    !Object.hasOwn(CURRENCIES, data.currency)
  ) {
    throw new Error("Hay una opción no válida.");
  }
  if (data.contact_phone && !/^\d{8,15}$/.test(data.contact_phone)) {
    throw new Error("El WhatsApp debe incluir código de país, por ejemplo 56912345678.");
  }
  return data;
}

export async function saveProperty(id: string, isNew: boolean, input: PropertyInput): Promise<ActionResult> {
  const supabase = await requireAdmin();
  if (!UUID_RE.test(id)) return { error: "Identificador no válido." };

  let data: PropertyInput;
  try {
    data = clean(id, input);
  } catch (e) {
    return { error: (e as Error).message };
  }

  let previous: { images: string[]; videos: string[] } = { images: [], videos: [] };
  if (isNew) {
    const { error } = await supabase.from("properties").insert({ id, ...data });
    if (error) return { error: error.message };
  } else {
    const current = await supabase.from("properties").select("images, videos").eq("id", id).single();
    if (current.error) return { error: current.error.message };
    previous = current.data;

    const { error } = await supabase.from("properties").update(data).eq("id", id).select("id").single();
    if (error) return { error: DENIED };
  }

  // Fotos y videos quitados se borran solo después de guardar bien.
  const photos = previous.images.filter((path) => !data.images.includes(path));
  if (photos.length) await supabase.storage.from(BUCKET).remove(photos);
  const videos = previous.videos.filter((path) => !data.videos.includes(path));
  if (videos.length) await supabase.storage.from(VIDEO_BUCKET).remove(videos);

  revalidatePath("/admin");
  return { error: null };
}

export async function setStatus(id: string, status: Status): Promise<ActionResult> {
  const supabase = await requireAdmin();
  if (!Object.hasOwn(STATUSES, status)) return { error: "Estado no válido." };

  const { error } = await supabase.from("properties").update({ status }).eq("id", id).select("id").single();
  if (error) return { error: DENIED };

  revalidatePath("/admin");
  return { error: null };
}

export async function deleteProperty(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const { data, error } = await supabase.from("properties").delete().eq("id", id).select("images, videos").single();
  if (error) return { error: DENIED };
  if (data.images.length) await supabase.storage.from(BUCKET).remove(data.images);
  if (data.videos.length) await supabase.storage.from(VIDEO_BUCKET).remove(data.videos);

  revalidatePath("/admin");
  return { error: null };
}

export async function signOut() {
  const supabase = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
