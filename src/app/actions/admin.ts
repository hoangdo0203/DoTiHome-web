"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import type { BookingStatus, OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import type { FormState } from "@/lib/validation";
import { uploadDir } from "@/lib/uploads";
import { SETTINGS_KEY } from "@/lib/settings";
import { HOME_KEY } from "@/lib/home-content";

/* ---------- tiện ích ---------- */

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

const optionalText = z
  .string()
  .trim()
  .transform((v) => v || null);

// Chỉ nhận ảnh từ các nguồn đã khai báo trong next.config.ts (images.remotePatterns).
const imageUrl = z
  .string()
  .refine(
    (v) =>
      /^\/uploads\/[\w.-]+$/.test(v) ||
      /^https:\/\/images\.unsplash\.com\/\S+$/.test(v) ||
      /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/\S+$/.test(v),
    "Ảnh phải được tải lên từ nút Tải ảnh, hoặc là link images.unsplash.com",
  );

const money = z.coerce.number({ error: "Nhập số tiền" }).int().min(0, "Không được âm");

function values(formData: FormData) {
  const out: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  });
  return out;
}

function invalid(formData: FormData, error: z.ZodError): FormState {
  return { ok: false, message: "Vui lòng kiểm tra lại các trường được đánh dấu.", errors: z.flattenError(error).fieldErrors, values: values(formData) };
}

function isUniqueViolation(err: unknown) {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/* ---------- sản phẩm ---------- */

const optionalMoney = z.union([z.null(), z.literal("").transform(() => null), z.coerce.number().int().positive("Giá phải lớn hơn 0")]);

const optionsSchema = z
  .object({
    colors: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Nhập tên màu").max(60, "Tên màu tối đa 60 ký tự"),
          hex: z.string().trim().regex(/^(#[0-9a-fA-F]{6})?$/, "Mã màu không hợp lệ"),
        }),
      )
      .max(20, "Tối đa 20 màu"),
    sizes: z
      .array(
        z
          .object({
            label: z.string().trim().min(1, "Nhập tên kích thước").max(80, "Kích thước tối đa 80 ký tự"),
            price: optionalMoney,
            salePrice: optionalMoney,
          })
          .refine((sz) => sz.salePrice === null || (sz.price !== null && sz.salePrice < sz.price), {
            message: "Giá khuyến mãi của kích thước cần có giá gốc và phải thấp hơn giá gốc",
          }),
      )
      .max(20, "Tối đa 20 kích thước"),
  })
  .refine((o) => new Set(o.colors.map((c) => c.name.toLowerCase())).size === o.colors.length, { message: "Có hai màu trùng tên" })
  .refine((o) => new Set(o.sizes.map((sz) => sz.label.toLowerCase())).size === o.sizes.length, { message: "Có hai kích thước trùng tên" });

const productSchema = z
  .object({
    name: z.string().trim().min(2, "Nhập tên sản phẩm"),
    slug: z.string().trim(),
    categoryId: z.coerce.number().int().positive().nullable(),
    price: money,
    contactPrice: z.boolean(),
    salePrice: z.union([z.literal("").transform(() => null), money]).nullable(),
    stock: z.coerce.number().int().min(0, "Không được âm"),
    shortDesc: optionalText,
    description: optionalText,
    material: optionalText,
    dimensions: optionalText,
    color: optionalText,
    warranty: optionalText,
    images: z.array(imageUrl).min(1, "Cần ít nhất một ảnh"),
    options: optionsSchema,
    featured: z.boolean(),
    active: z.boolean(),
  })
  // Giá liên hệ: giá chỉ để admin ghi nhớ, được phép bỏ trống (lưu là 0).
  .refine((d) => d.contactPrice || d.price > 0, { path: ["price"], message: "Giá phải lớn hơn 0, hoặc chọn Giá liên hệ" })
  .refine((d) => d.contactPrice || d.salePrice === null || d.salePrice < d.price, { path: ["salePrice"], message: "Giá khuyến mãi phải thấp hơn giá gốc" });

