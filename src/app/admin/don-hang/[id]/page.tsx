import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Panel } from "@/components/admin/ui";
import { StatusSelect } from "@/components/admin/status-select";
import { updateOrderStatus } from "@/app/actions/admin";
import { formatDateTime, formatVnd } from "@/lib/format";
import { orderStatusLabel } from "@/lib/status";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!id) notFound();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id));
  if (!order) notFound();
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));

  return (
    <>
      <Link href="/admin/don-hang" className="link text-sm">Tất cả đơn hàng</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Đơn {order.code}</h1>
          <p className="mt-1 text-ink-soft">Đặt lúc {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="w-56">
          <StatusSelect action={updateOrderStatus} id={order.id} value={order.status} options={orderStatusLabel} label="Trạng thái đơn" />
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel>
          <ul className="divide-y divide-line">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 px-5 py-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-[4px] bg-plaster">
                  {i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{i.name}</p>
                  {i.variant && <p className="text-sm">{i.variant}</p>}
                  <p className="text-sm text-ink-soft">{formatVnd(i.price)} × {i.quantity}</p>
                </div>
                <p className="font-semibold">{formatVnd(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-line px-5 py-4">
            <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Giao và lắp đặt</dt><dd>{order.shippingFee ? formatVnd(order.shippingFee) : "Miễn phí"}</dd></div>
            <div className="flex justify-between text-lg font-semibold"><dt>Tổng cộng</dt><dd>{formatVnd(order.total)}</dd></div>
          </dl>
        </Panel>
        <Panel className="h-fit p-5">
          <h2 className="font-sans text-lg font-semibold">Khách hàng</h2>
          <dl className="mt-3 space-y-3 text-[0.95rem]">
            <div><dt className="text-sm text-ink-soft">Họ tên</dt><dd className="font-semibold">{order.customerName}</dd></div>
            <div><dt className="text-sm text-ink-soft">Điện thoại</dt><dd><a href={`tel:${order.phone}`} className="link font-semibold">{order.phone}</a></dd></div>
            {order.email && <div><dt className="text-sm text-ink-soft">Email</dt><dd><a href={`mailto:${order.email}`} className="link">{order.email}</a></dd></div>}
            <div><dt className="text-sm text-ink-soft">Địa chỉ</dt><dd>{order.address}</dd></div>
            <div><dt className="text-sm text-ink-soft">Thanh toán</dt><dd>{order.paymentMethod === "cod" ? "Khi nhận hàng (COD)" : `Chuyển khoản, nội dung ${order.code}`}</dd></div>
            {order.note && <div><dt className="text-sm text-ink-soft">Ghi chú</dt><dd>{order.note}</dd></div>}
            <div><dt className="text-sm text-ink-soft">Tài khoản</dt><dd>{order.userId ? "Khách có tài khoản" : "Khách vãng lai"}</dd></div>
          </dl>
        </Panel>
      </div>
    </>
  );
}
