"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export default function RichTextEditor({ initial, onChange }: { initial: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: false, code: false, codeBlock: false })],
    content: initial,
    editorProps: {
      attributes: {
        class: "rich min-h-48 px-3 py-2 focus:outline-none",
        "aria-label": "Descripción",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold"),
      italic: editor?.isActive("italic"),
      underline: editor?.isActive("underline"),
      title: editor?.isActive("heading", { level: 2 }),
      subtitle: editor?.isActive("heading", { level: 3 }),
      bullets: editor?.isActive("bulletList"),
      numbers: editor?.isActive("orderedList"),
    }),
  });

  if (!editor) return <div className="field min-h-60" />;
  const chain = () => editor.chain().focus();

  const buttons = [
    ["bold", "Negrita", () => chain().toggleBold().run()],
    ["italic", "Cursiva", () => chain().toggleItalic().run()],
    ["underline", "Subrayado", () => chain().toggleUnderline().run()],
    ["title", "Título", () => chain().toggleHeading({ level: 2 }).run()],
    ["subtitle", "Subtítulo", () => chain().toggleHeading({ level: 3 }).run()],
    ["bullets", "• Viñetas", () => chain().toggleBulletList().run()],
    ["numbers", "1. Lista", () => chain().toggleOrderedList().run()],
  ] as const;

  return (
    <div className="overflow-hidden rounded-lg border border-stone-300 bg-white focus-within:border-stone-900">
      <div className="flex flex-wrap gap-1 border-b border-stone-200 bg-stone-50 p-2">
        {buttons.map(([key, label, run]) => (
          <button
            key={key}
            type="button"
            onClick={run}
            aria-pressed={!!active?.[key]}
            className={`rounded-md px-2 py-1 text-sm ${active?.[key] ? "bg-stone-900 text-white" : "hover:bg-stone-200"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
