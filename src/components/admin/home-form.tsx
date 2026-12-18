"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { saveHome, uploadImage } from "@/app/actions/admin";
import { FieldError, FormMessage, SubmitButton } from "@/components/form-bits";
import { defaultHome, swatchCss, swatchPresets, type HomeContent, type Material } from "@/lib/home-defaults";
import { initialFormState } from "@/lib/validation";

type TextKey = { [K in keyof HomeContent]: HomeContent[K] extends string ? K : never }[keyof HomeContent];
type ShowKey = { [K in keyof HomeContent]: HomeContent[K] extends boolean ? K : never }[keyof HomeContent];

function Section({
  title,
  description,
  show,
  children,
}: {
  title: string;
  description?: string;
  show?: { name: ShowKey; checked: boolean };
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[6px] border border-line bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold">{title}</h2>
          {description && <p className="mt-1 text-[0.95rem] text-ink-soft">{description}</p>}
        </div>
        {show && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line px-4 text-sm font-medium">
            <input type="checkbox" name={show.name} defaultChecked={show.checked} className="size-5 accent-moss" />
            Hiện trên trang chủ
          </label>
        )}
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Text({
  name,
  label,
  value,
  placeholder,
  errors,
  multiline,
}: {
  name: string;
  label: string;
  value: string;
  placeholder: string;
  errors?: string[];
  multiline?: boolean;
}) {
  const props = {
    id: name,
    name,
    defaultValue: value,
    placeholder,
    className: "field",
    "aria-invalid": !!errors,
    "aria-describedby": errors ? `${name}-err` : undefined,
  };
  return (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      {multiline ? <textarea rows={3} {...props} /> : <input type="text" {...props} />}
      <FieldError id={`${name}-err`} errors={errors} />
    </div>
  );
}

function MaterialImage({ value, onChange, index }: { value: string; onChange: (v: string) => void; index: number }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const id = `material-${index}-image`;
  function onFile(file: File | undefined, input: HTMLInputElement) {
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.set("file", file);
    start(async () => {
      const res = await uploadImage(fd);
      if (res.error) setError(res.error);
      else if (res.url) onChange(res.url);
      input.value = "";
    });
  }
  const previewable = /^\/uploads\/[\w.-]+$/.test(value) || /^https:\/\/(images\.unsplash\.com|[\w-]+\.public\.blob\.vercel-storage\.com)\//.test(value);
  return (
    <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
      <div className="relative aspect-[3/1] overflow-hidden rounded-[4px] bg-plaster">
        {previewable && <Image src={value} alt="" fill sizes="160px" className="object-cover" unoptimized={value.startsWith("/uploads/")} />}
      </div>
      <div>
        <label htmlFor={id} className="field-label">Ảnh nền slide</label>
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field text-sm" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input type="file" id={`${id}-file`} accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0], e.target)} />
          <label htmlFor={`${id}-file`} className={`btn btn-outline btn-sm ${pending ? "pointer-events-none opacity-60" : ""}`}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
            {pending ? "Đang tải ảnh…" : "Tải ảnh lên"}
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        </div>
        <p className="field-help">Ảnh ngang rộng (khoảng 3:1), từ 1920px, tối đa 4 MB. Để trống phần bên trái ảnh cho chữ.</p>
      </div>
    </div>
  );
}

function MaterialsEditor({ initial, errors }: { initial: Material[]; errors?: string[] }) {
  const [items, setItems] = useState<Material[]>(initial);
  const update = (i: number, patch: Partial<Material>) => setItems((list) => list.map((m, j) => (j === i ? { ...m, ...patch } : m)));
  const move = (i: number, d: -1 | 1) =>
    setItems((list) => {
      const next = [...list];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const add = () => setItems((list) => [...list, { name: "", note: "", image: "", alt: "", query: "", swatch: "go-sang" }]);

  return (
    <div>
      <input type="hidden" name="materials" value={JSON.stringify(items)} />
      <FieldError id="materials-err" errors={errors} />
      <ol className="space-y-4">
        {items.map((m, i) => {
          const custom = m.swatch.startsWith("#");
          return (
            <li key={i} className="rounded-[6px] border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2.5 font-semibold">
                  <span className="size-7 rounded-full ring-1 ring-black/10" style={{ background: swatchCss(m.swatch) }} aria-hidden />
                  {m.name || `Slide ${i + 1}`}
                </p>
                <div className="flex gap-1">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ${m.name || "chất liệu"} lên trước`}>
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Đưa ${m.name || "chất liệu"} xuống sau`}>
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                  <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => setItems((list) => list.filter((_, j) => j !== i))} aria-label={`Xóa ${m.name || "chất liệu"}`}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`m${i}-name`} className="field-label">Tên (khung nhỏ)</label>
                  <input id={`m${i}-name`} value={m.name} onChange={(e) => update(i, { name: e.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor={`m${i}-query`} className="field-label">Từ khóa tìm sản phẩm <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
                  <input id={`m${i}-query`} value={m.query} onChange={(e) => update(i, { query: e.target.value })} placeholder={m.name} className="field" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`m${i}-note`} className="field-label">Mô tả ngắn (dưới khung tên)</label>
                  <textarea id={`m${i}-note`} rows={2} value={m.note} onChange={(e) => update(i, { note: e.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor={`m${i}-swatch`} className="field-label">Ô màu</label>
                  <div className="flex gap-2">
                    <select id={`m${i}-swatch`} value={custom ? "mau" : m.swatch} className="field"
                      onChange={(e) => update(i, { swatch: e.target.value === "mau" ? "#8a6a4a" : e.target.value })}>
                      {Object.entries(swatchPresets).map(([k, p]) => (
                        <option key={k} value={k}>{p.label}</option>
                      ))}
                      <option value="mau">Màu trơn tự chọn</option>
                    </select>
                    {custom && (
                      <input type="color" value={m.swatch} onChange={(e) => update(i, { swatch: e.target.value })}
                        className="h-12 w-14 shrink-0 cursor-pointer rounded border border-line" aria-label="Chọn màu" />
                    )}
                  </div>
                </div>
                <div>
                  <label htmlFor={`m${i}-alt`} className="field-label">Mô tả ảnh cho người khiếm thị <span className="font-normal text-ink-soft">(không bắt buộc)</span></label>
                  <input id={`m${i}-alt`} value={m.alt} onChange={(e) => update(i, { alt: e.target.value })} placeholder={m.name} className="field" />
                </div>
                <div className="sm:col-span-2">
                  <MaterialImage index={i} value={m.image} onChange={(image) => update(i, { image })} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn btn-outline btn-sm" onClick={add} disabled={items.length >= 8}>
          <Plus className="size-4" aria-hidden /> Thêm slide
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setItems(defaultHome.materials)}>
          <RotateCcw className="size-4" aria-hidden /> Khôi phục 4 slide mặc định
        </button>
      </div>
      <p className="field-help">Từ 2 slide trở lên thì banner có nút chuyển và tự trượt. Xóa hết thì trang chủ dùng lại 4 slide mặc định.</p>
    </div>
  );
}

export function HomeForm({ saved }: { saved: Partial<HomeContent> }) {
  const [state, action] = useActionState(saveHome, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  const text = (k: TextKey) => v?.[k] ?? (saved[k] as string | undefined) ?? "";
  const shown = (k: ShowKey) => (v ? v[k] === "on" : (saved[k] as boolean | undefined) ?? true);
  const materials = (() => {
    if (v?.materials) {
      try {
        return JSON.parse(v.materials) as Material[];
      } catch {}
    }
    return saved.materials?.length ? saved.materials : defaultHome.materials;
  })();
  const t = (k: TextKey, label: string, multiline = false) => (
    <Text name={k} label={label} value={text(k)} placeholder={defaultHome[k]} errors={e[k]} multiline={multiline} />
  );

  return (
    <form action={action} noValidate className="max-w-4xl space-y-6">
      <p className="rounded-[6px] bg-oak-light px-4 py-3 text-[0.95rem]">
        Ô nào để trống thì trang chủ dùng nội dung mặc định (chữ mờ trong ô). Lưu xong, trang chủ đổi ngay.
      </p>
      <FormMessage state={state} />

      <Section title="Phần đầu trang (hero)" description="Banner trượt toàn chiều ngang ở đầu trang chủ, tự chuyển sau 6 giây.">
        <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
          {t("heroTitle", "Tiêu đề trang (ẩn, chỉ dùng cho Google)")}
          {t("heroPrimaryLabel", "Chữ trên nút của banner")}
        </div>
        {/* Giữ các ô cũ (ẩn) để lưu lại không làm mất nội dung đã có */}
        <input type="hidden" name="heroIntro" value={text("heroIntro")} />
        <input type="hidden" name="heroMaterialsLabel" value={text("heroMaterialsLabel")} />
        <input type="hidden" name="heroSecondaryLabel" value={text("heroSecondaryLabel")} />
        <div>
          <h3 className="font-sans font-semibold">Các slide của banner</h3>
          <p className="mb-4 mt-1 text-[0.95rem] text-ink-soft">Mỗi mục là một slide: Tên hiện trong khung nhỏ, Mô tả ngắn là dòng chữ ngay bên dưới, nút dẫn tới sản phẩm theo từ khóa.</p>
          <MaterialsEditor initial={materials} errors={e.materials} />
        </div>
      </Section>

      <Section title="Danh mục sản phẩm" description="Ảnh và tên danh mục lấy từ danh mục sản phẩm." show={{ name: "showCategories", checked: shown("showCategories") }}>
        {t("categoriesTitle", "Tiêu đề")}
      </Section>

      <Section title="Sản phẩm nổi bật" description="Hiện các sản phẩm được tích Nổi bật trong mục Sản phẩm." show={{ name: "showFeatured", checked: shown("showFeatured") }}>
        {t("featuredTitle", "Tiêu đề")}
        {t("featuredDescription", "Mô tả", true)}
      </Section>

      <Section title="Cam kết" description="4 ô ngắn dưới phần sản phẩm nổi bật. Biểu tượng giữ theo thứ tự: xưởng, bảo hành, giao hàng, đo đạc." show={{ name: "showCommitments", checked: shown("showCommitments") }}>
        <div className="grid gap-5 sm:grid-cols-2">
          {defaultHome.commitments.map((d, i) => (
            <div key={i} className="space-y-3 rounded-[6px] border border-line p-4">
              <Text name={`commitment${i}Title`} label={`Ô ${i + 1}: tiêu đề`} value={v?.[`commitment${i}Title`] ?? saved.commitments?.[i]?.title ?? ""} placeholder={d.title} errors={e.commitments && i === 0 ? e.commitments : undefined} />
              <Text name={`commitment${i}Body`} label={`Ô ${i + 1}: mô tả`} value={v?.[`commitment${i}Body`] ?? saved.commitments?.[i]?.body ?? ""} placeholder={d.body} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Dịch vụ và quy trình" description="Khối nền tối. Danh sách dịch vụ và các bước quy trình giữ nguyên." show={{ name: "showServices", checked: shown("showServices") }}>
        {t("servicesTitle", "Tiêu đề", true)}
        <div className="grid gap-5 sm:grid-cols-2">
          {t("servicesButton", "Chữ trên nút")}
          {t("processTitle", "Tiêu đề quy trình")}
        </div>
      </Section>

      <Section title="Dự án" description="Hiện 3 dự án được tích Nổi bật trong mục Dự án." show={{ name: "showProjects", checked: shown("showProjects") }}>
        {t("projectsTitle", "Tiêu đề")}
      </Section>

      <Section title="Cẩm nang" description="Hiện 3 bài viết mới nhất." show={{ name: "showPosts", checked: shown("showPosts") }}>
        {t("postsTitle", "Tiêu đề")}
      </Section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-4 border-t border-line bg-paper/95 px-1 py-4 backdrop-blur">
        <SubmitButton pendingText="Đang lưu…" className="btn btn-primary">Lưu trang chủ</SubmitButton>
        <a href="/" target="_blank" className="link text-sm font-semibold">Xem trang chủ</a>
      </div>
    </form>
  );
}
