import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProduct } from "@/app/actions/admin";
import { getCategories } from "@/lib/queries";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [product] = id ? await db.select().from(schema.products).where(eq(schema.products.id, id)) : [];
  if (!product) notFound();
  return (
    <>
      <Link href="/admin/san-pham" className="link text-sm">Tất cả sản phẩm</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">{product.name}</h1>
        <div className="flex gap-3">
          <Link href={`/san-pham/${product.slug}`} className="btn btn-outline btn-sm" target="_blank">Xem trên website</Link>
          <DeleteButton action={deleteProduct} id={product.id} what="sản phẩm" />
        </div>
      </div>
      <ProductForm product={product} categories={await getCategories()} />
    </>
  );
}
