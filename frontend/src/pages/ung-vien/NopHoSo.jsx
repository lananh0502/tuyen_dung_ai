import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Upload,
  Send,
  CheckCircle2,
  Building2,
  Clock3,
  Wallet,
} from "lucide-react";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { conLai, dateTime, ngay, salary, workTypes } from "../../utils/format";
import { Loading } from "../../components/common/Feedback";
import "./UngTuyen.css";

export default function NopHoSo() {
  const { id } = useParams();
  const { user } = useAuth();

  const [tin, setTin] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [idCv, setIdCv] = useState("");
  const [thu, setThu] = useState("");
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [dangUpload, setDangUpload] = useState(false);
  const [thanhCong, setThanhCong] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function tai() {
      try {
        const [tinData, cvData] = await Promise.all([
          api(`/tin-tuyen-dung/chi-tiet/${encodeURIComponent(id)}`, {
            signal: controller.signal,
            auth: false,
          }),
          api("/cv/cua-toi", { signal: controller.signal }),
        ]);

        if (!Array.isArray(cvData)) {
          throw new Error("Danh sách CV không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setTin(tinData);
          setCvs(cvData);
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoi(error.message);
      } finally {
        if (!controller.signal.aborted) setDangTai(false);
      }
    }

    tai();
    return () => controller.abort();
  }, [id]);

  async function upload(event) {
    const input = event.target;
    const tep = input.files?.[0];

    if (!tep) return;
    input.value = "";

    if (!tep.name.toLowerCase().endsWith(".pdf")) {
      setLoi("Vui lòng chọn file PDF.");
      return;
    }

    if (tep.size > 5 * 1024 * 1024) {
      setLoi("CV không được vượt quá 5 MB.");
      return;
    }

    setDangUpload(true);
    setLoi("");

    try {
      const body = new FormData();
      body.append("tep", tep);

      const ketQua = await api("/cv/tai-len", {
        method: "POST",
        body,
      });

      const danhSach = await api("/cv/cua-toi");
      setCvs(danhSach);
      setIdCv(String(ketQua.idCv));
    } catch (error) {
      setLoi(error.message || "Không tải được CV.");
    } finally {
      setDangUpload(false);
    }
  }

  async function gui(event) {
    event.preventDefault();
    if (dangGui || dangUpload || thanhCong) return;

    setDangGui(true);
    setLoi("");

    try {
      await api("/ho-so-ung-tuyen", {
        method: "POST",
        body: {
          idTinTuyenDung: Number(id),
          idCv: Number(idCv),
          thuGioiThieu: thu.trim(),
        },
      });

      setThanhCong(true);
    } catch (error) {
      setLoi(error.message || "Không gửi được hồ sơ.");
    } finally {
      setDangGui(false);
    }
  }

  if (dangTai) {
    return (
      <section className="ut-page">
        <Loading text="Đang tải thông tin..." />
      </section>
    );
  }

  if (!tin) {
    return (
      <section className="ut-page">
        <div className="ut-alert ut-error">{loi}</div>
        <Link className="ut-button" to="/viec-lam">Về trang tìm việc</Link>
      </section>
    );
  }

  return (
    <section className="ut-page">
      <header className="ut-heading">
        <div>
          <h1>Nộp hồ sơ ứng tuyển</h1>
          <p>Kiểm tra thông tin và gửi hồ sơ ứng tuyển vào vị trí phù hợp.</p>
        </div>
      </header>

      {thanhCong && (
        <div className="ut-alert ut-success" role="status">
          <CheckCircle2 size={22} />
          <div>
            <strong>Ứng tuyển thành công</strong>
            <p>Hồ sơ của bạn đã được gửi đến nhà tuyển dụng.</p>
          </div>
        </div>
      )}

      {loi && (
        <div className="ut-alert ut-error" role="alert">{loi}</div>
      )}

      <form className="ut-panel ut-apply" onSubmit={gui}>
        <h2>Thông tin vị trí tuyển dụng</h2>

        <div className="ut-position">
          <div className="ut-position-icon">
            <BriefcaseBusiness size={28} />
          </div>
          <div className="ut-position-body">
            <h3>{tin.tieuDe}</h3>
            <div className="ut-position-meta">
              {tin.tenPhongBan && (
                <span><Building2 size={14} /> {tin.tenPhongBan}</span>
              )}
              <span><MapPin size={14} /> {tin.diaDiem}</span>
              <span><Wallet size={14} /> {salary(tin)}</span>
              {tin.hinhThucLamViec && (
                <span>
                  <BriefcaseBusiness size={14} />
                  {workTypes[tin.hinhThucLamViec] || tin.hinhThucLamViec}
                </span>
              )}
              {tin.hanNopHoSo && (
                <span>
                  <Clock3 size={14} /> Hạn nộp {dateTime(tin.hanNopHoSo)}
                  {" · "}
                  {conLai(tin.hanNopHoSo)}
                </span>
              )}
            </div>
          </div>
        </div>

        <fieldset disabled={dangGui || dangUpload || thanhCong}>
          <div className="ut-form-grid">
            <label className="ut-field">
              <span>Chọn CV của bạn</span>
              <select
                required
                value={idCv}
                onChange={(event) => setIdCv(event.target.value)}
              >
                <option value="">Chọn CV để ứng tuyển</option>
                {cvs.map((cv) => (
                  <option key={cv.idCv} value={cv.idCv}>
                    {cv.tenTepGoc}
                    {cv.ngayTao ? ` · ${ngay(cv.ngayTao)}` : ""}
                  </option>
                ))}
              </select>
            </label>

            <div className="ut-field">
              <span>Hoặc tải CV mới</span>
              <label className="ut-upload">
                <Upload size={18} />
                {dangUpload ? "Đang tải CV..." : "Tải CV mới"}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={upload}
                />
              </label>
              <small>Chỉ hỗ trợ PDF. Tối đa 5 MB.</small>
            </div>

            <label className="ut-field">
              <span>Email liên hệ</span>
              <input
                readOnly
                value={user?.thuDienTu || ""}
                placeholder="Email tài khoản"
              />
            </label>

            <label className="ut-field">
              <span>Số điện thoại</span>
              <input
                readOnly
                value={user?.soDienThoai || ""}
                placeholder="Cập nhật trong Hồ sơ & CV"
              />
            </label>
          </div>

          <label className="ut-field ut-letter-field">
            <span>
              Thư giới thiệu <em>(không bắt buộc)</em>
            </span>
            <textarea
              rows={6}
              maxLength={5000}
              value={thu}
              onChange={(event) => setThu(event.target.value)}
              placeholder="Giới thiệu bản thân và lý do bạn phù hợp với vị trí..."
            />
            <small className="ut-counter">{thu.length}/5000 ký tự</small>
          </label>
        </fieldset>

        <footer className="ut-apply-footer">
          <Link className="ut-button" to={`/tin/${id}`}>
            Quay lại
          </Link>

          {thanhCong ? (
            <Link
              className="ut-button ut-primary"
              to="/ung-vien/ung-tuyen"
            >
              Xem hồ sơ đã nộp
            </Link>
          ) : (
            <button
              className="ut-button ut-primary"
              type="submit"
              disabled={dangGui || dangUpload || !idCv}
            >
              <Send size={16} />
              {dangGui ? "Đang gửi..." : "Gửi hồ sơ"}
            </button>
          )}
        </footer>
      </form>
    </section>
  );
}