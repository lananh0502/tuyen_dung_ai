export const workTypes = {
  TOAN_THOI_GIAN: "Toàn thời gian",
  BAN_THOI_GIAN: "Bán thời gian",
  THUC_TAP: "Thực tập",
  HOP_DONG: "Hợp đồng",
};
function docNgay(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
const hai = (n) => String(n).padStart(2, "0");

// Dinh dang chung cho toan bo giao dien: 05/12/2026 19:52
export function dateTime(value) {
  const d = docNgay(value);
  return d ? `${ngay(d)} ${gio(d)}` : "Chưa cập nhật";
}

// 05/12/2026
export function ngay(value) {
  const d = docNgay(value);
  return d
    ? `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`
    : "Chưa cập nhật";
}

// 19:52
export function gio(value) {
  const d = docNgay(value);
  return d ? `${hai(d.getHours())}:${hai(d.getMinutes())}` : "--:--";
}

// "Còn 5 ngày", "Hết hạn hôm nay", "Đã hết hạn"
export function conLai(value) {
  const d = docNgay(value);
  if (!d) return "";
  const ngayCon = Math.ceil((d.getTime() - Date.now()) / 86400000);
  if (ngayCon < 0) return "Đã hết hạn";
  if (ngayCon === 0) return "Hết hạn hôm nay";
  return `Còn ${ngayCon} ngày`;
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
