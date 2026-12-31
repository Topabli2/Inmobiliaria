import { SITE_NAME } from "@/lib/format";

/** Isotipo (horizonte y techumbre) + nombre. La primera palabra va en serif grande. */
export default function Logo() {
  const [first, ...rest] = SITE_NAME.split(" ");
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="16" cy="16" r="15" />
        <path d="M7 20 16 9l9 11M4 23h24" />
      </svg>
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-serif text-2xl">{first}</span>
        {rest.length > 0 && <span className="truncate text-[0.6rem] tracking-[0.28em] uppercase">{rest.join(" ")}</span>}
      </span>
    </span>
  );
}