/** Đọc ô ẩn "options" (JSON) của form sản phẩm; hỏng thì coi như chưa có phân loại. */
function parseOptions(raw: FormDataEntryValue | null): unknown {
  try {
    return JSON.parse(String(raw ?? "")) ?? { colors: [], sizes: [] };
  } catch {
    return { colors: [], sizes: [] };
  }
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id")) || null;
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    categoryId: formData.get("categoryId") ? formData.get("categoryId") : null,
    price: formData.get("price") || 0,
    contactPrice: formData.get("contactPrice") === "on",
    salePrice: formData.get("salePrice") ?? "",
    stock: formData.get("stock"),
    shortDesc: formData.get("shortDesc") ?? "",
    description: formData.get("description") ?? "",
    material: formData.get("material") ?? "",
    dimensions: formData.get("dimensions") ?? "",
    color: formData.get("color") ?? "",
    warranty: formData.get("warranty") ?? "",
    images: lines(formData.get("images")),
    options: parseOptions(formData.get("options")),
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  });
  if (!parsed.success) {
    // Lỗi bên trong danh sách màu / kích thước được gom về ô "options".
    const optionIssues = parsed.error.issues.filter((i) => i.path[0] === "options");
    const res = invalid(formData, parsed.error);
    if (optionIssues.length) {
      res.errors = {
        ...res.errors,
        options: optionIssues.map((i) => {
          const [, kind, n] = i.path;
          const where = typeof n === "number" ? `${kind === "colors" ? "Màu" : "Kích thước"} ${n + 1}: ` : "";
          return where + i.message;
        }),
      };
    }
    return res;
  }
  const data = { ...parsed.data, slug: slugify(parsed.data.slug || parsed.data.name) };
  try {
    if (id) await db.update(schema.products).set(data).where(eq(schema.products.id, id));
    else await db.insert(schema.products).values(data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, errors: { slug: ["Đường dẫn này đã được dùng"] }, values: values(formData) };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/admin/san-pham?da-luu=1");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(schema.products).where(eq(schema.products.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/san-pham");
}

/* ---------- dự án ---------- */

const projectSchema = z.object({
  title: z.string().trim().min(2, "Nhập tên dự án"),
  slug: z.string().trim(),
  location: optionalText,
  area: z.union([z.literal("").transform(() => null), z.coerce.number().int().positive()]),
  style: optionalText,
  scope: optionalText,
  year: z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1990).max(2100)]),
  summary: optionalText,
  body: optionalText,
  images: z.array(imageUrl).min(1, "Cần ít nhất một ảnh"),
  featured: z.boolean(),
});

