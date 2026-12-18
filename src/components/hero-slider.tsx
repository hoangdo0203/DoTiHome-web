"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HomeContent } from "@/lib/home-defaults";

type HeroContent = Pick<HomeContent, "heroTitle" | "heroPrimaryLabel" | "materials">;

const AUTOPLAY_MS = 6000;

/**
 * Banner trượt toàn chiều ngang ở đầu trang chủ.
 * Mỗi mục trong "materials" (sửa ở /admin/trang-chu) là một slide:
 * tên → nhãn khung nhỏ, tiêu đề lớn dùng chung, mô tả ngắn → dòng phụ, ảnh → nền.
 */
export function HeroSlider({ content }: { content: HeroContent }) {
  const slides = content.materials;
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setActive(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, count, go]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Bộ sưu tập nổi bật"
      className="relative isolate overflow-hidden bg-plaster"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="relative h-[460px] sm:h-[540px] lg:h-[clamp(560px,40vw,680px)]">
        {slides.map((s, i) => {
          const current = i === active;
          return (
            <div
              key={s.name + i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!current}
              inert={!current}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${current ? "z-10 opacity-100" : "z-0 opacity-0"}`}
            >
              <Image
                src={s.image}
                alt={s.alt}
                fill
                priority={i === 0}
                sizes="100vw"
                unoptimized={s.image.startsWith("/uploads/")}
                className={`object-cover transition-transform duration-[7000ms] ease-out ${current ? "scale-105" : "scale-100"}`}
              />
              {/* Lớp sáng ấm bên trái để chữ dễ đọc, giống ánh nắng hắt vào phòng */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#fbf6ef] via-[#fbf6ef]/80 to-transparent sm:via-[#fbf6ef]/60 lg:to-40%"
                aria-hidden
              />

              <div className="container-page relative flex h-full flex-col justify-center">
                <div
                  className={`max-w-[38rem] transition-all delay-200 duration-700 ease-out ${current ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                >
                  <p className="inline-block border-2 border-[#e6cfb3] bg-white/70 px-5 py-1.5 font-sans text-xl font-bold uppercase tracking-wide text-walnut shadow-[0_2px_10px_rgb(91_59_38/0.12)] sm:text-3xl">
                    {s.name}
                  </p>
                  {/* Một h1 duy nhất cho trang; slide khác dùng thẻ p để không lặp tiêu đề */}
                  {(() => {
                    const Tag = i === 0 ? "h1" : "p";
                    return (
                      <Tag className="hero-gradient-text mt-5 font-sans text-[2.1rem] font-extrabold leading-[1.15] sm:text-5xl lg:text-[3.6rem]">
                        {content.heroTitle}
                      </Tag>
                    );
                  })()}
                  {s.note && (
                    <p className="mt-5 max-w-[34rem] text-base font-semibold text-[#b5713a] sm:text-xl">{s.note}</p>
                  )}
                  <Link
                    href={`/san-pham?q=${encodeURIComponent(s.query)}`}
                    className="mt-8 inline-flex min-h-12 items-center border-2 border-walnut/80 px-10 text-lg font-medium tracking-wide text-walnut transition-colors hover:bg-walnut hover:text-paper sm:mt-12 sm:text-2xl"
                  >
                    {content.heroPrimaryLabel}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Slide trước"
              className="absolute left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#e8875a]/85 text-white shadow transition-colors hover:bg-[#e8875a] sm:grid lg:left-8"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Slide sau"
              className="absolute right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#e8875a]/85 text-white shadow transition-colors hover:bg-[#e8875a] sm:grid lg:right-8"
            >
              <ArrowRight className="size-5" aria-hidden />
            </button>

            <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.name + i}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Xem slide ${i + 1}: ${s.name}`}
                  aria-current={i === active}
                  className="grid size-6 cursor-pointer place-items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${i === active ? "w-7 bg-walnut" : "w-1.5 bg-walnut/35"}`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
