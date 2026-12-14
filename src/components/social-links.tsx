export type SocialLink = { kind: "facebook" | "tiktok" | "zalo"; label: string; href: string };

export function SocialIcon({ kind }: { kind: SocialLink["kind"] }) {
  if (kind === "zalo") {
    return (
      <span className="text-[11px] font-bold tracking-tight" aria-hidden>
        Zalo
      </span>
    );
  }
  const d =
    kind === "facebook"
      ? "M9.1 23.7v-8H6.6V12h2.5v-1.6c0-4.1 1.8-6 5.9-6 .8 0 2.1.2 2.6.3v3.3h-1.4c-1.4 0-2 .5-2 1.9V12h3.9l-.7 3.7h-3.2v8.2A12 12 0 1 0 9.1 23.7Z"
      : "M12.5 0h3.9c.1 1.5.6 3.1 1.8 4.2 1.1 1.1 2.7 1.6 4.2 1.8V10a10 10 0 0 1-5.8-1.9v8.7c-.1 1.4-.5 2.8-1.4 3.9a7 7 0 0 1-5.9 3.2 6.9 6.9 0 0 1-7.2-6.7v-1.5a6.9 6.9 0 0 1 8.7-6.7v4.4a2.9 2.9 0 0 0-3.8 2.1c-.2.5-.2 1.1-.1 1.6.2 1.6 1.8 3 3.5 2.9a3 3 0 0 0 2.7-1.6c.2-.3.4-.7.4-1.1.1-1.8.1-3.6.1-5.4V0Z";
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** Hàng biểu tượng mạng xã hội; không có link nào thì không hiện gì. */
export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (links.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((l) => (
        <li key={l.kind}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`DoTiHome trên ${l.label}`}
            className="grid size-11 place-items-center rounded-full border border-current/25 transition-colors hover:border-current"
          >
            <SocialIcon kind={l.kind} />
          </a>
        </li>
      ))}
    </ul>
  );
}
