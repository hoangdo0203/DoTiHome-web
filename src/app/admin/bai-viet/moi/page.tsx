import Link from "next/link";
import { PostForm } from "@/components/admin/post-form";

export const metadata = { title: "Viết bài mới" };

export default function NewPost() {
  return (
    <>
      <Link href="/admin/bai-viet" className="link text-sm">Tất cả bài viết</Link>
      <h1 className="mb-8 mt-3 text-4xl">Viết bài mới</h1>
      <PostForm />
    </>
  );
}
