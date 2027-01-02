import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { isSiteAdmin } from "@/lib/roles";
import { requireAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administración", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await requireAdmin(); // Segunda barrera además del proxy.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <nav className="mb-6 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin" className="btn-secondary">
            Propiedades
          </Link>
          <Link href="/admin/nueva" className="btn text-sm">
            + Nueva
          </Link>
          {isSiteAdmin(user) && (
            <Link href="/admin/sitio" className="btn-secondary">
              Editor del sitio →
            </Link>
          )}
        </div>
        <form action={signOut}>
          <button className="btn-secondary">Salir</button>
        </form>
      </nav>
      {children}
    </>
  );
}
