import type { Metadata } from "next";
import { getSavedHome } from "@/lib/home-content";
import { PageTitle, SavedNotice } from "@/components/admin/ui";
import { HomeForm } from "@/components/admin/home-form";

export const metadata: Metadata = { title: "Trang chủ" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function HomeSettingsPage({ searchParams }: { searchParams: SP }) {
  const [sp, saved] = await Promise.all([searchParams, getSavedHome()]);
  return (
    <>
      <PageTitle title="Trang chủ" description="Sửa chữ, ảnh đầu trang, chất liệu và ẩn hoặc hiện từng mục." />
      <SavedNotice show={sp["da-luu"] === "1"} text="Đã lưu. Trang chủ đã dùng nội dung mới." />
      <HomeForm saved={saved} />
    </>
  );
}
