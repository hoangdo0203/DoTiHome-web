"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { img } from "@/lib/images";

const materials = [
  {
    id: "oc-cho",
    name: "Gỗ óc chó",
    note: "Nâu sô-cô-la, vân uốn lượn. Dùng cho giường, kệ tivi và bàn ăn cao cấp.",
    image: img.bedroomWarm,
    alt: "Phòng ngủ với giường và tủ đầu giường gỗ óc chó tông nâu ấm",
    query: "óc chó",
    swatch: "repeating-linear-gradient(100deg,#4a2e1d 0 6px,#5b3b26 6px 11px,#6a4630 11px 14px,#553522 14px 20px)",
  },
  {
    id: "soi-trang",
    name: "Gỗ sồi trắng",
    note: "Sáng màu, vân thẳng, rất cứng. Hợp bàn ăn và tủ bếp cho căn hộ.",
    image: img.diningWood,
    alt: "Phòng ăn với bàn gỗ sồi sáng màu cạnh cửa sổ lớn",
    query: "sồi",
    swatch: "repeating-linear-gradient(95deg,#d8bb92 0 5px,#c9a57b 5px 9px,#e2c9a6 9px 15px,#cfae86 15px 19px)",
  },
  {
    id: "vai-lanh",
    name: "Vải lanh & bouclé",
    note: "Mềm, thoáng, ấm tay. Dùng cho sofa, ghế bành và đầu giường bọc nệm.",
    image: img.livingWarm,
    alt: "Phòng khách với sofa bọc vải màu be và ghế bành",
    query: "vải",
    swatch:
      "radial-gradient(circle at 30% 30%,#efe7da 0 2px,transparent 3px) 0 0/7px 7px,radial-gradient(circle at 70% 70%,#d9cdb9 0 2px,transparent 3px) 0 0/7px 7px,#e6dccb",
  },
  {
    id: "nhung-reu",
    name: "Nhung xanh rêu",
    note: "Mặt vải mịn, đổi sắc theo ánh sáng. Điểm nhấn cho phòng khách tông gỗ.",
    image: img.livingGreenWall,
    alt: "Phòng khách tường xanh rêu với sofa và đồ gỗ tông sáng",
    query: "nhung",
    swatch: "linear-gradient(135deg,#55633f,#3d4a2e 55%,#2c3621)",
  },
];

export function MaterialHero() {
  const [active, setActive] = useState(0);
  const m = materials[active];

  return (
    <section className="container-page grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pb-24 lg:pt-14">
      <div className="max-w-xl">
        <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem]">
          Nội thất gỗ thật, làm cho nhà ở mỗi ngày
        </h1>
        <p className="mt-6 max-w-[46ch] text-lg text-ink-soft">
          DoTiHome bán đồ gỗ làm tại xưởng riêng và nhận thiết kế, thi công trọn gói cho căn hộ, nhà phố. Chọn một chất
          liệu để xem nó trông thế nào trong một căn phòng thật.
        </p>

        <fieldset className="mt-8">
          <legend className="text-sm font-semibold">Chất liệu</legend>
          <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label="Chọn chất liệu">
            {materials.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={i === active}
                onClick={() => setActive(i)}
                className="group flex cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium transition-colors hover:border-ink aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper"
              >
                <span
                  className="size-8 rounded-full ring-1 ring-black/10"
                  style={{ background: item.swatch }}
                  aria-hidden
                />
                {item.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/san-pham" className="btn btn-primary">
            Xem sản phẩm
          </Link>
          <Link href="/dat-lich" className="btn btn-outline">
            Đặt lịch tư vấn miễn phí
          </Link>
        </div>
      </div>

      <figure className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-plaster lg:aspect-[5/4]">
          {materials.map((item, i) => (
            <Image
              key={item.id}
              src={item.image}
              alt={i === active ? item.alt : ""}
              aria-hidden={i !== active}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 58vw, 100vw"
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
