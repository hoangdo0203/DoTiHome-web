"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="aspect-[4/5] rounded-[6px] bg-plaster" />;
  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse md:items-start">
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[6px] bg-plaster">
        <Image
          src={images[active]}
          alt={`${alt}, ảnh ${active + 1} trên ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-3 md:w-20 md:flex-col" aria-label="Chọn ảnh">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === active}
                className="relative block aspect-square w-20 cursor-pointer overflow-hidden rounded-[4px] bg-plaster ring-offset-2 ring-offset-paper aria-[current=true]:ring-2 aria-[current=true]:ring-ink"
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
