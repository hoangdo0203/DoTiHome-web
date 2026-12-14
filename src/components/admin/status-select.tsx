import { AutoSubmitSelect } from "@/components/auto-submit-select";

/** Form nhỏ đổi trạng thái; tự gửi khi chọn. */
export function StatusSelect({
  action,
  id,
  value,
  options,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  id: number;
  value: string;
  options: Record<string, string>;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`st-${id}`} className="sr-only">{label}</label>
      <AutoSubmitSelect
        id={`st-${id}`}
        name="status"
        defaultValue={value}
        options={Object.entries(options).map(([v, l]) => ({ value: v, label: l }))}
      />
      <noscript><button type="submit" className="btn btn-outline btn-sm mt-1">Lưu</button></noscript>
    </form>
  );
}
