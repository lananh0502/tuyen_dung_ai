// Hang so dung chung cho khu vuc nhan vien tuyen dung (HR).

export const TEN_TRANG_THAI_HO_SO = {
  DA_NOP: "Đã nộp",
  SANG_LOC: "Sàng lọc",
  PHONG_VAN: "Phỏng vấn",
  DE_NGHI_TUYEN: "Đề nghị tuyển",
  TRUNG_TUYEN: "Trúng tuyển",
  TU_CHOI: "Từ chối",
  DA_RUT: "Đã rút",
};

// Mau cho tung trang thai: dung chung cho the, thanh tien do va bieu do.
export const MAU_TRANG_THAI = {
  // Ho so ung tuyen
  DA_NOP: "blue",
  SANG_LOC: "amber",
  PHONG_VAN: "violet",
  DE_NGHI_TUYEN: "teal",
  TRUNG_TUYEN: "green",
  TU_CHOI: "red",
  DA_RUT: "gray",
  // Tin tuyen dung
  BAN_NHAP: "amber",
  DANG_MO: "green",
  DA_DONG: "gray",
  // Lich phong van
  DA_LEN_LICH: "blue",
  HOAN_THANH: "green",
  DA_HUY: "gray",
  // Ket luan phong van
  DAT: "green",
  KHONG_DAT: "red",
  CAN_CAN_NHAC: "amber",
  // Danh gia AI
  CHO_XU_LY: "amber",
  DANG_XU_LY: "blue",
  THAT_BAI: "red",
};

// Chu cai dai dien: lay chu cai dau cua ten (tu cuoi cung trong ho ten).
export function chuCaiDau(hoTen) {
  const tu = String(hoTen || "").trim().split(/\s+/).filter(Boolean);
  if (tu.length === 0) return "?";
  return tu[tu.length - 1][0].toLocaleUpperCase("vi-VN");
}

const CAC_MAU_ANH = ["brand", "blue", "violet", "teal", "green", "amber"];

export function mauAnhDaiDien(hoTen) {
  const chuoi = String(hoTen || "");
  let tong = 0;
  for (const kyTu of chuoi) tong = (tong * 31 + kyTu.codePointAt(0)) % 9973;
  return CAC_MAU_ANH[tong % CAC_MAU_ANH.length];
}
