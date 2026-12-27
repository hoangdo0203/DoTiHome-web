import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { site } from "@/lib/site";
import { optionsOf, sizePricing } from "@/lib/variants";

/**
 * Nguồn dữ liệu sản phẩm cho Google Merchant Center (danh sách miễn phí trên Google Mua sắm, Hình ảnh, Tìm kiếm).
 * Thêm địa chỉ https://dotihome.com.vn/google-merchant.xml vào Merchant Center > Sản phẩm > Nguồn dữ liệu,
 * Google sẽ tự tải lại mỗi ngày nên sửa giá hay ảnh trong /admin là nguồn cũng đổi theo.
 *
 * Chỉ đưa lên sản phẩm đang bán, có giá công khai (không bật "Giá liên hệ") và có ảnh tải lên từ /admin.
 * Sản phẩm mẫu dùng ảnh Unsplash nên không nằm trong nguồn, tránh bị Google từ chối hoặc đưa khách tới hàng không có thật.
 */

export const dynamic = "force-dynamic";

const { products, categories } = schema;

const MAX_DESC = 5000;
const MAX_TITLE = 150;

const xml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    // Bỏ ký tự điều khiển XML không cho phép.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${site.url.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`);

const isOwnUpload = (path: string) => path.startsWith("/uploads/") || path.startsWith(`${site.url}/uploads/`);

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

const tag = (name: string, value: string | number | null | undefined) =>
  value === null || value === undefined || value === "" ? "" : `      <g:${name}>${xml(String(value))}</g:${name}>\n`;

export async function GET() {
  const rows = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.active, true), eq(products.contactPrice, false)))
    .orderBy(asc(products.id));

  const items: string[] = [];

  for (const { product: p, category } of rows) {
    const images = p.images.filter(isOwnUpload).map(abs);
    if (images.length === 0 || p.price <= 0) continue;

    const { colors, sizes } = optionsOf(p);
    const link = abs(`/san-pham/${p.slug}`);
    const description = cut(
      [p.shortDesc, p.description, p.material && `Chất liệu: ${p.material}`, p.dimensions && `Kích thước: ${p.dimensions}`, p.warranty && `Bảo hành: ${p.warranty}`]
        .filter(Boolean)
        .join("\n\n")
        .trim() || p.name,
      MAX_DESC,
    );
    // Google nhận tối đa 3 màu, ngăn cách bằng "/".
    const color = colors.length > 0 ? colors.slice(0, 3).map((c) => c.name).join("/") : p.color;
    const availability = p.stock > 0 ? "in_stock" : "out_of_stock";

    // Mỗi kích thước có giá riêng là một mặt hàng; không có kích thước thì là một mặt hàng.
    const variants = sizes.length > 0 ? sizes.map((s, i) => ({ id: `DTH-${p.id}-${i + 1}`, size: s.label, ...sizePricing(p, s) })) : [{ id: `DTH-${p.id}`, size: null as string | null, ...sizePricing(p) }];

    for (const v of variants) {
      if (v.price <= 0) continue;
      const title = cut(v.size ? `${p.name} - ${v.size}` : p.name, MAX_TITLE);
      items.push(
        "    <item>\n" +
          tag("id", v.id) +
          (variants.length > 1 ? tag("item_group_id", `DTH-${p.id}`) : "") +
          tag("title", title) +
          tag("description", description) +
          tag("link", link) +
          tag("image_link", images[0]) +
          images.slice(1, 11).map((src) => tag("additional_image_link", src)).join("") +
          tag("availability", availability) +
          tag("price", `${v.price} VND`) +
          tag("sale_price", v.salePrice ? `${v.salePrice} VND` : null) +
          tag("brand", site.name) +
          tag("condition", "new") +
          tag("identifier_exists", "no") +
          tag("product_type", category?.name ?? null) +
          tag("color", color) +
          tag("size", v.size) +
          tag("material", p.material) +
          "    </item>\n",
      );
    }
  }

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n' +
    "  <channel>\n" +
    `    <title>${xml(site.name)}</title>\n` +
    `    <link>${xml(abs("/"))}</link>\n` +
    `    <description>${xml(site.tagline)}</description>\n` +
    items.join("") +
    "  </channel>\n" +
    "</rss>\n";

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
