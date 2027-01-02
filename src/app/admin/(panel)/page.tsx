import AdminRowActions from "@/components/AdminRowActions";
import { formatPrice, imageUrl } from "@/lib/format";
import { canManage } from "@/lib/roles";
import { requireAdmin } from "@/lib/supabase/server";
import { OPERATIONS, type Property } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("properties").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const properties = data as Property[];
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (properties.length === 0) {
    return <p className="py-16 text-center text-muted">Aún no hay propiedades. Crea la primera con “+ Nueva”.</p>;
  }

  return (
    <ul className="space-y-3">
      {properties.map((p) => (
        <li key={p.id} className="rounded-2xl border border-line bg-surface p-3 md:flex md:items-center md:gap-4">
          <div className="flex min-w-0 flex-1 gap-3">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-line">
              {p.images[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(p.images[0])} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{p.title}</p>
              <p className="text-sm text-muted">
                {OPERATIONS[p.operation]} · {p.comuna} · {formatPrice(p.price, p.currency)}
              </p>
            </div>
          </div>
          {canManage(user, p) ? (
            <AdminRowActions id={p.id} title={p.title} status={p.status} />
          ) : (
            <p className="mt-3 text-sm text-muted md:mt-0">De otro usuario · solo lectura</p>
          )}
        </li>
      ))}
    </ul>
  );
}
