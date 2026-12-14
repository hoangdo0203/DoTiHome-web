import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Hammer, Ruler, Truck } from "lucide-react";
import { MaterialHero } from "@/components/material-hero";
import { ProductCard } from "@/components/product-card";
import { SectionHeader } from "@/components/section-header";
import { getCategories, getFeaturedProducts, getPosts, getProjects } from "@/lib/queries";
import { processSteps, services } from "@/lib/services";
import { formatDate, formatVnd } from "@/lib/format";
import { site } from "@/lib/site";

export default async function HomePage() {
  const [categories, featured, projects, posts] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getProjects({ featured: true, limit: 3 }),
    getPosts(3),
  ]);

  return (
    <>
      <MaterialHero />

      {/* Danh mục */}
      <section aria-labelledby="danh-muc" className="border-y border-line bg-plaster/60">
        <div className="container-page py-14">
          <SectionHeader id="danh-muc" title="Mua theo phòng và món đồ" link={{ href: "/san-pham", label: "Tất cả sản phẩm" }} />
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/san-pham?danh-muc=${c.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-[6px] bg-paper">
                    {c.image && (
                      <Image
                        src={c.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 45vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <p className="mt-3 font-semibold group-hover:text-walnut">{c.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sản phẩm nổi bật */}
      <section aria-labelledby="noi-bat" className="container-page py-20">
        <SectionHeader
          id="noi-bat"
          title="Được chọn nhiều tháng này"
          description="Làm tại xưởng DoTiHome, giao và lắp đặt miễn phí trong nội thành cho đơn từ 5 triệu."
          link={{ href: "/san-pham", label: "Xem cả cửa hàng" }}
        />
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Cam kết */}
      <section aria-label="Cam kết của DoTiHome" className="container-page">
        <ul className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Hammer, title: "Xưởng sản xuất riêng", body: "Đồ gỗ làm tại xưởng, kiểm soát từng mối ghép." },
            { icon: BadgeCheck, title: "Bảo hành đến 5 năm", body: "Khung gỗ tự nhiên bảo hành 60 tháng." },
            { icon: Truck, title: "Giao và lắp miễn phí", body: `Nội thành cho đơn từ ${formatVnd(site.shipping.freeFrom)}.` },
            { icon: Ruler, title: "Đo đạc tận nơi", body: "Khảo sát miễn phí khi đặt thiết kế hoặc đóng đồ." },
          ].map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4 bg-paper p-6">
              <Icon className="mt-0.5 size-6 shrink-0 text-walnut" aria-hidden />
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-ink-soft">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Dịch vụ */}
      <section aria-labelledby="dich-vu" className="mt-24 bg-ink text-paper">
        <div className="container-page grid gap-14 py-20 lg:grid-cols-2">
          <div>
            <h2 id="dich-vu" className="text-4xl text-paper sm:text-5xl">
              Cần làm cả căn nhà? DoTiHome nhận từ bản vẽ đến ngày dọn vào.
            </h2>
            <ul className="mt-10 divide-y divide-paper/15 border-y border-paper/15">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/dich-vu/${s.slug}`}
                    className="group flex items-baseline justify-between gap-6 py-5"
                  >
                    <span>
                      <span className="block font-display text-2xl group-hover:text-oak">{s.name}</span>
                      <span className="mt-1 block text-[0.95rem] text-paper/70">{s.short}</span>
                    </span>
                    <span className="shrink-0 text-right text-sm text-paper/70">
                      từ <span className="font-semibold text-paper">{formatVnd(s.tiers[0].rateLow)}</span>
                      <br />/{s.unit}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/dat-lich" className="btn btn-light mt-10">
              Ước tính chi phí cho nhà bạn
            </Link>
          </div>

          <div>
            <h3 className="font-sans text-lg font-semibold text-oak">Quy trình làm việc</h3>
            <ol className="mt-6 space-y-8">
              {processSteps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="font-display text-4xl leading-none text-oak" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-xl font-semibold">{step.title}</p>
                    <p className="mt-1.5 text-paper/75">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Dự án */}
      <section aria-labelledby="du-an" className="container-page py-24">
        <SectionHeader id="du-an" title="Những ngôi nhà đã hoàn thiện" link={{ href: "/du-an", label: "Xem tất cả dự án" }} />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-2">
          {projects.map((p, i) => (
            <Link
              key={p.id}
              href={`/du-an/${p.slug}`}
              className={`group relative block overflow-hidden rounded-[6px] bg-plaster ${i === 0 ? "lg:row-span-2" : ""}`}
            >
              <div className={`relative ${i === 0 ? "aspect-[4/3] lg:aspect-auto lg:h-full" : "aspect-[16/9]"}`}>
                {p.cover && (
                  <Image
                    src={p.cover}
                    alt={p.title}
                    fill
                    sizes={i === 0 ? "(min-width: 1024px) 57vw, 100vw" : "(min-width: 1024px) 42vw, 100vw"}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 text-paper">
                <p className="text-sm text-paper/80">
                  {p.location}, {p.area} m²
                </p>
                <p className="mt-1 font-display text-2xl sm:text-3xl">{p.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Cẩm nang */}
      <section aria-labelledby="cam-nang" className="border-t border-line">
        <div className="container-page py-20">
          <SectionHeader id="cam-nang" title="Cẩm nang trước khi làm nội thất" link={{ href: "/cam-nang", label: "Đọc thêm" }} />
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {posts.map((post) => (
              <article key={post.id}>
                <Link href={`/cam-nang/${post.slug}`} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-plaster">
                    {post.cover && (
                      <Image src={post.cover} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                    )}
                  </div>
                  <p className="mt-4 text-sm text-ink-soft">
                    {post.topic}, {post.readMinutes} phút đọc
                  </p>
                  <h3 className="mt-1 text-2xl group-hover:text-walnut">{post.title}</h3>
                </Link>
                <p className="mt-2 text-ink-soft">{post.excerpt}</p>
                <p className="sr-only">Đăng ngày {formatDate(post.createdAt)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
