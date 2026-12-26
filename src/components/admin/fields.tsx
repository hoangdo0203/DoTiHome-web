"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { Loader2, Upload } from "lucide-react";
import { uploadImage } from "@/app/actions/admin";
import { FieldError } from "@/components/form-bits";

const previewable = (u: string) =>
  /^\/uploads\/[\w.-]+$/.test(u) ||
  /^https:\/\/images\.unsplash\.com\//.test(u) ||
  /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\//.test(u);

type Errors = Record<string, string[] | undefined>;

export function TextField({
  name,
  label,
  defaultValue,
  errors,
  type = "text",
  help,
  multiline,
  rows = 4,
  required,
  inputMode,
}: {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  errors: Errors;
  type?: string;
  help?: string;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  inputMode?: "numeric" | "text";
}) {
  const err = errors[name];
  const describedBy = err ? `${name}-err` : help ? `${name}-help` : undefined;
  const common = {
    id: name,
    name,
    defaultValue: defaultValue ?? "",
    className: "field",
    "aria-invalid": !!err,
    "aria-describedby": describedBy,
    required,
  };
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {!required && <span className="font-normal text-ink-soft"> (không bắt buộc)</span>}
      </label>
      {multiline ? <textarea rows={rows} {...common} /> : <input type={type} inputMode={inputMode} {...common} />}
      {err ? <FieldError id={`${name}-err`} errors={err} /> : help && <p id={`${name}-help`} className="field-help">{help}</p>}
    </div>
  );
}

export function CheckField({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-moss" />
      <span className="font-medium">{label}</span>
    </label>
  );
}

/** Danh sách ảnh: mỗi dòng một đường dẫn; nút tải ảnh sẽ thêm dòng mới. */
export function ImagesField({
  name = "images",
  label = "Ảnh",
  defaultValue,
  errors,
  single = false,
  fit = "cover",
  help,
}: {
  name?: string;
  label?: string;
  defaultValue: string;
  errors: Errors;
  single?: boolean;
  fit?: "cover" | "contain";
  help?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const urls = value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const err = errors[name];

  function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    const fd = new FormData();
    fd.set("file", file);
    // Đặt tên file ảnh theo tên sản phẩm (hoặc tiêu đề bài viết, dự án) đang nhập trong form.
    const form = fileRef.current?.form;
    const named = form?.elements.namedItem("name") ?? form?.elements.namedItem("title");
    if (named instanceof HTMLInputElement && named.value.trim()) fd.set("hint", named.value);
    start(async () => {
      const res = await uploadImage(fd);
      if (res.error) setUploadError(res.error);
      else if (res.url) setValue((v) => (single ? res.url! : [...v.split(/\r?\n/).filter((s) => s.trim()), res.url!].join("\n")));
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  return (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      {single ? (
        <input id={name} name={name} value={value} onChange={(e) => setValue(e.target.value)} className="field"
          aria-invalid={!!err} aria-describedby={`${name}-help`} />
      ) : (
        <textarea id={name} name={name} rows={4} value={value} onChange={(e) => setValue(e.target.value)} className="field font-mono text-sm"
          aria-invalid={!!err} aria-describedby={`${name}-help`} />
      )}
      <p id={`${name}-help`} className="field-help">
        {help ? `${help} ` : ""}{single ? "Đường dẫn ảnh." : "Mỗi dòng một ảnh, ảnh đầu tiên là ảnh đại diện."} Dùng nút bên dưới để tải ảnh từ máy (tối đa 4 MB).
      </p>
      <FieldError id={`${name}-err`} errors={err} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" id={`${name}-file`}
          onChange={(e) => onFile(e.target.files?.[0])} />
        <label htmlFor={`${name}-file`} className={`btn btn-outline btn-sm ${pending ? "pointer-events-none opacity-60" : ""}`}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
          {pending ? "Đang tải ảnh…" : "Tải ảnh lên"}
        </label>
        {uploadError && <p role="alert" className="text-sm text-danger">{uploadError}</p>}
      </div>
      {urls.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3" aria-label="Xem trước ảnh">
          {urls.map((u, i) => (
            <li key={u + i} className={`relative overflow-hidden rounded-[4px] ${fit === "contain" ? "h-24 w-48 border border-line bg-paper" : "size-24 bg-plaster"}`}>
              {previewable(u) && <Image src={u} alt="" fill sizes="192px" className={fit === "contain" ? "object-contain p-2" : "object-cover"} unoptimized={u.startsWith("/uploads/")} />}
              {i === 0 && !single && <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 text-[11px] text-paper">Đại diện</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
