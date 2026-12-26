import { cache } from "react";
import type { SocialLink } from "@/components/social-links";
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
  /** Mạng xã hội; để trống thì không hiện biểu tượng. */
  facebook: string | null;
  tiktok: string | null;
  zalo: string | null;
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
  facebook: null,
  tiktok: null,
  zalo: null,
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

/** Đường dẫn Zalo: nhận số điện thoại hoặc link zalo.me. */
export const zaloHref = (zalo: string) => (/^https?:\/\//.test(zalo) ? zalo : `https://zalo.me/${zalo.replace(/\D/g, "")}`);

/** Link Zalo để khách hỏi giá; chưa nhập Zalo thì dùng số điện thoại (đa số cửa hàng dùng chung số cho Zalo). */
export const zaloContact = (s: Pick<SiteSettings, "zalo" | "phone">) => zaloHref(s.zalo || s.phone);

export function socialLinks(s: Pick<SiteSettings, "facebook" | "tiktok" | "zalo" | "phone">): SocialLink[] {
  const out: SocialLink[] = [];
  if (s.facebook) out.push({ kind: "facebook", label: "Facebook", href: s.facebook });
  if (s.tiktok) out.push({ kind: "tiktok", label: "TikTok", href: s.tiktok });
  if (s.zalo || s.phone) out.push({ kind: "zalo", label: "Zalo", href: zaloContact(s) });
  return out;
}
