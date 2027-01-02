/** El proxy renueva la marca de actividad al pasar por aquí. */
export function GET() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
