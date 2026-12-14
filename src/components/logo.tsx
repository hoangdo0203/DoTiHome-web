export function LogoMark({ className = "size-8" }: { className?: string }) {
  // Hình vòm cửa: khung gỗ óc chó, lõi gỗ sồi
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M4 30V14C4 7.4 9.4 2 16 2s12 5.4 12 12v16H4Z" fill="#5B3B26" />
      <path d="M10 30V15.5C10 12 12.7 9 16 9s6 3 6 6.5V30H10Z" fill="#C9A57B" />
      <path d="M16 9v21" stroke="#5B3B26" strokeWidth="1.2" opacity=".35" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[1.45rem] font-semibold tracking-tight text-ink">DoTiHome</span>
    </span>
  );
}
