import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { getCategories } from "@/lib/queries";

export const metadata = { title: "Thêm sản phẩm" };

export default async function NewProduct() {
  return (
    <>
      <Link href="/admin/san-pham" className="link text-sm">Tất cả sản phẩm</Link>
      <h1 className="mb-8 mt-3 text-4xl">Thêm sản phẩm</h1>
      <ProductForm categories={await getCategories()} />
    </>
  );
}
