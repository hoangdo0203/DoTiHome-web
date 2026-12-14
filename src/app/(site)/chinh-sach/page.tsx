import type { Metadata } from "next";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { formatVnd } from "@/lib/format";

export const metadata: Metadata = { title: "Giao hàng, đổi trả và bảo hành" };

export default async function PolicyPage() {
  const contact = await getSettings();
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-5xl">Giao hàng, đổi trả và bảo hành</h1>
      <p className="mt-4 rounded-[6px] bg-oak-light px-4 py-3 text-sm">
        Nội dung mẫu. Hãy điều chỉnh theo chính sách thực tế của DoTiHome trước khi mở bán.
      </p>
      <div className="prose-dt mt-8">
        <h2 id="giao-hang">Giao hàng và lắp đặt</h2>
        <p>
          Miễn phí giao và lắp đặt trong nội thành cho đơn từ {formatVnd(site.shipping.freeFrom)}. Đơn nhỏ hơn tính phí{" "}
          {formatVnd(site.shipping.fee)}. Ngoại thành và tỉnh khác, nhân viên sẽ báo phí khi xác nhận đơn.
        </p>
        <p>Hàng có sẵn giao trong 3–5 ngày làm việc. Hàng sản xuất theo yêu cầu giao trong 2–3 tuần.</p>
        <h2 id="thanh-toan">Thanh toán</h2>
        <p>Thanh toán khi nhận hàng (COD) hoặc chuyển khoản. Đơn trên 30 triệu cần đặt cọc 30% sau khi xác nhận.</p>
        <h2 id="doi-tra">Đổi trả</h2>
        <p>Đổi trả trong 7 ngày nếu sản phẩm lỗi do sản xuất hoặc vận chuyển. Sản phẩm làm theo kích thước riêng không áp dụng đổi trả do thay đổi ý định.</p>
        <h2 id="bao-hanh">Bảo hành</h2>
        <p>Khung gỗ tự nhiên bảo hành đến 60 tháng, đệm và vải bọc 24 tháng. Bảo hành không áp dụng cho hư hỏng do ngâm nước hoặc va đập mạnh.</p>
        <h2 id="lien-he">Liên hệ</h2>
        <p>Gọi {contact.phone} hoặc gửi email {contact.email}, {contact.hours}.</p>
      </div>
    </div>
  );
}
