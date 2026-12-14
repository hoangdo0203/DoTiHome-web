"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { getSession } from "@/lib/auth";

export async function toggleWishlist(formData: FormData) {
  const productId = Number(formData.get("productId"));
  const back = String(formData.get("back") ?? "/");
  const session = await getSession();
  if (!session) redirect(`/dang-nhap?tiep=${encodeURIComponent(back)}`);
  if (!Number.isInteger(productId)) return;

  const where = and(eq(schema.wishlist.userId, session.uid), eq(schema.wishlist.productId, productId));
  const existing = await db.select().from(schema.wishlist).where(where);
  if (existing.length) {
    await db.delete(schema.wishlist).where(where);
  } else {
    await db.insert(schema.wishlist).values({ userId: session.uid, productId }).onConflictDoNothing();
  }
  revalidatePath(back);
  revalidatePath("/tai-khoan");
}
