export const INSTAGRAM_URL = process.env.NEXT_PUBLIC_INSTAGRAM_URL || "";
export const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL || "";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const PHONE = (process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP || "").replace(/\D/g, "");

/** Link de WhatsApp de la inmobiliaria, con mensaje opcional. Vacío si no hay número. */
export function whatsappContactUrl(message?: string) {
  if (!PHONE) return "";
  return `https://wa.me/${PHONE}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
