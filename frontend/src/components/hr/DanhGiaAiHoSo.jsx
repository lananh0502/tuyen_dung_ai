import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  RefreshCw,
  CircleCheck,
  CircleAlert,
  Info,
  LoaderCircle,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { dateTime } from "../../utils/format";
import { TheTrangThai } from "./HrChung";
import "./DanhGiaAiHoSo.css";

const TEN_TRANG_THAI = {
  CHO_XU_LY: "Chờ xử lý",
  DANG_XU_LY: "Đang xử lý",
  HOAN_THANH: "Hoàn thành",
  THAT_BAI: "Thất bại",
};

// Tach doan nhan xet cua AI thanh tung y de hien thi dang danh sach.
function tachY(text) {
  return String(text || "")
    .split(/(?<=[.;])\s+|\n+/)
    .map((y) => y.trim().replace(/^[-•*]\s*/, "").replace(/[.;]$/, ""))
    .filter(Boolean)
    .map((y) => y[0].toLocaleUpperCase("vi-VN") + y.slice(1));
}

// Dai mau theo diem: chi de doc nhanh, khong thay doi ket qua.
function mucDiem(diem) {
  if (diem >= 75) return { mau: "cao", ten: "Phù hợp cao" };
  if (diem >= 50) return { mau: "vua", ten: "Phù hợp một phần" };
  return { mau: "thap", ten: "Phù hợp thấp" };
}

const dinhDangDiem = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 2,
});

function VongDiem({ diem }) {
  const r = 34;
  const chuVi = 2 * Math.PI * r;
  return (
    <svg className="hrai-ring" viewBox="0 0 84 84" aria-hidden="true">
      <circle cx="42" cy="42" r={r} className="hrai-ring-track" />
      <circle
        cx="42"
        cy="42"
        r={r}
        className="hrai-ring-value"
        strokeDasharray={`${(diem / 100) * chuVi} ${chuVi}`}
        transform="rotate(-90 42 42)"
      />
    </svg>
  );
}

function DanhSachY({ text, macDinh, loai }) {
  const cacY = tachY(text);
  if (cacY.length === 0) return <p className="hrai-empty-text">{macDinh}</p>;
  const Icon = loai === "tot" ? CircleCheck : CircleAlert;
  return (
    <ul className={`hrai-points hrai-points-${loai}`}>
      {cacY.map((y, index) => (
        <li key={index}>
          <Icon size={15} />
          <span>{y}</span>
        </li>
      ))}
    </ul>
  );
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
        <span className="hrai-mark">
          <Sparkles size={17} />
        </span>
        <div>
          <h3>Đánh giá CV bằng AI</h3>
          <p>Đối chiếu CV với tin tuyển dụng đã lưu khi ứng tuyển</p>
        </div>

        <button
          type="button"
          className="hrai-refresh"
          title="Làm mới kết quả AI"
          aria-label="Làm mới kết quả AI"
          disabled={dangTai || dangXuLy}
          onClick={() => setLanTai((value) => value + 1)}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {loi && <p className="hrai-error" role="alert">{loi}</p>}

      {loiThaoTac && (
        <p className="hrai-error" role="alert">{loiThaoTac}</p>
      )}

      {dangTai && danhSach.length === 0 && (
        <p className="hrai-note">Đang tải kết quả...</p>
      )}

      {!dangTai && !loi && danhSach.length === 0 && (
        <p className="hrai-note hrai-none">
          Hồ sơ chưa có đánh giá AI. Bấm nút bên dưới để AI chấm mức độ phù hợp của CV.
        </p>
      )}

      {danhSach.length > 0 && (
        <div className="hrai-results">
          {danhSach.map((item, index) => {
            const diem = Number(item.diemPhuHop);
            const coDiem =
              item.diemPhuHop !== null &&
              item.diemPhuHop !== undefined &&
              Number.isFinite(diem) &&
              diem >= 0 &&
              diem <= 100;
            const muc = coDiem ? mucDiem(diem) : null;

            return (
              <article
                className={`hrai-result${index > 0 ? " hrai-result-old" : ""}`}
                key={item.idDanhGiaAi}
              >
                {item.trangThai === "HOAN_THANH" ? (
                  <>
                    <div className={`hrai-score hrai-muc-${muc?.mau || "none"}`}>
                      <div className="hrai-ring-wrap">
                        <VongDiem diem={coDiem ? diem : 0} />
                        <div className="hrai-ring-text">
                          <strong>{coDiem ? dinhDangDiem.format(diem) : "—"}</strong>
                          <span>/100</span>
                        </div>
                      </div>
                      <div className="hrai-score-text">
                        <strong>{muc ? muc.ten : "Chưa có điểm"}</strong>
                        <span>Mức độ phù hợp tham khảo</span>
                        <small>
                          Đánh giá #{item.idDanhGiaAi} · {dateTime(item.ngayHoanThanh)}
                        </small>
                      </div>
                    </div>

                    <div className="hrai-text">
                      <h4>Điểm phù hợp</h4>
                      <DanhSachY
                        loai="tot"
                        text={item.diemPhuHopChiTiet}
                        macDinh="Chưa có nhận xét chi tiết."
                      />
                    </div>

                    <div className="hrai-text">
                      <h4>Điểm còn thiếu</h4>
                      <DanhSachY
                        loai="thieu"
                        text={item.diemConThieu}
                        macDinh="Chưa có thông tin về điểm còn thiếu."
                      />
                    </div>
                  </>
                ) : (
                  <div className="hrai-result-heading">
                    <strong>Đánh giá #{item.idDanhGiaAi}</strong>
                    <TheTrangThai
                      ma={item.trangThai}
                      ten={TEN_TRANG_THAI[item.trangThai]}
                      nho
                    />
                  </div>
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
      )}

      <button
        type="button"
        className={`hrai-start${danhSach.length > 0 ? " hrai-start-again" : ""}`}
        disabled={
          dangTai || dangXuLy || Boolean(loi) || coYeuCauDangChay
        }
        onClick={danhGia}
      >
        {dangXuLy || coYeuCauDangChay ? (
          <LoaderCircle size={16} className="hrai-spin" />
        ) : (
          <Sparkles size={16} />
        )}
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

      <p className="hrai-disclaimer">
        <Info size={14} />
        <span>
          Kết quả chỉ mang tính tham khảo; HR là người quyết định việc tuyển dụng.
        </span>
      </p>
    </section>
  );
}
