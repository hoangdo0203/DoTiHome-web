import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ProjectForm } from "@/components/admin/project-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProject } from "@/app/actions/admin";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [project] = id ? await db.select().from(schema.projects).where(eq(schema.projects.id, id)) : [];
  if (!project) notFound();
  return (
    <>
      <Link href="/admin/du-an" className="link text-sm">Tất cả dự án</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">{project.title}</h1>
        <div className="flex gap-3">
          <Link href={`/du-an/${project.slug}`} className="btn btn-outline btn-sm" target="_blank">Xem trên website</Link>
          <DeleteButton action={deleteProject} id={project.id} what="dự án" />
        </div>
      </div>
      <ProjectForm project={project} />
    </>
  );
}
