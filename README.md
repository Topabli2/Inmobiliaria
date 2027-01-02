# Inmobiliaria (Next.js + Supabase)

## Puesta en marcha

1. Crea un proyecto en Supabase y ejecuta `supabase/schema.sql` y luego
   `supabase/02-videos.sql` en el SQL Editor.
2. **Obligatorio:** en Authentication, desactiva **Allow new users to sign up** y deja
   desactivado el acceso anónimo. Las políticas permiten escribir a cualquier usuario
   autenticado, y sin este paso cualquiera podría registrarse usando la clave pública,
   aunque la web no tenga `/signup`.
3. En Authentication > Users > Add user crea tus 2 administradores (marca *Auto Confirm User*)
   y usa contraseñas largas y únicas.
4. Copia `.env.example` como `.env.local` y completa los valores.
5. `npm install` y luego `npm run dev`. Sitio en http://localhost:3000, panel en /admin.

## Publicar

En Vercel (u otro hosting de Next.js) define las mismas variables, con
`NEXT_PUBLIC_SITE_URL` igual a tu dominio real. Revisa las condiciones del plan gratuito
si el uso es comercial.

## Cosas a saber

- El filtro de precio compara dentro de una sola moneda (CLP si no se elige).
- El bucket es público: quien tenga la URL exacta de una foto puede verla,
  aunque la propiedad esté pausada.
- `src/proxy.ts` es el middleware (Next.js 16 le cambió el nombre).

## Prueba rápida de seguridad

- Sin sesión, `/admin` debe redirigir a `/admin/login`.
- Una propiedad pausada no debe aparecer en `/` ni abrirse por su link.
- Este intento de registro debe fallar:

```bash
curl -X POST "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/signup" \
  -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"prueba@example.com","password":"una-clave-larga-123"}'
```

## Editor del sitio

Ejecuta también `supabase/03-editor.sql`. Luego entra a `/admin/sitio`: guarda un borrador,
revísalo en "Vista previa" y presiona "Publicar". La vista previa muestra lo último guardado.
Los datos de contacto y el nombre definidos en el editor reemplazan a los de `.env.local`.

## Video de portada y valor de la UF

- Ejecuta `supabase/04-video-portada.sql` para permitir videos en la portada.
- La UF se consulta en mindicador.cl cada hora. Como respaldo puedes definir `UF_VALOR` en `.env.local`.

## Roles y sesiones

- Ejecuta `supabase/05-tipos-y-roles.sql` (con tu correo) para marcar al administrador. Las demás cuentas son agentes.
- La sesión se cierra tras 30 minutos sin actividad o 12 horas desde el ingreso (`src/lib/session-policy.ts`).

## Propietarios y recuperación de contraseña

1. Ejecuta `supabase/06-propietarios.sql` (después del 05).
2. Supabase > Authentication > URL Configuration: agrega `https://TU-DOMINIO/admin/clave` a Redirect URLs.
3. Para enviar correos a los vendedores hay que configurar un SMTP propio en Supabase.
