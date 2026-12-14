import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { OrderStatus } from "@/db/schema";
import { PageTitle, Table } from "@/components/admin/ui";
import { StatusSelect } from "@/components/admin/status-select";
import { updateOrderStatus } from "@/app/actions/admin";
import { formatDateTime, formatVnd } from "@/lib/format";
import { orderStatusLabel } from "@/lib/status";

export const metadata = { title: "Đơn hàng" };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ "trang-thai"?: string }> }) {
  const sp = await searchParams;
  const filter = sp["trang-thai"] as OrderStatus | undefined;
  const valid = filter && filter in orderStatusLabel ? filter : undefined;
  const orders = await db
    .select()
    .from(schema.orders)
    .where(valid ? eq(schema.orders.status, valid) : undefined)
    .orderBy(desc(schema.orders.createdAt))
    .limit(200);

  return (
    <>
      <PageTitle title="Đơn hàng" description="Gọi khách xác nhận, rồi cập nhật trạng thái khi giao. Hủy đơn sẽ trả hàng về kho." />
      <nav aria-label="Lọc theo trạng thái" className="mb-5 flex flex-wrap gap-2">
        {[["", "Tất cả"], ...Object.entries(orderStatusLabel)].map(([v, l]) => (
          <Link
            key={v}
            href={v ? `/admin/don-hang?trang-thai=${v}` : "/admin/don-hang"}
            aria-current={(valid ?? "") === v ? "page" : undefined}
            className="rounded-full border border-line bg-white px-3.5 py-2 text-sm hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
          >
            {l}
          </Link>
        ))}
      </nav>
      <Table head={["Mã đơn", "Khách hàng", "Ngày đặt", "Thanh toán", "Tổng", "Trạng thái"]} empty={orders.length === 0 && "Không có đơn hàng nào."}>
        {orders.map((o) => (
          <tr key={o.id} className="align-middle">
            <td className="px-4 py-3"><Link href={`/admin/don-hang/${o.id}`} className="link font-semibold">{o.code}</Link></td>
            <td className="px-4 py-3">{o.customerName}<br /><a href={`tel:${o.phone}`} className="text-ink-soft">{o.phone}</a></td>
            <td className="px-4 py-3 text-ink-soft">{formatDateTime(o.createdAt)}</td>
            <td className="px-4 py-3">{o.paymentMethod === "cod" ? "COD" : "Chuyển khoản"}</td>
            <td className="px-4 py-3 font-semibold">{formatVnd(o.total)}</td>
            <td className="px-4 py-3"><StatusSelect action={updateOrderStatus} id={o.id} value={o.status} options={orderStatusLabel} label={`Trạng thái đơn ${o.code}`} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
