import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { services } from "@/lib/services";
import { absoluteUrl, site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, projects, posts] = await Promise.all([
    db.select({ slug: schema.products.slug, at: schema.products.createdAt, images: schema.products.images }).from(schema.products).where(eq(schema.products.active, true)),
    db.select({ slug: schema.projects.slug, at: schema.projects.createdAt }).from(schema.projects),
    db.select({ slug: schema.posts.slug, at: schema.posts.createdAt }).from(schema.posts).where(eq(schema.posts.published, true)),
  ]);
  const u = (path: string) => `${site.url}${path}`;
  // Next.js ghi thẳng địa chỉ ảnh vào XML, nên phải tự đổi ký tự & < > ' " (vd. ảnh Unsplash có "&w=...").
  const xml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&apos;").replace(/"/g, "&quot;");
  return [
    ...["", "/san-pham", "/dich-vu", "/du-an", "/cam-nang", "/dat-lich", "/chinh-sach"].map((p) => ({ url: u(p) })),
    ...services.map((s) => ({ url: u(`/dich-vu/${s.slug}`) })),
    // Kèm ảnh sản phẩm để Google Hình ảnh tìm thấy (sitemap ảnh).
    ...products.map((p) => ({
      url: u(`/san-pham/${p.slug}`),
      lastModified: p.at,
      images: p.images.map((src) => xml(absoluteUrl(src))),
    })),
    ...projects.map((p) => ({ url: u(`/du-an/${p.slug}`), lastModified: p.at })),
    ...posts.map((p) => ({ url: u(`/cam-nang/${p.slug}`), lastModified: p.at })),
  ];
}
