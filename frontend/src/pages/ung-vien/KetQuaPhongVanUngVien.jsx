import { useEffect, useState } from "react";
import { ClipboardCheck, RefreshCw } from "lucide-react";
import { api } from "../../services/apiClient";

import "../nhan-vien/KetQuaPhongVan.css";

const KET_LUAN = {
  DAT: "Đạt",
  KHONG_DAT: "Không đạt",
  CAN_CAN_NHAC: "Cần cân nhắc",
};

function ngayGio(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN");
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

  return (
    <div className="kqpv-page">
      <div className="kqpv-heading">
        <div>
          <h1>Kết quả phỏng vấn</h1>
          <p>Xem kết quả và lời nhắn đã được nhà tuyển dụng công bố.</p>
        </div>

        <button
          type="button"
          className="kqpv-btn kqpv-outline"
          disabled={dangTai}
          onClick={() => setLanTai((cu) => cu + 1)}
        >
          <RefreshCw size={17} />
          Làm mới
        </button>
      </div>

      {loi && (
        <p className="kqpv-error" role="alert">
          {loi}
        </p>
      )}

      {dangTai ? (
        <section className="kqpv-panel">
          <p className="kqpv-note">Đang tải kết quả phỏng vấn...</p>
        </section>
      ) : !loi ? (
        <>
          <section className="kqpv-panel">
            <div className="kqpv-candidate-summary">
              <div className="kqpv-candidate-icon">
                <ClipboardCheck size={25} />
              </div>

              <div>
                <strong>{danhSach.length}</strong>
                <p className="kqpv-note">Kết quả đã được công bố</p>
              </div>
            </div>

            {danhSach.length > 0 && (
              <label className="kqpv-field kqpv-candidate-filter">
                Hồ sơ ứng tuyển
                <select
                  value={idHoSo}
                  onChange={(event) => setIdHoSo(event.target.value)}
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
            )}
          </section>

          {danhSach.length === 0 ? (
            <section className="kqpv-panel">
              <h2>Chưa có kết quả được công bố</h2>
              <p className="kqpv-note">
                Kết quả sẽ xuất hiện tại đây khi nhà tuyển dụng công bố
                sau buổi phỏng vấn.
              </p>
            </section>
          ) : ketQuaHienThi.length === 0 ? (
            <section className="kqpv-panel">
              <p className="kqpv-note">
                Không có kết quả phù hợp với hồ sơ đang chọn.
              </p>
            </section>
          ) : (
            <div className="kqpv-candidate-list">
              {ketQuaHienThi.map((item) => (
                <article
                  className="kqpv-panel"
                  key={item.idDanhGiaPhongVan}
                >
                  <div className="kqpv-row">
                    <div className="kqpv-candidate-title">
                      <ClipboardCheck size={21} />
                      <h2>{item.tieuDeTin || "Kết quả phỏng vấn"}</h2>
                    </div>

                    <span className={`kqpv-badge ${item.ketLuan}`}>
                      {KET_LUAN[item.ketLuan] || item.ketLuan}
                    </span>
                  </div>

                  <dl className="kqpv-info">
                    <div>
                      <dt>Hồ sơ ứng tuyển</dt>
                      <dd>#{item.idHoSoUngTuyen}</dd>
                    </div>

                    <div>
                      <dt>Vòng phỏng vấn</dt>
                      <dd>Vòng {item.soVong}</dd>
                    </div>

                    <div>
                      <dt>Thời gian phỏng vấn</dt>
                      <dd>{ngayGio(item.thoiGianPhongVan)}</dd>
                    </div>

                    <div>
                      <dt>Ngày công bố</dt>
                      <dd>{ngayGio(item.ngayCongBo)}</dd>
                    </div>
                  </dl>

                  <div className="kqpv-candidate-message">
                    <h3>Lời nhắn từ nhà tuyển dụng</h3>
                    <p className="kqpv-comment">
                      {item.loiNhanUngVien}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}