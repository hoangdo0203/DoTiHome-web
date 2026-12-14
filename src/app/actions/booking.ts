"use server";

import { z } from "zod";
import { db, schema } from "@/db";
import { estimate, services } from "@/lib/services";
import { phoneSchema, pickValues, type FormState } from "@/lib/validation";

const FIELDS = ["name", "phone", "email", "service", "tier", "area", "propertyType", "address", "preferredDate", "note"];

const bookingSchema = z.object({
  name: z.string().trim().min(2, "Nhập họ và tên"),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("Email chưa đúng định dạng")]),
  service: z.enum(services.map((s) => s.slug) as [string, ...string[]], { error: "Chọn dịch vụ" }),
  tier: z.string().min(1),
  area: z.coerce.number({ error: "Nhập diện tích" }).int("Nhập số nguyên").min(5, "Diện tích tối thiểu 5").max(5000, "Diện tích quá lớn, hãy gọi trực tiếp"),
  propertyType: z.string().max(40).optional(),
  address: z.string().trim().max(300).optional(),
  preferredDate: z.string().max(20).optional(),
  note: z.string().trim().max(1500).optional(),
});

export async function createBooking(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = bookingSchema.safeParse({
    ...Object.fromEntries(FIELDS.map((k) => [k, formData.get(k) ?? undefined])),
    email: formData.get("email") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Vui lòng kiểm tra lại thông tin.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: pickValues(formData, FIELDS),
    };
  }
  const d = parsed.data;
  const est = estimate(d.service, d.tier, d.area);
  await db.insert(schema.bookings).values({
    name: d.name,
    phone: d.phone,
    email: d.email || null,
    service: d.service,
    tier: d.tier,
    area: d.area,
    propertyType: d.propertyType || null,
    address: d.address || null,
    preferredDate: d.preferredDate || null,
    note: d.note || null,
    estimateLow: est?.low ?? null,
    estimateHigh: est?.high ?? null,
  });
  return {
    ok: true,
    message: `Đã nhận lịch hẹn của ${d.name}. Kiến trúc sư sẽ gọi ${d.phone} trong vòng một ngày làm việc để chốt giờ khảo sát.`,
  };
}
