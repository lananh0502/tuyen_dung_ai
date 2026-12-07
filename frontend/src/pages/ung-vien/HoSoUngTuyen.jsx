import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ChevronDown,
  ChevronRight,
  FileText,
  X,
  AlertTriangle,
  RefreshCw,
  FolderOpen,
  Hourglass,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { ngay } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import "./UngTuyen.css";

const TRANG_THAI = {
  DA_NOP: "Đã nộp",
  SANG_LOC: "Sàng lọc",
  PHONG_VAN: "Phỏng vấn",
  DE_NGHI_TUYEN: "Đề nghị tuyển",
  TRUNG_TUYEN: "Trúng tuyển",
  TU_CHOI: "Từ chối",
  DA_RUT: "Đã rút",
};

export default function HoSoUngTuyen() {
  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const [trangThai, setTrangThai] = useState("");
  const [idMo, setIdMo] = useState(null);
  const [hoSoRut, setHoSoRut] = useState(null);
  const [dangRut, setDangRut] = useState(false);
  const [loiRut, setLoiRut] = useState("");
  const [lanTai, setLanTai] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function tai() {
      setDangTai(true);
      setLoi("");

      try {
        const data = await api("/ho-so-ung-tuyen/cua-toi", {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Dữ liệu hồ sơ không hợp lệ.");
        }

        if (!controller.signal.aborted) setDanhSach(data);
      } catch (error) {
        if (!controller.signal.aborted) setLoi(error.message);
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    tai();
    return () => controller.abort();
  }, [lanTai]);

  useEffect(() => {
    if (!hoSoRut) return;

    function esc(event) {
      if (event.key === "Escape" && !dangRut) setHoSoRut(null);
    }

    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [hoSoRut, dangRut]);

  async function xacNhanRut() {
    if (!hoSoRut || dangRut) return;

    setDangRut(true);
    setLoiRut("");

    try {
      await api(`/ho-so-ung-tuyen/${hoSoRut.idHoSoUngTuyen}/rut`, {
        method: "PATCH",
      });

      setThongBao("Rút hồ sơ ứng tuyển thành công.");
      setHoSoRut(null);
      setLanTai((value) => value + 1);
    } catch (error) {
      setLoiRut(error.message || "Không rút được hồ sơ.");
    } finally {
      setDangRut(false);
    }
  }

  const hienThi = danhSach.filter((item) => {
    const dungTen = (item.tieuDeTin || "")
      .toLocaleLowerCase("vi-VN")
      .includes(tuKhoa.trim().toLocaleLowerCase("vi-VN"));

    return dungTen && (!trangThai || item.trangThai === trangThai);
  });

  const pt = usePhanTrang(hienThi, 10);

  return (
    <section className="ut-page">
      <header className="ut-heading">
        <div>
          <h1>Hồ sơ ứng tuyển của tôi</h1>
          <p>Theo dõi trạng thái các vị trí bạn đã ứng tuyển.</p>
        </div>

        <Link className="ut-button ut-primary" to="/viec-lam">
          <Search size={16} />
          Tìm việc làm
        </Link>
      </header>

      {thongBao && (
        <div className="ut-alert ut-success" role="status">
          {thongBao}
        </div>
      )}

      {!dangTai && !loi && danhSach.length > 0 && (
        <div className="ut-summary">
          {[
            [FolderOpen, "Tổng hồ sơ", danhSach.length, ""],
            [
              Hourglass,
              "Đang xử lý",
              danhSach.filter((h) =>
                ["DA_NOP", "SANG_LOC", "DE_NGHI_TUYEN"].includes(h.trangThai),
              ).length,
              "amber",
            ],
            [
              CalendarDays,
              "Đang phỏng vấn",
              danhSach.filter((h) => h.trangThai === "PHONG_VAN").length,
              "blue",
            ],
            [
              CheckCircle2,
              "Trúng tuyển",
              danhSach.filter((h) => h.trangThai === "TRUNG_TUYEN").length,
              "green",
            ],
          ].map(([Icon, nhan, so, mau]) => (
            <div key={nhan}>
              <span className={`ut-summary-icon ${mau && `ut-tone-${mau}`}`}>
                <Icon size={20} />
              </span>
              <span>
                <small>{nhan}</small>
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
              aria-label="Tìm vị trí ứng tuyển"
              placeholder="Tìm vị trí ứng tuyển..."
              value={tuKhoa}
              onChange={(event) => {
                setTuKhoa(event.target.value);
                pt.setTrang(0);
              }}
            />
          </label>

          <select
            className="ut-select"
            aria-label="Lọc trạng thái hồ sơ"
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

          <button
            className="ut-button"
            type="button"
            disabled={dangTai || dangRut}
            onClick={() => setLanTai((value) => value + 1)}
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>

        {loi && (
          <div className="ut-alert ut-error" role="alert">{loi}</div>
        )}

        {dangTai ? (
          <div className="ut-empty">Đang tải hồ sơ...</div>
        ) : loi ? (
          <div className="ut-empty">
            Bấm “Làm mới” để tải lại danh sách.
          </div>
        ) : hienThi.length === 0 ? (
          <div className="ut-empty">
            <div className="ut-empty-icon"><FileText size={28} /></div>
            <h2>
              {danhSach.length === 0
                ? "Bạn chưa ứng tuyển vị trí nào"
                : "Không có hồ sơ phù hợp"}
            </h2>
            <p>
              {danhSach.length === 0
                ? "Khám phá các vị trí đang tuyển và gửi CV của bạn."
                : "Thử thay đổi từ khóa hoặc trạng thái."}
            </p>
            <Link className="ut-button ut-primary" to="/viec-lam">
              Xem tin tuyển dụng
            </Link>
          </div>
        ) : (
          <>
            <div className="ut-table-scroll">
              <table className="ut-table">
                <thead>
                  <tr>
                    <th>Vị trí</th>
                    <th>Ngày nộp</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {pt.phanTu.map((item) => (
                    <DongHoSo
                      key={item.idHoSoUngTuyen}
                      item={item}
                      dangMo={idMo === item.idHoSoUngTuyen}
                      onMo={() => setIdMo(
                        idMo === item.idHoSoUngTuyen
                          ? null
                          : item.idHoSoUngTuyen
                      )}
                      onRut={() => {
                        setLoiRut("");
                        setHoSoRut(item);
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="ut-table-footer">
              {pt.soTrang > 1 ? (
                <PhanTrang {...pt} donVi="hồ sơ" />
              ) : (
                <span>
                  Hiển thị {hienThi.length} / {danhSach.length} hồ sơ
                </span>
              )}
            </footer>
          </>
        )}
      </div>

      {hoSoRut && (
        <div
          className="ut-modal-backdrop"
          onClick={() => {
            if (!dangRut) setHoSoRut(null);
          }}
        >
          <section
            className="ut-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ut-rut-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="ut-modal-close"
              type="button"
              aria-label="Đóng"
              disabled={dangRut}
              onClick={() => setHoSoRut(null)}
            >
              <X size={20} />
            </button>

            <div className="ut-modal-title">
              <AlertTriangle size={24} />
              <h2 id="ut-rut-title">Rút hồ sơ ứng tuyển?</h2>
            </div>

            <p>
              Bạn có chắc muốn rút hồ sơ ứng tuyển vị trí{" "}
              <strong>{hoSoRut.tieuDeTin}</strong>?
            </p>
            <p>Hồ sơ sẽ chuyển sang trạng thái “Đã rút”.</p>

            {loiRut && (
              <div className="ut-alert ut-error" role="alert">
                {loiRut}
              </div>
            )}

            <div className="ut-modal-actions">
              <button
                className="ut-button"
                type="button"
                autoFocus
                disabled={dangRut}
                onClick={() => setHoSoRut(null)}
              >
                Hủy
              </button>
              <button
                className="ut-button ut-danger"
                type="button"
                disabled={dangRut}
                onClick={xacNhanRut}
              >
                {dangRut ? "Đang rút..." : "Xác nhận rút"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

function DongHoSo({ item, dangMo, onMo, onRut }) {
  const coTheRut = ["DA_NOP", "SANG_LOC"].includes(item.trangThai);

  return (
    <>
      <tr className={dangMo ? "ut-row-open" : ""}>
        <td>
          <button
            className="ut-job"
            type="button"
            aria-expanded={dangMo}
            onClick={onMo}
          >
            {dangMo
              ? <ChevronDown size={17} />
              : <ChevronRight size={17} />}

            <span>
              <strong>{item.tieuDeTin}</strong>
              <small>Hồ sơ #{item.idHoSoUngTuyen}</small>
            </span>
          </button>
        </td>

        <td>{ngay(item.ngayNop)}</td>

        <td>
          <span className={`ut-status ut-status-${item.trangThai}`}>
            <span />
            {TRANG_THAI[item.trangThai] || item.trangThai}
          </span>
        </td>

        <td>
          <div className="ut-row-actions">
            <button
              className="ut-button ut-small ut-blue"
              type="button"
              onClick={onMo}
            >
              <FileText size={14} />
              {dangMo ? "Thu gọn" : "Xem hồ sơ"}
            </button>

            {coTheRut && (
              <button
                className="ut-button ut-small ut-red"
                type="button"
                onClick={onRut}
              >
                <X size={14} />
                Rút hồ sơ
              </button>
            )}
          </div>
        </td>
      </tr>

      {dangMo && (
        <tr className="ut-expanded-row">
          <td colSpan={4}>
            <div className="ut-expanded-grid">
              <section className="ut-detail-box">
                <h3>Thông tin ứng tuyển</h3>
                <dl>
                  <dt>Vị trí</dt>
                  <dd>{item.tieuDeTin}</dd>
                  <dt>Ngày nộp</dt>
                  <dd>{ngay(item.ngayNop)}</dd>
                  <dt>CV đã nộp</dt>
                  <dd>
                    <FileText size={15} />
                    CV #{item.idCv}
                  </dd>
                </dl>

                <Link to={`/tin/${item.idTinTuyenDung}`}>
                  Xem tin tuyển dụng →
                </Link>
              </section>

              <section className="ut-detail-box">
                <h3>Nội dung hồ sơ</h3>
                <div className="ut-current-status">
                  <span className={`ut-status ut-status-${item.trangThai}`}>
                    <span />
                    {TRANG_THAI[item.trangThai] || item.trangThai}
                  </span>
                </div>
                <h4>Thư giới thiệu</h4>
                <p className="ut-letter">
                  {item.thuGioiThieu || "Bạn chưa gửi thư giới thiệu."}
                </p>
              </section>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}