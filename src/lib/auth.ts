import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession, type SessionPayload } from "./session";

export async function getSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Đọc lại người dùng từ DB để chắc chắn tài khoản còn tồn tại và đúng quyền. */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, session.uid));
  return user ?? null;
}

export async function requireUser(next = "/tai-khoan") {
  const user = await getCurrentUser();
  if (!user) redirect(`/dang-nhap?tiep=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?tiep=/admin");
  if (user.role !== "admin") redirect("/");
  return user;
}

export async function startSession(payload: SessionPayload) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(payload), sessionCookieOptions);
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
