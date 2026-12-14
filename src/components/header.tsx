"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./logo";
import { useCart } from "./cart-provider";
import { nav } from "@/lib/site";
import { phoneHref } from "@/lib/phone";
import { SocialLinks, type SocialLink } from "./social-links";

type HeaderUser = { name: string; role: "customer" | "admin" } | null;

export function Header({
  user,
  logo,
  phone,
  social,
}: {
  user: HeaderUser;
  logo: string | null;
  phone: string;
  social: SocialLink[];
}) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- đóng menu khi đổi trang
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
        <a
          href="#noi-dung"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Bỏ qua đến nội dung chính
        </a>
        <div className="container-page flex h-[72px] items-center gap-3 sm:gap-6">
          <Link href="/" aria-label="DoTiHome, về trang chủ" className="min-w-0 shrink">
            <Logo src={logo} />
          </Link>
  
          <nav aria-label="Điều hướng chính" className="hidden flex-1 lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="rounded-full px-4 py-2 text-[0.95rem] font-medium text-ink-soft transition-colors hover:text-ink aria-[current=page]:bg-plaster aria-[current=page]:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
  
          <div className="ml-auto flex shrink-0 items-center sm:gap-1">
            <Link
              href="/dat-lich"
              className="btn btn-primary btn-sm mr-2 hidden md:inline-flex"
            >
              Đặt lịch tư vấn
            </Link>
            <Link
              href="/san-pham"
              className="hidden size-11 place-items-center rounded-full hover:bg-plaster min-[360px]:grid"
              aria-label="Tìm sản phẩm"
            >
              <Search className="size-5" aria-hidden />
            </Link>
            <Link
              href={user ? (user.role === "admin" ? "/admin" : "/tai-khoan") : "/dang-nhap"}
              className="hidden size-11 place-items-center rounded-full hover:bg-plaster sm:grid"
              aria-label={user ? `Tài khoản của ${user.name}` : "Đăng nhập"}
            >
              <User className="size-5" aria-hidden />
            </Link>
            <Link
              href="/gio-hang"
              className="relative grid size-11 place-items-center rounded-full hover:bg-plaster"
              aria-label={`Giỏ hàng, ${ready ? count : 0} sản phẩm`}
            >
              <ShoppingBag className="size-5" aria-hidden />
              {ready && count > 0 && (
                <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-moss px-1 text-[11px] font-bold leading-5 text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-plaster lg:hidden"
              aria-expanded={open}
              aria-controls="menu-di-dong"
              aria-label={open ? "Đóng menu" : "Mở menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu điện thoại nằm ngoài <header>: backdrop-blur của header làm phần tử fixed bên trong bị bó trong header. */}
      {open && (
        <div id="menu-di-dong" className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-paper lg:hidden">
          <nav aria-label="Điều hướng trên di động" className="container-page py-6">
            <ul className="divide-y divide-line border-y border-line">
              {[{ href: "/", label: "Trang chủ" }, ...nav, { href: "/dat-lich", label: "Đặt lịch tư vấn" }].map(
                (item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex min-h-14 items-center font-display text-2xl aria-[current=page]:text-walnut"
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <Link href={user ? "/tai-khoan" : "/dang-nhap"} className="btn btn-outline">
                {user ? "Tài khoản của tôi" : "Đăng nhập / Đăng ký"}
              </Link>
              <a href={phoneHref(phone)} className="btn btn-primary">
                Gọi {phone}
              </a>
            </div>
            <SocialLinks links={social} className="mt-6" />
          </nav>
        </div>
      )}
    </>
  );
}
