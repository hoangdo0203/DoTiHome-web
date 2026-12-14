import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Đặt hàng", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  return (
    <div className="container-page py-12">
      <h1 className="text-5xl">Đặt hàng</h1>
      <p className="mt-3 text-ink-soft">
        {user ? "Thông tin đã được điền sẵn từ tài khoản của bạn." : "Không cần tạo tài khoản. Nhân viên sẽ gọi xác nhận trước khi giao."}
      </p>
      <CheckoutForm defaults={{ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "", address: user?.address ?? "" }} />
    </div>
  );
}
