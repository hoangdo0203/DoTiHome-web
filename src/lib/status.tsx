import type { BookingStatus, OrderStatus } from "@/db/schema";

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};

export const orderStatusTone: Record<OrderStatus, string> = {
  pending: "bg-oak-light text-walnut",
  confirmed: "bg-moss/10 text-moss",
  shipping: "bg-moss/15 text-moss",
  completed: "bg-ok/10 text-ok",
  cancelled: "bg-danger/10 text-danger",
};

export const bookingStatusLabel: Record<BookingStatus, string> = {
  new: "Mới",
  contacted: "Đã gọi",
  scheduled: "Đã hẹn khảo sát",
  done: "Hoàn tất",
  cancelled: "Đã hủy",
};

export const bookingStatusTone: Record<BookingStatus, string> = {
  new: "bg-oak-light text-walnut",
  contacted: "bg-moss/10 text-moss",
  scheduled: "bg-moss/15 text-moss",
  done: "bg-ok/10 text-ok",
  cancelled: "bg-danger/10 text-danger",
};

export function StatusPill({ label, tone }: { label: string; tone: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}
