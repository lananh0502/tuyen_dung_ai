import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  MapPin,
  Building2,
  Wallet,
  Clock3,
  ArrowLeft,
  Send,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  FileText,
  ListChecks,
  Gift,
  CheckCircle2,
} from "lucide-react";
import { layChiTietTin } from "../../services/tinTuyenDungService";
import { api } from "../../services/apiClient";
import { useAuth } from "../../contexts/useAuth";
import {
  salary,
  workTypes,
  dateTime,
  ngay,
  conLai,
  kyHieuPhongBan,
} from "../../utils/format";
import { Loading, ErrorBox } from "../../components/common/Feedback";
import "./CongKhai.css";

// Muc do gap cua han nop: "het" (da qua han), "gap" (<= 3 ngay), "" (binh thuong)
function mucHan(han, now) {
  const t = han ? new Date(han).getTime() : NaN;
  if (Number.isNaN(t)) return "";
  const soNgay = Math.ceil((t - now) / 86400000);
  if (soNgay < 0) return "het";
  return soNgay <= 3 ? "gap" : "";
}

// Hien thi van ban nhieu dong: dong bat dau bang "-" hoac "•" thanh danh sach
function NoiDung({ text }) {
  const dong = (text || "").split(/\r?\n/).map((d) => d.trim()).filter(Boolean);
  const khoi = [];
  dong.forEach((d) => {
    const m = d.match(/^[-•*+]\s*(.*)$/);
    const cuoi = khoi[khoi.length - 1];
    if (m) {
      if (cuoi?.loai === "ds") cuoi.muc.push(m[1]);
      else khoi.push({ loai: "ds", muc: [m[1]] });
    } else {
      khoi.push({ loai: "p", text: d });
    }
  });
  return khoi.map((k, i) =>
    k.loai === "ds" ? (
      <ul key={i}>
        {k.muc.map((m, j) => (
          <li key={j}>{m}</li>
        ))}
      </ul>
    ) : (
      <p key={i}>{k.text}</p>
    ),
  );
}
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
  const [now] = useState(() => Date.now());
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
  const muc = mucHan(job.hanNopHoSo, now);
  const hinhThuc = workTypes[job.hinhThucLamViec] || job.hinhThucLamViec;
  return (
    <div className="container ck-detail">
      <Link className="ck-back" to="/viec-lam">
        <ArrowLeft size={16} />
        Tất cả việc làm
      </Link>
      <section className="ck-card ck-detail-hero">
        <div className="ck-job-logo ck-detail-logo" aria-hidden="true">
          {kyHieuPhongBan(job.tenPhongBan)}
        </div>
        <div className="ck-detail-hero-main">
          <p className="ck-detail-dept">
            <Building2 size={15} />
            {job.tenPhongBan}
          </p>
          <h1>{job.tieuDe}</h1>
          <div className="ck-chips">
            <span className="ck-chip ck-chip-salary">
              <Wallet size={14} />
              {salary(job)}
            </span>
            <span className="ck-chip">
              <MapPin size={14} />
              {job.diaDiem}
            </span>
            <span className="ck-chip">
              <BriefcaseBusiness size={14} />
              {hinhThuc}
            </span>
            <span className="ck-chip">
              <Users size={14} />
              Tuyển {job.soLuongTuyen} người
            </span>
          </div>
        </div>
      </section>
      <div className="ck-detail-grid">
        <div className="ck-detail-main">
          <section className="ck-card ck-prose">
            <h2>
              <span className="ck-sec-icon">
                <FileText size={17} />
              </span>
              Mô tả công việc
            </h2>
            <NoiDung text={job.moTa} />
            <h2>
              <span className="ck-sec-icon">
                <ListChecks size={17} />
              </span>
              Yêu cầu ứng viên
            </h2>
            <NoiDung text={job.yeuCau} />
            <h2>
              <span className="ck-sec-icon">
                <Gift size={17} />
              </span>
              Quyền lợi
            </h2>
            <NoiDung
              text={
                job.quyenLoi ||
                "Thông tin sẽ được trao đổi trong quá trình tuyển dụng."
              }
            />
          </section>
          {user?.maVaiTro === "UNG_VIEN" && (
            <section className="ck-card ck-apply-form" id="ung-tuyen">
              <h2>Nộp hồ sơ ứng tuyển</h2>
              <p className="ck-apply-note">
                Chọn CV đã tải lên và viết vài dòng giới thiệu về bạn.
              </p>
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
        <aside className="ck-detail-aside">
          <section className="ck-card ck-apply-card">
            <span className="ck-apply-label">Hạn nộp hồ sơ</span>
            <div className="ck-apply-due">
              <strong>{dateTime(job.hanNopHoSo)}</strong>
              {job.hanNopHoSo && (
                <span className={`ck-due ${muc ? `ck-due-${muc}` : ""}`}>
                  <Clock3 size={13} />
                  {conLai(job.hanNopHoSo)}
                </span>
              )}
            </div>
            {!user ? (
              <>
                <Link
                  className="btn primary full"
                  to="/dang-nhap"
                  state={{ from: `/tin/${id}` }}
                >
                  <Send size={17} />
                  Đăng nhập để ứng tuyển
                </Link>
                <p className="ck-apply-hint">
                  Chưa có tài khoản? <Link to="/dang-ky">Đăng ký ứng viên</Link>
                </p>
              </>
            ) : user.maVaiTro === "UNG_VIEN" ? (
              done ? (
                <p className="ck-apply-done">
                  <CheckCircle2 size={17} />
                  Bạn đã gửi hồ sơ cho vị trí này.
                </p>
              ) : cvReady && (cvError || cvs.length === 0) ? (
                <Link
                  className="btn primary full"
                  to={`/ung-vien/nop-ho-so/${id}`}
                >
                  <Send size={17} />
                  Ứng tuyển ngay
                </Link>
              ) : cvReady ? (
                <a className="btn primary full" href="#ung-tuyen">
                  <Send size={17} />
                  Điền thông tin ứng tuyển
                </a>
              ) : null
            ) : (
              <p className="muted ck-apply-hint">
                Bạn đang xem tin với tài khoản tuyển dụng.
              </p>
            )}
          </section>
          <section className="ck-card ck-info">
            <h2>Thông tin chung</h2>
            <dl>
              <div>
                <dt>
                  <Building2 size={16} />
                  Phòng ban
                </dt>
                <dd>{job.tenPhongBan}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={16} />
                  Địa điểm
                </dt>
                <dd>{job.diaDiem}</dd>
              </div>
              <div>
                <dt>
                  <Wallet size={16} />
                  Mức lương
                </dt>
                <dd>{salary(job)}</dd>
              </div>
              <div>
                <dt>
                  <BriefcaseBusiness size={16} />
                  Hình thức
                </dt>
                <dd>{workTypes[job.hinhThucLamViec]}</dd>
              </div>
              <div>
                <dt>
                  <Users size={16} />
                  Số lượng tuyển
                </dt>
                <dd>{job.soLuongTuyen} người</dd>
              </div>
              {job.ngayDang && (
                <div>
                  <dt>
                    <CalendarDays size={16} />
                    Ngày đăng
                  </dt>
                  <dd>{ngay(job.ngayDang)}</dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
