import Link from "next/link";

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl">{title}</h1>
        {description && <p className="mt-1.5 text-ink-soft">{description}</p>}
      </div>
      {action && <Link href={action.href} className="btn btn-primary btn-sm">{action.label}</Link>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[6px] border border-line bg-white ${className}`}>{children}</section>;
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string | false }) {
  return (
    <div className="relative overflow-x-auto rounded-[6px] border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-[0.92rem]">
        <thead className="border-b border-line bg-paper text-ink-soft">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-10 text-center text-ink-soft">{empty}</p>}
    </div>
  );
}

export function SavedNotice({ show, text = "Đã lưu thay đổi." }: { show: boolean; text?: string }) {
  if (!show) return null;
  return <p role="status" className="mb-6 rounded-[6px] bg-ok/10 px-4 py-3 text-ok">{text}</p>;
}
