import { and, asc, count, desc, eq, ilike, inArray, ne, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { hidePrices } from "./variants";

const { products, categories, projects, posts } = schema;

export type ProductSort = "moi-nhat" | "gia-tang" | "gia-giam" | "noi-bat";

export const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "noi-bat", label: "Nổi bật" },
  { value: "moi-nhat", label: "Mới nhất" },
  { value: "gia-tang", label: "Giá thấp đến cao" },
  { value: "gia-giam", label: "Giá cao đến thấp" },
];

export const PAGE_SIZE = 12;

// Sản phẩm "Giá liên hệ" không có giá công khai nên luôn đứng cuối khi sắp xếp theo giá.
const effective = sql<number>`case when ${products.contactPrice} then null else coalesce(${products.salePrice}, ${products.price}) end`;

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.sort), asc(categories.name));
}

export async function listProducts(opts: {
  category?: string;
  q?: string;
  sort?: ProductSort;
  page?: number;
  sale?: boolean;
}) {
  const where: SQL[] = [eq(products.active, true)];
  if (opts.category) {
    const [cat] = await db.select().from(categories).where(eq(categories.slug, opts.category));
    if (cat) where.push(eq(products.categoryId, cat.id));
  }
  if (opts.q) {
    const term = `%${opts.q.trim()}%`;
    where.push(or(ilike(products.name, term), ilike(products.shortDesc, term), ilike(products.material, term))!);
  }
  if (opts.sale) where.push(eq(products.contactPrice, false), sql`${products.salePrice} is not null and ${products.salePrice} < ${products.price}`);

  const order =
    opts.sort === "gia-tang"
      ? [asc(products.contactPrice), asc(effective), asc(products.id)]
      : opts.sort === "gia-giam"
        ? [asc(products.contactPrice), desc(effective), asc(products.id)]
        : opts.sort === "moi-nhat"
          ? [desc(products.createdAt), desc(products.id)]
          : [desc(products.featured), asc(products.id)];

  const page = Math.max(1, opts.page ?? 1);
  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(products)
      .where(and(...where))
      .orderBy(...order)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(products).where(and(...where)),
  ]);
  return { items: items.map(hidePrices), total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFeaturedProducts(limit = 8) {
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.featured, true)))
    .orderBy(asc(products.id))
    .limit(limit);
  return rows.map(hidePrices);
}

export async function getProductBySlug(slug: string) {
  const [row] = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.active, true)));
  return row ? { ...row, product: hidePrices(row.product) } : null;
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
  const rows = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.active, true),
        ne(products.id, productId),
        categoryId ? eq(products.categoryId, categoryId) : undefined,
      ),
    )
    .limit(limit);
  return rows.map(hidePrices);
}

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return db.select().from(products).where(inArray(products.id, ids));
}

export async function getProjects(opts: { featured?: boolean; limit?: number } = {}) {
  const q = db
    .select()
    .from(projects)
    .where(opts.featured ? eq(projects.featured, true) : undefined)
    .orderBy(desc(projects.year), asc(projects.id));
  return opts.limit ? q.limit(opts.limit) : q;
}

export async function getProjectBySlug(slug: string) {
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug));
  return row ?? null;
}

export async function getPosts(limit?: number) {
  const q = db.select().from(posts).where(eq(posts.published, true)).orderBy(desc(posts.createdAt));
  return limit ? q.limit(limit) : q;
}

export async function getPostBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.published, true)));
  return row ?? null;
}
