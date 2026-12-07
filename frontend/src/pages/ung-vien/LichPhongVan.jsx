import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  Search,
  RefreshCw,
  ExternalLink,
  FileText,
  CalendarCheck2,
  CalendarX2,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { ngay, gio } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import "./UngTuyen.css";
import "./LichPhongVan.css";

const TRANG_THAI = {
  DA_LEN_LICH: "Đã lên lịch",
  HOAN_THANH: "Hoàn thành",
  DA_HUY: "Đã hủy",
};

function docNgay(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function hienNgay(value) {
  return docNgay(value) ? ngay(value) : "—";
}

function hienGio(value) {
  return docNgay(value) ? gio(value) : "—";
}

function linkHopHopLe(value) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function LichPhongVan() {
  const [danhSach, setDanhSach] = useState([]);
  const [hoSo, setHoSo] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const [trangThai, setTrangThai] = useState("");
  const [lanTai, setLanTai] = useState(0);
  const [hienTai, setHienTai] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(
      () => setHienTai(Date.now()),
      60000
    );

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function taiDanhSach() {
      setDangTai(true);
      setLoi("");

      try {
        const [lichData, hoSoData] = await Promise.all([
          api("/lich-phong-van", {
            signal: controller.signal,
          }),
          api("/ho-so-ung-tuyen/cua-toi", {
            signal: controller.signal,
          }),
        ]);

        if (!Array.isArray(lichData) || !Array.isArray(hoSoData)) {
          throw new Error("Dữ liệu lịch phỏng vấn không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDanhSach(lichData);
          setHoSo(hoSoData);
          setHienTai(Date.now());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được lịch phỏng vấn.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiDanhSach();

    return () => controller.abort();
  }, [lanTai]);

  const tenViTri = new Map(
    hoSo.map((item) => [
      String(item.idHoSoUngTuyen),
      item.tieuDeTin,
    ])
  );

  const danhSachHienThi = danhSach
    .filter((item) => {
      const ten = tenViTri.get(String(item.idHoSoUngTuyen)) || "";
      const dungTen = ten
        .toLocaleLowerCase("vi-VN")
        .includes(tuKhoa.trim().toLocaleLowerCase("vi-VN"));

      return dungTen && (
        !trangThai || item.trangThai === trangThai
      );
    })
    .sort((a, b) => {
      const batDauA = docNgay(a.thoiGianBatDau)?.getTime() || 0;
      const batDauB = docNgay(b.thoiGianBatDau)?.getTime() || 0;

      const conLichA = a.trangThai === "DA_LEN_LICH"
        && (docNgay(a.thoiGianKetThuc)?.getTime() || 0) > hienTai;

      const conLichB = b.trangThai === "DA_LEN_LICH"
        && (docNgay(b.thoiGianKetThuc)?.getTime() || 0) > hienTai;

      if (conLichA !== conLichB) return conLichA ? -1 : 1;

      return conLichA
        ? batDauA - batDauB
        : batDauB - batDauA;
    });

  const pt = usePhanTrang(danhSachHienThi, 10);

  const soSapToi = danhSach.filter((item) => (
    item.trangThai === "DA_LEN_LICH"
    && (docNgay(item.thoiGianBatDau)?.getTime() || 0) > hienTai
  )).length;

  const soHoanThanh = danhSach.filter(
    (item) => item.trangThai === "HOAN_THANH"
  ).length;

  const soDaHuy = danhSach.filter(
    (item) => item.trangThai === "DA_HUY"
  ).length;

  return (
    <section className="ut-page pv-page">
      <header className="ut-heading">
        <div>
          <h1>Lịch phỏng vấn của tôi</h1>
          <p>Theo dõi lịch hẹn và chuẩn bị cho buổi phỏng vấn.</p>
        </div>

        <button
          type="button"
          className="ut-button"
          disabled={dangTai}
          onClick={() => setLanTai((value) => value + 1)}
        >
          <RefreshCw size={16} />
          {dangTai ? "Đang tải..." : "Làm mới"}
        </button>
      </header>

      {!dangTai && !loi && (
        <div className="pv-summary">
          {[
            [CalendarDays, "Sắp tới", soSapToi],
            [CalendarCheck2, "Hoàn thành", soHoanThanh],
            [CalendarX2, "Đã hủy", soDaHuy],
          ].map(([Icon, nhan, so]) => (
            <div key={nhan}>
              <span className="pv-summary-icon">
                <Icon size={20} />
              </span>
              <span className="pv-summary-text">
                <span>{nhan}</span>
                <strong>{so}</strong>
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="ut-panel">
        <div className="ut-toolbar">
          <label className="ut-search">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Tìm vị trí phỏng vấn"
              placeholder="Tìm vị trí phỏng vấn..."
              value={tuKhoa}
              onChange={(event) => {
                setTuKhoa(event.target.value);
                pt.setTrang(0);
              }}
            />
          </label>

          <select
            className="ut-select"
            aria-label="Lọc trạng thái lịch"
            value={trangThai}
            onChange={(event) => {
              setTrangThai(event.target.value);
              pt.setTrang(0);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(TRANG_THAI).map(([ma, ten]) => (
              <option key={ma} value={ma}>{ten}</option>
            ))}
          </select>
        </div>

        {dangTai ? (
          <div className="ut-empty">Đang tải lịch phỏng vấn...</div>
        ) : loi ? (
          <div className="pv-error">
            <div className="ut-alert ut-error" role="alert">
              {loi}
            </div>
            <button
              className="ut-button"
              type="button"
              onClick={() => setLanTai((value) => value + 1)}
            >
              Thử lại
            </button>
          </div>
        ) : danhSachHienThi.length === 0 ? (
          <div className="ut-empty">
            <div className="ut-empty-icon">
              <CalendarDays size={28} />
            </div>
            <h2>
              {danhSach.length === 0
                ? "Bạn chưa có lịch phỏng vấn"
                : "Không có lịch phù hợp"}
            </h2>
            <p>
              {danhSach.length === 0
                ? "Lịch hẹn sẽ xuất hiện khi nhà tuyển dụng đặt lịch cho bạn."
                : "Thử thay đổi từ khóa hoặc trạng thái."}
            </p>
            <Link
              className="ut-button ut-primary"
              to="/ung-vien/ung-tuyen"
            >
              Xem hồ sơ ứng tuyển
            </Link>
          </div>
        ) : (
          <>
          <div className="pv-list">
            {pt.phanTu.map((item) => (
              <TheLich
                key={item.idLichPhongVan}
                item={item}
                tenViTri={tenViTri.get(
                  String(item.idHoSoUngTuyen)
                )}
                hienTai={hienTai}
              />
            ))}
          </div>
          <PhanTrang {...pt} donVi="lịch hẹn" />
          </>
        )}
      </div>
    </section>
  );
}

function TheLich({ item, tenViTri, hienTai }) {
  const batDau = docNgay(item.thoiGianBatDau);
  const ketThuc = docNgay(item.thoiGianKetThuc);
  const trucTuyen = item.hinhThuc === "TRUC_TUYEN";
  const linkHop = linkHopHopLe(item.duongDanCuocHop);

  const daQuaGio = ketThuc && ketThuc.getTime() <= hienTai;

  const dangDienRa = item.trangThai === "DA_LEN_LICH"
    && batDau && ketThuc
    && batDau.getTime() <= hienTai
    && ketThuc.getTime() > hienTai;

  const coTheMoLink = trucTuyen
    && linkHop
    && item.trangThai === "DA_LEN_LICH"
    && ketThuc
    && !daQuaGio;

  const khacNgay = batDau && ketThuc
    && batDau.toDateString() !== ketThuc.toDateString();

  return (
    <article className={`pv-card pv-card-${item.trangThai}`}>
      <div className="pv-date">
        <span>
          {batDau ? `THÁNG ${batDau.getMonth() + 1}` : "—"}
        </span>
        <strong>{batDau?.getDate() || "—"}</strong>
        <small>{batDau?.getFullYear() || ""}</small>
      </div>

      <div className="pv-content">
        <div className="pv-card-heading">
          <div>
            <h2>
              {tenViTri || `Hồ sơ #${item.idHoSoUngTuyen}`}
            </h2>
            <p>
              Vòng {item.soVong} · Lịch #{item.idLichPhongVan}
            </p>
          </div>

          <span className={`pv-status pv-status-${item.trangThai}`}>
            {TRANG_THAI[item.trangThai] || item.trangThai}
          </span>
        </div>

        <div className="pv-meta">
          <span>
            <CalendarDays size={16} />
            {hienNgay(item.thoiGianBatDau)}
          </span>
          <span>
            <Clock3 size={16} />
            {hienGio(item.thoiGianBatDau)} –{" "}
            {hienGio(item.thoiGianKetThuc)}
            {khacNgay && ` (${hienNgay(item.thoiGianKetThuc)})`}
          </span>
          <span>
            {trucTuyen
              ? <Video size={16} />
              : <MapPin size={16} />}
            {trucTuyen ? "Trực tuyến" : "Trực tiếp"}
          </span>
        </div>

        {!trucTuyen && (
          <div className="pv-location">
            <MapPin size={16} />
            <span>{item.diaDiem || "Chưa có địa điểm."}</span>
          </div>
        )}

        {item.huongDan && (
          <div className="pv-instructions">
            <strong>Hướng dẫn phỏng vấn</strong>
            <p>{item.huongDan}</p>
          </div>
        )}

        {dangDienRa && (
          <p className="pv-time-note">Buổi phỏng vấn đang trong giờ hẹn.</p>
        )}

        {item.trangThai === "DA_LEN_LICH" && daQuaGio && (
          <p className="pv-time-note">
            Đã qua giờ hẹn. Trạng thái chờ nhà tuyển dụng cập nhật.
          </p>
        )}

        {trucTuyen && !linkHop && (
          <p className="pv-time-note">
            Chưa có đường dẫn cuộc họp hợp lệ.
          </p>
        )}

        <div className="pv-actions">
          <Link
            className="ut-button ut-small"
            to="/ung-vien/ung-tuyen"
          >
            <FileText size={15} />
            Hồ sơ ứng tuyển
          </Link>

          {coTheMoLink && (
            <a
              className="ut-button ut-primary ut-small"
              href={linkHop}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={15} />
              Mở cuộc họp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}