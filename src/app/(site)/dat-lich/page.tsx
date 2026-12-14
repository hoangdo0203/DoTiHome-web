import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { BookingForm } from "./booking-form";
import { getCurrentUser } from "@/lib/auth";
import { getSettings, phoneHref } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Đặt lịch tư vấn và ước tính chi phí",
  description: "Ước tính chi phí thiết kế, thi công nội thất theo diện tích và đặt lịch khảo sát miễn phí.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function BookingPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [user, { phone }] = await Promise.all([getCurrentUser(), getSettings()]);
  return (
    <div className="container-page py-14">
      <div className="max-w-3xl">
        <h1 className="text-5xl sm:text-6xl">Ước tính chi phí và đặt lịch khảo sát</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Nhập diện tích để xem khoảng chi phí tham khảo. Để lại số điện thoại, kiến trúc sư sẽ gọi hẹn giờ đến khảo sát miễn phí
          trong nội thành.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-[0.95rem]">
          <Phone className="size-4 text-walnut" aria-hidden />
          Muốn nói chuyện ngay? Gọi <a href={phoneHref(phone)} className="link whitespace-nowrap font-semibold">{phone}</a>
        </p>
      </div>
      <BookingForm
        initialService={typeof sp["dich-vu"] === "string" ? sp["dich-vu"] : undefined}
        initialTier={typeof sp.goi === "string" ? sp.goi : undefined}
        defaults={{ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" }}
      />
    </div>
  );
}
