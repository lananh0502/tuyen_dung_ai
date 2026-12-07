import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Files,
  CalendarDays,
  UserCheck,
  ArrowRight,
  RefreshCw,
  MapPin,
  Video,
  Clock,
} from "lucide-react";

import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { dateTime, gio, ngay } from "../../utils/format";
import { TEN_TRANG_THAI_HO_SO as TRANG_THAI, MAU_TRANG_THAI } from "../../components/hr/hrHangSo";
import { NguoiUngTuyen, TheTrangThai } from "../../components/hr/HrChung";
import "./TongQuanHr.css";

function mocThoiGian(value) {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

// Khoi ngay nho cho lich: "08" + "Th12"
function KhoiNgay({ value }) {
  const d = new Date(value);
  const hopLe = !Number.isNaN(d.getTime());
  return (
    <span className="tqhr-date" aria-hidden="true">
      <strong>{hopLe ? String(d.getDate()).padStart(2, "0") : "--"}</strong>
      <small>{hopLe ? `Th${d.getMonth() + 1}` : ""}</small>
    </span>
  );
}

export default function TongQuanHr() {
  const { user } = useAuth();

  const [duLieu, setDuLieu] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTai, setLanTai] = useState(0);
  const [hienTai, setHienTai] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setHienTai(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function taiDuLieu() {
      setDangTai(true);
      setLoi("");

      try {
        const [tin, hoSo, lich] = await Promise.all([
          api("/tin-tuyen-dung/cua-toi", {
            signal: controller.signal,
          }),
          api("/ho-so-ung-tuyen", {
            signal: controller.signal,
          }),
          api("/lich-phong-van", {
            signal: controller.signal,
          }),
        ]);

        if (![tin, hoSo, lich].every(Array.isArray)) {
          throw new Error("Dữ liệu tổng quan không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDuLieu({ tin, hoSo, lich });
          setHienTai(Date.now());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được tổng quan.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiDuLieu();
    return () => controller.abort();
  }, [lanTai]);

  const tin = duLieu?.tin || [];
  const hoSo = duLieu?.hoSo || [];
  const lich = duLieu?.lich || [];

  const thongKe = Object.keys(TRANG_THAI).map((trangThai) => ({
    trangThai,
    ten: TRANG_THAI[trangThai],
    soLuong: hoSo.filter((item) => item.trangThai === trangThai).length,
  }));

  const lichSapToi = lich
    .filter(
      (item) =>
        item.trangThai === "DA_LEN_LICH" &&
        mocThoiGian(item.thoiGianBatDau) > hienTai
    )
    .sort(
      (a, b) =>
        mocThoiGian(a.thoiGianBatDau) -
        mocThoiGian(b.thoiGianBatDau)
    );

  const hoSoMoiNhat = [...hoSo]
    .sort(
      (a, b) =>
        mocThoiGian(b.ngayNop) - mocThoiGian(a.ngayNop) ||
        Number(b.idHoSoUngTuyen) - Number(a.idHoSoUngTuyen)
    )
    .slice(0, 5);

  const mapHoSo = new Map(
    hoSo.map((item) => [String(item.idHoSoUngTuyen), item])
  );

  const cards = [
    {
      ten: "Tin đang mở",
      soLuong: tin.filter((item) => item.trangThai === "DANG_MO").length,
      ghiChu: `Trên tổng ${tin.length} tin bạn phụ trách`,
      Icon: BriefcaseBusiness,
      link: "/nhan-vien/tin-tuyen-dung",
      mau: "brand",
    },
    {
      ten: "Hồ sơ mới",
      soLuong: hoSo.filter((item) => item.trangThai === "DA_NOP").length,
      ghiChu: "Đang chờ sàng lọc",
      Icon: Files,
      link: "/nhan-vien/ho-so-ung-tuyen",
      mau: "blue",
    },
    {
      ten: "Phỏng vấn sắp tới",
      soLuong: lichSapToi.length,
      ghiChu: "Đã lên lịch, chưa diễn ra",
      Icon: CalendarDays,
      link: "/nhan-vien/lich-phong-van",
      mau: "violet",
    },
    {
      ten: "Trúng tuyển",
      soLuong: hoSo.filter((item) => item.trangThai === "TRUNG_TUYEN")
        .length,
      ghiChu: "Hồ sơ đã có kết quả trúng tuyển",
      Icon: UserCheck,
      link: "/nhan-vien/ho-so-ung-tuyen",
      mau: "green",
    },
  ];

  return (
    <div className="tqhr-page">
      <div className="tqhr-heading hr-head">
        <div>
          <span className="tqhr-eyebrow">Hôm nay, {ngay(hienTai)}</span>
          <h1>Xin chào, {user.hoTen}</h1>
          <p>Theo dõi tin tuyển dụng, hồ sơ và lịch phỏng vấn của bạn.</p>
        </div>

        <button
          type="button"
          className="hr-btn"
          disabled={dangTai}
          onClick={() => setLanTai((cu) => cu + 1)}
        >
          <RefreshCw size={16} />
          Làm mới
        </button>
      </div>

      {loi && (
        <div className="hr-alert hr-alert-error" role="alert">
          {loi}
        </div>
      )}

      {dangTai && !duLieu ? (
        <section className="tqhr-panel">
          <p className="hr-muted">Đang tải tổng quan...</p>
        </section>
      ) : !loi && duLieu ? (
        <>
          <div className="tqhr-cards">
            {cards.map(({ ten, soLuong, ghiChu, Icon, link, mau }) => (
              <Link className="tqhr-card" to={link} key={ten}>
                <div className="tqhr-card-top">
                  <span className="tqhr-card-label">{ten}</span>
                  <span className={`tqhr-icon tqhr-icon-${mau}`}>
                    <Icon size={18} />
                  </span>
                </div>
                <strong className="tqhr-number">{soLuong}</strong>
                <small>
                  {ghiChu}
                  <ArrowRight size={14} />
                </small>
              </Link>
            ))}
          </div>

          <div className="tqhr-columns">
            <section className="tqhr-panel">
              <div className="tqhr-section-heading">
                <div>
                  <h2>Hồ sơ theo trạng thái</h2>
                  <p>Tổng cộng {hoSo.length} hồ sơ trong các tin bạn phụ trách</p>
                </div>
              </div>

              {hoSo.length > 0 && (
                <div className="tqhr-stack" aria-hidden="true">
                  {thongKe
                    .filter((item) => item.soLuong > 0)
                    .map((item) => (
                      <span
                        key={item.trangThai}
                        className={`hr-tone-${MAU_TRANG_THAI[item.trangThai]}`}
                        style={{ flexGrow: item.soLuong }}
                      />
                    ))}
                </div>
              )}

              <ul className="tqhr-status-list">
                {thongKe.map((item) => {
                  const tiLe = hoSo.length
                    ? Math.round((item.soLuong / hoSo.length) * 100)
                    : 0;
                  return (
                    <li
                      className={`tqhr-status-row hr-tone-${MAU_TRANG_THAI[item.trangThai]}`}
                      key={item.trangThai}
                    >
                      <span className="tqhr-dot" />
                      <span className="tqhr-status-name">{item.ten}</span>
                      <span className="tqhr-bar">
                        <span style={{ width: `${tiLe}%` }} />
                      </span>
                      <strong>{item.soLuong}</strong>
                      <small>{tiLe}%</small>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="tqhr-panel">
              <div className="tqhr-section-heading">
                <div>
                  <h2>Phỏng vấn sắp tới</h2>
                  <p>{lichSapToi.length} buổi đã lên lịch</p>
                </div>
                <Link to="/nhan-vien/lich-phong-van">
                  Xem lịch <ArrowRight size={15} />
                </Link>
              </div>

              {lichSapToi.length === 0 ? (
                <div className="hr-empty">
                  <span className="hr-empty-icon">
                    <CalendarDays size={22} />
                  </span>
                  <strong>Chưa có lịch phỏng vấn sắp tới</strong>
                  <p>Lịch mới tạo sẽ hiển thị tại đây.</p>
                </div>
              ) : (
                <ul className="tqhr-agenda">
                  {lichSapToi.slice(0, 4).map((item) => {
                    const hs = mapHoSo.get(String(item.idHoSoUngTuyen));
                    const trucTuyen = item.hinhThuc === "TRUC_TUYEN";

                    return (
                      <li className="tqhr-agenda-item" key={item.idLichPhongVan}>
                        <KhoiNgay value={item.thoiGianBatDau} />

                        <div className="tqhr-agenda-body">
                          <strong>
                            {hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                          </strong>
                          <p>{hs?.tieuDeTin || "Lịch bạn được phân công"}</p>
                          <div className="tqhr-agenda-meta">
                            <span>
                              <Clock size={13} />
                              {gio(item.thoiGianBatDau)} – {gio(item.thoiGianKetThuc)}
                            </span>
                            <span>
                              {trucTuyen ? <Video size={13} /> : <MapPin size={13} />}
                              {trucTuyen ? "Trực tuyến" : item.diaDiem || "Trực tiếp"}
                            </span>
                          </div>
                        </div>

                        <span className="tqhr-round">Vòng {item.soVong}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className="tqhr-panel tqhr-panel-flush">
            <div className="tqhr-section-heading">
              <div>
                <h2>Hồ sơ nộp gần nhất</h2>
                <p>{hoSoMoiNhat.length} hồ sơ mới nhận</p>
              </div>
              <Link to="/nhan-vien/ho-so-ung-tuyen">
                Quản lý hồ sơ <ArrowRight size={15} />
              </Link>
            </div>

            {hoSoMoiNhat.length === 0 ? (
              <div className="hr-empty">
                <span className="hr-empty-icon">
                  <Files size={22} />
                </span>
                <strong>Chưa có hồ sơ ứng tuyển</strong>
              </div>
            ) : (
              <div className="hr-table-wrap">
                <table className="hr-table tqhr-recent">
                  <thead>
                    <tr>
                      <th>Ứng viên</th>
                      <th>Vị trí ứng tuyển</th>
                      <th>Ngày nộp</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>

                  <tbody>
                    {hoSoMoiNhat.map((item) => (
                      <tr key={item.idHoSoUngTuyen}>
                        <td>
                          <NguoiUngTuyen
                            hoTen={item.hoTen || `Ứng viên #${item.idUngVien}`}
                            phu={item.thuDienTu || `Hồ sơ #${item.idHoSoUngTuyen}`}
                          />
                        </td>
                        <td>{item.tieuDeTin}</td>
                        <td className="hr-nowrap">{dateTime(item.ngayNop)}</td>
                        <td>
                          <TheTrangThai
                            ma={item.trangThai}
                            ten={TRANG_THAI[item.trangThai]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
