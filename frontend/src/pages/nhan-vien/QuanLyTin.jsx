import { useEffect, useState } from "react";
import { Search, Plus, RefreshCw, X, Pencil, Trash2 } from "lucide-react";
import { api } from "../../services/apiClient";
import "../ung-vien/UngTuyen.css";
import "./QuanLyTin.css";

const TRANG_THAI = {
  BAN_NHAP: "Bản nháp",
  DANG_MO: "Đang mở",
  DA_DONG: "Đã đóng",
};

const MAU_FORM = {
  idPhongBan: "",
  tieuDe: "",
  moTa: "",
  yeuCau: "",
  quyenLoi: "",
  diaDiem: "",
  hinhThucLamViec: "TOAN_THOI_GIAN",
  luongToiThieu: "",
  luongToiDa: "",
  donViTienTe: "VND",
  soLuongTuyen: "1",
  hanNopHoSo: "",
};

// Chuyen gia tri tu API (vd "2026-12-31T23:59:00") sang dang input datetime-local
function choInputNgay(value) {
  return typeof value === "string" ? value.slice(0, 16) : "";
}

// Dien form tu tin dang co de sua
function formTuTin(tin) {
  return {
    idPhongBan: String(tin.idPhongBan ?? ""),
    tieuDe: tin.tieuDe ?? "",
    moTa: tin.moTa ?? "",
    yeuCau: tin.yeuCau ?? "",
    quyenLoi: tin.quyenLoi ?? "",
    diaDiem: tin.diaDiem ?? "",
    hinhThucLamViec: tin.hinhThucLamViec || "TOAN_THOI_GIAN",
    luongToiThieu: tin.luongToiThieu == null ? "" : String(tin.luongToiThieu),
    luongToiDa: tin.luongToiDa == null ? "" : String(tin.luongToiDa),
    donViTienTe: tin.donViTienTe || "VND",
    soLuongTuyen: String(tin.soLuongTuyen ?? 1),
    hanNopHoSo: choInputNgay(tin.hanNopHoSo),
  };
}

