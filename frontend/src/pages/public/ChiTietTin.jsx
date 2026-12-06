import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  MapPin,
  Building2,
  Wallet,
  Clock3,
  ArrowLeft,
  Send,
} from "lucide-react";
import { layChiTietTin } from "../../services/tinTuyenDungService";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import { salary, workTypes, dateTime } from "../../utils/format";
import { Loading, ErrorBox } from "../../components/common/Feedback";
export default function ChiTietTin() {
  const { id } = useParams(),
    { user } = useAuth();
  const [job, setJob] = useState(null),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  const [cvs, setCvs] = useState([]),
    [selected, setSelected] = useState(""),
    [letter, setLetter] = useState("");
  const [cvReady, setCvReady] = useState(false),
    [cvError, setCvError] = useState(""),
    [sendError, setSendError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    let active = true;
    layChiTietTin(id, c.signal)
      .then((j) => {
        if (active) {
          setJob(j);
          setError("");
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") setError(e.message);
      });
    return () => {
      active = false;
      c.abort();
    };
  }, [id, retry]);
  useEffect(() => {
    if (user?.maVaiTro !== "UNG_VIEN") return;
    const c = new AbortController();
    let active = true;
    api("/cv/cua-toi", { signal: c.signal })
      .then((list) => {
        if (active) {
          setCvs(list);
          setCvReady(true);
        }
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") {
          setCvError(e.message);
          setCvReady(true);
        }
      });
    return () => {
      active = false;
      c.abort();
    };
  }, [user]);
  async function submit(e) {
    e.preventDefault();
    if (busy || done) return;
    setBusy(true);
    setSendError("");
    try {
      await api("/ho-so-ung-tuyen", {
        method: "POST",
        body: {
          idTinTuyenDung: Number(id),
          idCv: Number(selected),
          thuGioiThieu: letter.trim(),
        },
      });
      setDone(true);
    } catch (e) {
      setSendError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (error)
    return (
      <div className="container page">
        <ErrorBox
          message={error}
          retry={() => {
            setError("");
            setRetry((v) => v + 1);
          }}
        />
        <Link className="btn outline" to="/viec-lam">
          Quay lại tìm việc
        </Link>
      </div>
    );
  if (!job)
    return (
      <div className="container page">
        <Loading />
      </div>
    );
  return (
    <div className="container page">
      <Link className="back-link" to="/viec-lam">
        <ArrowLeft size={16} />
        Việc làm
      </Link>
      <div className="detail-grid job-detail-layout">
        <div>
          <section className="panel detail-head">
            <div className="department-logo">
              {(job.tenPhongBan || "TD").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1>{job.tieuDe}</h1>
              <div className="job-meta">
                <span>
                  <Building2 size={16} />
                  {job.tenPhongBan}
                </span>
                <span>
                  <MapPin size={16} />
                  {job.diaDiem}
                </span>
              </div>
            </div>
          </section>
          <section className="panel prose">
            <h2>Mô tả công việc</h2>
            <p>{job.moTa}</p>
            <h2>Yêu cầu ứng viên</h2>
            <p>{job.yeuCau}</p>
            <h2>Quyền lợi</h2>
            <p>
              {job.quyenLoi ||
                "Thông tin sẽ được trao đổi trong quá trình tuyển dụng."}
            </p>
          </section>
          {user?.maVaiTro === "UNG_VIEN" && (
            <section className="panel apply-panel" id="ung-tuyen">
              <h2>Nộp hồ sơ ứng tuyển</h2>
              {done ? (
                <div className="success-box">
                  Ứng tuyển thành công. Bạn có thể theo dõi hồ sơ trong khu vực
                  ứng viên.
                </div>
              ) : !cvReady ? (
                <Loading text="Đang tải CV của bạn…" />
              ) : cvError ? (
                <ErrorBox message={cvError} />
              ) : cvs.length === 0 ? (
                <p>
                  Bạn chưa có CV đang sử dụng. Hãy tải CV PDF lên tài khoản
                  trước khi ứng tuyển.
                </p>
              ) : (
                <form onSubmit={submit}>
                  <label className="field">
                    Chọn CV
                    <select
                      required
                      value={selected}
                      onChange={(e) => setSelected(e.target.value)}
                    >
                      <option value="">Chọn một CV</option>
                      {cvs.map((cv) => (
                        <option key={cv.idCv} value={cv.idCv}>
                          {cv.tenTepGoc}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Thư giới thiệu
                    <textarea
                      rows={5}
                      maxLength={5000}
                      value={letter}
                      onChange={(e) => setLetter(e.target.value)}
                      placeholder="Giới thiệu ngắn về bản thân và lý do bạn phù hợp với vị trí này."
                    />
                  </label>
                  {sendError && <ErrorBox message={sendError} />}
                  <button className="btn primary" disabled={busy} type="submit">
                    <Send size={16} />
                    {busy ? "Đang gửi…" : "Gửi hồ sơ"}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
        <aside className="detail-aside">
          <section className="panel">
            {!user ? (
              <Link
                className="btn primary full"
                to="/dang-nhap"
                state={{ from: `/tin/${id}` }}
              >
                <Send size={17} />
                Đăng nhập để ứng tuyển
              </Link>
            ) : user.maVaiTro === "UNG_VIEN" ? (
              cvReady && !done && (cvError || cvs.length === 0) && (
                <Link
                  className="btn primary full"
                  to={`/ung-vien/nop-ho-so/${id}`}
                >
                  <Send size={17} />
                  Ứng tuyển ngay
                </Link>
              )
            ) : (
              <p className="muted">
                Bạn đang xem tin với tài khoản tuyển dụng.
              </p>
            )}
            <p className="deadline">
              <Clock3 size={15} />
              Hạn nộp: {dateTime(job.hanNopHoSo)}
            </p>
          </section>
          <section className="panel general-info">
            <h2>Thông tin chung</h2>
            <dl>
              <dt>Phòng ban</dt>
              <dd>{job.tenPhongBan}</dd>
              <dt>Địa điểm</dt>
              <dd>{job.diaDiem}</dd>
              <dt>Mức lương</dt>
              <dd>
                <Wallet size={15} />
                {salary(job)}
              </dd>
              <dt>Hình thức</dt>
              <dd>{workTypes[job.hinhThucLamViec]}</dd>
              <dt>Số lượng tuyển</dt>
              <dd>{job.soLuongTuyen} người</dd>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
