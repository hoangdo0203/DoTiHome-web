import Link from "next/link";
import { and, count, desc, eq, gte, lte, ne, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { PageTitle, Panel } from "@/components/admin/ui";
import { formatDateTime, formatVnd } from "@/lib/format";
import { bookingStatusLabel, bookingStatusTone, orderStatusLabel, orderStatusTone, StatusPill } from "@/lib/status";
import { getService } from "@/lib/services";

export default async function AdminHome() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const { orders, bookings, products } = schema;

  const [[revenue], [pending], [newBookings], lowStock, recentOrders, recentBookings] = await Promise.all([
    db.select({ total: sum(orders.total), n: count() }).from(orders).where(and(ne(orders.status, "cancelled"), gte(orders.createdAt, monthStart))),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "pending")),
    db.select({ n: count() }).from(bookings).where(eq(bookings.status, "new")),
    db.select().from(products).where(and(eq(products.active, true), lte(products.stock, 3))).orderBy(products.stock).limit(6),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db.select().from(bookings).orderBy(desc(bookings.createdAt)).limit(6),
  ]);

  const stats = [
    { label: "Doanh thu tháng này", value: formatVnd(Number(revenue.total ?? 0)), note: `${revenue.n} đơn, không tính đơn hủy`, href: "/admin/don-hang" },
    { label: "Đơn chờ xác nhận", value: String(pending.n), note: "Gọi khách để xác nhận", href: "/admin/don-hang?trang-thai=pending" },
    { label: "Lịch hẹn mới", value: String(newBookings.n), note: "Chưa liên hệ", href: "/admin/lich-hen?trang-thai=new" },
    { label: "Sắp hết hàng", value: String(lowStock.length), note: "Còn 3 sản phẩm trở xuống", href: "/admin/san-pham" },
  ];

  return (
    <>
      <PageTitle title="Tổng quan" description={`Cập nhật lúc ${formatDateTime(now)}`} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block rounded-[6px] border border-line bg-white p-5 hover:border-ink">
              <p className="text-sm text-ink-soft">{s.label}</p>
              <p className="mt-2 text-3xl font-semibold">{s.value}</p>
              <p className="mt-1 text-sm text-ink-soft">{s.note}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-sans text-lg font-semibold">Đơn hàng mới</h2>
            <Link href="/admin/don-hang" className="link text-sm font-semibold">Tất cả đơn</Link>
          </div>
          <ul className="divide-y divide-line">
            {recentOrders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/don-hang/${o.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-paper">
                  <span>
                    <span className="block font-semibold">{o.code} <span className="font-normal text-ink-soft">{o.customerName}</span></span>
                    <span className="text-sm text-ink-soft">{formatDateTime(o.createdAt)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold">{formatVnd(o.total)}</span>
                    <StatusPill label={orderStatusLabel[o.status]} tone={orderStatusTone[o.status]} />
                  </span>
                </Link>
              </li>
            ))}
            {recentOrders.length === 0 && <li className="px-5 py-8 text-center text-ink-soft">Chưa có đơn hàng.</li>}
          </ul>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-sans text-lg font-semibold">Lịch hẹn tư vấn</h2>
            <Link href="/admin/lich-hen" className="link text-sm font-semibold">Tất cả lịch hẹn</Link>
          </div>
          <ul className="divide-y divide-line">
            {recentBookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <span>
                  <span className="block font-semibold">{b.name} <a href={`tel:${b.phone}`} className="font-normal text-ink-soft underline underline-offset-2">{b.phone}</a></span>
                  <span className="text-sm text-ink-soft">{getService(b.service)?.name}, {b.area} m², {formatDateTime(b.createdAt)}</span>
                </span>
                <StatusPill label={bookingStatusLabel[b.status]} tone={bookingStatusTone[b.status]} />
              </li>
            ))}
            {recentBookings.length === 0 && <li className="px-5 py-8 text-center text-ink-soft">Chưa có lịch hẹn.</li>}
          </ul>
        </Panel>
      </div>

      {lowStock.length > 0 && (
        <Panel className="mt-6">
          <h2 className="border-b border-line px-5 py-4 font-sans text-lg font-semibold">Sắp hết hàng</h2>
          <ul className="divide-y divide-line">
            {lowStock.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/san-pham/${p.id}`} className="flex justify-between px-5 py-3 hover:bg-paper">
                  <span>{p.name}</span>
                  <span className={p.stock === 0 ? "font-semibold text-danger" : "font-semibold"}>Còn {p.stock}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
