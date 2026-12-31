-- Ejecutar completo en Supabase > SQL Editor. Se puede volver a ejecutar sin perder datos.

-- 1. Tabla
create table if not exists public.properties (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 3 and 150),
  description    text not null default '',
  operation      text not null check (operation in ('venta', 'arriendo')),
  property_type  text not null check (property_type in ('casa', 'departamento', 'terreno', 'parcela', 'comercial')),
  status         text not null default 'pausada' check (status in ('publicada', 'pausada', 'vendida')),
  price          numeric(14, 2) not null check (price > 0),
  currency       text not null default 'CLP' check (currency in ('CLP', 'UF')),
  comuna         text not null,
  city_region    text not null default '',
  sector         text not null default '',
  bedrooms       smallint not null default 0 check (bedrooms >= 0),
  bathrooms      smallint not null default 0 check (bathrooms >= 0),
  parking_spots  smallint not null default 0 check (parking_spots >= 0),
  total_m2       numeric(12, 2) check (total_m2 >= 0),
  built_m2       numeric(12, 2) check (built_m2 >= 0),
  images         text[] not null default '{}',  -- rutas en Storage; la primera es la portada
  contact_phone  text check (contact_phone ~ '^[0-9]{8,15}$'),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists properties_listing_idx
  on public.properties (status, operation, property_type, comuna);

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

-- 2. Permisos de la API (RLS decide después qué filas se ven)
grant usage on schema public to anon, authenticated;
revoke all on public.properties from anon, authenticated;
grant select on public.properties to anon;
grant select, insert, update, delete on public.properties to authenticated;

-- 3. RLS de la tabla
alter table public.properties enable row level security;

drop policy if exists "Lectura publica de publicadas" on public.properties;
create policy "Lectura publica de publicadas"
  on public.properties for select
  to anon, authenticated
  using (status = 'publicada');

drop policy if exists "Admin lee todo" on public.properties;
create policy "Admin lee todo"
  on public.properties for select
  to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Admin crea" on public.properties;
create policy "Admin crea"
  on public.properties for insert
  to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin edita" on public.properties;
create policy "Admin edita"
  on public.properties for update
  to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin elimina" on public.properties;
create policy "Admin elimina"
  on public.properties for delete
  to authenticated
  using (auth.role() = 'authenticated');

-- 4. Bucket público de fotos (máx. 5 MB, solo imágenes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-images', 'property-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 5. Políticas de Storage
-- Las fotos se ven por su URL pública sin política de lectura.
-- El select de abajo es solo para que un admin pueda listar y borrar.
drop policy if exists "Admin lista fotos" on storage.objects;
create policy "Admin lista fotos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'property-images' and auth.role() = 'authenticated');

drop policy if exists "Admin sube fotos" on storage.objects;
create policy "Admin sube fotos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'property-images' and auth.role() = 'authenticated');

drop policy if exists "Admin actualiza fotos" on storage.objects;
create policy "Admin actualiza fotos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'property-images' and auth.role() = 'authenticated')
  with check (bucket_id = 'property-images' and auth.role() = 'authenticated');

drop policy if exists "Admin borra fotos" on storage.objects;
create policy "Admin borra fotos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'property-images' and auth.role() = 'authenticated');
