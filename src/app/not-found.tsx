import Link from "next/link";
import { Logo } from "@/components/logo";
import { getSettings } from "@/lib/settings";

export default async function NotFound() {
  const { logo } = await getSettings();
  return (
    <main className="container-page flex flex-1 flex-col items-start justify-center py-24">
      <Link href="/" aria-label="Về trang chủ"><Logo src={logo} /></Link>
      <h1 className="mt-10 text-5xl sm:text-6xl">Không tìm thấy trang này</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-soft">
        Đường dẫn có thể đã thay đổi hoặc sản phẩm đã ngừng bán. Thử tìm trong cửa hàng hoặc quay lại trang chủ.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/san-pham" className="btn btn-primary">Xem sản phẩm</Link>
        <Link href="/" className="btn btn-outline">Về trang chủ</Link>
      </div>
    </main>
  );
}
