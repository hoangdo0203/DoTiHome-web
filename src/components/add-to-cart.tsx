"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { ProductOptions } from "@/db/schema";
import { useCart } from "./cart-provider";
import { effectivePrice } from "@/lib/format";
import { hasOptions } from "@/lib/variants";

type P = {
  id: number;
  slug: string;
  name: string;
  price: number;
  salePrice: number | null;
  images: string[];
  stock: number;
  options?: ProductOptions | null;
};

/** Phân loại khách đã chọn và giá tương ứng (trang sản phẩm tính sẵn). */
type Selection = { color?: string; size?: string; price: number };

export function AddToCartButton({
  product,
  compact = false,
  selection,
  onBlocked,
}: {
  product: P;
  compact?: boolean;
  selection?: Selection;
  /** Trả về true nếu khách chưa chọn đủ phân loại (nút sẽ không thêm vào giỏ). */
  onBlocked?: () => boolean;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = product.stock <= 0;
  const payload = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: selection?.price ?? effectivePrice(product),
    image: product.images[0] ?? null,
    stock: product.stock,
    color: selection?.color,
    size: selection?.size,
  };

  // Thẻ sản phẩm: sản phẩm có phân loại thì đưa khách vào trang chi tiết để chọn.
  if (compact && hasOptions(product) && !soldOut) {
    return (
      <Link href={`/san-pham/${product.slug}`} className="btn btn-outline btn-sm w-full">
        Chọn màu, kích thước
      </Link>
    );
  }

  if (compact) {
    return (
      <button
        type="button"
        disabled={soldOut}
        onClick={() => add(payload, 1)}
        className="btn btn-outline btn-sm w-full"
        aria-label={soldOut ? `${product.name} đã hết hàng` : `Thêm ${product.name} vào giỏ`}
      >
        {soldOut ? "Hết hàng" : "Thêm vào giỏ"}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex h-12 items-center rounded-full border-[1.5px] border-line bg-white" role="group" aria-label="Số lượng">
        <button
          type="button"
          className="grid size-12 cursor-pointer place-items-center rounded-full hover:bg-plaster disabled:opacity-40"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
          aria-label="Giảm số lượng"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output className="w-8 text-center font-semibold" aria-live="polite">{qty}</output>
        <button
          type="button"
          className="grid size-12 cursor-pointer place-items-center rounded-full hover:bg-plaster disabled:opacity-40"
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          disabled={qty >= product.stock}
          aria-label="Tăng số lượng"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          if (onBlocked?.()) return;
          add(payload, qty);
        }}
        className="btn btn-primary flex-1 sm:flex-none sm:px-10"
      >
        <ShoppingBag className="size-5" aria-hidden />
        {soldOut ? "Hết hàng" : "Thêm vào giỏ"}
      </button>
    </div>
  );
}
