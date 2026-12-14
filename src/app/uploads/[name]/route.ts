import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/uploads";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

/** Phục vụ ảnh admin tải lên khi không dùng Vercel Blob (hosting cPanel, VPS). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[\w-]+\.(jpg|png|webp|avif)$/.exec(name);
  if (!match) return new Response("Không tìm thấy", { status: 404 });
  try {
    const data = await readFile(path.join(uploadDir(), name));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": TYPES[match[1]], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Không tìm thấy", { status: 404 });
  }
}
