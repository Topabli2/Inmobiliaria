import { convert } from "@/lib/convert";
import { formatPrice } from "@/lib/format";
import type { Currency } from "@/lib/types";

/**
 * Precio publicado y su equivalente aproximado. Cuál se ve grande lo decide
 * el selector CLP/UF (CSS sobre <html data-cur>).
 */
export default function Price({ price, currency, uf }: { price: number; currency: Currency; uf: number | null }) {
  const other: Currency = currency === "CLP" ? "UF" : "CLP";

  return (
    <span className="price">
      <span data-c={currency} data-own>
        {formatPrice(price, currency)}
      </span>
      {uf && (
        <span data-c={other}>
          ≈ {formatPrice(convert(price, currency, other, uf), other)}
        </span>
      )}
    </span>
  );
}
