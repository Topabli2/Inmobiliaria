"use client";

import { useState } from "react";
import { formatAmountInput } from "@/lib/money";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "type"> & {
  defaultValue?: string;
  decimals?: boolean;
};

/** Muestra los separadores de miles mientras se escribe. */
export default function MoneyInput({ defaultValue = "", decimals = true, ...props }: Props) {
  const [value, setValue] = useState(defaultValue);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    // Mantiene el cursor en su lugar aunque se agreguen o quiten puntos.
    const typed = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/[^\d,]/g, "").length;
    const next = formatAmountInput(input.value, decimals);
    let caret = 0;
    for (let seen = 0; caret < next.length && seen < typed; caret++) if (next[caret] !== ".") seen++;
    setValue(next);
    requestAnimationFrame(() => input.setSelectionRange(caret, caret));
  }

  return <input {...props} type="text" inputMode={decimals ? "decimal" : "numeric"} value={value} onChange={onChange} />;
}
