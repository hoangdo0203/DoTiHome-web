"use client";

import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(register, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} noValidate className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage state={state} />
      <div>
        <label htmlFor="name" className="field-label">Họ và tên</label>
        <input id="name" name="name" autoComplete="name" className="field" defaultValue={v?.name}
          aria-invalid={!!e.name} aria-describedby={e.name ? "name-err" : undefined} />
        <FieldError id="name-err" errors={e.name} />
      </div>
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" className="field" defaultValue={v?.email}
          aria-invalid={!!e.email} aria-describedby={e.email ? "email-err" : undefined} />
        <FieldError id="email-err" errors={e.email} />
      </div>
      <div>
        <label htmlFor="phone" className="field-label">Số điện thoại</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" defaultValue={v?.phone}
          aria-invalid={!!e.phone} aria-describedby={e.phone ? "phone-err" : undefined} />
        <FieldError id="phone-err" errors={e.phone} />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Mật khẩu</label>
        <input id="password" name="password" type="password" autoComplete="new-password" className="field"
          aria-invalid={!!e.password} aria-describedby={e.password ? "password-err" : "password-help"} />
        {e.password ? <FieldError id="password-err" errors={e.password} /> : <p id="password-help" className="field-help">Ít nhất 8 ký tự.</p>}
      </div>
      <SubmitButton pendingText="Đang tạo tài khoản…" className="btn btn-primary w-full">Tạo tài khoản</SubmitButton>
    </form>
  );
}
