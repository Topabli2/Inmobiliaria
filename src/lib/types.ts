export const OPERATIONS = { venta: "Venta", arriendo: "Arriendo" } as const;
export const PROPERTY_TYPES = {
  casa: "Casa",
  departamento: "Departamento",
  terreno: "Terreno",
  parcela: "Parcela",
  comercial: "Comercial",
} as const;
export const STATUSES = { publicada: "Publicada", pausada: "Pausada", vendida: "Vendida" } as const;
export const CURRENCIES = { CLP: "CLP", UF: "UF" } as const;

export type Operation = keyof typeof OPERATIONS;
export type PropertyType = keyof typeof PROPERTY_TYPES;
export type Status = keyof typeof STATUSES;
export type Currency = keyof typeof CURRENCIES;

export type PropertyInput = {
  title: string;
  description: string;
  operation: Operation;
  property_types: PropertyType[];
  status: Status;
  price: number;
  currency: Currency;
  comuna: string;
  city_region: string;
  sector: string;
  bedrooms: number;
  bathrooms: number;
  parking_spots: number;
  total_m2: number | null;
  built_m2: number | null;
  images: string[];
  videos: string[];
  contact_phone: string | null;
};

export type Property = PropertyInput & {
  id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export const BUCKET = "property-images";
export const VIDEO_BUCKET = "property-videos";
export const MAX_VIDEO_MB = 50;
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "Casa · Comercial", en el orden de la lista de tipos. */
export const typeNames = (types: PropertyType[] = []) =>
  (Object.keys(PROPERTY_TYPES) as PropertyType[])
    .filter((type) => types.includes(type))
    .map((type) => PROPERTY_TYPES[type])
    .join(" · ");
