-- Editor del sitio. Ejecutar en Supabase > SQL Editor (no borra datos).
-- Dos filas: 'published' (la ve el público) y 'draft' (solo administradores).
create table if not exists public.site_content (
  id         text primary key check (id in ('draft', 'published')),
  content    jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;

alter table public.site_content enable row level security;

drop policy if exists "Publico lee lo publicado" on public.site_content;
create policy "Publico lee lo publicado" on public.site_content for select to anon, authenticated
  using (id = 'published');

drop policy if exists "Admin gestiona contenido" on public.site_content;
create policy "Admin gestiona contenido" on public.site_content for all to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin lista imagenes del sitio" on storage.objects;
create policy "Admin lista imagenes del sitio" on storage.objects for select to authenticated
  using (bucket_id = 'site-images' and auth.role() = 'authenticated');

drop policy if exists "Admin sube imagenes del sitio" on storage.objects;
create policy "Admin sube imagenes del sitio" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and auth.role() = 'authenticated');
