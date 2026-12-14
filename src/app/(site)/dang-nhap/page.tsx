import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

type SP = Promise<{ tiep?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SP }) {
  const { tiep } = await searchParams;
  return (
    <div className="container-page grid max-w-md py-16">
      <h1 className="text-5xl">Đăng nhập</h1>
      <p className="mt-3 text-ink-soft">Xem đơn hàng, danh sách yêu thích và lịch hẹn của bạn.</p>
      <LoginForm next={tiep} />
      <p className="mt-8 text-[0.95rem]">
        Chưa có tài khoản?{" "}
        <Link href={tiep ? `/dang-ky?tiep=${encodeURIComponent(tiep)}` : "/dang-ky"} className="link font-semibold">Đăng ký</Link>
      </p>
    </div>
  );
}
