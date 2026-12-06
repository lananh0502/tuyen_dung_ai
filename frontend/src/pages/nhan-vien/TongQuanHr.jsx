import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Files,
  CalendarDays,
  UserCheck,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import "./TongQuanHr.css";

const TRANG_THAI = {
  DA_NOP: "Đã nộp",
  SANG_LOC: "Sàng lọc",
  PHONG_VAN: "Phỏng vấn",
  DE_NGHI_TUYEN: "Đề nghị tuyển",
  TRUNG_TUYEN: "Trúng tuyển",
  TU_CHOI: "Từ chối",
  DA_RUT: "Đã rút",
};

function ngayGio(value) {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN");
}

function mocThoiGian(value) {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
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
      ghiChu: `${tin.length} tin phụ trách`,
      Icon: BriefcaseBusiness,
      link: "/nhan-vien/tin-tuyen-dung",
      mau: "blue",
    },
    {
      ten: "Hồ sơ mới",
      soLuong: hoSo.filter((item) => item.trangThai === "DA_NOP").length,
      ghiChu: "Hồ sơ đang ở trạng thái Đã nộp",
      Icon: Files,
      link: "/nhan-vien/ho-so-ung-tuyen",
      mau: "orange",
    },
    {
      ten: "Lịch phỏng vấn sắp tới",
      soLuong: lichSapToi.length,
      ghiChu: "Đã lên lịch, chưa đến giờ bắt đầu",
      Icon: CalendarDays,
      link: "/nhan-vien/lich-phong-van",
      mau: "purple",
    },
    {
      ten: "Ứng viên trúng tuyển",
      soLuong: hoSo.filter((item) => item.trangThai === "TRUNG_TUYEN")
        .length,
      ghiChu: "Số hồ sơ ở trạng thái Trúng tuyển",
      Icon: UserCheck,
      link: "/nhan-vien/ho-so-ung-tuyen",
      mau: "green",
    },
  ];

  return (
    <div className="tqhr-page">
      <div className="tqhr-heading">
        <div>
          <span className="tqhr-eyebrow">KHU VỰC TUYỂN DỤNG</span>
          <h1>Xin chào, {user.hoTen}</h1>
          <p>Theo dõi tin tuyển dụng, hồ sơ và lịch phỏng vấn của bạn.</p>
        </div>

        <button
          type="button"
          className="tqhr-refresh"
          disabled={dangTai}
          onClick={() => setLanTai((cu) => cu + 1)}
        >
          <RefreshCw size={17} />
          Làm mới
        </button>
      </div>

      {loi && (
        <div className="tqhr-error" role="alert">
          {loi}
        </div>
      )}

      {dangTai ? (
        <section className="tqhr-panel">
          <p className="tqhr-muted">Đang tải tổng quan...</p>
        </section>
      ) : !loi && duLieu ? (
        <>
          <div className="tqhr-cards">
            {cards.map(({ ten, soLuong, ghiChu, Icon, link, mau }) => (
              <Link className="tqhr-card" to={link} key={ten}>
                <div className="tqhr-card-top">
                  <span className={`tqhr-icon ${mau}`}>
                    <Icon size={23} />
                  </span>
                  <ArrowRight size={17} />
                </div>

                <span className="tqhr-card-label">{ten}</span>
                <strong className="tqhr-number">{soLuong}</strong>
                <small>{ghiChu}</small>
              </Link>
            ))}
          </div>

          <div className="tqhr-columns">
            <section className="tqhr-panel">
              <div className="tqhr-section-heading">
                <h2>Hồ sơ theo trạng thái</h2>
                <span className="tqhr-total">{hoSo.length} hồ sơ</span>
              </div>

              <div className="tqhr-status-list">
                {thongKe.map((item) => (
                  <div className="tqhr-status-row" key={item.trangThai}>
                    <div className="tqhr-status-label">
                      <span>{item.ten}</span>
                      <strong>{item.soLuong}</strong>
                    </div>

                    <div className="tqhr-bar">
                      <div
                        className={`tqhr-bar-fill ${item.trangThai}`}
                        style={{
                          width: `${
                            hoSo.length
                              ? (item.soLuong / hoSo.length) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="tqhr-panel">
              <div className="tqhr-section-heading">
                <h2>Lịch phỏng vấn gần nhất</h2>
                <Link to="/nhan-vien/lich-phong-van">
                  Xem tất cả <ArrowRight size={15} />
                </Link>
              </div>

              {lichSapToi.length === 0 ? (
                <p className="tqhr-empty">Chưa có lịch phỏng vấn sắp tới.</p>
              ) : (
                <div className="tqhr-agenda">
                  {lichSapToi.slice(0, 4).map((item) => {
                    const hs = mapHoSo.get(String(item.idHoSoUngTuyen));

                    return (
                      <div className="tqhr-agenda-item" key={item.idLichPhongVan}>
                        <span className="tqhr-icon purple">
                          <CalendarDays size={20} />
                        </span>

                        <div>
                          <strong>
                            {hs?.hoTen || `Hồ sơ #${item.idHoSoUngTuyen}`}
                          </strong>
                          <p>{hs?.tieuDeTin || "Lịch bạn được phân công"}</p>
                          <small>
                            {ngayGio(item.thoiGianBatDau)}
                            {" · Vòng "}
                            {item.soVong}
                          </small>
                          <small>
                            {item.hinhThuc === "TRUC_TUYEN"
                              ? "Trực tuyến"
                              : item.diaDiem || "Trực tiếp"}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <section className="tqhr-panel">
            <div className="tqhr-section-heading">
              <h2>Hồ sơ nộp gần nhất</h2>
              <Link to="/nhan-vien/ho-so-ung-tuyen">
                Quản lý hồ sơ <ArrowRight size={15} />
              </Link>
            </div>

            {hoSoMoiNhat.length === 0 ? (
              <p className="tqhr-empty">Chưa có hồ sơ ứng tuyển.</p>
            ) : (
              <div className="tqhr-table-wrap">
                <table className="tqhr-table">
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
                          <strong>
                            {item.hoTen || `Ứng viên #${item.idUngVien}`}
                          </strong>
                          <small>
                            {item.thuDienTu ||
                              `Hồ sơ #${item.idHoSoUngTuyen}`}
                          </small>
                        </td>

                        <td>{item.tieuDeTin}</td>
                        <td>{ngayGio(item.ngayNop)}</td>
                        <td>
                          <span className={`tqhr-badge ${item.trangThai}`}>
                            {TRANG_THAI[item.trangThai] || item.trangThai}
                          </span>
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