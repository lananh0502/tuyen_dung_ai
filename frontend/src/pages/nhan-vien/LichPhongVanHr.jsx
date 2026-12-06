import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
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

function ngayGio(value) {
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
      <div className="hrpv-heading">
        <div>
          <h1>Lịch phỏng vấn</h1>
          <p>Quản lý lịch bạn tạo hoặc được phân công phỏng vấn.</p>
        </div>
        <button
          className="hrpv-btn hrpv-outline"
          disabled={dangTai || dangXuLy}
          onClick={() => setLanTai((value) => value + 1)}
        >
          <RefreshCw size={17} /> Làm mới
        </button>
      </div>

      {loi && <div className="hrpv-message error" role="alert">{loi}</div>}
      {thongBao && (
        <div className="hrpv-message success" role="status">{thongBao}</div>
      )}

      <div className="hrpv-top">
        <section className="hrpv-panel">
          <div className="hrpv-calendar-heading">
            <button
              aria-label="Tháng trước"
              onClick={() => setThang(new Date(nam, thangSo - 1, 1))}
            >
              <ChevronLeft size={19} />
            </button>
            <h2>Tháng {thangSo + 1} / {nam}</h2>
            <button
              aria-label="Tháng sau"
              onClick={() => setThang(new Date(nam, thangSo + 1, 1))}
            >
              <ChevronRight size={19} />
            </button>
          </div>

          <div className="hrpv-calendar">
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
              const homNay = ngay === ngayLocal(new Date());

              return (
                <button
                  key={index}
                  className={[
                    "hrpv-day",
                    ngayChon === ngay ? "selected" : "",
                    homNay ? "today" : "",
                  ].join(" ")}
                  aria-label={`${ngaySo}/${thangSo + 1}/${nam}, ${soLich} lịch`}
                  aria-pressed={ngayChon === ngay}
                  onClick={() => setNgayChon(ngay)}
                >
                  {ngaySo}
                  {soLich > 0 && <small>{soLich} lịch</small>}
                </button>
              );
            })}
          </div>

          <button
            className="hrpv-btn hrpv-outline hrpv-full"
            onClick={() => setNgayChon("")}
          >
            Xem lịch tất cả các ngày
          </button>
        </section>

        <section className="hrpv-panel">
          <div className="hrpv-list-heading">
            <h2>
              {ngayChon
                ? `Lịch ngày ${ngayChon.split("-").reverse().join("/")}`
                : "Danh sách lịch"}
            </h2>
            <select
              aria-label="Lọc trạng thái lịch"
              value={boLoc}
              onChange={(event) => setBoLoc(event.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TEN_TRANG_THAI).map(([value, ten]) => (
                <option value={value} key={value}>{ten}</option>
              ))}
            </select>
          </div>

          {dangTai ? (
            <p className="hrpv-empty">Đang tải lịch...</p>
          ) : lichHienThi.length === 0 ? (
            <p className="hrpv-empty">Chưa có lịch phù hợp.</p>
          ) : (
            <div className="hrpv-agenda">
              {lichHienThi.map((item) => {
                const hs = mapHoSo.get(String(item.idHoSoUngTuyen));
                const idHienTai = String(user.idNguoiDung);
                const dangLenLich = item.trangThai === "DA_LEN_LICH";

                const duocHuy = dangLenLich &&
                  String(item.idNguoiTao) === idHienTai;

                const duocHoanThanh = dangLenLich &&
                  String(item.idNguoiPhongVan) === idHienTai &&
                  new Date(item.thoiGianKetThuc).getTime() <= hienTai;

                const link = linkHopLe(item.duongDanCuocHop);

                return (
                  <article className="hrpv-card" key={item.idLichPhongVan}>
                    <div className="hrpv-card-heading">
                      <strong>
                        {hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                      </strong>
                      <span className={`hrpv-status ${item.trangThai}`}>
                        {TEN_TRANG_THAI[item.trangThai]}
                      </span>
                    </div>

                    {hs?.tieuDeTin && <p>{hs.tieuDeTin}</p>}

                    <div className="hrpv-meta">
                      <span>Lịch #{item.idLichPhongVan} · Vòng {item.soVong}</span>
                      <span>Bắt đầu: {ngayGio(item.thoiGianBatDau)}</span>
                      <span>Kết thúc: {ngayGio(item.thoiGianKetThuc)}</span>
                      <span>
                        Người phỏng vấn: {
                          mapNguoi.get(String(item.idNguoiPhongVan)) ||
                          `#${item.idNguoiPhongVan}`
                        }
                      </span>
                      <span>
                        {item.hinhThuc === "TRUC_TUYEN"
                          ? "Hình thức: Trực tuyến"
                          : `Địa điểm: ${item.diaDiem || "—"}`}
                      </span>
                    </div>

                    {item.huongDan && (
                      <p className="hrpv-guidance">{item.huongDan}</p>
                    )}

                    <div className="hrpv-actions">
                      {item.hinhThuc === "TRUC_TUYEN" &&
                        link && dangLenLich && (
                          <a
                            className="hrpv-btn hrpv-outline"
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Mở cuộc họp
                          </a>
                        )}

                      {duocHoanThanh && (
                        <button
                          className="hrpv-btn hrpv-primary"
                          disabled={dangXuLy || dangTai}
                          onClick={() => doiTrangThai(item, "hoan-thanh")}
                        >
                          Hoàn thành
                        </button>
                      )}

                      {duocHuy && (
                        <button
                          className="hrpv-btn hrpv-danger"
                          disabled={dangXuLy || dangTai}
                          onClick={() => doiTrangThai(item, "huy")}
                        >
                          Hủy lịch
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="hrpv-panel hrpv-create">
        <h2><CalendarDays size={20} /> Tạo lịch phỏng vấn</h2>
        <p className="hrpv-note">
          Chỉ chọn hồ sơ đang ở trạng thái Phỏng vấn.
          Số vòng đã có lịch, kể cả đã hủy, không được dùng lại.
        </p>

        {loiForm && (
          <div className="hrpv-message error" role="alert">{loiForm}</div>
        )}

        <form onSubmit={taoLich}>
          <fieldset disabled={dangXuLy || dangTai || Boolean(loi)}>
            <div className="hrpv-form-grid">
              <label>
                Hồ sơ ứng tuyển *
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

              <label>
                Người phỏng vấn *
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

              <label>
                Số vòng *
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

              <label>
                Hình thức *
                <select
                  name="hinhThuc"
                  value={form.hinhThuc}
                  onChange={capNhat}
                >
                  <option value="TRUC_TIEP">Trực tiếp</option>
                  <option value="TRUC_TUYEN">Trực tuyến</option>
                </select>
              </label>

              <label>
                Bắt đầu *
                <input
                  required
                  type="datetime-local"
                  name="thoiGianBatDau"
                  value={form.thoiGianBatDau}
                  onChange={capNhat}
                />
              </label>

              <label>
                Kết thúc *
                <input
                  required
                  type="datetime-local"
                  name="thoiGianKetThuc"
                  value={form.thoiGianKetThuc}
                  onChange={capNhat}
                />
              </label>

              {form.hinhThuc === "TRUC_TUYEN" ? (
                <label className="hrpv-wide">
                  Đường dẫn cuộc họp *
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
                <label className="hrpv-wide">
                  Địa điểm *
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

              <label className="hrpv-wide">
                Hướng dẫn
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
                className="hrpv-btn hrpv-outline"
                onClick={() => {
                  setForm({ ...FORM_MOI });
                  setLoiForm("");
                }}
              >
                Nhập lại
              </button>
              <button
                type="submit"
                className="hrpv-btn hrpv-primary"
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