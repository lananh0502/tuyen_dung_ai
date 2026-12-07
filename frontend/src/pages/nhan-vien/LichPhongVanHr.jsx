import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock,
  MapPin,
  Video,
  UserRound,
  ExternalLink,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { gio, ngay as dinhDangNgay } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import { TheTrangThai } from "../../components/hr/HrChung";
import "./LichPhongVanHr.css";

const TEN_TRANG_THAI = {
  DA_LEN_LICH: "Đã lên lịch",
  HOAN_THANH: "Hoàn thành",
  DA_HUY: "Đã hủy",
};

const FORM_MOI = {
  idHoSoUngTuyen: "",
  idNguoiPhongVan: "",
  soVong: "1",
  thoiGianBatDau: "",
  thoiGianKetThuc: "",
  hinhThuc: "TRUC_TIEP",
  duongDanCuocHop: "",
  diaDiem: "",
  huongDan: "",
};

function ngayLocal(date) {
  const nam = date.getFullYear();
  const thang = String(date.getMonth() + 1).padStart(2, "0");
  const ngay = String(date.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
}

function linkHopLe(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function themGiay(value) {
  return value.length === 16 ? `${value}:00` : value;
}

export default function LichPhongVanHr() {
  const { user } = useAuth();
  const khoa = useRef(false);

  const [lich, setLich] = useState([]);
  const [hoSo, setHoSo] = useState([]);
  const [nguoiPhongVan, setNguoiPhongVan] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [lanTai, setLanTai] = useState(0);
  const [dangXuLy, setDangXuLy] = useState(false);

  const [form, setForm] = useState({ ...FORM_MOI });
  const [loiForm, setLoiForm] = useState("");
  const [boLoc, setBoLoc] = useState("");
  const [ngayChon, setNgayChon] = useState("");
  const [thang, setThang] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [hienTai, setHienTai] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setHienTai(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function taiDuLieu() {
      setDangTai(true);
      setLoi("");

      try {
        const [dsLich, dsHoSo, dsNguoi] = await Promise.all([
          api("/lich-phong-van", { signal: controller.signal }),
          api("/ho-so-ung-tuyen", { signal: controller.signal }),
          api("/lich-phong-van/nguoi-phong-van", {
            signal: controller.signal,
          }),
        ]);

        if (![dsLich, dsHoSo, dsNguoi].every(Array.isArray)) {
          throw new Error("Dữ liệu lịch phỏng vấn không hợp lệ.");
        }

        setLich(dsLich);
        setHoSo(dsHoSo);
        setNguoiPhongVan(dsNguoi);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được dữ liệu.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiDuLieu();
    return () => controller.abort();
  }, [lanTai]);

  const hoSoDuocChon = hoSo.filter(
    (item) => item.trangThai === "PHONG_VAN"
  );

  const mapHoSo = new Map(
    hoSo.map((item) => [String(item.idHoSoUngTuyen), item])
  );

  const mapNguoi = new Map(
    nguoiPhongVan.map((item) => [String(item.idNguoiDung), item.hoTen])
  );

  const lichTheoTrangThai = lich.filter(
    (item) => !boLoc || item.trangThai === boLoc
  );

  const lichHienThi = lichTheoTrangThai
    .filter(
      (item) =>
        !ngayChon || item.thoiGianBatDau?.slice(0, 10) === ngayChon
    )
    .sort(
      (a, b) =>
        new Date(a.thoiGianBatDau).getTime() -
        new Date(b.thoiGianBatDau).getTime()
    );

  const soLichTheoNgay = new Map();

  lichTheoTrangThai.forEach((item) => {
    const ngay = item.thoiGianBatDau?.slice(0, 10);
    if (ngay) {
      soLichTheoNgay.set(ngay, (soLichTheoNgay.get(ngay) || 0) + 1);
    }
  });

  const nam = thang.getFullYear();
  const thangSo = thang.getMonth();
  const soNgay = new Date(nam, thangSo + 1, 0).getDate();
  const oTrong = (new Date(nam, thangSo, 1).getDay() + 6) % 7;
  const soO = Math.ceil((oTrong + soNgay) / 7) * 7;
  const ngayHomNay = ngayLocal(new Date(hienTai));

  const pt = usePhanTrang(lichHienThi, 10);

  function chonNgay(value) {
    setNgayChon(value);
    pt.setTrang(0);
  }

  function capNhat(event) {
    const { name, value } = event.target;
    setForm((cu) => ({ ...cu, [name]: value }));
  }

  function chonHoSo(event) {
    const id = event.target.value;

    // Lich da huy van chiem so vong theo quy tac backend.
    const vongDaCo = lich
      .filter((item) => String(item.idHoSoUngTuyen) === id)
      .map((item) => Number(item.soVong));

    const vongTiepTheo = Math.max(0, ...vongDaCo) + 1;

    setForm((cu) => ({
      ...cu,
      idHoSoUngTuyen: id,
      soVong: String(vongTiepTheo),
    }));
  }

  async function taoLich(event) {
    event.preventDefault();
    if (khoa.current) return;

    setLoiForm("");
    setThongBao("");

    const batDau = new Date(form.thoiGianBatDau).getTime();
    const ketThuc = new Date(form.thoiGianKetThuc).getTime();

    if (!Number.isFinite(batDau) || batDau <= Date.now()) {
      setLoiForm("Thời gian bắt đầu phải ở tương lai.");
      return;
    }

    if (!Number.isFinite(ketThuc) || ketThuc <= batDau) {
      setLoiForm("Thời gian kết thúc phải sau thời gian bắt đầu.");
      return;
    }

    const soVong = Number(form.soVong);

    if (!Number.isInteger(soVong) || soVong < 1 || soVong > 2147483647) {
      setLoiForm("Số vòng phải là số nguyên dương hợp lệ.");
      return;
    }

    if (form.hinhThuc === "TRUC_TUYEN" &&
        !linkHopLe(form.duongDanCuocHop.trim())) {
      setLoiForm("Nhập đường dẫn cuộc họp bắt đầu bằng https:// hoặc http://.");
      return;
    }

    if (form.hinhThuc === "TRUC_TIEP" && !form.diaDiem.trim()) {
      setLoiForm("Vui lòng nhập địa điểm phỏng vấn.");
      return;
    }

    khoa.current = true;
    setDangXuLy(true);

    try {
      const moi = await api("/lich-phong-van", {
        method: "POST",
        body: {
          idHoSoUngTuyen: Number(form.idHoSoUngTuyen),
          idNguoiPhongVan: Number(form.idNguoiPhongVan),
          soVong,
          thoiGianBatDau: themGiay(form.thoiGianBatDau),
          thoiGianKetThuc: themGiay(form.thoiGianKetThuc),
          hinhThuc: form.hinhThuc,
          duongDanCuocHop:
            form.hinhThuc === "TRUC_TUYEN"
              ? form.duongDanCuocHop.trim()
              : null,
          diaDiem:
            form.hinhThuc === "TRUC_TIEP" ? form.diaDiem.trim() : null,
          huongDan: form.huongDan.trim(),
        },
      });

      setThongBao(`Đã tạo lịch phỏng vấn #${moi.idLichPhongVan}.`);
      setForm({ ...FORM_MOI });

      const ngay = moi.thoiGianBatDau.slice(0, 10);
      const date = new Date(moi.thoiGianBatDau);
      setNgayChon(ngay);
      setThang(new Date(date.getFullYear(), date.getMonth(), 1));
      setBoLoc("");
      pt.setTrang(0);
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoiForm(error.message || "Không tạo được lịch phỏng vấn.");
    } finally {
      khoa.current = false;
      setDangXuLy(false);
    }
  }

  async function doiTrangThai(item, thaoTac) {
    if (khoa.current) return;

    const ten = thaoTac === "huy" ? "hủy" : "hoàn thành";

    if (!window.confirm(
      `Bạn muốn ${ten} lịch phỏng vấn #${item.idLichPhongVan}?`
    )) return;

    khoa.current = true;
    setDangXuLy(true);
    setLoi("");
    setThongBao("");

    try {
      await api(`/lich-phong-van/${item.idLichPhongVan}/${thaoTac}`, {
        method: "PATCH",
      });

      setLich((cu) => cu.map((lichCu) =>
        lichCu.idLichPhongVan === item.idLichPhongVan
          ? {
              ...lichCu,
              trangThai: thaoTac === "huy" ? "DA_HUY" : "HOAN_THANH",
            }
          : lichCu
      ));

      setThongBao(`Đã ${ten} lịch #${item.idLichPhongVan}.`);
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoi(error.message || "Không cập nhật được lịch.");
    } finally {
      khoa.current = false;
      setDangXuLy(false);
    }
  }

  return (
    <div className="hrpv-page">
      <div className="hrpv-heading hr-head">
        <div>
          <h1>Lịch phỏng vấn</h1>
          <p>Quản lý lịch bạn tạo hoặc được phân công phỏng vấn.</p>
        </div>
        <button
          type="button"
          className="hr-btn"
          disabled={dangTai || dangXuLy}
          onClick={() => setLanTai((value) => value + 1)}
        >
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>

      {loi && <div className="hr-alert hr-alert-error hrpv-alert" role="alert">{loi}</div>}
      {thongBao && (
        <div className="hr-alert hr-alert-success hrpv-alert" role="status">{thongBao}</div>
      )}

      <div className="hrpv-top">
        <section className="hrpv-box hrpv-cal-box">
          <div className="hrpv-calendar-heading">
            <h2>Tháng {thangSo + 1}, {nam}</h2>
            <div>
              <button
                type="button"
                aria-label="Tháng trước"
                onClick={() => setThang(new Date(nam, thangSo - 1, 1))}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Tháng sau"
                onClick={() => setThang(new Date(nam, thangSo + 1, 1))}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="hrpv-month">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((ten) => (
              <span className="hrpv-weekday" key={ten}>{ten}</span>
            ))}

            {Array.from({ length: soO }, (_, index) => {
              const ngaySo = index - oTrong + 1;
              if (ngaySo < 1 || ngaySo > soNgay) {
                return <span key={index} />;
              }

              const ngay = ngayLocal(new Date(nam, thangSo, ngaySo));
              const soLich = soLichTheoNgay.get(ngay) || 0;
              const homNay = ngay === ngayHomNay;

              return (
                <button
                  type="button"
                  key={index}
                  className={[
                    "hrpv-cell",
                    ngayChon === ngay ? "selected" : "",
                    homNay ? "today" : "",
                    soLich > 0 ? "has" : "",
                  ].join(" ")}
                  aria-label={`${ngaySo}/${thangSo + 1}/${nam}, ${soLich} lịch`}
                  aria-pressed={ngayChon === ngay}
                  title={soLich > 0 ? `${soLich} lịch` : undefined}
                  onClick={() => chonNgay(ngay)}
                >
                  {ngaySo}
                  {soLich > 0 && <i>{soLich > 1 ? soLich : ""}</i>}
                </button>
              );
            })}
          </div>

          <div className="hrpv-legend">
            <span><i className="hrpv-legend-dot" /> Có lịch</span>
            <span><i className="hrpv-legend-today" /> Hôm nay</span>
          </div>

          <button
            type="button"
            className="hr-btn hr-btn-block"
            disabled={!ngayChon}
            onClick={() => chonNgay("")}
          >
            Xem lịch tất cả các ngày
          </button>
        </section>

        <section className="hrpv-box hrpv-list-box">
          <div className="hrpv-list-heading">
            <div>
              <h2>
                {ngayChon
                  ? `Lịch ngày ${ngayChon.split("-").reverse().join("/")}`
                  : "Tất cả lịch phỏng vấn"}
              </h2>
              <p>{lichHienThi.length} buổi phỏng vấn</p>
            </div>
            <select
              className="hr-control hrpv-filter"
              aria-label="Lọc trạng thái lịch"
              value={boLoc}
              onChange={(event) => {
                setBoLoc(event.target.value);
                pt.setTrang(0);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TEN_TRANG_THAI).map(([value, ten]) => (
                <option value={value} key={value}>{ten}</option>
              ))}
            </select>
          </div>

          {dangTai && lich.length === 0 ? (
            <div className="hr-empty">Đang tải lịch...</div>
          ) : lichHienThi.length === 0 ? (
            <div className="hr-empty">
              <span className="hr-empty-icon">
                <CalendarDays size={22} />
              </span>
              <strong>Chưa có lịch phù hợp</strong>
              <p>
                {ngayChon
                  ? "Ngày này chưa có buổi phỏng vấn nào."
                  : "Tạo lịch mới ở biểu mẫu bên dưới."}
              </p>
            </div>
          ) : (
            <>
              <div className="hrpv-agenda">
                {pt.phanTu.map((item) => {
                  const hs = mapHoSo.get(String(item.idHoSoUngTuyen));
                  const idHienTai = String(user.idNguoiDung);
                  const dangLenLich = item.trangThai === "DA_LEN_LICH";

                  const duocHuy = dangLenLich &&
                    String(item.idNguoiTao) === idHienTai;

                  const duocHoanThanh = dangLenLich &&
                    String(item.idNguoiPhongVan) === idHienTai &&
                    new Date(item.thoiGianKetThuc).getTime() <= hienTai;

                  const link = linkHopLe(item.duongDanCuocHop);
                  const batDau = new Date(item.thoiGianBatDau);
                  const coNgay = !Number.isNaN(batDau.getTime());
                  const trucTuyen = item.hinhThuc === "TRUC_TUYEN";

                  return (
                    <article
                      className={`hrpv-item hrpv-item-${item.trangThai}`}
                      key={item.idLichPhongVan}
                    >
                      <div className="hrpv-date" aria-hidden="true">
                        <strong>
                          {coNgay ? String(batDau.getDate()).padStart(2, "0") : "--"}
                        </strong>
                        <small>{coNgay ? `Th${batDau.getMonth() + 1}` : ""}</small>
                        <span>{coNgay ? batDau.getFullYear() : ""}</span>
                      </div>

                      <div className="hrpv-item-body">
                        <div className="hrpv-item-title">
                          <strong>
                            {hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                          </strong>
                          <TheTrangThai
                            ma={item.trangThai}
                            ten={TEN_TRANG_THAI[item.trangThai]}
                            nho
                          />
                        </div>

                        <p className="hrpv-job">
                          {hs?.tieuDeTin || "Lịch bạn được phân công"}
                          <span> · Vòng {item.soVong} · Lịch #{item.idLichPhongVan}</span>
                        </p>

                        <div className="hrpv-meta">
                          <span>
                            <Clock size={13} />
                            {dinhDangNgay(item.thoiGianBatDau)}
                            {", "}
                            {gio(item.thoiGianBatDau)} – {gio(item.thoiGianKetThuc)}
                          </span>
                          <span>
                            <UserRound size={13} />
                            {mapNguoi.get(String(item.idNguoiPhongVan)) ||
                              `#${item.idNguoiPhongVan}`}
                          </span>
                          <span>
                            {trucTuyen ? <Video size={13} /> : <MapPin size={13} />}
                            {trucTuyen ? "Trực tuyến" : item.diaDiem || "—"}
                          </span>
                        </div>

                        {item.huongDan && (
                          <p className="hrpv-guidance">{item.huongDan}</p>
                        )}
                      </div>

                      {((trucTuyen && link && dangLenLich) ||
                        duocHoanThanh ||
                        duocHuy) && (
                        <div className="hrpv-actions">
                          {trucTuyen && link && dangLenLich && (
                            <a
                              className="hr-btn hr-btn-sm"
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink size={14} />
                              Mở cuộc họp
                            </a>
                          )}

                          {duocHoanThanh && (
                            <button
                              type="button"
                              className="hr-btn hr-btn-sm hr-btn-primary"
                              disabled={dangXuLy || dangTai}
                              onClick={() => doiTrangThai(item, "hoan-thanh")}
                            >
                              Hoàn thành
                            </button>
                          )}

                          {duocHuy && (
                            <button
                              type="button"
                              className="hr-btn hr-btn-sm hr-btn-danger"
                              disabled={dangXuLy || dangTai}
                              onClick={() => doiTrangThai(item, "huy")}
                            >
                              Hủy lịch
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
              <PhanTrang {...pt} donVi="lịch" />
            </>
          )}
        </section>
      </div>

      <section className="hrpv-box hrpv-form-box">
        <div className="hrpv-form-head">
          <span className="hrpv-form-icon">
            <CalendarPlus size={18} />
          </span>
          <div>
            <h2>Tạo lịch phỏng vấn</h2>
            <p>
              Chỉ chọn hồ sơ đang ở trạng thái Phỏng vấn.
              Số vòng đã có lịch, kể cả đã hủy, không được dùng lại.
            </p>
          </div>
        </div>

        {loiForm && (
          <div className="hr-alert hr-alert-error hrpv-alert" role="alert">{loiForm}</div>
        )}

        <form onSubmit={taoLich}>
          <fieldset disabled={dangXuLy || dangTai || Boolean(loi)}>
            <div className="hrpv-form-grid">
              <label className="hr-field hrpv-span-2">
                <span>Hồ sơ ứng tuyển *</span>
                <select
                  required
                  name="idHoSoUngTuyen"
                  value={form.idHoSoUngTuyen}
                  onChange={chonHoSo}
                >
                  <option value="">Chọn hồ sơ</option>
                  {hoSoDuocChon.map((item) => (
                    <option
                      key={item.idHoSoUngTuyen}
                      value={item.idHoSoUngTuyen}
                    >
                      #{item.idHoSoUngTuyen} · {
                        item.hoTen || `Ứng viên #${item.idUngVien}`
                      } · {item.tieuDeTin}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hr-field">
                <span>Người phỏng vấn *</span>
                <select
                  required
                  name="idNguoiPhongVan"
                  value={form.idNguoiPhongVan}
                  onChange={capNhat}
                >
                  <option value="">Chọn người phỏng vấn</option>
                  {nguoiPhongVan.map((item) => (
                    <option key={item.idNguoiDung} value={item.idNguoiDung}>
                      {item.hoTen} · #{item.idNguoiDung}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hr-field">
                <span>Số vòng *</span>
                <input
                  required
                  type="number"
                  min="1"
                  max="2147483647"
                  step="1"
                  name="soVong"
                  value={form.soVong}
                  onChange={capNhat}
                />
              </label>

              <label className="hr-field">
                <span>Bắt đầu *</span>
                <input
                  required
                  type="datetime-local"
                  name="thoiGianBatDau"
                  value={form.thoiGianBatDau}
                  onChange={capNhat}
                />
              </label>

              <label className="hr-field">
                <span>Kết thúc *</span>
                <input
                  required
                  type="datetime-local"
                  name="thoiGianKetThuc"
                  value={form.thoiGianKetThuc}
                  onChange={capNhat}
                />
              </label>

              <label className="hr-field">
                <span>Hình thức *</span>
                <select
                  name="hinhThuc"
                  value={form.hinhThuc}
                  onChange={capNhat}
                >
                  <option value="TRUC_TIEP">Trực tiếp</option>
                  <option value="TRUC_TUYEN">Trực tuyến</option>
                </select>
              </label>

              {form.hinhThuc === "TRUC_TUYEN" ? (
                <label className="hr-field">
                  <span>Đường dẫn cuộc họp *</span>
                  <input
                    required
                    type="url"
                    maxLength={1000}
                    name="duongDanCuocHop"
                    placeholder="https://meet.google.com/..."
                    value={form.duongDanCuocHop}
                    onChange={capNhat}
                  />
                </label>
              ) : (
                <label className="hr-field">
                  <span>Địa điểm *</span>
                  <input
                    required
                    maxLength={255}
                    name="diaDiem"
                    placeholder="Phòng họp, địa chỉ..."
                    value={form.diaDiem}
                    onChange={capNhat}
                  />
                </label>
              )}

              <label className="hr-field hrpv-wide">
                <span>Hướng dẫn</span>
                <textarea
                  rows={3}
                  maxLength={5000}
                  name="huongDan"
                  placeholder="Các thông tin ứng viên cần chuẩn bị..."
                  value={form.huongDan}
                  onChange={capNhat}
                />
              </label>
            </div>

            {!dangTai && hoSoDuocChon.length === 0 && (
              <p className="hrpv-note">
                Chưa có hồ sơ ở trạng thái Phỏng vấn.
                Vào Hồ sơ ứng tuyển để chuyển từ Sàng lọc sang Phỏng vấn.
              </p>
            )}

            <div className="hrpv-form-actions">
              <button
                type="button"
                className="hr-btn"
                onClick={() => {
                  setForm({ ...FORM_MOI });
                  setLoiForm("");
                }}
              >
                Nhập lại
              </button>
              <button
                type="submit"
                className="hr-btn hr-btn-primary"
                disabled={
                  hoSoDuocChon.length === 0 || nguoiPhongVan.length === 0
                }
              >
                {dangXuLy ? "Đang xử lý..." : "Lưu lịch phỏng vấn"}
              </button>
            </div>
          </fieldset>
        </form>
      </section>
    </div>
  );
}
