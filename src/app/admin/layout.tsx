import Link from "next/link";
import Logo from "@/components/site/Logo";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="shell !max-w-5xl py-3">
          <Link href="/" className="inline-block">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="shell !max-w-5xl py-6">{children}</main>
    </>
  );
}
