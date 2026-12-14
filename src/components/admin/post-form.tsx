"use client";

import { useActionState } from "react";
import type { Post } from "@/db/schema";
import { savePost } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { initialFormState } from "@/lib/validation";
import { CheckField, ImagesField, TextField } from "./fields";

export function PostForm({ post }: { post?: Post }) {
  const [state, action] = useActionState(savePost, initialFormState);
  const e = state.errors ?? {};
  const v = state.values;
  const val = (k: keyof Post) => v?.[k] ?? (post?.[k] as string | number | null | undefined) ?? "";
  return (
    <form action={action} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <div className="space-y-5 rounded-[6px] border border-line bg-white p-6">
        <FormMessage state={state} />
        <TextField name="title" label="Tiêu đề" required defaultValue={val("title")} errors={e} />
        <TextField name="slug" label="Đường dẫn" defaultValue={val("slug")} errors={e} help="Để trống sẽ tự tạo từ tiêu đề." />
        <TextField name="excerpt" label="Đoạn giới thiệu" multiline rows={2} defaultValue={val("excerpt")} errors={e} help="Hiện ở danh sách bài và khi chia sẻ lên mạng xã hội." />
        <TextField name="body" label="Nội dung" required multiline rows={16} defaultValue={val("body")} errors={e} help="Dòng bắt đầu bằng ## là tiêu đề mục. Cách một dòng trống để xuống đoạn." />
      </div>
      <div className="h-fit space-y-5 rounded-[6px] border border-line bg-white p-6 xl:sticky xl:top-8">
        <ImagesField name="cover" label="Ảnh bìa" single defaultValue={String(val("cover"))} errors={e} />
        <TextField name="topic" label="Chủ đề" defaultValue={val("topic")} errors={e} help="Ví dụ: Chất liệu, Bố trí, Chi phí." />
        <TextField name="readMinutes" label="Số phút đọc" type="number" inputMode="numeric" required defaultValue={val("readMinutes") || 5} errors={e} />
        <CheckField name="published" label="Hiện trên website" defaultChecked={v ? v.published === "on" : post?.published ?? true} />
        <SubmitButton pendingText="Đang lưu…" className="btn btn-primary w-full">{post ? "Lưu thay đổi" : "Đăng bài"}</SubmitButton>
      </div>
    </form>
  );
}
