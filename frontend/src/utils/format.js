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
  if (a != null && b != null)
    return Number(a) === Number(b)
      ? `${format(a)} ${unit}`
      : `${format(a)} – ${format(b)} ${unit}`;
  return `${a != null ? "Từ" : "Đến"} ${format(a ?? b)} ${unit}`;
}

// Ky hieu 2 chu cai cho phong ban: bo chu "Phong" o dau, lay chu cai dau cua 2 tu dau tien.
// "Phong Phat trien phan mem" -> "PT", "Phong Marketing" -> "MA".
export function kyHieuPhongBan(tenPhongBan) {
  const tu = (tenPhongBan || "")
    .replace(/^\s*phòng\s+/i, "")
    .split(/\s+/)
    .filter((t) => /\p{L}/u.test(t));
  if (tu.length === 0) return "TD";
  const kyHieu = tu.length === 1 ? tu[0].slice(0, 2) : tu[0][0] + tu[1][0];
  return kyHieu.toUpperCase();
}
