import { useEffect, useRef, useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { api } from "../../services/apiClient";
import "./DanhGiaAiHoSo.css";

const TEN_TRANG_THAI = {
  CHO_XU_LY: "Chờ xử lý",
  DANG_XU_LY: "Đang xử lý",
  HOAN_THANH: "Hoàn thành",
  THAT_BAI: "Thất bại",
};

function ngayGio(value) {
  if (!value) return "—";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN");
}

export default function DanhGiaAiHoSo({ idHoSo }) {
  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [loi, setLoi] = useState("");
  const [loiThaoTac, setLoiThaoTac] = useState("");
  const [lanTai, setLanTai] = useState(0);

  // Chan bam lien tiep truoc khi React cap nhat giao dien.
  const khoaThaoTac = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function taiKetQua() {
      setDangTai(true);
      setLoi("");

      try {
        const data = await api(
          `/ho-so-ung-tuyen/${idHoSo}/danh-gia-ai`,
          { signal: controller.signal }
        );

        if (!Array.isArray(data)) {
          throw new Error("Dữ liệu đánh giá AI không hợp lệ.");
        }

        // Hien thi yeu cau moi nhat truoc.
        setDanhSach(
          [...data].sort(
            (a, b) => Number(b.idDanhGiaAi) - Number(a.idDanhGiaAi)
          )
        );
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoi(error.message || "Không tải được kết quả AI.");
        }
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    taiKetQua();
    return () => controller.abort();
  }, [idHoSo, lanTai]);

  const coYeuCauDangChay = danhSach.some(
    (item) => item.trangThai === "DANG_XU_LY"
  );

  const yeuCauCho = danhSach.find(
    (item) => item.trangThai === "CHO_XU_LY"
  );

  // Neu backend van dang xu ly, tu tai lai sau 5 giay.
  useEffect(() => {
    if (!coYeuCauDangChay || dangXuLy || dangTai || loi) return;

    const timer = window.setTimeout(
      () => setLanTai((value) => value + 1),
      5000
    );

    return () => window.clearTimeout(timer);
  }, [coYeuCauDangChay, dangXuLy, dangTai, loi, danhSach]);

  async function danhGia() {
    if (
      khoaThaoTac.current ||
      dangTai ||
      loi ||
      coYeuCauDangChay
    ) {
      return;
    }

    khoaThaoTac.current = true;
    setDangXuLy(true);
    setLoiThaoTac("");

    let idDanhGia = yeuCauCho?.idDanhGiaAi;

    try {
      // Neu da co yeu cau cho, xu ly yeu cau do.
      // Neu chua co, tao yeu cau moi.
      if (!idDanhGia) {
        const yeuCau = await api("/danh-gia-ai", {
          method: "POST",
          body: {
            idHoSoUngTuyen: Number(idHoSo),
          },
        });

        idDanhGia = yeuCau?.idDanhGiaAi;

        if (!idDanhGia) {
          throw new Error("API tạo yêu cầu chưa trả idDanhGiaAi.");
        }

        setDanhSach((hienTai) => [
          {
            ...yeuCau,
            idHoSoUngTuyen: Number(idHoSo),
            trangThai: yeuCau.trangThai || "CHO_XU_LY",
          },
          ...hienTai,
        ]);
      }

      const ketQua = await api(
        `/danh-gia-ai/${idDanhGia}/xu-ly`,
        { method: "POST" }
      );

      if (!ketQua?.idDanhGiaAi) {
        throw new Error("API xử lý chưa trả kết quả đánh giá hợp lệ.");
      }

      setDanhSach((hienTai) => [
        ketQua,
        ...hienTai.filter(
          (item) => item.idDanhGiaAi !== ketQua.idDanhGiaAi
        ),
      ]);
    } catch (error) {
      setLoiThaoTac(
        `${error.message || "Không xử lý được đánh giá AI."} ${
          idDanhGia
            ? `Yêu cầu #${idDanhGia} đã được tạo. Kiểm tra trạng thái bên dưới trước khi thử lại.`
            : "Bấm Làm mới để kiểm tra yêu cầu đã được lưu hay chưa."
        }`
      );
    } finally {
      khoaThaoTac.current = false;
      setDangXuLy(false);
      setLanTai((value) => value + 1);
    }
  }

  return (
    <section className="hrai-section">
      <div className="hrai-heading">
        <h3>
          <Sparkles size={17} />
          Đánh giá bằng AI
        </h3>

        <button
          type="button"
          className="hrai-refresh"
          title="Làm mới kết quả AI"
          aria-label="Làm mới kết quả AI"
          disabled={dangTai || dangXuLy}
          onClick={() => setLanTai((value) => value + 1)}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <p className="hrai-note">
        AI đối chiếu nội dung CV với tin tuyển dụng đã lưu khi ứng tuyển.
        Kết quả dùng để tham khảo; HR quyết định việc tuyển dụng.
      </p>

      {loi && <p className="hrai-error" role="alert">{loi}</p>}

      {loiThaoTac && (
        <p className="hrai-error" role="alert">{loiThaoTac}</p>
      )}

      <button
        type="button"
        className="hrai-start"
        disabled={
          dangTai || dangXuLy || Boolean(loi) || coYeuCauDangChay
        }
        onClick={danhGia}
      >
        <Sparkles size={17} />
        {dangXuLy || coYeuCauDangChay
          ? "AI đang xử lý..."
          : yeuCauCho
            ? "Xử lý yêu cầu đang chờ"
            : danhSach.length > 0
              ? "Tạo đánh giá mới"
              : "Đánh giá bằng AI"}
      </button>

      {dangXuLy && (
        <p className="hrai-note" role="status">
          Đang chờ kết quả từ AI, vui lòng đợi.
        </p>
      )}

      {dangTai && <p className="hrai-note">Đang tải kết quả...</p>}

      {!dangTai && !loi && danhSach.length === 0 && (
        <p className="hrai-note">Hồ sơ chưa có đánh giá AI.</p>
      )}

      <div className="hrai-results">
        {danhSach.map((item) => {
          const diem = Number(item.diemPhuHop);
          const coDiem =
            item.diemPhuHop !== null &&
            item.diemPhuHop !== undefined &&
            Number.isFinite(diem) &&
            diem >= 0 &&
            diem <= 100;

          return (
            <article className="hrai-result" key={item.idDanhGiaAi}>
              <div className="hrai-result-heading">
                <strong>Đánh giá #{item.idDanhGiaAi}</strong>
                <span className={`hrai-status hrai-${item.trangThai}`}>
                  {TEN_TRANG_THAI[item.trangThai] || item.trangThai}
                </span>
              </div>

              {item.trangThai === "HOAN_THANH" && (
                <>
                  <div className="hrai-score">
                    <strong>{coDiem ? diem.toFixed(2) : "—"}</strong>
                    <span>/ 100</span>
                    <small>Mức độ phù hợp tham khảo</small>
                  </div>

                  <div className="hrai-text">
                    <h4>Điểm phù hợp</h4>
                    <p>
                      {item.diemPhuHopChiTiet ||
                        "Chưa có nhận xét chi tiết."}
                    </p>
                  </div>

                  <div className="hrai-text">
                    <h4>Điểm còn thiếu</h4>
                    <p>
                      {item.diemConThieu ||
                        "Chưa có thông tin về điểm còn thiếu."}
                    </p>
                  </div>

                  <small className="hrai-date">
                    Hoàn thành: {ngayGio(item.ngayHoanThanh)}
                  </small>
                </>
              )}

              {item.trangThai === "CHO_XU_LY" && (
                <p className="hrai-note">
                  Yêu cầu đã lưu, chưa được xử lý.
                </p>
              )}

              {item.trangThai === "DANG_XU_LY" && (
                <p className="hrai-note">
                  AI đang phân tích. Kết quả sẽ được tải lại tự động.
                </p>
              )}

              {item.trangThai === "THAT_BAI" && (
                <p className="hrai-error">
                  {item.thongBaoLoi || "Đánh giá AI thất bại."}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}