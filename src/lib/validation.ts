import { z } from "zod";

export type FormState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { ok: false };

/** Số điện thoại Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx, chấp nhận dấu cách/chấm. */
export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s.\-()]/g, ""))
  .pipe(z.string().regex(/^(0|\+84)\d{9}$/, "Số điện thoại gồm 10 chữ số, ví dụ 0901 234 567"));

/** Giữ lại giá trị đã nhập để hiển thị lại khi form báo lỗi (React reset form sau mỗi action). */
export function pickValues(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}
