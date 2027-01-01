"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { discardDraft, saveContent } from "@/app/admin/sitio/actions";
import BlockForm from "@/components/editor/BlockForm";
import { ImageField, move, Text, VideoField } from "@/components/editor/fields";
import { BLOCK_TYPES, newBlock, type Block, type BlockType, type SiteContent } from "@/lib/content/schema";

const TABS = ["Secciones", "Portada", "Marca y colores", "Menú", "Contacto"] as const;
const COLORS = { primary: "Color principal (botones)", accent: "Color de acento", background: "Fondo", dark: "Color oscuro (pie de página)" };

export default function SiteEditor({ initial, properties }: { initial: SiteContent; properties: { id: string; title: string }[] }) {
  const router = useRouter();
  const [content, setContent] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Secciones");
  const [open, setOpen] = useState("");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(changes: Partial<SiteContent>) {
    setContent((c) => ({ ...c, ...changes }));
    setDirty(true);
    setStatus("");
  }
  const group = <K extends "brand" | "theme" | "hero" | "contact">(key: K, changes: Partial<SiteContent[K]>) => {
    setContent((c) => ({ ...c, [key]: { ...c[key], ...changes } }));
    setDirty(true);
    setStatus("");
  };
  // Con la función de estado, una subida de foto lenta no pisa otros cambios.
  const updateBlock = (id: string, changes: Partial<Block>) => {
    setContent((c) => ({ ...c, blocks: c.blocks.map((b) => (b.id === id ? { ...b, ...changes } : b)) }));
    setDirty(true);
    setStatus("");
  };

  function addBlock(type: BlockType) {
    const id = `s-${crypto.randomUUID().slice(0, 8)}`;
    update({ blocks: [...content.blocks, newBlock(type, id, { title: type === "destacada" ? "" : "Nueva sección" })] });
    setOpen(id);
  }

  function save(publish: boolean) {
    if (publish && !confirm("Los cambios se verán en el sitio público. ¿Publicar?")) return;
    startTransition(async () => {
      const result = await saveContent(content, publish);
      if (result.error) return setStatus(`Error: ${result.error}`);
      setDirty(false);
      setStatus(publish ? "Publicado ✓" : "Borrador guardado ✓");
    });
  }

  // La pestaña se abre en el mismo clic (si no, el navegador la bloquea) y luego se carga el borrador ya guardado.
  function preview() {
    const tab = window.open("", "_blank");
    startTransition(async () => {
      const result = await saveContent(content, false);
      if (result.error) {
        tab?.close();
        return setStatus(`Error: ${result.error}`);
      }
      setDirty(false);
      setStatus("Borrador guardado ✓");
      if (tab) tab.location.href = "/admin/vista-previa";
      else window.location.href = "/admin/vista-previa";
    });
  }

  function discard() {
    if (!confirm("Se perderán los cambios no publicados. ¿Continuar?")) return;
    startTransition(async () => {
      const result = await discardDraft();
      if (result.error) return setStatus(`Error: ${result.error}`);
      setDirty(false);
      router.refresh();
      window.location.reload();
    });
  }

  const targets = content.blocks.map((b) => [`/#${b.id}`, b.title || BLOCK_TYPES[b.type]] as const);
  const card = "rounded-2xl border border-line bg-surface p-4 sm:p-5";

  return (
    <div className="pb-32">
      <div role="tablist" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((name) => (
          <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className="btn-secondary shrink-0 aria-selected:border-forest aria-selected:bg-forest aria-selected:text-white">
            {name}
          </button>
        ))}
      </div>

      {tab === "Secciones" && (
        <div className="space-y-3">
          <p className="text-sm text-muted">Las secciones aparecen en este orden, debajo de la portada y el buscador.</p>
          {content.blocks.map((block, i) => (
            <div key={block.id} className={card}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setOpen(open === block.id ? "" : block.id)} aria-expanded={open === block.id} className="min-w-0 text-left">
                  <span className="block truncate font-semibold">{block.title || BLOCK_TYPES[block.type]}</span>
                  <span className="text-xs text-muted">
                    {BLOCK_TYPES[block.type]}
                    {!block.visible && " · Oculta"}
                  </span>
                </button>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" aria-label="Subir sección" disabled={i === 0} onClick={() => update({ blocks: move(content.blocks, i, -1) })} className="btn-secondary">↑</button>
                  <button type="button" aria-label="Bajar sección" disabled={i === content.blocks.length - 1} onClick={() => update({ blocks: move(content.blocks, i, 1) })} className="btn-secondary">↓</button>
                  <button type="button" onClick={() => setOpen(open === block.id ? "" : block.id)} className="btn-secondary">Editar</button>
                  {block.type !== "catalogo" && (
                    <>
                      <button type="button" onClick={() => updateBlock(block.id, { visible: !block.visible })} className="btn-secondary">
                        {block.visible ? "Ocultar" : "Mostrar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => confirm("¿Eliminar esta sección?") && update({ blocks: content.blocks.filter((b) => b.id !== block.id) })}
                        className="btn-secondary text-red-700"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </div>
              </div>
              {open === block.id && (
                <div className="mt-4 border-t border-line pt-4">
                  <BlockForm block={block} properties={properties} onChange={(changes) => updateBlock(block.id, changes)} />
                </div>
              )}
            </div>
          ))}

          <div className={card}>
            <p className="mb-3 font-semibold">+ Agregar sección</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(BLOCK_TYPES) as BlockType[])
                .filter((type) => type !== "catalogo")
                .map((type) => (
                  <button key={type} type="button" onClick={() => addBlock(type)} className="btn-secondary">
                    {BLOCK_TYPES[type]}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === "Portada" && (
        <div className={`${card} space-y-4`}>
          <Text label="Título principal" value={content.hero.title} onChange={(title) => group("hero", { title })} />
          <Text label="Final del título en cursiva" value={content.hero.highlight} onChange={(highlight) => group("hero", { highlight })} />
          <Text label="Subtítulo" value={content.hero.subtitle} onChange={(subtitle) => group("hero", { subtitle })} multiline />
          <ImageField label="Foto de portada (vacía = la de tu propiedad más reciente)" value={content.hero.image} onChange={(image) => group("hero", { image })} />
          <VideoField label="Video de portada (opcional; si lo subes, reemplaza a la foto)" value={content.hero.video} onChange={(video) => group("hero", { video })} />
        </div>
      )}

      {tab === "Marca y colores" && (
        <div className={`${card} space-y-4`}>
          <Text label="Nombre de la inmobiliaria" value={content.brand.name} onChange={(name) => group("brand", { name })} />
          <ImageField label="Logo (PNG con fondo transparente, opcional)" value={content.brand.logo} onChange={(logo) => group("brand", { logo })} keepFormat />
          <div className="grid gap-4 sm:grid-cols-2">
            {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((key) => (
              <label key={key} className="label">
                {COLORS[key]}
                <input type="color" value={content.theme[key]} onChange={(e) => group("theme", { [key]: e.target.value })} className="h-11 w-full cursor-pointer rounded-lg border border-line bg-surface p-1" />
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === "Menú" && (
        <div className={`${card} space-y-3`}>
          {content.menu.map((item, i) => {
            const set = (changes: Partial<typeof item>) => update({ menu: content.menu.map((m, n) => (n === i ? { ...m, ...changes } : m)) });
            const isSection = targets.some(([href]) => href === item.href);
            return (
              <div key={i} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-2">
                <Text label="Nombre" value={item.label} onChange={(label) => set({ label })} />
                <label className="label">
                  Lleva a
                  <select value={isSection ? item.href : ""} onChange={(e) => set({ href: e.target.value })} className="field text-ink">
                    {targets.map(([href, name]) => (
                      <option key={href} value={href}>{name}</option>
                    ))}
                    <option value="">Otro link…</option>
                  </select>
                </label>
                {!isSection && <Text label="Link" value={item.href} onChange={(href) => set({ href })} placeholder="https://..." />}
                <div className="flex gap-3 text-sm underline sm:col-span-2">
                  <button type="button" onClick={() => update({ menu: move(content.menu, i, -1) })}>Subir</button>
                  <button type="button" onClick={() => update({ menu: move(content.menu, i, 1) })}>Bajar</button>
                  <button type="button" onClick={() => update({ menu: content.menu.filter((_, n) => n !== i) })} className="text-red-700">Eliminar</button>
                </div>
              </div>
            );
          })}
          {content.menu.length < 8 && (
            <button type="button" onClick={() => update({ menu: [...content.menu, { label: "Nuevo", href: "/#propiedades" }] })} className="btn-secondary">
              + Agregar enlace
            </button>
          )}
          <p className="text-xs text-muted">Los enlaces sin nombre o con un link no válido no se guardan.</p>
        </div>
      )}

      {tab === "Contacto" && (
        <div className={`${card} space-y-4`}>
          <Text label="WhatsApp (con código de país)" value={content.contact.whatsapp} onChange={(whatsapp) => group("contact", { whatsapp })} placeholder="56912345678" />
          <Text label="Email" value={content.contact.email} onChange={(email) => group("contact", { email })} />
          <Text label="Instagram (link completo)" value={content.contact.instagram} onChange={(instagram) => group("contact", { instagram })} />
          <Text label="Facebook (link completo)" value={content.contact.facebook} onChange={(facebook) => group("contact", { facebook })} />
          <Text label="Texto de suscripción (pie de página)" value={content.newsletter} onChange={(newsletter) => update({ newsletter })} />
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-2">
          <p role="status" className="mr-auto text-sm text-muted">
            {pending ? "Guardando…" : status || (dirty ? "Cambios sin guardar" : "")}
          </p>
          <button type="button" onClick={discard} disabled={pending} className="btn-secondary">Descartar</button>
          <button type="button" onClick={() => save(false)} disabled={pending} className="btn-secondary">Guardar borrador</button>
          <button type="button" onClick={preview} disabled={pending} className="btn-secondary">Vista previa</button>
          <button type="button" onClick={() => save(true)} disabled={pending} className="btn">Publicar</button>
        </div>
      </div>
    </div>
  );
}
