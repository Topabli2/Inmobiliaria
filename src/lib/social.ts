export const INSTAGRAM_URL = process.env.NEXT_PUBLIC_INSTAGRAM_URL || "";
export const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL || "";

export function whatsappContactUrl() {
  const phone = (process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP || "").replace(/\D/g, "");
  return phone ? `https://wa.me/${phone}` : "";
}
