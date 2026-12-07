import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  X,
  Pencil,
  Trash2,
  MapPin,
  BriefcaseBusiness,
  Lock,
  Unlock,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { conLai, ngay, salary, workTypes } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import { TheTrangThai } from "../../components/hr/HrChung";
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

  const pt = usePhanTrang(hienThi, 10);

  const demTheoTrangThai = (ma) =>
    danhSach.filter((tin) => tin.trangThai === ma).length;

  const cacTab = [
    ["", "Tất cả", danhSach.length],
    ...Object.entries(TRANG_THAI).map(([ma, ten]) => [
      ma,
      ten,
      demTheoTrangThai(ma),
    ]),
  ];

  const dangBan = dangTai || dangLuu || idDangXuLy !== null;

  return (
    <section className="hr-tin-page">
      <header className="ut-heading hr-head">
        <div>
          <h1>Quản lý tin tuyển dụng</h1>
          <p>Quản lý các vị trí tuyển dụng do bạn phụ trách.</p>
        </div>

        <button
          className={`hr-btn ${moForm ? "" : "hr-btn-primary"}`}
          type="button"
          disabled={dangBan}
          onClick={() => (moForm ? dongForm() : moFormTao())}
        >
          {moForm ? <X size={16} /> : <Plus size={16} />}
          {moForm ? "Đóng form" : "Tạo tin tuyển dụng"}
        </button>
      </header>

      {thongBao && (
        <div className="hr-alert hr-alert-success hr-tin-alert" role="status">
          {thongBao}
        </div>
      )}

      {loi && (
        <div className="hr-alert hr-alert-error hr-tin-alert" role="alert">{loi}</div>
      )}

      {moForm && (
        <form className="hr-tin-card hr-tin-form" onSubmit={luuTin}>
          <div className="hr-tin-form-head">
            <span className="hr-tin-form-icon">
              {tinDangSua ? <Pencil size={18} /> : <Plus size={18} />}
            </span>
            <div>
              <h2>
                {tinDangSua
                  ? `Sửa tin #${tinDangSua.idTinTuyenDung}`
                  : "Tạo tin tuyển dụng"}
              </h2>
              <p>
                {tinDangSua
                  ? "Hồ sơ đã nộp vẫn giữ nội dung tin tại thời điểm nộp."
                  : "Tin mới được lưu ở dạng bản nháp, bấm “Mở tin” để công khai."}
              </p>
            </div>
          </div>

          {loiForm && (
            <div className="hr-alert hr-alert-error" role="alert">{loiForm}</div>
          )}

          <fieldset disabled={dangLuu}>
            <h3 className="hr-tin-group">Thông tin chung</h3>
            <div className="hr-tin-grid">
              <label className="hr-field hr-tin-wide">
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

              <label className="hr-field">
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

              <label className="hr-field">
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

              <label className="hr-field">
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

              <label className="hr-field">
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

              <label className="hr-field">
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

            <h3 className="hr-tin-group">Mức lương</h3>
            <div className="hr-tin-grid hr-tin-grid-3">
              <label className="hr-field">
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

              <label className="hr-field">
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

              <label className="hr-field">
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
            </div>

            <h3 className="hr-tin-group">Nội dung tin</h3>
            <div className="hr-tin-texts">
              {[
                ["moTa", "Mô tả công việc", true],
                ["yeuCau", "Yêu cầu ứng viên", true],
                ["quyenLoi", "Quyền lợi", false],
              ].map(([name, label, required]) => (
                <label className="hr-field" key={name}>
                  <span>{label}{required ? " *" : ""}</span>
                  <textarea
                    required={required}
                    rows={5}
                    maxLength={10000}
                    name={name}
                    value={form[name]}
                    onChange={capNhat}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          {phongBan.length === 0 && (
            <p className="hr-tin-note">
              Chưa có phòng ban. Cần tạo phòng ban trước khi đăng tin.
            </p>
          )}

          <footer className="hr-tin-form-footer">
            <button
              className="hr-btn"
              type="button"
              disabled={dangLuu}
              onClick={dongForm}
            >
              Hủy
            </button>
            <button
              className="hr-btn hr-btn-primary"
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

      <div className="hr-tin-card">
        <div className="hr-tin-tabs" role="group" aria-label="Lọc trạng thái tin">
          {cacTab.map(([ma, ten, so]) => (
            <button
              key={ma || "tat-ca"}
              type="button"
              aria-pressed={boLoc === ma}
              className={boLoc === ma ? "active" : ""}
              onClick={() => {
                setBoLoc(ma);
                pt.setTrang(0);
              }}
            >
              {ten}
              <span>{so}</span>
            </button>
          ))}
        </div>

        <div className="hr-tin-toolbar">
          <label className="hr-search">
            <Search size={17} />
            <input
              aria-label="Tìm tin tuyển dụng"
              placeholder="Tìm theo tiêu đề tin..."
              value={tuKhoa}
              onChange={(event) => {
                setTuKhoa(event.target.value);
                pt.setTrang(0);
              }}
            />
          </label>

          <button
            type="button"
            className="hr-btn"
            disabled={dangBan}
            onClick={() => setLanTai((value) => value + 1)}
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>

        {dangTai && danhSach.length === 0 ? (
          <div className="hr-empty">Đang tải tin tuyển dụng...</div>
        ) : loi && danhSach.length === 0 ? (
          <div className="hr-empty">
            <p>Bấm “Làm mới” để tải lại danh sách.</p>
          </div>
        ) : hienThi.length === 0 ? (
          <div className="hr-empty">
            <span className="hr-empty-icon">
              <BriefcaseBusiness size={22} />
            </span>
            <strong>Chưa có tin phù hợp</strong>
            <p>Tạo tin mới hoặc thay đổi bộ lọc.</p>
          </div>
        ) : (
          <>
            <div className="hr-table-wrap">
              <table className="hr-table hr-tin-table">
                <thead>
                  <tr>
                    <th>Vị trí tuyển dụng</th>
                    <th>Phòng ban</th>
                    <th>Mức lương</th>
                    <th>Hạn nộp</th>
                    <th>Trạng thái</th>
                    <th className="hr-right">Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {pt.phanTu.map((tin) => (
                    <tr key={tin.idTinTuyenDung}>
                      <td>
                        <span className="hr-cell-strong">{tin.tieuDe}</span>
                        <span className="hr-cell-sub hr-tin-sub">
                          <span>#{tin.idTinTuyenDung}</span>
                          <span>
                            <MapPin size={12} />
                            {tin.diaDiem}
                          </span>
                          {workTypes[tin.hinhThucLamViec] && (
                            <span>{workTypes[tin.hinhThucLamViec]}</span>
                          )}
                        </span>
                      </td>
                      <td className="hr-tin-dept">{tin.tenPhongBan}</td>
                      <td className="hr-nowrap">
                        {salary(tin)}
                        {tin.soLuongTuyen != null && (
                          <span className="hr-cell-sub">
                            Tuyển {tin.soLuongTuyen} người
                          </span>
                        )}
                      </td>
                      <td className="hr-nowrap">
                        {ngay(tin.hanNopHoSo)}
                        {tin.trangThai !== "DA_DONG" && tin.hanNopHoSo && (
                          <span
                            className={`hr-cell-sub ${
                              conLai(tin.hanNopHoSo) === "Đã hết hạn"
                                ? "hr-tin-late"
                                : ""
                            }`}
                          >
                            {conLai(tin.hanNopHoSo)}
                          </span>
                        )}
                      </td>
                      <td>
                        <TheTrangThai
                          ma={tin.trangThai}
                          ten={TRANG_THAI[tin.trangThai]}
                        />
                      </td>
                      <td>
                        <div className="hr-tin-actions">
                          {tin.trangThai !== "DA_DONG" && (
                            <button
                              className="hr-btn hr-btn-sm"
                              type="button"
                              title="Sửa nội dung tin"
                              disabled={dangBan}
                              onClick={() => moFormSua(tin)}
                            >
                              <Pencil size={14} />
                              Sửa
                            </button>
                          )}
                          {tin.trangThai === "BAN_NHAP" && (
                            <button
                              className="hr-btn hr-btn-sm hr-btn-danger"
                              type="button"
                              title="Chỉ xóa được tin nháp chưa có hồ sơ"
                              disabled={dangBan}
                              onClick={() => xoaTin(tin)}
                            >
                              <Trash2 size={14} />
                              Xóa
                            </button>
                          )}
                          <button
                            className={`hr-btn hr-btn-sm ${
                              tin.trangThai === "DANG_MO"
                                ? "hr-btn-danger"
                                : "hr-btn-success"
                            }`}
                            type="button"
                            disabled={dangBan}
                            onClick={() => doiTrangThai(tin)}
                          >
                            {tin.trangThai === "DANG_MO" ? (
                              <Lock size={14} />
                            ) : (
                              <Unlock size={14} />
                            )}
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
            <div className="hr-tin-paging">
              {pt.soTrang > 1 ? (
                <PhanTrang {...pt} donVi="tin" />
              ) : (
                <span>
                  Hiển thị {hienThi.length} / {danhSach.length} tin
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
