import { useEffect, useRef, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  LockKeyhole,
  UnlockKeyhole,
  X,
} from "lucide-react";

import { api } from "../../services/apiClient";
import "./QuanLyTaiKhoan.css";

const VAI_TRO = {
  UNG_VIEN: "Ứng viên",
  NHAN_VIEN_TUYEN_DUNG: "Nhân viên tuyển dụng",
  QUAN_TRI: "Quản trị",
};

const FORM_RONG = {
  hoTen: "",
  thuDienTu: "",
  matKhau: "",
  soDienThoai: "",
};

export default function QuanLyTaiKhoan() {
  const khoaThaoTac = useRef(false);

  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [lanTai, setLanTai] = useState(0);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");

  const [tuKhoa, setTuKhoa] = useState("");
  const [vaiTro, setVaiTro] = useState("");
  const [trangThai, setTrangThai] = useState("");

  const [moForm, setMoForm] = useState(false);
  const [form, setForm] = useState(FORM_RONG);
  const [loiForm, setLoiForm] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function taiDanhSach() {
      setDangTai(true);
      setLoi("");

      try {
        const data = await api("/admin/nguoi-dung", {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Dữ liệu tài khoản không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDanhSach(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được danh sách tài khoản.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiDanhSach();
    return () => controller.abort();
  }, [lanTai]);

  const danhSachLoc = danhSach.filter((item) => {
    const noiDung = [
      item.idNguoiDung,
      item.hoTen,
      item.thuDienTu,
    ]
      .join(" ")
      .toLocaleLowerCase("vi-VN");

    return (
      noiDung.includes(tuKhoa.trim().toLocaleLowerCase("vi-VN")) &&
      (!vaiTro || item.maVaiTro === vaiTro) &&
      (!trangThai || item.trangThai === trangThai)
    );
  });

  function capNhatTaiKhoan(ketQua) {
    setDanhSach((cu) =>
      cu.map((item) =>
        String(item.idNguoiDung) === String(ketQua.idNguoiDung)
          ? ketQua
          : item
      )
    );
  }

  function hienForm() {
    setForm({ ...FORM_RONG });
    setLoiForm("");
    setMoForm(true);
  }

  async function taoNhanVien(event) {
    event.preventDefault();

    if (khoaThaoTac.current) return;

    const body = {
      hoTen: form.hoTen.trim(),
      thuDienTu: form.thuDienTu.trim(),
      matKhau: form.matKhau,
      soDienThoai: form.soDienThoai.trim() || null,
    };

    if (!body.hoTen || !body.thuDienTu || !body.matKhau.trim()) {
      setLoiForm("Vui lòng nhập họ tên, email và mật khẩu.");
      return;
    }

    khoaThaoTac.current = true;
    setDangXuLy(true);
    setLoiForm("");
    setThongBao("");

    try {
      const ketQua = await api("/admin/nhan-vien", {
        method: "POST",
        body,
      });

      if (!ketQua?.idNguoiDung) {
        throw new Error("Chưa nhận được thông tin tài khoản vừa tạo.");
      }

      setDanhSach((cu) => [
        ketQua,
        ...cu.filter(
          (item) =>
            String(item.idNguoiDung) !== String(ketQua.idNguoiDung)
        ),
      ]);

      setMoForm(false);
      setForm({ ...FORM_RONG });
      setThongBao(`Đã tạo tài khoản HR cho ${ketQua.hoTen}.`);
    } catch (error) {
      setLoiForm(error.message || "Không tạo được tài khoản HR.");
      setLanTai((cu) => cu + 1);
    } finally {
      khoaThaoTac.current = false;
      setDangXuLy(false);
    }
  }

  async function doiTrangThai(item) {
    if (khoaThaoTac.current || item.maVaiTro === "QUAN_TRI") return;

    const seKhoa = item.trangThai === "HOAT_DONG";
    const hanhDong = seKhoa ? "khóa" : "mở khóa";

    if (
      !window.confirm(
        `Bạn muốn ${hanhDong} tài khoản ${item.thuDienTu}?`
      )
    ) {
      return;
    }

    khoaThaoTac.current = true;
    setDangXuLy(true);
    setLoi("");
    setThongBao("");

    try {
      const ketQua = await api(
        `/admin/nguoi-dung/${item.idNguoiDung}/${
          seKhoa ? "khoa" : "mo-khoa"
        }`,
        { method: "PATCH" }
      );

      if (!ketQua?.idNguoiDung) {
        throw new Error("Chưa nhận được trạng thái tài khoản mới.");
      }

      capNhatTaiKhoan(ketQua);
      setThongBao(`Đã ${hanhDong} tài khoản ${ketQua.thuDienTu}.`);
    } catch (error) {
      setLoi(error.message || "Không cập nhật được tài khoản.");
      setLanTai((cu) => cu + 1);
    } finally {
      khoaThaoTac.current = false;
      setDangXuLy(false);
    }
  }

  return (
    <div className="qltk-page">
      <div className="qltk-heading">
        <div>
          <h1>Quản lý tài khoản</h1>
          <p>Quản lý người dùng và tài khoản nhân viên tuyển dụng.</p>
        </div>

        <button
          type="button"
          className="qltk-btn primary"
          disabled={dangXuLy}
          onClick={hienForm}
        >
          <UserPlus size={18} />
          Tạo tài khoản HR
        </button>
      </div>

      {loi && <p className="qltk-message error" role="alert">{loi}</p>}
      {thongBao && (
        <p className="qltk-message success" role="status">
          {thongBao}
        </p>
      )}

      <div className="qltk-stats">
        {[
          ["Tổng tài khoản", danhSach.length],
          [
            "Nhân viên tuyển dụng",
            danhSach.filter(
              (item) => item.maVaiTro === "NHAN_VIEN_TUYEN_DUNG"
            ).length,
          ],
          [
            "Ứng viên",
            danhSach.filter((item) => item.maVaiTro === "UNG_VIEN").length,
          ],
          [
            "Tài khoản bị khóa",
            danhSach.filter((item) => item.trangThai === "BI_KHOA").length,
          ],
        ].map(([ten, soLuong]) => (
          <section className="qltk-stat" key={ten}>
            <span>{ten}</span>
            <strong>{dangTai ? "…" : soLuong}</strong>
          </section>
        ))}
      </div>

      <section className="qltk-panel">
        <div className="qltk-section-heading">
          <h2><Users size={20} /> Danh sách tài khoản</h2>

          <button
            type="button"
            className="qltk-btn outline"
            disabled={dangTai || dangXuLy}
            onClick={() => setLanTai((cu) => cu + 1)}
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>

        <div className="qltk-filters">
          <div className="qltk-search">
            <Search size={18} />
            <input
              aria-label="Tìm tài khoản"
              placeholder="Tìm họ tên, email hoặc ID..."
              value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
            />
          </div>

          <select
            aria-label="Lọc vai trò"
            value={vaiTro}
            onChange={(event) => setVaiTro(event.target.value)}
          >
            <option value="">Tất cả vai trò</option>
            {Object.entries(VAI_TRO).map(([ma, ten]) => (
              <option key={ma} value={ma}>{ten}</option>
            ))}
          </select>

          <select
            aria-label="Lọc trạng thái"
            value={trangThai}
            onChange={(event) => setTrangThai(event.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="HOAT_DONG">Hoạt động</option>
            <option value="BI_KHOA">Bị khóa</option>
          </select>
        </div>

        {dangTai ? (
          <p className="qltk-empty">Đang tải tài khoản...</p>
        ) : (
          <>
            <p className="qltk-count">
              Hiển thị {danhSachLoc.length}/{danhSach.length} tài khoản
            </p>

            <div className="qltk-table-wrap">
              <table className="qltk-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Người dùng</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {danhSachLoc.map((item) => (
                    <tr key={item.idNguoiDung}>
                      <td>#{item.idNguoiDung}</td>

                      <td>
                        <strong>{item.hoTen}</strong>
                        <small>{item.thuDienTu}</small>
                      </td>

                      <td>
                        <span className={`qltk-role ${item.maVaiTro}`}>
                          {VAI_TRO[item.maVaiTro] || item.maVaiTro}
                        </span>
                      </td>

                      <td>
                        <span className={`qltk-status ${item.trangThai}`}>
                          {item.trangThai === "HOAT_DONG"
                            ? "Hoạt động"
                            : item.trangThai === "BI_KHOA"
                              ? "Bị khóa"
                              : item.trangThai}
                        </span>
                      </td>

                      <td>
                        {item.maVaiTro === "QUAN_TRI" ? (
                          <span className="qltk-muted">
                            Tài khoản quản trị
                          </span>
                        ) : (
                          <button
                            type="button"
                            className={`qltk-btn ${
                              item.trangThai === "BI_KHOA"
                                ? "unlock"
                                : "danger"
                            }`}
                            disabled={
                              dangXuLy ||
                              !["HOAT_DONG", "BI_KHOA"].includes(item.trangThai)
                            }
                            onClick={() => doiTrangThai(item)}
                          >
                            {item.trangThai === "BI_KHOA" ? (
                              <><UnlockKeyhole size={15} /> Mở khóa</>
                            ) : (
                              <><LockKeyhole size={15} /> Khóa</>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {danhSachLoc.length === 0 && (
                    <tr>
                      <td colSpan={5} className="qltk-empty">
                        Không có tài khoản phù hợp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {moForm && (
        <div className="qltk-overlay">
          <section
            className="qltk-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="qltk-dialog-title"
          >
            <div className="qltk-section-heading">
              <h2 id="qltk-dialog-title">Tạo tài khoản HR</h2>
              <button
                type="button"
                className="qltk-close"
                aria-label="Đóng"
                disabled={dangXuLy}
                onClick={() => setMoForm(false)}
              >
                <X size={22} />
              </button>
            </div>

            <p className="qltk-muted">
              Tài khoản được tạo với vai trò Nhân viên tuyển dụng.
            </p>

            {loiForm && (
              <p className="qltk-message error" role="alert">
                {loiForm}
              </p>
            )}

            <form onSubmit={taoNhanVien}>
              <fieldset disabled={dangXuLy}>
                <label>
                  Họ tên *
                  <input
                    autoFocus
                    required
                    maxLength={150}
                    value={form.hoTen}
                    onChange={(event) =>
                      setForm((cu) => ({ ...cu, hoTen: event.target.value }))
                    }
                  />
                </label>

                <label>
                  Email *
                  <input
                    required
                    type="email"
                    maxLength={191}
                    autoComplete="off"
                    value={form.thuDienTu}
                    onChange={(event) =>
                      setForm((cu) => ({
                        ...cu,
                        thuDienTu: event.target.value,
                      }))
                    }
                  />
                </label>

                <label>
                  Mật khẩu *
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    value={form.matKhau}
                    onChange={(event) =>
                      setForm((cu) => ({
                        ...cu,
                        matKhau: event.target.value,
                      }))
                    }
                  />
                </label>

                <label>
                  Số điện thoại
                  <input
                    type="tel"
                    maxLength={20}
                    value={form.soDienThoai}
                    onChange={(event) =>
                      setForm((cu) => ({
                        ...cu,
                        soDienThoai: event.target.value,
                      }))
                    }
                  />
                </label>

                <div className="qltk-form-actions">
                  <button
                    type="button"
                    className="qltk-btn outline"
                    onClick={() => setMoForm(false)}
                  >
                    Hủy
                  </button>

                  <button type="submit" className="qltk-btn primary">
                    <UserPlus size={17} />
                    {dangXuLy ? "Đang tạo..." : "Tạo tài khoản"}
                  </button>
                </div>
              </fieldset>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}