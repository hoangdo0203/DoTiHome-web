import Image from "next/image";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { PageTitle, SavedNotice, Table } from "@/components/admin/ui";
import { formatVnd } from "@/lib/format";

export const metadata = { title: "Sản phẩm" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  const rows = await db
    .select({ p: schema.products, c: schema.categories })
    .from(schema.products)
    .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .orderBy(asc(schema.categories.sort), asc(schema.products.name));

  return (
    <>
      <PageTitle title="Sản phẩm" description={`${rows.length} sản phẩm`} action={{ href: "/admin/san-pham/moi", label: "Thêm sản phẩm" }} />
      <SavedNotice show={sp["da-luu"] === "1"} />
      <Table head={["Sản phẩm", "Danh mục", "Giá", "Tồn kho", "Hiển thị"]} empty={rows.length === 0 && "Chưa có sản phẩm."}>
        {rows.map(({ p, c }) => (
          <tr key={p.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/san-pham/${p.id}`} className="flex items-center gap-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-[4px] bg-plaster">
                  {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" unoptimized={p.images[0].startsWith("/uploads/")} />}
                </span>
                <span className="link font-semibold">{p.name}</span>
              </Link>
            </td>
            <td className="px-4 py-3">{c?.name ?? "Chưa phân loại"}</td>
            <td className="px-4 py-3">
              {p.contactPrice ? <span className="font-semibold">Giá liên hệ</span> : p.salePrice ? (<><span className="font-semibold text-sale">{formatVnd(p.salePrice)}</span><br /><span className="text-ink-soft line-through">{formatVnd(p.price)}</span></>) : formatVnd(p.price)}
            </td>
            <td className={`px-4 py-3 font-semibold ${p.stock <= 0 ? "text-danger" : p.stock <= 3 ? "text-sale" : ""}`}>{p.stock}</td>
            <td className="px-4 py-3">{p.active ? (p.featured ? "Đang bán, nổi bật" : "Đang bán") : "Đã ẩn"}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
