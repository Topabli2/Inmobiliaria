"use client";

import { useState } from "react";
import { siteImage, SITE_BUCKET } from "@/lib/content/images";
import { resizeImage } from "@/lib/resize-image";
import { createClient } from "@/lib/supabase/client";

type TextProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
};

export function Text({ label, value, onChange, multiline, placeholder }: TextProps) {
  const props = { value, placeholder, className: "field text-ink" };
  return (
    <label className="label">
      {label}
      {multiline ? (
        <textarea {...props} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...props} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** Sube la foto a Supabase y devuelve su ruta. Con keepFormat (logo) conserva la transparencia. */
async function upload(file: File, keepFormat: boolean) {
  const blob = keepFormat ? file : await resizeImage(file, 2200);
  const type = blob.type || "image/jpeg";
  const path = `${crypto.randomUUID()}.${type.split("/")[1].replace("jpeg", "jpg")}`;
  const { error } = await createClient().storage.from(SITE_BUCKET).upload(path, blob, { contentType: type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return path;
}

/** Para usar archivos que ya están publicados (carpeta public o Vercel) sin gastar Supabase. */
function PathInput({ value, onChange, example }: { value: string; onChange: (path: string) => void; example: string }) {
  return (
    <input
      aria-label="Ruta o link del archivo"
      value={value}
      onChange={(e) => onChange(e.target.value.trim())}
      placeholder={`o escribe una ruta o link: ${example}`}
      className="field text-sm text-ink"
    />
  );
}

export function ImageField({
  label,
  value,
  onChange,
  keepFormat = false,
}: {
  label: string;
  value: string;
  onChange: (path: string) => void;
  keepFormat?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onChange(await upload(file, keepFormat));
    } catch (err) {
      alert(`No se pudo subir la imagen: ${(err as Error).message}`);
    }
    setBusy(false);
  }

  return (
    <div className="label">
      {label}
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={siteImage(value)} alt="" className="h-20 w-28 rounded-lg border border-line bg-paper object-contain" />
        )}
        <label className="btn-secondary text-ink">
          {busy ? "Subiendo…" : value ? "Cambiar" : "Subir foto"}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} className="sr-only" />
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-sm text-red-700 underline">
            Quitar
          </button>
        )}
      </div>
      <PathInput value={value} onChange={onChange} example="/portada.jpg" />
    </div>
  );
}

/** Comprueba que el navegador pueda decodificar la imagen del video antes de subirlo. */
function canPlay(file: File) {
  return new Promise<boolean>((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (ok: boolean) => {
      URL.revokeObjectURL(url);
      resolve(ok);
    };
    video.onloadedmetadata = () => done(video.videoWidth > 0);
    video.onerror = () => done(false);
    video.preload = "metadata";
    video.src = url;
  });
}

export function VideoField({ label, value, onChange }: { label: string; value: string; onChange: (path: string) => void }) {
  const [busy, setBusy] = useState(false);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["video/mp4", "video/webm"].includes(file.type) || file.size > 50 * 1024 * 1024) {
      return alert("El video debe ser MP4 o WebM y pesar máximo 50 MB.");
    }
    if (!(await canPlay(file))) {
      return alert(
        "Este navegador no puede mostrar la imagen de ese video (suele pasar con videos HEVC/H.265 de iPhone). Conviértelo a MP4 H.264 y súbelo de nuevo.",
      );
    }
    setBusy(true);
    try {
      onChange(await upload(file, true));
    } catch (err) {
      alert(`No se pudo subir el video: ${(err as Error).message}`);
    }
    setBusy(false);
  }

  return (
    <div className="label">
      {label}
      {value && <video src={siteImage(value)} controls muted preload="metadata" className="aspect-video w-full max-w-md rounded-lg bg-black" />}
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn-secondary text-ink">
          {busy ? "Subiendo…" : value ? "Cambiar video" : "Subir video"}
          <input type="file" accept="video/mp4,video/webm" onChange={pick} disabled={busy} className="sr-only" />
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-sm text-red-700 underline">
            Quitar
          </button>
        )}
      </div>
      <PathInput value={value} onChange={onChange} example="/portada.mp4" />
    </div>
  );
}

export function move<T>(list: T[], index: number, step: number) {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
