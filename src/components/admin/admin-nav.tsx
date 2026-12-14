"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, FileText, Gauge, House, Images, Package, Palette, ShoppingCart, Users } from "lucide-react";

const items = [
  { href: "/admin", label: "Tổng quan", icon: Gauge, exact: true },
  { href: "/admin/don-hang", label: "Đơn hàng", icon: ShoppingCart },
  { href: "/admin/lich-hen", label: "Lịch hẹn tư vấn", icon: CalendarCheck },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: Package },
  { href: "/admin/du-an", label: "Dự án", icon: Images },
  { href: "/admin/bai-viet", label: "Bài viết", icon: FileText },
  { href: "/admin/khach-hang", label: "Khách hàng", icon: Users },
  { href: "/admin/trang-chu", label: "Trang chủ", icon: House },
  { href: "/admin/thuong-hieu", label: "Thương hiệu", icon: Palette },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quản trị" className="relative overflow-x-auto px-3 pb-3 lg:pb-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-[0.95rem] text-paper/75 hover:bg-white/5 hover:text-paper aria-[current=page]:bg-paper aria-[current=page]:text-ink"
              >
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
