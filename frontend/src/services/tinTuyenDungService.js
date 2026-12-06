import { api } from "./apiClient";
export function timKiemTin({ tuKhoa = "", diaDiem = "", trang = 0 }, signal) {
  const params = new URLSearchParams({
    tuKhoa,
    diaDiem,
    trang: String(trang),
    kichThuoc: "10",
  });
  return api(`/tin-tuyen-dung/tim-kiem?${params}`, { signal, auth: false });
}
export const layChiTietTin = (id, signal) =>
  api(`/tin-tuyen-dung/chi-tiet/${encodeURIComponent(id)}`, {
    signal,
    auth: false,
  });
