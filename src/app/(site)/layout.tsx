import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getSession } from "@/lib/auth";
import { getSettings, socialLinks } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [session, settings] = await Promise.all([getSession(), getSettings()]);
  return (
    <>
      <Header user={session ? { name: session.name, role: session.role } : null} logo={settings.logo} phone={settings.phone} social={socialLinks(settings)} />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
