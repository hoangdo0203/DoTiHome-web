import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/db/schema";
import { Price } from "./price";
import { AddToCartButton } from "./add-to-cart";
import { discountPercent } from "@/lib/format";
import { getSettings, zaloContact } from "@/lib/settings";
import { lowestPricing } from "@/lib/variants";

export async function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const contactHref = product.contactPrice ? zaloContact(await getSettings()) : null;
  const pricing = lowestPricing(product);
  const off = discountPercent(pricing.price, pricing.salePrice);
  return (
    <article className="group flex flex-col">
      <Link href={`/san-pham/${product.slug}`} className="relative block overflow-hidden rounded-[6px] bg-plaster">
        <div className="relative aspect-[4/5]">
          {product.images[0] && (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              priority={priority}
            />
          )}
        </div>
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-sale">
            Giảm {off}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-paper">
            Hết hàng
          </span>
        )}
      </Link>
      <div className="mt-3 flex flex-1 flex-col gap-1">
        <h3 className="font-sans text-[1rem] font-semibold leading-snug">
          <Link href={`/san-pham/${product.slug}`} className="hover:text-walnut">
            {product.name}
          </Link>
        </h3>
        {product.material && <p className="line-clamp-1 text-sm text-ink-soft">{product.material}</p>}
        <div className="mt-1 flex items-baseline gap-1.5">
          {pricing.varies && <span className="text-sm text-ink-soft">Từ</span>}
          <Price price={pricing.price} salePrice={pricing.salePrice} contact={product.contactPrice} />
        </div>
        <div className="mt-auto pt-3">
          {contactHref ? (
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm w-full"
              aria-label={`Liên hệ báo giá ${product.name} qua Zalo`}
            >
              Liên hệ báo giá
            </a>
          ) : (
            <AddToCartButton product={product} compact />
          )}
        </div>
      </div>
    </article>
  );
}
