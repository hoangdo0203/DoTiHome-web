"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { SiteSettings } from "@/lib/settings";
import { initialFormState } from "@/lib/validation";
import { ImagesField, TextField } from "./fields";

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[6px] border border-line bg-white p-6">
      <h2 className="font-sans text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-[0.95rem] text-ink-soft">{description}</p>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action] = useActionState(saveSettings, initialFormState);
  const e = state.errors ?? {};
  const val = (k: keyof SiteSettings) => state.values?.[k] ?? settings[k] ?? "";
  return (
    <form action={action} noValidate className="max-w-3xl space-y-6">
      <FormMessage state={state} />

      <Section title="Logo và favicon" description="Để trống để dùng logo DOTI HOME mặc định. Nên dùng ảnh PNG nền trong suốt.">
        <ImagesField name="logo" label="Logo (đầu trang)" single fit="contain" defaultValue={String(val("logo"))} errors={e}
          help="Ảnh ngang, cao khoảng 80–120px, chữ màu tối để nổi trên nền sáng." />
        <ImagesField name="logoDark" label="Logo trên nền tối (chân trang)" single fit="contain" defaultValue={String(val("logoDark"))} errors={e}
          help="Bản chữ sáng màu. Để trống sẽ dùng logo đầu trang." />
        <ImagesField name="favicon" label="Favicon (biểu tượng trên tab trình duyệt)" single fit="contain" defaultValue={String(val("favicon"))} errors={e}
          help="Ảnh vuông PNG, ít nhất 180 × 180px." />
      </Section>

      <Section title="Liên hệ" description="Hiện ở chân trang, menu điện thoại, trang đặt lịch và trang chính sách.">
        <TextField name="phone" label="Số điện thoại" required defaultValue={val("phone")} errors={e} help="Ví dụ: 0912 345 678" />
        <TextField name="email" label="Email" type="email" required defaultValue={val("email")} errors={e} />
        <TextField name="showroom" label="Địa chỉ showroom" required defaultValue={val("showroom")} errors={e} />
        <TextField name="hours" label="Giờ mở cửa" required defaultValue={val("hours")} errors={e} help="Ví dụ: 8:30–20:00, thứ Hai đến Chủ nhật" />
        <TextField name="description" label="Giới thiệu ngắn" required multiline rows={3} defaultValue={val("description")} errors={e}
          help="Hiện ở chân trang và khi chia sẻ website lên mạng xã hội." />
      </Section>

      <Section title="Mạng xã hội" description="Hiện thành nút nổi ở góc phải màn hình, ở chân trang và menu trên điện thoại. Facebook, TikTok để trống thì không hiện.">
        <TextField name="facebook" label="Facebook" type="url" defaultValue={val("facebook")} errors={e} help="Link trang Facebook, ví dụ https://www.facebook.com/dotihome" />
        <TextField name="tiktok" label="TikTok" type="url" defaultValue={val("tiktok")} errors={e} help="Link kênh TikTok, ví dụ https://www.tiktok.com/@dotihome" />
        <TextField name="zalo" label="Zalo" defaultValue={val("zalo")} errors={e} help="Số điện thoại dùng Zalo (ví dụ 0912 345 678) hoặc link https://zalo.me/…. Để trống thì dùng số điện thoại ở mục Liên hệ." />
      </Section>

      <Section title="Chuyển khoản" description="Hiện cho khách chọn thanh toán chuyển khoản sau khi đặt hàng.">
        <TextField name="bankName" label="Ngân hàng" required defaultValue={val("bankName")} errors={e} help="Ví dụ: Vietcombank, chi nhánh Hà Nội" />
        <TextField name="bankAccount" label="Số tài khoản" required defaultValue={val("bankAccount")} errors={e} />
        <TextField name="bankHolder" label="Chủ tài khoản" required defaultValue={val("bankHolder")} errors={e} help="Viết đúng như trên ngân hàng, thường là chữ in hoa không dấu." />
      </Section>

      <SubmitButton pendingText="Đang lưu…" className="btn btn-primary">Lưu cài đặt</SubmitButton>
    </form>
  );
}
