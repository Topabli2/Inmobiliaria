import Link from "next/link";
import MoneyInput from "@/components/MoneyInput";
import { formatAmountInput } from "@/lib/money";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES } from "@/lib/types";

export type SearchFilters = Record<"q" | "operacion" | "tipo" | "comuna" | "moneda" | "min" | "max", string>;

function Select({
  name,
  label,
  value,
  options,
  empty,
}: {
  name: string;
  label: string;
  value: string;
  options: Record<string, string>;
  empty?: string;
}) {
  return (
    <label className="label">
      {label}
      <select name={name} defaultValue={value} className="field">
        {empty && <option value="">{empty}</option>}
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Formulario GET: los filtros quedan en la URL y se pueden compartir. */
export default function Filters({ filters, comunas }: { filters: SearchFilters; comunas: string[] }) {
  return (
    // La key vuelve a crear el formulario cuando cambia la URL (p. ej. al limpiar).
    <form
      key={JSON.stringify(filters)}
      action="/"
      className="grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-4"
    >
      <label className="label col-span-2 md:col-span-4">
        Buscar
        <input name="q" defaultValue={filters.q} placeholder="Título, sector o palabra clave" className="field" />
      </label>
      <Select name="operacion" label="Operación" value={filters.operacion} options={OPERATIONS} empty="Todas" />
      <Select name="tipo" label="Tipo" value={filters.tipo} options={PROPERTY_TYPES} empty="Todos" />
      <Select
        name="comuna"
        label="Comuna"
        value={filters.comuna}
        options={Object.fromEntries(comunas.map((c) => [c, c]))}
        empty="Todas"
      />
      <Select name="moneda" label="Moneda" value={filters.moneda} options={CURRENCIES} empty="Todas" />
      <label className="label">
        Precio mínimo
        <MoneyInput
          name="min"
          defaultValue={formatAmountInput(filters.min.replace(".", ","), true)}
          className="field"
        />
      </label>
      <label className="label">
        Precio máximo
        <MoneyInput
          name="max"
          defaultValue={formatAmountInput(filters.max.replace(".", ","), true)}
          className="field"
        />
      </label>
      <div className="col-span-2 flex items-end gap-2">
        <button className="btn flex-1">Buscar</button>
        <Link href="/" className="btn-secondary">
          Limpiar
        </Link>
      </div>
    </form>
  );
}
