import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text";
import { getProjectBySlug } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  return p ? { title: p.title, description: p.summary ?? undefined, openGraph: { images: p.cover ? [p.cover] : [] } } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProjectBySlug((await params).slug);
  if (!project) notFound();
  const facts = [
    ["Địa điểm", project.location],
    ["Diện tích", project.area ? `${project.area} m²` : null],
    ["Phong cách", project.style],
    ["Hạng mục", project.scope],
    ["Năm hoàn thành", project.year ? String(project.year) : null],
  ].filter(([, v]) => v) as [string, string][];
  const gallery = project.images.filter((src) => src !== project.cover);

  return (
    <article>
      <div className="container-page pt-10">
        <nav aria-label="Đường dẫn" className="text-sm text-ink-soft">
          <Link href="/du-an" className="hover:text-ink">Dự án</Link>
        </nav>
        <h1 className="mt-4 max-w-4xl text-5xl sm:text-6xl">{project.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">{project.summary}</p>
      </div>
      {project.cover && (
        <div className="container-page mt-10">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[6px] bg-plaster">
            <Image src={project.cover} alt={project.title} fill priority sizes="100vw" className="object-cover" />
          </div>
        </div>
      )}
      <div className="container-page mt-12 grid gap-12 lg:grid-cols-[280px_1fr]">
        <dl className="h-fit divide-y divide-line border-y border-line lg:sticky lg:top-24">
          {facts.map(([k, v]) => (
            <div key={k} className="py-3">
              <dt className="text-sm text-ink-soft">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div>
          <RichText text={project.body} />
          {gallery.length > 0 && (
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {gallery.map((src, i) => (
                <div key={src} className={`relative overflow-hidden rounded-[6px] bg-plaster ${i === 0 && gallery.length % 2 ? "aspect-[16/9] sm:col-span-2" : "aspect-[4/3]"}`}>
                  <Image src={src} alt={`${project.title}, ảnh ${i + 2}`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
          <div className="mt-14 rounded-[6px] bg-plaster p-8">
            <p className="font-display text-2xl">Nhà bạn có diện tích tương tự?</p>
            <p className="mt-2 text-ink-soft">Nhận ước tính chi phí trong một phút, rồi đặt lịch để kiến trúc sư đến khảo sát.</p>
            <Link href="/dat-lich" className="btn btn-primary mt-5">Ước tính chi phí</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
