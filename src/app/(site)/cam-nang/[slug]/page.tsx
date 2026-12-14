import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text";
import { getPostBySlug, getPosts } from "@/lib/queries";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPostBySlug((await params).slug);
  return p
    ? { title: p.title, description: p.excerpt ?? undefined, openGraph: { type: "article", images: p.cover ? [p.cover] : [] } }
    : {};
}

export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  const more = (await getPosts(4)).filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article className="pb-10 pt-10">
      <header className="container-page max-w-3xl">
        <nav aria-label="Đường dẫn" className="text-sm text-ink-soft">
          <Link href="/cam-nang" className="hover:text-ink">Cẩm nang</Link>
        </nav>
        <h1 className="mt-4 text-4xl sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-ink-soft">{post.excerpt}</p>
        <p className="mt-4 text-sm text-ink-soft">
          {post.topic}, {post.readMinutes} phút đọc. Đăng ngày {formatDate(post.createdAt)}
        </p>
      </header>
      {post.cover && (
        <div className="container-page mt-10 max-w-5xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[6px] bg-plaster">
            <Image src={post.cover} alt="" fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
          </div>
        </div>
      )}
      <div className="container-page mt-12 max-w-3xl">
        <RichText text={post.body} />
        <div className="mt-14 rounded-[6px] bg-plaster p-8">
          <p className="font-display text-2xl">Cần người tư vấn cho nhà bạn?</p>
          <p className="mt-2 text-ink-soft">Kiến trúc sư DoTiHome khảo sát miễn phí trong nội thành.</p>
          <Link href="/dat-lich" className="btn btn-primary mt-5">Đặt lịch tư vấn</Link>
        </div>
      </div>
      {more.length > 0 && (
        <aside aria-labelledby="bai-khac" className="container-page mt-20 border-t border-line pt-12">
          <h2 id="bai-khac" className="text-3xl">Bài viết khác</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {more.map((p) => (
              <li key={p.id}>
                <Link href={`/cam-nang/${p.slug}`} className="group block">
                  <p className="text-sm text-ink-soft">{p.topic}</p>
                  <p className="mt-1 font-display text-xl group-hover:text-walnut">{p.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
