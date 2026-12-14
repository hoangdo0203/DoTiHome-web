import { Phone } from "lucide-react";
import { SocialIcon, type SocialLink } from "./social-links";

const styles: Record<SocialLink["kind"], string> = {
  zalo: "bg-[#0068ff] text-white",
  facebook: "bg-[#1877f2] text-white",
  tiktok: "bg-black text-white",
};

/**
 * Cụm nút liên hệ nổi ở góc phải dưới: Zalo, Facebook, TikTok và gọi điện.
 * Luôn hiện khi cuộn trang để khách nhắn tin hoặc gọi ngay.
 */
export function FloatingContact({ links, phone, phoneHref }: { links: SocialLink[]; phone: string; phoneHref: string }) {
  const ordered = (["zalo", "facebook", "tiktok"] as const)
    .map((k) => links.find((l) => l.kind === k))
    .filter((l): l is SocialLink => !!l);
  return (
    <nav
      aria-label="Liên hệ nhanh"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-30 sm:bottom-6 sm:right-5"
    >
      <ul className="flex flex-col items-end gap-2.5">
        {ordered.map((l) => (
          <li key={l.kind}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Nhắn DoTiHome qua ${l.label}`}
              title={l.label}
              className={`grid size-12 place-items-center rounded-full shadow-[0_6px_18px_-4px_rgb(36_28_21/0.45)] ring-2 ring-white transition-transform hover:scale-105 [&_svg]:size-6 ${styles[l.kind]}`}
            >
              <SocialIcon kind={l.kind} />
            </a>
          </li>
        ))}
        <li>
          <a
            href={phoneHref}
            aria-label={`Gọi DoTiHome ${phone}`}
            title={`Gọi ${phone}`}
            className="grid size-12 place-items-center rounded-full bg-moss text-white shadow-[0_6px_18px_-4px_rgb(36_28_21/0.45)] ring-2 ring-white transition-transform hover:scale-105"
          >
            <Phone className="size-5" aria-hidden />
          </a>
        </li>
      </ul>
    </nav>
  );
}
