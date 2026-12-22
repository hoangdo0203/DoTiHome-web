import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CircleCheck } from "lucide-react";
import { db, schema } from "@/db";
import { getSession } from "@/lib/auth";
import { formatVnd } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.code, code));
  if (!order) notFound();

  // Chỉ người vừa đặt (cookie) hoặc chủ tài khoản mới xem được chi tiết đơn.
  const [store, session, site] = await Promise.all([cookies(), getSession(), getSettings()]);
  const canSee = store.get("dth_last_order")?.value === code || (session && session.uid === order.userId);
  const items = canSee ? await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)) : [];

  return (
    <div className="container-page max-w-3xl py-16">
      <ClearCart />
      <CircleCheck className="size-12 text-ok" aria-hidden />
      <h1 className="mt-4 text-5xl">Cảm ơn bạn, đơn hàng đã được ghi nhận</h1>
      <p className="mt-4 text-lg text-ink-soft">
        Mã đơn <strong className="font-semibold text-ink">{order.code}</strong>. Nhân viên DoTiHome sẽ gọi số {canSee ? order.phone : "bạn đã để lại"} trong
        giờ làm việc để xác nhận và hẹn ngày giao.
      </p>

      {canSee && order.paymentMethod === "bank" && (
        <section aria-labelledby="ck" className="mt-10 rounded-[6px] border-[1.5px] border-moss bg-white p-6">
          <h2 id="ck" className="font-sans text-lg font-semibold">Thông tin chuyển khoản</h2>
          <dl className="mt-4 grid grid-cols-[9rem_1fr] gap-y-2 text-[0.95rem]">
            <dt className="text-ink-soft">Ngân hàng</dt><dd>{site.bankName}</dd>
            <dt className="text-ink-soft">Số tài khoản</dt><dd className="font-semibold">{site.bankAccount}</dd>
            <dt className="text-ink-soft">Chủ tài khoản</dt><dd>{site.bankHolder}</dd>
            <dt className="text-ink-soft">Số tiền</dt><dd className="font-semibold">{formatVnd(order.total)}</dd>
            <dt className="text-ink-soft">Nội dung</dt><dd className="font-semibold">{order.code}</dd>
          </dl>
        </section>
      )}

      {canSee && (
        <section aria-labelledby="ct" className="mt-10">
          <h2 id="ct" className="font-sans text-lg font-semibold">Chi tiết đơn</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3 text-[0.95rem]">
                <span>{i.name}{i.variant && ` (${i.variant})`} × {i.quantity}</span>
                <span className="font-semibold">{formatVnd(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 text-[0.95rem]">
            <div className="flex justify-between"><dt>Giao và lắp đặt</dt><dd>{order.shippingFee ? formatVnd(order.shippingFee) : "Miễn phí"}</dd></div>
            <div className="flex justify-between text-lg font-semibold"><dt>Tổng cộng</dt><dd>{formatVnd(order.total)}</dd></div>
          </dl>
          <p className="mt-6 text-[0.95rem] text-ink-soft">Giao tới: {order.address}</p>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/san-pham" className="btn btn-primary">Tiếp tục mua sắm</Link>
        {session ? (
          <Link href="/tai-khoan" className="btn btn-outline">Xem đơn hàng của tôi</Link>
        ) : (
          <Link href="/dang-ky" className="btn btn-outline">Tạo tài khoản để theo dõi đơn</Link>
        )}
      </div>
    </div>
  );
}
