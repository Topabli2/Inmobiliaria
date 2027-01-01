/** Link de WhatsApp con mensaje opcional. Vacío si no hay número. */
export function whatsappContactUrl(phone: string, message?: string) {
  const number = phone.replace(/\D/g, "");
  if (!number) return "";
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
