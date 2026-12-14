import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { PageTitle, SavedNotice, Table } from "@/components/admin/ui";

export const metadata = { title: "Dự án" };

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  const rows = await db.select().from(schema.projects).orderBy(desc(schema.projects.year), desc(schema.projects.id));
  return (
    <>
      <PageTitle title="Dự án" action={{ href: "/admin/du-an/moi", label: "Thêm dự án" }} />
      <SavedNotice show={sp["da-luu"] === "1"} />
      <Table head={["Dự án", "Địa điểm", "Diện tích", "Năm", "Trang chủ"]} empty={rows.length === 0 && "Chưa có dự án."}>
        {rows.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3"><Link href={`/admin/du-an/${p.id}`} className="link font-semibold">{p.title}</Link></td>
            <td className="px-4 py-3">{p.location}</td>
            <td className="px-4 py-3">{p.area ? `${p.area} m²` : ""}</td>
            <td className="px-4 py-3">{p.year}</td>
            <td className="px-4 py-3">{p.featured ? "Có" : "Không"}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
