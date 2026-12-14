import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { getSettings, phoneHref, socialLinks } from "@/lib/settings";
import { SocialLinks } from "./social-links";
import { services } from "@/lib/services";

export async function Footer() {
  const site = await getSettings();
  return (
    <footer className="mt-24 bg-ink text-paper/85">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo onDark src={site.logoDark ?? site.logo} />
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-paper/70">{site.description}</p>
        </div>

        <div>
          <h2 className="font-sans text-base font-semibold text-paper">Mua sắm</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li><Link className="hover:text-oak" href="/san-pham">Tất cả sản phẩm</Link></li>
            <li><Link className="hover:text-oak" href="/san-pham?uu-dai=1">Đang giảm giá</Link></li>
            <li><Link className="hover:text-oak" href="/gio-hang">Giỏ hàng</Link></li>
            <li><Link className="hover:text-oak" href="/tai-khoan">Đơn hàng của tôi</Link></li>
            <li><Link className="hover:text-oak" href="/chinh-sach">Giao hàng, đổi trả, bảo hành</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-base font-semibold text-paper">Dịch vụ</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="hover:text-oak" href={`/dich-vu/${s.slug}`}>{s.name}</Link>
              </li>
            ))}
            <li><Link className="hover:text-oak" href="/du-an">Dự án đã làm</Link></li>
            <li><Link className="hover:text-oak" href="/cam-nang">Cẩm nang nội thất</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-base font-semibold text-paper">Showroom</h2>
          <ul className="mt-4 space-y-3 text-[0.95rem]">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-oak" aria-hidden />{site.showroom}</li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-oak" aria-hidden />{site.hours}</li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-5 shrink-0 text-oak" aria-hidden />
              <a className="hover:text-oak" href={phoneHref(site.phone)}>{site.phone}</a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-oak" aria-hidden />
              <a className="hover:text-oak" href={`mailto:${site.email}`}>{site.email}</a>
            </li>
          </ul>
          <SocialLinks links={socialLinks(site)} className="mt-6 text-paper" />
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-paper/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} DoTiHome. Bảo lưu mọi quyền.</p>
          <p>Ảnh minh họa từ Unsplash.</p>
        </div>
      </div>
    </footer>
  );
}
