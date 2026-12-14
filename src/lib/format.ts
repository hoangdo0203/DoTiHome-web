const vnd = new Intl.NumberFormat("vi-VN");

export function formatVnd(value: number) {
  return `${vnd.format(Math.round(value))}₫`;
}

/** 1.250.000.000 -> "1,25 tỷ"; 85.000.000 -> "85 triệu" */
export function formatVndShort(value: number) {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu`;
  }
  return formatVnd(value);
}

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(d: Date | string) {
  return new Date(d).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

export function discountPercent(price: number, salePrice: number | null | undefined) {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function effectivePrice(p: { price: number; salePrice: number | null }) {
  return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
}
