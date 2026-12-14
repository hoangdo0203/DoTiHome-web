import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { services, processSteps } from "@/lib/services";
import { formatVnd } from "@/lib/format";

export const metadata: Metadata = {
  title: "Thiết kế & thi công nội thất",
  description: "Thiết kế nội thất, thi công trọn gói và đóng đồ gỗ theo yêu cầu. Báo giá theo m², khảo sát miễn phí.",
};

export default function ServicesPage() {
  return (
    <>
      <div className="container-page pb-12 pt-14">
        <h1 className="max-w-3xl text-5xl sm:text-6xl">Thiết kế và thi công nội thất</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-soft">
          Một đội kiến trúc sư, một xưởng gỗ và một đội thi công. Bạn làm việc với một đầu mối từ ngày khảo sát đến ngày nhận
          nhà.
        </p>
      </div>

      <div className="container-page space-y-6">
        {services.map((s, i) => (
          <article key={s.slug} className="grid overflow-hidden rounded-[6px] border border-line bg-white md:grid-cols-2">
            <div className={`relative aspect-[4/3] md:aspect-auto ${i % 2 ? "md:order-2" : ""}`}>
              <Image src={s.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col p-8 lg:p-12">
              <h2 className="text-3xl sm:text-4xl">{s.name}</h2>
              <p className="mt-3 text-ink-soft">{s.intro}</p>
              <p className="mt-6">
                Từ <span className="text-2xl font-semibold">{formatVnd(s.tiers[0].rateLow)}</span>
                <span className="text-ink-soft">/{s.unit}</span>
              </p>
              <p className="mt-1 text-sm text-ink-soft">{s.timeline}</p>
              <div className="mt-8 flex flex-wrap gap-3 md:mt-auto md:pt-8">
                <Link href={`/dich-vu/${s.slug}`} className="btn btn-outline">Xem bảng giá {s.name.toLowerCase()}</Link>
                <Link href={`/dat-lich?dich-vu=${s.slug}`} className="btn btn-primary">Đặt lịch khảo sát</Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section aria-labelledby="quy-trinh" className="container-page mt-24">
        <h2 id="quy-trinh" className="text-4xl">Quy trình bốn bước</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-ink pt-5">
              <p className="font-display text-5xl text-oak" aria-hidden>{i + 1}</p>
              <h3 className="mt-3 font-sans text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
