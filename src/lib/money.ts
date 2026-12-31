/** Formato chileno: punto para miles, coma para decimales. */
export function formatAmountInput(raw: string, decimals: boolean) {
  const clean = raw.replace(decimals ? /[^\d,]/g : /\D/g, "");
  const [whole, ...rest] = clean.split(",");
  const grouped = whole.replace(/^0+(?=\d)/, "").slice(0, 12).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return rest.length ? `${grouped || "0"},${rest.join("").slice(0, 2)}` : grouped;
}

/** "300.000.000" -> 300000000 ; "4.500,5" -> 4500.5 */
export const parseAmount = (text: string) => Number(text.replace(/\./g, "").replace(",", "."));
