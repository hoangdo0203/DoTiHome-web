import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { PageTitle, SavedNotice, Table } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Bài viết" };

export default async function AdminPosts({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  const rows = await db.select().from(schema.posts).orderBy(desc(schema.posts.createdAt));
  return (
    <>
      <PageTitle title="Bài viết cẩm nang" action={{ href: "/admin/bai-viet/moi", label: "Viết bài mới" }} />
      <SavedNotice show={sp["da-luu"] === "1"} />
      <Table head={["Tiêu đề", "Chủ đề", "Ngày đăng", "Trạng thái"]} empty={rows.length === 0 && "Chưa có bài viết."}>
        {rows.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3"><Link href={`/admin/bai-viet/${p.id}`} className="link font-semibold">{p.title}</Link></td>
            <td className="px-4 py-3">{p.topic}</td>
            <td className="px-4 py-3 text-ink-soft">{formatDate(p.createdAt)}</td>
            <td className="px-4 py-3">{p.published ? "Đang hiện" : "Bản nháp"}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
