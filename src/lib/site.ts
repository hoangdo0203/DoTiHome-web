/**
 * Thông tin doanh nghiệp. Đây là DỮ LIỆU MẪU — hãy thay bằng thông tin thật trước khi chạy chính thức.
 */
export const site = {
  name: "DoTiHome",
  tagline: "Nội thất gỗ thật cho nhà ở hằng ngày",
  description:
    "DoTiHome bán nội thất gỗ tự nhiên, thiết kế và thi công nội thất trọn gói cho căn hộ, nhà phố và văn phòng.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: "0900 000 000",
  phoneHref: "tel:0900000000",
  zalo: "https://zalo.me/0900000000",
  email: "lienhe@dotihome.vn",
  showroom: "123 Đường Mẫu, Phường Mẫu, TP. Hồ Chí Minh",
  hours: "8:30–20:00, thứ Hai đến Chủ nhật",
  bank: {
    name: "Ngân hàng Mẫu (thay bằng ngân hàng thật)",
    account: "0000 0000 0000",
    holder: "CONG TY TNHH DOTIHOME",
  },
  shipping: {
    freeFrom: 5_000_000,
    fee: 250_000,
  },
};

export const nav = [
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/dich-vu", label: "Thiết kế & thi công" },
  { href: "/du-an", label: "Dự án" },
  { href: "/cam-nang", label: "Cẩm nang" },
];
