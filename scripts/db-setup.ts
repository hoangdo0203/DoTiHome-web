/**
 * Tạo bảng (chạy migration), nạp dữ liệu mẫu nếu database còn trống và tạo tài khoản admin.
 * Chạy: npm run db:setup  (trên Vercel chạy tự động trước mỗi lần build)
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";

async function main() {
  const { db, schema } = await import("../src/db");
  const { seedCategories, seedProducts, seedProjects, seedPosts } = await import("../src/db/seed-data");

  if (process.env.DATABASE_URL) {
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    await migrate(db, { migrationsFolder: "./drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await migrate(db as any, { migrationsFolder: "./drizzle" });
  }
  console.log("✓ Migration xong");

  const [{ value: productCount }] = await db.select({ value: count() }).from(schema.products);
  if (productCount === 0) {
    const cats = await db.insert(schema.categories).values(seedCategories).returning();
    const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
    await db.insert(schema.products).values(
      seedProducts.map(({ category, ...p }) => ({ ...p, salePrice: p.salePrice ?? null, categoryId: catId[category] })),
    );
    await db.insert(schema.projects).values(seedProjects);
    const now = Date.now();
    await db
      .insert(schema.posts)
      .values(seedPosts.map((p, i) => ({ ...p, createdAt: new Date(now - i * 9 * 86_400_000) })));
    console.log(`✓ Đã nạp dữ liệu mẫu: ${seedProducts.length} sản phẩm, ${seedProjects.length} dự án, ${seedPosts.length} bài viết`);
  } else {
    console.log("• Database đã có dữ liệu, bỏ qua bước nạp mẫu");
  }

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const existing = await db.select().from(schema.users).where(eq(schema.users.email, email));
    if (existing.length === 0) {
      await db.insert(schema.users).values({
        email,
        name: "Quản trị DoTiHome",
        passwordHash: await bcrypt.hash(password, 10),
        role: "admin",
      });
      console.log(`✓ Đã tạo tài khoản admin ${email}`);
    } else {
      // ADMIN_PASSWORD trong file cấu hình là mật khẩu chuẩn: chạy lại setup sẽ đồng bộ mật khẩu và quyền admin.
      await db
        .update(schema.users)
        .set({ role: "admin", passwordHash: await bcrypt.hash(password, 10) })
        .where(eq(schema.users.email, email));
      console.log(`✓ Đã cập nhật mật khẩu và quyền admin cho ${email}`);
    }
  } else {
    console.warn("! Chưa đặt ADMIN_EMAIL / ADMIN_PASSWORD nên chưa tạo tài khoản admin");
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