export async function saveProject(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id")) || null;
  const parsed = projectSchema.safeParse({
    ...Object.fromEntries(["title", "slug", "location", "area", "style", "scope", "year", "summary", "body"].map((k) => [k, formData.get(k) ?? ""])),
    images: lines(formData.get("images")),
    featured: formData.get("featured") === "on",
  });
  if (!parsed.success) return invalid(formData, parsed.error);
  const data = { ...parsed.data, slug: slugify(parsed.data.slug || parsed.data.title), cover: parsed.data.images[0] };
  try {
    if (id) await db.update(schema.projects).set(data).where(eq(schema.projects.id, id));
    else await db.insert(schema.projects).values(data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, errors: { slug: ["Đường dẫn này đã được dùng"] }, values: values(formData) };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/admin/du-an?da-luu=1");
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(schema.projects).where(eq(schema.projects.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/du-an");
}

/* ---------- bài viết ---------- */

const postSchema = z.object({
  title: z.string().trim().min(5, "Nhập tiêu đề"),
  slug: z.string().trim(),
  topic: optionalText,
  excerpt: optionalText,
  body: z.string().trim().min(20, "Nội dung quá ngắn"),
  cover: z.union([z.literal("").transform(() => null), imageUrl]),
  readMinutes: z.coerce.number().int().min(1).max(60),
  published: z.boolean(),
});

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id")) || null;
  const parsed = postSchema.safeParse({
    ...Object.fromEntries(["title", "slug", "topic", "excerpt", "body", "cover", "readMinutes"].map((k) => [k, formData.get(k) ?? ""])),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return invalid(formData, parsed.error);
  const data = { ...parsed.data, slug: slugify(parsed.data.slug || parsed.data.title) };
  try {
    if (id) await db.update(schema.posts).set(data).where(eq(schema.posts.id, id));
    else await db.insert(schema.posts).values(data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, errors: { slug: ["Đường dẫn này đã được dùng"] }, values: values(formData) };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/admin/bai-viet?da-luu=1");
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(schema.posts).where(eq(schema.posts.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/bai-viet");
}

/* ---------- đơn hàng & lịch hẹn ---------- */

const orderStatuses: OrderStatus[] = ["pending", "confirmed", "shipping", "completed", "cancelled"];
const bookingStatuses: BookingStatus[] = ["new", "contacted", "scheduled", "done", "cancelled"];

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  if (!id || !orderStatuses.includes(status)) return;

  await db.transaction(async (tx) => {
    const [order] = await tx.select().from(schema.orders).where(eq(schema.orders.id, id));
    if (!order || order.status === status) return;
    // Hủy đơn thì trả hàng về kho; mở lại đơn đã hủy thì trừ kho lại.
    if (status === "cancelled" || order.status === "cancelled") {
      const sign = status === "cancelled" ? 1 : -1;
      const items = await tx.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
      for (const it of items) {
        if (!it.productId) continue;
        const [p] = await tx.select({ stock: schema.products.stock }).from(schema.products).where(eq(schema.products.id, it.productId));
        if (p) {
          await tx
            .update(schema.products)
            .set({ stock: Math.max(0, p.stock + sign * it.quantity) })
            .where(eq(schema.products.id, it.productId));
        }
      }
    }
    await tx.update(schema.orders).set({ status }).where(eq(schema.orders.id, id));
  });
  revalidatePath("/admin", "layout");
}

export async function updateBookingStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status")) as BookingStatus;
  if (!id || !bookingStatuses.includes(status)) return;
  await db.update(schema.bookings).set({ status }).where(eq(schema.bookings.id, id));
  revalidatePath("/admin", "layout");
}

/* ---------- tải ảnh ---------- */

const MAX_UPLOAD = 4 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function uploadImage(formData: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Chưa chọn ảnh" };
  const ext = ALLOWED.get(file.type);
  if (!ext) return { error: "Chỉ nhận ảnh JPG, PNG, WebP hoặc AVIF" };
  if (file.size > MAX_UPLOAD) return { error: "Ảnh lớn hơn 4 MB. Hãy nén ảnh trước khi tải lên." };

  // Tên file có chữ (vd. "ban-an-gap-gon-...jpg") giúp Google Hình ảnh hiểu ảnh; lấy từ tên sản phẩm đang sửa, không có thì từ tên file gốc.
  const hint = String(formData.get("hint") ?? "").trim() || file.name.replace(/\.[^.]+$/, "");
  const base = slugify(hint).slice(0, 60).replace(/-+$/, "") || "anh";
  const name = `${base}-${Date.now().toString(36)}${randomBytes(2).toString("hex")}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`dotihome/${name}`, file, { access: "public", contentType: file.type });
    return { url: blob.url };
  }
  if (process.env.VERCEL) {
    return { error: "Chưa bật Vercel Blob nên chưa tải ảnh lên được. Hãy dán đường dẫn ảnh, hoặc bật Blob trong Vercel." };
  }
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${name}` };
}

/* ---------- cài đặt thương hiệu ---------- */

const optionalImage = z.union([z.literal("").transform(() => null), imageUrl]);
const required = (label: string) => z.string().trim().min(1, `Nhập ${label}`).max(300, "Quá dài");

const settingsSchema = z.object({
  logo: optionalImage,
  logoDark: optionalImage,
  favicon: optionalImage,
  description: z.string().trim().min(10, "Viết ít nhất một câu giới thiệu").max(400, "Tối đa 400 ký tự"),
  phone: z.string().trim().regex(/^\+?[\d .-]{8,20}$/, "Số điện thoại chỉ gồm số, dấu cách, dấu chấm hoặc gạch ngang"),
  email: z.email("Email chưa đúng định dạng"),
  showroom: required("địa chỉ"),
  hours: required("giờ mở cửa"),
  bankName: required("tên ngân hàng"),
  bankAccount: required("số tài khoản"),
  bankHolder: required("tên chủ tài khoản"),
  facebook: z.union([
    z.literal("").transform(() => null),
    z.string().regex(/^https:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.com)\/\S+$/i, "Dán link trang Facebook, ví dụ https://www.facebook.com/dotihome"),
  ]),
  tiktok: z.union([
    z.literal("").transform(() => null),
    z.string().regex(/^https:\/\/(www\.)?tiktok\.com\/@[\w.-]+\/?$/i, "Dán link kênh TikTok, ví dụ https://www.tiktok.com/@dotihome"),
  ]),
  zalo: z.union([
    z.literal("").transform(() => null),
    z.string().regex(/^(\+?[\d .-]{8,20}|https:\/\/zalo\.me\/\S+)$/i, "Nhập số điện thoại Zalo hoặc link https://zalo.me/…"),
  ]),
});

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(
    Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, String(formData.get(k) ?? "").trim()])),
  );
  if (!parsed.success) return invalid(formData, parsed.error);
  await db
    .insert(schema.settings)
    .values({ key: SETTINGS_KEY, value: parsed.data })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: parsed.data, updatedAt: new Date() } });
  revalidatePath("/", "layout");
  redirect("/admin/thuong-hieu?da-luu=1");
}

