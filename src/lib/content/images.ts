export const SITE_BUCKET = "site-images";

export function siteImage(path: string) {
  if (!path || path.startsWith("/") || path.startsWith("https://")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${SITE_BUCKET}/${path}`;
}
