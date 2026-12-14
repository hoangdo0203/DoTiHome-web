import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

/** Thông tin thương hiệu và liên hệ, admin sửa được trong /admin/thuong-hieu. */
export type SiteSettings = {
  logo: string | null;
  logoDark: string | null;
  favicon: string | null;
  description: string;
  phone: string;
  email: string;
  showroom: string;
  hours: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};

export const SETTINGS_KEY = "site";

/** Giá trị dùng khi admin chưa lưu cài đặt. Đây là DỮ LIỆU MẪU. */
export const defaultSettings: SiteSettings = {
  logo: null,
  logoDark: null,
  favicon: null,
  description:
    "DoTiHome bán nội thất gỗ tự nhiên, thiết kế và thi công nội thất trọn gói cho căn hộ, nhà phố và văn phòng.",
  phone: "0900 000 000",
  email: "lienhe@dotihome.vn",
  showroom: "123 Đường Mẫu, Phường Mẫu, TP. Hồ Chí Minh",
  hours: "8:30–20:00, thứ Hai đến Chủ nhật",
  bankName: "Ngân hàng Mẫu (thay bằng ngân hàng thật)",
  bankAccount: "0000 0000 0000",
  bankHolder: "CONG TY TNHH DOTIHOME",
};

/** Đọc cài đặt một lần cho mỗi request; lỗi database thì dùng giá trị mặc định để website vẫn hiển thị. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, SETTINGS_KEY));
    const saved = row?.value ?? {};
    const merged = { ...defaultSettings };
    for (const k of Object.keys(defaultSettings) as (keyof SiteSettings)[]) {
      const v = saved[k];
      if (typeof v === "string" && v.trim()) (merged as Record<string, string | null>)[k] = v;
    }
    return merged;
  } catch (err) {
    console.error("Không đọc được cài đặt, dùng giá trị mặc định", err);
    return defaultSettings;
  }
});

export { phoneHref } from "./phone";
