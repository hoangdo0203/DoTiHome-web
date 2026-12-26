"use server";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getSession } from "@/lib/auth";
import { site } from "@/lib/site";
import { phoneSchema, pickValues, type FormState } from "@/lib/validation";
import { optionsOf, payPrice, sizePricing, variantLabel } from "@/lib/variants";

const FIELDS = ["customerName", "phone", "email", "address", "note", "paymentMethod"];

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Nhập họ và tên người nhận"),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("Email chưa đúng định dạng")]),
  address: z.string().trim().min(10, "Nhập địa chỉ đầy đủ: số nhà, đường, phường, quận/huyện, tỉnh/thành"),
  note: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(["cod", "bank"], { error: "Chọn cách thanh toán" }),
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        qty: z.number().int().min(1).max(99),
        color: z.string().max(120).optional(),
        size: z.string().max(120).optional(),
      }),
    )
    .min(1, "Giỏ hàng đang trống"),
});

function orderCode() {
  return `DTH${randomBytes(4).toString("hex").toUpperCase().slice(0, 7)}`;
}

export async function placeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    /* để zod báo lỗi */
  }
  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    address: formData.get("address"),
    note: formData.get("note") ?? undefined,
    paymentMethod: formData.get("paymentMethod"),
    items,
  });
  if (!parsed.success) {
    return { ok: false, values: pickValues(formData, FIELDS), errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại thông tin." };
  }
  const data = parsed.data;
  const ids = data.items.map((i) => i.id);
  const products = await db.select().from(schema.products).where(inArray(schema.products.id, ids));

  const fail = (message: string): FormState => ({ ok: false, values: pickValues(formData, FIELDS), message });
  const lines: { product: (typeof products)[number]; qty: number; price: number; variant: string | null }[] = [];
  const wanted = new Map<number, number>();
  for (const item of data.items) {
    const p = products.find((x) => x.id === item.id);
    if (!p || !p.active) return fail("Một sản phẩm trong giỏ đã ngừng bán. Hãy xóa sản phẩm đó và thử lại.");
    if (p.contactPrice) return fail(`${p.name} hiện để giá liên hệ. Hãy xóa sản phẩm này khỏi giỏ và liên hệ với chúng tôi để được báo giá.`);

    // Phân loại phải còn trong sản phẩm; admin đổi phân loại sau khi khách bỏ vào giỏ thì báo chọn lại.
    const { colors, sizes } = optionsOf(p);
    const color = colors.find((c) => c.name === item.color);
    const size = sizes.find((sz) => sz.label === item.size);
    if ((colors.length > 0 && !color) || (sizes.length > 0 && !size) || (!colors.length && item.color) || (!sizes.length && item.size)) {
      return fail(`Phân loại của ${p.name} đã thay đổi. Hãy xóa sản phẩm này khỏi giỏ và chọn lại màu, kích thước.`);
    }

    const total = (wanted.get(p.id) ?? 0) + item.qty;
    wanted.set(p.id, total);
    if (p.stock < total) {
      return fail(p.stock > 0 ? `${p.name} chỉ còn ${p.stock} sản phẩm. Hãy giảm số lượng.` : `${p.name} đã hết hàng.`);
    }
    lines.push({
      product: p,
      qty: item.qty,
      price: payPrice(sizePricing(p, size)),
      variant: variantLabel(color?.name, size?.label) || null,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shippingFee = subtotal >= site.shipping.freeFrom ? 0 : site.shipping.fee;
  const session = await getSession();
  const code = orderCode();

  try {
    await db.transaction(async (tx) => {
      const [order] = await tx
        .insert(schema.orders)
        .values({
          code,
          userId: session?.uid ?? null,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email || null,
          address: data.address,
          note: data.note || null,
          paymentMethod: data.paymentMethod,
          subtotal,
          shippingFee,
          total: subtotal + shippingFee,
        })
        .returning();
      await tx.insert(schema.orderItems).values(
        lines.map((l) => ({
          orderId: order.id,
          productId: l.product.id,
          name: l.product.name,
          image: l.product.images[0] ?? null,
          price: l.price,
          quantity: l.qty,
          variant: l.variant,
        })),
      );
      for (const l of lines) {
        const updated = await tx
          .update(schema.products)
          .set({ stock: sql`${schema.products.stock} - ${l.qty}` })
          .where(sql`${schema.products.id} = ${l.product.id} and ${schema.products.stock} >= ${l.qty}`)
          .returning({ id: schema.products.id });
        if (updated.length === 0) throw new Error(`Hết hàng: ${l.product.name}`);
      }
    });
  } catch (err) {
    console.error(err);
    return { ok: false, values: pickValues(formData, FIELDS), message: "Không tạo được đơn vì số lượng tồn kho vừa thay đổi. Hãy tải lại giỏ hàng và thử lại." };
  }

  const store = await cookies();
  store.set("dth_last_order", code, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect(`/dat-hang-thanh-cong/${code}`);
}
