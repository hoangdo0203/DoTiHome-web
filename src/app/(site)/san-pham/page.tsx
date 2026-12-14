import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { AutoSubmitSelect } from "@/components/auto-submit-select";
import { getCategories, listProducts, sortOptions, type ProductSort } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Sofa, ghế, bàn, giường, tủ kệ và đèn gỗ tự nhiên làm tại xưởng DoTiHome.",
};

type SP = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = one(sp["danh-muc"]);
  const q = one(sp.q)?.slice(0, 80);
  const sale = one(sp["uu-dai"]) === "1";
  const sortRaw = one(sp["sap-xep"]) as ProductSort | undefined;
  const sort = sortOptions.some((o) => o.value === sortRaw) ? sortRaw! : "noi-bat";
  const page = Number(one(sp.trang)) || 1;

  const [categories, result] = await Promise.all([getCategories(), listProducts({ category, q, sort, page, sale })]);
  const activeCat = categories.find((c) => c.slug === category);

  const buildHref = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { "danh-muc": category, q, "sap-xep": sort === "noi-bat" ? undefined : sort, "uu-dai": sale ? "1" : undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/san-pham?${s}` : "/san-pham";
  };

  const title = activeCat ? activeCat.name : sale ? "Đang giảm giá" : "Tất cả sản phẩm";

  return (
    <div className="container-page py-12">
      <nav aria-label="Đường dẫn" className="text-sm text-ink-soft">
        <Link href="/" className="hover:text-ink">Trang chủ</Link>
        <span aria-hidden> / </span>
        {activeCat ? (
          <>
            <Link href="/san-pham" className="hover:text-ink">Sản phẩm</Link>
            <span aria-hidden> / </span>
            <span aria-current="page">{activeCat.name}</span>
          </>
        ) : (
          <span aria-current="page">Sản phẩm</span>
        )}
      </nav>

      <div className="mt-6 flex flex-col gap-2">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <p className="text-ink-soft">
          {activeCat?.description ?? "Đồ gỗ làm tại xưởng DoTiHome, bảo hành đến 5 năm."}
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside aria-label="Bộ lọc">
          <form action="/san-pham" role="search" className="relative">
            {category && <input type="hidden" name="danh-muc" value={category} />}
            <label htmlFor="tim" className="sr-only">Tìm sản phẩm</label>
            <input id="tim" name="q" defaultValue={q} placeholder="Tìm sofa, gỗ sồi…" className="field pr-12" />
            <button type="submit" className="absolute right-1 top-1 grid size-10 cursor-pointer place-items-center rounded-[4px] hover:bg-plaster" aria-label="Tìm">
              <Search className="size-5" aria-hidden />
            </button>
          </form>

          <h2 className="mt-8 font-sans text-sm font-semibold">Danh mục</h2>
          <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
            <li>
              <Link
                href={buildHref({ "danh-muc": undefined, trang: undefined })}
                aria-current={!category ? "page" : undefined}
                className="block rounded-full px-3 py-2 text-[0.95rem] hover:bg-plaster aria-[current=page]:bg-ink aria-[current=page]:text-paper lg:rounded-[4px]"
              >
                Tất cả
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={buildHref({ "danh-muc": c.slug, trang: undefined })}
                  aria-current={c.slug === category ? "page" : undefined}
                  className="block rounded-full px-3 py-2 text-[0.95rem] hover:bg-plaster aria-[current=page]:bg-ink aria-[current=page]:text-paper lg:rounded-[4px]"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <Link
              href={buildHref({ "uu-dai": sale ? undefined : "1", trang: undefined })}
              className="inline-flex items-center gap-2 text-[0.95rem]"
              aria-pressed={sale}
            >
              <span
                className={`grid size-5 place-items-center rounded-[4px] border-[1.5px] ${sale ? "border-moss bg-moss text-white" : "border-line bg-white"}`}
                aria-hidden
              >
                {sale && "✓"}
              </span>
              Chỉ hiện sản phẩm giảm giá
            </Link>
          </div>
        </aside>

        <section aria-label="Danh sách sản phẩm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <p className="text-sm text-ink-soft" aria-live="polite">
              {result.total} sản phẩm{q ? ` cho “${q}”` : ""}
              {q && (
                <>
                  {" "}
                  <Link href={buildHref({ q: undefined, trang: undefined })} className="link ml-1">
                    Bỏ tìm kiếm
                  </Link>
                </>
              )}
            </p>
            <form action="/san-pham" className="flex items-center gap-2">
              {category && <input type="hidden" name="danh-muc" value={category} />}
              {q && <input type="hidden" name="q" value={q} />}
              {sale && <input type="hidden" name="uu-dai" value="1" />}
              <label htmlFor="sap-xep" className="text-sm font-medium">Sắp xếp</label>
              <AutoSubmitSelect id="sap-xep" name="sap-xep" defaultValue={sort} options={sortOptions} />
            </form>
          </div>

          {result.items.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-2xl">Chưa có sản phẩm phù hợp</p>
              <p className="mt-2 text-ink-soft">Thử từ khóa ngắn hơn hoặc xem toàn bộ cửa hàng.</p>
              <Link href="/san-pham" className="btn btn-outline mt-6">Xem tất cả sản phẩm</Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
              {result.items.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 3} />
              ))}
            </div>
          )}

          {result.pages > 1 && (
            <nav aria-label="Phân trang" className="mt-14 flex justify-center gap-2">
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={buildHref({ trang: n === 1 ? undefined : String(n) })}
                  aria-current={n === result.page ? "page" : undefined}
                  className="grid size-11 place-items-center rounded-full border-[1.5px] border-line font-semibold hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
                >
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
