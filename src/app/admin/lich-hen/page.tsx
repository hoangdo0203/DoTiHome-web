import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { BookingStatus } from "@/db/schema";
import { PageTitle, Table } from "@/components/admin/ui";
import { StatusSelect } from "@/components/admin/status-select";
import { updateBookingStatus } from "@/app/actions/admin";
import { formatDate, formatDateTime, formatVndShort } from "@/lib/format";
import { bookingStatusLabel } from "@/lib/status";
import { getService } from "@/lib/services";

export const metadata = { title: "Lịch hẹn tư vấn" };

export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ "trang-thai"?: string }> }) {
  const sp = await searchParams;
  const f = sp["trang-thai"] as BookingStatus | undefined;
  const valid = f && f in bookingStatusLabel ? f : undefined;
  const rows = await db
    .select()
    .from(schema.bookings)
    .where(valid ? eq(schema.bookings.status, valid) : undefined)
    .orderBy(desc(schema.bookings.createdAt))
    .limit(200);

  return (
    <>
      <PageTitle title="Lịch hẹn tư vấn" description="Khách để lại từ trang Đặt lịch. Gọi lại trong vòng một ngày làm việc." />
      <nav aria-label="Lọc theo trạng thái" className="mb-5 flex flex-wrap gap-2">
        {[["", "Tất cả"], ...Object.entries(bookingStatusLabel)].map(([v, l]) => (
          <Link key={v} href={v ? `/admin/lich-hen?trang-thai=${v}` : "/admin/lich-hen"} aria-current={(valid ?? "") === v ? "page" : undefined}
            className="rounded-full border border-line bg-white px-3.5 py-2 text-sm hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper">
            {l}
          </Link>
        ))}
      </nav>
      <Table head={["Khách hàng", "Nhu cầu", "Ước tính", "Ngày muốn khảo sát", "Gửi lúc", "Trạng thái"]} empty={rows.length === 0 && "Chưa có lịch hẹn nào."}>
        {rows.map((b) => (
          <tr key={b.id} className="align-top">
            <td className="px-4 py-3">
              <p className="font-semibold">{b.name}</p>
              <a href={`tel:${b.phone}`} className="link">{b.phone}</a>
              {b.email && <p className="text-ink-soft">{b.email}</p>}
            </td>
            <td className="max-w-xs px-4 py-3">
              <p>{getService(b.service)?.name}, gói {getService(b.service)?.tiers.find((t) => t.id === b.tier)?.name}</p>
              <p className="text-ink-soft">{b.propertyType}, {b.area} {getService(b.service)?.unit}{b.address ? `, ${b.address}` : ""}</p>
              {b.note && <p className="mt-1 text-ink-soft">“{b.note}”</p>}
            </td>
            <td className="px-4 py-3">{b.estimateLow && b.estimateHigh ? `${formatVndShort(b.estimateLow)} đến ${formatVndShort(b.estimateHigh)}` : "Không có"}</td>
            <td className="px-4 py-3">{b.preferredDate ? formatDate(b.preferredDate) : "Chưa chọn"}</td>
            <td className="px-4 py-3 text-ink-soft">{formatDateTime(b.createdAt)}</td>
            <td className="px-4 py-3"><StatusSelect action={updateBookingStatus} id={b.id} value={b.status} options={bookingStatusLabel} label={`Trạng thái lịch hẹn của ${b.name}`} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
