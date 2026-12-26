"use client";

import { useActionState } from "react";
import type { Category, Product, ProductOptions } from "@/db/schema";
import { saveProduct } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";
import { CheckField, ImagesField, TextField } from "./fields";
import { ProductOptionsEditor } from "./product-options";
import { optionsOf } from "@/lib/variants";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [state, action] = useActionState(saveProduct, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  const val = (k: keyof Product) => v?.[k] ?? (product?.[k] as string | number | null | undefined) ?? "";
  const options = (() => {
    if (v?.options) {
      try {
        const o = JSON.parse(v.options) as { colors: ProductOptions["colors"]; sizes: { label: string; price: string | null; salePrice: string | null }[] };
        return { colors: o.colors, sizes: o.sizes.map((s) => ({ label: s.label, price: Number(s.price) || null, salePrice: Number(s.salePrice) || null })) };
      } catch {}
    }
    return optionsOf(product ?? {});
  })();

  return (
    <form action={action} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-5 rounded-[6px] border border-line bg-white p-6">
        <FormMessage state={state} />
        <TextField name="name" label="Tên sản phẩm" required defaultValue={val("name")} errors={e} />
        <TextField name="slug" label="Đường dẫn" defaultValue={val("slug")} errors={e} help="Để trống sẽ tự tạo từ tên, ví dụ sofa-vang-luc-binh." />
        <TextField name="shortDesc" label="Mô tả ngắn" defaultValue={val("shortDesc")} errors={e} help="Một câu hiện dưới tên sản phẩm." />
        <TextField name="description" label="Mô tả chi tiết" multiline rows={7} defaultValue={val("description")} errors={e} help="Cách nhau một dòng trống để xuống đoạn." />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="material" label="Chất liệu" defaultValue={val("material")} errors={e} />
          <TextField name="dimensions" label="Kích thước" defaultValue={val("dimensions")} errors={e} help="Mô tả chung, hiện ở mục Thông số." />
          <TextField name="color" label="Màu sắc" defaultValue={val("color")} errors={e} help="Mô tả chung, hiện ở mục Thông số." />
          <TextField name="warranty" label="Bảo hành" defaultValue={val("warranty")} errors={e} />
        </div>
        <ProductOptionsEditor initial={options} errors={e.options} />
        <ImagesField defaultValue={v?.images ?? product?.images.join("\n") ?? ""} errors={e} />
      </div>

      <div className="h-fit space-y-5 rounded-[6px] border border-line bg-white p-6 xl:sticky xl:top-8">
        <div>
          <label htmlFor="categoryId" className="field-label">Danh mục</label>
          <select id="categoryId" name="categoryId" defaultValue={String(val("categoryId"))} className="field cursor-pointer">
            <option value="">Chưa phân loại</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <CheckField name="contactPrice" label="Giá liên hệ (không hiện giá)" defaultChecked={v ? v.contactPrice === "on" : product?.contactPrice ?? false} />
          <p className="field-help">Website hiện “Giá liên hệ” và nút hỏi giá qua Zalo, điện thoại thay cho nút thêm vào giỏ. Khi chọn, ô giá bên dưới có thể để trống.</p>
        </div>
        <TextField name="price" label="Giá bán (₫)" type="number" inputMode="numeric" required defaultValue={val("price") || ""} errors={e} />
        <TextField name="salePrice" label="Giá khuyến mãi (₫)" type="number" inputMode="numeric" defaultValue={val("salePrice")} errors={e} help="Để trống nếu không giảm giá." />
        <TextField name="stock" label="Tồn kho" type="number" inputMode="numeric" required defaultValue={val("stock") || 0} errors={e} />
        <div className="border-t border-line pt-3">
          <CheckField name="active" label="Đang bán (hiện trên website)" defaultChecked={v ? v.active === "on" : product?.active ?? true} />
          <CheckField name="featured" label="Nổi bật ở trang chủ" defaultChecked={v ? v.featured === "on" : product?.featured ?? false} />
        </div>
        <SubmitButton pendingText="Đang lưu…" className="btn btn-primary w-full">{product ? "Lưu thay đổi" : "Thêm sản phẩm"}</SubmitButton>
      </div>
    </form>
  );
}
