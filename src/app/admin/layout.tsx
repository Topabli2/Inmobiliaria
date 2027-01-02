import Link from "next/link";
import IdleLogout from "@/components/IdleLogout";
import Logo from "@/components/site/Logo";
import { getPublishedContent } from "@/lib/content/get";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const { brand } = await getPublishedContent();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="shell !max-w-5xl py-3">
          <Link href="/" className="inline-block">
            <Logo {...brand} />
          </Link>
        </div>
      </header>
      <main className="shell !max-w-5xl py-6">{children}</main>
      <IdleLogout />
    </>
  );
}
