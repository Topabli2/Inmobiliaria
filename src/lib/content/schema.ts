import { PROPERTY_TYPES, UUID_RE, type PropertyType } from "@/lib/types";

export const BLOCK_TYPES = {
  catalogo: "Catálogo de propiedades",
  categorias: "Categorías por tipo",
  destacada: "Propiedad destacada",
  texto: "Texto libre",
  "imagen-texto": "Imagen con texto",
  galeria: "Galería de fotos",
  video: "Video de YouTube",
  pilares: "Tarjetas numeradas",
  banner: "Banner con botón",
} as const;
export type BlockType = keyof typeof BLOCK_TYPES;

export type Block = {
  id: string;
  type: BlockType;
  visible: boolean;
  eyebrow: string;
  title: string;
  text: string;
  html: string;
  image: string;
  imageRight: boolean;
  images: string[];
  typeImages: Record<PropertyType, string>;
  items: { title: string; text: string }[];
  buttonText: string;
  buttonLink: string;
  videoUrl: string;
  propertyId: string;
};

export type SiteContent = {
  brand: { name: string; logo: string };
  theme: { primary: string; accent: string; background: string; dark: string };
  hero: { title: string; highlight: string; subtitle: string; image: string; video: string };
  menu: { label: string; href: string }[];
  contact: { whatsapp: string; email: string; instagram: string; facebook: string };
  newsletter: string;
  blocks: Block[];
};

const noTypeImages = () =>
  Object.fromEntries(Object.keys(PROPERTY_TYPES).map((type) => [type, ""])) as Block["typeImages"];

export function newBlock(type: BlockType, id: string, fields: Partial<Block> = {}): Block {
  return {
    id,
    type,
    visible: true,
    eyebrow: "",
    title: "",
    text: "",
    html: "",
    image: "",
    imageRight: false,
    images: [],
    typeImages: noTypeImages(),
    items: [],
    buttonText: "",
    buttonLink: "",
    videoUrl: "",
    propertyId: "",
    ...fields,
  };
}

/** Contenido inicial: el sitio se ve igual que antes hasta que publiques cambios. */
export const DEFAULT_CONTENT: SiteContent = {
  brand: { name: process.env.NEXT_PUBLIC_SITE_NAME || "Gaver Corredores de propiedades", logo: "" },
  theme: { primary: "#1b3b2b", accent: "#9a6b42", background: "#f9f8f6", dark: "#141615" },
  hero: {
    title: "Propiedades con carácter en el",
    highlight: "sur del mundo",
    subtitle: "Casas, departamentos, parcelas y espacios comerciales en venta y arriendo.",
    image: process.env.NEXT_PUBLIC_HERO_IMAGE || "",
    video: "",
  },
  menu: [
    { label: "Propiedades", href: "/#propiedades" },
    { label: "Destacadas", href: "/#destacadas" },
    { label: "Nosotros", href: "/#nosotros" },
    { label: "Contacto", href: "/#contacto" },
  ],
  contact: {
    whatsapp: process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP || "",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  },
  newsletter: "Recibe aviso de las nuevas propiedades por WhatsApp.",
  blocks: [
    newBlock("categorias", "categorias", { eyebrow: "Exploración rápida", title: "Encuentra tu forma de habitar" }),
    newBlock("destacada", "destacadas", { eyebrow: "Destacada" }),
    newBlock("catalogo", "propiedades", { eyebrow: "Catálogo", title: "Propiedades disponibles" }),
    newBlock("pilares", "nosotros", {
      eyebrow: "Por qué elegirnos",
      title: "Un trabajo cuidado, de principio a fin",
      items: [
        { title: "Asesoría integral", text: "Te acompañamos desde la primera visita hasta la entrega de las llaves, con información clara en cada paso." },
        { title: "Tasación precisa", text: "Estimamos el valor de tu propiedad considerando su ubicación, estado y el mercado local." },
        { title: "Gestión legal y bancaria", text: "Orientamos la revisión de antecedentes, los contratos y la tramitación del crédito." },
      ],
    }),
    newBlock("banner", "contacto", {
      title: "¿Quieres vender o arrendar tu propiedad?",
      text: "Conversemos y coordinemos una tasación.",
      buttonText: "Solicitar tasación",
    }),
  ],
};

