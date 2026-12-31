import { Banknote, Coins, House, KeyRound, MapPin, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import MoneyInput from "@/components/MoneyInput";
import { formatAmountInput } from "@/lib/money";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES } from "@/lib/types";

export type SearchFilters = Record<"q" | "operacion" | "tipo" | "comuna" | "moneda" | "min" | "max", string>;

const control =
  "w-full min-w-0 bg-transparent text-base font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70 lg:text-sm";

function Cell({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-line bg-white px-4 py-3 focus-within:border-forest lg:rounded-none lg:border-0 lg:bg-transparent lg:focus-within:bg-white">
      <span className="flex items-center gap-1.5 text-[0.65rem] font-semibold tracking-[0.18em] text-muted uppercase">
        <Icon className="h-3.5 w-3.5 text-bronze" strokeWidth={1.75} />
        {label}
      </span>
      {children}
    </label>
  );
}

const options = (map: Record<string, string>) =>
  Object.entries(map).map(([key, text]) => (
    <option key={key} value={key}>
      {text}
    </option>
  ));

/** Formulario GET: mismos nombres de parámetros de siempre, los filtros quedan en la URL. */
export default function Filters({ filters, comunas }: { filters: SearchFilters; comunas: string[] }) {
  const amount = (value: string) => formatAmountInput(value.replace(".", ","), true);

  return (
    // La key vuelve a crear el formulario cuando cambia la URL (p. ej. al limpiar).
    <form key={JSON.stringify(filters)} action="/#propiedades" className="flex flex-col gap-3 lg:gap-0">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-line">
        <Cell icon={KeyRound} label="Operación">
          <select name="operacion" defaultValue={filters.operacion} className={control}>
            <option value="">Todas</option>
            {options(OPERATIONS)}
          </select>
        </Cell>
        <Cell icon={House} label="Tipo">
          <select name="tipo" defaultValue={filters.tipo} className={control}>
            <option value="">Todos</option>
            {options(PROPERTY_TYPES)}
          </select>
        </Cell>
        <Cell icon={MapPin} label="Comuna">
          <select name="comuna" defaultValue={filters.comuna} className={control}>
            <option value="">Todas</option>
            {comunas.map((comuna) => (
              <option key={comuna}>{comuna}</option>
            ))}
          </select>
        </Cell>
        <Cell icon={Coins} label="Moneda">
          <select name="moneda" defaultValue={filters.moneda} className={control}>
            <option value="">Todas</option>
            {options(CURRENCIES)}
          </select>
        </Cell>
        <Cell icon={Banknote} label="Mínimo">
          <MoneyInput name="min" placeholder="Sin mínimo" defaultValue={amount(filters.min)} className={control} />
        </Cell>
        <Cell icon={Banknote} label="Máximo">
          <MoneyInput name="max" placeholder="Sin máximo" defaultValue={amount(filters.max)} className={control} />
        </Cell>
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:border-t lg:border-line lg:pt-3">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input name="q" aria-label="Palabra clave" defaultValue={filters.q} placeholder="Título, sector o palabra clave" className={control} />
        </label>
        <div className="flex items-center gap-2">
          <Link href="/#propiedades" className="btn-secondary !py-2.5">
            Limpiar
          </Link>
          <button className="btn flex-1 lg:!px-10">Buscar</button>
        </div>
      </div>
    </form>
  );
}
