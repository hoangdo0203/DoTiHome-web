"use client";

import { useActionState } from "react";
import type { Project } from "@/db/schema";
import { saveProject } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";
import { CheckField, ImagesField, TextField } from "./fields";

export function ProjectForm({ project }: { project?: Project }) {
  const [state, action] = useActionState(saveProject, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  const val = (k: keyof Project) => v?.[k] ?? (project?.[k] as string | number | null | undefined) ?? "";
  return (
    <form action={action} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="space-y-5 rounded-[6px] border border-line bg-white p-6">
        <FormMessage state={state} />
        <TextField name="title" label="Tên dự án" required defaultValue={val("title")} errors={e} />
        <TextField name="slug" label="Đường dẫn" defaultValue={val("slug")} errors={e} help="Để trống sẽ tự tạo từ tên." />
        <TextField name="summary" label="Tóm tắt" multiline rows={2} defaultValue={val("summary")} errors={e} />
        <TextField name="body" label="Nội dung" multiline rows={10} defaultValue={val("body")} errors={e} help="Dòng bắt đầu bằng ## là tiêu đề mục. Cách một dòng trống để xuống đoạn." />
        <ImagesField defaultValue={v?.images ?? project?.images.join("\n") ?? ""} errors={e} />
      </div>
      <div className="h-fit space-y-5 rounded-[6px] border border-line bg-white p-6 xl:sticky xl:top-8">
        <TextField name="location" label="Địa điểm" defaultValue={val("location")} errors={e} />
        <TextField name="area" label="Diện tích (m²)" type="number" inputMode="numeric" defaultValue={val("area")} errors={e} />
        <TextField name="style" label="Phong cách" defaultValue={val("style")} errors={e} />
        <TextField name="scope" label="Hạng mục" defaultValue={val("scope")} errors={e} />
        <TextField name="year" label="Năm hoàn thành" type="number" inputMode="numeric" defaultValue={val("year")} errors={e} />
        <CheckField name="featured" label="Hiện ở trang chủ" defaultChecked={v ? v.featured === "on" : project?.featured ?? false} />
        <SubmitButton pendingText="Đang lưu…" className="btn btn-primary w-full">{project ? "Lưu thay đổi" : "Thêm dự án"}</SubmitButton>
      </div>
    </form>
  );
}
