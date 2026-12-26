import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { toggleWishlist } from "@/app/actions/wishlist";
import { ProfileForm } from "./profile-form";
import { formatDate, formatVnd } from "@/lib/format";
import { orderStatusLabel, orderStatusTone, StatusPill } from "@/lib/status";
import { Price } from "@/components/price";

export const metadata: Metadata = { title: "Tài khoản của tôi", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/tai-khoan");
  const [orders, saved] = await Promise.all([
    db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)),
    db
      .select({ product: schema.products })
      .from(schema.wishlist)
      .innerJoin(schema.products, eq(schema.wishlist.productId, schema.products.id))
      .where(eq(schema.wishlist.userId, user.id))
      .orderBy(desc(schema.wishlist.createdAt)),
  ]);
  const items = orders.length
    ? await db.select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, orders.map((o) => o.id)))
    : [];

  return (
    <div className="container-page py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl">Xin chào, {user.name}</h1>
          <p className="mt-2 text-ink-soft">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {user.role === "admin" && <Link href="/admin" className="btn btn-primary btn-sm">Vào trang quản trị</Link>}
          <form action={logout}>
            <button type="submit" className="btn btn-outline btn-sm">Đăng xuất</button>
          </form>
        </div>
      </div>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_360px]">
        <div className="space-y-14">
          <section aria-labelledby="don-hang">
            <h2 id="don-hang" className="text-3xl">Đơn hàng</h2>
            {orders.length === 0 ? (
              <div className="mt-5 rounded-[6px] border border-line bg-white p-8">
                <p>Bạn chưa có đơn hàng nào.</p>
                <Link href="/san-pham" className="btn btn-primary btn-sm mt-4">Xem sản phẩm</Link>
              </div>
            ) : (
              <ul className="mt-5 space-y-4">
                {orders.map((o) => (
                  <li key={o.id} className="rounded-[6px] border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-semibold">Đơn {o.code}</p>
                      <StatusPill label={orderStatusLabel[o.status]} tone={orderStatusTone[o.status]} />
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">Đặt ngày {formatDate(o.createdAt)}, {o.paymentMethod === "cod" ? "thanh toán khi nhận hàng" : "chuyển khoản"}</p>
                    <ul className="mt-3 space-y-1 text-[0.95rem]">
                      {items.filter((i) => i.orderId === o.id).map((i) => (
                        <li key={i.id}>{i.name}{i.variant && ` (${i.variant})`} × {i.quantity}</li>
                      ))}
                    </ul>
                    <p className="mt-3 border-t border-line pt-3 font-semibold">Tổng {formatVnd(o.total)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="yeu-thich">
            <h2 id="yeu-thich" className="text-3xl">Sản phẩm yêu thích</h2>
            {saved.length === 0 ? (
              <p className="mt-5 text-ink-soft">Bấm biểu tượng trái tim ở trang sản phẩm để lưu lại đây.</p>
            ) : (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {saved.map(({ product: p }) => (
                  <li key={p.id} className="flex gap-4 rounded-[6px] border border-line bg-white p-3">
                    <Link href={`/san-pham/${p.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-[4px] bg-plaster">
                      {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="96px" className="object-cover" />}
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <Link href={`/san-pham/${p.slug}`} className="font-semibold hover:text-walnut">{p.name}</Link>
                      <div className="mt-1 text-sm"><Price price={p.price} salePrice={p.salePrice} contact={p.contactPrice} /></div>
                      <form action={toggleWishlist} className="mt-auto">
                        <input type="hidden" name="productId" value={p.id} />
                        <input type="hidden" name="back" value="/tai-khoan" />
                        <button type="submit" className="min-h-11 cursor-pointer text-sm text-ink-soft underline underline-offset-4 hover:text-danger">Bỏ yêu thích</button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section aria-labelledby="thong-tin" className="h-fit rounded-[6px] border border-line bg-white p-6">
          <h2 id="thong-tin" className="font-sans text-lg font-semibold">Thông tin giao hàng</h2>
          <p className="mt-1 text-sm text-ink-soft">Dùng để điền sẵn khi đặt hàng.</p>
          <ProfileForm defaults={{ name: user.name, phone: user.phone ?? "", address: user.address ?? "" }} />
        </section>
      </div>
    </div>
  );
}
