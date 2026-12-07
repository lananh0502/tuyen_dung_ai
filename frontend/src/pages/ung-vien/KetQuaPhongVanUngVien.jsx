import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  MessageSquareText,
  RefreshCw,
  Send,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { dateTime } from "../../utils/format";
import usePhanTrang from "../../utils/usePhanTrang";
import PhanTrang from "../../components/common/PhanTrang";
import "./UngTuyen.css";
import "./KetQuaUngVien.css";

const KET_LUAN = {
  DAT: "Đạt",
  KHONG_DAT: "Không đạt",
  CAN_CAN_NHAC: "Cần cân nhắc",
};

function ngayGio(value) {
  return value ? dateTime(value) : "—";
}

export default function KetQuaPhongVanUngVien() {
  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [lanTai, setLanTai] = useState(0);
  const [idHoSo, setIdHoSo] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function taiKetQua() {
      setDangTai(true);
      setLoi("");

      try {
        const data = await api("/danh-gia-phong-van/cua-toi", {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Dữ liệu kết quả phỏng vấn không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setDanhSach(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được kết quả phỏng vấn.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setDangTai(false);
        }
      }
    }

    taiKetQua();

    return () => controller.abort();
  }, [lanTai]);

  const cacHoSo = [
    ...new Map(
      danhSach.map((item) => [
        String(item.idHoSoUngTuyen),
        {
          id: String(item.idHoSoUngTuyen),
          tieuDe: item.tieuDeTin,
        },
      ])
    ).values(),
  ];

  const ketQuaHienThi = danhSach.filter(
    (item) =>
      !idHoSo || String(item.idHoSoUngTuyen) === idHoSo
  );

  const pt = usePhanTrang(ketQuaHienThi, 10);
  const soDat = danhSach.filter((item) => item.ketLuan === "DAT").length;

  return (
    <section className="ut-page kquv-page">
      <header className="ut-heading">
        <div>
          <h1>Kết quả phỏng vấn</h1>
          <p>Xem kết quả và lời nhắn đã được nhà tuyển dụng công bố.</p>
        </div>

        <button
          type="button"
          className="ut-button"
          disabled={dangTai}
          onClick={() => setLanTai((cu) => cu + 1)}
        >
          <RefreshCw size={16} />
          {dangTai ? "Đang tải..." : "Làm mới"}
        </button>
      </header>

      {loi && (
        <div className="ut-alert ut-error" role="alert">
          {loi}
        </div>
      )}

      {dangTai ? (
        <div className="ut-panel">
          <div className="ut-empty">Đang tải kết quả phỏng vấn...</div>
        </div>
      ) : !loi ? (
        <>
          <div className="kquv-summary">
            <div>
              <span className="kquv-summary-icon">
                <ClipboardCheck size={20} />
              </span>
              <span>
                <small>Kết quả đã công bố</small>
                <strong>{danhSach.length}</strong>
              </span>
            </div>
            <div>
              <span className="kquv-summary-icon kquv-ok">
                <CheckCircle2 size={20} />
              </span>
              <span>
                <small>Kết quả đạt</small>
                <strong>{soDat}</strong>
              </span>
            </div>
            <div>
              <span className="kquv-summary-icon kquv-neutral">
                <Send size={20} />
              </span>
              <span>
                <small>Hồ sơ có kết quả</small>
                <strong>{cacHoSo.length}</strong>
              </span>
            </div>
          </div>

          <div className="ut-panel">
            {danhSach.length > 0 && (
              <div className="ut-toolbar">
                <label className="kquv-filter">
                  <span>Hồ sơ ứng tuyển</span>
                  <select
                    className="ut-select"
                    value={idHoSo}
                    onChange={(event) => {
                      setIdHoSo(event.target.value);
                      pt.setTrang(0);
                    }}
                  >
                    <option value="">Tất cả hồ sơ</option>

                    {cacHoSo.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.tieuDe || "Tin tuyển dụng"}
                        {" · Hồ sơ #"}
                        {item.id}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {danhSach.length === 0 ? (
              <div className="ut-empty">
                <div className="ut-empty-icon">
                  <ClipboardCheck size={28} />
                </div>
                <h2>Chưa có kết quả được công bố</h2>
                <p>
                  Kết quả sẽ xuất hiện tại đây khi nhà tuyển dụng công bố
                  sau buổi phỏng vấn.
                </p>
                <Link
                  className="ut-button ut-primary"
                  to="/ung-vien/lich-phong-van"
                >
                  <CalendarDays size={16} />
                  Xem lịch phỏng vấn
                </Link>
              </div>
            ) : ketQuaHienThi.length === 0 ? (
              <div className="ut-empty">
                <p>Không có kết quả phù hợp với hồ sơ đang chọn.</p>
              </div>
            ) : (
              <>
                <div className="kquv-list">
                  {pt.phanTu.map((item) => (
                    <article
                      className={`kquv-card kquv-card-${item.ketLuan}`}
                      key={item.idDanhGiaPhongVan}
                    >
                      <div className="kquv-card-head">
                        <div>
                          <h2>{item.tieuDeTin || "Kết quả phỏng vấn"}</h2>
                          <p>
                            Hồ sơ #{item.idHoSoUngTuyen} · Vòng {item.soVong}
                          </p>
                        </div>

                        <span className={`kquv-badge kquv-badge-${item.ketLuan}`}>
                          {KET_LUAN[item.ketLuan] || item.ketLuan}
                        </span>
                      </div>

                      <div className="kquv-meta">
                        <span>
                          <Clock3 size={15} />
                          Phỏng vấn: {ngayGio(item.thoiGianPhongVan)}
                        </span>
                        <span>
                          <CalendarDays size={15} />
                          Công bố: {ngayGio(item.ngayCongBo)}
                        </span>
                      </div>

                      <div className="kquv-message">
                        <h3>
                          <MessageSquareText size={15} />
                          Lời nhắn từ nhà tuyển dụng
                        </h3>
                        <p>{item.loiNhanUngVien}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <PhanTrang {...pt} donVi="kết quả" />
              </>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
