import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { PageTitle, SavedNotice } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Cài đặt thương hiệu" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function BrandSettingsPage({ searchParams }: { searchParams: SP }) {
  const [sp, settings] = await Promise.all([searchParams, getSettings()]);
  return (
    <>
      <PageTitle title="Cài đặt thương hiệu" description="Logo, favicon và thông tin liên hệ hiển thị trên toàn website." />
      <SavedNotice show={sp["da-luu"] === "1"} text="Đã lưu. Website đã dùng thông tin mới." />
      <SettingsForm settings={settings} />
    </>
  );
}
