import { useEffect, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  Files,
  CalendarDays,
  UserCheck,
  RefreshCw,
} from "lucide-react";

import { api } from "../../services/apiClient";
import "./ThongKeQuanTri.css";

const TRANG_THAI = {
  DA_NOP: "Đã nộp",
  SANG_LOC: "Sàng lọc",
  PHONG_VAN: "Phỏng vấn",
  DE_NGHI_TUYEN: "Đề nghị tuyển",
  TRUNG_TUYEN: "Trúng tuyển",
  TU_CHOI: "Từ chối",
  DA_RUT: "Đã rút",
};

function thangHienTai() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
}

function tenThang(value) {
  const [nam, thang] = value.split("-");
  return `Tháng ${Number(thang)}/${nam}`;
}

export default function ThongKeQuanTri() {
  const [boLoc, setBoLoc] = useState({
    thang: thangHienTai(),
    idPhongBan: "",
  });

  const [boLocApDung, setBoLocApDung] = useState({
    thang: thangHienTai(),
    idPhongBan: "",
  });

  const [phongBan, setPhongBan] = useState([]);
  const [duLieu, setDuLieu] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTai, setLanTai] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function taiDuLieu() {
      setDangTai(true);
      setLoi("");

      const params = new URLSearchParams({
        thang: boLocApDung.thang,
      });

      if (boLocApDung.idPhongBan) {
        params.set("idPhongBan", boLocApDung.idPhongBan);
      }

      try {
        const [thongKe, dsPhongBan] = await Promise.all([
          api(`/admin/thong-ke?${params.toString()}`, {
            signal: controller.signal,
          }),
          api("/admin/phong-ban", {
            signal: controller.signal,
          }),
        ]);

        if (
          !Array.isArray(dsPhongBan) ||
          !Array.isArray(thongKe?.hoSoTheoPhongBan) ||
          !Array.isArray(thongKe?.hoSoTheoTrangThai) ||
          ![
            thongKe?.soTinDangMo,
            thongKe?.soHoSo,
            thongKe?.soLichPhongVan,
            thongKe?.soHoSoTrungTuyen,
          ].every(
            (value) =>
              typeof value === "number" &&
              Number.isFinite(value) &&
              value >= 0
          )
        ) {
          throw new Error("Dữ liệu thống kê không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDuLieu(thongKe);
          setPhongBan(dsPhongBan);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được thống kê.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiDuLieu();
    return () => controller.abort();
  }, [boLocApDung, lanTai]);

  function apDung(event) {
    event.preventDefault();
    if (!boLoc.thang) return;

    setBoLocApDung({ ...boLoc });
  }

  const cards = [
    {
      ten: "Tin đang mở",
      soLuong: duLieu?.soTinDangMo,
      Icon: BriefcaseBusiness,
      mau: "blue",
    },
    {
      ten: "Hồ sơ đã nộp",
      soLuong: duLieu?.soHoSo,
      Icon: Files,
      mau: "green",
    },
    {
      ten: "Lịch phỏng vấn",
      soLuong: duLieu?.soLichPhongVan,
      Icon: CalendarDays,
      mau: "purple",
    },
    {
      ten: "Hồ sơ trúng tuyển",
      soLuong: duLieu?.soHoSoTrungTuyen,
      Icon: UserCheck,
      mau: "orange",
    },
  ];

  const cacPhongBan = duLieu?.hoSoTheoPhongBan || [];

  const giaTriLonNhat = Math.max(
    1,
    ...cacPhongBan.map((item) => Number(item.soHoSo))
  );

  const phongBanChon = phongBan.find(
    (item) =>
      String(item.idPhongBan) === boLocApDung.idPhongBan
  );

  return (
    <div className="tkqt-page">
      <div className="tkqt-heading">
        <div>
          <div className="tkqt-breadcrumb">
            Thống kê <span>›</span> Toàn hệ thống
          </div>

          <h1>Thống kê toàn hệ thống</h1>
          <p>Theo dõi hoạt động tuyển dụng theo tháng và phòng ban.</p>
        </div>

        <button
          type="button"
          className="tkqt-btn outline"
          disabled={dangTai}
          onClick={() => setLanTai((cu) => cu + 1)}
        >
          <RefreshCw size={17} />
          Làm mới
        </button>
      </div>

      <form className="tkqt-filters" onSubmit={apDung}>
        <label>
          Tháng
          <input
            required
            type="month"
            min="1000-01"
            max="9998-12"
            value={boLoc.thang}
            onChange={(event) =>
              setBoLoc((cu) => ({
                ...cu,
                thang: event.target.value,
              }))
            }
          />
        </label>

        <label>
          Phòng ban
          <select
            value={boLoc.idPhongBan}
            onChange={(event) =>
              setBoLoc((cu) => ({
                ...cu,
                idPhongBan: event.target.value,
              }))
            }
          >
            <option value="">Tất cả phòng ban</option>

            {phongBan.map((item) => (
              <option
                key={item.idPhongBan}
                value={item.idPhongBan}
              >
                {item.tenPhongBan}
                {item.trangThai === "NGUNG_HOAT_DONG"
                  ? " — Ngừng hoạt động"
                  : ""}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="tkqt-btn primary"
          disabled={dangTai}
        >
          <BarChart3 size={17} />
          Xem thống kê
        </button>
      </form>

      {loi && (
        <p className="tkqt-error" role="alert">
          {loi}
        </p>
      )}

      {dangTai ? (
        <section className="tkqt-panel">
          <p className="tkqt-muted">Đang tải thống kê...</p>
        </section>
      ) : !loi && duLieu ? (
        <>
          <p className="tkqt-scope">
            {tenThang(duLieu.thang)}
            {" · "}
            {phongBanChon?.tenPhongBan || "Tất cả phòng ban"}
          </p>

          <div className="tkqt-cards">
            {cards.map(({ ten, soLuong, Icon, mau }) => (
              <section className="tkqt-card" key={ten}>
                <span className={`tkqt-icon ${mau}`}>
                  <Icon size={24} />
                </span>

                <div>
                  <strong>{soLuong.toLocaleString("vi-VN")}</strong>
                  <span>{ten}</span>
                </div>
              </section>
            ))}
          </div>

          <div className="tkqt-columns">
            <section className="tkqt-panel">
              <h2>Tổng số hồ sơ theo phòng ban</h2>
              <p className="tkqt-muted">
                Hồ sơ được nộp trong tháng đã chọn.
              </p>

              {cacPhongBan.length === 0 ? (
                <div className="tkqt-empty">
                  Chưa có hồ sơ trong tháng này.
                </div>
              ) : (
                <div className="tkqt-chart-scroll">
                  <div
                    className="tkqt-chart"
                    style={{
                      minWidth: `${Math.max(
                        360,
                        cacPhongBan.length * 100
                      )}px`,
                    }}
                  >
                    {cacPhongBan.map((item) => (
                      <div
                        className="tkqt-chart-column"
                        key={item.idPhongBan}
                      >
                        <div className="tkqt-chart-track">
                          <div
                            className="tkqt-chart-bar"
                            style={{
                              height: `${
                                (Number(item.soHoSo) / giaTriLonNhat) * 100
                              }%`,
                            }}
                            aria-label={`${item.tenPhongBan}: ${item.soHoSo} hồ sơ`}
                          >
                            <strong>{item.soHoSo}</strong>
                          </div>
                        </div>

                        <span title={item.tenPhongBan}>
                          {item.maPhongBan}
                        </span>

                        <small>{item.tenPhongBan}</small>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="tkqt-panel">
              <h2>Phân bố trạng thái hồ sơ</h2>
              <p className="tkqt-muted">
                Trạng thái hiện tại của hồ sơ nộp trong tháng.
              </p>

              <div className="tkqt-table-wrap">
                <table className="tkqt-table">
                  <thead>
                    <tr>
                      <th>Trạng thái</th>
                      <th>Số lượng</th>
                      <th>Tỷ lệ</th>
                    </tr>
                  </thead>

                  <tbody>
                    {duLieu.hoSoTheoTrangThai.map((item) => (
                      <tr key={item.trangThai}>
                        <td>
                          <span className="tkqt-state">
                            <i className={item.trangThai} />
                            {TRANG_THAI[item.trangThai] || item.trangThai}
                          </span>
                        </td>

                        <td>{item.soHoSo}</td>
                        <td>
                          {Number(item.tyLe).toLocaleString("vi-VN", {
                            maximumFractionDigits: 2,
                          })}
                          %
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td>Tổng</td>
                      <td>{duLieu.soHoSo}</td>
                      <td>{duLieu.soHoSo > 0 ? "100%" : "0%"}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </div>

          <section className="tkqt-note">
            <strong>Cách tính số liệu</strong>
            <p>
              Tin đang mở: đăng trong tháng, hiện đang mở và chưa hết hạn.
              Hồ sơ: nộp trong tháng. Trúng tuyển: những hồ sơ đó hiện có
              trạng thái Trúng tuyển. Phỏng vấn: lịch bắt đầu trong tháng,
              không tính lịch đã hủy.
            </p>
          </section>
        </>
      ) : null}
    </div>
  );
}