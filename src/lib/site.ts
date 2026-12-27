/**
 * Thông tin cố định của website. Logo, liên hệ và chuyển khoản nằm trong src/lib/settings.ts (sửa trong /admin/thuong-hieu).
 */
export const site = {
  name: "DoTiHome",
  tagline: "Nội thất gỗ thật cho nhà ở hằng ngày",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  shipping: {
    freeFrom: 5_000_000,
    fee: 250_000,
  },
};

/** Đổi đường dẫn ảnh "/uploads/..." thành địa chỉ đầy đủ (Google cần địa chỉ đầy đủ trong sitemap và dữ liệu sản phẩm). */
export function absoluteUrl(src: string) {
  return /^https?:\/\//.test(src) ? src : `${site.url}${src.startsWith("/") ? "" : "/"}${src}`;
}

export const nav = [
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/dich-vu", label: "Thiết kế & thi công" },
  { href: "/du-an", label: "Dự án" },
  { href: "/cam-nang", label: "Cẩm nang" },
];
