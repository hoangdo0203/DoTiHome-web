import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProjects } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Dự án đã thực hiện",
  description: "Căn hộ, nhà phố, biệt thự và văn phòng do DoTiHome thiết kế và thi công.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <div className="container-page py-14">
      <h1 className="text-5xl sm:text-6xl">Dự án đã thực hiện</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        Mỗi dự án bắt đầu từ cách gia đình sinh hoạt. Xem diện tích, phạm vi công việc và giải pháp cho từng ngôi nhà.
      </p>
      <ul className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {projects.map((p) => (
          <li key={p.id}>
            <Link href={`/du-an/${p.slug}`} className="group block">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-plaster">
                {p.cover && (
                  <Image
                    src={p.cover}
                    alt={p.title}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <h2 className="mt-5 text-3xl group-hover:text-walnut">{p.title}</h2>
            </Link>
            <p className="mt-2 text-ink-soft">{p.summary}</p>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <div className="flex gap-1.5"><dt className="text-ink-soft">Diện tích</dt><dd className="font-semibold">{p.area} m²</dd></div>
              <div className="flex gap-1.5"><dt className="text-ink-soft">Phong cách</dt><dd className="font-semibold">{p.style}</dd></div>
              <div className="flex gap-1.5"><dt className="text-ink-soft">Hạng mục</dt><dd className="font-semibold">{p.scope}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
