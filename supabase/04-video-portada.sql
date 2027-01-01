-- Permite subir videos de portada al bucket del sitio. Ejecutar en Supabase > SQL Editor.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'site-images';
