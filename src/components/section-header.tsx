import Link from "next/link";

export function SectionHeader({
  id,
  title,
  description,
  link,
  as: Tag = "h2",
}: {
  id?: string;
  title: string;
  description?: string;
  link?: { href: string; label: string };
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <Tag id={id} className={Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}>
          {title}
        </Tag>
        {description && <p className="mt-3 text-ink-soft">{description}</p>}
      </div>
      {link && (
        <Link href={link.href} className="link shrink-0 font-semibold">
          {link.label}
        </Link>
      )}
    </div>
  );
}
