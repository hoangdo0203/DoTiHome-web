"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/auth";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";

export function ProfileForm({ defaults }: { defaults: { name: string; phone: string; address: string } }) {
  const [state, action] = useActionState(updateProfile, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} noValidate className="mt-5 space-y-4">
      <div>
        <label htmlFor="name" className="field-label">Họ và tên</label>
        <input id="name" name="name" className="field" defaultValue={v?.name ?? defaults.name} aria-invalid={!!e.name} aria-describedby={e.name ? "name-err" : undefined} />
        <FieldError id="name-err" errors={e.name} />
      </div>
      <div>
        <label htmlFor="phone" className="field-label">Số điện thoại</label>
        <input id="phone" name="phone" type="tel" className="field" defaultValue={v?.phone ?? defaults.phone} aria-invalid={!!e.phone} aria-describedby={e.phone ? "phone-err" : undefined} />
        <FieldError id="phone-err" errors={e.phone} />
      </div>
      <div>
        <label htmlFor="address" className="field-label">Địa chỉ</label>
        <textarea id="address" name="address" rows={3} className="field" defaultValue={v?.address ?? defaults.address} />
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Đang lưu…" className="btn btn-outline btn-sm w-full">Lưu thông tin</SubmitButton>
    </form>
  );
}
