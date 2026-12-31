-- Videos para las propiedades. Ejecutar en Supabase > SQL Editor (no borra datos).
alter table public.properties add column if not exists videos text[] not null default '{}';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-videos', 'property-videos', true, 52428800,
        array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin lista videos" on storage.objects;
create policy "Admin lista videos" on storage.objects for select to authenticated
  using (bucket_id = 'property-videos' and auth.role() = 'authenticated');

drop policy if exists "Admin sube videos" on storage.objects;
create policy "Admin sube videos" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-videos' and auth.role() = 'authenticated');

drop policy if exists "Admin borra videos" on storage.objects;
create policy "Admin borra videos" on storage.objects for delete to authenticated
  using (bucket_id = 'property-videos' and auth.role() = 'authenticated');
