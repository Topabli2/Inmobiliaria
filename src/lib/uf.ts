export type Uf = { value: number; date: string | null };

/**
 * Valor de la UF del día (mindicador.cl), en caché por 1 hora. Solo servidor.
 * Si la consulta falla usa UF_VALOR de .env.local, y si no existe no se muestra conversión.
 */
export async function getUf(): Promise<Uf | null> {
  try {
    const response = await fetch("https://mindicador.cl/api/uf", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    const data = await response.json();
    const today = new Date().toISOString();
    // La serie puede traer fechas futuras: se toma la más reciente que no pase de hoy.
    const serie = (data.serie as { fecha: string; valor: number }[]) ?? [];
    const row = serie
      .filter((r) => r.fecha.slice(0, 10) <= today.slice(0, 10))
      .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
    if (row && row.valor > 0) return { value: row.valor, date: row.fecha.slice(0, 10) };
  } catch {}
  const manual = Number(process.env.UF_VALOR);
  return manual > 0 ? { value: manual, date: null } : null;
}
