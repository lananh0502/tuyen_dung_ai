export const workTypes = {
  TOAN_THOI_GIAN: "Toàn thời gian",
  BAN_THOI_GIAN: "Bán thời gian",
  THUC_TAP: "Thực tập",
  HOP_DONG: "Hợp đồng",
};
export function dateTime(value) {
  if (!value) return "Chưa cập nhật";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Chưa cập nhật"
    : new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}
export function salary(job) {
  const a = job.luongToiThieu,
    b = job.luongToiDa;
  if (a == null && b == null) return "Thỏa thuận";
  const unit = job.donViTienTe || "VND";
  const format = (value) =>
    new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(
      Number(value),
    );
  if (a != null && b != null) return `${format(a)} – ${format(b)} ${unit}`;
  return `${a != null ? "Từ" : "Đến"} ${format(a ?? b)} ${unit}`;
}
