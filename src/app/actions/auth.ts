"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { endSession, getSession, startSession } from "@/lib/auth";
import { phoneSchema, pickValues, type FormState } from "@/lib/validation";

/** Chỉ cho phép chuyển hướng nội bộ để tránh open redirect. */
function safeNext(raw: FormDataEntryValue | null, fallback: string) {
  const v = typeof raw === "string" ? raw : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : fallback;
}

const loginSchema = z.object({
  email: z.email("Email chưa đúng định dạng").transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Nhập mật khẩu"),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: String(formData.get("email") ?? "").trim(), password: formData.get("password") });
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors, values: pickValues(formData, ["email"]) };
  }
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email));
  const valid = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!valid) {
    return { ok: false, message: "Email hoặc mật khẩu không đúng.", values: pickValues(formData, ["email"]) };
  }
  await startSession({ uid: user.id, role: user.role, name: user.name });
  redirect(safeNext(formData.get("next"), user.role === "admin" ? "/admin" : "/tai-khoan"));
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nhập họ và tên"),
  email: z.email("Email chưa đúng định dạng").transform((v) => v.toLowerCase()),
  phone: phoneSchema,
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const keep = pickValues(formData, ["name", "email", "phone"]);
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim(),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors, values: keep };

  const exists = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, parsed.data.email));
  if (exists.length) {
    return { ok: false, errors: { email: ["Email này đã có tài khoản. Hãy đăng nhập."] }, values: keep };
  }
  const [user] = await db
    .insert(schema.users)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
    })
    .returning();
  await startSession({ uid: user.id, role: user.role, name: user.name });
  redirect(safeNext(formData.get("next"), "/tai-khoan"));
}

export async function logout() {
  await endSession();
  redirect("/");
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Nhập họ và tên"),
  phone: z.union([z.literal(""), phoneSchema]),
  address: z.string().trim().max(300),
});

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/dang-nhap");
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
    address: formData.get("address") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors, values: pickValues(formData, ["name", "phone", "address"]) };
  }
  await db
    .update(schema.users)
    .set({ name: parsed.data.name, phone: parsed.data.phone || null, address: parsed.data.address || null })
    .where(eq(schema.users.id, session.uid));
  await startSession({ uid: session.uid, role: session.role, name: parsed.data.name });
  revalidatePath("/tai-khoan");
  return { ok: true, message: "Đã lưu thông tin." };
}
