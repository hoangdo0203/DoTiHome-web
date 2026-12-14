"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { swatchCss, type HomeContent } from "@/lib/home-defaults";

type HeroContent = Pick<
  HomeContent,
  "heroTitle" | "heroIntro" | "heroMaterialsLabel" | "heroPrimaryLabel" | "heroSecondaryLabel" | "materials"
>;

export function MaterialHero({ content }: { content: HeroContent }) {
  const { materials } = content;
  const [active, setActive] = useState(0);
  const m = materials[Math.min(active, materials.length - 1)];

  return (
    <section className="container-page grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pb-24 lg:pt-14">
      <div className="max-w-xl">
        <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem]">
          {content.heroTitle}
        </h1>
        <p className="mt-6 max-w-[46ch] text-lg text-ink-soft">
          {content.heroIntro}
        </p>

        {materials.length > 1 && (
        <fieldset className="mt-8">
          <legend className="text-sm font-semibold">{content.heroMaterialsLabel}</legend>
          <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label={content.heroMaterialsLabel}>
            {materials.map((item, i) => (
              <button
                key={item.name + i}
                type="button"
                role="radio"
                aria-checked={i === active}
                onClick={() => setActive(i)}
                className="group flex cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium transition-colors hover:border-ink aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper"
              >
                <span
                  className="size-8 rounded-full ring-1 ring-black/10"
                  style={{ background: swatchCss(item.swatch) }}
                  aria-hidden
                />
                {item.name}
              </button>
            ))}
          </div>
        </fieldset>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/san-pham" className="btn btn-primary">
            {content.heroPrimaryLabel}
          </Link>
          <Link href="/dat-lich" className="btn btn-outline">
            {content.heroSecondaryLabel}
          </Link>
        </div>
      </div>

      <figure className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-plaster lg:aspect-[5/4]">
          {materials.map((item, i) => (
            <Image
              key={item.name + i}
              src={item.image}
              alt={i === active ? item.alt : ""}
              aria-hidden={i !== active}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 58vw, 100vw"
              unoptimized={item.image.startsWith("/uploads/")}
              className={`object-cover transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
        <figcaption
          className="relative -mt-12 ml-4 mr-4 rounded-[6px] bg-paper p-5 shadow-[0_12px_32px_-12px_rgb(36_28_21/0.35)] sm:ml-auto sm:mr-6 sm:max-w-sm"
          aria-live="polite"
        >
          <p className="font-display text-xl">{m.name}</p>
          <p className="mt-1 text-[0.95rem] text-ink-soft">{m.note}</p>
          <Link href={`/san-pham?q=${encodeURIComponent(m.query)}`} className="link mt-3 inline-block text-sm font-semibold">
            Sản phẩm dùng {m.name.toLowerCase()}
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
