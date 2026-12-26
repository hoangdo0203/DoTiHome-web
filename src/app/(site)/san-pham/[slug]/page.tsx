import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Heart, MessageCircle, Phone, Ruler, ShieldCheck, Truck } from "lucide-react";
import { db, schema } from "@/db";
import { Gallery } from "@/components/gallery";
import { ProductBuyBox } from "@/components/product-buy-box";
import { ProductCard } from "@/components/product-card";
import { RichText } from "@/components/rich-text";
import { toggleWishlist } from "@/app/actions/wishlist";
import { getSession } from "@/lib/auth";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { formatVnd } from "@/lib/format";
import { lowestPricing, payPrice } from "@/lib/variants";
import { getSettings, phoneHref, zaloContact } from "@/lib/settings";
import { absoluteUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const row = await getProductBySlug(slug);
  if (!row) return { title: "Không tìm thấy sản phẩm" };
  const { product } = row;
  return {
    title: product.name,
    description: product.shortDesc ?? undefined,
    // Một địa chỉ chính cho mỗi sản phẩm (bỏ qua ?tham-so khi Google gộp trang trùng).
    alternates: { canonical: `/san-pham/${product.slug}` },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: site.name,
      title: product.name,
      description: product.shortDesc ?? undefined,
      url: `/san-pham/${product.slug}`,
      images: product.images.slice(0, 1).map((src) => ({ url: absoluteUrl(src), alt: product.name })),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const row = await getProductBySlug(slug);
  if (!row) notFound();
  const { product, category } = row;

  const [related, session, settings] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId),
    getSession(),
    getSettings(),
  ]);
  let saved = false;
  if (session) {
    const found = await db
      .select()
      .from(schema.wishlist)
      .where(and(eq(schema.wishlist.userId, session.uid), eq(schema.wishlist.productId, product.id)));
    saved = found.length > 0;
  }

  const specs = [
    ["Chất liệu", product.material],
    ["Kích thước", product.dimensions],
    ["Màu sắc", product.color],
    ["Bảo hành", product.warranty],
  ].filter(([, v]) => v) as [string, string][];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: absoluteUrl(`/san-pham/${product.slug}`),
    // Google cần địa chỉ ảnh đầy đủ (https://...), không nhận "/uploads/..." một cách chắc chắn.
    image: product.images.map(absoluteUrl),
    description: product.shortDesc ?? undefined,
    sku: `DTH-${product.id}`,
    ...(category ? { category: category.name } : {}),
    ...(product.material ? { material: product.material } : {}),
    ...(product.color ? { color: product.color } : {}),
    brand: { "@type": "Brand", name: site.name },
    // Giá liên hệ: không khai báo giá với Google.
    ...(!product.contactPrice && {
      offers: {
        "@type": "Offer",
        url: absoluteUrl(`/san-pham/${product.slug}`),
        itemCondition: "https://schema.org/NewCondition",
        priceCurrency: "VND",
        price: payPrice(lowestPricing(product)),
        availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }),
  };

  return (
    <div className="container-page py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Đường dẫn" className="text-sm text-ink-soft">
        <Link href="/san-pham" className="hover:text-ink">Sản phẩm</Link>
        {category && (
          <>
            <span aria-hidden> / </span>
            <Link href={`/san-pham?danh-muc=${category.slug}`} className="hover:text-ink">{category.name}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <Gallery images={product.images} alt={product.name} />

        <div className="lg:pt-4">
          <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
          {product.shortDesc && <p className="mt-4 text-lg text-ink-soft">{product.shortDesc}</p>}
          <ProductBuyBox
            product={product}
            contact={
              <>
                <a href={zaloContact(settings)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <MessageCircle className="size-5" aria-hidden />
                  Nhắn Zalo hỏi giá
                </a>
                <a href={phoneHref(settings.phone)} className="btn btn-outline">
                  <Phone className="size-5" aria-hidden />
                  {settings.phone}
                </a>
              </>
            }
            stockNote={
              <p className={`mt-2 text-sm font-medium ${product.stock > 0 ? "text-ok" : "text-danger"}`}>
                {product.stock > 0
                  ? product.stock <= 3
                    ? `Còn ${product.stock} sản phẩm tại kho`
                    : "Còn hàng, giao trong 3–5 ngày"
                  : "Tạm hết hàng. Gọi để đặt sản xuất theo yêu cầu."}
              </p>
            }
          >
            <form action={toggleWishlist}>
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="back" value={`/san-pham/${product.slug}`} />
              <button
                type="submit"
                className="btn btn-outline size-12 !min-h-12 !p-0"
                aria-pressed={saved}
                aria-label={saved ? "Bỏ khỏi danh sách yêu thích" : "Thêm vào danh sách yêu thích"}
                title={saved ? "Đã lưu vào yêu thích" : "Lưu vào yêu thích"}
              >
                <Heart className={`size-5 ${saved ? "fill-sale text-sale" : ""}`} aria-hidden />
              </button>
            </form>
          </ProductBuyBox>

          <ul className="mt-8 space-y-3 border-y border-line py-6 text-[0.95rem]">
            <li className="flex gap-3">
              <Truck className="size-5 shrink-0 text-walnut" aria-hidden />
              Giao và lắp đặt miễn phí nội thành cho đơn từ {formatVnd(site.shipping.freeFrom)}
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="size-5 shrink-0 text-walnut" aria-hidden />
              Đổi trả trong 7 ngày nếu lỗi sản xuất
            </li>
            <li className="flex gap-3">
              <Ruler className="size-5 shrink-0 text-walnut" aria-hidden />
              Cần kích thước khác?{" "}
              <Link href="/dich-vu/dong-do-theo-yeu-cau" className="link font-semibold">Đặt làm theo yêu cầu</Link>
            </li>
          </ul>

          {specs.length > 0 && (
            <section className="mt-8" aria-labelledby="thong-so">
              <h2 id="thong-so" className="font-sans text-lg font-semibold">Thông số</h2>
              <dl className="mt-3 divide-y divide-line">
                {specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-3 text-[0.95rem]">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section className="mt-8" aria-labelledby="mo-ta">
            <h2 id="mo-ta" className="font-sans text-lg font-semibold">Mô tả</h2>
            <RichText text={product.description} className="prose-dt mt-3 !text-base" />
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="lien-quan" className="mt-24">
          <h2 id="lien-quan" className="text-3xl">Có thể bạn cũng thích</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
