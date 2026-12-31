import sanitizeHtml from "sanitize-html";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Devuelve HTML seguro. Las descripciones antiguas (texto plano) se convierten
 * a párrafos para que no pierdan sus saltos de línea.
 */
export function toSafeHtml(description: string) {
  const html = /^\s*<(p|h2|h3|ul|ol|blockquote|hr)\b/.test(description)
    ? description
    : description
        .split("\n")
        .map((line) => `<p>${escape(line) || "<br>"}</p>`)
        .join("");

  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "hr"],
    allowedAttributes: {},
  });
}
