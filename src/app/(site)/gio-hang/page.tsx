import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-page py-12">
      <h1 className="text-5xl">Giỏ hàng</h1>
      <CartView />
    </div>
  );
}
