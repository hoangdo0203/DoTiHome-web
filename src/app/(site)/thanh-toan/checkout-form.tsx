"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { Banknote, Truck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { variantLabel } from "@/lib/variants";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { placeOrder } from "@/app/actions/order";
import { initialFormState } from "@/lib/validation";
import { formatVnd } from "@/lib/format";
import { site } from "@/lib/site";

type Defaults = { name: string; phone: string; email: string; address: string };

export function CheckoutForm({ defaults }: { defaults: Defaults }) {
  const { items, ready, subtotal } = useCart();
  const [state, action] = useActionState(placeOrder, initialFormState);
  const v = state.values;
  const e = state.errors ?? {};

  if (!ready) return <div className="mt-10 h-60 animate-pulse rounded-[6px] bg-plaster" />;
  if (items.length === 0) {
    return (
      <div className="mt-10">
        <p>Giỏ hàng đang trống nên chưa thể đặt hàng.</p>
        <Link href="/san-pham" className="btn btn-primary mt-6">Xem sản phẩm</Link>
      </div>
    );
  }

  const shipping = subtotal >= site.shipping.freeFrom ? 0 : site.shipping.fee;
  const payment = v?.paymentMethod || "cod";

  return (
    <form action={action} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty, color: i.color, size: i.size })))} />
      <div className="space-y-10">
        <fieldset className="space-y-5">
          <legend className="font-display text-2xl">Người nhận</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="field-label">Họ và tên</label>
              <input id="customerName" name="customerName" autoComplete="name" required className="field"
                defaultValue={v?.customerName ?? defaults.name}
                aria-invalid={!!e.customerName} aria-describedby={e.customerName ? "customerName-err" : undefined} />
              <FieldError id="customerName-err" errors={e.customerName} />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">Số điện thoại</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className="field"
                defaultValue={v?.phone ?? defaults.phone}
                aria-invalid={!!e.phone} aria-describedby={e.phone ? "phone-err" : "phone-help"} />
              {e.phone ? <FieldError id="phone-err" errors={e.phone} /> : <p id="phone-help" className="field-help">Để nhân viên gọi xác nhận đơn.</p>}
            </div>
          </div>
          <div>
            <label htmlFor="email" className="field-label">Email <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
            <input id="email" name="email" type="email" autoComplete="email" className="field"
              defaultValue={v?.email ?? defaults.email}
              aria-invalid={!!e.email} aria-describedby={e.email ? "email-err" : undefined} />
            <FieldError id="email-err" errors={e.email} />
          </div>
          <div>
            <label htmlFor="address" className="field-label">Địa chỉ giao hàng</label>
            <textarea id="address" name="address" autoComplete="street-address" required rows={3} className="field"
              defaultValue={v?.address ?? defaults.address}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              aria-invalid={!!e.address} aria-describedby={e.address ? "address-err" : undefined} />
            <FieldError id="address-err" errors={e.address} />
          </div>
          <div>
            <label htmlFor="note" className="field-label">Ghi chú <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
            <textarea id="note" name="note" rows={2} className="field" defaultValue={v?.note ?? ""}
              placeholder="Ví dụ: giao sau 18h, chung cư có thang máy" />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-2xl">Thanh toán</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { value: "cod", icon: Truck, title: "Thanh toán khi nhận hàng", body: "Trả tiền mặt hoặc chuyển khoản cho nhân viên giao hàng." },
              { value: "bank", icon: Banknote, title: "Chuyển khoản trước", body: "Thông tin tài khoản hiện sau khi đặt hàng." },
            ].map(({ value, icon: Icon, title, body }) => (
              <label key={value} className="flex cursor-pointer gap-3 rounded-[6px] border-[1.5px] border-line bg-white p-4 has-[:checked]:border-moss has-[:checked]:bg-moss/5">
                <input type="radio" name="paymentMethod" value={value} defaultChecked={payment === value} className="mt-1 size-4 accent-moss" />
                <span>
                  <span className="flex items-center gap-2 font-semibold"><Icon className="size-4 text-walnut" aria-hidden />{title}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{body}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id="pay-err" errors={e.paymentMethod} />
        </fieldset>
      </div>

      <aside aria-label="Đơn hàng của bạn" className="h-fit rounded-[6px] border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="font-sans text-lg font-semibold">Đơn hàng ({items.reduce((s, i) => s + i.qty, 0)} sản phẩm)</h2>
        <ul className="mt-4 max-h-80 space-y-4 overflow-y-auto pr-1">
          {items.map((i) => (
            <li key={i.key} className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-[4px] bg-plaster">
                {i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{i.name}</p>
                {(i.color || i.size) && <p>{variantLabel(i.color, i.size)}</p>}
                <p className="text-ink-soft">Số lượng {i.qty}</p>
              </div>
              <p className="text-sm font-semibold">{formatVnd(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[0.95rem]">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Giao và lắp đặt</dt><dd>{shipping ? formatVnd(shipping) : "Miễn phí"}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Tổng cộng</dt><dd>{formatVnd(subtotal + shipping)}</dd></div>
        </dl>
        <div className="mt-6 space-y-4">
          <FormMessage state={state} />
          <SubmitButton pendingText="Đang đặt hàng…" className="btn btn-primary w-full">Đặt hàng</SubmitButton>
          <p className="text-center text-xs text-ink-soft">Giá cuối cùng được kiểm tra lại theo kho khi bạn đặt hàng.</p>
        </div>
      </aside>
    </form>
  );
}
