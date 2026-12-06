import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  RefreshCw,
  X,
} from "lucide-react";

import { api } from "../../services/apiClient";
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
          <div className="qlpb-breadcrumb">
            Phòng ban <span>›</span> Quản lý phòng ban
          </div>
          <h1>Quản lý phòng ban</h1>
          <p>Quản lý danh sách phòng ban trong hệ thống.</p>
        </div>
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

      <div className={`qlpb-layout ${moForm ? "has-form" : ""}`}>
        <section className="qlpb-panel">
          <div className="qlpb-toolbar">
            <div className="qlpb-search">
              <Search size={17} />
              <input
                aria-label="Tìm phòng ban"
                placeholder="Tìm mã hoặc tên phòng ban..."
                value={tuKhoa}
                onChange={(event) => setTuKhoa(event.target.value)}
              />
            </div>

            <select
              aria-label="Lọc trạng thái"
              value={trangThaiLoc}
              onChange={(event) => setTrangThaiLoc(event.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TRANG_THAI).map(([ma, ten]) => (
                <option key={ma} value={ma}>{ten}</option>
              ))}
            </select>

            <button
              type="button"
              className="qlpb-btn outline"
              title="Làm mới danh sách"
              aria-label="Làm mới danh sách"
              disabled={dangTai || dangLuu}
              onClick={() => setLanTai((cu) => cu + 1)}
            >
              <RefreshCw size={17} />
            </button>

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

          {dangTai ? (
            <p className="qlpb-empty">Đang tải phòng ban...</p>
          ) : (
            <>
              <div className="qlpb-table-wrap">
                <table className="qlpb-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Mã phòng ban</th>
                      <th>Tên phòng ban</th>
                      <th>Mô tả</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {danhSachLoc.map((item, index) => (
                      <tr
                        key={item.idPhongBan}
                        className={
                          String(idSua) === String(item.idPhongBan)
                            ? "selected"
                            : ""
                        }
                      >
                        <td>{index + 1}</td>
                        <td className="qlpb-code">{item.maPhongBan}</td>
                        <td>{item.tenPhongBan}</td>
                        <td>
                          <div className="qlpb-description">
                            {item.moTa || "—"}
                          </div>
                        </td>
                        <td>
                          <span className={`qlpb-status ${item.trangThai}`}>
                            <span className="qlpb-dot" />
                            {TRANG_THAI[item.trangThai] || item.trangThai}
                          </span>
                        </td>
                        <td>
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

                    {danhSachLoc.length === 0 && (
                      <tr>
                        <td colSpan={6} className="qlpb-empty">
                          Không có phòng ban phù hợp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="qlpb-footer">
                Hiển thị {danhSachLoc.length}/{danhSach.length} phòng ban
              </div>
            </>
          )}
        </section>

        {moForm && (
          <aside className="qlpb-editor" aria-labelledby="qlpb-form-title">
            <div className="qlpb-editor-heading">
              <h2 id="qlpb-form-title">
                <Building2 size={19} />
                {idSua === null ? "Thêm phòng ban" : "Cập nhật phòng ban"}
              </h2>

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

            <p className="qlpb-muted">
              {idSua === null
                ? "Tạo mới phòng ban trong hệ thống."
                : "Chỉnh sửa thông tin phòng ban."}
            </p>

            {loiForm && (
              <p className="qlpb-message error" role="alert">
                {loiForm}
              </p>
            )}

            <form onSubmit={luuPhongBan}>
              <fieldset disabled={dangLuu}>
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