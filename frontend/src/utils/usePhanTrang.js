import { useState } from "react";

// Chia mot danh sach da loc thanh tung trang o phia giao dien.
// Tu quay ve trang cuoi hop le khi danh sach ngan lai (vd sau khi loc).
export default function usePhanTrang(danhSach, kichThuoc = 10) {
  const [trang, setTrang] = useState(0);
  const tongSo = danhSach?.length ?? 0;
  const soTrang = Math.max(1, Math.ceil(tongSo / kichThuoc));
  const trangHienTai = Math.min(trang, soTrang - 1);
  const batDau = trangHienTai * kichThuoc;
  return {
    trang: trangHienTai,
    soTrang,
    tongSo,
    kichThuoc,
    batDau,
    phanTu: (danhSach ?? []).slice(batDau, batDau + kichThuoc),
    setTrang,
  };
}
