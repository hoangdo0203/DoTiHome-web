import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getSession } from "@/lib/auth";
import { FloatingContact } from "@/components/floating-contact";
import { getSettings, phoneHref, socialLinks } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [session, settings] = await Promise.all([getSession(), getSettings()]);
  const social = socialLinks(settings);
  return (
    <>
      <Header user={session ? { name: session.name, role: session.role } : null} logo={settings.logo} phone={settings.phone} social={social} />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingContact links={social} phone={settings.phone} phoneHref={phoneHref(settings.phone)} />
    </>
  );
}
