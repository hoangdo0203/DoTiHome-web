import Link from "next/link";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata = { title: "Thêm dự án" };

export default function NewProject() {
  return (
    <>
      <Link href="/admin/du-an" className="link text-sm">Tất cả dự án</Link>
      <h1 className="mb-8 mt-3 text-4xl">Thêm dự án</h1>
      <ProjectForm />
    </>
  );
}
