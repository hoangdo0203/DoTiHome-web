import type { ProductOptions, ProductSize } from "@/db/schema";

/** Dùng được ở cả trình duyệt và máy chủ: giá theo kích thước, tên phân loại, khóa giỏ hàng. */

type Priced = { price: number; salePrice: number | null; options?: ProductOptions | null };

export const emptyOptions: ProductOptions = { colors: [], sizes: [] };

export function optionsOf(p: { options?: ProductOptions | null }): ProductOptions {
  return { colors: p.options?.colors ?? [], sizes: p.options?.sizes ?? [] };
}

export function hasOptions(p: { options?: ProductOptions | null }) {
  const o = optionsOf(p);
  return o.colors.length > 0 || o.sizes.length > 0;
}

/** Giá gốc và giá khuyến mãi của một kích thước; kích thước không đặt giá thì dùng giá sản phẩm. */
export function sizePricing(p: Priced, size?: ProductSize | null): { price: number; salePrice: number | null } {
  if (size?.price) return { price: size.price, salePrice: size.salePrice && size.salePrice < size.price ? size.salePrice : null };
  return { price: p.price, salePrice: p.salePrice && p.salePrice < p.price ? p.salePrice : null };
}

export const payPrice = (x: { price: number; salePrice: number | null }) => x.salePrice ?? x.price;

/** Mức giá thấp nhất trong các kích thước, để hiện "Từ …" trên thẻ sản phẩm. */
export function lowestPricing(p: Priced): { price: number; salePrice: number | null; varies: boolean } {
  const sizes = optionsOf(p).sizes;
  if (sizes.length === 0) return { ...sizePricing(p), varies: false };
  const all = sizes.map((s) => sizePricing(p, s));
  const min = all.reduce((a, b) => (payPrice(b) < payPrice(a) ? b : a));
  return { ...min, varies: new Set(all.map(payPrice)).size > 1 };
}

/**
 * Sản phẩm "Giá liên hệ": xóa mọi mức giá trước khi đưa ra trang bán hàng,
 * để giá không lộ trong mã nguồn trang (dữ liệu gửi xuống trình duyệt).
 */
export function hidePrices<T extends Priced & { contactPrice: boolean }>(p: T): T {
  if (!p.contactPrice) return p;
  const { colors, sizes } = optionsOf(p);
  return { ...p, price: 0, salePrice: null, options: { colors, sizes: sizes.map((s) => ({ label: s.label, price: null, salePrice: null })) } };
}

export function variantLabel(color?: string | null, size?: string | null) {
  return [color && `Màu: ${color}`, size && `Kích thước: ${size}`].filter(Boolean).join(" · ");
}

export const cartKey = (id: number, color?: string | null, size?: string | null) => `${id}|${color ?? ""}|${size ?? ""}`;
