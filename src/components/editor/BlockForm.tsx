"use client";

import { ImageField, move, Text } from "@/components/editor/fields";
import RichTextEditor from "@/components/RichTextEditor";
import type { Block } from "@/lib/content/schema";
import { PROPERTY_TYPES, type PropertyType } from "@/lib/types";

type Props = {
  block: Block;
  properties: { id: string; title: string }[];
  onChange: (changes: Partial<Block>) => void;
};

/** Campos de cada tipo de sección. */
export default function BlockForm({ block: b, properties, onChange }: Props) {
  const text = (key: "eyebrow" | "title" | "text" | "buttonText" | "buttonLink" | "videoUrl", label: string, extra = {}) => (
    <Text label={label} value={b[key]} onChange={(value) => onChange({ [key]: value })} {...extra} />
  );
  const setItem = (i: number, changes: Partial<Block["items"][number]>) =>
    onChange({ items: b.items.map((item, n) => (n === i ? { ...item, ...changes } : item)) });

  return (
    <div className="space-y-4">
      {b.type !== "banner" && text("eyebrow", "Texto pequeño sobre el título")}
      {b.type !== "destacada" && text("title", "Título")}

      {b.type === "destacada" && (
        <label className="label">
          Propiedad a destacar
          <select value={b.propertyId} onChange={(e) => onChange({ propertyId: e.target.value })} className="field text-ink">
            <option value="">Automática (la más reciente)</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
      )}

      {b.type === "imagen-texto" && (
        <>
          <ImageField label="Foto" value={b.image} onChange={(image) => onChange({ image })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={b.imageRight} onChange={(e) => onChange({ imageRight: e.target.checked })} />
            Foto a la derecha (en computador)
          </label>
        </>
      )}

      {(b.type === "texto" || b.type === "imagen-texto") && (
        <div className="label">
          Contenido
          <div className="font-normal text-ink">
            <RichTextEditor initial={b.html} onChange={(html) => onChange({ html })} />
          </div>
        </div>
      )}

      {b.type === "categorias" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(PROPERTY_TYPES) as PropertyType[]).map((type) => (
            <ImageField
              key={type}
              label={`Foto para ${PROPERTY_TYPES[type]} (opcional)`}
              value={b.typeImages[type]}
              onChange={(path) => onChange({ typeImages: { ...b.typeImages, [type]: path } })}
            />
          ))}
        </div>
      )}

      {b.type === "galeria" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {b.images.map((path, i) => (
            <ImageField
              key={path}
              label={`Foto ${i + 1}`}
              value={path}
              onChange={(next) => onChange({ images: next ? b.images.map((p, n) => (n === i ? next : p)) : b.images.filter((_, n) => n !== i) })}
            />
          ))}
          {b.images.length < 24 && (
            <ImageField key={`new-${b.images.length}`} label="Agregar foto" value="" onChange={(path) => onChange({ images: [...b.images, path] })} />
          )}
        </div>
      )}

      {b.type === "video" && text("videoUrl", "Link del video en YouTube", { placeholder: "https://www.youtube.com/watch?v=..." })}

      {b.type === "pilares" && (
        <div className="space-y-3">
          {b.items.map((item, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-line p-3">
              <Text label={`Tarjeta ${i + 1}`} value={item.title} onChange={(title) => setItem(i, { title })} />
              <Text label="Descripción" value={item.text} onChange={(value) => setItem(i, { text: value })} multiline />
              <div className="flex gap-3 text-sm underline">
                <button type="button" onClick={() => onChange({ items: move(b.items, i, -1) })}>Subir</button>
                <button type="button" onClick={() => onChange({ items: move(b.items, i, 1) })}>Bajar</button>
                <button type="button" onClick={() => onChange({ items: b.items.filter((_, n) => n !== i) })} className="text-red-700">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => onChange({ items: [...b.items, { title: "", text: "" }] })} className="btn-secondary">
            + Agregar tarjeta
          </button>
        </div>
      )}

      {b.type === "banner" && (
        <>
          {text("text", "Texto", { multiline: true })}
          {text("buttonText", "Texto del botón (vacío = sin botón)")}
          {text("buttonLink", "Link del botón (vacío = abre tu WhatsApp)", { placeholder: "https://..." })}
        </>
      )}
    </div>
  );
}