type Raw = Record<string, unknown>;
const obj = (value: unknown): Raw => (value && typeof value === "object" ? (value as Raw) : {});
const list = (value: unknown, max: number) => (Array.isArray(value) ? value.slice(0, max) : []);
const str = (value: unknown, fallback = "", max = 300) => (typeof value === "string" ? value.slice(0, max) : fallback);
const color = (value: unknown, fallback: string) => (/^#[0-9a-f]{6}$/i.test(str(value)) ? str(value) : fallback);

/** Solo rutas propias, anclas, http(s), mailto y tel (nunca "javascript:"). */
export const safeLink = (value: unknown) => {
  const link = str(value, "", 500).trim();
  return /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(link) ? link : "";
};

/** Imagen: URL https, archivo de /public o ruta dentro del bucket site-images. */
const image = (value: unknown) => {
  const path = str(value, "", 500).trim();
  return /^(https:\/\/|\/)?[\w\-./%:?=&]+$/.test(path) && !path.includes("..") ? path : "";
};

/** Limpia cualquier dato antes de guardarlo o mostrarlo, y completa lo que falte. */
export function normalizeContent(input: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  const raw = obj(input);
  const brand = obj(raw.brand);
  const theme = obj(raw.theme);
  const hero = obj(raw.hero);
  const contact = obj(raw.contact);
  const used = new Set<string>();

  const blocks = list(raw.blocks ?? d.blocks, 30).flatMap((value) => {
    const b = obj(value);
    const type = str(b.type) as BlockType;
    const id = str(b.id, "", 40);
    if (!Object.hasOwn(BLOCK_TYPES, type) || !/^[a-z0-9-]+$/i.test(id) || used.has(id)) return [];
    used.add(id);
    return [
      newBlock(type, id, {
        visible: type === "catalogo" || b.visible !== false,
        eyebrow: str(b.eyebrow, "", 80),
        title: str(b.title, "", 150),
        text: str(b.text, "", 1000),
        html: str(b.html, "", 30000),
        image: image(b.image),
        imageRight: b.imageRight === true,
        images: list(b.images, 24).map(image).filter(Boolean),
        typeImages: Object.fromEntries(
          Object.keys(PROPERTY_TYPES).map((t) => [t, image(obj(b.typeImages)[t])]),
        ) as Block["typeImages"],
        items: list(b.items, 12).map((item) => ({ title: str(obj(item).title, "", 100), text: str(obj(item).text, "", 600) })),
        buttonText: str(b.buttonText, "", 60),
        buttonLink: safeLink(b.buttonLink),
        videoUrl: safeLink(b.videoUrl),
        propertyId: UUID_RE.test(str(b.propertyId)) ? str(b.propertyId) : "",
      }),
    ];
  });

  // El buscador depende del catálogo: nunca puede faltar.
  if (!blocks.some((b) => b.type === "catalogo")) blocks.push(d.blocks.find((b) => b.type === "catalogo")!);

  return {
    brand: { name: str(brand.name, d.brand.name, 60).trim() || d.brand.name, logo: image(brand.logo) },
    theme: {
      primary: color(theme.primary, d.theme.primary),
      accent: color(theme.accent, d.theme.accent),
      background: color(theme.background, d.theme.background),
      dark: color(theme.dark, d.theme.dark),
    },
    hero: {
      title: str(hero.title, d.hero.title, 150),
      highlight: str(hero.highlight, d.hero.highlight, 80),
      subtitle: str(hero.subtitle, d.hero.subtitle, 300),
      image: image(hero.image ?? d.hero.image),
      video: image(hero.video),
    },
    menu: list(raw.menu ?? d.menu, 8)
      .map((item) => ({ label: str(obj(item).label, "", 40), href: safeLink(obj(item).href) }))
      .filter((item) => item.label && item.href),
    contact: {
      whatsapp: str(contact.whatsapp, d.contact.whatsapp, 25).replace(/\D/g, ""),
      email: str(contact.email, d.contact.email, 120).trim(),
      instagram: safeLink(contact.instagram ?? d.contact.instagram),
      facebook: safeLink(contact.facebook ?? d.contact.facebook),
    },
    newsletter: str(raw.newsletter, d.newsletter, 200),
    blocks,
  };
}
