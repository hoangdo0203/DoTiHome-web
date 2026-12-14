import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPosts } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Cẩm nang nội thất",
  description: "Kinh nghiệm chọn gỗ, bố trí không gian, chi phí thi công và bảo quản đồ nội thất.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  const [lead, ...rest] = posts;
  return (
    <div className="container-page py-14">
      <h1 className="text-5xl sm:text-6xl">Cẩm nang nội thất</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">Những điều nên biết trước khi mua đồ gỗ hay làm nội thất cả căn nhà.</p>
      {lead && (
        <Link href={`/cam-nang/${lead.slug}`} className="group mt-12 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-plaster">
            {lead.cover && <Image src={lead.cover} alt="" fill priority sizes="(min-width: 768px) 56vw, 100vw" className="object-cover" />}
          </div>
          <div>
            <p className="text-sm text-ink-soft">{lead.topic}, {lead.readMinutes} phút đọc</p>
            <h2 className="mt-2 text-4xl group-hover:text-walnut">{lead.title}</h2>
            <p className="mt-3 text-lg text-ink-soft">{lead.excerpt}</p>
            <p className="mt-4 text-sm text-ink-soft">{formatDate(lead.createdAt)}</p>
          </div>
        </Link>
      )}
      <ul className="mt-16 grid gap-x-6 gap-y-12 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
          <li key={post.id}>
            <Link href={`/cam-nang/${post.slug}`} className="group block">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-plaster">
                {post.cover && <Image src={post.cover} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />}
              </div>
              <p className="mt-4 text-sm text-ink-soft">{post.topic}, {post.readMinutes} phút đọc</p>
              <h2 className="mt-1 text-2xl group-hover:text-walnut">{post.title}</h2>
            </Link>
            <p className="mt-2 text-ink-soft">{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
