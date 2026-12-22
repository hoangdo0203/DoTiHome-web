"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatVnd } from "@/lib/format";
import { site } from "@/lib/site";
import { variantLabel } from "@/lib/variants";

export function CartView() {
  const { items, ready, subtotal, setQty, remove } = useCart();

  if (!ready) return <div className="mt-10 h-40 animate-pulse rounded-[6px] bg-plaster" aria-label="Đang tải giỏ hàng" />;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-[6px] border border-line bg-white px-6 py-16 text-center">
        <p className="font-display text-3xl">Giỏ hàng đang trống</p>
        <p className="mx-auto mt-2 max-w-md text-ink-soft">Xem các món đồ gỗ đang có sẵn, hoặc đặt lịch nếu bạn cần làm nội thất cả căn nhà.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/san-pham" className="btn btn-primary">Xem sản phẩm</Link>
          <Link href="/dat-lich" className="btn btn-outline">Đặt lịch tư vấn</Link>
        </div>
      </div>
    );
  }

  const shipping = subtotal >= site.shipping.freeFrom ? 0 : site.shipping.fee;
  const missing = site.shipping.freeFrom - subtotal;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.key} className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[120px_1fr_auto] sm:items-center">
            <Link href={`/san-pham/${item.slug}`} className="relative aspect-square overflow-hidden rounded-[6px] bg-plaster">
              {item.image && <Image src={item.image} alt="" fill sizes="120px" className="object-cover" />}
            </Link>
            <div>
              <Link href={`/san-pham/${item.slug}`} className="font-semibold hover:text-walnut">{item.name}</Link>
              {(item.color || item.size) && <p className="mt-0.5 text-sm">{variantLabel(item.color, item.size)}</p>}
              <p className="mt-1 text-sm text-ink-soft">{formatVnd(item.price)} / sản phẩm</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-full border-[1.5px] border-line bg-white" role="group" aria-label={`Số lượng ${item.name}`}>
                  <button type="button" onClick={() => setQty(item.key, item.qty - 1)} disabled={item.qty <= 1} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-plaster disabled:opacity-40" aria-label="Giảm">
                    <Minus className="size-4" aria-hidden />
                  </button>
                  <output className="w-7 text-center font-semibold">{item.qty}</output>
                  <button type="button" onClick={() => setQty(item.key, item.qty + 1)} disabled={item.qty >= item.stock} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-plaster disabled:opacity-40" aria-label="Tăng">
                    <Plus className="size-4" aria-hidden />
                  </button>
                </div>
                <button type="button" onClick={() => remove(item.key)} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-2 text-sm text-ink-soft hover:text-danger">
                  <Trash2 className="size-4" aria-hidden />
                  Xóa
                </button>
              </div>
            </div>
            <p className="col-start-2 font-semibold sm:col-start-3 sm:text-right">{formatVnd(item.price * item.qty)}</p>
          </li>
        ))}
      </ul>

      <aside aria-label="Tóm tắt đơn hàng" className="h-fit rounded-[6px] border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="font-sans text-lg font-semibold">Tóm tắt</h2>
        <dl className="mt-4 space-y-2 text-[0.95rem]">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Giao và lắp đặt</dt><dd>{shipping ? formatVnd(shipping) : "Miễn phí"}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Tổng cộng</dt><dd>{formatVnd(subtotal + shipping)}</dd></div>
        </dl>
        {missing > 0 && (
          <p className="mt-4 rounded-[4px] bg-plaster px-3 py-2 text-sm">
            Mua thêm {formatVnd(missing)} để được giao và lắp đặt miễn phí trong nội thành.
          </p>
        )}
        <Link href="/thanh-toan" className="btn btn-primary mt-6 w-full">Tiến hành đặt hàng</Link>
        <Link href="/san-pham" className="link mt-4 block text-center text-sm font-semibold">Tiếp tục mua sắm</Link>
      </aside>
    </div>
  );
}
