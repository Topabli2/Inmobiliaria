"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveProperty } from "@/app/admin/actions";
import MoneyInput from "@/components/MoneyInput";
import RichTextEditor from "@/components/RichTextEditor";
import { formatNumber, imageUrl, videoUrl } from "@/lib/format";
import { parseAmount } from "@/lib/money";
import { resizeImage } from "@/lib/resize-image";
import { createClient } from "@/lib/supabase/client";
import {
  BUCKET,
  CURRENCIES,
  MAX_VIDEO_MB,
  OPERATIONS,
  PROPERTY_TYPES,
  STATUSES,
  VIDEO_BUCKET,
  VIDEO_TYPES,
  type Property,
  type PropertyInput,
} from "@/lib/types";

/** Las descripciones antiguas en texto plano conservan sus líneas al editarlas. */
function toEditorContent(description: string) {
  if (/^\s*</.test(description)) return description;
  const escaped = description.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return escaped.split("\n").map((line) => `<p>${line}</p>`).join("");
}

/** Foto ya guardada (path) o recién elegida (file). La primera de la lista es la portada. */
type Photo = { key: string; preview: string; path?: string; file?: File };

export default function PropertyForm({ property }: { property?: Property }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>(
    () => property?.images.map((path) => ({ key: path, path, preview: imageUrl(path) })) ?? [],
  );
  const [videos, setVideos] = useState<Photo[]>(
    () => property?.videos?.map((path) => ({ key: path, path, preview: videoUrl(path) })) ?? [],
  );
  const [description, setDescription] = useState(property?.description ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function addFiles(files: FileList | null) {
    const added = Array.from(files ?? []).map((file) => ({
      key: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((current) => [...current, ...added]);
  }

  const makeCover = (key: string) =>
    setPhotos((current) => [...current].sort((a, b) => Number(b.key === key) - Number(a.key === key)));

  const removePhoto = (key: string) => setPhotos((current) => current.filter((p) => p.key !== key));

  function addVideos(files: FileList | null) {
    const chosen = Array.from(files ?? []);
    const valid = chosen.filter((file) => VIDEO_TYPES[file.type] && file.size <= MAX_VIDEO_MB * 1024 * 1024);
    setError(
      valid.length < chosen.length ? `Cada video debe ser MP4, MOV o WebM y pesar máximo ${MAX_VIDEO_MB} MB.` : "",
    );
    setVideos((current) => [
      ...current,
      ...valid.map((file) => ({ key: crypto.randomUUID(), file, preview: URL.createObjectURL(file) })),
    ]);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const optional = (name: string) => (text(name) === "" ? null : Number(text(name)));

    const id = property?.id ?? crypto.randomUUID();
    const storage = createClient().storage.from(BUCKET);
    const uploaded: string[] = [];
    const videoStorage = createClient().storage.from(VIDEO_BUCKET);
    const uploadedVideos: string[] = [];

    try {
      const images: string[] = [];
      for (const [i, photo] of photos.entries()) {
        if (photo.path) {
          images.push(photo.path);
          continue;
        }
        setMessage(`Subiendo foto ${i + 1} de ${photos.length}…`);
        const path = `${id}/${crypto.randomUUID()}.jpg`;
        const blob = await resizeImage(photo.file!);
        const { error } = await storage.upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw new Error(`No se pudo subir una foto: ${error.message}`);
        uploaded.push(path);
        images.push(path);
      }

      const videoPaths: string[] = [];
      for (const [i, video] of videos.entries()) {
        if (video.path) {
          videoPaths.push(video.path);
          continue;
        }
        setMessage(`Subiendo video ${i + 1} de ${videos.length}…`);
        const file = video.file!;
        const path = `${id}/${crypto.randomUUID()}.${VIDEO_TYPES[file.type]}`;
        const { error } = await videoStorage.upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) throw new Error(`No se pudo subir un video: ${error.message}`);
        uploadedVideos.push(path);
        videoPaths.push(path);
      }

      setMessage("Guardando…");
      const input: PropertyInput = {
        title: text("title"),
        description,
        operation: text("operation") as PropertyInput["operation"],
        property_types: form.getAll("property_types") as PropertyInput["property_types"],
        status: text("status") as PropertyInput["status"],
        price: parseAmount(text("price")),
        currency: text("currency") as PropertyInput["currency"],
        comuna: text("comuna"),
        city_region: text("city_region"),
        sector: text("sector"),
        bedrooms: Number(text("bedrooms")),
        bathrooms: Number(text("bathrooms")),
        parking_spots: Number(text("parking_spots")),
        total_m2: optional("total_m2"),
        built_m2: optional("built_m2"),
        contact_phone: text("contact_phone") || null,
        images,
        videos: videoPaths,
      };

      const result = await saveProperty(id, !property, input);
      if (result.error) throw new Error(result.error);

      router.push("/admin");
      router.refresh();
    } catch (err) {
      if (uploaded.length) await storage.remove(uploaded); // no dejar archivos huérfanos
      if (uploadedVideos.length) await videoStorage.remove(uploadedVideos);
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
      setMessage("");
    }
  }

  const select = (name: string, label: string, options: Record<string, string>, value?: string) => (
    <label className="label">
      {label}
      <select name={name} defaultValue={value ?? Object.keys(options)[0]} className="field">
        {Object.entries(options).map(([key, option]) => (
          <option key={key} value={key}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );

  const input = (
    name: keyof PropertyInput,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <label className="label">
      {label}
      <input name={name} defaultValue={String(property?.[name] ?? "")} className="field" {...props} />
    </label>
  );

  const quantity = { type: "number", min: 0, max: 999, inputMode: "numeric" } as const;
  const area = { type: "number", min: 0, step: "any" } as const;

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      {input("title", "Título", { required: true, minLength: 3, maxLength: 150 })}
      <div className="label">
        Descripción
        <div className="font-normal text-ink">
          <RichTextEditor initial={property ? toEditorContent(property.description) : ""} onChange={setDescription} />
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-muted">Tipo (puedes elegir varios)</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PROPERTY_TYPES).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm has-checked:border-forest has-checked:bg-forest has-checked:text-white"
            >
              <input
                type="checkbox"
                name="property_types"
                value={key}
                defaultChecked={property?.property_types?.includes(key as PropertyInput["property_types"][number])}
                className="accent-bronze"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {select("operation", "Operación", OPERATIONS, property?.operation)}
        {select("status", "Estado", STATUSES, property?.status ?? "pausada")}
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-4">
        <label className="label">
          Precio
          <MoneyInput
            name="price"
            required
            placeholder="300.000.000"
            defaultValue={property ? formatNumber(property.price) : ""}
            className="field"
          />
        </label>
        {select("currency", "Moneda", CURRENCIES, property?.currency)}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {input("comuna", "Comuna", { required: true })}
        {input("city_region", "Ciudad / Región")}
        {input("sector", "Sector referencial")}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {input("bedrooms", "Dormitorios", quantity)}
        {input("bathrooms", "Baños", quantity)}
        {input("parking_spots", "Estacionamientos", quantity)}
        {input("total_m2", "m² totales", area)}
        {input("built_m2", "m² construidos", area)}
      </div>

      {input("contact_phone", "WhatsApp de contacto (opcional)", { type: "tel", placeholder: "56912345678" })}

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-muted">Fotos</legend>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
          className="block w-full text-sm"
        />
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, i) => (
            <li key={photo.key} className="overflow-hidden rounded-xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.preview} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
              <div className="flex justify-between gap-1 p-2 text-sm">
                {i === 0 ? (
                  <span className="font-semibold">★ Portada</span>
                ) : (
                  <button type="button" onClick={() => makeCover(photo.key)} className="underline">
                    Portada
                  </button>
                )}
                <button type="button" onClick={() => removePhoto(photo.key)} className="text-red-700 underline">
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Los cambios en las fotos se aplican al guardar.</p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-muted">Videos (máx. {MAX_VIDEO_MB} MB cada uno)</legend>
        <input
          type="file"
          multiple
          accept={Object.keys(VIDEO_TYPES).join(",")}
          onChange={(e) => {
            addVideos(e.target.files);
            e.target.value = "";
          }}
          className="block w-full text-sm"
        />
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {videos.map((video) => (
            <li key={video.key} className="overflow-hidden rounded-xl border border-line">
              <video src={video.preview} controls preload="metadata" className="aspect-video w-full bg-black" />
              <button
                type="button"
                onClick={() => setVideos((current) => current.filter((v) => v.key !== video.key))}
                className="p-2 text-sm text-red-700 underline"
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button className="btn w-full sm:w-auto" disabled={message !== ""}>
        {message || "Guardar"}
      </button>
    </form>
  );
}
