import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  RefreshCw,
  X,
  SearchX,
  CircleCheck,
  CirclePause,
} from "lucide-react";

import { api } from "../../services/apiClient";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import "./QuanLyPhongBan.css";

const TRANG_THAI = {
  HOAT_DONG: "Đang hoạt động",
  NGUNG_HOAT_DONG: "Ngừng hoạt động",
};

const FORM_RONG = {
  maPhongBan: "",
  tenPhongBan: "",
  moTa: "",
  trangThai: "HOAT_DONG",
};

export default function QuanLyPhongBan() {
  const khoa = useRef(false);

  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);
  const [lanTai, setLanTai] = useState(0);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");

  const [tuKhoa, setTuKhoa] = useState("");
  const [trangThaiLoc, setTrangThaiLoc] = useState("");

  const [moForm, setMoForm] = useState(false);
  const [idSua, setIdSua] = useState(null);
  const [form, setForm] = useState({ ...FORM_RONG });
  const [loiForm, setLoiForm] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function taiDanhSach() {
      setDangTai(true);
      setLoi("");

      try {
        const data = await api("/admin/phong-ban", {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Dữ liệu phòng ban không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDanhSach(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được danh sách phòng ban.");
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
      item.maPhongBan,
      item.tenPhongBan,
      item.moTa,
    ]
      .join(" ")
      .toLocaleLowerCase("vi-VN");

    return (
      noiDung.includes(tuKhoa.trim().toLocaleLowerCase("vi-VN")) &&
      (!trangThaiLoc || item.trangThai === trangThaiLoc)
    );
  });

  const pt = usePhanTrang(danhSachLoc, 10);
  const dangLoc = Boolean(tuKhoa.trim() || trangThaiLoc);
  const soHoatDong = danhSach.filter(
    (item) => item.trangThai === "HOAT_DONG"
  ).length;

  function xoaBoLoc() {
    setTuKhoa("");
    setTrangThaiLoc("");
    pt.setTrang(0);
  }

  function themPhongBan() {
    if (khoa.current) return;

    setIdSua(null);
    setForm({ ...FORM_RONG });
    setLoiForm("");
    setMoForm(true);
  }

  function suaPhongBan(item) {
    if (khoa.current) return;

    setIdSua(item.idPhongBan);
    setForm({
      maPhongBan: item.maPhongBan || "",
      tenPhongBan: item.tenPhongBan || "",
      moTa: item.moTa || "",
      trangThai: item.trangThai,
    });
    setLoiForm("");
    setMoForm(true);
  }

  function dongForm() {
    if (khoa.current) return;

    setMoForm(false);
    setForm({ ...FORM_RONG });
    setIdSua(null);
    setLoiForm("");
  }

  function capNhatForm(event) {
    const { name, value } = event.target;
    setForm((cu) => ({ ...cu, [name]: value }));
  }

  async function luuPhongBan(event) {
    event.preventDefault();
    if (khoa.current) return;

    const body = {
      maPhongBan: form.maPhongBan.trim().toUpperCase(),
      tenPhongBan: form.tenPhongBan.trim(),
      moTa: form.moTa.trim() || null,
      trangThai: form.trangThai,
    };

    if (!body.maPhongBan || !body.tenPhongBan) {
      setLoiForm("Vui lòng nhập mã và tên phòng ban.");
      return;
    }

    if (
      body.maPhongBan.length > 30 ||
      body.tenPhongBan.length > 150 ||
      (body.moTa?.length || 0) > 10000
    ) {
      setLoiForm("Thông tin vượt quá độ dài cho phép.");
      return;
    }

    if (!Object.hasOwn(TRANG_THAI, body.trangThai)) {
      setLoiForm("Vui lòng chọn trạng thái hợp lệ.");
      return;
    }

    const trungMa = danhSach.some(
      (item) =>
        String(item.idPhongBan) !== String(idSua) &&
        item.maPhongBan?.trim().toUpperCase() === body.maPhongBan
    );

    if (trungMa) {
      setLoiForm("Mã phòng ban đã được sử dụng.");
      return;
    }

    khoa.current = true;
    setDangLuu(true);
    setLoiForm("");
    setThongBao("");

    try {
      const ketQua = await api(
        idSua === null
          ? "/admin/phong-ban"
          : `/admin/phong-ban/${idSua}`,
        {
          method: idSua === null ? "POST" : "PUT",
          body,
        }
      );

      if (!ketQua?.idPhongBan) {
        throw new Error(
          "Chưa nhận được thông tin phòng ban. Hãy làm mới để kiểm tra."
        );
      }

      setDanhSach((cu) =>
        [
          ketQua,
          ...cu.filter(
            (item) =>
              String(item.idPhongBan) !== String(ketQua.idPhongBan)
          ),
        ].sort((a, b) =>
          a.tenPhongBan.localeCompare(b.tenPhongBan, "vi")
        )
      );

      setThongBao(
        idSua === null
          ? "Đã thêm phòng ban."
          : "Đã cập nhật phòng ban."
      );

      setMoForm(false);
      setIdSua(null);
      setForm({ ...FORM_RONG });
    } catch (error) {
      setLoiForm(error.message || "Không lưu được phòng ban.");
      setLanTai((cu) => cu + 1);
    } finally {
      khoa.current = false;
      setDangLuu(false);
    }
  }

  return (
    <div className="qlpb-page">
      <div className="qlpb-heading">
        <div>
          <h1>Quản lý phòng ban</h1>
          <p>Quản lý danh sách phòng ban trong hệ thống.</p>
        </div>

        <button
          type="button"
          className="qlpb-btn primary"
          disabled={dangLuu}
          onClick={themPhongBan}
        >
          <Plus size={17} />
          Thêm phòng ban
        </button>
      </div>

      {loi && (
        <p className="qlpb-message error" role="alert">
          {loi}
        </p>
      )}

      {thongBao && (
        <p className="qlpb-message success" role="status">
          {thongBao}
        </p>
      )}

      {!dangTai && (
        <div className="qlpb-summary">
          <div>
            <span className="qlpb-summary-icon" aria-hidden="true">
              <Building2 size={18} />
            </span>
            <strong>{danhSach.length}</strong>
            <span>phòng ban</span>
          </div>
          <div>
            <span className="qlpb-summary-icon active" aria-hidden="true">
              <CircleCheck size={18} />
            </span>
            <strong>{soHoatDong}</strong>
            <span>đang hoạt động</span>
          </div>
          <div>
            <span className="qlpb-summary-icon paused" aria-hidden="true">
              <CirclePause size={18} />
            </span>
            <strong>{danhSach.length - soHoatDong}</strong>
            <span>ngừng hoạt động</span>
          </div>
        </div>
      )}

      <div className={`qlpb-layout ${moForm ? "has-form" : ""}`}>
        <section className="qlpb-panel">
          <div className="qlpb-toolbar">
            <div className="qlpb-search">
              <Search size={17} />
              <input
                aria-label="Tìm phòng ban"
                placeholder="Tìm mã hoặc tên phòng ban..."
                value={tuKhoa}
                onChange={(event) => {
                  setTuKhoa(event.target.value);
                  pt.setTrang(0);
                }}
              />
            </div>

            <select
              aria-label="Lọc trạng thái"
              value={trangThaiLoc}
              onChange={(event) => {
                setTrangThaiLoc(event.target.value);
                pt.setTrang(0);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TRANG_THAI).map(([ma, ten]) => (
                <option key={ma} value={ma}>{ten}</option>
              ))}
            </select>

            <button
              type="button"
              className="qlpb-btn outline icon"
              title="Làm mới danh sách"
              aria-label="Làm mới danh sách"
              disabled={dangTai || dangLuu}
              onClick={() => setLanTai((cu) => cu + 1)}
            >
              <RefreshCw size={17} />
            </button>
          </div>

          {dangTai ? (
            <div className="qlpb-empty">
              <span className="qlpb-spinner" aria-hidden="true" />
              Đang tải phòng ban...
            </div>
          ) : danhSachLoc.length === 0 ? (
            <div className="qlpb-empty">
              <span className="qlpb-empty-icon" aria-hidden="true">
                <SearchX size={22} />
              </span>
              <strong>
                {danhSach.length === 0
                  ? "Chưa có phòng ban nào"
                  : "Không có phòng ban phù hợp"}
              </strong>
              <span>
                {danhSach.length === 0
                  ? "Bấm “Thêm phòng ban” để tạo phòng ban đầu tiên."
                  : "Thử đổi từ khóa hoặc trạng thái cần lọc."}
              </span>
              {dangLoc && (
                <button
                  type="button"
                  className="qlpb-btn outline"
                  onClick={xoaBoLoc}
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="qlpb-table-wrap">
                <table className="qlpb-table">
                  <thead>
                    <tr>
                      <th>Phòng ban</th>
                      <th>Mô tả</th>
                      <th>Trạng thái</th>
                      <th className="qlpb-col-action">Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pt.phanTu.map((item) => (
                      <tr
                        key={item.idPhongBan}
                        className={
                          String(idSua) === String(item.idPhongBan)
                            ? "selected"
                            : ""
                        }
                      >
                        <td>
                          <div className="qlpb-name">
                            <span
                              className={`qlpb-code ${item.trangThai}`}
                              title={`Mã phòng ban: ${item.maPhongBan}`}
                            >
                              {item.maPhongBan}
                            </span>
                            <strong>{item.tenPhongBan}</strong>
                          </div>
                        </td>
                        <td className="qlpb-col-desc">
                          <div className="qlpb-description">
                            {item.moTa || "Chưa có mô tả"}
                          </div>
                        </td>
                        <td>
                          <span className={`qlpb-status ${item.trangThai}`}>
                            <span className="qlpb-dot" />
                            {TRANG_THAI[item.trangThai] || item.trangThai}
                          </span>
                        </td>
                        <td className="qlpb-col-action">
                          <button
                            type="button"
                            className="qlpb-btn edit"
                            disabled={dangLuu}
                            onClick={() => suaPhongBan(item)}
                          >
                            <Pencil size={14} />
                            Sửa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="qlpb-footer">
                {pt.soTrang > 1 ? (
                  <PhanTrang {...pt} donVi="phòng ban" />
                ) : (
                  <span>
                    Hiển thị {danhSachLoc.length}/{danhSach.length} phòng ban
                  </span>
                )}
              </div>
            </>
          )}
        </section>

        {moForm && (
          <aside className="qlpb-editor" aria-labelledby="qlpb-form-title">
            <div className="qlpb-editor-heading">
              <span className="qlpb-editor-icon" aria-hidden="true">
                <Building2 size={18} />
              </span>
              <div>
                <h2 id="qlpb-form-title">
                  {idSua === null ? "Thêm phòng ban" : "Cập nhật phòng ban"}
                </h2>
                <p className="qlpb-muted">
                  {idSua === null
                    ? "Tạo mới phòng ban trong hệ thống."
                    : "Chỉnh sửa thông tin phòng ban."}
                </p>
              </div>

              <button
                type="button"
                className="qlpb-close"
                aria-label="Đóng form"
                disabled={dangLuu}
                onClick={dongForm}
              >
                <X size={20} />
              </button>
            </div>

            {loiForm && (
              <p className="qlpb-message error" role="alert">
                {loiForm}
              </p>
            )}

            <form onSubmit={luuPhongBan}>
              <fieldset disabled={dangLuu}>
                <div className="qlpb-form-row">
                  <label>
                    Mã phòng ban *
                    <input
                      autoFocus
                      required
                      name="maPhongBan"
                      maxLength={30}
                      value={form.maPhongBan}
                      onChange={capNhatForm}
                      placeholder="Ví dụ: CNTT"
                    />
                  </label>

                  <label>
                    Trạng thái *
                    <select
                      required
                      name="trangThai"
                      value={form.trangThai}
                      onChange={capNhatForm}
                    >
                      {Object.entries(TRANG_THAI).map(([ma, ten]) => (
                        <option key={ma} value={ma}>{ten}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label>
                  Tên phòng ban *
                  <input
                    required
                    name="tenPhongBan"
                    maxLength={150}
                    value={form.tenPhongBan}
                    onChange={capNhatForm}
                    placeholder="Ví dụ: Công nghệ thông tin"
                  />
                </label>

                <label>
                  Mô tả
                  <textarea
                    name="moTa"
                    rows={5}
                    maxLength={10000}
                    value={form.moTa}
                    onChange={capNhatForm}
                    placeholder="Chức năng, nhiệm vụ của phòng ban..."
                  />
                </label>

                <div className="qlpb-form-actions">
                  <button
                    type="button"
                    className="qlpb-btn outline"
                    onClick={dongForm}
                  >
                    Hủy
                  </button>

                  <button type="submit" className="qlpb-btn primary">
                    {dangLuu ? "Đang lưu..." : "Lưu phòng ban"}
                  </button>
                </div>
              </fieldset>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
