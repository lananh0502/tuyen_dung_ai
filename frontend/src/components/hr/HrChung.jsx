import { chuCaiDau, mauAnhDaiDien, MAU_TRANG_THAI } from "./hrHangSo";
import "./hrChung.css";

// The trang thai co cham mau, dung chung cho moi trang HR.
export function TheTrangThai({ ma, ten, nho = false }) {
  return (
    <span
      className={`hr-badge hr-tone-${MAU_TRANG_THAI[ma] || "gray"}${
        nho ? " hr-badge-sm" : ""
      }`}
    >
      {ten || ma}
    </span>
  );
}

// Anh dai dien bang chu cai dau cua ten.
export function AnhDaiDien({ hoTen, lon = false }) {
  return (
    <span
      className={`hr-avatar hr-avatar-${mauAnhDaiDien(hoTen)}${
        lon ? " hr-avatar-lg" : ""
      }`}
      aria-hidden="true"
    >
      {chuCaiDau(hoTen)}
    </span>
  );
}

// Ten ung vien + dong phu (email) xep chong, kem anh dai dien.
export function NguoiUngTuyen({ hoTen, phu, lon = false }) {
  return (
    <div className="hr-person">
      <AnhDaiDien hoTen={hoTen} lon={lon} />
      <div className="hr-person-text">
        <strong>{hoTen}</strong>
        {phu && <small>{phu}</small>}
      </div>
    </div>
  );
}
