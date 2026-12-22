"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ProductColor, ProductOptions } from "@/db/schema";
import { FieldError } from "@/components/form-bits";

/** Giá trong form giữ dạng chữ để ô trống được; lưu lên máy chủ thì chuỗi rỗng thành null. */
type SizeRow = { label: string; price: string; salePrice: string };

const toRows = (o: ProductOptions): SizeRow[] =>
  o.sizes.map((s) => ({ label: s.label, price: s.price ? String(s.price) : "", salePrice: s.salePrice ? String(s.salePrice) : "" }));

function moveItem<T>(list: T[], i: number, d: -1 | 1) {
  const next = [...list];
  [next[i], next[i + d]] = [next[i + d], next[i]];
  return next;
}

function RowButtons({ i, count, name, onMove, onRemove }: {
  i: number;
  count: number;
  name: string;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" className="btn btn-outline btn-sm" onClick={() => onMove(-1)} disabled={i === 0} aria-label={`Đưa ${name} lên trước`}>
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button type="button" className="btn btn-outline btn-sm" onClick={() => onMove(1)} disabled={i === count - 1} aria-label={`Đưa ${name} xuống sau`}>
        <ArrowDown className="size-4" aria-hidden />
      </button>
      <button type="button" className="btn btn-outline btn-sm text-danger" onClick={onRemove} aria-label={`Xóa ${name}`}>
        <Trash2 className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function ProductOptionsEditor({ initial, errors }: { initial: ProductOptions; errors?: string[] }) {
  const [colors, setColors] = useState<ProductColor[]>(initial.colors);
  const [sizes, setSizes] = useState<SizeRow[]>(toRows(initial));

  const setColor = (i: number, patch: Partial<ProductColor>) => setColors((l) => l.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const setSize = (i: number, patch: Partial<SizeRow>) => setSizes((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const payload = JSON.stringify({
    colors,
    sizes: sizes.map((s) => ({ label: s.label, price: s.price.trim() || null, salePrice: s.salePrice.trim() || null })),
  });

  return (
    <fieldset className="rounded-[6px] border border-line p-5" aria-describedby={errors ? "options-err" : undefined}>
      <legend className="px-1 font-semibold">Phân loại cho khách chọn</legend>
      <p className="text-[0.95rem] text-ink-soft">
        Khách bấm chọn màu và kích thước trước khi thêm vào giỏ. Để trống nếu sản phẩm chỉ có một loại.
      </p>
      <input type="hidden" name="options" value={payload} />
      <FieldError id="options-err" errors={errors} />

      <h3 className="mt-5 font-sans font-semibold">Màu sắc</h3>
      {colors.length > 0 && (
        <ol className="mt-3 space-y-2">
          {colors.map((c, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={c.hex || "#c9a57b"}
                onChange={(e) => setColor(i, { hex: e.target.value })}
                className="h-12 w-14 shrink-0 cursor-pointer rounded border border-line"
                aria-label={`Ô màu của ${c.name || `màu ${i + 1}`}`}
              />
              <input
                value={c.name}
                onChange={(e) => setColor(i, { name: e.target.value })}
                placeholder="Ví dụ: Nâu óc chó"
                className="field min-w-0 flex-1"
                aria-label={`Tên màu ${i + 1}`}
              />
              <RowButtons
                i={i}
                count={colors.length}
                name={c.name || `màu ${i + 1}`}
                onMove={(d) => setColors((l) => moveItem(l, i, d))}
                onRemove={() => setColors((l) => l.filter((_, j) => j !== i))}
              />
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => setColors((l) => [...l, { name: "", hex: "#c9a57b" }])} disabled={colors.length >= 20}>
        <Plus className="size-4" aria-hidden /> Thêm màu
      </button>

      <h3 className="mt-6 font-sans font-semibold">Kích thước</h3>
      <p className="mt-1 text-sm text-ink-soft">Để trống ô giá thì kích thước đó bán theo giá chung của sản phẩm.</p>
      {sizes.length > 0 && (
        <ol className="mt-3 space-y-3">
          {sizes.map((s, i) => (
            <li key={i} className="rounded-[6px] bg-paper p-3">
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-[12rem] flex-[2]">
                  <label htmlFor={`size-${i}-label`} className="field-label">Kích thước {i + 1}</label>
                  <input id={`size-${i}-label`} value={s.label} onChange={(e) => setSize(i, { label: e.target.value })} placeholder="Ví dụ: 70 × 140 cm" className="field" />
                </div>
                <div className="min-w-[8rem] flex-1">
                  <label htmlFor={`size-${i}-price`} className="field-label">Giá (₫)</label>
                  <input id={`size-${i}-price`} type="number" inputMode="numeric" min={0} value={s.price} onChange={(e) => setSize(i, { price: e.target.value })} className="field" />
                </div>
                <div className="min-w-[8rem] flex-1">
                  <label htmlFor={`size-${i}-sale`} className="field-label">Giá khuyến mãi (₫)</label>
                  <input id={`size-${i}-sale`} type="number" inputMode="numeric" min={0} value={s.salePrice} onChange={(e) => setSize(i, { salePrice: e.target.value })} className="field" />
                </div>
                <RowButtons
                  i={i}
                  count={sizes.length}
                  name={s.label || `kích thước ${i + 1}`}
                  onMove={(d) => setSizes((l) => moveItem(l, i, d))}
                  onRemove={() => setSizes((l) => l.filter((_, j) => j !== i))}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => setSizes((l) => [...l, { label: "", price: "", salePrice: "" }])} disabled={sizes.length >= 20}>
        <Plus className="size-4" aria-hidden /> Thêm kích thước
      </button>
    </fieldset>
  );
}
