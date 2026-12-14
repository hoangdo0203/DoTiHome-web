"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function SubmitButton({
  children,
  pendingText,
  className = "btn btn-primary",
}: {
  children: React.ReactNode;
  pendingText: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className} aria-disabled={pending}>
      {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
      {pending ? pendingText : children}
    </button>
  );
}

export function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} className="field-error">
      {errors[0]}
    </p>
  );
}

export function FormMessage({ state, onDark = false }: { state: { ok: boolean; message?: string }; onDark?: boolean }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-[6px] px-4 py-3 text-[0.95rem] ${onDark ? "bg-paper " : ""}${state.ok ? (onDark ? "text-ok" : "bg-ok/10 text-ok") : onDark ? "text-danger" : "bg-danger/10 text-danger"}`}
    >
      {state.message}
    </p>
  );
}
