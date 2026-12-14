"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";
import { effectivePrice } from "@/lib/format";

type P = {
  id: number;
  slug: string;
  name: string;
  price: number;
  salePrice: number | null;
  images: string[];
  stock: number;
};

export function AddToCartButton({ product, compact = false }: { product: P; compact?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = product.stock <= 0;
  const payload = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: effectivePrice(product),
    image: product.images[0] ?? null,
    stock: product.stock,
  };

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
        onClick={() => add(payload, qty)}
        className="btn btn-primary flex-1 sm:flex-none sm:px-10"
      >
        <ShoppingBag className="size-5" aria-hidden />
        {soldOut ? "Hết hàng" : "Thêm vào giỏ"}
      </button>
    </div>
  );
}
