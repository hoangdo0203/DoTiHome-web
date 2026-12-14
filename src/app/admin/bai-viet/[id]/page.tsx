import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { PostForm } from "@/components/admin/post-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deletePost } from "@/app/actions/admin";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [post] = id ? await db.select().from(schema.posts).where(eq(schema.posts.id, id)) : [];
  if (!post) notFound();
  return (
    <>
      <Link href="/admin/bai-viet" className="link text-sm">Tất cả bài viết</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="max-w-3xl text-4xl">{post.title}</h1>
        <div className="flex gap-3">
          <Link href={`/cam-nang/${post.slug}`} className="btn btn-outline btn-sm" target="_blank">Xem trên website</Link>
          <DeleteButton action={deletePost} id={post.id} what="bài viết" />
        </div>
      </div>
      <PostForm post={post} />
    </>
  );
}
