import { count, desc, eq, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { PageTitle, Table } from "@/components/admin/ui";
import { formatDate, formatVnd } from "@/lib/format";

export const metadata = { title: "Khách hàng" };

export default async function AdminCustomers() {
  const { users, orders } = schema;
  const rows = await db
    .select({ user: users, orderCount: count(orders.id), spent: sum(orders.total) })
    .from(users)
    .leftJoin(orders, eq(orders.userId, users.id))
    .groupBy(users.id)
    .orderBy(desc(users.createdAt))
    .limit(500);

  return (
    <>
      <PageTitle title="Khách hàng" description="Tài khoản đã đăng ký. Khách đặt hàng không cần tài khoản chỉ hiện trong mục Đơn hàng." />
      <Table head={["Họ tên", "Email", "Điện thoại", "Số đơn", "Tổng chi tiêu", "Ngày đăng ký"]} empty={rows.length === 0 && "Chưa có khách hàng."}>
        {rows.map(({ user: u, orderCount, spent }) => (
          <tr key={u.id}>
            <td className="px-4 py-3 font-semibold">{u.name}{u.role === "admin" && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-xs text-paper">Quản trị</span>}</td>
            <td className="px-4 py-3"><a href={`mailto:${u.email}`} className="link">{u.email}</a></td>
            <td className="px-4 py-3">{u.phone ?? "Chưa có"}</td>
            <td className="px-4 py-3">{orderCount}</td>
            <td className="px-4 py-3">{formatVnd(Number(spent ?? 0))}</td>
            <td className="px-4 py-3 text-ink-soft">{formatDate(u.createdAt)}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
