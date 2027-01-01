import type { Currency } from "./types";

/** Convierte entre CLP y UF con el valor de la UF en pesos. */
export function convert(price: number, from: Currency, to: Currency, uf: number) {
  if (from === to) return price;
  return from === "UF" ? Math.round(price * uf) : Math.round((price / uf) * 100) / 100;
}
