import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getService, services } from "@/lib/services";
import { formatVnd } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  return s ? { title: s.name, description: s.short } : { title: "Không tìm thấy dịch vụ" };
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const others = services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <div className="container-page grid gap-10 pb-16 pt-10 lg:grid-cols-2 lg:items-center">
        <div>
          <nav aria-label="Đường dẫn" className="text-sm text-ink-soft">
            <Link href="/dich-vu" className="hover:text-ink">Thiết kế & thi công</Link>
          </nav>
          <h1 className="mt-4 text-5xl sm:text-6xl">{service.name}</h1>
          <p className="mt-5 text-lg text-ink-soft">{service.intro}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {service.deliverables.map((d) => (
              <li key={d} className="rounded-full bg-plaster px-3 py-1.5 text-sm">{d}</li>
            ))}
          </ul>
          <Link href={`/dat-lich?dich-vu=${service.slug}`} className="btn btn-primary mt-8">
            Đặt lịch khảo sát miễn phí
          </Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-plaster">
          <Image src={service.image} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>

      <section aria-labelledby="bang-gia" className="border-y border-line bg-plaster/60">
        <div className="container-page py-16">
          <h2 id="bang-gia" className="text-4xl">Bảng giá tham khảo</h2>
          <p className="mt-2 text-ink-soft">
            Đơn giá tính theo {service.unit}, đã gồm vật tư và nhân công. Giá chính xác có sau buổi khảo sát. {service.timeline}.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {service.tiers.map((t, i) => (
              <article
                key={t.id}
                className={`flex flex-col rounded-[6px] p-7 ${i === 1 ? "bg-ink text-paper" : "border border-line bg-white"}`}
              >
                <h3 className="font-sans text-lg font-semibold">
                  {t.name}
                  {i === 1 && <span className="ml-2 rounded-full bg-oak px-2 py-0.5 text-xs font-semibold text-ink">Được chọn nhiều</span>}
                </h3>
                <p className="mt-4">
                  <span className="text-2xl font-semibold">{formatVnd(t.rateLow)}</span>
                  <span className={i === 1 ? "text-paper/70" : "text-ink-soft"}> đến {formatVnd(t.rateHigh)}/{service.unit}</span>
                </p>
                <ul className="mt-6 space-y-2.5 text-[0.95rem]">
                  {t.includes.map((inc) => (
                    <li key={inc} className="flex gap-2.5">
                      <Check className={`mt-0.5 size-4 shrink-0 ${i === 1 ? "text-oak" : "text-moss"}`} aria-hidden />
                      {inc}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/dat-lich?dich-vu=${service.slug}&goi=${t.id}`}
                  className={`btn mt-8 ${i === 1 ? "btn-light" : "btn-outline"} md:mt-auto`}
                >
                  Ước tính với gói {t.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="dich-vu-khac" className="container-page py-16">
        <h2 id="dich-vu-khac" className="text-3xl">Dịch vụ khác</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {others.map((s) => (
            <li key={s.slug}>
              <Link href={`/dich-vu/${s.slug}`} className="block rounded-[6px] border border-line bg-white p-6 hover:border-ink">
                <p className="font-display text-2xl">{s.name}</p>
                <p className="mt-1 text-ink-soft">{s.short}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
