import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  role: varchar("role", { length: 20 }).$type<"customer" | "admin">().notNull().default("customer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  description: text("description"),
  image: text("image"),
  sort: integer("sort").notNull().default(0),
});

/** Phân loại khách chọn khi mua. Kích thước có thể có giá riêng (để null thì dùng giá của sản phẩm). */
export type ProductColor = { name: string; hex: string };
export type ProductSize = { label: string; price: number | null; salePrice: number | null };
export type ProductOptions = { colors: ProductColor[]; sizes: ProductSize[] };

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  price: integer("price").notNull(),
  salePrice: integer("sale_price"),
  /** Bật thì website hiện "Giá liên hệ" thay cho giá, khách không đặt mua trực tiếp được. */
  contactPrice: boolean("contact_price").notNull().default(false),
  shortDesc: text("short_desc"),
  description: text("description"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  material: varchar("material", { length: 200 }),
  dimensions: varchar("dimensions", { length: 200 }),
  color: varchar("color", { length: 120 }),
  warranty: varchar("warranty", { length: 120 }),
  options: jsonb("options").$type<ProductOptions>().notNull().default({ colors: [], sizes: [] }),
  stock: integer("stock").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OrderStatus = "pending" | "confirmed" | "shipping" | "completed" | "cancelled";

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  customerName: varchar("customer_name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 255 }),
  address: text("address").notNull(),
  note: text("note"),
  paymentMethod: varchar("payment_method", { length: 20 }).$type<"cod" | "bank">().notNull(),
  status: varchar("status", { length: 20 }).$type<OrderStatus>().notNull().default("pending"),
  subtotal: integer("subtotal").notNull(),
  shippingFee: integer("shipping_fee").notNull(),
  total: integer("total").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  name: varchar("name", { length: 200 }).notNull(),
  image: text("image"),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull(),
  /** Phân loại khách đã chọn, ví dụ "Màu: Nâu óc chó · Kích thước: 70 × 140 cm" */
  variant: varchar("variant", { length: 200 }),
});

export const wishlist = pgTable(
  "wishlist",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })],
);

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  location: varchar("location", { length: 160 }),
  area: integer("area"),
  style: varchar("style", { length: 120 }),
  scope: varchar("scope", { length: 160 }),
  year: integer("year"),
  summary: text("summary"),
  body: text("body"),
  cover: text("cover"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 220 }).notNull(),
  slug: varchar("slug", { length: 240 }).notNull().unique(),
  excerpt: text("excerpt"),
  body: text("body"),
  cover: text("cover"),
  topic: varchar("topic", { length: 80 }),
  readMinutes: integer("read_minutes").notNull().default(5),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BookingStatus = "new" | "contacted" | "scheduled" | "done" | "cancelled";

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 255 }),
  service: varchar("service", { length: 40 }).notNull(),
  propertyType: varchar("property_type", { length: 40 }),
  area: integer("area"),
  tier: varchar("tier", { length: 40 }),
  address: text("address"),
  preferredDate: varchar("preferred_date", { length: 20 }),
  note: text("note"),
  estimateLow: integer("estimate_low"),
  estimateHigh: integer("estimate_high"),
  status: varchar("status", { length: 20 }).$type<BookingStatus>().notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Cài đặt website dạng khóa - giá trị (thương hiệu, liên hệ, chuyển khoản), sửa trong /admin/thuong-hieu. */
export const settings = pgTable("settings", {
  key: varchar("key", { length: 60 }).primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
