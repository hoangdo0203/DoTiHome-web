"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, initialFormState);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage state={state} />
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field"
          defaultValue={state.values?.email} aria-invalid={!!e.email} aria-describedby={e.email ? "email-err" : undefined} />
        <FieldError id="email-err" errors={e.email} />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Mật khẩu</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field"
          aria-invalid={!!e.password} aria-describedby={e.password ? "password-err" : undefined} />
        <FieldError id="password-err" errors={e.password} />
      </div>
      <SubmitButton pendingText="Đang đăng nhập…" className="btn btn-primary w-full">Đăng nhập</SubmitButton>
    </form>
  );
}
