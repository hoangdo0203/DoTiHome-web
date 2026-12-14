import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { defaultHome, HOME_KEY, type HomeContent } from "./home-defaults";

export * from "./home-defaults";

/** Nội dung đã lưu, chưa trộn với mặc định (dùng cho form quản trị). */
export async function getSavedHome(): Promise<Partial<HomeContent>> {
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, HOME_KEY));
  return (row?.value ?? {}) as Partial<HomeContent>;
}

const text = (saved: unknown, fallback: string) => (typeof saved === "string" && saved.trim() ? saved.trim() : fallback);

/** Nội dung trang chủ đã trộn với mặc định; lỗi database thì dùng toàn bộ mặc định. */
export const getHomeContent = cache(async (): Promise<HomeContent> => {
  let saved: Partial<HomeContent> = {};
  try {
    saved = await getSavedHome();
  } catch (err) {
    console.error("Không đọc được nội dung trang chủ, dùng mặc định", err);
  }
  const out = { ...defaultHome };
  for (const k of Object.keys(defaultHome) as (keyof HomeContent)[]) {
    const d = defaultHome[k];
    const s = saved[k];
    if (typeof d === "string") (out as Record<string, unknown>)[k] = text(s, d);
    else if (typeof d === "boolean") (out as Record<string, unknown>)[k] = typeof s === "boolean" ? s : d;
  }
  if (Array.isArray(saved.materials) && saved.materials.length > 0) {
    out.materials = saved.materials.map((m) => ({
      ...m,
      alt: text(m.alt, m.name),
      query: text(m.query, m.name),
      swatch: text(m.swatch, "go-sang"),
    }));
  }
  out.commitments = defaultHome.commitments.map((d, i) => ({
    title: text(saved.commitments?.[i]?.title, d.title),
    body: text(saved.commitments?.[i]?.body, d.body),
  }));
  return out;
});
