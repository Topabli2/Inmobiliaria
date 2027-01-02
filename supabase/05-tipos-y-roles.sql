-- Varios tipos por propiedad y rol de administrador del sitio.
-- Ejecutar en Supabase > SQL Editor ANTES de subir la nueva versión. No borra datos.

-- 1. Varios tipos por propiedad
alter table public.properties add column if not exists property_types text[] not null default '{}';
update public.properties set property_types = array[property_type]
  where property_types = '{}' and property_type is not null;
alter table public.properties alter column property_type drop not null;  -- columna antigua, ya no se usa
alter table public.properties drop constraint if exists properties_types_valid;
alter table public.properties add constraint properties_types_valid
  check (property_types <@ array['casa', 'departamento', 'terreno', 'parcela', 'comercial']);

-- 2. Rol: el administrador del sitio lleva role=admin en app_metadata.
--    El propio usuario no puede modificar ese campo. Los demás son agentes.
create or replace function public.is_site_admin()
returns boolean
language sql stable
set search_path = ''
as $$ select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin' $$;

-- Contenido del sitio: solo el administrador
drop policy if exists "Admin gestiona contenido" on public.site_content;
create policy "Admin gestiona contenido" on public.site_content for all to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

-- Archivos del sitio: solo el administrador
drop policy if exists "Admin lista imagenes del sitio" on storage.objects;
create policy "Admin lista imagenes del sitio" on storage.objects for select to authenticated
  using (bucket_id = 'site-images' and public.is_site_admin());

drop policy if exists "Admin sube imagenes del sitio" on storage.objects;
create policy "Admin sube imagenes del sitio" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and public.is_site_admin());

-- 3. IMPORTANTE: cambia el correo por el TUYO y ejecuta. Luego cierra sesión y vuelve a entrar.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'TU_CORREO@ejemplo.com';

-- Comprobación: debe aparecer tu correo con el rol admin.
select email, raw_app_meta_data ->> 'role' as rol from auth.users;
