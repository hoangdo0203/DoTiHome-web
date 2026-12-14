import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Đăng ký tài khoản", robots: { index: false } };

type SP = Promise<{ tiep?: string }>;

export default async function RegisterPage({ searchParams }: { searchParams: SP }) {
  const { tiep } = await searchParams;
  return (
    <div className="container-page grid max-w-md py-16">
      <h1 className="text-5xl">Tạo tài khoản</h1>
      <p className="mt-3 text-ink-soft">Theo dõi đơn hàng, lưu sản phẩm yêu thích và đặt hàng nhanh hơn ở lần sau.</p>
      <RegisterForm next={tiep} />
      <p className="mt-8 text-[0.95rem]">
        Đã có tài khoản?{" "}
        <Link href={tiep ? `/dang-nhap?tiep=${encodeURIComponent(tiep)}` : "/dang-nhap"} className="link font-semibold">Đăng nhập</Link>
      </p>
    </div>
  );
}
