"use client";

import { useId, useRef, useState } from "react";
import type { ProductOptions } from "@/db/schema";
import { AddToCartButton } from "./add-to-cart";
import { Price } from "./price";
import { formatVnd } from "@/lib/format";
import { lowestPricing, optionsOf, payPrice, sizePricing } from "@/lib/variants";

type P = {
  id: number;
  slug: string;
  name: string;
  price: number;
  salePrice: number | null;
  contactPrice: boolean;
  images: string[];
  stock: number;
  options: ProductOptions | null;
};

/** Giá, chọn màu / kích thước và nút thêm vào giỏ trên trang chi tiết sản phẩm. */
export function ProductBuyBox({
  product,
  stockNote,
  contact,
  children,
}: {
  product: P;
  /** Dòng tình trạng kho, hiện ngay dưới giá */
  stockNote: React.ReactNode;
  /** Nút hỏi giá, thay cho nút thêm vào giỏ khi sản phẩm để "Giá liên hệ" */
  contact: React.ReactNode;
  /** Nút phụ cạnh nút thêm vào giỏ (yêu thích) */
  children?: React.ReactNode;
}) {
  const { colors, sizes } = optionsOf(product);
  // Chỉ có một lựa chọn thì chọn sẵn cho khách.
  const [color, setColor] = useState<number | null>(colors.length === 1 ? 0 : null);
  const [size, setSize] = useState<number | null>(sizes.length === 1 ? 0 : null);
  const [error, setError] = useState<string | null>(null);
  const colorRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const chosenSize = size === null ? null : sizes[size];
  const lowest = lowestPricing(product);
  const pricing = chosenSize || sizes.length === 0 ? sizePricing(product, chosenSize) : lowest;
  const showFrom = !chosenSize && lowest.varies;

  const blocked = () => {
    const missing = [colors.length > 0 && color === null && "màu sắc", sizes.length > 0 && size === null && "kích thước"].filter(Boolean);
    if (missing.length === 0) return false;
    setError(`Vui lòng chọn ${missing.join(" và ")}.`);
    (colors.length > 0 && color === null ? colorRef : sizeRef).current?.querySelector("button")?.focus();
    return true;
  };

  const pill =
    "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-line bg-white px-4 text-sm font-medium transition-colors hover:border-ink aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper";

  return (
    <>
      <div className="mt-6">
        {showFrom && <p className="text-sm text-ink-soft">Giá từ</p>}
        <Price price={pricing.price} salePrice={pricing.salePrice} size="lg" contact={product.contactPrice} />
      </div>
      {stockNote}

      {colors.length > 0 && (
        <div className="mt-7">
          <p id={`${uid}-color`} className="text-sm font-semibold">
            Màu sắc{color !== null && <span className="font-normal text-ink-soft">: {colors[color].name}</span>}
          </p>
          <div ref={colorRef} role="radiogroup" aria-labelledby={`${uid}-color`} className="mt-3 flex flex-wrap gap-2.5">
            {colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                role="radio"
                aria-checked={color === i}
                onClick={() => {
                  setColor(i);
                  setError(null);
                }}
                className={`${pill} pl-1.5`}
              >
                <span className="size-8 rounded-full ring-1 ring-black/15" style={{ background: c.hex || "#c9a57b" }} aria-hidden />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="mt-6">
          <p id={`${uid}-size`} className="text-sm font-semibold">
            Kích thước{chosenSize && <span className="font-normal text-ink-soft">: {chosenSize.label}</span>}
          </p>
          <div ref={sizeRef} role="radiogroup" aria-labelledby={`${uid}-size`} className="mt-3 flex flex-wrap gap-2.5">
            {sizes.map((sz, i) => {
              const p = payPrice(sizePricing(product, sz));
              return (
                <button
                  key={sz.label}
                  type="button"
                  role="radio"
                  aria-checked={size === i}
                  onClick={() => {
                    setSize(i);
                    setError(null);
                  }}
                  className={`${pill} flex-col !items-start justify-center gap-0 py-1.5`}
                >
                  {sz.label}
                  {lowest.varies && <span className="text-xs font-normal opacity-75">{formatVnd(p)}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {product.contactPrice ? (
          contact
        ) : (
          <AddToCartButton
            product={product}
            onBlocked={blocked}
            selection={{
              color: color === null ? undefined : colors[color].name,
              size: chosenSize?.label,
              price: payPrice(pricing),
            }}
          />
        )}
        {children}
      </div>
    </>
  );
}
