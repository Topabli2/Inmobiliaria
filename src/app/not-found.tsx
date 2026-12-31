import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-32 text-center">
      <h1 className="font-serif text-4xl">Esta propiedad o página ya no está disponible</h1>
      <Link href="/" className="btn mt-6">
        Ver propiedades
      </Link>
    </div>
  );
}
