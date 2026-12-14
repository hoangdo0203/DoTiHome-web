"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CircleCheck } from "lucide-react";
import { createBooking } from "@/app/actions/booking";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { estimate, services } from "@/lib/services";
import { formatVndShort } from "@/lib/format";
import { initialFormState } from "@/lib/validation";

const propertyTypes = ["Căn hộ chung cư", "Nhà phố", "Biệt thự", "Văn phòng", "Khác"];

type Defaults = { name: string; phone: string; email: string };

export function BookingForm({
  initialService,
  initialTier,
  defaults,
}: {
  initialService?: string;
  initialTier?: string;
  defaults: Defaults;
}) {
  const [state, action] = useActionState(createBooking, initialFormState);
  const v = state.values;
  const e = state.errors ?? {};

  const firstService = services.find((s) => s.slug === (v?.service || initialService)) ?? services[0];
  const [serviceSlug, setServiceSlug] = useState(firstService.slug);
  const service = services.find((s) => s.slug === serviceSlug)!;
  const [tierId, setTierId] = useState(
    service.tiers.find((t) => t.id === (v?.tier || initialTier))?.id ?? service.tiers[1].id,
  );
  const [area, setArea] = useState(v?.area || "70");
  const est = estimate(serviceSlug, tierId, Number(area));

  if (state.ok) {
    return (
      <div className="mt-12 max-w-2xl rounded-[6px] border-[1.5px] border-ok bg-white p-8" role="status">
        <CircleCheck className="size-10 text-ok" aria-hidden />
        <p className="mt-4 font-display text-3xl">Đã đặt lịch</p>
        <p className="mt-2 text-ink-soft">{state.message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/du-an" className="btn btn-primary">Xem dự án đã làm</Link>
          <Link href="/san-pham" className="btn btn-outline">Xem sản phẩm</Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px]">
      <div className="space-y-10">
        <fieldset className="space-y-5">
          <legend className="font-display text-2xl">Công trình của bạn</legend>

          <div>
            <span className="field-label" id="svc-label">Dịch vụ</span>
            <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="svc-label">
              {services.map((s) => (
                <label key={s.slug} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[6px] border-[1.5px] border-line bg-white px-4 py-3 text-[0.95rem] font-medium has-[:checked]:border-moss has-[:checked]:bg-moss/5">
                  <input
                    type="radio"
                    name="service"
                    value={s.slug}
                    checked={serviceSlug === s.slug}
                    onChange={() => {
                      setServiceSlug(s.slug);
                      setTierId(s.tiers[1].id);
                    }}
                    className="size-4 accent-moss"
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="tier" className="field-label">Mức vật liệu</label>
              <select id="tier" name="tier" value={tierId} onChange={(ev) => setTierId(ev.target.value)} className="field cursor-pointer">
                {service.tiers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="area" className="field-label">Diện tích ({service.unit})</label>
              <input
                id="area"
                name="area"
                type="number"
                inputMode="numeric"
                min={5}
                max={5000}
                value={area}
                onChange={(ev) => setArea(ev.target.value)}
                className="field"
                aria-invalid={!!e.area}
                aria-describedby={e.area ? "area-err" : "area-help"}
              />
              {e.area ? (
                <FieldError id="area-err" errors={e.area} />
              ) : (
                <p id="area-help" className="field-help">
                  {est && (
                    <span className="mb-1 block font-semibold text-ink lg:hidden">
                      Ước tính {formatVndShort(est.low)} đến {formatVndShort(est.high)}.{" "}
                    </span>
                  )}
                  {service.unit === "m dài" ? "Tổng chiều dài các tủ cần đóng." : "Diện tích sàn cần làm nội thất."}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="propertyType" className="field-label">Loại công trình</label>
              <select id="propertyType" name="propertyType" defaultValue={v?.propertyType || propertyTypes[0]} className="field cursor-pointer">
                {propertyTypes.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="preferredDate" className="field-label">Ngày muốn khảo sát</label>
              <input id="preferredDate" name="preferredDate" type="date" defaultValue={v?.preferredDate} className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="field-label">Địa chỉ công trình</label>
            <input id="address" name="address" defaultValue={v?.address} placeholder="Tên dự án, quận/huyện" className="field" />
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="font-display text-2xl">Liên hệ</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="field-label">Họ và tên</label>
              <input id="name" name="name" autoComplete="name" defaultValue={v?.name ?? defaults.name} className="field"
                aria-invalid={!!e.name} aria-describedby={e.name ? "name-err" : undefined} />
              <FieldError id="name-err" errors={e.name} />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">Số điện thoại</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v?.phone ?? defaults.phone} className="field"
                aria-invalid={!!e.phone} aria-describedby={e.phone ? "phone-err" : undefined} />
              <FieldError id="phone-err" errors={e.phone} />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="field-label">Email <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
            <input id="email" name="email" type="email" autoComplete="email" defaultValue={v?.email ?? defaults.email} className="field"
              aria-invalid={!!e.email} aria-describedby={e.email ? "email-err" : undefined} />
            <FieldError id="email-err" errors={e.email} />
          </div>
          <div>
            <label htmlFor="note" className="field-label">Mong muốn của bạn <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
            <textarea id="note" name="note" rows={3} defaultValue={v?.note} className="field"
              placeholder="Số người ở, phong cách thích, thời gian muốn dọn vào…" />
          </div>
        </fieldset>
      </div>

      <aside aria-label="Ước tính chi phí" className="h-fit rounded-[6px] bg-ink p-7 text-paper lg:sticky lg:top-24">
        <p className="text-sm text-paper/70">Chi phí tham khảo cho {service.name.toLowerCase()}, gói {service.tiers.find((t) => t.id === tierId)?.name}</p>
        <p className="mt-3 font-display text-4xl leading-tight text-paper" aria-live="polite">
          {est ? (
            <>
              {formatVndShort(est.low)} đến {formatVndShort(est.high)}
            </>
          ) : (
            "Nhập diện tích để xem"
          )}
        </p>
        {est && (
          <p className="mt-2 text-sm text-paper/70">
            Tính cho {area} {service.unit}. Giá chính xác có sau buổi khảo sát.
          </p>
        )}
        <ul className="mt-6 space-y-2 border-t border-paper/15 pt-5 text-sm text-paper/85">
          {est?.tier.includes.map((i) => (
            <li key={i} className="flex gap-2">
              <span className="text-oak" aria-hidden>+</span>
              {i}
            </li>
          ))}
        </ul>
        <div className="mt-7 space-y-4">
          <FormMessage state={state} onDark />
          <SubmitButton pendingText="Đang gửi…" className="btn btn-light w-full">Đặt lịch khảo sát miễn phí</SubmitButton>
        </div>
      </aside>
    </form>
  );
}
