import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold">Esta propiedad o página ya no está disponible</h1>
      <Link href="/" className="btn mt-6">
        Ver propiedades
      </Link>
    </div>
  );
}
