import { notFound, redirect } from "next/navigation";
import PropertyForm from "@/components/PropertyForm";
import { canManage } from "@/lib/roles";
import { requireAdmin } from "@/lib/supabase/server";
import { UUID_RE, type Property } from "@/lib/types";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!canManage(user, data)) redirect("/admin");

  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">Editar propiedad</h1>
      <PropertyForm property={data as Property} />
    </>
  );
}
