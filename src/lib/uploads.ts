import path from "node:path";

/** Thư mục lưu ảnh tải lên, nằm ngoài thư mục build để không mất khi build lại. */
export function uploadDir() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? path.join(process.cwd(), ".data", "uploads"));
}