/* ---------- nội dung trang chủ ---------- */

const homeText = (max: number) => z.string().trim().max(max, `Tối đa ${max} ký tự`);

const materialSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên chất liệu").max(40, "Tối đa 40 ký tự"),
  note: homeText(200),
  image: imageUrl,
  alt: homeText(160),
  query: homeText(60),
  swatch: z.string().trim().regex(/^([a-z-]+|#[0-9a-fA-F]{6})$/, "Màu không hợp lệ"),
});

const homeSchema = z.object({
  heroTitle: homeText(120),
  heroIntro: homeText(400),
  heroMaterialsLabel: homeText(40),
  heroPrimaryLabel: homeText(40),
  heroSecondaryLabel: homeText(40),
  materials: z.array(materialSchema).max(8, "Tối đa 8 chất liệu"),
  showCategories: z.boolean(),
  categoriesTitle: homeText(120),
  showFeatured: z.boolean(),
  featuredTitle: homeText(120),
  featuredDescription: homeText(300),
  showCommitments: z.boolean(),
  commitments: z.array(z.object({ title: homeText(60), body: homeText(160) })).length(4),
  showServices: z.boolean(),
  servicesTitle: homeText(160),
  servicesButton: homeText(50),
  processTitle: homeText(60),
  showProjects: z.boolean(),
  projectsTitle: homeText(120),
  showPosts: z.boolean(),
  postsTitle: homeText(120),
});

export async function saveHome(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const str = (k: string) => String(formData.get(k) ?? "");
  let materials: unknown = [];
  try {
    materials = JSON.parse(str("materials") || "[]");
  } catch {
    return { ok: false, message: "Danh sách chất liệu bị lỗi, hãy tải lại trang và thử lại.", values: values(formData) };
  }
  const input = {
    ...Object.fromEntries(
      Object.entries(homeSchema.shape)
        .filter(([, s]) => s instanceof z.ZodString)
        .map(([k]) => [k, str(k)]),
    ),
    ...Object.fromEntries(Object.keys(homeSchema.shape).filter((k) => k.startsWith("show")).map((k) => [k, formData.get(k) === "on"])),
    materials,
    commitments: [0, 1, 2, 3].map((i) => ({ title: str(`commitment${i}Title`), body: str(`commitment${i}Body`) })),
  };
  const parsed = homeSchema.safeParse(input);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    // Lỗi trong một chất liệu (ví dụ thiếu ảnh) được gom về ô "materials".
    const materialIssues = parsed.error.issues.filter((i) => i.path[0] === "materials");
    if (materialIssues.length) {
      flat.materials = materialIssues.map((i) => (typeof i.path[1] === "number" ? `Chất liệu ${i.path[1] + 1}: ${i.message}` : i.message));
    }
    return { ok: false, message: "Vui lòng kiểm tra lại các trường được đánh dấu.", errors: flat, values: values(formData) };
  }
  await db
    .insert(schema.settings)
    .values({ key: HOME_KEY, value: parsed.data })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: parsed.data, updatedAt: new Date() } });
  revalidatePath("/", "layout");
  redirect("/admin/trang-chu?da-luu=1");
}
