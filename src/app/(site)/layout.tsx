import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getSession } from "@/lib/auth";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <>
      <Header user={session ? { name: session.name, role: session.role } : null} />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
