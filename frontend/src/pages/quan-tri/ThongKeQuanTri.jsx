import { useEffect, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  Files,
  CalendarDays,
  UserCheck,
  RefreshCw,
  Info,
  Inbox,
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

const CAC_THANG = Array.from({ length: 12 }, (_, i) => i + 1);

// Danh sach nam cho o chon: tu nam hien tai - 3 den nam hien tai + 1,
// them nam dang chon neu nam ngoai khoang.
function cacNam(namHienTai, namDangChon) {
  const ds = [];
  for (let nam = namHienTai - 3; nam <= namHienTai + 1; nam += 1) ds.push(nam);
  if (namDangChon && !ds.includes(namDangChon)) ds.push(namDangChon);
  return ds.sort((a, b) => a - b);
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

  const [namHienTai] = useState(() => new Date().getFullYear());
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

  const [namChon, thangChon] = boLoc.thang.split("-").map(Number);

  function doiThang(nam, thang) {
    setBoLoc((cu) => ({
      ...cu,
      thang: `${nam}-${String(thang).padStart(2, "0")}`,
    }));
  }

  const cards = [
    {
      ten: "Tin đang mở",
      soLuong: duLieu?.soTinDangMo,
      Icon: BriefcaseBusiness,
      mau: "brand",
    },
    {
      ten: "Hồ sơ đã nộp",
      soLuong: duLieu?.soHoSo,
      Icon: Files,
      mau: "amber",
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
      mau: "green",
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
        <fieldset className="tkqt-month">
          <legend>Thời gian</legend>
          <div className="tkqt-month-selects">
            <select
              required
              aria-label="Tháng"
              value={thangChon}
              onChange={(event) =>
                doiThang(namChon, Number(event.target.value))
              }
            >
              {CAC_THANG.map((thang) => (
                <option key={thang} value={thang}>
                  Tháng {thang}
                </option>
              ))}
            </select>

            <select
              required
              aria-label="Năm"
              value={namChon}
              onChange={(event) =>
                doiThang(Number(event.target.value), thangChon)
              }
            >
              {cacNam(namHienTai, namChon).map((nam) => (
                <option key={nam} value={nam}>
                  Năm {nam}
                </option>
              ))}
            </select>
          </div>
        </fieldset>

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
        <section className="tkqt-panel tkqt-loading">
          <span className="tkqt-spinner" aria-hidden="true" />
          Đang tải thống kê...
        </section>
      ) : !loi && duLieu ? (
        <>
          <div className="tkqt-scope">
            <span>Kết quả cho</span>
            <strong>{tenThang(duLieu.thang)}</strong>
            <span aria-hidden="true">·</span>
            <strong>{phongBanChon?.tenPhongBan || "Tất cả phòng ban"}</strong>
          </div>

          <div className="tkqt-cards">
            {cards.map(({ ten, soLuong, Icon, mau }) => (
              <section className={`tkqt-card tkqt-card--${mau}`} key={ten}>
                <span className="tkqt-icon" aria-hidden="true">
                  <Icon size={20} />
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
              <div className="tkqt-panel-heading">
                <h2>Hồ sơ theo phòng ban</h2>
                <p className="tkqt-muted">
                  Số hồ sơ được nộp trong tháng đã chọn.
                </p>
              </div>

              {cacPhongBan.length === 0 ? (
                <div className="tkqt-empty">
                  <span className="tkqt-empty-icon" aria-hidden="true">
                    <Inbox size={22} />
                  </span>
                  <strong>Chưa có hồ sơ trong tháng này</strong>
                  <span>Hãy chọn tháng khác để xem số liệu.</span>
                </div>
              ) : (
                <ul className="tkqt-hbars" aria-label="Số hồ sơ theo phòng ban">
                  {cacPhongBan.map((item) => (
                    <li key={item.idPhongBan}>
                      <div className="tkqt-hbar-label">
                        <span title={item.tenPhongBan}>{item.tenPhongBan}</span>
                        <small>{item.maPhongBan}</small>
                      </div>
                      <div className="tkqt-hbar-track">
                        <div
                          className="tkqt-hbar"
                          style={{
                            width: `${
                              (Number(item.soHoSo) / giaTriLonNhat) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <strong className="tkqt-hbar-value">
                        {Number(item.soHoSo).toLocaleString("vi-VN")}
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="tkqt-panel">
              <div className="tkqt-panel-heading">
                <h2>Phân bố trạng thái hồ sơ</h2>
                <p className="tkqt-muted">
                  Trạng thái hiện tại của hồ sơ nộp trong tháng.
                </p>
              </div>

              <div className="tkqt-table-wrap">
                <table className="tkqt-table">
                  <thead>
                    <tr>
                      <th>Trạng thái</th>
                      <th className="tkqt-col-bar">
                        <span className="tkqt-sr-only">Tỷ trọng</span>
                      </th>
                      <th>Số lượng</th>
                      <th>Tỷ lệ</th>
                    </tr>
                  </thead>

                  <tbody>
                    {duLieu.hoSoTheoTrangThai.map((item) => (
                      <tr
                        key={item.trangThai}
                        className={Number(item.soHoSo) === 0 ? "is-zero" : ""}
                      >
                        <td>
                          <span className="tkqt-state">
                            <i className={item.trangThai} />
                            {TRANG_THAI[item.trangThai] || item.trangThai}
                          </span>
                        </td>

                        <td className="tkqt-col-bar">
                          <div className="tkqt-ratio" aria-hidden="true">
                            <span
                              className={item.trangThai}
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(0, Number(item.tyLe) || 0)
                                )}%`,
                              }}
                            />
                          </div>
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
                      <td className="tkqt-col-bar" />
                      <td>{duLieu.soHoSo}</td>
                      <td>{duLieu.soHoSo > 0 ? "100%" : "0%"}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </div>

          <section className="tkqt-note">
            <Info size={18} aria-hidden="true" />
            <div>
              <strong>Cách tính số liệu</strong>
              <p>
                Tin đang mở: đăng trong tháng, hiện đang mở và chưa hết hạn.
                Hồ sơ: nộp trong tháng. Trúng tuyển: những hồ sơ đó hiện có
                trạng thái Trúng tuyển. Phỏng vấn: lịch bắt đầu trong tháng,
                không tính lịch đã hủy.
              </p>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