function hienNgay(value) {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

export default function QuanLyTin() {
  const [danhSach, setDanhSach] = useState([]);
  const [phongBan, setPhongBan] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const [boLoc, setBoLoc] = useState("");
  const [lanTai, setLanTai] = useState(0);

  const [moForm, setMoForm] = useState(false);
  const [form, setForm] = useState({ ...MAU_FORM });
  const [loiForm, setLoiForm] = useState("");
  const [dangLuu, setDangLuu] = useState(false);
  const [idDangXuLy, setIdDangXuLy] = useState(null);
  // null: tao tin moi; co gia tri: dang sua tin nay
  const [tinDangSua, setTinDangSua] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function tai() {
      setDangTai(true);
      setLoi("");

      try {
        const [tinData, phongBanData] = await Promise.all([
          api("/tin-tuyen-dung/cua-toi", {
            signal: controller.signal,
          }),
          api("/tin-tuyen-dung/phong-ban", {
            signal: controller.signal,
          }),
        ]);

        if (!Array.isArray(tinData) || !Array.isArray(phongBanData)) {
          throw new Error("Dữ liệu tin tuyển dụng không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDanhSach(tinData);
          setPhongBan(phongBanData);
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoi(error.message);
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    tai();
    return () => controller.abort();
  }, [lanTai]);

  function capNhat(event) {
    const { name, value } = event.target;

    setForm((old) => ({ ...old, [name]: value }));
  }

  function moFormTao() {
    setTinDangSua(null);
    setForm({ ...MAU_FORM });
    setLoiForm("");
    setMoForm(true);
  }

  function moFormSua(tin) {
    setTinDangSua(tin);
    setForm(formTuTin(tin));
    setLoiForm("");
    setThongBao("");
    setMoForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function dongForm() {
    setMoForm(false);
    setTinDangSua(null);
    setForm({ ...MAU_FORM });
  }

  async function xoaTin(tin) {
    const dongY = window.confirm(
      `Xóa hẳn tin nháp "${tin.tieuDe}"? Thao tác này không hoàn tác được.`
    );
    if (!dongY) return;

    setIdDangXuLy(tin.idTinTuyenDung);
    setLoi("");
    setThongBao("");

    try {
      await api(`/tin-tuyen-dung/${tin.idTinTuyenDung}`, { method: "DELETE" });
      setThongBao(`Đã xóa tin nháp "${tin.tieuDe}".`);
      if (tinDangSua?.idTinTuyenDung === tin.idTinTuyenDung) dongForm();
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoi(error.message || "Không xóa được tin.");
    } finally {
      setIdDangXuLy(null);
    }
  }

  async function luuTin(event) {
    event.preventDefault();
    if (dangLuu) return;

    const han = new Date(form.hanNopHoSo);

    if (Number.isNaN(han.getTime()) || han.getTime() <= Date.now()) {
      setLoiForm("Hạn nộp hồ sơ phải ở tương lai.");
      return;
    }

    if (
      form.luongToiThieu !== "" &&
      form.luongToiDa !== "" &&
      Number(form.luongToiThieu) > Number(form.luongToiDa)
    ) {
      setLoiForm("Lương tối thiểu không được lớn hơn lương tối đa.");
      return;
    }

    setDangLuu(true);
    setLoiForm("");
    setThongBao("");

    try {
      const body = {
        ...form,
        idPhongBan: Number(form.idPhongBan),
        tieuDe: form.tieuDe.trim(),
        diaDiem: form.diaDiem.trim(),
        donViTienTe: form.donViTienTe.toUpperCase(),
        soLuongTuyen: Number(form.soLuongTuyen),
        luongToiThieu:
          form.luongToiThieu === "" ? null : Number(form.luongToiThieu),
        luongToiDa:
          form.luongToiDa === "" ? null : Number(form.luongToiDa),
        hanNopHoSo:
          form.hanNopHoSo.length === 16
            ? `${form.hanNopHoSo}:00`
            : form.hanNopHoSo,
      };

      if (tinDangSua) {
        await api(`/tin-tuyen-dung/${tinDangSua.idTinTuyenDung}`, {
          method: "PUT",
          body,
        });
        setThongBao(
          `Đã cập nhật tin #${tinDangSua.idTinTuyenDung}. ` +
          "Hồ sơ đã nộp vẫn giữ nội dung tin tại thời điểm nộp."
        );
      } else {
        const ketQua = await api("/tin-tuyen-dung", {
          method: "POST",
          body,
        });
        setThongBao(
          `Đã tạo tin #${ketQua.idTinTuyenDung}. ` +
          "Bấm “Mở tin” để công khai tuyển dụng."
        );
      }

      dongForm();
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoiForm(
        error.message || (tinDangSua ? "Không cập nhật được tin." : "Không tạo được tin.")
      );
    } finally {
      setDangLuu(false);
    }
  }

  async function doiTrangThai(tin) {
    const dangMo = tin.trangThai === "DANG_MO";
    const han = new Date(tin.hanNopHoSo);

    if (
      !dangMo &&
      (Number.isNaN(han.getTime()) || han.getTime() <= Date.now())
    ) {
      setLoi("Tin đã hết hạn nộp hồ sơ, chưa thể mở lại.");
      return;
    }

    const dongY = window.confirm(
      `${dangMo ? "Đóng" : "Mở"} tin "${tin.tieuDe}"?`
    );

    if (!dongY) return;

    setIdDangXuLy(tin.idTinTuyenDung);
    setLoi("");
    setThongBao("");

    try {
      await api(
        `/tin-tuyen-dung/${tin.idTinTuyenDung}/${dangMo ? "dong" : "mo"}`,
        { method: "PATCH" }
      );

      setThongBao(dangMo ? "Đã đóng tin tuyển dụng." : "Đã mở tin tuyển dụng.");
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoi(error.message || "Không đổi được trạng thái.");
    } finally {
      setIdDangXuLy(null);
    }
  }

  const hienThi = danhSach.filter((tin) => (
    (tin.tieuDe || "")
      .toLocaleLowerCase("vi-VN")
      .includes(tuKhoa.trim().toLocaleLowerCase("vi-VN"))
    && (!boLoc || tin.trangThai === boLoc)
  ));

  return (
    <section className="ut-page hr-tin-page">
      <header className="ut-heading">
        <div>
          <h1>Quản lý tin tuyển dụng</h1>
          <p>Quản lý các vị trí tuyển dụng do bạn phụ trách.</p>
        </div>

        <button
          className="ut-button ut-primary"
          type="button"
          disabled={dangTai || dangLuu || idDangXuLy !== null}
          onClick={() => (moForm ? dongForm() : moFormTao())}
        >
          {moForm ? <X size={17} /> : <Plus size={17} />}
          {moForm ? "Đóng form" : "Tạo tin tuyển dụng"}
        </button>
      </header>

      {thongBao && (
        <div className="ut-alert ut-success" role="status">
          {thongBao}
        </div>
      )}

      {loi && (
        <div className="ut-alert ut-error" role="alert">{loi}</div>
      )}

      {moForm && (
        <form className="ut-panel ut-apply hr-tin-form" onSubmit={luuTin}>
          <h2>
            {tinDangSua
              ? `Sửa tin #${tinDangSua.idTinTuyenDung}`
              : "Tạo tin tuyển dụng"}
          </h2>

          {loiForm && (
            <div className="ut-alert ut-error" role="alert">{loiForm}</div>
          )}

          <fieldset disabled={dangLuu}>
            <div className="ut-form-grid">
              <label className="ut-field">
                <span>Phòng ban *</span>
                <select
                  required
                  name="idPhongBan"
                  value={form.idPhongBan}
                  onChange={capNhat}
                >
                  <option value="">Chọn phòng ban</option>
                  {phongBan.map((item) => (
                    <option key={item.idPhongBan} value={item.idPhongBan}>
                      {item.tenPhongBan}
                    </option>
                  ))}
                  {/* Tin dang sua thuoc phong da ngung hoat dong: van giu duoc phong cu */}
                  {tinDangSua &&
                    !phongBan.some(
                      (item) => item.idPhongBan === tinDangSua.idPhongBan
                    ) && (
                      <option value={tinDangSua.idPhongBan}>
                        {tinDangSua.tenPhongBan} (ngừng hoạt động)
                      </option>
                    )}
                </select>
              </label>

              <label className="ut-field">
                <span>Tiêu đề tuyển dụng *</span>
                <input
                  required
                  maxLength={200}
                  name="tieuDe"
                  value={form.tieuDe}
                  onChange={capNhat}
                  placeholder="Ví dụ: Lập trình viên Java"
                />
              </label>

              <label className="ut-field">
                <span>Địa điểm *</span>
                <input
                  required
                  maxLength={200}
                  name="diaDiem"
                  value={form.diaDiem}
                  onChange={capNhat}
                  placeholder="Ví dụ: Hà Nội"
                />
              </label>

              <label className="ut-field">
                <span>Hình thức làm việc *</span>
                <select
                  name="hinhThucLamViec"
                  value={form.hinhThucLamViec}
                  onChange={capNhat}
                >
                  <option value="TOAN_THOI_GIAN">Toàn thời gian</option>
                  <option value="BAN_THOI_GIAN">Bán thời gian</option>
                  <option value="THUC_TAP">Thực tập</option>
                  <option value="HOP_DONG">Hợp đồng</option>
                </select>
              </label>

              <label className="ut-field">
                <span>Lương tối thiểu</span>
                <input
                  type="number"
                  min="0"
                  max="9999999999999.99"
                  step="0.01"
                  name="luongToiThieu"
                  value={form.luongToiThieu}
                  onChange={capNhat}
                  placeholder="Để trống nếu chưa công bố"
                />
              </label>

              <label className="ut-field">
                <span>Lương tối đa</span>
                <input
                  type="number"
                  min="0"
                  max="9999999999999.99"
                  step="0.01"
                  name="luongToiDa"
                  value={form.luongToiDa}
                  onChange={capNhat}
                  placeholder="Để trống nếu chưa công bố"
                />
              </label>

              <label className="ut-field">
                <span>Đơn vị tiền tệ *</span>
                <select
                  name="donViTienTe"
                  value={form.donViTienTe}
                  onChange={capNhat}
                >
                  <option value="VND">VND</option>
                  <option value="USD">USD</option>
                </select>
              </label>

              <label className="ut-field">
                <span>Số lượng tuyển *</span>
                <input
                  required
                  type="number"
                  min="1"
                  max="2147483647"
                  step="1"
                  name="soLuongTuyen"
                  value={form.soLuongTuyen}
                  onChange={capNhat}
                />
              </label>

              <label className="ut-field">
                <span>Hạn nộp hồ sơ *</span>
                <input
                  required
                  type="datetime-local"
                  name="hanNopHoSo"
                  value={form.hanNopHoSo}
                  onChange={capNhat}
                />
              </label>
            </div>

            {[
              ["moTa", "Mô tả công việc", true],
              ["yeuCau", "Yêu cầu ứng viên", true],
              ["quyenLoi", "Quyền lợi", false],
            ].map(([name, label, required]) => (
              <label className="ut-field ut-letter-field" key={name}>
                <span>{label}{required ? " *" : ""}</span>
                <textarea
                  required={required}
                  rows={4}
                  maxLength={10000}
                  name={name}
                  value={form[name]}
                  onChange={capNhat}
                />
              </label>
            ))}
          </fieldset>

          {phongBan.length === 0 && (
            <p className="hr-tin-note">
              Chưa có phòng ban. Cần tạo phòng ban trước khi đăng tin.
            </p>
          )}

          <footer className="ut-apply-footer">
            <button
              className="ut-button"
              type="button"
              disabled={dangLuu}
              onClick={dongForm}
            >
              Hủy
            </button>
            <button
              className="ut-button ut-primary"
              type="submit"
              disabled={dangLuu || (phongBan.length === 0 && !tinDangSua)}
            >
              {dangLuu
                ? "Đang lưu..."
                : tinDangSua
                  ? "Lưu thay đổi"
                  : "Lưu tin tuyển dụng"}
            </button>
          </footer>
        </form>
      )}

      <div className="ut-panel">
        <div className="ut-toolbar">
          <label className="ut-search">
            <Search size={18} />
            <input
              aria-label="Tìm tin tuyển dụng"
              placeholder="Tìm tin tuyển dụng..."
              value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
            />
          </label>

          <select
            className="ut-select"
            aria-label="Lọc trạng thái tin"
            value={boLoc}
            onChange={(event) => setBoLoc(event.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(TRANG_THAI).map(([ma, ten]) => (
              <option key={ma} value={ma}>{ten}</option>
            ))}
          </select>

          <button
            type="button"
            className="ut-button"
            disabled={dangTai || dangLuu || idDangXuLy !== null}
            onClick={() => setLanTai((value) => value + 1)}
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>

        {dangTai ? (
          <div className="ut-empty">Đang tải tin tuyển dụng...</div>
        ) : loi ? (
          <div className="ut-empty">
            Bấm “Làm mới” để tải lại danh sách.
          </div>
        ) : hienThi.length === 0 ? (
          <div className="ut-empty">
            <h2>Chưa có tin phù hợp</h2>
            <p>Tạo tin mới hoặc thay đổi bộ lọc.</p>
          </div>
        ) : (
          <div className="ut-table-scroll">
            <table className="ut-table">
              <thead>
                <tr>
                  <th>Vị trí tuyển dụng</th>
                  <th>Phòng ban</th>
                  <th>Hạn nộp</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {hienThi.map((tin) => (
                  <tr key={tin.idTinTuyenDung}>
                    <td>
                      <strong>{tin.tieuDe}</strong>
                      <small className="hr-tin-sub">
                        #{tin.idTinTuyenDung} · {tin.diaDiem}
                      </small>
                    </td>
                    <td>{tin.tenPhongBan}</td>
                    <td>{hienNgay(tin.hanNopHoSo)}</td>
                    <td>
                      <span className={`hr-tin-status hr-${tin.trangThai}`}>
                        {TRANG_THAI[tin.trangThai] || tin.trangThai}
                      </span>
                    </td>
                    <td>
                      <div className="hr-tin-actions">
                      {tin.trangThai !== "DA_DONG" && (
                        <button
                          className="ut-button ut-small"
                          type="button"
                          title="Sửa nội dung tin"
                          disabled={dangTai || dangLuu || idDangXuLy !== null}
                          onClick={() => moFormSua(tin)}
                        >
                          <Pencil size={14} />
                          Sửa
                        </button>
                      )}
                      {tin.trangThai === "BAN_NHAP" && (
                        <button
                          className="ut-button ut-small ut-red"
                          type="button"
                          title="Chỉ xóa được tin nháp chưa có hồ sơ"
                          disabled={dangTai || dangLuu || idDangXuLy !== null}
                          onClick={() => xoaTin(tin)}
                        >
                          <Trash2 size={14} />
                          Xóa
                        </button>
                      )}
                      <button
                        className={`ut-button ut-small ${
                          tin.trangThai === "DANG_MO"
                            ? "ut-red"
                            : "ut-blue"
                        }`}
                        type="button"
                        disabled={
                          dangTai || dangLuu || idDangXuLy !== null
                        }
                        onClick={() => doiTrangThai(tin)}
                      >
                        {idDangXuLy === tin.idTinTuyenDung
                          ? "Đang xử lý..."
                          : tin.trangThai === "DANG_MO"
                            ? "Đóng tin"
                            : "Mở tin"}
                      </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!dangTai && !loi && (
          <footer className="ut-table-footer">
            Hiển thị {hienThi.length} / {danhSach.length} tin
          </footer>
        )}
      </div>
    </section>
  );
}