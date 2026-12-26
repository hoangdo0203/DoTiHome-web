"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="aspect-square rounded-[6px] bg-plaster" />;
  return (
    // self-start: không để khung bị kéo cao theo cột thông tin bên phải (làm ảnh bị phóng to và cắt mất).
    <div className="flex flex-col gap-3 self-start lg:sticky lg:top-24">
      <div className="relative aspect-square w-full overflow-hidden rounded-[6px] bg-white lg:max-h-[calc(100svh-13rem)]">
        <Image
          src={images[active]}
          alt={`${alt}, ảnh ${active + 1} trên ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <ul className="flex flex-wrap gap-3" aria-label="Chọn ảnh">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === active}
                className="relative block aspect-square w-20 cursor-pointer overflow-hidden rounded-[4px] bg-white ring-offset-2 ring-offset-paper aria-[current=true]:ring-2 aria-[current=true]:ring-ink"
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
