import { BUCKET, VIDEO_BUCKET, type Currency } from "./types";

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Austral Propiedades";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const number = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });

export const formatNumber = (value: number) => number.format(value);

export function formatPrice(price: number, currency: Currency) {
  return currency === "UF" ? `UF ${number.format(price)}` : `$${number.format(Math.round(price))}`;
}

const publicUrl = (bucket: string, path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;

export const imageUrl = (path: string) => publicUrl(BUCKET, path);
export const videoUrl = (path: string) => publicUrl(VIDEO_BUCKET, path);

export function whatsappUrl(phone: string | null, title: string, propertyId: string) {
  const number = (phone || process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP || "").replace(/\D/g, "");
  const text = `Hola, me interesa la propiedad "${title}": ${SITE_URL}/propiedades/${propertyId}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
