-- Cada propiedad pertenece a quien la creó. Ejecutar DESPUÉS de 05-tipos-y-roles.sql.
-- No borra datos y se puede volver a ejecutar.

-- 1. Dueño. Las propiedades antiguas quedan sin dueño: solo las gestiona el administrador.
alter table public.properties add column if not exists created_by uuid references auth.users (id) on delete set null;
alter table public.properties alter column created_by set default auth.uid();

-- 2. Crear: a nombre propio. Editar y eliminar: el dueño o el administrador.
drop policy if exists "Admin crea" on public.properties;
create policy "Admin crea" on public.properties for insert to authenticated
  with check (created_by = auth.uid() or public.is_site_admin());

drop policy if exists "Admin edita" on public.properties;
create policy "Admin edita" on public.properties for update to authenticated
  using (created_by = auth.uid() or public.is_site_admin())
  with check (created_by = auth.uid() or public.is_site_admin());

drop policy if exists "Admin elimina" on public.properties;
create policy "Admin elimina" on public.properties for delete to authenticated
  using (created_by = auth.uid() or public.is_site_admin());

-- 3. Fotos y videos: nadie puede tocar la carpeta de una propiedad ajena.
--    (Una carpeta sin propiedad es una que se está creando.)
create or replace function public.can_manage_folder(path text)
returns boolean
language sql stable
set search_path = ''
as $$
  select public.is_site_admin() or not exists (
    select 1 from public.properties p
    where p.id::text = split_part(path, '/', 1) and p.created_by is distinct from auth.uid()
  )
$$;

drop policy if exists "Admin sube fotos" on storage.objects;
create policy "Admin sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-images' and public.can_manage_folder(name));
drop policy if exists "Admin actualiza fotos" on storage.objects;
create policy "Admin actualiza fotos" on storage.objects for update to authenticated
  using (bucket_id = 'property-images' and public.can_manage_folder(name))
  with check (bucket_id = 'property-images' and public.can_manage_folder(name));
drop policy if exists "Admin borra fotos" on storage.objects;
create policy "Admin borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'property-images' and public.can_manage_folder(name));

drop policy if exists "Admin sube videos" on storage.objects;
create policy "Admin sube videos" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-videos' and public.can_manage_folder(name));
drop policy if exists "Admin borra videos" on storage.objects;
create policy "Admin borra videos" on storage.objects for delete to authenticated
  using (bucket_id = 'property-videos' and public.can_manage_folder(name));
