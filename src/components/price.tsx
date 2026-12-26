import { discountPercent, formatVnd } from "@/lib/format";

export function Price({
  price,
  salePrice,
  size = "md",
  contact = false,
}: {
  price: number;
  salePrice: number | null;
  size?: "md" | "lg";
  /** Sản phẩm không công khai giá */
  contact?: boolean;
}) {
  const off = discountPercent(price, salePrice);
  const big = size === "lg";
  if (contact) return <p className={big ? "text-2xl font-semibold" : "font-semibold"}>Giá liên hệ</p>;
  if (!off) {
    return <p className={big ? "text-2xl font-semibold" : "font-semibold"}>{formatVnd(price)}</p>;
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <span className={`${big ? "text-2xl" : ""} font-semibold text-sale`}>{formatVnd(salePrice!)}</span>
      <span className={`${big ? "text-base" : "text-sm"} text-ink-soft line-through`}>
        <span className="sr-only">Giá gốc </span>
        {formatVnd(price)}
      </span>
      <span className="text-sm font-semibold text-sale">-{off}%</span>
    </p>
  );
}
