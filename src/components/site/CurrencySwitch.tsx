"use client";

/** Elige en qué moneda se destacan los precios. No oculta propiedades. */
export default function CurrencySwitch() {
  function choose(currency: string) {
    document.documentElement.dataset.cur = currency;
    try {
      localStorage.setItem("currency", currency);
    } catch {}
  }

  return (
    <div role="group" aria-label="Mostrar precios en" className="flex rounded-full border border-current/30 p-0.5 text-xs font-semibold">
      {["CLP", "UF"].map((currency) => (
        <button key={currency} type="button" data-set-cur={currency} onClick={() => choose(currency)} className="cursor-pointer rounded-full px-2.5 py-1 transition">
          {currency}
        </button>
      ))}
    </div>
  );
}
