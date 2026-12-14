import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { LogoMark } from "@/components/logo";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: { default: "Quản trị", template: "%s | Quản trị DoTiHome" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col bg-[#f1efe9] lg:flex-row">
      <aside className="border-b border-line bg-ink text-paper lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <span className="font-display text-xl font-semibold">Quản trị</span>
          </Link>
          <Link href="/" className="text-sm text-paper/70 underline underline-offset-4 hover:text-paper lg:hidden">Xem website</Link>
        </div>
        <AdminNav />
        <div className="hidden px-5 pt-8 text-sm lg:block">
          <p className="text-paper/60">Đăng nhập với</p>
          <p className="truncate font-semibold">{admin.email}</p>
          <div className="mt-4 flex flex-col items-start gap-2">
            <Link href="/" className="underline underline-offset-4 hover:text-oak">Xem website</Link>
            <form action={logout}>
              <button type="submit" className="cursor-pointer underline underline-offset-4 hover:text-oak">Đăng xuất</button>
            </form>
          </div>
        </div>
      </aside>
      <main id="noi-dung" className="min-w-0 flex-1 px-5 py-8 lg:px-10">{children}</main>
    </div>
  );
}
